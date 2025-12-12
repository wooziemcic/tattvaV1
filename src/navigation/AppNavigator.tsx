import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import TabNavigator from "./TabNavigator";
import BreakScreen from "../screens/BreakScreen";

export type RootStackParamList = {
  Tabs: undefined;
  Break: undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>();

export default function AppNavigator() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Tabs" component={TabNavigator} />
      <Stack.Screen name="Break" component={BreakScreen} />
    </Stack.Navigator>
  );
}
