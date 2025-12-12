import { db } from "./db";
import { Goal } from "../features/goals/types";

type GoalRow = {
  id: string;
  title: string;
  weeklyTargetMin: number;
  progressMin: number;
  archived: number; // 0/1 from SQLite
  createdAt: number;
};

function normalizeGoal(goal: Goal): Goal {
  const safeTarget = Math.max(1, goal.weeklyTargetMin || 1);
  const safeProgress = Math.min(goal.progressMin || 0, safeTarget);

  return {
    ...goal,
    weeklyTargetMin: safeTarget,
    progressMin: safeProgress,
  };
}

function rowToGoal(r: GoalRow): Goal {
  const goal: Goal = {
    id: r.id,
    title: r.title,
    weeklyTargetMin: r.weeklyTargetMin,
    progressMin: r.progressMin,
    archived: r.archived === 1,
    createdAt: r.createdAt,
  };

  return normalizeGoal(goal);
}

export async function loadGoalsSqlite(): Promise<Goal[]> {
  const rows = await db.getAllAsync<GoalRow>(
    "SELECT id, title, weeklyTargetMin, progressMin, archived, createdAt FROM goals WHERE archived = 0 ORDER BY createdAt DESC"
  );

  const goals = rows.map(rowToGoal);

  // Optional but recommended: fix any old rows where progress > target in SQLite
  // so they don't come back after killing the app.
  for (const g of goals) {
    if (g.progressMin > g.weeklyTargetMin) {
      // normalizeGoal would already prevent this, but keeping the guard here
      const fixed = normalizeGoal(g);
      await upsertGoal(fixed);
    }
  }

  return goals;
}

export async function upsertGoal(goal: Goal) {
  const g = normalizeGoal(goal);

  await db.runAsync(
    `
    INSERT OR REPLACE INTO goals
    (id, title, weeklyTargetMin, progressMin, archived, createdAt)
    VALUES (?, ?, ?, ?, ?, ?)
    `,
    [
      g.id,
      g.title,
      g.weeklyTargetMin,
      g.progressMin,
      g.archived ? 1 : 0,
      g.createdAt,
    ]
  );
}
