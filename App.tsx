import { useEffect } from "react";
import { NavigationContainer } from "@react-navigation/native";
import TabNavigator from "./src/navigation/TabNavigator";
import { GoalsProvider } from "./src/state/GoalsContext";
import { initDb } from "./src/db/db";

export default function App() {
  useEffect(() => {
    initDb();
  }, []);

  return (
    <GoalsProvider>
      <NavigationContainer>
        <TabNavigator />
      </NavigationContainer>
    </GoalsProvider>
  );
}
