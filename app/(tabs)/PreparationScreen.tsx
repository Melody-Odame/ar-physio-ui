import { useRouter, useLocalSearchParams } from 'expo-router';
import React from 'react';
import { SafeAreaView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { getExercise } from '../../lib/exerciseRules';
import { Ionicons } from '@expo/vector-icons';

export default function PreparationScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();

  // Extract 'injury' from the params
  const { injury, sessionId } = params;
  
  // Use our helper to find the exercise data
  const exercise = getExercise(injury as string);

  // If the data didn't make it across the "bridge", show an error
  if (!exercise) {
    return (
      <View style={styles.centered}>
        <Ionicons name="alert-circle" size={50} color="#ef4444" />
        <Text style={styles.errorText}>No exercise found for: {String(injury)}</Text>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Text style={{color: '#0d9488', fontWeight: 'bold'}}>Go Back & Try Again</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.preTitle}>READY TO START?</Text>
        <Text style={styles.title}>{exercise.title}</Text>
        <Text style={styles.desc}>{exercise.description}</Text>
        
        <View style={styles.stats}>
            <Text style={styles.statText}>Goal: {exercise.reps} reps</Text>
            <Text style={styles.statText}>Time: {exercise.duration} mins</Text>
        </View>

        <TouchableOpacity 
            style={styles.startBtn}
            onPress={() => router.push({ pathname: '/ExerciseScreen', params: { sessionId, exerciseId: exercise.id }})}
        >
          <Text style={styles.startBtnText}>Start AR Camera</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0f172a' },
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#0f172a' },
  content: { padding: 40, flex: 1, justifyContent: 'center' },
  preTitle: { color: '#0d9488', fontWeight: 'bold', fontSize: 14, marginBottom: 10 },
  title: { color: '#fff', fontSize: 32, fontWeight: 'bold', marginBottom: 20 },
  desc: { color: '#94a3b8', fontSize: 16, lineHeight: 24, marginBottom: 30 },
  stats: { marginBottom: 40 },
  statText: { color: '#fff', fontSize: 18, fontWeight: '600', marginBottom: 5 },
  startBtn: { backgroundColor: '#0d9488', padding: 20, borderRadius: 15, alignItems: 'center' },
  startBtnText: { color: '#fff', fontSize: 18, fontWeight: 'bold' },
  errorText: { color: '#fff', marginTop: 20, fontSize: 18 },
  backBtn: { marginTop: 20 }
});