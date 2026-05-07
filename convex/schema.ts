import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

const phase = v.union(
  v.literal("lobby"),
  v.literal("submitting"),
  v.literal("voting"),
  v.literal("reveal"),
  v.literal("leaderboard"),
  v.literal("gameOver"),
);

export default defineSchema({
  games: defineTable({
    phase,
    roundNumber: v.number(),
    promptIndex: v.number(),
    promptOrder: v.array(v.id("prompts")),
    currentPromptId: v.union(v.id("prompts"), v.null()),
    phaseStartedAt: v.number(),
    phaseEndsAt: v.union(v.number(), v.null()),
    createdAt: v.number(),
    updatedAt: v.number(),
  }),

  players: defineTable({
    gameId: v.id("games"),
    clientPlayerId: v.string(),
    name: v.string(),
    score: v.number(),
    likes: v.number(),
    joinedAt: v.number(),
    lastSeenAt: v.number(),
    isSpectator: v.boolean(),
  })
    .index("by_gameId", ["gameId"])
    .index("by_gameId_and_clientPlayerId", ["gameId", "clientPlayerId"]),

  prompts: defineTable({
    key: v.string(),
    category: v.string(),
    question: v.string(),
    truth: v.string(),
    acceptedAliases: v.array(v.string()),
    explanation: v.string(),
    difficulty: v.number(),
    isFinal: v.boolean(),
  }).index("by_key", ["key"]),

  submissions: defineTable({
    gameId: v.id("games"),
    promptId: v.id("prompts"),
    playerId: v.id("players"),
    text: v.string(),
    isAutoLie: v.boolean(),
    createdAt: v.number(),
  })
    .index("by_gameId_and_promptId", ["gameId", "promptId"])
    .index("by_promptId_and_playerId", ["promptId", "playerId"]),

  choices: defineTable({
    gameId: v.id("games"),
    promptId: v.id("prompts"),
    submissionId: v.union(v.id("submissions"), v.null()),
    playerId: v.union(v.id("players"), v.null()),
    text: v.string(),
    isTruth: v.boolean(),
    sortKey: v.number(),
    createdAt: v.number(),
  })
    .index("by_gameId_and_promptId", ["gameId", "promptId"])
    .index("by_promptId", ["promptId"]),

  votes: defineTable({
    gameId: v.id("games"),
    promptId: v.id("prompts"),
    choiceId: v.id("choices"),
    voterPlayerId: v.id("players"),
    createdAt: v.number(),
  })
    .index("by_gameId_and_promptId", ["gameId", "promptId"])
    .index("by_promptId_and_voterPlayerId", ["promptId", "voterPlayerId"]),
});
