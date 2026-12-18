import { MY_QUESTIONS } from "@/data/myQuestions";
import { fetchQuestions } from "./opentdb";
import { shuffle, type QuestionData } from "./trivia";

/** Where a game's questions come from. Add new sources (like AI questions) here. */
export type Source = "mine" | "live";

export const SOURCES: { id: Source; emoji: string; label: string; blurb: string }[] = [
  { id: "mine", emoji: "📚", label: "My questions", blurb: "From your own question bank" },
  { id: "live", emoji: "📡", label: "Live questions", blurb: "Fresh from Open Trivia DB" },
];

/** Gets the questions for one game from the chosen source. */
export async function loadQuestions(source: Source, amount: number): Promise<QuestionData[]> {
  if (source === "mine") return shuffle(MY_QUESTIONS).slice(0, amount);
  return fetchQuestions(amount);
}
