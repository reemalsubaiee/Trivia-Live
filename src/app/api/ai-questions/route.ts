/*
 * POST /api/ai-questions
 * Writes trivia questions about any topic the player types, using an AI model
 * through OpenRouter (https://openrouter.ai).
 *
 * The OpenRouter key stays here on the server (OPENROUTER_API_KEY); the
 * player's browser only ever talks to this route.
 *
 * Body:    { topic: string, difficulty: "easy" | "medium" | "hard", amount: 5 | 10 | 15,
 *           language?: "en" | "ar", avoid?: string[] }
 * Replies: { questions: QuestionData[] }  or  { error: string } with an HTTP error status
 */

import type { Difficulty, QuestionData } from "@/lib/trivia";

/** Writing 15 hard questions (especially in Arabic) can take most of a minute. */
export const maxDuration = 90;

const OPENROUTER_URL = "https://openrouter.ai/api/v1/chat/completions";
/** Accurate facts matter most for trivia. Set OPENROUTER_MODEL to use another model. */
const DEFAULT_MODEL = "anthropic/claude-sonnet-5.5";
const AI_TIMEOUT_MS = 80_000;
/**
 * Room for the answer, including the model's thinking. Arabic needs more than
 * English, and 15 questions with explanations can use ~5,000 tokens.
 */
const MAX_TOKENS = 16_000;

const DIFFICULTIES: Difficulty[] = ["easy", "medium", "hard"];
const AMOUNTS = [5, 10, 15];
/** Ask for a couple more than needed, in case some don't pass the checks. */
const EXTRA = 2;

// A small per-visitor limit, so the key can't be drained by one person.
// (Memory only lasts as long as one server instance, so it's a speed bump, not a wall.)
const LIMIT = 8;
const WINDOW_MS = 60_000;
const recent = new Map<string, number[]>();

function tooMany(ip: string): boolean {
  const now = Date.now();
  const times = (recent.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);
  times.push(now);
  recent.set(ip, times);
  return times.length > LIMIT;
}

const fail = (status: number, error: string) => Response.json({ error }, { status });

/** What each difficulty means, for both the question and how close the wrong answers are. */
const LEVELS: Record<Difficulty, string> = {
  easy: [
    "EASY. Famous, well-known facts that most teenagers and adults would know, even if they're not fans.",
    "Simple wording. The wrong answers are clearly different from the right one, so a little knowledge is enough.",
    "No exact dates, statistics or obscure names.",
  ].join(" "),
  medium: [
    "MEDIUM. Facts that fans or people who follow the topic would know, but casual people might not.",
    "The wrong answers are believable and from the same area (e.g. other players of the same team, nearby years).",
  ].join(" "),
  hard: [
    "HARD. Specific details only real experts or big fans would know: exact years, numbers, lesser-known names, records, behind-the-scenes facts.",
    "The wrong answers are very close to the right one (neighbouring years, similar names, related people), so guessing is hard.",
    "Still only facts you are sure are true.",
  ].join(" "),
};

const SYSTEM_PROMPT = `You write multiple-choice questions for a family-friendly trivia game.

Rules for every question:
- It must be factual and checkable, with exactly one correct answer. Never invent facts. If you are not sure of a fact, don't use it.
- Give the correct answer and exactly three wrong answers. The wrong answers must be clearly wrong but believable, and similar in style and length to the correct one.
- Answers are short (at most 8 words). No "all of the above", "none of the above" or jokes.
- Add an "explanation": one short sentence (at most 20 words) saying why the correct answer is right, with a helpful fact. Don't just repeat the question.
- The question is at most 200 characters and makes sense on its own.
- Every question must match the requested difficulty; don't mix easier or harder ones in.
- For small or local topics, avoid "the most", "the first", records, totals and exact counts unless they are very well known; ask about safer facts instead.
- Only use facts that stay true over time. Avoid "currently", "this season", "the latest", current coaches or squads, and anything else that changes.
- Most players are in Kuwait. If a name is ambiguous (several clubs, places or people share it), use the Kuwaiti one, or else the Gulf one, and make each question say which one it means (e.g. "Kuwait's Al Qadsia SC").
- Cover different parts of the topic; don't ask two questions about the same fact.
- Don't repeat or closely reword any question in the "avoid" list.
- Write in the language given in the request (the "reason" too).

Odd or very small topics: always try. If you don't know enough true facts about the exact topic (a single street, a family's favourite team, a small town, a hobby), widen it to the closest things you do know well, and stay accurate: the street's city, area or country; the team's league, rivals, stadium, history and famous players; the hobby's history, rules and famous people. Never make up facts about the small thing itself to fill the gap.

Only refuse if the topic isn't suitable for a family-friendly game (hateful, sexual, violent in detail, or about a private individual who isn't a public figure) or isn't a topic at all (random letters). Then set "ok" to false, give a short friendly "reason", and return no questions. Otherwise set "ok" to true and "reason" to "".`;

