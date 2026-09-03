import React, { useState } from 'react';
import {
  StyleSheet, Text, TextInput, TouchableOpacity,
  View, ActivityIndicator,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import auth from '@react-native-firebase/auth';
import firestore from '@react-native-firebase/firestore';

export default function SignUpScreen() {
  const [firstName, setFirstName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState({
    firstName: '', email: '', password: '', confirm: '', general: '',
  });

  const router = useRouter();

  const handleSignUp = async () => {
    setError({ firstName: '', email: '', password: '', confirm: '', general: '' });
    let hasError = false;

    if (!firstName.trim()) {
      setError((prev) => ({ ...prev, firstName: 'First name is required' }));
      hasError = true;
    }
    if (!email.trim()) {
      setError((prev) => ({ ...prev, email: 'Email is required' }));
      hasError = true;
    }
    if (password.length < 6) {
      setError((prev) => ({ ...prev, password: 'Password must be at least 6 characters' }));
      hasError = true;
    }
    if (password !== confirmPassword) {
      setError((prev) => ({ ...prev, confirm: 'Passwords do not match' }));
      hasError = true;
    }
    if (hasError) return;

    setIsLoading(true);
    try {
      const userCredential = await auth().createUserWithEmailAndPassword(email, password);
      const user = userCredential.user;

      await user.updateProfile({ displayName: firstName });

      await firestore().collection('users').doc(user.uid).set({
        uid: user.uid,
        displayName: firstName,
        email: email,
        createdAt: firestore.FieldValue.serverTimestamp(),
      });

      router.replace('/(tabs)/Dashboard');
    } catch (err: any) {
      setError((prev) => ({ ...prev, general: err?.message || 'Sign up failed.' }));
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.innerContainer}>
        <View style={styles.logoContainer}>
          <View style={styles.logoOuter}>
            <View style={styles.logoInner}>
              <Ionicons name="body" size={28} color="white" />
            </View>
          </View>
          <Text style={styles.title}>PhysioAR</Text>
          <Text style={styles.subtitle}>Create your account</Text>
        </View>

        <View style={styles.form}>
          <Text style={styles.label}>First Name</Text>
          <TextInput
            placeholder="Enter your first name"
            value={firstName}
            onChangeText={setFirstName}
            style={styles.input}
          />
          {!!error.firstName && <Text style={styles.errorText}>{error.firstName}</Text>}

          <Text style={styles.label}>Email Address</Text>
          <TextInput
            placeholder="name@example.com"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
            style={styles.input}
          />
          {!!error.email && <Text style={styles.errorText}>{error.email}</Text>}

          <Text style={styles.label}>Password</Text>
          <View style={styles.passwordInputContainer}>
            <TextInput
              placeholder="Create a password"
              value={password}
              onChangeText={setPassword}
              secureTextEntry={!showPassword}
              style={styles.passwordTextInput}
            />
            <TouchableOpacity
              onPress={() => setShowPassword(!showPassword)}
              style={styles.eyeIconContainer}
            >
              <Ionicons name={showPassword ? 'eye-off-outline' : 'eye-outline'} size={22} color="#6b7280" />
            </TouchableOpacity>
          </View>
          {!!error.password && <Text style={styles.errorText}>{error.password}</Text>}

          <Text style={styles.label}>Confirm Password</Text>
          <View style={styles.passwordInputContainer}>
            <TextInput
              placeholder="Re-enter your password"
              value={confirmPassword}
              onChangeText={setConfirmPassword}
              secureTextEntry={!showConfirmPassword}
              style={styles.passwordTextInput}
            />
            <TouchableOpacity
              onPress={() => setShowConfirmPassword(!showConfirmPassword)}
              style={styles.eyeIconContainer}
            >
              <Ionicons name={showConfirmPassword ? 'eye-off-outline' : 'eye-outline'} size={22} color="#6b7280" />
            </TouchableOpacity>
          </View>
          {!!error.confirm && <Text style={styles.errorText}>{error.confirm}</Text>}
          {!!error.general && <Text style={styles.errorText}>{error.general}</Text>}

          <TouchableOpacity
            onPress={handleSignUp}
            style={[styles.signUpButton, isLoading && { opacity: 0.7 }]}
            disabled={isLoading}
          >
            {isLoading
              ? <ActivityIndicator color="#fff" />
              : <Text style={styles.signUpButtonText}>SIGN UP</Text>
            }
          </TouchableOpacity>

          <TouchableOpacity onPress={() => router.replace('/(tabs)')}>
            <Text style={styles.loginLink}>
              Already have an account?{' '}
              <Text style={styles.loginLinkBold}>Log in</Text>
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#eff6ff', justifyContent: 'center', paddingHorizontal: 24 },
  innerContainer: { maxWidth: 360, width: '100%', alignSelf: 'center' },
  logoContainer: { alignItems: 'center', marginBottom: 32 },
  logoOuter: { width: 96, height: 96, backgroundColor: '#5eead4', borderRadius: 24, alignItems: 'center', justifyContent: 'center', marginBottom: 12 },
  logoInner: { width: 64, height: 64, backgroundColor: '#0d9488', borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  title: { fontSize: 22, fontWeight: '600', color: '#1f2937', marginBottom: 4 },
  subtitle: { fontSize: 14, color: '#6b7280' },
  form: { marginBottom: 24 },
  label: { fontSize: 14, fontWeight: '500', color: '#374151', marginBottom: 6, marginLeft: 4 },
  input: { height: 56, backgroundColor: 'white', borderWidth: 1, borderColor: '#e5e7eb', borderRadius: 20, paddingHorizontal: 16, marginBottom: 14 },
  passwordInputContainer: { flexDirection: 'row', height: 56, backgroundColor: 'white', borderWidth: 1, borderColor: '#e5e7eb', borderRadius: 20, marginBottom: 14, alignItems: 'center' },
  passwordTextInput: { flex: 1, height: '100%', paddingHorizontal: 16 },
  eyeIconContainer: { paddingHorizontal: 16, height: '100%', justifyContent: 'center', alignItems: 'center' },
  signUpButton: { height: 56, borderRadius: 20, backgroundColor: '#0d9488', alignItems: 'center', justifyContent: 'center', marginTop: 10, marginBottom: 12 },
  signUpButtonText: { color: 'white', fontSize: 16, fontWeight: '600' },
  errorText: { color: '#ef4444', marginBottom: 10, marginLeft: 4, fontSize: 13 },
  loginLink: { textAlign: 'center', color: '#6b7280', fontSize: 14, marginTop: 4 },
  loginLinkBold: { color: '#0d9488', fontWeight: '600' },
});