import React, { useState } from 'react';
import {
  View, Text, TextInput, Pressable, StyleSheet,
  ScrollView, Alert, Keyboard, ActivityIndicator,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { AssessmentMapper } from '../../src/logic/Mapping';
import auth from '@react-native-firebase/auth';
import firestore from '@react-native-firebase/firestore';

const INJURY_CATEGORIES = [
  { id: 'knee', label: 'Knee', icon: 'accessibility-outline' },
  { id: 'shoulder', label: 'Shoulder', icon: 'body-outline' },
  { id: 'back', label: 'Lower Back', icon: 'man-outline' },
  { id: 'hip', label: 'Hip', icon: 'walk-outline' },
];

export default function AssessmentScreen() {
  const router = useRouter();
  const [selectedInjury, setSelectedInjury] = useState('');
  const [age, setAge] = useState('');
  const [painLevel, setPainLevel] = useState(3);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleStartSession = async () => {
    Keyboard.dismiss();
    const parsedAge = parseInt(age);

    if (!selectedInjury) {
      Alert.alert('Missing Info', 'Select an injury area.');
      return;
    }
    if (!age || isNaN(parsedAge) || parsedAge < 10 || parsedAge > 100) {
      Alert.alert('Invalid Age', 'Enter a valid age (10–100).');
      return;
    }

    const plan = AssessmentMapper.getWorkoutPlan(selectedInjury, painLevel, parsedAge);
    if (!plan?.exerciseId) {
      Alert.alert('Error', 'No suitable exercise found.');
      return;
    }

    setIsSubmitting(true);

    try {
      const userId = auth().currentUser?.uid;
      if (!userId) throw new Error('User not logged in');

      // Deactivate old plans
      const oldPlans = await firestore()
        .collection('userPlans')
        .where('userId', '==', userId)
        .where('isActive', '==', true)
        .get();

      const batch = firestore().batch();
      oldPlans.forEach((d) => {
        batch.update(d.ref, { isActive: false });
      });
      await batch.commit();

      const cleanTitle = plan.exerciseId.replace(/_/g, ' ');

      await firestore().collection('userPlans').add({
        userId,
        exerciseId: plan.exerciseId,
        exerciseTitle: cleanTitle,
        targetAngle: plan.targetAngle,
        repGoal: plan.repGoal,
        instructions: plan.instructions,
        painLevel,
        isActive: true,
        createdAt: firestore.FieldValue.serverTimestamp(),
      });

      const sessionRef = await firestore().collection('sessions').add({
        userId,
        injury: selectedInjury,
        exerciseId: plan.exerciseId,
        exerciseTitle: cleanTitle,
        painLevel,
        age: parsedAge,
        targetAngle: plan.targetAngle,
        status: 'preparation',
        createdAt: firestore.FieldValue.serverTimestamp(),
      });

      router.push({
        pathname: '/PreparationScreen',
        params: {
          sessionId: sessionRef.id,
          exerciseId: plan.exerciseId,
          targetAngle: String(plan.targetAngle),
          repGoal: String(plan.repGoal),
          tolerance: String(plan.tolerance),
          injury: selectedInjury,
          isResuming: 'false',
        },
        
      });
    } catch (error) {
      console.error(error);
      Alert.alert('Error', 'Something went wrong. Try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.header}>Quick Assessment</Text>

      <Text style={styles.label}>Where is the pain?</Text>
      <View style={styles.grid}>
        {INJURY_CATEGORIES.map((cat) => (
          <Pressable
            key={cat.id}
            onPress={() => setSelectedInjury(cat.id)}
            style={[styles.card, selectedInjury === cat.id && styles.activeCard]}
          >
            <Ionicons
              name={cat.icon as any}
              size={26}
              color={selectedInjury === cat.id ? '#fff' : '#0d9488'}
            />
            <Text style={[styles.cardText, selectedInjury === cat.id && { color: '#fff' }]}>
              {cat.label}
            </Text>
          </Pressable>
        ))}
      </View>

      <Text style={styles.label}>Age</Text>
      <TextInput
        value={age}
        onChangeText={setAge}
        keyboardType="numeric"
        placeholder="e.g. 24"
        style={styles.input}
      />

      <Text style={styles.label}>Pain Level (1–5)</Text>
      <View style={styles.row}>
        {[1, 2, 3, 4, 5].map((n) => (
          <Pressable
            key={n}
            onPress={() => setPainLevel(n)}
            style={[styles.circle, painLevel === n && styles.activeCircle]}
          >
            <Text style={{ color: painLevel === n ? '#fff' : '#000' }}>{n}</Text>
          </Pressable>
        ))}
      </View>

      <Pressable style={styles.button} onPress={handleStartSession} disabled={isSubmitting}>
        {isSubmitting
          ? <ActivityIndicator color="#fff" />
          : <Text style={styles.buttonText}>Generate Plan</Text>
        }
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8fafc' },
  content: { padding: 20 },
  header: { fontSize: 24, fontWeight: 'bold', marginBottom: 20 },
  label: { marginTop: 20, fontWeight: '600' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  card: { width: '47%', padding: 20, backgroundColor: '#fff', borderRadius: 15, alignItems: 'center' },
  activeCard: { backgroundColor: '#0d9488' },
  cardText: { marginTop: 8 },
  input: { backgroundColor: '#fff', padding: 15, borderRadius: 10, marginTop: 10 },
  row: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 10 },
  circle: { width: 45, height: 45, borderRadius: 25, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center' },
  activeCircle: { backgroundColor: '#0d9488' },
  button: { backgroundColor: '#0d9488', padding: 18, borderRadius: 15, marginTop: 30, alignItems: 'center' },
  buttonText: { color: '#fff', fontWeight: 'bold' },
});