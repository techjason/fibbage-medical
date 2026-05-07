"use client";

import { useMutation, useQuery } from "convex/react";
import type { FunctionReturnType } from "convex/server";
import { useEffect, useMemo, useState } from "react";
import { api } from "@/convex/_generated/api";
import type { Id } from "@/convex/_generated/dataModel";

const hostGameStorageKey = "medical-fibbage-host-game-id";

function phaseTitle(phase: string) {
  switch (phase) {
    case "lobby":
      return "Lobby";
    case "submitting":
      return "Write Your Lies";
    case "voting":
      return "Find the Truth";
    case "reveal":
      return "The Reveal";
    case "leaderboard":
      return "Scores";
    case "gameOver":
      return "Final Results";
    default:
      return "Medical Fibbage";
  }
}

function nextActionLabel(phase: string) {
  switch (phase) {
    case "lobby":
      return "Start Game";
    case "submitting":
      return "Open Voting";
    case "voting":
      return "Reveal Truth";
    case "reveal":
      return "Show Leaderboard";
    case "leaderboard":
      return "Next Prompt";
    default:
      return "Done";
  }
}

type HostState = FunctionReturnType<typeof api.game.getHostState>;

function Leaderboard({ players }: { players: HostState["players"] }) {
  const rankedPlayers = [...players].sort((a, b) => b.score - a.score);

  return (
    <div className="grid gap-3">
      {rankedPlayers.map((player, index) => (
        <div
          className="flex items-center justify-between rounded-2xl border border-white/10 bg-white/10 px-5 py-4"
          key={player._id}
        >
          <div className="flex items-center gap-4">
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-cyan-300 font-black text-slate-950">
              {index + 1}
            </span>
            <span className="text-2xl font-bold">{player.name}</span>
            {player.isSpectator ? (
              <span className="rounded-full bg-amber-300/20 px-3 py-1 text-xs font-bold uppercase tracking-widest text-amber-200">
                spectator
              </span>
            ) : null}
          </div>
          <span className="text-3xl font-black text-fuchsia-200">{player.score}</span>
        </div>
      ))}
    </div>
  );
}

