import { Suspense } from "react";
import { PlayerGame } from "@/components/PlayerGame";

export default function PlayPage() {
  return (
    <Suspense
      fallback={
        <main className="showtime-bg game-shell grid min-h-screen place-items-center px-4 text-[var(--ink)]">
          <p className="phone-card display-font rounded-[2rem] p-6 text-xl">Loading game...</p>
        </main>
      }
    >
      <PlayerGame />
    </Suspense>
  );
}
