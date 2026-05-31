import { Stack } from "expo-router";
import React from "react";
import { LogBox } from "react-native";
//import AuthProvider from "../lib/AuthProvider"; // Double check this path

// Silence the persistent Firebase Auth warning
LogBox.ignoreLogs([
  "@firebase/auth: Auth (10.14.1): You are initializing Firebase Auth",
]);

export default function RootLayout() {
  return (
    //  <AuthProvider>
    <Stack
      screenOptions={{
        headerShown: false, // This hides the "(tabs)" and the top bar everywhere
      }}
    >
      {/* You don't need to list every screen here, Stack will find them automatically */}
      <Stack.Screen name="(tabs)/index" />
      <Stack.Screen name="(tabs)/Dashboard" />
      <Stack.Screen name="(tabs)/WelcomeScreen" />
      <Stack.Screen name="(tabs)/ExerciseScreen" />
    </Stack>
    //</AuthProvider>
  );
}
