/** "Question 2 of 5" with progress dots, and the question text. */
export function QuestionHeading({ number, total, text }: { number: number; total: number; text: string }) {
  return (
    <div className="text-center text-white motion-safe:animate-rise">
      <div className="flex items-center justify-center gap-3">
        <span className="font-bold text-white/80">
          Question {number} of {total}
        </span>
        <span className="flex gap-1" aria-hidden>
          {Array.from({ length: total }, (_, i) => (
            <span
              key={i}
              className={`h-2 rounded-full transition-all ${i < number ? "w-5 bg-yellow-300" : "w-2 bg-white/30"}`}
            />
          ))}
        </span>
      </div>
      <h2
        className="mx-auto mt-2 max-w-4xl font-display text-2xl leading-tight font-extrabold drop-shadow-md sm:text-3xl lg:text-4xl"
        dir="auto"
      >
        {text}
      </h2>
    </div>
  );
}
