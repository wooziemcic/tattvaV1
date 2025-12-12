// src/screens/BreakScreen.tsx
import React, { useMemo, useState } from "react";
import { View, Text, Pressable, ActivityIndicator, SafeAreaView } from "react-native";
import { WebView } from "react-native-webview";

type Props = {
  navigation?: any; // keep loose for now to avoid TS friction in MVP
};

export default function BreakScreen({ navigation }: Props) {
  const [loading, setLoading] = useState(true);

  // V1: simple + reliable. Later we can swap to topic-specific URLs.
  const initialUrl = useMemo(() => "https://news.google.com/topstories?hl=en-US&gl=US&ceid=US:en", []);

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "#0B1020" }}>
      {/* Header */}
      <View
        style={{
          paddingHorizontal: 16,
          paddingTop: 12,
          paddingBottom: 12,
          borderBottomWidth: 1,
          borderBottomColor: "#1C2440",
          backgroundColor: "#0B1020",
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <Text style={{ color: "white", fontSize: 18, fontWeight: "700" }}>Break</Text>

        <Pressable
          onPress={() => {
            // If Break is on a Tab, this can be a no-op or navigate to Flow.
            // If Break is pushed as a screen, goBack works.
            if (navigation?.canGoBack?.()) navigation.goBack();
            else navigation?.navigate?.("Flow");
          }}
          style={{
            backgroundColor: "#6D5EF5",
            paddingHorizontal: 12,
            paddingVertical: 8,
            borderRadius: 12,
          }}
        >
          <Text style={{ color: "white", fontWeight: "700" }}>Back</Text>
        </Pressable>
      </View>

      {/* Loader */}
      {loading && (
        <View style={{ padding: 16 }}>
          <View
            style={{
              backgroundColor: "#121A33",
              borderRadius: 16,
              padding: 16,
              flexDirection: "row",
              alignItems: "center",
              gap: 12,
            }}
          >
            <ActivityIndicator />
            <Text style={{ color: "#AAB4D6" }}>Loading your break feed…</Text>
          </View>
        </View>
      )}

      {/* WebView */}
      <View style={{ flex: 1 }}>
        <WebView
          source={{ uri: initialUrl }}
          onLoadStart={() => setLoading(true)}
          onLoadEnd={() => setLoading(false)}
          style={{ flex: 1, backgroundColor: "#0B1020" }}
          allowsBackForwardNavigationGestures
          javaScriptEnabled
          domStorageEnabled
        />
      </View>
    </SafeAreaView>
  );
}
