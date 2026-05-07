/// <reference types="vite/client" />

import { convexTest } from "convex-test";
import { describe, expect, test } from "vitest";
import { api } from "./_generated/api";
import type { Id } from "./_generated/dataModel";
import schema from "./schema";

const modules = import.meta.glob("./**/*.ts");

const truthByQuestion = new Map([
  [
    "Inferior shoulder dislocation can often be described as a Harry Potter spell ____.",
    "luxatio erecta",
  ],
  [
    "A rare metabolic disorder can make a patient's urine smell like ____.",
    "maple syrup",
  ],
  [
    "In a bizarre neurologic syndrome, a limb may seem to act on its own, giving rise to ____ syndrome.",
    "alien hand",
  ],
  [
    "A coved ST elevation in V1-V3 that can predict sudden death is a clue to ____ syndrome.",
    "Brugada",
  ],
  [
    "Long-term silver exposure can turn skin a slate-blue color, a condition called ____.",
    "argyria",
  ],
  [
    "Excessive hair growth over the body has the excellent nickname ____ syndrome.",
    "werewolf",
  ],
  [
    "A delusion that you are dead, missing organs, or do not exist is known as ____ syndrome.",
    "Cotard",
  ],
  [
    "Migrating red patches on the tongue have the surprisingly cartographic name ____ tongue.",
    "geographic",
  ],
  [
    "Wilson disease can produce a midbrain MRI pattern nicknamed the face of the giant ____.",
    "panda",
  ],
  [
    "Compression of the left renal vein between the aorta and SMA is called ____ syndrome.",
    "nutcracker",
  ],
  [
    "A parasomnia where someone hears a sudden loud imaginary bang while falling asleep is ____ syndrome.",
    "exploding head",
  ],
  [
    "Fibrodysplasia ossificans progressiva is nicknamed ____ syndrome because soft tissues turn into bone.",
    "stone man",
  ],
  [
    "Migraine or epilepsy can make body parts or rooms feel huge or tiny, called Alice in ____ syndrome.",
    "Wonderland",
  ],
  [
    "Trimethylaminuria is better known by the socially devastating name ____ odor syndrome.",
    "fish",
  ],
  [
    "Dilated abdominal wall veins from portal hypertension are called caput ____.",
    "medusae",
  ],
  [
    "A rare exaggerated startle disorder was historically called Jumping Frenchmen of ____.",
    "Maine",
  ],
  [
    "After stroke or trauma, some patients suddenly sound like they have a new accent: ____ accent syndrome.",
    "foreign",
  ],
  [
    "Congenital central hypoventilation syndrome is also called ____'s curse.",
    "Ondine",
  ],
  ["Tularemia has the deceptively cute nickname ____ fever.", "rabbit"],
  [
    "The joke radiology sign where the penis points toward the pathology is the ____ sign.",
    "Throckmorton",
  ],
  [
    "Elongated stained filiform papillae can give the diagnosis the charming name black ____ tongue.",
    "hairy",
  ],
  ["The old teaching says pheochromocytomas follow a rule of ____.", "10s"],
  [
    "Paired white transverse nail bands associated with hypoalbuminemia are called ____ lines.",
    "Muehrcke",
  ],
  [
    "A shock-like sensation down the spine when flexing the neck is ____ sign.",
    "Lhermitte",
  ],
]);

async function createStartedGame() {
  const t = convexTest(schema, modules);
  const gameId = await t.mutation(api.game.createOrResetGame, {});
  await t.mutation(api.game.joinGame, {
    gameId,
    clientPlayerId: "player-1",
    name: "Ada",
  });
  await t.mutation(api.game.joinGame, {
    gameId,
    clientPlayerId: "player-2",
    name: "Ben",
  });
  await t.mutation(api.game.joinGame, {
    gameId,
    clientPlayerId: "player-3",
    name: "Cam",
  });
  await t.mutation(api.game.startGame, { gameId });
  return { t, gameId };
}

describe("medical fibbage game flow", () => {
  test("joins players and exposes lobby state in realtime query shape", async () => {
    const t = convexTest(schema, modules);
    const gameId = await t.mutation(api.game.createOrResetGame, {});

    await t.mutation(api.game.joinGame, {
      gameId,
      clientPlayerId: "phone-1",
      name: "Dr. Phone",
    });

    const hostState = await t.query(api.game.getHostState, { gameId });

    expect(hostState.game.phase).toBe("lobby");
    expect(hostState.players).toMatchObject([{ name: "Dr. Phone", score: 0 }]);
  });

  test("rejects answers that match the current medical truth", async () => {
    const { t, gameId } = await createStartedGame();
    const playerState = await t.query(api.game.getPlayerState, {
      gameId,
      clientPlayerId: "player-1",
    });
    const truth = playerState.prompt
      ? truthByQuestion.get(playerState.prompt.question)
      : undefined;

    expect(truth).toBeDefined();
    await expect(
      t.mutation(api.game.submitLie, {
        gameId,
        clientPlayerId: "player-1",
        text: truth ?? "",
      }),
    ).rejects.toThrow("Too close to the truth");
  });

  test("starts submission rounds with a two minute timer", async () => {
    const { t, gameId } = await createStartedGame();
    const hostState = await t.query(api.game.getHostState, { gameId });

    expect(hostState.game.phase).toBe("submitting");
    expect(hostState.game.phaseEndsAt).toBe(hostState.game.phaseStartedAt + 120000);
  });

  test("prevents voting for your own lie and scores truth picks plus fooled players", async () => {
    const { t, gameId } = await createStartedGame();

    await t.mutation(api.game.submitLie, {
      gameId,
      clientPlayerId: "player-1",
      text: "a cursed clavicle",
    });
    await t.mutation(api.game.submitLie, {
      gameId,
      clientPlayerId: "player-2",
      text: "the spleen salute",
    });
    await t.mutation(api.game.submitLie, {
      gameId,
      clientPlayerId: "player-3",
      text: "reverse hiccup reflex",
    });
    await t.mutation(api.game.advancePhase, { gameId });

    const votingState = await t.query(api.game.getHostState, { gameId });
    const truthChoice = votingState.choices.find((choice) => choice.isTruth);
    const playerOneLie = votingState.choices.find(
      (choice) => choice.ownerName === "Ada",
    );

    expect(truthChoice).toBeDefined();
    expect(playerOneLie).toBeDefined();
    await expect(
      t.mutation(api.game.castVote, {
        gameId,
        clientPlayerId: "player-1",
        choiceId: playerOneLie?._id as Id<"choices">,
      }),
    ).rejects.toThrow("own lie");

    await t.mutation(api.game.castVote, {
      gameId,
      clientPlayerId: "player-2",
      choiceId: playerOneLie?._id as Id<"choices">,
    });
    await t.mutation(api.game.castVote, {
      gameId,
      clientPlayerId: "player-3",
      choiceId: truthChoice?._id as Id<"choices">,
    });
    await t.mutation(api.game.advancePhase, { gameId });

    const revealState = await t.query(api.game.getHostState, { gameId });
    const scores = new Map(revealState.players.map((player) => [player.name, player.score]));

    expect(scores.get("Ada")).toBe(500);
    expect(scores.get("Ben")).toBe(0);
    expect(scores.get("Cam")).toBe(1000);
  });
});
