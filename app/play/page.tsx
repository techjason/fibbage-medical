import { Suspense } from "react";
import { PlayerGame } from "@/components/PlayerGame";

export default function PlayPage() {
  return (
    <Suspense
      fallback={
        <main className="grid min-h-screen place-items-center bg-slate-950 px-4 text-white">
          <p className="rounded-3xl bg-white/10 p-6 text-xl font-bold">Loading game...</p>
        </main>
      }
    >
      <PlayerGame />
    </Suspense>
  );
}
