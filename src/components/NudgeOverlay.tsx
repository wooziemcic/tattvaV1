import { View, Text, Pressable, StyleSheet } from "react-native";
import { theme } from "../theme/theme";

export default function NudgeOverlay({
  visible,
  title,
  message,
  primaryText,
  onPrimary,
  secondaryText,
  onSecondary,
  tertiaryText,
  onTertiary,
}: {
  visible: boolean;
  title: string;
  message: string;
  primaryText: string;
  onPrimary: () => void;
  secondaryText: string;
  onSecondary: () => void;
  tertiaryText?: string;
  onTertiary?: () => void;
}) {
  if (!visible) return null;

  const showTertiary = !!tertiaryText && !!onTertiary;

  return (
    <View style={styles.backdrop}>
      <View style={styles.card}>
        <Text style={styles.title}>{title}</Text>
        <Text style={styles.message}>{message}</Text>

        {showTertiary ? (
          <>
            <Pressable style={[styles.btn, styles.btnTertiary]} onPress={onTertiary}>
              <Text style={styles.btnTextTertiary}>{tertiaryText}</Text>
            </Pressable>

            <View style={styles.row}>
              <Pressable style={[styles.btn, styles.btnSecondary]} onPress={onSecondary}>
                <Text style={styles.btnTextSecondary}>{secondaryText}</Text>
              </Pressable>

              <Pressable style={[styles.btn, styles.btnPrimary]} onPress={onPrimary}>
                <Text style={styles.btnTextPrimary}>{primaryText}</Text>
              </Pressable>
            </View>
          </>
        ) : (
          <View style={styles.row}>
            <Pressable style={[styles.btn, styles.btnSecondary]} onPress={onSecondary}>
              <Text style={styles.btnTextSecondary}>{secondaryText}</Text>
            </Pressable>

            <Pressable style={[styles.btn, styles.btnPrimary]} onPress={onPrimary}>
              <Text style={styles.btnTextPrimary}>{primaryText}</Text>
            </Pressable>
          </View>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    position: "absolute",
    left: 0,
    right: 0,
    top: 0,
    bottom: 0,
    backgroundColor: "rgba(0,0,0,0.55)",
    alignItems: "center",
    justifyContent: "center",
    padding: theme.spacing.lg,
  },
  card: {
    width: "100%",
    maxWidth: 420,
    backgroundColor: theme.colors.card,
    borderRadius: theme.radius.lg,
    borderWidth: 1,
    borderColor: theme.colors.border,
    padding: theme.spacing.lg,
  },
  title: {
    color: theme.colors.text,
    fontSize: 18,
    fontWeight: "700",
    marginBottom: theme.spacing.xs,
  },
  message: {
    color: theme.colors.muted,
    fontSize: 14,
    lineHeight: 20,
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
  btnTertiary: {
    backgroundColor: "transparent",
    borderWidth: 1,
    borderColor: "rgba(255, 92, 92, 0.45)",
    marginBottom: theme.spacing.sm,
  },

  btnTextPrimary: { color: "#FFFFFF", fontWeight: "700" },
  btnTextSecondary: { color: theme.colors.text, fontWeight: "700" },
  btnTextTertiary: { color: theme.colors.text, fontWeight: "700" },
});
