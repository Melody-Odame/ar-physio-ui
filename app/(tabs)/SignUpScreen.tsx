import { createUserWithEmailAndPassword, updateProfile } from 'firebase/auth'; // Added updateProfile
import { auth } from '../../firebase';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';

export default function SignUpScreen() {
  const [firstName, setFirstName] = useState(''); // New state for name
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState({ firstName: '', email: '', password: '', confirm: '', general: '' });

  const router = useRouter();

  const handleSignUp = async () => {
    setError({ firstName: '', email: '', password: '', confirm: '', general: '' });

    let hasError = false;

    // Validation for Name
    if (!firstName.trim()) {
      setError(prev => ({ ...prev, firstName: 'First name is required' }));
      hasError = true;
    }
    if (!email.trim()) {
      setError(prev => ({ ...prev, email: 'Email is required' }));
      hasError = true;
    }
    if (password.length < 6) {
      setError(prev => ({ ...prev, password: 'Password must be at least 6 characters' }));
      hasError = true;
    }
    if (password !== confirmPassword) {
      setError(prev => ({ ...prev, confirm: 'Passwords do not match' }));
      hasError = true;
    }

    if (hasError) return;

    try {
      // 1. Create the user
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      
      // 2. Attach the name to the Firebase user profile
      await updateProfile(userCredential.user, {
        displayName: firstName,
      });

      // 3. Navigate to Home
      router.replace('/');
    } catch (err: any) {
      const errorMessage = err?.message || 'Sign up failed';
      setError(prev => ({ ...prev, general: errorMessage }));
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.innerContainer}>
        <View style={styles.logoContainer}>
          <View style={styles.logoOuter}>
            <View style={styles.logoInner}>
              <Text style={styles.logoEmoji}>💪</Text>
            </View>
          </View>
          <Text style={styles.title}>PhysioAR</Text>
          <Text style={styles.subtitle}>Create your account</Text>
        </View>

        <View style={styles.form}>
          {/* New First Name Input */}
          <TextInput
            placeholder="First Name"
            value={firstName}
            onChangeText={setFirstName}
            style={styles.input}
          />
          {error.firstName ? <Text style={styles.errorText}>{error.firstName}</Text> : null}

          <TextInput
            placeholder="Email"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            style={styles.input}
          />
          {error.email ? <Text style={styles.errorText}>{error.email}</Text> : null}

          <TextInput
            placeholder="Password"
            value={password}
            onChangeText={setPassword}
            secureTextEntry
            style={styles.input}
          />
          {error.password ? <Text style={styles.errorText}>{error.password}</Text> : null}

          <TextInput
            placeholder="Confirm Password"
            value={confirmPassword}
            onChangeText={setConfirmPassword}
            secureTextEntry
            style={styles.input}
          />
          {error.confirm ? <Text style={styles.errorText}>{error.confirm}</Text> : null}

          {error.general ? <Text style={styles.errorText}>{error.general}</Text> : null}

          <TouchableOpacity onPress={handleSignUp} style={styles.signUpButton}>
            <Text style={styles.signUpButtonText}>SIGN UP</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.linksContainer}>
          <TouchableOpacity onPress={() => router.replace('/LoginScreen')}>
            <Text style={styles.linkTextPrimary}>Back to Login</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

// ... (Styles remain the same)
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#eff6ff', justifyContent: 'center', paddingHorizontal: 24 },
  innerContainer: { maxWidth: 360, width: '100%', alignSelf: 'center' },
  logoContainer: { alignItems: 'center', marginBottom: 48 },
  logoOuter: { width: 96, height: 96, backgroundColor: '#5eead4', borderRadius: 24, alignItems: 'center', justifyContent: 'center', marginBottom: 12 },
  logoInner: { width: 64, height: 64, backgroundColor: '#0d9488', borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  logoEmoji: { fontSize: 28, color: 'white' },
  title: { fontSize: 22, fontWeight: '600', color: '#1f2937', marginBottom: 4 },
  subtitle: { fontSize: 14, color: '#6b7280' },
  form: { marginBottom: 24 },
  input: { height: 56, backgroundColor: 'white', borderWidth: 1, borderColor: '#e5e7eb', borderRadius: 20, paddingHorizontal: 16, marginBottom: 12 },
  errorText: { color: '#dc2626', fontSize: 12, marginBottom: 8 },
  signUpButton: { height: 56, borderRadius: 20, backgroundColor: '#0d9488', alignItems: 'center', justifyContent: 'center', marginBottom: 12 },
  signUpButtonText: { color: 'white', fontSize: 16, fontWeight: '600' },
  linksContainer: { alignItems: 'center' },
  linkTextPrimary: { color: '#0d9488', fontSize: 14 },
});
