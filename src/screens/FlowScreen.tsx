import { useEffect, useMemo, useState } from "react";
import { Text, View, StyleSheet, Pressable } from "react-native";
import Screen from "../components/Screen";
import { theme } from "../theme/theme";
import NudgeOverlay from "../components/NudgeOverlay";
import { useFlowSession } from "../features/flow/useFlowSession";
import { useGoals } from "../state/GoalsContext";
import type { BottomTabNavigationProp } from "@react-navigation/bottom-tabs";
import type { TabParamList } from "../navigation/TabNavigator";

function formatMMSS(totalSec: number) {
  const m = Math.floor(totalSec / 60);
  const s = totalSec % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

type Props = {
  navigation?: BottomTabNavigationProp<TabParamList, "Flow">;
};

export default function FlowScreen({ navigation }: Props) {
  const {
    session,
    remainingSec,
    start,
    pause,
    resume,
    reset,
    addEvent,
    distractedCountLast2Min,
    setActiveGoal,
    markCredited,
    selectedGoalId,
  } = useFlowSession();

  const { goals, addMinutes } = useGoals();

  const [nudgeVisible, setNudgeVisible] = useState(false);

  // Hybrid prompt state: show when active goal completes mid-session
  const [goalCompleteVisible, setGoalCompleteVisible] = useState(false);
  const [goalCompleteId, setGoalCompleteId] = useState<string | null>(null);

  const shouldNudge = useMemo(() => {
    return !!session?.isRunning && distractedCountLast2Min >= 2;
  }, [session?.isRunning, distractedCountLast2Min]);

  useEffect(() => {
    if (shouldNudge) setNudgeVisible(true);
  }, [shouldNudge]);

  // Credit only on completion (prevents double-credit from pause/resume flows)
  const creditSessionIfNeeded = () => {
    if (!session) return;
    if (!session.activeGoalId) return;
    if (session.creditedToGoal) return;

    const elapsedSec = Math.max(0, (session.durationSec ?? 0) - remainingSec);
    const focusedMin = Math.floor(elapsedSec / 60);

    if (focusedMin <= 0) return;

    addMinutes(session.activeGoalId, focusedMin);
  };

  useEffect(() => {
    if (!session) return;

    if (session.isCompleted && !session.creditedToGoal) {
      creditSessionIfNeeded();
      markCredited();
    }
  }, [session?.isCompleted, session?.creditedToGoal, session?.activeGoalId, remainingSec]);

  // Hybrid trigger: if active goal is complete while session is running, show prompt once per goal
  useEffect(() => {
    if (!session?.isRunning) return;

    const activeId = session.activeGoalId ?? selectedGoalId;
    if (!activeId) return;

    const g = goals.find((x) => x.id === activeId);
    if (!g) return;

    const isComplete = g.progressMin >= g.weeklyTargetMin;

    if (isComplete && !goalCompleteVisible && goalCompleteId !== activeId) {
      setGoalCompleteId(activeId);
      setGoalCompleteVisible(true);
    }
  }, [
    session?.isRunning,
    session?.activeGoalId,
    selectedGoalId,
    goals,
    goalCompleteVisible,
    goalCompleteId,
  ]);

  const isPaused = !!session && !session.isRunning && !session.isCompleted && remainingSec > 0;

  const activeGoalId = session?.activeGoalId ?? selectedGoalId;
  const activeGoal = activeGoalId ? goals.find((g) => g.id === activeGoalId) : undefined;

  return (
    <Screen>
      <Text style={styles.title}>Flow</Text>
      <Text style={styles.subtitle}>A lightweight focus session with gentle nudges.</Text>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>
          {session?.isRunning
            ? "Session in progress"
            : session?.isCompleted
            ? "Session complete"
            : isPaused
            ? "Session paused"
            : "No active session"}
        </Text>

        <Text style={styles.timer}>{session ? formatMMSS(remainingSec) : "25:00"}</Text>

        <View style={{ marginBottom: 12 }}>
          <Text style={{ color: theme.colors.muted, marginBottom: 8 }}>Active Goal</Text>

          <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 10 }}>
            {goals.length === 0 ? (
              <Text style={{ color: theme.colors.muted }}>Create a goal first in Goals tab.</Text>
            ) : (
              goals.map((g) => {
                const selected = activeGoalId === g.id;

                return (
                  <Pressable
                    key={g.id}
                    onPress={() => setActiveGoal(selected ? null : g.id)}
                    style={{
                      paddingVertical: 8,
                      paddingHorizontal: 12,
                      borderRadius: 999,
                      borderWidth: 1,
                      borderColor: selected ? theme.colors.accent : theme.colors.border,
                      backgroundColor: selected ? "rgba(124, 92, 255, 0.15)" : "transparent",
                    }}
                  >
                    <Text style={{ color: theme.colors.text, fontWeight: "800" }}>{g.title}</Text>

                    <Text
                      style={{
                        color: theme.colors.muted,
                        fontSize: 12,
                        marginTop: 2,
                      }}
                    >
                      {g.progressMin}/{g.weeklyTargetMin} min
                    </Text>
                  </Pressable>
                );
              })
            )}
          </View>

          {!!activeGoal && (
            <Text style={{ color: theme.colors.muted, marginTop: 10, fontSize: 12 }}>
              Goal completion will prompt you — it won’t auto-stop the 25 min Flow.
            </Text>
          )}
        </View>

        <View style={styles.row}>
          {/* START */}
          {!session || session.isCompleted ? (
            <Pressable style={[styles.btn, styles.btnPrimary]} onPress={() => start(25)}>
              <Text style={styles.btnTextPrimary}>
                {session?.isCompleted ? "Start New 25 min" : "Start 25 min"}
              </Text>
            </Pressable>
          ) : session.isRunning ? (
            /* PAUSE */
            <Pressable style={[styles.btn, styles.btnSecondary]} onPress={pause}>
              <Text style={styles.btnTextSecondary}>Pause</Text>
            </Pressable>
          ) : (
            /* RESUME */
            <Pressable style={[styles.btn, styles.btnPrimary]} onPress={resume}>
              <Text style={styles.btnTextPrimary}>Resume</Text>
            </Pressable>
          )}

          <Pressable style={[styles.btn, styles.btnGhost]} onPress={reset}>
            <Text style={styles.btnTextGhost}>Reset</Text>
          </Pressable>
        </View>

        {/* ✅ BREAK CTA (full width under buttons) */}
        <Pressable
          onPress={() => navigation?.navigate?.("Break")}
          style={styles.breakCta}
        >
          <Text style={styles.breakCtaText}>Take a break</Text>
        </Pressable>

        <View style={[styles.row, { marginTop: theme.spacing.md }]}>
          <Pressable
            style={[styles.pill, styles.pillGood]}
            onPress={() => addEvent("aligned")}
            disabled={!session}
          >
            <Text style={styles.pillText}>Aligned</Text>
          </Pressable>

          <Pressable
            style={[styles.pill, styles.pillBad]}
            onPress={() => addEvent("distracted")}
            disabled={!session}
          >
            <Text style={styles.pillText}>Distracted</Text>
          </Pressable>
        </View>

        <Text style={styles.meta}>
          {session ? `${session.events.length} check-ins logged` : "Start a session to log check-ins"}
        </Text>
      </View>

      {/* Distraction nudge */}
      <NudgeOverlay
        visible={nudgeVisible}
        title="Quick nudge"
        message="Looks like you’ve hit a distraction streak. Want to reset your focus for the next 2 minutes?"
        primaryText="Refocus"
        onPrimary={() => {
          setNudgeVisible(false);
          addEvent("aligned");
        }}
        secondaryText="Snooze"
        onSecondary={() => setNudgeVisible(false)}
      />

      {/* Hybrid goal-complete prompt */}
      <NudgeOverlay
        visible={goalCompleteVisible}
        title="Goal complete"
        message="You hit your goal. Keep going, switch goals, or end the Flow session early?"
        primaryText="Continue"
        onPrimary={() => setGoalCompleteVisible(false)}
        secondaryText="Switch goal"
        onSecondary={() => {
          setGoalCompleteVisible(false);
          setActiveGoal(null);
        }}
        tertiaryText="End session"
        onTertiary={() => {
          setGoalCompleteVisible(false);
          creditSessionIfNeeded();
          markCredited();
          reset();
        }}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: {
    color: theme.colors.text,
    fontSize: 28,
    fontWeight: "700",
    marginBottom: theme.spacing.xs,
  },
  subtitle: {
    color: theme.colors.muted,
    fontSize: 14,
    marginBottom: theme.spacing.lg,
  },
  card: {
    backgroundColor: theme.colors.card,
    borderRadius: theme.radius.md,
    borderWidth: 1,
    borderColor: theme.colors.border,
    padding: theme.spacing.lg,
  },
  cardTitle: {
    color: theme.colors.text,
    fontSize: 16,
    fontWeight: "600",
    marginBottom: theme.spacing.md,
  },
  timer: {
    color: theme.colors.text,
    fontSize: 44,
    fontWeight: "800",
    letterSpacing: 1,
    marginBottom: theme.spacing.lg,
  },
  row: { flexDirection: "row", gap: theme.spacing.sm },
  btn: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: theme.radius.md,
    alignItems: "center",
    justifyContent: "center",
  },
  btnPrimary: { backgroundColor: theme.colors.accent },
  btnSecondary: {
    backgroundColor: "transparent",
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  btnGhost: {
    backgroundColor: "transparent",
    borderWidth: 1,
    borderColor: "transparent",
  },
  btnTextPrimary: { color: "#FFFFFF", fontWeight: "800" },
  btnTextSecondary: { color: theme.colors.text, fontWeight: "800" },
  btnTextGhost: { color: theme.colors.muted, fontWeight: "800" },

  // ✅ New styles (minimal)
  breakCta: {
    marginTop: theme.spacing.sm,
    paddingVertical: 12,
    borderRadius: theme.radius.md,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(124, 92, 255, 0.12)",
    borderWidth: 1,
    borderColor: "rgba(124, 92, 255, 0.35)",
  },
  breakCtaText: {
    color: theme.colors.text,
    fontWeight: "800",
  },

  pill: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 999,
    alignItems: "center",
    justifyContent: "center",
  },
  pillGood: {
    backgroundColor: "rgba(46, 212, 122, 0.15)",
    borderWidth: 1,
    borderColor: "rgba(46, 212, 122, 0.35)",
  },
  pillBad: {
    backgroundColor: "rgba(255, 92, 92, 0.12)",
    borderWidth: 1,
    borderColor: "rgba(255, 92, 92, 0.35)",
  },
  pillText: { color: theme.colors.text, fontWeight: "800" },
  meta: {
    color: theme.colors.muted,
    marginTop: theme.spacing.md,
    fontSize: 13,
  },
});
