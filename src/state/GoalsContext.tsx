import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import { Goal } from "../features/goals/types";
import { loadGoalsSqlite, upsertGoal } from "../db/goalsRepo";

type GoalsApi = {
  goals: Goal[];
  loading: boolean;
  addGoal: (title: string, weeklyTargetMin: number) => void;
  logProgress: (id: string, min: number) => void;
  addMinutes: (id: string, minutes: number) => void;
  archiveGoal: (id: string) => void;
};

const GoalsContext = createContext<GoalsApi | null>(null);

function uid() {
  return Math.random().toString(16).slice(2) + Date.now().toString(16);
}

const clamp = (v: number, max: number) => Math.min(v, max);

export function GoalsProvider({ children }: { children: React.ReactNode }) {
  const [goals, setGoals] = useState<Goal[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      const g = await loadGoalsSqlite();

      // Extra safety: if anything slipped in (old DB rows), clamp in memory too.
      const normalized = g.map((goal) => {
        const safeTarget = Math.max(1, goal.weeklyTargetMin || 1);
        const safeProgress = clamp(goal.progressMin || 0, safeTarget);

        if (safeProgress !== goal.progressMin || safeTarget !== goal.weeklyTargetMin) {
          const updated: Goal = {
            ...goal,
            weeklyTargetMin: safeTarget,
            progressMin: safeProgress,
          };
          void upsertGoal(updated); // write back so it stays fixed after app restarts
          return updated;
        }

        return goal;
      });

      setGoals(normalized);
      setLoading(false);
    })();
  }, []);

  const addGoal = (title: string, weeklyTargetMin: number) => {
    const goal: Goal = {
      id: uid(),
      title: title.trim(),
      weeklyTargetMin: Math.max(1, weeklyTargetMin),
      archived: false,
      createdAt: Date.now(),
      progressMin: 0,
    };

    setGoals((g) => [goal, ...g]);
    void upsertGoal(goal);
  };

  const logProgress = (id: string, min: number) => {
    setGoals((g) =>
      g.map((goal) => {
        if (goal.id !== id) return goal;

        const updated: Goal = {
          ...goal,
          progressMin: clamp(goal.progressMin + min, goal.weeklyTargetMin),
        };

        void upsertGoal(updated);
        return updated;
      })
    );
  };

  const addMinutes = (id: string, minutes: number) => {
    setGoals((g) =>
      g.map((goal) => {
        if (goal.id !== id) return goal;

        const updated: Goal = {
          ...goal,
          progressMin: clamp(goal.progressMin + minutes, goal.weeklyTargetMin),
        };

        void upsertGoal(updated);
        return updated;
      })
    );
  };

  const archiveGoal = (id: string) => {
    setGoals((g) =>
      g.map((goal) => {
        if (goal.id !== id) return goal;

        const updated: Goal = { ...goal, archived: true };
        void upsertGoal(updated);
        return updated;
      })
    );
  };

  const value = useMemo<GoalsApi>(() => {
    return {
      goals: goals.filter((g) => !g.archived),
      loading,
      addGoal,
      logProgress,
      addMinutes,
      archiveGoal,
    };
  }, [goals, loading]);

  return <GoalsContext.Provider value={value}>{children}</GoalsContext.Provider>;
}

export function useGoals() {
  const ctx = useContext(GoalsContext);
  if (!ctx) throw new Error("useGoals must be used within GoalsProvider");
  return ctx;
}
