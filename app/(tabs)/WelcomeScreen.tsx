// app/HomeScreen.tsx
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { auth, db } from '../../firebase';
import { onAuthStateChanged, User } from 'firebase/auth';
// 1. Add the Firestore functions
import { 
  collection, 
  query, 
  orderBy, 
  limit, 
  getDocs, 
  where 
} from 'firebase/firestore';

// 2. Add 'db' to your existing firebase import
// Make sure this path points to where your firebase config is (likely ../../lib/firebase)


export default function HomeScreen() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (u) => {
      setUser(u);
    });
    return unsubscribe;

    // Add this inside your useEffect in HomeScreen
const fetchLastSession = async () => {
  const q = query(collection(db, "sessions"), orderBy("startedAt", "desc"), limit(1));
  const querySnapshot = await getDocs(q);
  // Set your state here...
};
  }, []);

  // Placeholder data for now
  

  const handleStartSession = () => router.push('/AssessmentScreen');
  const handleViewProgress = () => router.push('/ProgressScreen');
  const handleSetReminder = () =>  router.push('/RemindersScreen'); // implement later

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>
          Welcome back{user ? `, ${user.displayName || 'User'}` : ''} 👋
        </Text>
        <Text style={styles.subtitle}>Let's continue your recovery journey</Text>
      </View>

      {/* Last Session */}
      <View style={styles.card}>
        <View style={styles.rowBetween}>
          <Text style={styles.muted}>Last session</Text>
          <View style={styles.badge}>
           
          </View>
        </View>

        <View style={{ marginTop: 8 }}>
          <View style={styles.rowBetween}>
           
      
          </View>

        </View>
      </View>

      {/* Current Progress */}
      <View style={styles.card}>
        <View style={styles.rowBetween}>
          <Text style={styles.muted}>Current Progress</Text>
          
        </View>

       
      
      </View>

      {/* Actions */}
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

/* ---------- Reusable Components ---------- */
function ProgressBar({ value }: { value: number }) {
  return (
    <View style={styles.progressBackground}>
      <View style={[styles.progressFill, { width: `${value}%` }]} />
    </View>
  );
}

function PrimaryButton({ children, onPress }: { children: React.ReactNode; onPress: () => void }) {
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

/* ---------- Styles ---------- */
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f0f9ff', paddingHorizontal: 16, paddingTop: 48 },
  header: { marginBottom: 16 },
  title: { fontSize: 22, fontWeight: '600', color: '#1f2937' },
  subtitle: { color: '#6b7280', marginTop: 4 },
  card: { backgroundColor: '#fff', borderRadius: 16, padding: 16, marginBottom: 16 },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  muted: { color: '#6b7280' },
  value: { color: '#1f2937', fontWeight: '500' },
  badge: { backgroundColor: '#dcfce7', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 999 },
  badgeText: { color: '#15803d', fontSize: 12, fontWeight: '600' },
  highlight: { color: '#0d9488', fontWeight: '600' },
  streak: { marginTop: 8, fontSize: 13, color: '#6b7280' },
  progressBackground: { height: 8, backgroundColor: '#e5e7eb', borderRadius: 999, marginTop: 6, overflow: 'hidden' },
  progressFill: { height: '100%', backgroundColor: '#14b8a6' },
  actions: { marginTop: 8, gap: 12 },
  primaryButton: { backgroundColor: '#0d9488', height: 56, borderRadius: 16, justifyContent: 'center', alignItems: 'center' },
  primaryContent: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  primaryText: { color: '#fff', fontSize: 16, fontWeight: '600' },
  outlineButton: { height: 56, borderRadius: 16, borderWidth: 1, borderColor: '#e5e7eb', justifyContent: 'center', alignItems: 'center', backgroundColor: '#fff' },
  outlineText: { color: '#374151', fontSize: 16, fontWeight: '500' },
});
