import { signInWithEmailAndPassword } from 'firebase/auth';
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
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';

export default function LoginScreen() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState({ email: '', password: '', general: '' });

  const router = useRouter();

  const handleLogin = async () => {
    setError({ email: '', password: '', general: '' });

    // Validation
    let hasError = false;
    if (!email.trim()) {
      setError((prev) => ({ ...prev, email: 'Email is required' }));
      hasError = true;
    }
    if (!password) {
      setError((prev) => ({ ...prev, password: 'Password is required' }));
      hasError = true;
    }
    if (hasError) return;

    try {
      await signInWithEmailAndPassword(auth, email, password);
      router.replace('/');
    } catch (err: any) {
      const errorMessage = err?.message || 'Login failed. Please try again.';
      setError((prev) => ({
        ...prev,
        general: errorMessage,
      }));
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.innerContainer}>
        {/* Logo */}
        <View style={styles.logoContainer}>
          <View style={styles.logoOuter}>
            <View style={styles.logoInner}>
              <Text style={styles.logoEmoji}>💪</Text>
            </View>
          </View>
          <Text style={styles.title}>PhysioAR</Text>
          <Text style={styles.subtitle}>Your home rehabilitation companion</Text>
        </View>

        {/* Form */}
        <View style={styles.form}>
          <TextInput
            placeholder="Email / Phone"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            style={[styles.input, error.email ? styles.inputError : null]}
          />
          {error.email ? <Text style={styles.errorText}>{error.email}</Text> : null}

          <TextInput
            placeholder="Password"
            value={password}
            onChangeText={setPassword}
            secureTextEntry
            style={[styles.input, error.password ? styles.inputError : null]}
          />
          {error.password ? <Text style={styles.errorText}>{error.password}</Text> : null}

          {error.general ? <Text style={styles.errorText}>{error.general}</Text> : null}

          <TouchableOpacity onPress={handleLogin} style={styles.loginButton}>
            <Text style={styles.loginButtonText}>LOGIN</Text>
          </TouchableOpacity>

          {/* Biometric Option */}
          <TouchableOpacity style={styles.biometricButton}>
            <MaterialIcons
              name="fingerprint"
              size={20}
              color="#0d9488"
              style={{ marginRight: 8 }}
            />
            <Text style={styles.biometricText}>Login with Biometrics</Text>
          </TouchableOpacity>
        </View>

        {/* Links */}
        <View style={styles.linksContainer}>
          <TouchableOpacity onPress={() => router.push('/SignUpScreen')}>
            <Text style={styles.linkTextPrimary}>Sign Up</Text>
          </TouchableOpacity>
          <TouchableOpacity>
            <Text style={styles.linkTextSecondary}>Forgot Password?</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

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
  inputError: { borderColor: '#ef4444' },
  loginButton: { height: 56, borderRadius: 20, backgroundColor: '#0d9488', alignItems: 'center', justifyContent: 'center', marginBottom: 12 },
  loginButtonText: { color: 'white', fontSize: 16, fontWeight: '600' },
  biometricButton: { flexDirection: 'row', height: 56, borderRadius: 20, borderWidth: 1, borderColor: '#e5e7eb', backgroundColor: 'white', alignItems: 'center', justifyContent: 'center' },
  biometricText: { color: '#0d9488', fontSize: 16, fontWeight: '600' },
  linksContainer: { flexDirection: 'row', justifyContent: 'space-between' },
  linkTextPrimary: { color: '#0d9488', fontSize: 14 },
  linkTextSecondary: { color: '#6b7280', fontSize: 14 },
  errorText: { color: '#ef4444', marginBottom: 8, marginLeft: 4 },
});