const RESPONSE_SCHEMA = {
  type: "object",
  properties: {
    ok: { type: "boolean" },
    reason: { type: "string" },
    questions: {
      type: "array",
      items: {
        type: "object",
        properties: {
          question: { type: "string" },
          correctAnswer: { type: "string" },
          incorrectAnswers: { type: "array", items: { type: "string" } },
          explanation: { type: "string" },
        },
        required: ["question", "correctAnswer", "incorrectAnswers", "explanation"],
        additionalProperties: false,
      },
    },
  },
  required: ["ok", "reason", "questions"],
  additionalProperties: false,
};

type AiQuestion = { question: string; correctAnswer: string; incorrectAnswers: string[]; explanation: string };
type AiReply = { ok: boolean; reason: string; questions: AiQuestion[] };

const clean = (s: unknown) => (typeof s === "string" ? s.replace(/\s+/g, " ").trim() : "");

/** Keeps only well-formed questions: 1 right answer, 3 different wrong ones, nothing repeated. */
function validQuestions(reply: AiReply, avoid: Set<string>): AiQuestion[] {
  const seen = new Set<string>();
  const out: AiQuestion[] = [];
  for (const q of reply.questions ?? []) {
    const question = clean(q.question);
    const correctAnswer = clean(q.correctAnswer);
    const wrong = (Array.isArray(q.incorrectAnswers) ? q.incorrectAnswers : []).map(clean).filter(Boolean);
    const key = question.toLowerCase();
    const answers = [correctAnswer, ...wrong].map((a) => a.toLowerCase());
    if (!question || !correctAnswer || wrong.length !== 3) continue;
    if (new Set(answers).size !== 4) continue; // duplicate answers, or the right one among the wrong ones
    if (seen.has(key) || avoid.has(key)) continue;
    seen.add(key);
    out.push({ question, correctAnswer, incorrectAnswers: wrong, explanation: clean(q.explanation).slice(0, 240) });
  }
  return out;
}

type Lang = "en" | "ar";

/** The messages the player can see, in English and Arabic. */
const MESSAGES = {
  noKey: {
    en: "AI questions aren't set up yet: the OpenRouter key is missing on the server.",
    ar: "أسئلة الذكاء الاصطناعي غير مفعّلة بعد: مفتاح OpenRouter غير موجود على الخادم.",
  },
  tooMany: {
    en: "That's a lot of AI games in a row. Wait a minute and try again.",
    ar: "لعبت ألعاباً كثيرة متتالية. انتظر دقيقة ثم حاول مرة أخرى.",
  },
  unreadableRequest: { en: "The request wasn't readable.", ar: "تعذّرت قراءة الطلب." },
  topicLength: {
    en: "Type a topic between 2 and 80 characters.",
    ar: "اكتب موضوعاً بين حرفين و80 حرفاً.",
  },
  difficulty: { en: "Pick easy, medium or hard.", ar: "اختر سهل أو متوسط أو صعب." },
  amount: { en: "Pick 5, 10 or 15 questions.", ar: "اختر 5 أو 10 أو 15 سؤالاً." },
  timeout: {
    en: "The AI took too long to answer. Try again, or ask for fewer questions.",
    ar: "تأخر الذكاء الاصطناعي في الرد. حاول مرة أخرى أو اطلب أسئلة أقل.",
  },
  unreachable: { en: "Couldn't reach the AI service.", ar: "تعذّر الوصول إلى خدمة الذكاء الاصطناعي." },
  badKey: {
    en: "The AI service rejected the OpenRouter key.",
    ar: "رفضت خدمة الذكاء الاصطناعي مفتاح OpenRouter.",
  },
  noCredits: { en: "The OpenRouter account is out of credits.", ar: "نفد رصيد حساب OpenRouter." },
  busy: {
    en: "The AI is busy right now. Wait a few seconds and try again.",
    ar: "الذكاء الاصطناعي مشغول الآن. انتظر قليلاً ثم حاول مرة أخرى.",
  },
  serviceError: {
    en: "The AI service had a problem (error {status}).",
    ar: "حدثت مشكلة في خدمة الذكاء الاصطناعي (خطأ {status}).",
  },
  tooLong: {
    en: "The AI's answer got too long and was cut off. Try again, or ask for fewer questions.",
    ar: "أصبح رد الذكاء الاصطناعي طويلاً جداً وانقطع. حاول مرة أخرى أو اطلب أسئلة أقل.",
  },
  unreadableAnswer: {
    en: "The AI's answer couldn't be read. Try again.",
    ar: "تعذّرت قراءة رد الذكاء الاصطناعي. حاول مرة أخرى.",
  },
  refused: { en: "The AI can't make questions about that: {reason}", ar: "لا يمكن عمل أسئلة عن هذا: {reason}" },
  refusedNoReason: {
    en: "The AI can't make questions about that topic. Try another one.",
    ar: "لا يمكن عمل أسئلة عن هذا الموضوع. جرّب موضوعاً آخر.",
  },
  tooFewGood: {
    en: "The AI only wrote {count} good questions about that. Try again, or ask for fewer.",
    ar: "كتب الذكاء الاصطناعي {count} أسئلة جيدة فقط. حاول مرة أخرى أو اطلب أسئلة أقل.",
  },
} satisfies Record<string, Record<Lang, string>>;

