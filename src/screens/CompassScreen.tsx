import { useMemo, useState } from "react";
import {
  Text,
  View,
  StyleSheet,
  Pressable,
  TextInput,
  ScrollView,
  Modal,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import Screen from "../components/Screen";
import { theme } from "../theme/theme";
import { useGoals } from "../state/GoalsContext";
import { getJson, setJson } from "../utils/storage";

type FocusTag =
  | "Deep work"
  | "Health"
  | "Career"
  | "Relationships"
  | "Learning"
  | "Admin"
  | "Recovery";

type CompassEntry = {
  id: string;
  createdAt: number;

  goalId: string | null;
  goalTitle: string | null;

  why: string;
  tags: FocusTag[];

  // Snapshot from Flow session check-ins (you already log these in Flow)
  alignedCount: number;
  distractedCount: number;

  // Derived
  alignmentScore: number; // 0..100
  recommendation: string;
};

const STORAGE_KEY = "tattva_v1_compass_entries";

function uid() {
  return Math.random().toString(16).slice(2) + "-" + Date.now().toString(16);
}

function clamp(n: number, min: number, max: number) {
  return Math.max(min, Math.min(max, n));
}

function computeAlignmentScore(aligned: number, distracted: number) {
  const total = aligned + distracted;
  if (total <= 0) return 50; // neutral baseline when no check-ins yet
  const ratio = aligned / total; // 0..1
  return Math.round(ratio * 100);
}

function computeRecommendation(score: number, distracted: number, whyLen: number) {
  // Simple V1 rule engine
  if (distracted >= 3 && score < 50) {
    return "You’ve had a distraction streak. Do a 2-minute reset: close tabs, put phone away, write the next tiny step, then restart Flow.";
  }
  if (whyLen < 12) {
    return "Your ‘why’ is too vague. Rewrite it in one line: outcome + reason. Example: ‘Finish section 2 so I can submit by 6 PM.’";
  }
  if (score >= 80) {
    return "Strong alignment. Start (or continue) a Flow session and protect it — no task switching until the timer ends.";
  }
  if (score >= 60) {
    return "Decent alignment. Pick one concrete next step (10 minutes) and start Flow. Log ‘Aligned’ once after you begin.";
  }
  if (score >= 40) {
    return "Mixed alignment. Reduce scope: pick a smaller version of the task and run a 10–15 minute Flow sprint.";
  }
  return "Low alignment. Switch to a simpler task or pick a different goal. If you must continue, do only the next smallest step.";
}

const TAGS: FocusTag[] = [
  "Deep work",
  "Health",
  "Career",
  "Relationships",
  "Learning",
  "Admin",
  "Recovery",
];

export default function CompassScreen() {
  const { goals } = useGoals();

  const [entries, setEntries] = useState<CompassEntry[]>([]);
  const [loaded, setLoaded] = useState(false);

  const [open, setOpen] = useState(false);
  const [selectedGoalId, setSelectedGoalId] = useState<string | null>(null);
  const [why, setWhy] = useState("");
  const [selectedTags, setSelectedTags] = useState<FocusTag[]>([]);
  const [alignedCount, setAlignedCount] = useState("0");
  const [distractedCount, setDistractedCount] = useState("0");

  // One-time load (no useEffect: keep it simple + deterministic)
  if (!loaded) {
    (async () => {
      const saved = (await getJson<CompassEntry[]>(STORAGE_KEY)) ?? [];
      setEntries(saved);
      setLoaded(true);
    })();
  }

  const goalTitle = useMemo(() => {
    if (!selectedGoalId) return null;
    return goals.find((g) => g.id === selectedGoalId)?.title ?? null;
  }, [selectedGoalId, goals]);

  const scorePreview = useMemo(() => {
    const a = parseInt(alignedCount || "0", 10);
    const d = parseInt(distractedCount || "0", 10);
    return computeAlignmentScore(
      Number.isFinite(a) ? a : 0,
      Number.isFinite(d) ? d : 0
    );
  }, [alignedCount, distractedCount]);

  const canSave = useMemo(() => {
    const a = parseInt(alignedCount || "0", 10);
    const d = parseInt(distractedCount || "0", 10);
    const okCounts =
      Number.isFinite(a) && a >= 0 && Number.isFinite(d) && d >= 0;
    return why.trim().length > 0 && selectedTags.length > 0 && okCounts;
  }, [why, selectedTags, alignedCount, distractedCount]);

  const toggleTag = (t: FocusTag) => {
    setSelectedTags((prev) =>
      prev.includes(t) ? prev.filter((x) => x !== t) : [...prev, t]
    );
  };

  const resetForm = () => {
    setSelectedGoalId(null);
    setWhy("");
    setSelectedTags([]);
    setAlignedCount("0");
    setDistractedCount("0");
  };

  const persist = async (next: CompassEntry[]) => {
    setEntries(next);
    await setJson(STORAGE_KEY, next);
  };

  const onSave = async () => {
    const aRaw = parseInt(alignedCount || "0", 10);
    const dRaw = parseInt(distractedCount || "0", 10);
    const a = Number.isFinite(aRaw) ? aRaw : 0;
    const d = Number.isFinite(dRaw) ? dRaw : 0;

    const score = computeAlignmentScore(a, d);
    const rec = computeRecommendation(score, d, why.trim().length);

    const entry: CompassEntry = {
      id: uid(),
      createdAt: Date.now(),
      goalId: selectedGoalId,
      goalTitle,
      why: why.trim(),
      tags: selectedTags,
      alignedCount: a,
      distractedCount: d,
      alignmentScore: clamp(score, 0, 100),
      recommendation: rec,
    };

    const next = [entry, ...entries];
    await persist(next);
    setOpen(false);
    resetForm();
  };

  return (
    <Screen>
      <Text style={styles.title}>Compass</Text>
      <Text style={styles.subtitle}>
        Decision support for what to do next — based on your intent + behavior.
      </Text>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Alignment score</Text>

        <Text style={styles.score}>{scorePreview}/100</Text>

        <Text style={styles.scoreMeta}>
          This is computed from your Flow check-ins (Aligned vs Distracted).
          Add your latest counts below, then save a Compass entry.
        </Text>

        <Pressable style={styles.primaryBtn} onPress={() => setOpen(true)}>
          <Text style={styles.primaryText}>New Compass check-in</Text>
        </Pressable>
      </View>

      <Text style={styles.sectionTitle}>Recent Compass entries</Text>

      <ScrollView showsVerticalScrollIndicator={false}>
        {entries.length === 0 ? (
          <Text style={{ color: theme.colors.muted }}>
            No Compass entries yet. Create one to start building your decision
            history.
          </Text>
        ) : (
          entries.map((e) => (
            <View key={e.id} style={styles.entryCard}>
              <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
                <Text style={styles.entryScore}>{e.alignmentScore}/100</Text>
                <Text style={styles.entryTime}>
                  {new Date(e.createdAt).toLocaleString()}
                </Text>
              </View>

              <Text style={styles.entryGoal}>
                {e.goalTitle ? `Goal: ${e.goalTitle}` : "Goal: (none selected)"}
              </Text>

              <Text style={styles.entryWhy} numberOfLines={3}>
                {e.why}
              </Text>

              <View style={styles.tagRow}>
                {e.tags.map((t) => (
                  <View key={t} style={styles.tagPill}>
                    <Text style={styles.tagText}>{t}</Text>
                  </View>
                ))}
              </View>

              <Text style={styles.entryCounts}>
                Flow check-ins: {e.alignedCount} aligned • {e.distractedCount} distracted
              </Text>

              <Text style={styles.entryRec}>{e.recommendation}</Text>
            </View>
          ))
        )}
      </ScrollView>

      <Modal visible={open} transparent animationType="fade" onRequestClose={() => setOpen(false)}>
        <View style={styles.backdrop}>
          <KeyboardAvoidingView
            behavior={Platform.OS === "ios" ? "padding" : undefined}
            style={{ width: "100%" }}
          >
            <View style={styles.modalCard}>
              <Text style={styles.modalTitle}>New Compass check-in</Text>

              <Text style={styles.label}>Pick a goal (optional)</Text>
              <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 10 }}>
                {goals.length === 0 ? (
                  <Text style={{ color: theme.colors.muted }}>
                    Create a goal first in Goals tab.
                  </Text>
                ) : (
                  goals.map((g) => {
                    const selected = selectedGoalId === g.id;
                    return (
                      <Pressable
                        key={g.id}
                        onPress={() => setSelectedGoalId(selected ? null : g.id)}
                        style={{
                          paddingVertical: 8,
                          paddingHorizontal: 12,
                          borderRadius: 999,
                          borderWidth: 1,
                          borderColor: selected ? theme.colors.accent : theme.colors.border,
                          backgroundColor: selected ? "rgba(124, 92, 255, 0.15)" : "transparent",
                        }}
                      >
                        <Text style={{ color: theme.colors.text, fontWeight: "800" }}>
                          {g.title}
                        </Text>
                      </Pressable>
                    );
                  })
                )}
              </View>

              <Text style={styles.label}>Focus tags (pick 1–3)</Text>
              <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 10 }}>
                {TAGS.map((t) => {
                  const selected = selectedTags.includes(t);
                  return (
                    <Pressable
                      key={t}
                      onPress={() => toggleTag(t)}
                      style={{
                        paddingVertical: 8,
                        paddingHorizontal: 12,
                        borderRadius: 999,
                        borderWidth: 1,
                        borderColor: selected ? theme.colors.accent : theme.colors.border,
                        backgroundColor: selected ? "rgba(124, 92, 255, 0.15)" : "transparent",
                      }}
                    >
                      <Text style={{ color: theme.colors.text, fontWeight: "800" }}>{t}</Text>
                    </Pressable>
                  );
                })}
              </View>

              <Text style={styles.label}>Why am I doing this?</Text>
              <TextInput
                value={why}
                onChangeText={setWhy}
                placeholder="One line. Outcome + reason. Example: ‘Finish X so I can Y.’"
                placeholderTextColor={theme.colors.muted}
                style={[styles.input, { minHeight: 90 }]}
                multiline
              />

              <Text style={styles.label}>Latest Flow check-ins (from your current session)</Text>

              <View style={{ flexDirection: "row", gap: 12 }}>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.smallLabel]}>Aligned</Text>
                  <TextInput
                    value={alignedCount}
                    onChangeText={(v) => setAlignedCount(v.replace(/[^\d]/g, ""))}
                    keyboardType="number-pad"
                    style={styles.input}
                    placeholder="0"
                    placeholderTextColor={theme.colors.muted}
                  />
                </View>

                <View style={{ flex: 1 }}>
                  <Text style={[styles.smallLabel]}>Distracted</Text>
                  <TextInput
                    value={distractedCount}
                    onChangeText={(v) => setDistractedCount(v.replace(/[^\d]/g, ""))}
                    keyboardType="number-pad"
                    style={styles.input}
                    placeholder="0"
                    placeholderTextColor={theme.colors.muted}
                  />
                </View>
              </View>

              <Text style={styles.preview}>
                Alignment score preview: <Text style={{ fontWeight: "900" }}>{scorePreview}/100</Text>
              </Text>

              <View style={styles.row}>
                <Pressable style={styles.secondaryBtn} onPress={() => { setOpen(false); resetForm(); }}>
                  <Text style={styles.secondaryText}>Cancel</Text>
                </Pressable>

                <Pressable
                  style={[styles.primaryBtnSmall, !canSave && { opacity: 0.5 }]}
                  disabled={!canSave}
                  onPress={onSave}
                >
                  <Text style={styles.primaryText}>Save</Text>
                </Pressable>
              </View>
            </View>
          </KeyboardAvoidingView>
        </View>
      </Modal>
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: {
    color: theme.colors.text,
    fontSize: 28,
    fontWeight: "700",
    marginBottom: 6,
  },
  subtitle: {
    color: theme.colors.muted,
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
    fontWeight: "800",
    marginBottom: 10,
  },
  score: {
    color: theme.colors.text,
    fontSize: 42,
    fontWeight: "900",
    marginBottom: 8,
  },
  scoreMeta: {
    color: theme.colors.muted,
    fontSize: 13,
    marginBottom: theme.spacing.md,
    lineHeight: 18,
  },

  primaryBtn: {
    backgroundColor: theme.colors.accent,
    paddingVertical: 12,
    borderRadius: theme.radius.md,
    alignItems: "center",
  },
  primaryBtnSmall: {
    flex: 1,
    backgroundColor: theme.colors.accent,
    paddingVertical: 12,
    borderRadius: theme.radius.md,
    alignItems: "center",
  },
  primaryText: {
    color: "#0B0F1A",
    fontWeight: "900",
  },

  sectionTitle: {
    marginTop: theme.spacing.lg,
    marginBottom: theme.spacing.sm,
    color: theme.colors.text,
    fontWeight: "900",
  },

  entryCard: {
    marginBottom: theme.spacing.md,
    backgroundColor: theme.colors.card,
    borderRadius: theme.radius.md,
    borderWidth: 1,
    borderColor: theme.colors.border,
    padding: theme.spacing.lg,
  },
  entryScore: {
    color: theme.colors.text,
    fontWeight: "900",
    fontSize: 18,
  },
  entryTime: {
    color: theme.colors.muted,
    fontSize: 12,
  },
  entryGoal: {
    marginTop: 8,
    color: theme.colors.text,
    fontWeight: "800",
  },
  entryWhy: {
    marginTop: 8,
    color: theme.colors.text,
    lineHeight: 18,
  },
  tagRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginTop: 10,
  },
  tagPill: {
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: theme.colors.border,
    backgroundColor: "rgba(124, 92, 255, 0.12)",
  },
  tagText: {
    color: theme.colors.text,
    fontWeight: "800",
    fontSize: 12,
  },
  entryCounts: {
    marginTop: 10,
    color: theme.colors.muted,
    fontSize: 12,
  },
  entryRec: {
    marginTop: 10,
    color: theme.colors.text,
    fontWeight: "700",
    lineHeight: 18,
  },

  // Modal
  backdrop: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.55)",
    justifyContent: "center",
    padding: theme.spacing.lg,
  },
  modalCard: {
    backgroundColor: theme.colors.card,
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: theme.radius.lg,
    padding: theme.spacing.lg,
  },
  modalTitle: {
    color: theme.colors.text,
    fontSize: 18,
    fontWeight: "900",
    marginBottom: theme.spacing.md,
  },
  label: {
    color: theme.colors.muted,
    marginBottom: 6,
    marginTop: theme.spacing.sm,
    fontWeight: "700",
  },
  smallLabel: {
    color: theme.colors.muted,
    marginBottom: 6,
    marginTop: theme.spacing.sm,
    fontWeight: "700",
    fontSize: 12,
  },
  input: {
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: theme.radius.md,
    paddingVertical: 12,
    paddingHorizontal: 12,
    color: theme.colors.text,
    backgroundColor: theme.colors.bg,
  },
  preview: {
    marginTop: theme.spacing.md,
    color: theme.colors.muted,
    fontSize: 13,
  },
  row: {
    flexDirection: "row",
    gap: 12,
    marginTop: theme.spacing.lg,
  },
  secondaryBtn: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: theme.radius.md,
    borderWidth: 1,
    borderColor: theme.colors.border,
    alignItems: "center",
    backgroundColor: "transparent",
  },
  secondaryText: {
    color: theme.colors.text,
    fontWeight: "800",
  },
});
