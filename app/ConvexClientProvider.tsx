"use client";

import { ConvexProvider, ConvexReactClient } from "convex/react";
import { useMemo, type ReactNode } from "react";

export function ConvexClientProvider({ children }: { children: ReactNode }) {
  const convexUrl = process.env.NEXT_PUBLIC_CONVEX_URL;
  const convex = useMemo(
    () => (convexUrl ? new ConvexReactClient(convexUrl) : null),
    [convexUrl],
  );

  if (!convexUrl || !convex) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-950 px-6 text-white">
        <div className="max-w-xl rounded-3xl border border-white/10 bg-white/10 p-8 shadow-2xl">
          <p className="text-sm font-semibold uppercase tracking-[0.35em] text-cyan-300">
            Convex setup needed
          </p>
          <h1 className="mt-4 text-3xl font-black">Connect the realtime backend</h1>
          <p className="mt-4 text-slate-200">
            Set <code className="rounded bg-black/30 px-2 py-1">NEXT_PUBLIC_CONVEX_URL</code>{" "}
            from your Convex deployment, then restart the Next dev server.
          </p>
        </div>
      </main>
    );
  }

  return <ConvexProvider client={convex}>{children}</ConvexProvider>;
}