export function HostGame() {
  const [gameId, setGameId] = useState<Id<"games"> | null>(null);
  const [origin, setOrigin] = useState("");
  const createOrResetGame = useMutation(api.game.createOrResetGame);
  const startGame = useMutation(api.game.startGame);
  const advancePhase = useMutation(api.game.advancePhase);
  const state = useQuery(api.game.getHostState, gameId ? { gameId } : "skip");
  const joinLink = useMemo(
    () => (gameId && origin ? `${origin}/play?game=${gameId}` : ""),
    [gameId, origin],
  );
  const qrUrl = joinLink
    ? `https://api.qrserver.com/v1/create-qr-code/?size=320x320&data=${encodeURIComponent(
        joinLink,
      )}`
    : "";

  useEffect(() => {
    queueMicrotask(() => {
      setOrigin(window.location.origin);
      const storedGameId = window.localStorage.getItem(hostGameStorageKey);
      if (storedGameId) {
        setGameId(storedGameId as Id<"games">);
      }
    });
  }, []);

  async function handleCreateGame() {
    const newGameId = await createOrResetGame({});
    window.localStorage.setItem(hostGameStorageKey, newGameId);
    setGameId(newGameId);
  }

  async function handleAdvance() {
    if (!gameId || !state || state.game.phase === "gameOver") {
      return;
    }

    if (state.game.phase === "lobby") {
      await startGame({ gameId });
    } else {
      await advancePhase({ gameId });
    }
  }

  return (
    <main className="min-h-screen overflow-hidden bg-[radial-gradient(circle_at_top_left,_#164e63,_transparent_35%),linear-gradient(135deg,_#020617,_#111827_45%,_#312e81)] px-6 py-6 text-white">
      <div className="mx-auto flex min-h-[calc(100vh-3rem)] max-w-7xl flex-col">
        <header className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-5">
          <div>
            <p className="text-sm font-bold uppercase tracking-[0.45em] text-cyan-300">
              Birthday Party Edition
            </p>
            <h1 className="mt-2 text-5xl font-black tracking-tight sm:text-7xl">
              Medical Fibbage
            </h1>
          </div>
          <button
            className="rounded-full border border-white/15 bg-white/10 px-5 py-3 text-sm font-bold uppercase tracking-widest text-white transition hover:bg-white/20"
            onClick={handleCreateGame}
            type="button"
          >
            New Game
          </button>
        </header>

        {!gameId ? (
          <section className="grid flex-1 place-items-center py-16 text-center">
            <div className="max-w-3xl">
              <p className="text-xl font-semibold text-cyan-200">No room code. No accounts.</p>
              <h2 className="mt-5 text-6xl font-black">Create tonight&apos;s game.</h2>
              <p className="mx-auto mt-6 max-w-2xl text-xl text-slate-200">
                Players join from their phones with one link, write fake medical answers, and try
                to spot the obscure truth.
              </p>
              <button
                className="mt-10 rounded-full bg-cyan-300 px-9 py-4 text-xl font-black text-slate-950 shadow-xl shadow-cyan-950/40 transition hover:bg-cyan-200"
                onClick={handleCreateGame}
                type="button"
              >
                Create Game
              </button>
            </div>
          </section>
        ) : null}

        {gameId && !state ? (
          <section className="grid flex-1 place-items-center text-2xl font-bold text-cyan-100">
            Loading realtime game...
          </section>
        ) : null}

        {state ? (
          <section className="grid flex-1 gap-6 py-6 lg:grid-cols-[1.3fr_0.7fr]">
            <div className="rounded-[2rem] border border-white/10 bg-black/25 p-6 shadow-2xl">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <p className="text-sm font-bold uppercase tracking-[0.35em] text-fuchsia-200">
                    Round {state.game.roundNumber} · Prompt {state.game.promptIndex + 1}/
                    {state.game.totalPrompts}
                  </p>
                  <h2 className="mt-2 text-5xl font-black">{phaseTitle(state.game.phase)}</h2>
                </div>
                {state.game.phase !== "gameOver" ? (
                  <button
                    className="rounded-full bg-fuchsia-300 px-7 py-4 text-lg font-black text-slate-950 shadow-lg shadow-fuchsia-950/30 transition hover:bg-fuchsia-200"
                    onClick={handleAdvance}
                    type="button"
                  >
                    {nextActionLabel(state.game.phase)}
                  </button>
                ) : null}
              </div>

              {state.game.phase === "lobby" ? (
                <div className="mt-8 grid gap-6 xl:grid-cols-[320px_1fr]">
                  <div className="rounded-3xl bg-white p-4">
                    {qrUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img alt="Phone join QR code" className="h-full w-full" src={qrUrl} />
                    ) : null}
                  </div>
                  <div className="flex flex-col justify-center">
                    <p className="text-2xl font-bold text-cyan-100">Join on your phone:</p>
                    <p className="mt-3 break-all rounded-2xl bg-white/10 p-4 font-mono text-xl text-white">
                      {joinLink}
                    </p>
                    <p className="mt-5 text-lg text-slate-300">
                      Fibbage works best with 4+ players, but this build will let you start once
                      your group is ready.
                    </p>
                  </div>
                </div>
              ) : null}

              {state.prompt && state.game.phase !== "leaderboard" && state.game.phase !== "gameOver" ? (
                <div className="mt-8">
                  <p className="text-lg font-bold uppercase tracking-[0.3em] text-cyan-200">
                    {state.prompt.category}
                  </p>
                  <p className="mt-4 text-4xl font-black leading-tight sm:text-6xl">
                    {state.prompt.question}
                  </p>
                </div>
              ) : null}

              {state.game.phase === "submitting" ? (
                <div className="mt-10 rounded-3xl border border-cyan-200/20 bg-cyan-300/10 p-6">
                  <p className="text-3xl font-black">
                    {state.progress.submitted}/{state.progress.total} lies submitted
                  </p>
                  <p className="mt-2 text-slate-300">
                    Waiting on phones. Open voting when you want to keep the party moving.
                  </p>
                </div>
              ) : null}

              {state.game.phase === "voting" ? (
                <div className="mt-8 grid gap-4 sm:grid-cols-2">
                  {state.choices.map((choice) => (
                    <div
                      className="rounded-3xl border border-white/10 bg-white/10 p-5 text-2xl font-black"
                      key={choice._id}
                    >
                      {choice.text}
                    </div>
                  ))}
                  <div className="sm:col-span-2 rounded-3xl border border-fuchsia-200/20 bg-fuchsia-300/10 p-5">
                    <p className="text-3xl font-black">
                      {state.progress.voted}/{state.progress.total} votes locked
                    </p>
                  </div>
                </div>
              ) : null}

              {state.game.phase === "reveal" && state.prompt ? (
                <div className="mt-8">
                  <div className="rounded-3xl bg-emerald-300 p-6 text-slate-950">
                    <p className="text-sm font-black uppercase tracking-[0.35em]">
                      The medical truth
                    </p>
                    <p className="mt-2 text-5xl font-black">{state.prompt.truth}</p>
                    <p className="mt-4 text-xl font-semibold">{state.prompt.explanation}</p>
                  </div>
                  <div className="mt-6 grid gap-4">
                    {state.choices.map((choice) => (
                      <div
                        className={`rounded-3xl border p-5 ${
                          choice.isTruth
                            ? "border-emerald-200 bg-emerald-300/20"
                            : "border-white/10 bg-white/10"
                        }`}
                        key={choice._id}
                      >
                        <div className="flex flex-wrap items-center justify-between gap-3">
                          <p className="text-3xl font-black">{choice.text}</p>
                          <p className="rounded-full bg-black/30 px-4 py-2 text-sm font-bold uppercase tracking-widest">
                            {choice.isTruth ? "Truth" : choice.ownerName ?? "House lie"}
                          </p>
                        </div>
                        <p className="mt-3 text-lg text-slate-200">
                          Picked by:{" "}
                          {choice.voterNames.length > 0 ? choice.voterNames.join(", ") : "nobody"}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              ) : null}

              {(state.game.phase === "leaderboard" || state.game.phase === "gameOver") ? (
                <div className="mt-8">
                  <Leaderboard players={state.players} />
                </div>
              ) : null}
            </div>

            <aside className="rounded-[2rem] border border-white/10 bg-white/10 p-6">
              <h3 className="text-2xl font-black">Players</h3>
              <div className="mt-5 grid gap-3">
                {state.players.length === 0 ? (
                  <p className="rounded-2xl bg-black/20 p-4 text-slate-300">
                    Waiting for phones to join.
                  </p>
                ) : (
                  state.players.map((player) => (
                    <div
                      className="flex items-center justify-between rounded-2xl bg-black/20 px-4 py-3"
                      key={player._id}
                    >
                      <span className="font-bold">{player.name}</span>
                      <span className="font-black text-cyan-200">{player.score}</span>
                    </div>
                  ))
                )}
              </div>
            </aside>
          </section>
        ) : null}
      </div>
    </main>
  );
}
