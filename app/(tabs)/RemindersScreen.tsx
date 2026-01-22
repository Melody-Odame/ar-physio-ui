import { Ionicons } from '@expo/vector-icons';
import DateTimePicker from '@react-native-community/datetimepicker';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
  Pressable,
  StyleSheet,
  Switch,
  Text,
  View,
  ScrollView,
  Alert,
  Platform,
  ActivityIndicator,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

type Frequency = 'daily' | 'every2days' | 'weekly';

export default function RemindersScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const [frequency, setFrequency] = useState<Frequency>('daily');
  const [time, setTime] = useState<Date>(new Date());
  const [showPicker, setShowPicker] = useState(false);
  const [isSaving, setIsSaving] = useState(false); // Feedback state

  const [pushEnabled, setPushEnabled] = useState(true);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [vibrationEnabled, setVibrationEnabled] = useState(false);

  const handleSaveReminder = async () => {
    setIsSaving(true);
    
    // Simulate a save delay for feedback
    setTimeout(() => {
      const formattedTime = time.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      
      console.log('Reminder Saved:', { frequency, formattedTime });

      setIsSaving(false);

      Alert.alert(
        "Success! ✅", 
        `Your reminder is set for ${formattedTime} (${frequency}).`,
        [{ text: "Back to Home", onPress: () => router.replace('/') }]
      );
    }, 1000);
  };

  const onTimeChange = (event: any, selectedTime?: Date) => {
    // Android requires the picker to be closed manually after selection
    if (Platform.OS === 'android') {
      setShowPicker(false);
    }
    
    if (selectedTime) {
      setTime(selectedTime);
    }
  };

  const frequencies: { id: Frequency; label: string }[] = [
    { id: 'daily', label: 'Daily' },
    { id: 'every2days', label: '2 Days' },
    { id: 'weekly', label: 'Weekly' },
  ];

  return (
    <ScrollView 
      style={styles.container} 
      contentContainerStyle={{ paddingBottom: 60, paddingTop: insets.top + 20 }}
    >
      <View style={styles.header}>
        <Text style={styles.title}>Reminders</Text>
        <Text style={styles.subtitle}>Consistency is the key to recovery</Text>
      </View>

      <View style={styles.illustrationCard}>
        <View style={styles.iconCircle}>
          <Ionicons name="notifications" size={40} color="#0d9488" />
        </View>
        <Text style={styles.illustrationText}>
          Patients who set reminders are 40% more likely to reach their goals.
        </Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.sectionLabel}>How often?</Text>
        <View style={styles.freqRow}>
          {frequencies.map((freq) => (
            <Pressable
              key={freq.id}
              onPress={() => setFrequency(freq.id)}
              style={[
                styles.freqButton,
                frequency === freq.id && styles.freqButtonActive,
              ]}
            >
              <Text style={[
                styles.freqText,
                frequency === freq.id && styles.freqTextActive
              ]}>
                {freq.label}
              </Text>
            </Pressable>
          ))}
        </View>

        <View style={styles.divider} />

        <Text style={styles.sectionLabel}>What time?</Text>
        <Pressable
          style={styles.timePickerButton}
          onPress={() => setShowPicker(true)}
        >
          <Ionicons name="time-outline" size={24} color="#0d9488" style={{ marginRight: 10 }} />
          <Text style={styles.timeValueText}>
            {time.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          </Text>
        </Pressable>

        {showPicker && (
          <DateTimePicker
            value={time}
            mode="time"
            is24Hour={false}
            display={Platform.OS === 'ios' ? 'spinner' : 'default'} // "default" works better for Android touch input
            onChange={onTimeChange}
          />
        )}
      </View>

      <View style={styles.card}>
        <Text style={styles.sectionLabel}>Preferences</Text>
        <SettingRow icon="phone-portrait-outline" label="Push Notifications" value={pushEnabled} onChange={setPushEnabled} />
        <SettingRow icon="volume-high-outline" label="Sound Effects" value={soundEnabled} onChange={setSoundEnabled} />
        <SettingRow icon="pulse-outline" label="Vibration" value={vibrationEnabled} onChange={setVibrationEnabled} />
      </View>

      <View style={styles.actionArea}>
        <Pressable 
          style={[styles.mainButton, isSaving && { opacity: 0.7 }]} 
          onPress={handleSaveReminder}
          disabled={isSaving}
        >
          {isSaving ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.mainButtonText}>Save Reminder</Text>
          )}
        </Pressable>
        
        <Pressable style={styles.ghostButton} onPress={() => router.back()}>
          <Text style={styles.ghostButtonText}>Cancel</Text>
        </Pressable>
      </View>
    </ScrollView>
  );
}

