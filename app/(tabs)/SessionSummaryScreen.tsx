import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, SafeAreaView } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { NativeModules } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Force type assertion fallback if your node_modules type cache is corrupted:
const storage = AsyncStorage as any;

export default function SessionSummaryScreen() {
  const params = useLocalSearchParams();
  const router = useRouter();

  // Extract data from AI session
  const reps = params.reps || "0";
  const injury = params.injury || "General";
  
  const getQuality = (count: number) => {
    if (count >= 10) return { label: "Excellent", color: "#059669" };
    if (count >= 5) return { label: "Good Progress", color: "#0d9488" };
    return { label: "Keep Practicing", color: "#fbbf24" };
  };

  const status = getQuality(Number(reps));

  // SAVE PROGRESS LOGIC
  const handleReturnHome = async () => {
    try {
      // 1. Get current completed list
      const saved = await storage.getItem('completedToday');
      let list = saved ? JSON.parse(saved) : [];
      
      // 2. Add current injury if not already completed
      const injuryName = Array.isArray(injury) ? injury[0] : injury;
      if (!list.includes(injuryName)) {
        list.push(injuryName);
        await storage.setItem('completedToday', JSON.stringify(list));
      }
      
      // 3. Navigate back to Dashboard
      router.replace('/(tabs)/Dashboard');
    } catch (error) {
      console.error("Error saving progress:", error);
      router.replace('/');
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        
        <View style={[styles.iconCircle, { borderColor: status.color }]}>
          <Ionicons name="trophy" size={80} color={status.color} />
        </View>

        <Text style={styles.title}>Session Complete!</Text>
        <Text style={styles.subtitle}>{injury} Rehabilitation</Text>

        <View style={styles.statsContainer}>
          <View style={styles.statBox}>
            <Text style={styles.statValue}>{reps}</Text>
            <Text style={styles.statLabel}>Total Reps</Text>
          </View>

          <View style={styles.statBox}>
            <Text style={[styles.statValue, { color: status.color, fontSize: 18 }]}>
                {status.label}
            </Text>
            <Text style={styles.statLabel}>Session Quality</Text>
          </View>
        </View>

        <View style={styles.infoCard}>
          <Ionicons name="heart" size={24} color="#0d9488" />
          <Text style={styles.infoText}>
            Your {injury} mobility is improving. Consistent daily tracking is key to full recovery.
          </Text>
        </View>

        <TouchableOpacity 
          style={styles.homeBtn}
          onPress={handleReturnHome}
        >
          <Text style={styles.homeBtnText}>SAVE & RETURN HOME</Text>
        </TouchableOpacity>

      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f9fafb' },
  content: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 25 },
  iconCircle: { 
    width: 140, 
    height: 140, 
    borderRadius: 70, 
    borderWidth: 4, 
    alignItems: 'center', 
    justifyContent: 'center',
    marginBottom: 20,
    backgroundColor: '#fff',
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 4
  },
  title: { fontSize: 26, fontWeight: '900', color: '#111827' },
  subtitle: { fontSize: 16, color: '#6b7280', marginBottom: 30 },
  statsContainer: { flexDirection: 'row', gap: 12, marginBottom: 25 },
  statBox: { 
    flex: 1, 
    backgroundColor: '#fff', 
    padding: 20, 
    borderRadius: 25, 
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#e5e7eb'
  },
  statValue: { fontSize: 22, fontWeight: 'bold', color: '#111827', textAlign: 'center' },
  statLabel: { fontSize: 11, color: '#9ca3af', marginTop: 4, fontWeight: '700', textTransform: 'uppercase' },
  infoCard: { 
    flexDirection: 'row', 
    backgroundColor: '#f0fdfa', 
    padding: 15, 
    borderRadius: 20, 
    alignItems: 'center',
    marginBottom: 30
  },
  infoText: { flex: 1, color: '#134e4a', fontSize: 13, marginLeft: 10, lineHeight: 18 },
  homeBtn: { 
    backgroundColor: '#0d9488', 
    width: '100%', 
    padding: 22, 
    borderRadius: 20, 
    alignItems: 'center',
    shadowColor: '#0d9488',
    shadowOpacity: 0.3,
    shadowRadius: 10,
    elevation: 5
  },
  homeBtnText: { color: 'white', fontWeight: 'bold', fontSize: 16 }
});