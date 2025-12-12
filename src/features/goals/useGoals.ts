import { useEffect, useState } from "react";
import { Goal } from "./types";
import { loadGoals, saveGoals } from "./storage";

function uid() {
  return Math.random().toString(16).slice(2) + Date.now().toString(16);
}

export function useGoals() {
  const [goals, setGoals] = useState<Goal[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      setGoals(await loadGoals());
      setLoading(false);
    })();
  }, []);

  useEffect(() => {
    if (!loading) saveGoals(goals);
  }, [goals, loading]);

  const addGoal = (title: string, weeklyTargetMin: number) => {
    setGoals((g) => [
      {
        id: uid(),
        title,
        weeklyTargetMin,
        archived: false,
        createdAt: Date.now(),
        progressMin: 0,
      },
      ...g,
    ]);
  };

  const logProgress = (id: string, min: number) => {
    setGoals((g) =>
      g.map((goal) =>
        goal.id === id
          ? { ...goal, progressMin: goal.progressMin + min }
          : goal
      )
    );
  };

  const archiveGoal = (id: string) => {
    setGoals((g) =>
      g.map((goal) =>
        goal.id === id ? { ...goal, archived: true } : goal
      )
    );
  };

  const addMinutes = (id: string, minutes: number) => {
    setGoals((g) =>
      g.map((goal) =>
        goal.id === id ? { ...goal, progressMin: goal.progressMin + minutes } : goal
      )
    );
  };

  return {
    goals: goals.filter((g) => !g.archived),
    loading,
    addGoal,
    logProgress,
    archiveGoal,
    addMinutes,
  };
}
