"use client";

import { createContext, useContext } from "react";

/*
 * The game's own words in English and Arabic. In Arabic AI games the screens
 * also read right to left (see TriviaApp). {name} placeholders are filled in by t().
 */

export type Lang = "en" | "ar";

const EN = {
  questionOf: "Question {n} of {total}",
  lockedIn: "Answer locked in!",
  timesUp: "Time's up!",
  fiftyHint: "Remove 2 wrong answers · once per game",
  fiftyUsed: "Lifeline used",
  newSet: "New set",
  newSetTitle: "Ask the AI for new questions about {topic}. Your score starts again.",
  yourScore: "⭐ Your score",
  soFar: "{c} of {done} right so far · best possible {best}",
  nextQuestion: "Next question ▶",
  seeFinal: "See final score 🏆",
  correctLine: "Bravo, correct!",
  wrongLine: "Oh no, wrong answer",
  slowLine: "Where were you? Too slow",
  gameOver: "🏁 Game over",
  finalTitle: "🏆 Final score, {name}",
  outOf: "out of {best} points",
  rightCount: "{c} of {total} right",
  playAgain: "Play again 🔁",
  cheerChampion: "Champion! You really know your stuff.",
  cheerGood: "Well played!",
  cheerKeepGoing: "Keep going, next round is yours!",
  easy: "😊 Easy",
  medium: "🤔 Medium",
  hard: "🔥 Hard",
  aiLabel: "🤖 AI",
  aiWriting: "The AI is writing your questions…",
  aiLoadingBody: "{amount} questions · {choice} · this can take up to half a minute",
  errorTitle: "Oops! We couldn't get the questions",
  tryAgain: "Try again 🔁",
  playMine: "📚 Play my questions instead",
  changeSettings: "Change settings",
  emptyTitle: "No questions came back",
  tryAnotherTopic: "Try another topic or difficulty.",
};

export type TextKey = keyof typeof EN;

const AR: Record<TextKey, string> = {
  questionOf: "السؤال {n} من {total}",
  lockedIn: "تم تثبيت إجابتك!",
  timesUp: "انتهى الوقت!",
  fiftyHint: "احذف إجابتين خاطئتين · مرة واحدة في اللعبة",
  fiftyUsed: "استُخدمت المساعدة",
  newSet: "أسئلة جديدة",
  newSetTitle: "اطلب أسئلة جديدة عن {topic}. ستبدأ نقاطك من جديد.",
  yourScore: "⭐ نقاطك",
  soFar: "{c} من {done} صحيحة حتى الآن · أعلى مجموع ممكن {best}",
  nextQuestion: "السؤال التالي ◀",
  seeFinal: "النتيجة النهائية 🏆",
  correctLine: "إجابة صحيحة، أحسنت!",
  wrongLine: "للأسف، إجابة خاطئة",
  slowLine: "انتهى الوقت قبل أن تجيب",
  gameOver: "🏁 انتهت اللعبة",
  finalTitle: "🏆 النتيجة النهائية يا {name}",
  outOf: "من أصل {best} نقطة",
  rightCount: "{c} من {total} صحيحة",
  playAgain: "العب مرة أخرى 🔁",
  cheerChampion: "أنت خبير حقيقي!",
  cheerGood: "لعب رائع!",
  cheerKeepGoing: "استمر، الجولة القادمة لك!",
  easy: "😊 سهل",
  medium: "🤔 متوسط",
  hard: "🔥 صعب",
  aiLabel: "🤖 ذكاء اصطناعي",
  aiWriting: "الذكاء الاصطناعي يكتب أسئلتك…",
  aiLoadingBody: "{amount} أسئلة · {choice} · قد يستغرق ذلك نصف دقيقة",
  errorTitle: "عذراً! لم نتمكن من جلب الأسئلة",
  tryAgain: "حاول مرة أخرى 🔁",
  playMine: "📚 العب بأسئلتي بدلاً من ذلك",
  changeSettings: "تغيير الإعدادات",
  emptyTitle: "لم تصل أي أسئلة",
  tryAnotherTopic: "جرّب موضوعاً أو مستوى آخر.",
};

const STRINGS: Record<Lang, Record<TextKey, string>> = { en: EN, ar: AR };

/** The language of the game being played. */
export const LangContext = createContext<Lang>("en");

/** The current language and a t("key", { vars }) function for the game's words. */
export function useT() {
  const lang = useContext(LangContext);
  const t = (key: TextKey, vars?: Record<string, string | number>) =>
    (STRINGS[lang] ?? EN)[key].replace(/\{(\w+)\}/g, (_, k: string) => String(vars?.[k] ?? ""));
  return { lang, t };
}
