import { Stack } from 'expo-router';
import React from 'react';
import AuthProvider from "../lib/AuthProvider"; // Double check this path

export default function RootLayout() {
  return (
    <AuthProvider>
      <Stack screenOptions={{ 
        headerShown: false // This hides the "(tabs)" and the top bar everywhere
      }}>
        {/* You don't need to list every screen here, Stack will find them automatically */}
        <Stack.Screen name="index" /> 
        <Stack.Screen name="ExerciseScreen" />
        <Stack.Screen name="ProgressScreen" />
      </Stack>
    </AuthProvider>
  );
}