function message(lang: Lang, key: keyof typeof MESSAGES, vars: Record<string, string | number> = {}) {
  return MESSAGES[key][lang].replace(/\{(\w+)\}/g, (_, k: string) => String(vars[k] ?? ""));
}

const LANGUAGE_RULE: Record<Lang, string> = {
  en: "Language: write the questions, answers and explanations in English.",
  ar: "Language: write the questions, answers and explanations in clear Modern Standard Arabic (العربية الفصحى), easy to read. Keep well-known names in their usual Arabic spelling.",
};

export async function POST(request: Request) {
  let body: { topic?: unknown; difficulty?: unknown; amount?: unknown; avoid?: unknown; language?: unknown };
  try {
    body = await request.json();
  } catch {
    return fail(400, message("en", "unreadableRequest"));
  }
  const lang: Lang = body.language === "ar" ? "ar" : "en";

  const key = process.env.OPENROUTER_API_KEY;
  if (!key) return fail(503, message(lang, "noKey"));

  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  if (tooMany(ip)) return fail(429, message(lang, "tooMany"));

  const topic = clean(body.topic);
  const difficulty = body.difficulty as Difficulty;
  const amount = Number(body.amount);
  if (topic.length < 2 || topic.length > 80) return fail(400, message(lang, "topicLength"));
  if (!DIFFICULTIES.includes(difficulty)) return fail(400, message(lang, "difficulty"));
  if (!AMOUNTS.includes(amount)) return fail(400, message(lang, "amount"));
  const avoidList = (Array.isArray(body.avoid) ? body.avoid : [])
    .map(clean)
    .filter(Boolean)
    .slice(0, 60)
    .map((q) => q.slice(0, 300));

  const userPrompt = [
    `Topic: ${topic}`,
    `Difficulty: ${LEVELS[difficulty]}`,
    `Number of questions: ${amount + EXTRA}`,
    LANGUAGE_RULE[lang],
    avoidList.length ? `Avoid these questions the player has already had:\n- ${avoidList.join("\n- ")}` : "",
  ]
    .filter(Boolean)
    .join("\n");

  let res: Response;
  try {
    res = await fetch(OPENROUTER_URL, {
      method: "POST",
      signal: AbortSignal.timeout(AI_TIMEOUT_MS),
      headers: {
        Authorization: `Bearer ${key}`,
        "Content-Type": "application/json",
        "HTTP-Referer": new URL(request.url).origin,
        "X-Title": "Trivia Live",
      },
      body: JSON.stringify({
        model: process.env.OPENROUTER_MODEL || DEFAULT_MODEL,
        messages: [
          { role: "system", content: SYSTEM_PROMPT },
          { role: "user", content: userPrompt },
        ],
        response_format: {
          type: "json_schema",
          json_schema: { name: "trivia_questions", strict: true, schema: RESPONSE_SCHEMA },
        },
        temperature: 0.5,
        max_tokens: MAX_TOKENS,
        // The model thinks before answering. Medium keeps it accurate and complete;
        // left at its default it could spend the whole budget thinking and write nothing.
        reasoning: { effort: "medium" },
      }),
    });
  } catch (e) {
    const timedOut = e instanceof DOMException && e.name === "TimeoutError";
    return fail(504, message(lang, timedOut ? "timeout" : "unreachable"));
  }

  if (!res.ok) {
    if (res.status === 401 || res.status === 403) return fail(502, message(lang, "badKey"));
    if (res.status === 402) return fail(502, message(lang, "noCredits"));
    if (res.status === 429) return fail(429, message(lang, "busy"));
    return fail(502, message(lang, "serviceError", { status: res.status }));
  }

  let reply: AiReply;
  try {
    const data = (await res.json()) as {
      choices?: { finish_reason?: string; message?: { content?: string } }[];
    };
    const choice = data.choices?.[0];
    if (choice?.finish_reason === "length") return fail(502, message(lang, "tooLong"));
    reply = JSON.parse(choice?.message?.content ?? "") as AiReply;
  } catch {
    return fail(502, message(lang, "unreadableAnswer"));
  }

  if (!reply.ok) {
    return fail(422, reply.reason ? message(lang, "refused", { reason: reply.reason }) : message(lang, "refusedNoReason"));
  }

  const avoidKeys = new Set(avoidList.map((q) => q.toLowerCase()));
  const good = validQuestions(reply, avoidKeys);
  if (good.length < amount) {
    return fail(502, message(lang, "tooFewGood", { count: good.length }));
  }

  const questions: QuestionData[] = good.slice(0, amount).map((q) => ({ ...q, category: topic, difficulty }));
  return Response.json({ questions });
}
