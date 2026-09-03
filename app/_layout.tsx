//layout.tsx
import { Stack } from "expo-router";
import React from "react";
import { LogBox } from "react-native";

LogBox.ignoreLogs([
  "@firebase/auth: Auth (10.14.1): You are initializing Firebase Auth",
]);

export default function RootLayout() {
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="(tabs)" />
    </Stack>
  );
}
