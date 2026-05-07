import { v } from "convex/values";
import { mutation, query, type MutationCtx, type QueryCtx } from "./_generated/server";
import type { Doc, Id } from "./_generated/dataModel";

const NORMAL_PROMPTS_PER_ROUND = 3;
const PROMPTS_PER_GAME = 7;

const fallbackLies = [
  "the splenic wink",
  "pseudopseudohypoxia",
  "the ghost reflex",
  "foramen ridiculousum",
  "a reverse Babinski",
  "the midnight spleen",
  "Hoffa's hiccup",
  "the wandering uvula",
];

const seedPrompts = [
  {
    key: "luxatio-erecta",
    category: "Orthopedic Spells",
    question:
      "Inferior shoulder dislocation can often be described as a Harry Potter spell ____.",
    truth: "luxatio erecta",
    acceptedAliases: ["luxatio erecta"],
    explanation:
      "Luxatio erecta is the classic name for inferior glenohumeral dislocation, often with the arm stuck overhead.",
    difficulty: 2,
    isFinal: false,
  },
  {
    key: "maple-syrup-urine",
    category: "Forbidden Fluids",
    question:
      "A rare metabolic disorder can make a patient's urine smell like ____.",
    truth: "maple syrup",
    acceptedAliases: ["maple syrup", "maple-syrup"],
    explanation:
      "Maple syrup urine disease is named for the sweet odor caused by branched-chain amino acid buildup.",
    difficulty: 1,
    isFinal: false,
  },
  {
    key: "alien-hand",
    category: "Neurology Is Haunted",
    question:
      "In a bizarre neurologic syndrome, a limb may seem to act on its own, giving rise to ____ syndrome.",
    truth: "alien hand",
    acceptedAliases: ["alien hand", "alien hand syndrome"],
    explanation:
      "Alien hand syndrome can follow corpus callosum or frontal lesions and makes a limb feel autonomous.",
    difficulty: 1,
    isFinal: false,
  },
  {
    key: "brugadas-sign",
    category: "Cardiology Curses",
    question:
      "A coved ST elevation in V1-V3 that can predict sudden death is a clue to ____ syndrome.",
    truth: "Brugada",
    acceptedAliases: ["brugada", "brugada syndrome"],
    explanation:
      "Brugada syndrome is a sodium-channel disorder associated with ventricular arrhythmias and sudden cardiac death.",
    difficulty: 2,
    isFinal: false,
  },
  {
    key: "blue-man",
    category: "Dermatology Paint Samples",
    question:
      "Long-term silver exposure can turn skin a slate-blue color, a condition called ____.",
    truth: "argyria",
    acceptedAliases: ["argyria"],
    explanation:
      "Argyria is silver deposition in tissue, classically causing blue-gray discoloration.",
    difficulty: 2,
    isFinal: false,
  },
  {
    key: "werewolf-syndrome",
    category: "Monster Manual Medicine",
    question:
      "Excessive hair growth over the body has the excellent nickname ____ syndrome.",
    truth: "werewolf",
    acceptedAliases: ["werewolf", "werewolf syndrome", "hypertrichosis"],
    explanation:
      "Hypertrichosis is sometimes called werewolf syndrome because of generalized excessive hair growth.",
    difficulty: 1,
    isFinal: false,
  },
  {
    key: "walking-corpse",
    category: "Psychiatry After Midnight",
    question:
      "A delusion that you are dead, missing organs, or do not exist is known as ____ syndrome.",
    truth: "Cotard",
    acceptedAliases: ["cotard", "cotard syndrome", "cotard's syndrome"],
    explanation:
      "Cotard syndrome is a nihilistic delusion involving death, nonexistence, or bodily absence.",
    difficulty: 2,
    isFinal: false,
  },
  {
    key: "geographic-tongue",
    category: "Mouth Maps",
    question:
      "Migrating red patches on the tongue have the surprisingly cartographic name ____ tongue.",
    truth: "geographic",
    acceptedAliases: ["geographic", "geographic tongue"],
    explanation:
      "Geographic tongue is benign migratory glossitis with map-like erythematous patches.",
    difficulty: 1,
    isFinal: false,
  },
  {
    key: "panda-sign",
    category: "Radiology Zoo",
    question:
      "Wilson disease can produce a midbrain MRI pattern nicknamed the face of the giant ____.",
    truth: "panda",
    acceptedAliases: ["panda", "giant panda", "face of the giant panda"],
    explanation:
      "The face of the giant panda sign is a classic MRI description in Wilson disease.",
    difficulty: 2,
    isFinal: false,
  },
  {
    key: "nutcracker",
    category: "Vascular Kitchenware",
    question:
      "Compression of the left renal vein between the aorta and SMA is called ____ syndrome.",
    truth: "nutcracker",
    acceptedAliases: ["nutcracker", "nutcracker syndrome"],
    explanation:
      "Nutcracker syndrome can cause hematuria and flank pain from left renal vein compression.",
    difficulty: 2,
    isFinal: false,
  },
  {
    key: "exploding-head",
    category: "Sleep Lab Disasters",
    question:
      "A parasomnia where someone hears a sudden loud imaginary bang while falling asleep is ____ syndrome.",
    truth: "exploding head",
    acceptedAliases: ["exploding head", "exploding head syndrome"],
    explanation:
      "Exploding head syndrome is benign but dramatic, involving perceived explosive noises during sleep transitions.",
    difficulty: 1,
    isFinal: false,
  },
  {
    key: "stone-man",
    category: "Genetics Boss Fights",
    question:
      "Fibrodysplasia ossificans progressiva is nicknamed ____ syndrome because soft tissues turn into bone.",
    truth: "stone man",
    acceptedAliases: ["stone man", "stone man syndrome", "stoneman"],
    explanation:
      "Fibrodysplasia ossificans progressiva causes progressive heterotopic ossification after minor trauma.",
    difficulty: 2,
    isFinal: false,
  },
  {
    key: "alice-wonderland",
    category: "Neuro Fairytales",
    question:
      "Migraine or epilepsy can make body parts or rooms feel huge or tiny, called Alice in ____ syndrome.",
    truth: "Wonderland",
    acceptedAliases: ["wonderland", "alice in wonderland", "alice in wonderland syndrome"],
    explanation:
      "Alice in Wonderland syndrome involves distorted perception of body size, distance, or time.",
    difficulty: 1,
    isFinal: false,
  },
  {
    key: "fish-odor",
    category: "Biochemistry Smells Bad",
    question:
      "Trimethylaminuria is better known by the socially devastating name ____ odor syndrome.",
    truth: "fish",
    acceptedAliases: ["fish", "fish odor", "fish odour", "fish odor syndrome"],
    explanation:
      "Trimethylaminuria prevents normal trimethylamine breakdown, causing a fishy body odor.",
    difficulty: 1,
    isFinal: false,
  },
  {
    key: "caput-medusae",
    category: "Mythology Rounds",
    question:
      "Dilated abdominal wall veins from portal hypertension are called caput ____.",
    truth: "medusae",
    acceptedAliases: ["medusae", "caput medusae"],
    explanation:
      "Caput medusae means the head of Medusa, describing radiating abdominal veins.",
    difficulty: 2,
    isFinal: false,
  },
  {
    key: "jumping-frenchmen",
    category: "Startle Reflex Lore",
    question:
      "A rare exaggerated startle disorder was historically called Jumping Frenchmen of ____.",
    truth: "Maine",
    acceptedAliases: ["maine"],
    explanation:
      "Jumping Frenchmen of Maine described extreme startle responses among 19th-century lumberjacks.",
    difficulty: 3,
    isFinal: false,
  },
  {
    key: "foreign-accent",
    category: "Speech Plot Twists",
    question:
      "After stroke or trauma, some patients suddenly sound like they have a new accent: ____ accent syndrome.",
    truth: "foreign",
    acceptedAliases: ["foreign", "foreign accent", "foreign accent syndrome"],
    explanation:
      "Foreign accent syndrome is a motor speech disorder where articulation changes resemble another accent.",
    difficulty: 1,
    isFinal: false,
  },
  {
    key: "ondines-curse",
    category: "Respiratory Folklore",
    question:
      "Congenital central hypoventilation syndrome is also called ____'s curse.",
    truth: "Ondine",
    acceptedAliases: ["ondine", "ondine's curse", "ondines curse"],
    explanation:
      "Ondine's curse describes failure of automatic breathing, especially during sleep.",
    difficulty: 3,
    isFinal: false,
  },
  {
    key: "rabbit-fever",
    category: "Zoonotic Petting Zoo",
    question:
      "Tularemia has the deceptively cute nickname ____ fever.",
    truth: "rabbit",
    acceptedAliases: ["rabbit", "rabbit fever"],
    explanation:
      "Tularemia is a Francisella tularensis infection associated with rabbits, ticks, and ulceroglandular disease.",
    difficulty: 2,
    isFinal: false,
  },
  {
    key: "throckmorton",
    category: "Radiology Mischief",
    question:
      "The joke radiology sign where the penis points toward the pathology is the ____ sign.",
    truth: "Throckmorton",
    acceptedAliases: ["throckmorton", "throckmorton sign"],
    explanation:
      "Throckmorton's sign is a tongue-in-cheek radiology joke, not a serious diagnostic rule.",
    difficulty: 3,
    isFinal: false,
  },
  {
    key: "black-hairy-tongue",
    category: "Forbidden Oral Exams",
    question:
      "Elongated stained filiform papillae can give the diagnosis the charming name black ____ tongue.",
    truth: "hairy",
    acceptedAliases: ["hairy", "black hairy tongue"],
    explanation:
      "Black hairy tongue is benign elongation and staining of filiform papillae.",
    difficulty: 1,
    isFinal: false,
  },
  {
    key: "phaeochromocytoma-rule",
    category: "Endocrine Casino",
    question:
      "The old teaching says pheochromocytomas follow a rule of ____.",
    truth: "10s",
    acceptedAliases: ["10s", "tens", "rule of 10s", "rule of tens"],
    explanation:
      "The classic rule of 10s describes rough pheochromocytoma patterns, though modern genetics has outgrown it.",
    difficulty: 2,
    isFinal: false,
  },
  {
    key: "muehrcke-lines",
    category: "Nail Salon Pathology",
    question:
      "Paired white transverse nail bands associated with hypoalbuminemia are called ____ lines.",
    truth: "Muehrcke",
    acceptedAliases: ["muehrcke", "muehrcke's", "muehrcke lines", "muehrcke's lines"],
    explanation:
      "Muehrcke lines are paired white nail bands classically associated with low albumin.",
    difficulty: 3,
    isFinal: false,
  },
  {
    key: "lhermitte",
    category: "Electric Neck Facts",
    question:
      "A shock-like sensation down the spine when flexing the neck is ____ sign.",
    truth: "Lhermitte",
    acceptedAliases: ["lhermitte", "lhermitte's", "lhermitte sign", "lhermitte's sign"],
    explanation:
      "Lhermitte sign can occur with cervical cord demyelination or other dorsal column irritation.",
    difficulty: 2,
    isFinal: false,
  },
  {
    key: "final-dancing-plague",
    category: "Final Fibbage: Medical History Is Unwell",
    question:
      "In 1518, a strange outbreak in Strasbourg became famous as the dancing ____.",
    truth: "plague",
    acceptedAliases: ["plague", "dancing plague", "dancing plague of 1518"],
    explanation:
      "The Dancing Plague of 1518 was a bizarre episode of mass dancing in Strasbourg with debated causes.",
    difficulty: 2,
    isFinal: true,
  },
  {
    key: "final-tarrare",
    category: "Final Fibbage: Human Body Horror",
    question:
      "An 18th-century French showman famous for pathological hunger and eating almost anything was named ____.",
    truth: "Tarrare",
    acceptedAliases: ["tarrare"],
    explanation:
      "Tarrare is a legendary historical case of extreme polyphagia and profoundly unsettling eating behavior.",
    difficulty: 3,
    isFinal: true,
  },
  {
    key: "final-bathory",
    category: "Final Fibbage: Eponyms From Nightmares",
    question:
      "The severe inherited blistering disease epidermolysis bullosa has a dramatic nickname: ____ children.",
    truth: "butterfly",
    acceptedAliases: ["butterfly", "butterfly children"],
    explanation:
      "Children with epidermolysis bullosa are sometimes called butterfly children because their skin is fragile like wings.",
    difficulty: 2,
    isFinal: true,
  },
];

