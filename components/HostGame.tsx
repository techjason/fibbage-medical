"use client";

import { useMutation, useQuery } from "convex/react";
import type { FunctionReturnType } from "convex/server";
import { useEffect, useMemo, useState } from "react";
import { CountdownTimer } from "@/components/CountdownTimer";
import { api } from "@/convex/_generated/api";
import type { Id } from "@/convex/_generated/dataModel";

const hostGameStorageKey = "medical-fibbage-host-game-id";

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
          className="answer-tile flex items-center justify-between rounded-3xl px-5 py-4"
          key={player._id}
        >
          <div className="flex items-center gap-4">
            <span className="display-font flex h-11 w-11 items-center justify-center rounded-full bg-[var(--hot-green)] text-xl text-white shadow-[0_4px_0_#0e6f1d]">
              {index + 1}
            </span>
            <span className="text-2xl font-black uppercase tracking-tight">{player.name}</span>
            {player.isSpectator ? (
              <span className="rounded-full bg-black px-3 py-1 text-xs font-black uppercase tracking-widest text-yellow-200">
                spectator
              </span>
            ) : null}
          </div>
          <span className="display-font text-3xl text-[var(--hot-green-dark)]">{player.score}</span>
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
    <main className="showtime-bg game-shell min-h-screen overflow-hidden px-4 py-5 text-[var(--ink)] sm:px-6">
      <div className="mx-auto flex min-h-[calc(100vh-2.5rem)] max-w-7xl flex-col">
        <header className="flex flex-wrap items-center justify-between gap-4 rounded-[2rem] border-4 border-[#4a2f00] bg-[#241805] px-5 py-4 text-[var(--cream)] shadow-[0_9px_0_#4a2f00]">
          <div>
            <p className="text-sm font-black uppercase tracking-[0.45em] text-yellow-300">
              JASON EDITION MADE BY JASON
            </p>
            <h1 className="display-font mt-2 text-4xl leading-none sm:text-6xl">
              Malpractice
            </h1>
          </div>
          <button
            className="game-button rounded-full px-5 py-3 text-sm font-black tracking-widest"
            onClick={handleCreateGame}
            type="button"
          >
            New Game
          </button>
        </header>

        {!gameId ? (
          <section className="grid flex-1 place-items-center py-16 text-center">
            <div className="host-board max-w-4xl -rotate-1 rounded-[2.5rem] px-8 py-12">
              <p className="text-xl font-black uppercase tracking-[0.25em] text-yellow-300">
                No room code. No accounts.
              </p>
              <h2 className="display-font mt-5 text-5xl leading-none sm:text-7xl">
                Create tonight&apos;s game.
              </h2>
              <p className="mx-auto mt-6 max-w-2xl text-xl font-extrabold text-yellow-50">
                Players join from their phones with one link, write fake medical answers, and try
                to spot the obscure truth.
              </p>
              <button
                className="game-button mt-10 rounded-full px-9 py-4 text-xl font-black tracking-widest"
                onClick={handleCreateGame}
                type="button"
              >
                Create Game
              </button>
            </div>
          </section>
        ) : null}

        {gameId && !state ? (
          <section className="grid flex-1 place-items-center text-center">
            <p className="host-board display-font rounded-[2rem] px-8 py-6 text-2xl">
              Loading realtime game...
            </p>
          </section>
        ) : null}

        {state ? (
          <section className="grid flex-1 gap-6 py-6 lg:grid-cols-[1.35fr_0.65fr]">
            <div className="host-board -rotate-1 rounded-[2.5rem] p-4 sm:p-6">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <p className="text-sm font-black uppercase tracking-[0.35em] text-yellow-300">
                    Round {state.game.roundNumber} · Prompt {state.game.promptIndex + 1}/
                    {state.game.totalPrompts}
                  </p>
                </div>
                {state.game.phase !== "gameOver" ? (
                  <button
                    className="game-button rounded-full px-7 py-4 text-lg font-black tracking-widest"
                    onClick={handleAdvance}
                    type="button"
                  >
                    {nextActionLabel(state.game.phase)}
                  </button>
                ) : null}
              </div>

              {state.game.phase === "lobby" ? (
                <div className="mt-8 grid gap-6 xl:grid-cols-[320px_1fr]">
                  <div className="rounded-[2rem] border-4 border-yellow-200 bg-white p-4 shadow-[0_8px_0_#805500]">
                    {qrUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img alt="Phone join QR code" className="h-full w-full" src={qrUrl} />
                    ) : null}
                  </div>
                  <div className="flex flex-col justify-center">
                    <p className="display-font text-3xl text-yellow-100">Join on your phone:</p>
                    <p className="mt-3 break-all rounded-2xl border-2 border-yellow-200/60 bg-yellow-200 p-4 font-mono text-lg font-bold text-[var(--ink)]">
                      {joinLink}
                    </p>
                    <p className="mt-5 text-lg font-extrabold text-yellow-50">
                      Fibbage works best with 4+ players, but this build will let you start once
                      your group is ready.
                    </p>
                  </div>
                </div>
              ) : null}

              {state.prompt && state.game.phase !== "leaderboard" && state.game.phase !== "gameOver" ? (
                <div className="mt-8">
                  <p className="display-font text-3xl leading-tight text-[var(--cream)] drop-shadow-[0_4px_0_rgba(0,0,0,0.65)] sm:text-5xl">
                    {state.prompt.question}
                  </p>
                </div>
              ) : null}

              {state.game.phase === "submitting" ? (
                <div className="phase-ribbon mt-10 flex flex-wrap items-center justify-between gap-5 rounded-3xl px-6 py-5">
                  <div>
                    <p className="display-font text-3xl">
                      {state.progress.submitted}/{state.progress.total} lies submitted
                    </p>
                    <p className="mt-2 text-lg font-black text-green-50">
                      Waiting on phones. Open voting when you want to keep the party moving.
                    </p>
                  </div>
                  <CountdownTimer
                    className="rounded-2xl bg-black/25 px-5 py-3 text-center text-white"
                    endsAt={state.game.phaseEndsAt}
                    label="Submission timer"
                  />
                </div>
              ) : null}

              {state.game.phase === "voting" ? (
                <div className="mt-8 grid gap-4 sm:grid-cols-2">
                  {state.choices.map((choice) => (
                    <div
                      className="answer-tile rounded-3xl p-5 text-center text-2xl font-black uppercase tracking-tight"
                      key={choice._id}
                    >
                      {choice.text}
                    </div>
                  ))}
                  <div className="phase-ribbon rounded-3xl p-5 sm:col-span-2">
                    <p className="display-font text-3xl">
                      {state.progress.voted}/{state.progress.total} votes locked
                    </p>
                  </div>
                </div>
              ) : null}

              {state.game.phase === "reveal" && state.prompt ? (
                <div className="mt-8">
                  <div className="phase-ribbon rounded-3xl p-6">
                    <p className="text-sm font-black uppercase tracking-[0.35em] text-green-50">
                      The medical truth
                    </p>
                    <p className="display-font mt-2 text-5xl">{state.prompt.truth}</p>
                    <p className="mt-4 text-xl font-black text-green-50">{state.prompt.explanation}</p>
                  </div>
                  <div className="mt-6 grid gap-4">
                    {state.choices.map((choice) => (
                      <div
                        className={`rounded-3xl p-5 ${
                          choice.isTruth
                            ? "phase-ribbon"
                            : "answer-tile"
                        }`}
                        key={choice._id}
                      >
                        <div className="flex flex-wrap items-center justify-between gap-3">
                          <p className="text-3xl font-black uppercase tracking-tight">{choice.text}</p>
                          <p className="rounded-full bg-black px-4 py-2 text-sm font-black uppercase tracking-widest text-yellow-100">
                            {choice.isTruth ? "Truth" : choice.ownerName ?? "House lie"}
                          </p>
                        </div>
                        <p className="mt-3 text-lg font-extrabold">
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

            <aside className="rotate-1 rounded-[2rem] border-4 border-[#4a2f00] bg-[#fff5a4] p-6 shadow-[0_10px_0_#4a2f00]">
              <h3 className="display-font text-2xl text-[#241805]">Players</h3>
              <div className="mt-5 grid gap-3">
                {state.players.length === 0 ? (
                  <p className="rounded-2xl bg-[#241805] p-4 font-black text-yellow-100">
                    Waiting for phones to join.
                  </p>
                ) : (
                  state.players.map((player) => (
                    <div
                      className="flex items-center justify-between rounded-2xl border-2 border-[#4a2f00] bg-white px-4 py-3 shadow-[0_4px_0_#c98716]"
                      key={player._id}
                    >
                      <span className="font-black uppercase tracking-tight">{player.name}</span>
                      <span className="display-font text-[var(--hot-green-dark)]">{player.score}</span>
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
