//(tabs)/_layout.tsx
import { Tabs } from 'expo-router';
import React from 'react';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export default function TabLayout() {
  const insets = useSafeAreaInsets();

  return (
    <Tabs
      screenOptions={{
        headerShown: false,

        tabBarActiveTintColor: '#0d9488',
        tabBarInactiveTintColor: '#94a3b8',

        tabBarStyle: {
          backgroundColor: '#ffffff',
          borderTopColor: '#e5e7eb',
          borderTopWidth: 1,
          height: 70 + insets.bottom,
          paddingTop: 8,
          paddingBottom: insets.bottom + 8,
        },

        tabBarLabelStyle: {
          fontSize: 12,
          fontWeight: '600',
        },
      }}
    >
      {/* Dashboard */}
      <Tabs.Screen
        name="Dashboard"
        options={{
          title: 'Home',
          tabBarIcon: ({ color, size }) => (
            <Ionicons
              name="home"
              size={size}
              color={color}
            />
          ),
        }}
      />

      {/* Assessment */}
      <Tabs.Screen
        name="AssessmentScreen"
        options={{
          title: 'Assess',
          tabBarIcon: ({ color, size }) => (
            <Ionicons
              name="body"
              size={size}
              color={color}
            />
          ),
        }}
      />

      {/* Progress */}
      <Tabs.Screen
        name="ProgressScreen"
        options={{
          title: 'Progress',
          tabBarIcon: ({ color, size }) => (
            <Ionicons
              name="stats-chart"
              size={size}
              color={color}
            />
          ),
        }}
      />

      {/* Reminders */}
      <Tabs.Screen
        name="RemindersScreen"
        options={{
          title: 'Reminders',
          tabBarIcon: ({ color, size }) => (
            <Ionicons
              name="notifications"
              size={size}
              color={color}
            />
          ),
        }}
      />

      {/* Hidden Screens */}

      <Tabs.Screen
        name="index"
        options={{
          href: null,
        }}
      />

      <Tabs.Screen
        name="WelcomeScreen"
        options={{
          href: null,
        }}
      />

      <Tabs.Screen
        name="SignUpScreen"
        options={{
          href: null,
        }}
      />

      <Tabs.Screen
        name="ForgotPasswordScreen"
        options={{
          href: null,
        }}
      />

      <Tabs.Screen
        name="ExerciseScreen"
        options={{
          href: null,
        }}
      />

      <Tabs.Screen
        name="PreparationScreen"
        options={{
          href: null,
        }}
      />

      <Tabs.Screen
        name="SessionSummaryScreen"
        options={{
          href: null,
        }}
      />
    </Tabs>
  );
}