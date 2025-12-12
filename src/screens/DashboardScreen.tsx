import React, { useEffect, useMemo, useState } from "react";
import { View, Text, Pressable, ScrollView } from "react-native";
import { useGoals } from "../state/GoalsContext";
import { useFlowSession } from "../features/flow/useFlowSession";
import { loadCompassEntries, CompassEntry } from "../features/compass/storage";



function startOfWeekMs(now = Date.now()) {
  const d = new Date(now);
  const day = d.getDay(); // Sun=0
  const diffToMon = (day + 6) % 7; // Mon=0
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() - diffToMon);
  return d.getTime();
}

function fmtWeekRange(startMs: number) {
  const endMs = startMs + 6 * 24 * 60 * 60 * 1000;
  const a = new Date(startMs);
  const b = new Date(endMs);
  const opts: Intl.DateTimeFormatOptions = { month: "short", day: "numeric" };
  return `${a.toLocaleDateString(undefined, opts)} – ${b.toLocaleDateString(undefined, opts)}`;
}

export default function DashboardScreen() {
  const { goals } = useGoals();
  const { session } = useFlowSession();

  const [entries, setEntries] = useState<CompassEntry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const e = await loadCompassEntries();
        setEntries((e ?? []).sort((a, b) => b.createdAt - a.createdAt));
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const weekStart = useMemo(() => startOfWeekMs(), []);
  const weekLabel = useMemo(() => fmtWeekRange(weekStart), [weekStart]);

  const activeGoal = useMemo(() => {
    const flowGoalId = session?.activeGoalId ?? null;
    const fromFlow = flowGoalId ? goals.find((g) => g.id === flowGoalId) : undefined;
    return fromFlow ?? goals[0];
  }, [goals, session?.activeGoalId]);

  const progressText = useMemo(() => {
    if (!activeGoal) return "No goal selected";
    const pct =
      activeGoal.weeklyTargetMin > 0
        ? Math.min(100, Math.round((activeGoal.progressMin / activeGoal.weeklyTargetMin) * 100))
        : 0;
    return `${activeGoal.progressMin} / ${activeGoal.weeklyTargetMin} min (${pct}%)`;
  }, [activeGoal]);

  const alignment = useMemo(() => {
    const events = session?.events ?? [];
    const aligned = events.filter((e) => e.type === "aligned").length;
    const distracted = events.filter((e) => e.type === "distracted").length;
    const total = aligned + distracted;
    const score = total === 0 ? 50 : Math.round((aligned / total) * 100);
    return { aligned, distracted, score };
  }, [session?.events]);

  const recent = useMemo(() => entries.slice(0, 3), [entries]);

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: "#0B1020" }}
      contentContainerStyle={{ padding: 16 }}
    >
      <Text style={{ color: "white", fontSize: 28, fontWeight: "700", marginBottom: 12 }}>
        Dashboard
      </Text>

      {/* This Week */}
      <View style={{ backgroundColor: "#121A33", borderRadius: 16, padding: 16, marginBottom: 12 }}>
        <Text style={{ color: "#AAB4D6", marginBottom: 6 }}>This week</Text>
        <Text style={{ color: "white", fontSize: 18, fontWeight: "600" }}>{weekLabel}</Text>
      </View>

      {/* Active Goal */}
      <View style={{ backgroundColor: "#121A33", borderRadius: 16, padding: 16, marginBottom: 12 }}>
        <Text style={{ color: "#AAB4D6", marginBottom: 6 }}>Active goal</Text>
        <Text style={{ color: "white", fontSize: 18, fontWeight: "700" }}>
          {activeGoal?.title ?? "No goals yet"}
        </Text>
        <Text style={{ color: "#AAB4D6", marginTop: 6 }}>{progressText}</Text>
      </View>

      {/* Alignment */}
      <View style={{ backgroundColor: "#121A33", borderRadius: 16, padding: 16, marginBottom: 12 }}>
        <Text style={{ color: "#AAB4D6", marginBottom: 6 }}>Alignment</Text>
        <Text style={{ color: "white", fontSize: 34, fontWeight: "800" }}>
          {alignment.score}/100
        </Text>
        <Text style={{ color: "#AAB4D6", marginTop: 6 }}>
          Aligned: {alignment.aligned} • Distracted: {alignment.distracted}
        </Text>
      </View>

      {/* Compass */}
      <View style={{ backgroundColor: "#121A33", borderRadius: 16, padding: 16 }}>
        <Text style={{ color: "#AAB4D6", marginBottom: 10 }}>Compass</Text>

        <Pressable
          onPress={() => {
            // Optional: later we can navigate to Compass tab programmatically
          }}
          style={{
            backgroundColor: "#6D5EF5",
            paddingVertical: 12,
            borderRadius: 14,
            alignItems: "center",
            marginBottom: 12,
          }}
        >
          <Text style={{ color: "white", fontWeight: "700" }}>New Compass check-in</Text>
        </Pressable>

        <Text style={{ color: "white", fontSize: 16, fontWeight: "700", marginBottom: 8 }}>
          Recent entries
        </Text>

        {loading ? (
          <Text style={{ color: "#AAB4D6" }}>Loading…</Text>
        ) : recent.length === 0 ? (
          <Text style={{ color: "#AAB4D6" }}>No Compass entries yet.</Text>
        ) : (
          recent.map((e) => (
            <View
              key={e.id}
              style={{
                borderWidth: 1,
                borderColor: "#222B49",
                borderRadius: 14,
                padding: 12,
                marginBottom: 8,
              }}
            >
              <Text style={{ color: "white", fontWeight: "700" }}>{e.alignmentScore}/100</Text>
              <Text style={{ color: "#AAB4D6", marginTop: 4 }}>
                {new Date(e.createdAt).toLocaleString()}
              </Text>
              {e.why ? (
                <Text style={{ color: "#D5DAF0", marginTop: 6 }}>{e.why}</Text>
              ) : null}
            </View>
          ))
        )}
      </View>
    </ScrollView>
  );
}
