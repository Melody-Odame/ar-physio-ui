import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import auth from '@react-native-firebase/auth';
import firestore from '@react-native-firebase/firestore';
import type { FirebaseAuthTypes } from '@react-native-firebase/auth';

export default function WelcomeScreen() {
  const router = useRouter();
  const [user, setUser] = useState<FirebaseAuthTypes.User | null>(null);
  const [lastSession, setLastSession] = useState<string | null>(null);

  useEffect(() => {
    const unsubscribe = auth().onAuthStateChanged(async (u) => {
      setUser(u);
      if (u) {
        try {
          const snapshot = await firestore()
            .collection('sessions')
            .where('userId', '==', u.uid)
            .orderBy('createdAt', 'desc')
            .limit(1)
            .get();

          if (!snapshot.empty) {
            const data = snapshot.docs[0].data();
            setLastSession(data?.exerciseTitle || null);
          }
        } catch (e) {
          // No sessions yet
        }
      }
    });
    return unsubscribe;
  }, []);

  const handleStartSession = () => router.push('/(tabs)/AssessmentScreen');
  const handleViewProgress = () => router.push('/(tabs)/ProgressScreen');
  const handleSetReminder = () => router.push('/(tabs)/RemindersScreen');

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>
          Welcome back{user ? `, ${user.displayName || 'User'}` : ''} 👋
        </Text>
        <Text style={styles.subtitle}>Let's continue your recovery journey</Text>
      </View>

      <View style={styles.card}>
        <View style={styles.rowBetween}>
          <Text style={styles.muted}>Last session</Text>
          {lastSession && (
            <View style={styles.badge}>
              <Text style={styles.badgeText}>{lastSession}</Text>
            </View>
          )}
        </View>
        {!lastSession && (
          <Text style={[styles.muted, { marginTop: 8 }]}>No sessions yet</Text>
        )}
      </View>

      <View style={styles.card}>
        <View style={styles.rowBetween}>
          <Text style={styles.muted}>Current Progress</Text>
        </View>
        <View style={styles.progressBackground}>
          <View style={[styles.progressFill, { width: '40%' }]} />
        </View>
      </View>

      <View style={styles.actions}>
        <PrimaryButton onPress={handleStartSession}>
          <Text style={styles.primaryText}>Start New Session</Text>
          <Ionicons name="chevron-forward" size={20} color="#fff" />
        </PrimaryButton>
        <OutlineButton onPress={handleViewProgress} label="View Progress" />
        <OutlineButton onPress={handleSetReminder} label="Set Reminder" />
      </View>
    </View>
  );
}

type ButtonProps = { children: React.ReactNode; onPress: () => void };

function PrimaryButton({ children, onPress }: ButtonProps) {
  return (
    <Pressable style={styles.primaryButton} onPress={onPress}>
      <View style={styles.primaryContent}>{children}</View>
    </Pressable>
  );
}

function OutlineButton({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Pressable style={styles.outlineButton} onPress={onPress}>
      <Text style={styles.outlineText}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f0f9ff', paddingHorizontal: 16, paddingTop: 48 },
  header: { marginBottom: 16 },
  title: { fontSize: 22, fontWeight: '600', color: '#1f2937' },
  subtitle: { color: '#6b7280', marginTop: 4 },
  card: { backgroundColor: '#fff', borderRadius: 16, padding: 16, marginBottom: 16 },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  muted: { color: '#6b7280' },
  badge: { backgroundColor: '#dcfce7', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 999 },
  badgeText: { color: '#15803d', fontSize: 12, fontWeight: '600' },
  progressBackground: { height: 8, backgroundColor: '#e5e7eb', borderRadius: 999, marginTop: 12, overflow: 'hidden' },
  progressFill: { height: '100%', backgroundColor: '#14b8a6' },
  actions: { marginTop: 8, gap: 12 },
  primaryButton: { backgroundColor: '#0d9488', height: 56, borderRadius: 16, justifyContent: 'center', alignItems: 'center' },
  primaryContent: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  primaryText: { color: '#fff', fontSize: 16, fontWeight: '600' },
  outlineButton: { height: 56, borderRadius: 16, borderWidth: 1, borderColor: '#e5e7eb', justifyContent: 'center', alignItems: 'center', backgroundColor: '#fff' },
  outlineText: { color: '#374151', fontSize: 16, fontWeight: '500' },
});