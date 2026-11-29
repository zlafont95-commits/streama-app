import { desc, eq } from "drizzle-orm";
import { userTasks } from "../../drizzle/schema";
import { getDb } from "../db";

export const REWARD_TASK_CATALOG = [
  {
    taskType: "listen_songs",
    taskName: "Listen to 5 songs",
    description: "Complete five eligible Streama music plays.",
    targetCount: 5,
    pointsReward: 50,
  },
  {
    taskType: "like_songs",
    taskName: "Save 10 songs",
    description: "Save ten distinct songs to your Streama library.",
    targetCount: 10,
    pointsReward: 35,
  },
  {
    taskType: "create_playlist",
    taskName: "Create a playlist",
    description: "Create an eligible Streama playlist.",
    targetCount: 1,
    pointsReward: 40,
  },
  {
    taskType: "share_playlist",
    taskName: "Share a playlist",
    description: "Share an eligible Streama playlist.",
    targetCount: 1,
    pointsReward: 30,
  },
  {
    taskType: "listen_minutes",
    taskName: "Listen for 30 minutes",
    description: "Accumulate thirty minutes of eligible Streama listening.",
    targetCount: 30,
    pointsReward: 60,
  },
] as const;

export type RewardTaskType = (typeof REWARD_TASK_CATALOG)[number]["taskType"];

const catalogByType = new Map(REWARD_TASK_CATALOG.map(task => [task.taskType, task]));

/**
 * Returns server-defined tasks combined with only the current member's persisted progress.
 * A task with no progress remains an available task; it is not a fabricated completion record.
 */
export async function getRewardTasksForUser(userId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const persistedTasks = await db
    .select()
    .from(userTasks)
    .where(eq(userTasks.userId, userId))
    .orderBy(desc(userTasks.updatedAt));

  return REWARD_TASK_CATALOG.map(definition => {
    const persisted = persistedTasks.find(task => task.taskType === definition.taskType);
    return persisted
      ? {
          ...definition,
          id: persisted.id,
          currentCount: Math.min(persisted.currentCount, definition.targetCount),
          status: persisted.status,
          completedAt: persisted.completedAt,
          persisted: true,
        }
      : {
          ...definition,
          id: `available:${definition.taskType}`,
          currentCount: 0,
          status: "active" as const,
          completedAt: null,
          persisted: false,
        };
  });
}
