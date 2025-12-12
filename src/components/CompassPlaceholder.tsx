import { Text, View, StyleSheet } from "react-native";
import Screen from "../components/Screen";
import { theme } from "../theme/theme";

export default function CompassScreen() {
  return (
    <Screen>
      <Text style={styles.title}>Compass</Text>
      <Text style={styles.subtitle}>
        Paste content and get an alignment score (V1)
      </Text>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Alignment Check</Text>
        <Text style={styles.cardBody}>
          Next we’ll add an input box + “Analyze” button + score + rationale.
        </Text>
      </View>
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
    marginBottom: theme.spacing.xs,
  },
  cardBody: {
    color: theme.colors.muted,
    fontSize: 14,
    lineHeight: 20,
  },
});
