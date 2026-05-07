"use client";

import { useEffect, useState } from "react";

function formatRemainingTime(remainingMs: number) {
  const totalSeconds = Math.max(0, Math.ceil(remainingMs / 1000));
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;

  return `${minutes}:${seconds.toString().padStart(2, "0")}`;
}

export function CountdownTimer({
  endsAt,
  label = "Time left",
  className = "",
}: {
  endsAt: number | null;
  label?: string;
  className?: string;
}) {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    if (!endsAt) {
      return;
    }

    const intervalId = window.setInterval(() => setNow(Date.now()), 250);

    return () => window.clearInterval(intervalId);
  }, [endsAt]);

  if (!endsAt) {
    return null;
  }

  return (
    <div className={className}>
      <p className="text-xs font-black uppercase tracking-[0.25em] opacity-80">{label}</p>
      <p className="display-font mt-1 text-4xl tabular-nums">{formatRemainingTime(endsAt - now)}</p>
    </div>
  );
}
