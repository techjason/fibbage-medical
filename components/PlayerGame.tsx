"use client";

import { useMutation, useQuery } from "convex/react";
import type { FunctionReturnType } from "convex/server";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { CountdownTimer } from "@/components/CountdownTimer";
import { api } from "@/convex/_generated/api";
import type { Id } from "@/convex/_generated/dataModel";

const playerIdStorageKey = "medical-fibbage-player-id";
const playerNameStorageKey = "medical-fibbage-player-name";

type PlayerState = FunctionReturnType<typeof api.game.getPlayerState>;

function makePlayerId() {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }
  return `player-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function PlayerShell({ children }: { children: React.ReactNode }) {
  return (
    <main className="showtime-bg game-shell min-h-screen px-4 py-5 text-[var(--ink)]">
      <div className="mx-auto max-w-md">{children}</div>
    </main>
  );
}

function ScoreStrip({ state }: { state: PlayerState }) {
  if (!state.player) {
    return null;
  }

  return (
    <div className="phone-card mb-5 rounded-[2rem] p-4">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs font-black uppercase tracking-[0.3em] text-[var(--hot-green-dark)]">
            {state.player.name}
          </p>
          <p className="text-sm font-extrabold text-[#5c3b00]">
            Round {state.game.roundNumber} · {state.game.promptIndex + 1}/
            {state.game.totalPrompts}
          </p>
        </div>
        <p className="display-font text-3xl text-[var(--hot-green-dark)]">{state.player.score}</p>
      </div>
      {state.player.isSpectator ? (
        <p className="mt-3 rounded-2xl bg-[#241805] px-3 py-2 text-sm font-black text-yellow-100">
          You joined after the game started, so you are watching this one.
        </p>
      ) : null}
    </div>
  );
}

export function PlayerGame() {
  const searchParams = useSearchParams();
  const rawGameId = searchParams.get("game");
  const gameId = rawGameId ? (rawGameId as Id<"games">) : null;
  const [clientPlayerId, setClientPlayerId] = useState("");
  const [name, setName] = useState("");
  const [lie, setLie] = useState("");
  const [error, setError] = useState("");
  const joinGame = useMutation(api.game.joinGame);
  const submitLie = useMutation(api.game.submitLie);
  const castVote = useMutation(api.game.castVote);
  const state = useQuery(
    api.game.getPlayerState,
    gameId && clientPlayerId ? { gameId, clientPlayerId } : "skip",
  );

  useEffect(() => {
    queueMicrotask(() => {
      let storedPlayerId = window.localStorage.getItem(playerIdStorageKey);
      if (!storedPlayerId) {
        storedPlayerId = makePlayerId();
        window.localStorage.setItem(playerIdStorageKey, storedPlayerId);
      }
      setClientPlayerId(storedPlayerId);
      setName(window.localStorage.getItem(playerNameStorageKey) ?? "");
    });
  }, []);

  async function handleJoin(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!gameId || !clientPlayerId) {
      return;
    }

    setError("");
    try {
      await joinGame({ gameId, clientPlayerId, name });
      window.localStorage.setItem(playerNameStorageKey, name);
    } catch (caughtError) {
      setError(caughtError instanceof Error ? caughtError.message : "Could not join.");
    }
  }

  async function handleSubmitLie(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!gameId || !clientPlayerId) {
      return;
    }

    setError("");
    try {
      await submitLie({ gameId, clientPlayerId, text: lie });
    } catch (caughtError) {
      setError(caughtError instanceof Error ? caughtError.message : "Could not submit lie.");
    }
  }

  async function handleVote(choiceId: Id<"choices">) {
    if (!gameId || !clientPlayerId) {
      return;
    }

    setError("");
    try {
      await castVote({ gameId, clientPlayerId, choiceId });
    } catch (caughtError) {
      setError(caughtError instanceof Error ? caughtError.message : "Could not vote.");
    }
  }

  if (!gameId) {
    return (
      <PlayerShell>
        <div className="phone-card mt-20 rounded-[2rem] p-6">
          <h1 className="display-font text-3xl">Missing game link</h1>
          <p className="mt-3 text-lg font-extrabold text-[#5c3b00]">
            Scan the QR code on the host screen to join.
          </p>
        </div>
      </PlayerShell>
    );
  }

  if (!clientPlayerId || !state) {
    return (
      <PlayerShell>
        <p className="phone-card display-font mt-20 rounded-[2rem] p-6 text-center text-xl">
          Loading game...
        </p>
      </PlayerShell>
    );
  }

  if (!state.player) {
    return (
      <PlayerShell>
        <form
          className="phone-card mt-16 rounded-[2rem] p-6"
          onSubmit={handleJoin}
        >
          <p className="text-sm font-black uppercase tracking-[0.35em] text-[var(--hot-green-dark)]">
            Malpractice
          </p>
          <h1 className="display-font mt-4 text-4xl leading-none">Join the game</h1>
          <label className="mt-8 block text-sm font-black uppercase tracking-widest text-[#5c3b00]">
            Display name
            <input
              className="mt-3 w-full rounded-2xl border-4 border-[#4a2f00] bg-white px-4 py-4 text-xl font-black text-[var(--ink)] outline-none transition focus:ring-4 focus:ring-[var(--hot-green)]"
              maxLength={24}
              onChange={(event) => setName(event.target.value)}
              placeholder="Dr. Birthday"
              value={name}
            />
          </label>
          {error ? (
            <p className="mt-4 rounded-2xl bg-red-700 p-3 font-black text-white">{error}</p>
          ) : null}
          <button
            className="game-button mt-6 w-full rounded-full px-6 py-4 text-xl font-black tracking-widest"
            type="submit"
          >
            Join
          </button>
        </form>
      </PlayerShell>
    );
  }

  return (
    <PlayerShell>
      <ScoreStrip state={state} />

      {error ? <p className="mb-4 rounded-2xl bg-red-700 p-3 font-black text-white">{error}</p> : null}

      {state.game.phase === "lobby" ? (
        <div className="phone-card rounded-[2rem] p-6">
          <h1 className="display-font text-4xl">You&apos;re in.</h1>
          <p className="mt-3 text-lg font-extrabold text-[#5c3b00]">
            Watch the big screen. The host will start soon.
          </p>
          <div className="mt-6 grid gap-2">
            {state.players.map((player) => (
              <div
                className="rounded-2xl border-2 border-[#4a2f00] bg-white px-4 py-3 font-black uppercase tracking-tight shadow-[0_4px_0_#c98716]"
                key={player._id}
              >
                {player.name}
              </div>
            ))}
          </div>
        </div>
      ) : null}

      {state.game.phase === "submitting" && state.prompt ? (
        <form
          className="phone-card rounded-[2rem] p-6"
          onSubmit={handleSubmitLie}
        >
          <h1 className="display-font text-2xl leading-tight">{state.prompt.question}</h1>
          <CountdownTimer
            className="phase-ribbon mt-5 rounded-2xl p-4 text-center"
            endsAt={state.game.phaseEndsAt}
            label="Submit before"
          />
          {state.hasSubmitted ? (
            <div className="phase-ribbon mt-6 rounded-2xl p-4">
              Lie submitted: <span className="font-black">{state.submittedText}</span>
            </div>
          ) : (
            <>
              <textarea
                className="mt-6 min-h-32 w-full rounded-2xl border-4 border-[#4a2f00] bg-white px-4 py-4 text-xl font-black text-[var(--ink)] outline-none transition focus:ring-4 focus:ring-[var(--hot-green)]"
                maxLength={80}
                onChange={(event) => setLie(event.target.value)}
                placeholder="Make up a plausible medical lie..."
                value={lie}
              />
              <button
                className="game-button mt-5 w-full rounded-full px-6 py-4 text-xl font-black tracking-widest"
                type="submit"
              >
                Submit Lie
              </button>
            </>
          )}
        </form>
      ) : null}

      {state.game.phase === "voting" ? (
        <div className="phone-card rounded-[2rem] p-6">
          <h1 className="display-font text-3xl">Pick the truth.</h1>
          <div className="mt-5 grid gap-3">
            {state.choices.map((choice) => (
              <button
                className={`answer-tile rounded-2xl px-4 py-4 text-left text-xl font-black uppercase tracking-tight ${
                  state.votedChoiceId === choice._id
                    ? "outline outline-4 outline-[var(--hot-green)]"
                    : ""
                } ${choice.isOwnLie ? "opacity-45 grayscale" : ""}`}
                disabled={choice.isOwnLie}
                key={choice._id}
                onClick={() => handleVote(choice._id)}
                type="button"
              >
                {choice.text}
                {choice.isOwnLie ? (
                  <span className="mt-1 block text-sm font-black uppercase tracking-widest">
                    Your lie
                  </span>
                ) : null}
              </button>
            ))}
          </div>
        </div>
      ) : null}

      {(state.game.phase === "reveal" || state.game.phase === "leaderboard") ? (
        <div className="phone-card rounded-[2rem] p-6">
          <h1 className="display-font text-3xl">Reveal time.</h1>
          {state.prompt?.truth ? (
            <div className="phase-ribbon mt-5 rounded-2xl p-4">
              <p className="text-sm font-black uppercase tracking-widest text-green-50">Truth</p>
              <p className="display-font text-3xl">{state.prompt.truth}</p>
              <p className="mt-2 font-black text-green-50">{state.prompt.explanation}</p>
            </div>
          ) : null}
          <p className="mt-5 font-extrabold text-[#5c3b00]">
            Watch the host screen for who fooled whom.
          </p>
        </div>
      ) : null}

      {state.game.phase === "gameOver" ? (
        <div className="phone-card rounded-[2rem] p-6">
          <h1 className="display-font text-4xl">Game over.</h1>
          <div className="mt-6 grid gap-3">
            {[...state.players]
              .sort((a, b) => b.score - a.score)
              .map((player, index) => (
                <div
                  className="answer-tile flex items-center justify-between rounded-2xl px-4 py-3"
                  key={player._id}
                >
                  <span className="font-black uppercase tracking-tight">
                    {index + 1}. {player.name}
                  </span>
                  <span className="display-font text-[var(--hot-green-dark)]">{player.score}</span>
                </div>
              ))}
          </div>
        </div>
      ) : null}
    </PlayerShell>
  );
}
