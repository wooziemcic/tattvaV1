import React from "react";
import { Platform, View } from "react-native";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { Ionicons } from "@expo/vector-icons";

import FlowScreen from "../screens/FlowScreen";
import GoalsScreen from "../screens/GoalsScreen";
import CompassScreen from "../screens/CompassScreen";
import DashboardScreen from "../screens/DashboardScreen";
import BreakScreen from "../screens/BreakScreen";

export type TabParamList = {
  Flow: undefined;
  Goals: undefined;
  Compass: undefined;
  Dashboard: undefined;
  Break: undefined;
};

const Tab = createBottomTabNavigator<TabParamList>();

export default function TabNavigator() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerTitleAlign: "center",
        headerStyle: { backgroundColor: "#0B0F1A" },
        headerTitleStyle: { color: "#EAF0FF" },

        // ───────── Bottom Tab Bar Styling ─────────
        tabBarStyle: {
          backgroundColor: "#0B0F1A",
          borderTopColor: "#23314D",
          borderTopWidth: 1,

          height: Platform.OS === "ios" ? 60 : 56,
          paddingTop: 6,
          paddingBottom: Platform.OS === "ios" ? 14 : 8,
        },

        // Force EVEN spacing across all tabs
        tabBarItemStyle: {
          flex: 1,
          alignItems: "center",
          justifyContent: "center",
        },

        // 🚫 Remove labels entirely
        tabBarShowLabel: false,

        tabBarActiveTintColor: "#7C5CFF",
        tabBarInactiveTintColor: "#9AA6C3",

        tabBarIcon: ({ focused, color }) => {
          let name: keyof typeof Ionicons.glyphMap = "ellipse";

          if (route.name === "Flow") name = focused ? "timer" : "timer-outline";
          if (route.name === "Goals") name = focused ? "list" : "list-outline";
          if (route.name === "Compass") name = focused ? "compass" : "compass-outline";
          if (route.name === "Dashboard") name = focused ? "stats-chart" : "stats-chart-outline";

          return (
            <View style={{ marginTop: 2 }}>
              <Ionicons name={name} size={22} color={color} />
            </View>
          );
        },
      })}
    >
      <Tab.Screen name="Flow" component={FlowScreen} />
      <Tab.Screen name="Goals" component={GoalsScreen} />
      <Tab.Screen name="Compass" component={CompassScreen} />
      <Tab.Screen name="Dashboard" component={DashboardScreen} />

      {/* Hidden route */}
      <Tab.Screen
        name="Break"
        component={BreakScreen}
        options={{
          tabBarButton: () => null,
          headerShown: false,
        }}
      />
    </Tab.Navigator>
  );
}
