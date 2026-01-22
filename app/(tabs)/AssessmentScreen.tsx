import { View, Text, TextInput, Pressable, StyleSheet, ScrollView, Alert, Keyboard } from 'react-native';
import { useState } from 'react';
import { useRouter } from 'expo-router';
import { getExercise } from '../../lib/exerciseRules';
import { db, auth } from '../../lib/firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';

export default function AssessmentScreen() {
  const router = useRouter();
  const [injury, setInjury] = useState('');
  const [age, setAge] = useState('');
  const [painLevel, setPainLevel] = useState(1);
  const [errorMessage, setErrorMessage] = useState(''); // NEW: Error state

  const handleStartSession = async () => {
    console.log("Step 1: Button Clicked");
    Keyboard.dismiss();
    setErrorMessage(''); // Clear previous error

    // 1. Basic Validation
    if (!injury.trim() || !age.trim()) {
      Alert.alert("Error", "Please fill in all fields.");
      return;
    }

    const cleanInjury = injury.toLowerCase().trim();
    const exercise = getExercise(cleanInjury);
    console.log("Step 3: Exercise Lookup for:", cleanInjury, "Result:", exercise?.title);

    if (!exercise) {
      // NEW: Show inline error message
      setErrorMessage(`"${injury}" is not in our list. Try: knee, back, shoulder, hip, or neck.`);
      return;
    }

    // Navigation Helper
    const navigateNow = (id: string) => {
      console.log("Step 7: Navigating with ID:", id);
      router.push({
        pathname: "/PreparationScreen",
        params: { 
          sessionId: id, 
          injury: cleanInjury 
        }
      });
    };

    try {
      console.log("Step 5: Attempting Firebase Save with 3s timeout...");
      
      const timeout = new Promise((_, reject) => 
        setTimeout(() => reject(new Error("timeout")), 3000)
      );

      const firebaseTask = addDoc(collection(db, 'sessions'), {
        userId: auth?.currentUser?.uid || "guest_user",
        injury: cleanInjury,
        exerciseId: exercise.id,
        painLevel: painLevel,
        status: 'preparation',
        timestamp: serverTimestamp(),
      });

      const docRef = await Promise.race([firebaseTask, timeout]) as any;

      console.log("Step 6: Firebase Success!");
      navigateNow(docRef.id);

    } catch (error: any) {
      console.warn("Firebase failed or timed out. Moving to Guest Mode...");
      navigateNow(`temp_${Date.now()}`);
    }
  };

  return (
    <View style={styles.container}>
      <ScrollView keyboardShouldPersistTaps="always" contentContainerStyle={styles.content}>
        <Text style={styles.title}>Assessment</Text>
        
        <TextInput 
          placeholder="Injury (e.g. knee)" 
          value={injury} 
          onChangeText={(text) => {
            setInjury(text);
            if (errorMessage) setErrorMessage(''); // Clear error while typing
          }} 
          style={styles.input}
        />
        
        <TextInput 
          placeholder="Age" 
          keyboardType="numeric" 
          value={age} 
          onChangeText={setAge} 
          style={styles.input}
        />

        <Text style={styles.label}>Pain Level (1-5)</Text>
        <View style={styles.painRow}>
          {[1, 2, 3, 4, 5].map(n => (
            <Pressable 
              key={n} 
              onPress={() => setPainLevel(n)} 
              style={[styles.painBtn, painLevel === n && styles.activeBtn]}
            >
              <Text style={{color: painLevel === n ? '#fff' : '#000', fontWeight: 'bold'}}>{n}</Text>
            </Pressable>
          ))}
        </View>

        {/* NEW: Inline Error Message Display */}
        {errorMessage ? (
          <Text style={styles.errorText}>{errorMessage}</Text>
        ) : null}
        
        <Pressable onPress={handleStartSession} style={styles.btn}>
          <Text style={styles.btnText}>Continue</Text>
        </Pressable>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8fafc', paddingTop: 60 },
  content: { padding: 25 },
  title: { fontSize: 24, fontWeight: 'bold', marginBottom: 20, color: '#0f172a' },
  label: { fontSize: 14, fontWeight: '600', color: '#64748b', marginBottom: 10 },
  input: { backgroundColor: '#fff', padding: 15, borderRadius: 12, marginBottom: 15, borderWidth: 1, borderColor: '#e2e8f0' },
  painRow: { flexDirection: 'row', gap: 10, marginBottom: 25 },
  painBtn: { flex: 1, padding: 15, backgroundColor: '#e2e8f0', borderRadius: 10, alignItems: 'center' },
  activeBtn: { backgroundColor: '#0d9488' },
  btn: { backgroundColor: '#0d9488', padding: 20, borderRadius: 15, alignItems: 'center', marginTop: 10 },
  btnText: { color: '#fff', fontWeight: 'bold', fontSize: 16 },
  // NEW: Error Text Style
  errorText: { color: '#ef4444', fontSize: 14, marginBottom: 15, textAlign: 'center', fontWeight: '500' }
});