function normalizeAnswer(value: string) {
  return value
    .toLowerCase()
    .replace(/['’]/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim()
    .replace(/\s+/g, " ");
}

function hashString(value: string) {
  let hash = 2166136261;
  for (let index = 0; index < value.length; index += 1) {
    hash ^= value.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

function rotate<T>(items: T[], seed: number) {
  if (items.length === 0) {
    return items;
  }
  const start = seed % items.length;
  return [...items.slice(start), ...items.slice(0, start)];
}

function roundNumberForIndex(promptIndex: number, promptCount: number) {
  if (promptIndex >= promptCount - 1) {
    return 3;
  }
  if (promptIndex >= NORMAL_PROMPTS_PER_ROUND) {
    return 2;
  }
  return 1;
}

function pointsForRound(roundNumber: number) {
  if (roundNumber === 3) {
    return { truth: 3000, lie: 1500 };
  }
  if (roundNumber === 2) {
    return { truth: 2000, lie: 1000 };
  }
  return { truth: 1000, lie: 500 };
}

async function getGame(ctx: QueryCtx | MutationCtx, gameId: Id<"games">) {
  const game = await ctx.db.get(gameId);
  if (!game) {
    throw new Error("Game not found.");
  }
  return game;
}

async function getCurrentPrompt(ctx: QueryCtx | MutationCtx, game: Doc<"games">) {
  if (!game.currentPromptId) {
    return null;
  }
  return await ctx.db.get(game.currentPromptId);
}

async function getPlayerByClientId(
  ctx: QueryCtx | MutationCtx,
  gameId: Id<"games">,
  clientPlayerId: string,
) {
  return await ctx.db
    .query("players")
    .withIndex("by_gameId_and_clientPlayerId", (q) =>
      q.eq("gameId", gameId).eq("clientPlayerId", clientPlayerId),
    )
    .unique();
}

async function getPlayers(ctx: QueryCtx | MutationCtx, gameId: Id<"games">) {
  return await ctx.db
    .query("players")
    .withIndex("by_gameId", (q) => q.eq("gameId", gameId))
    .take(32);
}

async function getSubmissions(
  ctx: QueryCtx | MutationCtx,
  gameId: Id<"games">,
  promptId: Id<"prompts">,
) {
  return await ctx.db
    .query("submissions")
    .withIndex("by_gameId_and_promptId", (q) =>
      q.eq("gameId", gameId).eq("promptId", promptId),
    )
    .take(64);
}

async function getChoices(
  ctx: QueryCtx | MutationCtx,
  gameId: Id<"games">,
  promptId: Id<"prompts">,
) {
  const choices = await ctx.db
    .query("choices")
    .withIndex("by_gameId_and_promptId", (q) =>
      q.eq("gameId", gameId).eq("promptId", promptId),
    )
    .take(64);

  return choices.sort((a, b) => a.sortKey - b.sortKey);
}

async function getVotes(
  ctx: QueryCtx | MutationCtx,
  gameId: Id<"games">,
  promptId: Id<"prompts">,
) {
  return await ctx.db
    .query("votes")
    .withIndex("by_gameId_and_promptId", (q) =>
      q.eq("gameId", gameId).eq("promptId", promptId),
    )
    .take(64);
}

async function ensurePromptDocs(ctx: MutationCtx) {
  const promptIds: Id<"prompts">[] = [];

  for (const prompt of seedPrompts) {
    const existing = await ctx.db
      .query("prompts")
      .withIndex("by_key", (q) => q.eq("key", prompt.key))
      .unique();

    if (existing) {
      await ctx.db.patch(existing._id, prompt);
      promptIds.push(existing._id);
    } else {
      promptIds.push(await ctx.db.insert("prompts", prompt));
    }
  }

  return promptIds;
}

async function buildPromptOrder(ctx: MutationCtx) {
  const promptIds = await ensurePromptDocs(ctx);
  const promptDocs = [];
  for (const promptId of promptIds) {
    const prompt = await ctx.db.get(promptId);
    if (prompt) {
      promptDocs.push(prompt);
    }
  }

  const seed = Date.now();
  const normalPromptIds = rotate(
    promptDocs.filter((prompt) => !prompt.isFinal).map((prompt) => prompt._id),
    seed,
  ).slice(0, PROMPTS_PER_GAME - 1);
  const finalPromptIds = rotate(
    promptDocs.filter((prompt) => prompt.isFinal).map((prompt) => prompt._id),
    seed,
  );
  const finalPromptId = finalPromptIds[0];
  if (!finalPromptId) {
    throw new Error("At least one final prompt is required.");
  }

  return [...normalPromptIds, finalPromptId];
}

function publicPrompt(prompt: Doc<"prompts"> | null, showTruth: boolean) {
  if (!prompt) {
    return null;
  }

  return {
    _id: prompt._id,
    category: prompt.category,
    question: prompt.question,
    truth: showTruth ? prompt.truth : null,
    explanation: showTruth ? prompt.explanation : null,
    isFinal: prompt.isFinal,
  };
}

async function buildChoicesForPrompt(
  ctx: MutationCtx,
  game: Doc<"games">,
  prompt: Doc<"prompts">,
) {
  const existingChoices = await getChoices(ctx, game._id, prompt._id);
  if (existingChoices.length > 0) {
    return;
  }

  const now = Date.now();
  const players = (await getPlayers(ctx, game._id)).filter((player) => !player.isSpectator);
  const submissions = await getSubmissions(ctx, game._id, prompt._id);
  const submittedPlayerIds = new Set(submissions.map((submission) => submission.playerId));
  const usedAnswers = new Set(submissions.map((submission) => normalizeAnswer(submission.text)));

  for (const player of players) {
    if (submittedPlayerIds.has(player._id)) {
      continue;
    }

    const fallback = fallbackLies.find((lie) => !usedAnswers.has(normalizeAnswer(lie)));
    if (!fallback) {
      continue;
    }

    usedAnswers.add(normalizeAnswer(fallback));
    await ctx.db.insert("submissions", {
      gameId: game._id,
      promptId: prompt._id,
      playerId: player._id,
      text: fallback,
      isAutoLie: true,
      createdAt: now,
    });
  }

  const allSubmissions = await getSubmissions(ctx, game._id, prompt._id);
  const entries = [
    {
      text: prompt.truth,
      isTruth: true,
      playerId: null,
      submissionId: null,
    },
    ...allSubmissions.map((submission) => ({
      text: submission.text,
      isTruth: false,
      playerId: submission.playerId,
      submissionId: submission._id,
    })),
  ];

  for (const entry of entries) {
    await ctx.db.insert("choices", {
      gameId: game._id,
      promptId: prompt._id,
      submissionId: entry.submissionId,
      playerId: entry.playerId,
      text: entry.text,
      isTruth: entry.isTruth,
      sortKey: hashString(`${game._id}:${prompt._id}:${entry.text}`),
      createdAt: now,
    });
  }
}

async function scoreCurrentPrompt(
  ctx: MutationCtx,
  game: Doc<"games">,
  prompt: Doc<"prompts">,
) {
  const choices = await getChoices(ctx, game._id, prompt._id);
  const votes = await getVotes(ctx, game._id, prompt._id);
  const points = pointsForRound(game.roundNumber);
  const playerDelta = new Map<Id<"players">, number>();

  for (const vote of votes) {
    const choice = choices.find((candidate) => candidate._id === vote.choiceId);
    if (!choice) {
      continue;
    }

    if (choice.isTruth) {
      playerDelta.set(
        vote.voterPlayerId,
        (playerDelta.get(vote.voterPlayerId) ?? 0) + points.truth,
      );
    } else if (choice.playerId) {
      playerDelta.set(choice.playerId, (playerDelta.get(choice.playerId) ?? 0) + points.lie);
    }
  }

  for (const [playerId, delta] of playerDelta) {
    const player = await ctx.db.get(playerId);
    if (player) {
      await ctx.db.patch(playerId, { score: player.score + delta });
    }
  }
}

export const createOrResetGame = mutation({
  args: {},
  handler: async (ctx) => {
    const now = Date.now();
    const promptOrder = await buildPromptOrder(ctx);

    return await ctx.db.insert("games", {
      phase: "lobby",
      roundNumber: 1,
      promptIndex: 0,
      promptOrder,
      currentPromptId: null,
      phaseStartedAt: now,
      phaseEndsAt: null,
      createdAt: now,
      updatedAt: now,
    });
  },
});

export const joinGame = mutation({
  args: {
    gameId: v.id("games"),
    clientPlayerId: v.string(),
    name: v.string(),
  },
  handler: async (ctx, args) => {
    const game = await getGame(ctx, args.gameId);
    const now = Date.now();
    const name = args.name.trim().slice(0, 24);

    if (name.length < 1) {
      throw new Error("Enter a name first.");
    }

    const existing = await getPlayerByClientId(ctx, args.gameId, args.clientPlayerId);
    if (existing) {
      await ctx.db.patch(existing._id, {
        name,
        lastSeenAt: now,
      });
      return existing._id;
    }

    return await ctx.db.insert("players", {
      gameId: args.gameId,
      clientPlayerId: args.clientPlayerId,
      name,
      score: 0,
      likes: 0,
      joinedAt: now,
      lastSeenAt: now,
      isSpectator: game.phase !== "lobby",
    });
  },
});

export const startGame = mutation({
  args: {
    gameId: v.id("games"),
  },
  handler: async (ctx, args) => {
    const game = await getGame(ctx, args.gameId);
    if (game.promptOrder.length === 0) {
      throw new Error("No prompts are available.");
    }

    const now = Date.now();
    await ctx.db.patch(args.gameId, {
      phase: "submitting",
      promptIndex: 0,
      roundNumber: roundNumberForIndex(0, game.promptOrder.length),
      currentPromptId: game.promptOrder[0],
      phaseStartedAt: now,
      phaseEndsAt: now + 90000,
      updatedAt: now,
    });
  },
});

export const advancePhase = mutation({
  args: {
    gameId: v.id("games"),
  },
  handler: async (ctx, args) => {
    const game = await getGame(ctx, args.gameId);
    const now = Date.now();

    if (game.phase === "lobby") {
      if (game.promptOrder.length === 0) {
        throw new Error("No prompts are available.");
      }
      await ctx.db.patch(args.gameId, {
        phase: "submitting",
        promptIndex: 0,
        roundNumber: roundNumberForIndex(0, game.promptOrder.length),
        currentPromptId: game.promptOrder[0],
        phaseStartedAt: now,
        phaseEndsAt: now + 90000,
        updatedAt: now,
      });
      return;
    }

    const prompt = await getCurrentPrompt(ctx, game);
    if (!prompt) {
      throw new Error("No active prompt.");
    }

    if (game.phase === "submitting") {
      await buildChoicesForPrompt(ctx, game, prompt);
      await ctx.db.patch(args.gameId, {
        phase: "voting",
        phaseStartedAt: now,
        phaseEndsAt: now + 60000,
        updatedAt: now,
      });
      return;
    }

    if (game.phase === "voting") {
      await scoreCurrentPrompt(ctx, game, prompt);
      await ctx.db.patch(args.gameId, {
        phase: "reveal",
        phaseStartedAt: now,
        phaseEndsAt: null,
        updatedAt: now,
      });
      return;
    }

    if (game.phase === "reveal") {
      await ctx.db.patch(args.gameId, {
        phase: "leaderboard",
        phaseStartedAt: now,
        phaseEndsAt: null,
        updatedAt: now,
      });
      return;
    }

    if (game.phase === "leaderboard") {
      const nextPromptIndex = game.promptIndex + 1;
      if (nextPromptIndex >= game.promptOrder.length) {
        await ctx.db.patch(args.gameId, {
          phase: "gameOver",
          phaseStartedAt: now,
          phaseEndsAt: null,
          updatedAt: now,
        });
        return;
      }

      await ctx.db.patch(args.gameId, {
        phase: "submitting",
        promptIndex: nextPromptIndex,
        roundNumber: roundNumberForIndex(nextPromptIndex, game.promptOrder.length),
        currentPromptId: game.promptOrder[nextPromptIndex],
        phaseStartedAt: now,
        phaseEndsAt: now + 90000,
        updatedAt: now,
      });
      return;
    }

    if (game.phase === "gameOver") {
      return;
    }
  },
});

export const submitLie = mutation({
  args: {
    gameId: v.id("games"),
    clientPlayerId: v.string(),
    text: v.string(),
  },
  handler: async (ctx, args) => {
    const game = await getGame(ctx, args.gameId);
    if (game.phase !== "submitting") {
      throw new Error("Lie submissions are closed.");
    }

    const player = await getPlayerByClientId(ctx, args.gameId, args.clientPlayerId);
    if (!player || player.isSpectator) {
      throw new Error("Join the game before submitting.");
    }

    const prompt = await getCurrentPrompt(ctx, game);
    if (!prompt) {
      throw new Error("No active prompt.");
    }

    const text = args.text.trim().slice(0, 80);
    const normalizedText = normalizeAnswer(text);
    if (normalizedText.length < 1) {
      throw new Error("Write a lie first.");
    }

    const truthAliases = [prompt.truth, ...prompt.acceptedAliases].map(normalizeAnswer);
    if (truthAliases.some((alias) => alias === normalizedText || alias.includes(normalizedText))) {
      throw new Error("Too close to the truth. Make it sneakier.");
    }

    const existing = await ctx.db
      .query("submissions")
      .withIndex("by_promptId_and_playerId", (q) =>
        q.eq("promptId", prompt._id).eq("playerId", player._id),
      )
      .unique();

    const promptSubmissions = await getSubmissions(ctx, args.gameId, prompt._id);
    if (
      promptSubmissions.some(
        (submission) =>
          submission.playerId !== player._id && normalizeAnswer(submission.text) === normalizedText,
      )
    ) {
      throw new Error("Someone already used that lie. Try another.");
    }

    if (existing) {
      await ctx.db.patch(existing._id, {
        text,
        isAutoLie: false,
        createdAt: Date.now(),
      });
      return existing._id;
    }

    return await ctx.db.insert("submissions", {
      gameId: args.gameId,
      promptId: prompt._id,
      playerId: player._id,
      text,
      isAutoLie: false,
      createdAt: Date.now(),
    });
  },
});

export const castVote = mutation({
  args: {
    gameId: v.id("games"),
    clientPlayerId: v.string(),
    choiceId: v.id("choices"),
  },
  handler: async (ctx, args) => {
    const game = await getGame(ctx, args.gameId);
    if (game.phase !== "voting") {
      throw new Error("Voting is closed.");
    }

    const player = await getPlayerByClientId(ctx, args.gameId, args.clientPlayerId);
    if (!player || player.isSpectator) {
      throw new Error("Join the game before voting.");
    }

    const prompt = await getCurrentPrompt(ctx, game);
    if (!prompt) {
      throw new Error("No active prompt.");
    }

    const choice = await ctx.db.get(args.choiceId);
    if (!choice || choice.gameId !== args.gameId || choice.promptId !== prompt._id) {
      throw new Error("That choice is not available.");
    }
    if (choice.playerId === player._id) {
      throw new Error("You cannot vote for your own lie.");
    }

    const existing = await ctx.db
      .query("votes")
      .withIndex("by_promptId_and_voterPlayerId", (q) =>
        q.eq("promptId", prompt._id).eq("voterPlayerId", player._id),
      )
      .unique();

    if (existing) {
      await ctx.db.patch(existing._id, {
        choiceId: args.choiceId,
        createdAt: Date.now(),
      });
      return existing._id;
    }

    return await ctx.db.insert("votes", {
      gameId: args.gameId,
      promptId: prompt._id,
      choiceId: args.choiceId,
      voterPlayerId: player._id,
      createdAt: Date.now(),
    });
  },
});

export const getHostState = query({
  args: {
    gameId: v.id("games"),
  },
  handler: async (ctx, args) => {
    const game = await getGame(ctx, args.gameId);
    const prompt = await getCurrentPrompt(ctx, game);
    const players = (await getPlayers(ctx, args.gameId)).sort((a, b) => b.score - a.score);
    const activePlayers = players.filter((player) => !player.isSpectator);
    const submissions = prompt ? await getSubmissions(ctx, args.gameId, prompt._id) : [];
    const choices = prompt ? await getChoices(ctx, args.gameId, prompt._id) : [];
    const votes = prompt ? await getVotes(ctx, args.gameId, prompt._id) : [];
    const votesByChoice = new Map<Id<"choices">, Doc<"votes">[]>();

    for (const vote of votes) {
      const choiceVotes = votesByChoice.get(vote.choiceId) ?? [];
      choiceVotes.push(vote);
      votesByChoice.set(vote.choiceId, choiceVotes);
    }

    return {
      game: {
        _id: game._id,
        phase: game.phase,
        roundNumber: game.roundNumber,
        promptIndex: game.promptIndex,
        totalPrompts: game.promptOrder.length,
        phaseStartedAt: game.phaseStartedAt,
        phaseEndsAt: game.phaseEndsAt ?? null,
      },
      prompt: publicPrompt(
        prompt,
        game.phase === "reveal" || game.phase === "leaderboard" || game.phase === "gameOver",
      ),
      players: players.map((player) => ({
        _id: player._id,
        name: player.name,
        score: player.score,
        likes: player.likes,
        isSpectator: player.isSpectator,
      })),
      progress: {
        submitted: new Set(submissions.map((submission) => submission.playerId)).size,
        voted: new Set(votes.map((vote) => vote.voterPlayerId)).size,
        total: activePlayers.length,
      },
      choices: choices.map((choice) => {
        const owner = choice.playerId
          ? players.find((player) => player._id === choice.playerId)
          : null;
        const choiceVotes = votesByChoice.get(choice._id) ?? [];
        return {
          _id: choice._id,
          text: choice.text,
          isTruth: choice.isTruth,
          ownerName: owner?.name ?? null,
          voterNames: choiceVotes
            .map((vote) => players.find((player) => player._id === vote.voterPlayerId)?.name)
            .filter((name): name is string => Boolean(name)),
        };
      }),
    };
  },
});

export const getPlayerState = query({
  args: {
    gameId: v.id("games"),
    clientPlayerId: v.string(),
  },
  handler: async (ctx, args) => {
    const game = await getGame(ctx, args.gameId);
    const prompt = await getCurrentPrompt(ctx, game);
    const player = await getPlayerByClientId(ctx, args.gameId, args.clientPlayerId);
    const players = await getPlayers(ctx, args.gameId);
    const submissions = prompt ? await getSubmissions(ctx, args.gameId, prompt._id) : [];
    const choices = prompt ? await getChoices(ctx, args.gameId, prompt._id) : [];
    const votes = prompt ? await getVotes(ctx, args.gameId, prompt._id) : [];
    const ownSubmission = player
      ? submissions.find((submission) => submission.playerId === player._id)
      : null;
    const ownVote = player ? votes.find((vote) => vote.voterPlayerId === player._id) : null;

    return {
      game: {
        _id: game._id,
        phase: game.phase,
        roundNumber: game.roundNumber,
        promptIndex: game.promptIndex,
        totalPrompts: game.promptOrder.length,
        phaseEndsAt: game.phaseEndsAt ?? null,
      },
      prompt: publicPrompt(
        prompt,
        game.phase === "reveal" || game.phase === "leaderboard" || game.phase === "gameOver",
      ),
      player: player
        ? {
            _id: player._id,
            name: player.name,
            score: player.score,
            isSpectator: player.isSpectator,
          }
        : null,
      players: players.map((candidate) => ({
        _id: candidate._id,
        name: candidate.name,
        score: candidate.score,
        isSpectator: candidate.isSpectator,
      })),
      hasSubmitted: Boolean(ownSubmission),
      submittedText: ownSubmission?.text ?? null,
      votedChoiceId: ownVote?.choiceId ?? null,
      choices:
        game.phase === "voting" || game.phase === "reveal" || game.phase === "leaderboard"
          ? choices.map((choice) => ({
              _id: choice._id,
              text: choice.text,
              isOwnLie: choice.playerId === player?._id,
              isTruth:
                game.phase === "reveal" || game.phase === "leaderboard"
                  ? choice.isTruth
                  : false,
            }))
          : [],
    };
  },
});
