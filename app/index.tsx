//index.tsx
import React, { useState, useEffect } from 'react';
import {
  StyleSheet, Text, TextInput, TouchableOpacity,
  View, ActivityIndicator,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import auth from '@react-native-firebase/auth';

export default function LoginScreen() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [error, setError] = useState({ email: '', password: '', general: '' });

  const router = useRouter();

  // Auto-redirect if already logged in
  useEffect(() => {
    const unsubscribe = auth().onAuthStateChanged((user) => {
      if (user) {
        router.replace('/(tabs)/Dashboard');
      } else {
        setCheckingAuth(false);
      }
    });
    return unsubscribe;
  }, []);

  const getFriendlyError = (err: any) => {
    switch (err.code) {
      case 'auth/invalid-email': return 'Invalid email format';
      case 'auth/user-not-found': return 'No account found with this email';
      case 'auth/wrong-password': return 'Incorrect password';
      case 'auth/too-many-requests': return 'Too many attempts. Try again later';
      default: return 'Login failed. Please try again';
    }
  };

  const handleLogin = async () => {
    setError({ email: '', password: '', general: '' });
    let hasError = false;
    const emailRegex = /\S+@\S+\.\S+/;

    if (!email.trim()) {
      setError((prev) => ({ ...prev, email: 'Email is required' }));
      hasError = true;
    } else if (!emailRegex.test(email)) {
      setError((prev) => ({ ...prev, email: 'Invalid email format' }));
      hasError = true;
    }
    if (!password) {
      setError((prev) => ({ ...prev, password: 'Password is required' }));
      hasError = true;
    }
    if (hasError) return;

    try {
      setLoading(true);
      await auth().signInWithEmailAndPassword(email, password);
      router.replace('/(tabs)/Dashboard');
    } catch (err: any) {
      setError((prev) => ({ ...prev, general: getFriendlyError(err) }));
    } finally {
      setLoading(false);
    }
  };

  // Show spinner while checking auth state on app open
  if (checkingAuth) {
    return (
      <View style={styles.splashContainer}>
        <View style={styles.logoOuter}>
          <View style={styles.logoInner}>
            <Text style={styles.logoEmoji}>💪</Text>
          </View>
        </View>
        <Text style={styles.title}>PhysioAR</Text>
        <ActivityIndicator size="large" color="#0d9488" style={{ marginTop: 24 }} />
      </View>
    );
  }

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
          <Text style={styles.subtitle}>Your home rehabilitation companion</Text>
        </View>

        <View style={styles.form}>
          <TextInput
            placeholder="Email"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
            style={[styles.input, error.email ? styles.inputError : null]}
          />
          {!!error.email && <Text style={styles.errorText}>{error.email}</Text>}

          <View style={styles.passwordContainer}>
            <TextInput
              placeholder="Password"
              value={password}
              onChangeText={setPassword}
              secureTextEntry={!showPassword}
              style={styles.passwordInput}
            />
            <TouchableOpacity
              onPress={() => setShowPassword(!showPassword)}
              style={styles.eyeIcon}
            >
              <Ionicons
                name={showPassword ? 'eye-off-outline' : 'eye-outline'}
                size={22}
                color="#94a3b8"
              />
            </TouchableOpacity>
          </View>
          {!!error.password && <Text style={styles.errorText}>{error.password}</Text>}
          {!!error.general && <Text style={styles.errorText}>{error.general}</Text>}

          <TouchableOpacity
            onPress={handleLogin}
            style={[styles.loginButton, loading && { opacity: 0.6 }]}
            disabled={loading}
          >
            {loading
              ? <ActivityIndicator color="#fff" />
              : <Text style={styles.loginButtonText}>LOGIN</Text>
            }
          </TouchableOpacity>

          <TouchableOpacity style={styles.biometricButton} disabled>
            <Ionicons name="finger-print-outline" size={20} color="#94a3b8" style={{ marginRight: 8 }} />
            <Text style={styles.biometricTextDisabled}>Biometrics (Coming Soon)</Text>
          </TouchableOpacity>
        </View>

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
  splashContainer: { flex: 1, backgroundColor: '#f0fdfa', alignItems: 'center', justifyContent: 'center' },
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
  passwordContainer: { flexDirection: 'row', height: 56, backgroundColor: 'white', borderWidth: 1, borderColor: '#e5e7eb', borderRadius: 20, marginBottom: 12, alignItems: 'center' },
  passwordInput: { flex: 1, height: '100%', paddingHorizontal: 16 },
  eyeIcon: { paddingHorizontal: 16, height: '100%', justifyContent: 'center' },
  loginButton: { height: 56, borderRadius: 20, backgroundColor: '#0d9488', alignItems: 'center', justifyContent: 'center', marginBottom: 12 },
  loginButtonText: { color: 'white', fontSize: 16, fontWeight: '600' },
  biometricButton: { flexDirection: 'row', height: 56, borderRadius: 20, borderWidth: 1, borderColor: '#e5e7eb', backgroundColor: 'white', alignItems: 'center', justifyContent: 'center', opacity: 0.6 },
  biometricTextDisabled: { color: '#94a3b8', fontSize: 16, fontWeight: '600' },
  linksContainer: { flexDirection: 'row', justifyContent: 'space-between' },
  linkTextPrimary: { color: '#0d9488', fontSize: 14 },
  linkTextSecondary: { color: '#6b7280', fontSize: 14 },
  errorText: { color: '#ef4444', marginBottom: 8, marginLeft: 4 },
});