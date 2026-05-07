import { v } from "convex/values";
import { mutation, query, type MutationCtx, type QueryCtx } from "./_generated/server";
import type { Doc, Id } from "./_generated/dataModel";

const NORMAL_PROMPTS_PER_ROUND = 3;
const PROMPTS_PER_GAME = 7;
const SUBMISSION_DURATION_MS = 120000;
const VOTING_DURATION_MS = 60000;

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
    key: "alien-hand",
    question:
      "Alien hand syndrome describes people whose ____.",
    truth: "hand acts on its own",
    acceptedAliases: ["hand acts on its own", "limb acts on its own", "arm acts on its own", "hand moves by itself", "limb moves by itself", "arm moves by itself", "limb", "hand", "arm", "body part", "alien hand", "alien hand syndrome"],
    explanation:
      "Alien hand syndrome can follow corpus callosum or frontal lesions and makes a limb feel autonomous.",
    difficulty: 1,
    isFinal: false,
  },
  {
    key: "werewolf-syndrome",
    question:
      "Werewolf syndrome is ____.",
    truth: "hair growth",
    acceptedAliases: ["hair growth", "body hair", "hair", "hairiness", "excessive hair", "excess hair", "hypertrichosis"],
    explanation:
      "Hypertrichosis is sometimes called werewolf syndrome because of generalized excessive hair growth.",
    difficulty: 1,
    isFinal: false,
  },
  {
    key: "walking-corpse",
    question:
      "Cotard syndrome is ____.",
    truth: "believing you're dead",
    acceptedAliases: ["believing you're dead", "believing you are dead", "thinking you're dead", "thinking you are dead", "dead", "already dead", "a corpse", "missing organs", "do not exist", "nonexistent", "not real", "cotard", "cotard syndrome", "cotard's syndrome"],
    explanation:
      "Cotard syndrome is a nihilistic delusion involving death, nonexistence, or bodily absence.",
    difficulty: 2,
    isFinal: false,
  },

  {
    key: "panda-sign",
    question:
      "The 'face of the giant panda' sign is ____.",
    truth: "a brain MRI pattern",
    acceptedAliases: ["a brain mri pattern", "brain mri pattern", "mri pattern", "mri", "scan", "brain scan", "mri scan", "image", "imaging", "panda", "giant panda", "face of the giant panda"],
    explanation:
      "The face of the giant panda sign is a classic MRI description in Wilson disease.",
    difficulty: 2,
    isFinal: false,
  },
  {
    key: "nutcracker",
    question:
      "Nutcracker syndrome is ____.",
    truth: "a pinched kidney vein",
    acceptedAliases: ["a pinched kidney vein", "pinched kidney vein", "compressed kidney vein", "compressed blood vessel", "squeezed blood vessel", "pinched blood vessel", "compressed", "squeezed", "pinched", "trapped", "nutcracker", "nutcracker syndrome"],
    explanation:
      "Nutcracker syndrome can cause hematuria and flank pain from left renal vein compression.",
    difficulty: 2,
    isFinal: false,
  },
  {
    key: "exploding-head",
    question:
      "Exploding head syndrome describes people who ____.",
    truth: "hear loud bangs while falling asleep",
    acceptedAliases: ["hear loud bangs while falling asleep", "hear loud bangs", "hear bangs", "hear explosions", "hear booms", "hear loud noises", "loud bangs", "bangs", "explosions", "explosion", "booms", "loud noises", "exploding head", "exploding head syndrome"],
    explanation:
      "Exploding head syndrome is benign but dramatic, involving perceived explosive noises during sleep transitions.",
    difficulty: 1,
    isFinal: false,
  },
  {
    key: "stone-man",
    question:
      "Stone man syndrome is ____.",
    truth: "soft tissue turning into bone",
    acceptedAliases: ["soft tissue turning into bone", "soft tissues turning into bone", "turning tissue into bone", "turning into bone", "extra bone", "new bone", "bone", "bones", "stone man", "stone man syndrome", "stoneman"],
    explanation:
      "Fibrodysplasia ossificans progressiva causes progressive heterotopic ossification after minor trauma.",
    difficulty: 2,
    isFinal: false,
  },
  {
    key: "alice-wonderland",
    question:
      "Alice in Wonderland syndrome is a disorder of ____.",
    truth: "perception",
    acceptedAliases: ["perception", "senses", "sense", "reality", "body image", "size", "scale"],
    explanation:
      "Alice in Wonderland syndrome involves distorted perception of body size, distance, or time.",
    difficulty: 1,
    isFinal: false,
  },
  {
    key: "bbb-syndrome",
    question:
      "BBB syndrome is ____.",
    truth: "a midline development disorder",
    acceptedAliases: ["a midline development disorder", "midline development disorder", "midline birth defect disorder", "midline defects", "a genetic disorder", "genetic disorder", "opitz g bbb", "opitz g/bbb", "opitz syndrome"],
    explanation:
      "Opitz G/BBB syndrome is a rare genetic disorder affecting midline body structures, often including widely spaced eyes and airway, swallowing, or genital differences.",
    difficulty: 3,
    isFinal: false,
  },
  {
    key: "fish-odor",
    question:
      "Fish odor syndrome is ____.",
    truth: "a fishy body smell",
    acceptedAliases: ["a fishy body smell", "fishy body smell", "fishy body odor", "fishy body odour", "fishy", "fish", "fish smell", "fish odor", "fish odour", "body odor", "body odour", "bad odor", "bad odour", "trimethylaminuria"],
    explanation:
      "Trimethylaminuria prevents normal trimethylamine breakdown, causing a fishy body odor.",
    difficulty: 1,
    isFinal: false,
  },
  {
    key: "ondines-curse",
    question:
      "Ondine's curse is ____.",
    truth: "forgetting to breathe during sleep",
    acceptedAliases: ["forgetting to breathe during sleep", "forgetting to breathe", "not breathing during sleep", "failure to breathe during sleep", "breathe", "breath", "keep breathing", "breathe automatically", "automatic breathing", "ondine", "ondine's curse", "ondines curse"],
    explanation:
      "Ondine's curse describes failure of automatic breathing, especially during sleep.",
    difficulty: 3,
    isFinal: false,
  },
  {
    key: "abderhalden-reaction",
    question:
      "The Abderhalden reaction was ____.",
    truth: "an old pregnancy test",
    acceptedAliases: ["an old pregnancy test", "old pregnancy test", "obsolete pregnancy test", "pregnancy blood test", "blood test", "discredited pregnancy test", "abderhalden reaction"],
    explanation:
      "The Abderhalden reaction was an early, now-discredited blood test once proposed for pregnancy and other conditions.",
    difficulty: 3,
    isFinal: false,
  },
  {
    key: "anton-syndrome",
    question:
      "Anton syndrome describes people who ____.",
    truth: "are blind but deny it",
    acceptedAliases: ["are blind but deny it", "blind but deny it", "deny being blind", "think they can see", "cannot see but think they can", "blindness denial", "anton syndrome"],
    explanation:
      "Anton syndrome is cortical blindness with denial or unawareness of the blindness.",
    difficulty: 2,
    isFinal: false,
  },
  {
    key: "bier-spots",
    question:
      "Bier spots are ____.",
    truth: "pale spots on the skin",
    acceptedAliases: ["pale spots on the skin", "pale skin spots", "white skin spots", "small pale spots", "skin spots", "bier spots"],
    explanation:
      "Bier spots are small pale macules, usually on the arms or legs, related to blood vessel tone.",
    difficulty: 2,
    isFinal: false,
  },
  {
    key: "bielschowsky-test",
    question:
      "The Bielschowsky test is ____.",
    truth: "a head tilt eye test",
    acceptedAliases: ["a head tilt eye test", "head tilt eye test", "head tilt test", "eye muscle test", "double vision test", "trochlear nerve test", "bielschowsky test"],
    explanation:
      "The Bielschowsky head tilt test helps evaluate vertical double vision, especially superior oblique or trochlear nerve problems.",
    difficulty: 3,
    isFinal: false,
  },
  {
    key: "dance-sign",
    question:
      "Dance's sign is ____.",
    truth: "an empty right lower belly",
    acceptedAliases: ["an empty right lower belly", "empty right lower belly", "empty right lower abdomen", "empty right lower quadrant", "missing bowel feeling", "intussusception sign", "dance sign", "dance's sign"],
    explanation:
      "Dance's sign is emptiness in the right lower abdomen, classically described with intussusception.",
    difficulty: 3,
    isFinal: false,
  },
  {
    key: "fahr-disease",
    question:
      "Fahr disease is ____.",
    truth: "calcium buildup in the brain",
    acceptedAliases: ["calcium buildup in the brain", "brain calcium buildup", "brain calcification", "calcified brain areas", "basal ganglia calcification", "fahr disease"],
    explanation:
      "Fahr disease involves abnormal calcification in deep brain structures such as the basal ganglia.",
    difficulty: 2,
    isFinal: false,
  },
  {
    key: "faget-sign",
    question:
      "Faget sign is ____.",
    truth: "fever with a slow pulse",
    acceptedAliases: ["fever with a slow pulse", "slow pulse with fever", "relative bradycardia", "low heart rate with fever", "faget sign"],
    explanation:
      "Faget sign means relative bradycardia: the pulse is slower than expected for the degree of fever.",
    difficulty: 2,
    isFinal: false,
  },
  {
    key: "fitz-hugh-curtis",
    question:
      "Fitz-Hugh-Curtis syndrome is ____.",
    truth: "a pelvic infection irritating the liver",
    acceptedAliases: ["a pelvic infection irritating the liver", "pelvic infection irritating the liver", "infection around the liver", "liver capsule inflammation", "violin string adhesions", "fitz hugh curtis", "fitz-hugh-curtis"],
    explanation:
      "Fitz-Hugh-Curtis syndrome is inflammation around the liver capsule from pelvic inflammatory disease.",
    difficulty: 3,
    isFinal: false,
  },
  {
    key: "forchheimer-spots",
    question:
      "Forchheimer spots are ____.",
    truth: "red spots in the mouth",
    acceptedAliases: ["red spots in the mouth", "mouth spots", "red mouth spots", "spots on the soft palate", "palate spots", "forchheimer spots"],
    explanation:
      "Forchheimer spots are small red spots on the soft palate, classically associated with rubella.",
    difficulty: 2,
    isFinal: false,
  },
  {
    key: "hutchinson-triad",
    question:
      "Hutchinson's triad is ____.",
    truth: "three signs of congenital syphilis",
    acceptedAliases: ["three signs of congenital syphilis", "signs of congenital syphilis", "congenital syphilis signs", "syphilis signs in babies", "teeth deafness and eye inflammation", "hutchinson triad", "hutchinson's triad"],
    explanation:
      "Hutchinson's triad classically includes notched teeth, interstitial keratitis, and deafness from congenital syphilis.",
    difficulty: 3,
    isFinal: false,
  },
  {
    key: "koebner-phenomenon",
    question:
      "The Koebner phenomenon is ____.",
    truth: "rashes appearing where skin is scratched",
    acceptedAliases: ["rashes appearing where skin is scratched", "rash where skin is scratched", "skin lesions after scratches", "psoriasis after trauma", "new lesions after skin injury", "koebner phenomenon"],
    explanation:
      "The Koebner phenomenon is new skin disease appearing at sites of skin trauma, such as scratches.",
    difficulty: 2,
    isFinal: false,
  },
  {
    key: "madelung-deformity",
    question:
      "Madelung deformity is ____.",
    truth: "a crooked wrist",
    acceptedAliases: ["a crooked wrist", "crooked wrist", "wrist deformity", "curved wrist", "distal radius deformity", "madelung deformity"],
    explanation:
      "Madelung deformity is a wrist deformity caused by abnormal growth of the distal radius.",
    difficulty: 2,
    isFinal: false,
  },
  {
    key: "uhl-anomaly",
    question:
      "Uhl anomaly is ____.",
    truth: "a paper-thin right heart wall",
    acceptedAliases: ["a paper thin right heart wall", "paper thin right heart wall", "thin right heart wall", "right ventricle without muscle", "parchment heart", "uhl anomaly"],
    explanation:
      "Uhl anomaly is a rare condition where the right ventricle has little or no muscular wall.",
    difficulty: 3,
    isFinal: false,
  },
  {
    key: "zellweger-syndrome",
    question:
      "Zellweger syndrome is ____.",
    truth: "a severe peroxisome disorder",
    acceptedAliases: ["a severe peroxisome disorder", "severe peroxisome disorder", "peroxisome disorder", "peroxisomal disorder", "baby brain and liver disorder", "zellweger syndrome"],
    explanation:
      "Zellweger syndrome is a severe inherited peroxisome biogenesis disorder affecting the brain, liver, and other organs.",
    difficulty: 3,
    isFinal: false,
  },
  {
    key: "zinner-syndrome",
    question:
      "Zinner syndrome is ____.",
    truth: "a missing kidney with a seminal vesicle cyst",
    acceptedAliases: ["a missing kidney with a seminal vesicle cyst", "missing kidney with a seminal vesicle cyst", "one missing kidney and seminal vesicle cyst", "seminal vesicle cyst", "male reproductive tract cyst", "zinner syndrome"],
    explanation:
      "Zinner syndrome classically combines a seminal vesicle cyst, ejaculatory duct obstruction, and absence of the kidney on the same side.",
    difficulty: 3,
    isFinal: false,
  },
  {
    key: "zona-pellucida-dysfunction",
    question:
      "Zona pellucida dysfunction is ____.",
    truth: "an egg shell problem",
    acceptedAliases: ["an egg shell problem", "egg shell problem", "egg coating problem", "egg outer layer problem", "fertility problem", "infertility problem", "zona pellucida dysfunction"],
    explanation:
      "The zona pellucida is the outer coating of an egg cell; dysfunction can interfere with fertilization or embryo development.",
    difficulty: 2,
    isFinal: false,
  },
  {
    key: "hirayama-disease",
    question:
      "Hirayama disease is ____.",
    truth: "teenage hand wasting",
    acceptedAliases: ["teenage hand wasting", "hand wasting", "hand and forearm wasting", "weak hands in young men", "juvenile muscular atrophy", "hirayama disease"],
    explanation:
      "Hirayama disease is a cervical cord disorder that typically causes hand and forearm weakness or wasting in adolescents and young adults.",
    difficulty: 3,
    isFinal: false,
  },
  {
    key: "fukuyama-dystrophy",
    question:
      "Fukuyama dystrophy is ____.",
    truth: "a childhood muscle disease",
    acceptedAliases: ["a childhood muscle disease", "childhood muscle disease", "congenital muscular dystrophy", "muscular dystrophy", "muscle disease", "fukuyama dystrophy"],
    explanation:
      "Fukuyama congenital muscular dystrophy is an inherited muscle disease often involving the brain and eyes.",
    difficulty: 3,
    isFinal: false,
  },
  {
    key: "kearns-sayre",
    question:
      "Kearns-Sayre syndrome is ____.",
    truth: "a mitochondrial eye and heart disorder",
    acceptedAliases: ["a mitochondrial eye and heart disorder", "mitochondrial eye and heart disorder", "mitochondrial disorder", "eye and heart disorder", "eye muscle and heart block disorder", "kearns sayre", "kearns-sayre"],
    explanation:
      "Kearns-Sayre syndrome is a mitochondrial disorder with eye movement problems, retinal changes, and possible heart conduction disease.",
    difficulty: 3,
    isFinal: false,
  },
  {
    key: "parry-romberg",
    question:
      "Parry-Romberg syndrome is ____.",
    truth: "one side of the face shrinking",
    acceptedAliases: ["one side of the face shrinking", "half the face shrinking", "one sided facial wasting", "facial wasting", "progressive hemifacial atrophy", "parry romberg", "parry-romberg"],
    explanation:
      "Parry-Romberg syndrome causes progressive wasting or shrinkage of one side of the face.",
    difficulty: 2,
    isFinal: false,
  },
  {
    key: "susac-syndrome",
    question:
      "Susac syndrome is ____.",
    truth: "attacks on the brain eyes and ears",
    acceptedAliases: ["attacks on the brain eyes and ears", "brain eyes and ears", "brain eye and ear disease", "brain eye and ear attacks", "autoimmune blood vessel disease", "susac syndrome"],
    explanation:
      "Susac syndrome is a rare autoimmune disease affecting small blood vessels in the brain, retina, and inner ear.",
    difficulty: 3,
    isFinal: false,
  },
  {
    key: "devic-disease",
    question:
      "Devic disease is ____.",
    truth: "optic nerve and spinal cord inflammation",
    acceptedAliases: ["optic nerve and spinal cord inflammation", "eye nerve and spinal cord inflammation", "optic nerve inflammation", "spinal cord inflammation", "neuromyelitis optica", "nmo", "devic disease"],
    explanation:
      "Devic disease, or neuromyelitis optica, causes inflammatory attacks of the optic nerves and spinal cord.",
    difficulty: 2,
    isFinal: false,
  },
  {
    key: "meigs-syndrome",
    question:
      "Meigs syndrome is ____.",
    truth: "an ovarian tumor with fluid buildup",
    acceptedAliases: ["an ovarian tumor with fluid buildup", "ovarian tumor with fluid buildup", "ovarian tumor with ascites", "ovarian fibroma with fluid", "fluid around the belly and lungs", "meigs syndrome"],
    explanation:
      "Meigs syndrome is an ovarian fibroma with ascites and pleural effusion that resolves after tumor removal.",
    difficulty: 3,
    isFinal: false,
  },
  {
    key: "fothergill-disease",
    question:
      "Fothergill disease is ____.",
    truth: "severe face pain",
    acceptedAliases: ["severe face pain", "face pain", "facial pain", "trigeminal neuralgia", "electric face pain", "fothergill disease"],
    explanation:
      "Fothergill disease is an older name for trigeminal neuralgia, which causes sudden severe facial pain.",
    difficulty: 2,
    isFinal: false,
  },
  {
    key: "mondor-disease",
    question:
      "Mondor disease is ____.",
    truth: "a cord-like clotted vein",
    acceptedAliases: ["a cord like clotted vein", "cord like clotted vein", "clotted vein", "clotted breast vein", "superficial vein clot", "mondor disease"],
    explanation:
      "Mondor disease is superficial thrombophlebitis, often felt as a tender cord-like vein on the chest wall or breast.",
    difficulty: 2,
    isFinal: false,
  },
  {
    key: "kienbock-disease",
    question:
      "Kienbock disease is ____.",
    truth: "a wrist bone losing blood supply",
    acceptedAliases: ["a wrist bone losing blood supply", "wrist bone losing blood supply", "dead wrist bone", "lunate bone dying", "lunate avascular necrosis", "kienbock disease"],
    explanation:
      "Kienbock disease is avascular necrosis of the lunate, a small wrist bone.",
    difficulty: 2,
    isFinal: false,
  },
  {
    key: "foveille-syndrome",
    question:
      "Foveille syndrome is ____.",
    truth: "a brainstem stroke pattern",
    acceptedAliases: ["a brainstem stroke pattern", "brainstem stroke pattern", "pontine stroke pattern", "brainstem syndrome", "eye face and body weakness", "foveille syndrome"],
    explanation:
      "Foveille syndrome is a pontine brainstem syndrome affecting eye movement, the face, and the opposite side of the body.",
    difficulty: 3,
    isFinal: false,
  },
  {
    key: "millard-gubler",
    question:
      "Millard-Gubler syndrome is ____.",
    truth: "crossed face and body weakness",
    acceptedAliases: ["crossed face and body weakness", "face and opposite body weakness", "facial palsy and opposite weakness", "brainstem stroke pattern", "pontine stroke pattern", "millard gubler", "millard-gubler"],
    explanation:
      "Millard-Gubler syndrome is a ventral pontine syndrome with facial weakness on one side and limb weakness on the opposite side.",
    difficulty: 3,
    isFinal: false,
  },
  {
    key: "final-tarrare",
    question:
      "Tarrare was an 18th-century French showman famous for an almost unbelievable ____.",
    truth: "appetite",
    acceptedAliases: ["appetite", "hunger", "eating", "overeating", "constant hunger", "pathological hunger", "polyphagia", "tarrare"],
    explanation:
      "Tarrare is a legendary historical case of extreme polyphagia and profoundly unsettling eating behavior.",
    difficulty: 3,
    isFinal: true,
  },
  {
    key: "final-bathory",
    question:
      "In a surprisingly poetic medical nickname, 'butterfly children' are kids whose ____.",
    truth: "fragile skin",
    acceptedAliases: ["children with fragile skin", "kids with fragile skin", "people with fragile skin", "fragile skin", "fragile skin disease", "blistering disease", "epidermolysis bullosa", "eb"],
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
      await ctx.db.replace("prompts", existing._id, prompt);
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
      phaseEndsAt: now + SUBMISSION_DURATION_MS,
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
        phaseEndsAt: now + SUBMISSION_DURATION_MS,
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
        phaseEndsAt: now + VOTING_DURATION_MS,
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
        phaseEndsAt: now + SUBMISSION_DURATION_MS,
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
