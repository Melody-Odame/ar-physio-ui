import { Tabs } from 'expo-router';
import React from 'react';
import { Ionicons } from '@expo/vector-icons';

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: '#0d9488',
        tabBarInactiveTintColor: '#94a3b8',
        tabBarStyle: {
          backgroundColor: '#fff',
          borderTopColor: '#e2e8f0',
          height: 60,
          paddingBottom: 8,
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Login',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="log-in-outline" size={size} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="Dashboard"
        options={{
          title: 'Dashboard',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="bar-chart-outline" size={size} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="AssessmentScreen"
        options={{
          title: 'Assess',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="body-outline" size={size} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="ProgressScreen"
        options={{
          title: 'Progress',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="trending-up-outline" size={size} color={color} />
          ),
        }}
      />
      {/* Hidden screens — navigated to directly, no tab shown */}
      <Tabs.Screen name="WelcomeScreen" options={{ href: null }} />
      <Tabs.Screen name="SignUpScreen" options={{ href: null }} />
      <Tabs.Screen name="ForgotPasswordScreen" options={{ href: null }} />
      <Tabs.Screen name="RemindersScreen" options={{ href: null }} />
      <Tabs.Screen name="SessionSummaryScreen" options={{ href: null }} />
      <Tabs.Screen name="ExerciseScreen" options={{ href: null }} />
      <Tabs.Screen name="PreparationScreen" options={{ href: null }} />
    </Tabs>
  );
}