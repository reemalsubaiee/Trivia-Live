/** "Question 2 of 5" and the question text. */
export function QuestionHeading({ number, total, text }: { number: number; total: number; text: string }) {
  return (
    <div className="text-white">
      <p className="font-bold text-white/75">
        Question {number} of {total}
      </p>
      <h2 className="mt-2 text-2xl leading-snug font-extrabold sm:text-3xl" dir="auto">
        {text}
      </h2>
    </div>
  );
}
