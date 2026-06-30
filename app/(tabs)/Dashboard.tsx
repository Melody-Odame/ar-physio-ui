import { useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator, Alert, SafeAreaView, ScrollView,
  StyleSheet, Text, TouchableOpacity, View,
} from 'react-native';
import OriginalSvg, { Circle } from 'react-native-svg';
import auth from '@react-native-firebase/auth';
import firestore from '@react-native-firebase/firestore';
import type { FirebaseAuthTypes } from '@react-native-firebase/auth';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Ionicons } from "@expo/vector-icons";

const Svg = OriginalSvg as any;

export default function Dashboard() {
  const router = useRouter();
  const [user, setUser] = useState<FirebaseAuthTypes.User | null>(null);
  const [completedExercises, setCompletedExercises] = useState<string[]>([]);
  const [lastSession, setLastSession] = useState<any>(null);
  const [totalReps, setTotalReps] = useState(0);
  const [streak, setStreak] = useState(0);
  const [hasActivePlan, setHasActivePlan] = useState(false);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);

  // 1. This serves as the target daily goal count
  const totalExercises = 5;

  useEffect(() => {
    const unsubscribe = auth().onAuthStateChanged(async (u) => {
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
      const snapshot = await firestore()
        .collection('sessions')
        .where('userId', '==', userId)
        .orderBy('createdAt', 'desc')
        .get();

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

        // 2. DYNAMIC LOOKUP: Filter sessions matching today's calendar date string
        const todayString = new Date().toDateString();
        const exercisesDoneToday = sessions.filter((s) => {
          if (!s.createdAt?.seconds) return false;
          return new Date(s.createdAt.seconds * 1000).toDateString() === todayString;
        });

        // Map them to an array of exercise identifiers dynamically
        const dynamicCompletedIds = exercisesDoneToday.map((s) => s.exerciseId || s.exerciseTitle || '');
        if (dynamicCompletedIds.length > 0) {
          setCompletedExercises(dynamicCompletedIds);
        }
      }

      const planSnap = await firestore()
        .collection('userPlans')
        .where('userId', '==', userId)
        .where('isActive', '==', true)
        .limit(1)
        .get();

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
      const userId = auth().currentUser?.uid;
      if (!userId) return;

      // Updated to match the strict React Native Firebase format safely
      const snap = await firestore()
        .collection('userPlans')
        .where('userId', '==', userId)
        .where('isActive', '==', true)
        .orderBy('createdAt', 'desc')
        .limit(1)
        .get();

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
    } catch (err: any) {
      console.error("Navigation error inside handleContinue:", err);
      Alert.alert('Error', err?.message || 'Unable to continue.');
    } finally {
      setActionLoading(false);
    }
  };

  const handleSignOut = async () => {
    try {
      await auth().signOut();
      router.replace('/(tabs)/SignUpScreen');
    } catch (err) {
      Alert.alert('Error', 'Sign out failed.');
    }
  };

  const progress = totalExercises > 0 ? completedExercises.length / totalExercises : 0;
  const radius = 50;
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
        
        {/* Header Row */}
        <View style={styles.header}>
          <Text style={styles.welcomeText}>Hello, {user?.displayName || 'User'} 👋</Text>
          <Text style={styles.subtitleText}>Your recovery dashboard</Text>
        </View>

        {/* Today's Goal Linear Progress Bar */}
        <View style={styles.goalBarContainer}>
          <View style={styles.goalHeaderRow}>
            <Text style={styles.goalLabel}>Today's Goal</Text>
            <Text style={styles.goalPercent}>{Math.round(progress * 100)}%</Text>
          </View>
          <View style={styles.progressBarOuter}>
            <View style={[styles.progressBarInner, { width: `${progress * 100}%` }]} />
          </View>
        </View>

        {/* Continue Exercise Quick Action */}
        {hasActivePlan && (
          <View style={styles.actionCard}>
            <View style={styles.actionInfo}>
              <Text style={styles.actionTitle}>Continue Exercise</Text>
              <Text style={styles.actionSubtitle}>Pick up right where you left off</Text>
            </View>
            <TouchableOpacity style={styles.continueBtn} onPress={handleContinue}>
              {actionLoading ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Ionicons name="play" size={18} color="#fff" />
              )}
            </TouchableOpacity>
          </View>
        )}

        {/* Today's Progress Ring Card */}
        <View style={styles.sectionCard}>
          <Text style={styles.sectionHeader}>Today's Progress</Text>
          <View style={styles.progressRow}>
            <View style={styles.circleWrap}>
              <Svg width="120" height="120">
                <Circle cx="60" cy="60" r={radius} stroke="#f1f5f9" strokeWidth="10" fill="none" />
                <Circle
                  cx="60" cy="60" r={radius}
                  stroke="#0d9488" strokeWidth="10" fill="none"
                  strokeDasharray={circumference}
                  strokeDashoffset={strokeDashoffset}
                  strokeLinecap="round"
                  transform="rotate(-90 60 60)"
                />
              </Svg>
              <Text style={styles.percentRingText}>{Math.round(progress * 100)}%</Text>
            </View>
            <View style={styles.progressStats}>
              <Text style={styles.statCount}>{completedExercises.length} / {totalExercises}</Text>
              <Text style={styles.statLabel}>Exercises Completed</Text>
            </View>
          </View>
        </View>

        {/* Quick Stats Section Grid */}
        <Text style={styles.blockTitle}>Quick Stats</Text>
        <View style={styles.metricsGrid}>
          <View style={styles.statBox}>
            <Ionicons name="flame" size={24} color="#f97316" />
            <Text style={styles.boxNumber}>{streak} Days</Text>
            <Text style={styles.boxLabel}>Streak</Text>
          </View>
          <View style={styles.statBox}>
            <Ionicons name="trophy" size={24} color="#eab308" />
            <Text style={styles.boxNumber}>{totalReps}</Text>
            <Text style={styles.boxLabel}>Total Reps</Text>
          </View>
        </View>

        {/* Historical Session Block */}
        <View style={styles.sessionCard}>
          <View style={styles.sessionHeaderRow}>
            <Ionicons name="time-outline" size={20} color="#64748b" />
            <Text style={styles.sessionCardTitle}>Last Session</Text>
          </View>
          <View style={styles.sessionDetails}>
            <Text style={styles.exerciseName}>{lastSession?.exerciseTitle || 'None'}</Text>
            <Text style={styles.exerciseReps}>{lastSession?.reps || 0} reps completed</Text>
          </View>
        </View>

      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8fafc' },
  content: { padding: 20 },
  header: { marginBottom: 20, paddingTop: 10 },
  welcomeText: { fontSize: 24, fontWeight: '700', color: '#0f172a' },
  subtitleText: { fontSize: 14, color: '#64748b', marginTop: 2 },
  goalBarContainer: { backgroundColor: '#fff', padding: 16, borderRadius: 20, marginBottom: 16, borderWidth: 1, borderColor: '#f1f5f9' },
  goalHeaderRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  goalLabel: { fontSize: 14, fontWeight: '600', color: '#334155' },
  goalPercent: { fontSize: 14, fontWeight: '700', color: '#0d9488' },
  progressBarOuter: { height: 10, backgroundColor: '#f1f5f9', borderRadius: 5, overflow: 'hidden' },
  progressBarInner: { height: '100%', backgroundColor: '#0d9488', borderRadius: 5 },
  actionCard: { backgroundColor: '#0f172a', padding: 18, borderRadius: 20, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 },
  actionInfo: { flex: 1, paddingRight: 10 },
  actionTitle: { color: '#fff', fontSize: 16, fontWeight: '600' },
  actionSubtitle: { color: '#94a3b8', fontSize: 13, marginTop: 3 },
  continueBtn: { backgroundColor: '#0d9488', width: 42, height: 42, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  sectionCard: { backgroundColor: '#fff', padding: 20, borderRadius: 20, marginBottom: 20, borderWidth: 1, borderColor: '#f1f5f9' },
  sectionHeader: { fontSize: 14, fontWeight: '600', color: '#64748b', marginBottom: 16 },
  progressRow: { flexDirection: 'row', alignItems: 'center', gap: 20 },
  circleWrap: { width: 120, height: 120, alignItems: 'center', justifyContent: 'center' },
  percentRingText: { position: 'absolute', fontSize: 18, fontWeight: '700', color: '#0f172a' },
  progressStats: { flex: 1 },
  statCount: { fontSize: 24, fontWeight: '700', color: '#0f172a' },
  statLabel: { fontSize: 13, color: '#64748b', marginTop: 2 },
  blockTitle: { fontSize: 15, fontWeight: '600', color: '#64748b', marginBottom: 12, marginLeft: 4 },
  metricsGrid: { flexDirection: 'row', gap: 12, marginBottom: 16 },
  statBox: { flex: 1, backgroundColor: '#fff', padding: 16, borderRadius: 20, alignItems: 'center', borderWidth: 1, borderColor: '#f1f5f9' },
  boxNumber: { fontSize: 18, fontWeight: '700', color: '#0f172a', marginTop: 6 },
  boxLabel: { fontSize: 12, color: '#64748b', marginTop: 2 },
  sessionCard: { backgroundColor: '#fff', padding: 16, borderRadius: 20, borderWidth: 1, borderColor: '#f1f5f9' },
  sessionHeaderRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 10 },
  sessionCardTitle: { fontSize: 13, fontWeight: '500', color: '#64748b' },
  sessionDetails: { paddingLeft: 28 },
  exerciseName: { fontSize: 16, fontWeight: '600', color: '#1e293b' },
  exerciseReps: { fontSize: 13, color: '#64748b', marginTop: 2 },
  loader: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#f8fafc' },
});