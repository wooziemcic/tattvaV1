import {
  Text,
  Pressable,
  StyleSheet,
  ScrollView,
  Modal,
  View,
  TextInput,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { useMemo, useState } from "react";
import Screen from "../components/Screen";
import { theme } from "../theme/theme";
import { useGoals } from "../state/GoalsContext";
import GoalCard from "../components/GoalCard";

export default function GoalsScreen() {
  const { goals, addGoal, logProgress, archiveGoal } = useGoals();

  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [target, setTarget] = useState("300");

  const canCreate = useMemo(() => {
    const t = title.trim();
    const n = parseInt(target, 10);
    return t.length > 0 && Number.isFinite(n) && n > 0;
  }, [title, target]);

  const onCreate = () => {
    const t = title.trim();
    const n = parseInt(target, 10);

    if (!t) return;
    if (!Number.isFinite(n) || n <= 0) return;

    addGoal(t, n);
    setTitle("");
    setTarget("300");
    setOpen(false);
  };

  const onClose = () => {
    setOpen(false);
  };

  return (
    <Screen>
      <Text style={styles.title}>Goals</Text>
      <Text style={styles.subtitle}>What matters this week.</Text>

      <Pressable style={styles.addBtn} onPress={() => setOpen(true)}>
        <Text style={styles.addText}>+ Add goal</Text>
      </Pressable>

      <ScrollView showsVerticalScrollIndicator={false}>
        {goals.map((g) => (
          <GoalCard
            key={g.id}
            goal={g}
            onAdd15={() => logProgress(g.id, 15)}
            onArchive={() => archiveGoal(g.id)}
          />
        ))}
      </ScrollView>

      <Modal
        visible={open}
        transparent
        animationType="fade"
        onRequestClose={onClose}
      >
        <View style={styles.backdrop}>
          <KeyboardAvoidingView
            behavior={Platform.OS === "ios" ? "padding" : undefined}
            style={{ width: "100%" }}
          >
            <View style={styles.modalCard}>
              <Text style={styles.modalTitle}>New goal</Text>

              <Text style={styles.label}>Goal name</Text>
              <TextInput
                value={title}
                onChangeText={setTitle}
                placeholder="e.g., Deep work"
                placeholderTextColor={theme.colors.muted}
                style={styles.input}
                autoCorrect={false}
                autoCapitalize="sentences"
                returnKeyType="next"
              />

              <Text style={styles.label}>Weekly target (minutes)</Text>
              <TextInput
                value={target}
                onChangeText={(v) => {
                  // keep only digits
                  const digitsOnly = v.replace(/[^\d]/g, "");
                  setTarget(digitsOnly);
                }}
                placeholder="e.g., 300"
                placeholderTextColor={theme.colors.muted}
                style={styles.input}
                keyboardType="number-pad"
                returnKeyType="done"
              />

              <View style={styles.row}>
                <Pressable style={styles.secondaryBtn} onPress={onClose}>
                  <Text style={styles.secondaryText}>Cancel</Text>
                </Pressable>

                <Pressable
                  style={[
                    styles.primaryBtn,
                    !canCreate && { opacity: 0.5 },
                  ]}
                  onPress={onCreate}
                  disabled={!canCreate}
                >
                  <Text style={styles.primaryText}>Create</Text>
                </Pressable>
              </View>

              <Pressable
                style={styles.sampleBtn}
                onPress={() => {
                  addGoal("Deep work", 300);
                  setOpen(false);
                }}
              >
                <Text style={styles.sampleText}>Add sample goal (Deep work • 300)</Text>
              </Pressable>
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
  addBtn: {
    backgroundColor: theme.colors.card,
    borderWidth: 1,
    borderColor: theme.colors.border,
    padding: theme.spacing.md,
    borderRadius: theme.radius.md,
    marginBottom: theme.spacing.md,
    alignItems: "center",
  },
  addText: {
    color: theme.colors.accent,
    fontWeight: "700",
  },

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
    fontWeight: "800",
    marginBottom: theme.spacing.md,
  },
  label: {
    color: theme.colors.muted,
    marginBottom: 6,
    marginTop: theme.spacing.sm,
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
    fontWeight: "700",
  },
  primaryBtn: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: theme.radius.md,
    alignItems: "center",
    backgroundColor: theme.colors.accent,
  },
  primaryText: {
    color: "#0B0F1A",
    fontWeight: "900",
  },
  sampleBtn: {
    marginTop: theme.spacing.md,
    paddingVertical: 10,
    borderRadius: theme.radius.md,
    alignItems: "center",
  },
  sampleText: {
    color: theme.colors.muted,
    fontWeight: "700",
  },
});
