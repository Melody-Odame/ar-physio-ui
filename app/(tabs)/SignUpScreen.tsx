//signupscreen
import { useRouter } from "expo-router";
// FIXED: Dynamic namespace fallback to bypass strict React Native declaration checks
import * as FirebaseAuth from "firebase/auth";
const onAuthStateChanged = (FirebaseAuth as any).onAuthStateChanged;
const signInWithEmailAndPassword = (FirebaseAuth as any).signInWithEmailAndPassword;
const createUserWithEmailAndPassword = (FirebaseAuth as any).createUserWithEmailAndPassword;
const updateProfile = (FirebaseAuth as any).updateProfile;
type User = any;
import React, { useState } from "react";
import {
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

// FIXED: Explicit path rules
import { auth, db } from "../../lib/firebase";
import { doc, serverTimestamp, setDoc } from "firebase/firestore";

export default function SignUpScreen() {
  const [firstName, setFirstName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState({
    firstName: "",
    email: "",
    password: "",
    confirm: "",
    general: "",
  });

  const router = useRouter();

  const handleSignUp = async () => {
    setError({
      firstName: "",
      email: "",
      password: "",
      confirm: "",
      general: "",
    });

    let hasError = false;

    if (!firstName.trim()) {
      setError((prev) => ({ ...prev, firstName: "First name is required" }));
      hasError = true;
    }
    if (!email.trim()) {
      setError((prev) => ({ ...prev, email: "Email is required" }));
      hasError = true;
    }
    if (password.length < 6) {
      setError((prev) => ({
        ...prev,
        password: "Password must be at least 6 characters",
      }));
      hasError = true;
    }
    if (password !== confirmPassword) {
      setError((prev) => ({ ...prev, confirm: "Passwords do not match" }));
      hasError = true;
    }

    if (hasError) return;

    try {
      const userCredential = await createUserWithEmailAndPassword(
        auth,
        email,
        password,
      );
      const user = userCredential.user;

      await updateProfile(user, {
        displayName: firstName,
      });

      await setDoc(doc(db, "users", user.uid), {
        uid: user.uid,
        displayName: firstName,
        email: email,
        createdAt: serverTimestamp(),
      });

      router.replace('/(tabs)/Dashboard');
    } catch (err: any) {
      const errorMessage = err?.message || "Sign up failed";
      setError((prev) => ({ ...prev, general: errorMessage }));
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
          <TextInput
            placeholder="First Name"
            value={firstName}
            onChangeText={setFirstName}
            style={styles.input}
          />
          {error.firstName ? (
            <Text style={styles.errorText}>{error.firstName}</Text>
          ) : null}

          <TextInput
            placeholder="Email"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
            style={styles.input}
          />
          {error.email ? (
            <Text style={styles.errorText}>{error.email}</Text>
          ) : null}

          <TextInput
            placeholder="Password"
            value={password}
            onChangeText={setPassword}
            secureTextEntry
            style={styles.input}
          />
          {error.password ? (
            <Text style={styles.errorText}>{error.password}</Text>
          ) : null}

          <TextInput
            placeholder="Confirm Password"
            value={confirmPassword}
            onChangeText={setConfirmPassword}
            secureTextEntry
            style={styles.input}
          />
          {error.confirm ? (
            <Text style={styles.errorText}>{error.confirm}</Text>
          ) : null}

          {error.general ? (
            <Text style={styles.errorText}>{error.general}</Text>
          ) : null}

          <TouchableOpacity onPress={handleSignUp} style={styles.signUpButton}>
            <Text style={styles.signUpButtonText}>SIGN UP</Text>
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
  signUpButton: { height: 56, borderRadius: 20, backgroundColor: '#0d9488', alignItems: 'center', justifyContent: 'center', marginBottom: 12 },
  signUpButtonText: { color: 'white', fontSize: 16, fontWeight: '600' },
  errorText: { color: '#ef4444', marginBottom: 8, marginLeft: 4 },
});