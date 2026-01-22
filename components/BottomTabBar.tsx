// BottomTabBar.tsx
import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';

interface BottomTabBarProps {
  activeTab: 'home' | 'assess' | 'progress' | 'reminders';
  onTabChange: (tab: 'home' | 'assess' | 'progress' | 'reminders') => void;
}

export const BottomTabBar: React.FC<BottomTabBarProps> = ({
  activeTab,
  onTabChange,
}) => {
  const tabs = [
    { id: 'home' as const, icon: 'home', label: 'Home' },
    { id: 'assess' as const, icon: 'assignment', label: 'Assess' },
    { id: 'progress' as const, icon: 'trending-up', label: 'Progress' },
    { id: 'reminders' as const, icon: 'notifications', label: 'Reminders' },
  ];

  return (
    <View style={styles.container}>
      {tabs.map((tab) => {
        const isActive = activeTab === tab.id;
        return (
          <TouchableOpacity
            key={tab.id}
            style={styles.tabButton}
            onPress={() => onTabChange(tab.id)}
          >
            <MaterialIcons
              name={tab.icon}
              size={24}
              color={isActive ? '#14b8a6' : '#9ca3af'}
            />
            <Text style={[styles.label, isActive && styles.activeLabel]}>
              {tab.label}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    backgroundColor: '#fff',
    borderTopWidth: 1,
    borderTopColor: '#e5e7eb',
    paddingVertical: 8,
  },
  tabButton: {
    alignItems: 'center',
    justifyContent: 'center',
    minWidth: 60,
  },
  label: {
    fontSize: 12,
    color: '#9ca3af',
    marginTop: 2,
  },
  activeLabel: {
    color: '#14b8a6',
  },
});
