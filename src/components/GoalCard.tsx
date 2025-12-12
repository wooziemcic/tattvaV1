import { View, Text, StyleSheet, Pressable } from "react-native";
import { Goal } from "../features/goals/types";
import { theme } from "../theme/theme";

export default function GoalCard({
  goal,
  onAdd15,
  onArchive,
}: {
  goal: Goal;
  onAdd15: () => void;
  onArchive: () => void;
}) {
  const pct = Math.min(
    100,
    Math.round((goal.progressMin / goal.weeklyTargetMin) * 100)
  );

  return (
    <View style={styles.card}>
      <Text style={styles.title}>{goal.title}</Text>

      <Text style={styles.meta}>
        {goal.progressMin} / {goal.weeklyTargetMin} min ({pct}%)
      </Text>

      <View style={styles.bar}>
        <View style={[styles.fill, { width: `${pct}%` }]} />
      </View>

      <View style={styles.row}>
        <Pressable style={styles.btnPrimary} onPress={onAdd15}>
          <Text style={styles.btnTextPrimary}>+15 min</Text>
        </Pressable>

        <Pressable style={styles.btnGhost} onPress={onArchive}>
          <Text style={styles.btnTextGhost}>Archive</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: theme.colors.card,
    borderRadius: theme.radius.md,
    borderWidth: 1,
    borderColor: theme.colors.border,
    padding: theme.spacing.lg,
    marginBottom: theme.spacing.md,
  },
  title: {
    color: theme.colors.text,
    fontSize: 16,
    fontWeight: "700",
    marginBottom: 6,
  },
  meta: {
    color: theme.colors.muted,
    fontSize: 13,
    marginBottom: theme.spacing.sm,
  },
  bar: {
    height: 8,
    backgroundColor: theme.colors.border,
    borderRadius: 999,
    overflow: "hidden",
    marginBottom: theme.spacing.md,
  },
  fill: {
    height: "100%",
    backgroundColor: theme.colors.accent,
  },
  row: {
    flexDirection: "row",
    gap: theme.spacing.sm,
  },
  btnPrimary: {
    flex: 1,
    paddingVertical: 10,
    backgroundColor: theme.colors.accent,
    borderRadius: theme.radius.md,
    alignItems: "center",
  },
  btnGhost: {
    paddingVertical: 10,
    paddingHorizontal: 12,
  },
  btnTextPrimary: {
    color: "#FFF",
    fontWeight: "800",
  },
  btnTextGhost: {
    color: theme.colors.muted,
    fontWeight: "700",
  },
});
