import { useEffect, useMemo, useRef, useState } from "react";
import { getJson, setJson } from "../../utils/storage";

type FlowEventType = "aligned" | "distracted";

export type FlowEvent = {
  id: string;
  type: FlowEventType;
  at: number; // unix ms
};

export type FlowSession = {
  id: string;
  startedAt: number;
  durationSec: number;
  endsAt: number;

  isRunning: boolean;
  isCompleted: boolean;

  events: FlowEvent[];

  activeGoalId?: string | null;
  creditedToGoal?: boolean;

  // NEW: real pause support
  pausedAt?: number | null;
  remainingSecWhenPaused?: number | null;
};

const STORAGE_KEY = "tattva_v1_flow_session_active";

function uid() {
  return Math.random().toString(16).slice(2) + "-" + Date.now().toString(16);
}

function computeRemainingSec(endsAt: number, now: number) {
  return Math.max(0, Math.ceil((endsAt - now) / 1000));
}

export function useFlowSession() {
  const [session, setSession] = useState<FlowSession | null>(null);
  const [now, setNow] = useState<number>(Date.now());
  const [selectedGoalId, setSelectedGoalId] = useState<string | null>(null);
  const tickRef = useRef<NodeJS.Timeout | null>(null);

  // Load saved session on mount (and normalize it)
  useEffect(() => {
    (async () => {
      const saved = await getJson<FlowSession>(STORAGE_KEY);
      if (!saved) return;

      const currentNow = Date.now();

      // If it was running but time already passed while app was closed, complete it.
      if (saved.isRunning && currentNow >= saved.endsAt) {
        setSession({
          ...saved,
          isRunning: false,
          isCompleted: true,
          pausedAt: null,
          remainingSecWhenPaused: null,
        });
        return;
      }

      setSession(saved);
    })();
  }, []);

  // Persist whenever session changes
  useEffect(() => {
    (async () => {
      if (session) await setJson(STORAGE_KEY, session);
      else await setJson(STORAGE_KEY, null as any);
    })();
  }, [session]);

  // Ticker only while running
  useEffect(() => {
    if (!session?.isRunning) return;

    tickRef.current = setInterval(() => setNow(Date.now()), 250);

    return () => {
      if (tickRef.current) clearInterval(tickRef.current);
      tickRef.current = null;
    };
  }, [session?.isRunning]);

  // Auto-complete when time is up
  useEffect(() => {
    if (!session?.isRunning) return;

    if (now >= session.endsAt) {
      setSession((prev) =>
        prev
          ? {
              ...prev,
              isRunning: false,
              isCompleted: true,
              pausedAt: null,
              remainingSecWhenPaused: null,
            }
          : prev
      );
    }
  }, [now, session?.endsAt, session?.isRunning]);

  const remainingSec = useMemo(() => {
    if (!session) return 0;

    // If paused, show frozen remaining
    if (!session.isRunning && !session.isCompleted && session.remainingSecWhenPaused != null) {
      return session.remainingSecWhenPaused;
    }

    // If completed, show 0
    if (session.isCompleted) return 0;

    // Otherwise compute normally
    return computeRemainingSec(session.endsAt, now);
  }, [session, now]);

  const start = (minutes: number) => {
  const durationSec = Math.round(minutes * 60);
  const t = Date.now();
  const endsAt = t + durationSec * 1000;

  const s: FlowSession = {
    id: uid(),
    startedAt: t,
    durationSec,
    endsAt,
    isRunning: true,
    isCompleted: false,
    events: [],
    activeGoalId: selectedGoalId,
    creditedToGoal: false,
    pausedAt: null,
    remainingSecWhenPaused: null,
  };

  setSession(s);
  setNow(t);
};


  // NEW: real pause
  const pause = () => {
  const t = Date.now();
  setSession((prev) => {
    if (!prev) return prev;
    if (!prev.isRunning) return prev;

    return {
      ...prev,
      isRunning: false,
      pausedAt: t,
      remainingSecWhenPaused: remainingSec, // freeze what user saw
    };
  });
};


  // NEW: resume after pause
  const resume = () => {
  const t = Date.now();

  setSession((prev) => {
    if (!prev) return prev;
    if (prev.isRunning) return prev;
    if (prev.isCompleted) return prev;

    const rem =
      prev.remainingSecWhenPaused ?? computeRemainingSec(prev.endsAt, t);

    const newEndsAt = t + rem * 1000;

    return {
      ...prev,
      isRunning: true,
      endsAt: newEndsAt,
      pausedAt: null,
      remainingSecWhenPaused: null,
    };
  });

  setNow(t);
};


  const markCredited = () => {
    setSession((prev) => (prev ? { ...prev, creditedToGoal: true } : prev));
  };

  const setActiveGoal = (goalId: string | null) => {
    setSelectedGoalId(goalId);
    setSession((prev) => (prev ? { ...prev, activeGoalId: goalId } : prev));
  };

  const reset = () => {
    setSession(null);
    setNow(Date.now());
  };

  const addEvent = (type: FlowEventType) => {
    setSession((prev) => {
      if (!prev) return prev;
      const e: FlowEvent = { id: uid(), type, at: Date.now() };
      return { ...prev, events: [e, ...prev.events] };
    });
  };

  const distractedCountLast2Min = useMemo(() => {
    if (!session) return 0;
    const cutoff = Date.now() - 2 * 60 * 1000;
    return session.events.filter((e) => e.type === "distracted" && e.at >= cutoff).length;
  }, [session, now]);

  return {
    session,
    remainingSec,
    start,

    // changed API:
    pause,
    resume,

    reset,
    addEvent,
    distractedCountLast2Min,
    selectedGoalId,
    setActiveGoal,
    markCredited,
  };
}
