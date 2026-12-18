import { TriviaApp } from "@/components/TriviaApp";

export default function Home() {
  return (
    <main className="relative flex min-h-dvh w-full flex-1 flex-col overflow-x-clip">
      <TriviaApp />
    </main>
  );
}