// Sub-component remains the same
function SettingRow({ icon, label, value, onChange }: any) {
  return (
    <View style={styles.settingRow}>
      <View style={styles.settingLabelGroup}>
        <Ionicons name={icon} size={20} color="#64748b" style={{ marginRight: 12 }} />
        <Text style={styles.settingText}>{label}</Text>
      </View>
      <Switch 
        value={value} 
        onValueChange={onChange}
        trackColor={{ false: "#cbd5e1", true: "#99f6e4" }}
        thumbColor={value ? "#0d9488" : "#f4f3f4"}
      />
    </View>
  );
}

const styles = StyleSheet.create({
    // ... Styles remain the same as your previous code ...
    container: { flex: 1, backgroundColor: '#f8fafc' },
    header: { paddingHorizontal: 24, marginBottom: 24 },
    title: { fontSize: 28, fontWeight: '700', color: '#0f172a' },
    subtitle: { fontSize: 16, color: '#64748b', marginTop: 4 },
    illustrationCard: { marginHorizontal: 24, backgroundColor: '#f0fdfa', borderRadius: 20, padding: 20, flexDirection: 'row', alignItems: 'center', marginBottom: 24, borderWidth: 1, borderColor: '#ccfbf1' },
    iconCircle: { width: 64, height: 64, borderRadius: 32, backgroundColor: '#fff', justifyContent: 'center', alignItems: 'center', marginRight: 16, elevation: 2, shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 5 },
    illustrationText: { flex: 1, fontSize: 13, color: '#0f766e', lineHeight: 18 },
    card: { backgroundColor: '#fff', marginHorizontal: 24, borderRadius: 24, padding: 20, marginBottom: 16, shadowColor: '#000', shadowOpacity: 0.04, shadowRadius: 10, elevation: 2 },
    sectionLabel: { fontSize: 14, fontWeight: '600', color: '#94a3b8', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 16 },
    freqRow: { flexDirection: 'row', gap: 10 },
    freqButton: { flex: 1, paddingVertical: 14, borderRadius: 16, backgroundColor: '#f1f5f9', alignItems: 'center' },
    freqButtonActive: { backgroundColor: '#0d9488' },
    freqText: { color: '#64748b', fontWeight: '600' },
    freqTextActive: { color: '#fff' },
    divider: { height: 1, backgroundColor: '#f1f5f9', marginVertical: 20 },
    timePickerButton: { flexDirection: 'row', backgroundColor: '#f8fafc', height: 60, borderRadius: 16, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: '#e2e8f0' },
    timeValueText: { fontSize: 24, fontWeight: '700', color: '#0f172a' },
    settingRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 12 },
    settingLabelGroup: { flexDirection: 'row', alignItems: 'center' },
    settingText: { fontSize: 16, color: '#334155', fontWeight: '500' },
    actionArea: { paddingHorizontal: 24, marginTop: 10 },
    mainButton: { height: 60, backgroundColor: '#0d9488', borderRadius: 20, justifyContent: 'center', alignItems: 'center', shadowColor: '#0d9488', shadowOpacity: 0.3, shadowRadius: 10, elevation: 4 },
    mainButtonText: { color: '#fff', fontSize: 18, fontWeight: '700' },
    ghostButton: { height: 50, justifyContent: 'center', alignItems: 'center', marginTop: 8 },
    ghostButtonText: { color: '#94a3b8', fontSize: 16, fontWeight: '600' },
});