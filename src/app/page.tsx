import { TriviaApp } from "@/components/TriviaApp";

export default function Home() {
  return (
    <main className="mx-auto flex w-full max-w-md flex-1 flex-col px-4 py-6 sm:py-10">
      <TriviaApp />
    </main>
  );
}
