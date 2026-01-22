import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, SafeAreaView } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Firebase Imports
import { auth, db } from '../../firebase'; 
import { onAuthStateChanged, User } from 'firebase/auth';
import { collection, query, orderBy, limit, getDocs } from 'firebase/firestore';

export default function UnifiedDashboard() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [completedExercises, setCompletedExercises] = useState<string[]>([]);
  const [lastSession, setLastSession] = useState<any>(null);
  
  const totalExercises = 5;

  useEffect(() => {
    const unsubscribeAuth = onAuthStateChanged(auth, (u) => {
      setUser(u);
      if (u) fetchLastSession();
    });

    const loadDailyProgress = async () => {
      const saved = await AsyncStorage.getItem('completedToday');
      if (saved) setCompletedExercises(JSON.parse(saved));
    };

    loadDailyProgress();
    return unsubscribeAuth;
  }, []);

  const fetchLastSession = async () => {
    try {
      const q = query(collection(db, "sessions"), orderBy("startedAt", "desc"), limit(1));
      const querySnapshot = await getDocs(q);
      if (!querySnapshot.empty) {
        setLastSession(querySnapshot.docs[0].data());
      }
    } catch (err) {
      console.error("Error fetching last session:", err);
    }
  };

  const progress = completedExercises.length / totalExercises;
  const radius = 60;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (progress * circumference);

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        
        {/* HEADER */}
        <View style={styles.header}>
          <Text style={styles.title}>
            Welcome back{user ? `, ${user.displayName || 'User'}` : ''} 👋
          </Text>
          <Text style={styles.subtitle}>Track your recovery data below</Text>
        </View>

        {/* --- CURRENT PROGRESS (MAIN VISUAL) --- */}
        <View style={styles.headerCard}>
          <View style={styles.progressWrapper}>
            <Svg width="140" height="140" viewBox="0 0 140 140">
              <Circle cx="70" cy="70" r={radius} stroke="#f1f5f9" strokeWidth="12" fill="transparent" />
              <Circle
                cx="70" cy="70" r={radius}
                stroke="#0d9488" strokeWidth="12" fill="transparent"
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
                strokeLinecap="round"
                transform="rotate(-90 70 70)"
              />
            </Svg>
            <View style={styles.percentageCenter}>
              <Text style={styles.percentageText}>{Math.round(progress * 100)}%</Text>
              <Text style={styles.percentageSub}>Daily Goal</Text>
            </View>
          </View>

          <View style={styles.statsText}>
            <Text style={styles.sectionTitle}>Daily Status</Text>
            <Text style={styles.taskSummary}>
              {completedExercises.length} / {totalExercises} Exercises Completed
            </Text>
            <TouchableOpacity 
              style={styles.startButton} 
              onPress={() => router.push('/AssessmentScreen')}
            >
              <Text style={styles.startButtonText}>Start New Exercise</Text>
              <Ionicons name="play" size={16} color="#fff" />
            </TouchableOpacity>
          </View>
        </View>

        {/* --- LAST SESSION CARD --- */}
        <Text style={styles.blockTitle}>Last Session Details</Text>
        <View style={styles.card}>
          {lastSession ? (
            <View>
              <View style={styles.rowBetween}>
                <View>
                  <Text style={styles.cardLabel}>Exercise Type</Text>
                  <Text style={styles.cardValue}>{lastSession.injuryType || 'N/A'}</Text>
                </View>
                <View style={styles.badge}>
                  <Text style={styles.badgeText}>Completed</Text>
                </View>
              </View>
              
              <View style={styles.divider} />
              
              <View style={styles.rowBetween}>
                <View style={styles.statMini}>
                  <Ionicons name="repeat" size={18} color="#0d9488" />
                  <Text style={styles.statMiniText}>{lastSession.reps || 0} Reps</Text>
                </View>
                <View style={styles.statMini}>
                  <Ionicons name="time-outline" size={18} color="#0d9488" />
                  <Text style={styles.statMiniText}>
                    {lastSession.startedAt ? new Date(lastSession.startedAt.seconds * 1000).toLocaleDateString() : 'Just now'}
                  </Text>
                </View>
              </View>
            </View>
          ) : (
            <Text style={styles.mutedText}>No recent sessions found. Start your first one!</Text>
          )}
        </View>

        {/* --- RECOVERY STATS OVERVIEW --- */}
        <Text style={styles.blockTitle}>Overall Progress</Text>
        <View style={styles.rowGap}>
          <View style={[styles.statBox, { backgroundColor: '#f0fdf4' }]}>
            <Ionicons name="flame" size={24} color="#16a34a" />
            <Text style={styles.statBoxValue}>5 Days</Text>
            <Text style={styles.statBoxLabel}>Streak</Text>
          </View>
          <View style={[styles.statBox, { backgroundColor: '#eff6ff' }]}>
            <Ionicons name="trending-up" size={24} color="#2563eb" />
            <Text style={styles.statBoxValue}>124</Text>
            <Text style={styles.statBoxLabel}>Total Reps</Text>
          </View>
        </View>

        <View style={{ height: 120 }} />
      </ScrollView>

      {/* BOTTOM NAV */}
      <View style={styles.navBar}>
        <TouchableOpacity style={styles.navItem}><Ionicons name="home" size={24} color="#0d9488" /><Text style={[styles.navText, {color: '#0d9488'}]}>Home</Text></TouchableOpacity>
        <TouchableOpacity style={styles.navItem} onPress={() => router.push('/RemindersScreen')}><Ionicons name="notifications-outline" size={24} color="#64748b" /><Text style={styles.navText}>Reminders</Text></TouchableOpacity>
        <TouchableOpacity style={styles.navItem} onPress={() => router.push('/ProgressScreen')}><Ionicons name="stats-chart-outline" size={24} color="#64748b" /><Text style={styles.navText}>History</Text></TouchableOpacity>
        <TouchableOpacity style={styles.navItem} onPress={() => router.push('/AssessmentScreen')}><Ionicons name="clipboard-outline" size={24} color="#64748b" /><Text style={styles.navText}>Assess</Text></TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8fafc' },
  scrollContent: { padding: 20 },
  header: { marginBottom: 24 },
  title: { fontSize: 24, fontWeight: '700', color: '#1e293b' },
  subtitle: { color: '#64748b', fontSize: 15, marginTop: 4 },
  headerCard: { backgroundColor: '#fff', padding: 20, borderRadius: 24, flexDirection: 'row', alignItems: 'center', shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 10, elevation: 2 },
  progressWrapper: { alignItems: 'center', justifyContent: 'center' },
  percentageCenter: { position: 'absolute', alignItems: 'center' },
  percentageText: { fontSize: 22, fontWeight: '800', color: '#0f172a' },
  percentageSub: { fontSize: 9, color: '#94a3b8', fontWeight: '700', textTransform: 'uppercase' },
  statsText: { marginLeft: 20, flex: 1 },
  sectionTitle: { fontSize: 18, fontWeight: '700', color: '#1e293b' },
  taskSummary: { fontSize: 13, color: '#64748b', marginTop: 4, marginBottom: 12 },
  startButton: { backgroundColor: '#0d9488', flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: 10, borderRadius: 12, gap: 8 },
  startButtonText: { color: '#fff', fontWeight: '700', fontSize: 13 },
  blockTitle: { fontSize: 17, fontWeight: '700', color: '#1e293b', marginTop: 25, marginBottom: 12 },
  card: { backgroundColor: '#fff', borderRadius: 20, padding: 18, shadowColor: '#000', shadowOpacity: 0.03, shadowRadius: 8, elevation: 1 },
  cardLabel: { fontSize: 12, color: '#94a3b8', fontWeight: '600', textTransform: 'uppercase' },
  cardValue: { fontSize: 18, fontWeight: '700', color: '#1e293b', marginTop: 2 },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  badge: { backgroundColor: '#dcfce7', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8 },
  badgeText: { color: '#15803d', fontSize: 11, fontWeight: '700' },
  divider: { height: 1, backgroundColor: '#f1f5f9', marginVertical: 15 },
  statMini: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  statMiniText: { color: '#475569', fontSize: 14, fontWeight: '600' },
  rowGap: { flexDirection: 'row', gap: 12 },
  statBox: { flex: 1, padding: 20, borderRadius: 20, alignItems: 'center' },
  statBoxValue: { fontSize: 20, fontWeight: '800', color: '#1e293b', marginTop: 8 },
  statBoxLabel: { fontSize: 12, color: '#64748b', fontWeight: '600' },
  mutedText: { color: '#94a3b8', textAlign: 'center', padding: 10 },
  navBar: { position: 'absolute', bottom: 0, left: 0, right: 0, height: 85, backgroundColor: '#fff', flexDirection: 'row', justifyContent: 'space-around', paddingTop: 12, borderTopWidth: 1, borderTopColor: '#f1f5f9' },
  navItem: { alignItems: 'center' },
  navText: { fontSize: 10, color: '#64748b', marginTop: 4, fontWeight: '600' }
});