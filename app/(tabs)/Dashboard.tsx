import { useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator, Alert, SafeAreaView, ScrollView,
  StyleSheet, Text, TouchableOpacity, View,
} from 'react-native';
import OriginalSvg, { Circle } from 'react-native-svg';
import { onAuthStateChanged, signOut } from 'firebase/auth';
import type { User } from 'firebase/auth';
import { getFirebaseAuth, db } from '../../lib/firebase';
import {
  collection, getDocs, limit, orderBy, query, where,
} from 'firebase/firestore';
import AsyncStorage from '@react-native-async-storage/async-storage';

const Svg = OriginalSvg as any;

export default function Dashboard() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [completedExercises, setCompletedExercises] = useState<string[]>([]);
  const [lastSession, setLastSession] = useState<any>(null);
  const [totalReps, setTotalReps] = useState(0);
  const [streak, setStreak] = useState(0);
  const [hasActivePlan, setHasActivePlan] = useState(false);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);

  const totalExercises = 5;

  useEffect(() => {
    const auth = getFirebaseAuth();
    const unsubscribe = onAuthStateChanged(auth, async (u) => {
      if (!u) {
        setUser(null);
        setLoading(false);
        return;
      }
      setUser(u);
      await fetchDashboardData(u.uid);
    });

    loadLocalProgress();
    return unsubscribe;
  }, []);

  const loadLocalProgress = async () => {
    try {
      const saved = await AsyncStorage.getItem('completedToday');
      if (saved) setCompletedExercises(JSON.parse(saved));
    } catch (e) {
      console.error(e);
    }
  };

  const fetchDashboardData = async (userId: string) => {
    try {
      const sessionQuery = query(
        collection(db, 'sessions'),
        where('userId', '==', userId),
        orderBy('createdAt', 'desc')
      );
      const snapshot = await getDocs(sessionQuery);
      const sessions = snapshot.docs.map((d) => d.data());

      if (sessions.length > 0) {
        setLastSession(sessions[0]);
        const total = sessions.reduce((acc, curr) => acc + (curr.reps || 0), 0);
        setTotalReps(total);
        const uniqueDates = new Set(
          sessions.map((s) =>
            s.createdAt?.seconds
              ? new Date(s.createdAt.seconds * 1000).toDateString()
              : null
          )
        );
        setStreak(uniqueDates.size);
      }

      const planQuery = query(
        collection(db, 'userPlans'),
        where('userId', '==', userId),
        where('isActive', '==', true),
        limit(1)
      );
      const planSnap = await getDocs(planQuery);
      setHasActivePlan(!planSnap.empty);
    } catch (err) {
      console.error(err);
      Alert.alert('Error', 'Failed to load dashboard data.');
    } finally {
      setLoading(false);
    }
  };

  const handleContinue = async () => {
    setActionLoading(true);
    try {
      const auth = getFirebaseAuth();
      const userId = auth.currentUser?.uid;
      if (!userId) return;

      const q = query(
        collection(db, 'userPlans'),
        where('userId', '==', userId),
        where('isActive', '==', true),
        orderBy('createdAt', 'desc'),
        limit(1)
      );
      const snap = await getDocs(q);

      if (snap.empty) {
        Alert.alert('No Plan', 'Create a plan first.');
        router.push('/(tabs)/AssessmentScreen');
        return;
      }

      const plan = snap.docs[0].data();
      router.push({
        pathname: '/PreparationScreen',
        params: { exerciseId: plan.exerciseId, isResuming: 'true' },
      });
    } catch (err) {
      Alert.alert('Error', 'Unable to continue.');
    } finally {
      setActionLoading(false);
    }
  };

  const handleSignOut = async () => {
    try {
      const auth = getFirebaseAuth();
      await signOut(auth);
      router.replace('/(tabs)');
    } catch (err) {
      Alert.alert('Error', 'Sign out failed.');
    }
  };

  const progress = totalExercises > 0 ? completedExercises.length / totalExercises : 0;
  const radius = 60;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - progress * circumference;

  if (loading) {
    return (
      <View style={styles.loader}>
        <ActivityIndicator size="large" color="#0d9488" />
        <Text>Loading...</Text>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.topRow}>
          <View>
            <Text style={styles.title}>Welcome back {user?.displayName || 'User'} 👋</Text>
            <Text style={styles.subtitle}>Your recovery dashboard</Text>
          </View>
          <TouchableOpacity onPress={handleSignOut}>
            <Text style={styles.signOutText}>Sign out</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.card}>
          <View style={styles.circleWrap}>
            <Svg width="140" height="140">
              <Circle cx="70" cy="70" r={radius} stroke="#e2e8f0" strokeWidth="10" fill="none" />
              <Circle
                cx="70" cy="70" r={radius}
                stroke="#0d9488" strokeWidth="10" fill="none"
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
                strokeLinecap="round"
                transform="rotate(-90 70 70)"
              />
            </Svg>
            <Text style={styles.percent}>{Math.round(progress * 100)}%</Text>
          </View>

          <Text style={styles.small}>{completedExercises.length} / {totalExercises} completed</Text>

          {hasActivePlan && (
            <TouchableOpacity style={styles.primaryBtn} onPress={handleContinue}>
              {actionLoading
                ? <ActivityIndicator color="#fff" />
                : <Text style={styles.btnText}>Continue</Text>
              }
            </TouchableOpacity>
          )}

          <TouchableOpacity
            style={styles.secondaryBtn}
            onPress={() => router.push('/(tabs)/AssessmentScreen')}
          >
            <Text style={styles.secondaryText}>New Plan</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.card}>
          <Text style={styles.section}>Last Session</Text>
          <Text>{lastSession?.exerciseTitle || 'None'}</Text>
          <Text>{lastSession?.reps || 0} reps</Text>
        </View>

        <View style={styles.row}>
          <View style={styles.stat}>
            <Text style={styles.statNum}>{streak}</Text>
            <Text>Streak</Text>
          </View>
          <View style={styles.stat}>
            <Text style={styles.statNum}>{totalReps}</Text>
            <Text>Total Reps</Text>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8fafc' },
  content: { padding: 20 },
  topRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 20 },
  title: { fontSize: 22, fontWeight: '700' },
  subtitle: { color: '#64748b' },
  signOutText: { color: '#ef4444', fontSize: 13, fontWeight: '600', marginTop: 4 },
  card: { backgroundColor: '#fff', padding: 20, borderRadius: 20, marginBottom: 16, alignItems: 'center' },
  circleWrap: { width: 140, height: 140, alignItems: 'center', justifyContent: 'center', marginBottom: 10 },
  percent: { position: 'absolute', fontSize: 22, fontWeight: '800' },
  small: { fontSize: 12, color: '#64748b', marginBottom: 20 },
  primaryBtn: { backgroundColor: '#0d9488', padding: 12, borderRadius: 12, width: '100%', alignItems: 'center', marginBottom: 10 },
  secondaryBtn: { borderWidth: 1, borderColor: '#0d9488', padding: 12, borderRadius: 12, width: '100%', alignItems: 'center' },
  btnText: { color: '#fff', fontWeight: '600' },
  secondaryText: { color: '#0d9488', fontWeight: '600' },
  section: { fontWeight: '700', marginBottom: 10 },
  row: { flexDirection: 'row', gap: 10 },
  stat: { flex: 1, backgroundColor: '#fff', padding: 20, borderRadius: 20, alignItems: 'center' },
  statNum: { fontSize: 20, fontWeight: '800' },
  loader: { flex: 1, justifyContent: 'center', alignItems: 'center' },
});