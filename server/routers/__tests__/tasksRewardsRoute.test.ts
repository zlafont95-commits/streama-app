import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

const root = resolve(import.meta.dirname, "../../..");
const taskService = readFileSync(resolve(root, "server/services/rewardTasksService.ts"), "utf8");
const likedSongs = readFileSync(resolve(root, "server/routers/likedSongs.ts"), "utf8");
const tasksPage = readFileSync(resolve(root, "client/src/pages/TasksRewards.tsx"), "utf8");
const app = readFileSync(resolve(root, "client/src/App.tsx"), "utf8");

describe("authenticated Tasks and Rewards", () => {
  it("keeps task definitions server-owned while withholding unverified task-points awards", () => {
    expect(taskService).toContain("REWARD_TASK_CATALOG");
    expect(taskService).not.toContain("recordRewardTaskActivity");
    expect(taskService).not.toContain("updateUserPoints");
    expect(taskService).not.toContain("createPointsTransaction");
  });

  it("does not derive reward progress from client-supplied liked-song metadata", () => {
    expect(likedSongs).not.toContain("recordRewardTaskActivity");
  });

  it("renders authenticated task, account, and tier reward data at the /tasks route", () => {
    expect(tasksPage).toContain("trpc.music.getTasks.useQuery");
    expect(tasksPage).toContain("trpc.engagement.getUserPoints.useQuery");
    expect(tasksPage).toContain("trpc.advancedPoints.getTierRewards.useQuery");
    expect(tasksPage).not.toContain("updateTaskProgress.useMutation");
    expect(app).toContain('<Route path="/tasks" component={TasksRewards} />');
  });
});
