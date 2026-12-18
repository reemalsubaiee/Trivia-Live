/** The green/red banner on the results screen saying how you did on the question. */
export function ResultBanner({
  answered,
  correct,
  points,
}: {
  answered: boolean;
  correct: boolean;
  points: number;
}) {
  return (
    <div
      aria-live="polite"
      className={`rounded-3xl p-5 text-center text-white shadow-lg ${correct ? "bg-emerald-500" : "bg-rose-500"}`}
    >
      <p className="text-3xl font-extrabold">
        {correct ? "Correct! 🎉" : answered ? "Wrong answer 😬" : "Too slow! ⏰"}
      </p>
      <p className="mt-1 text-lg font-bold text-white/90">+{correct ? points : 0} points</p>
    </div>
  );
}
