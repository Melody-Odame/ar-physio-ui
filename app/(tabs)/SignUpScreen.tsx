import { useRouter } from "expo-router";
import React, { useState } from "react";
import {
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
// Import built-in vector icons for the hide/show password eye
import { Ionicons } from "@expo/vector-icons";

// Pulling Firestore db and our safe singleton auth provider mapping helper
import * as FirebaseAuth from "firebase/auth";
import { doc, serverTimestamp, setDoc } from "firebase/firestore";
import { db } from "../../lib/firebase";
import { getAppAuth } from "../../lib/firebaseAuth";

export default function SignUpScreen() {
  const [firstName, setFirstName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  // States to toggle password hidden/visible
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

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
      // 1. Grab our safe, unified singleton auth instance instead of re-initializing
      const localAuth = getAppAuth();

      const createUserWithEmailAndPasswordFn = (FirebaseAuth as any)
        .createUserWithEmailAndPassword;
      const updateProfileFn = (FirebaseAuth as any).updateProfile;

      if (createUserWithEmailAndPasswordFn && localAuth) {
        // 2. Execute Auth creation using our safely registered localAuth reference instance
        const userCredential = await createUserWithEmailAndPasswordFn(
          localAuth,
          email,
          password,
        );
        const user = userCredential.user;

        // 3. Update their display profile safely using namespace hooks
        if (updateProfileFn) {
          await updateProfileFn(user, {
            displayName: firstName,
          });
        }

        // 4. Save user profile details to Firestore database
        await setDoc(doc(db, "users", user.uid), {
          uid: user.uid,
          displayName: firstName,
          email: email,
          createdAt: serverTimestamp(),
        });

        // Route straight to your Dashboard
        router.replace("/(tabs)/Dashboard");
      } else {
        throw new Error("Authentication module failed to initialize cleanly.");
      }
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
          {/* First Name Field */}
          <Text style={styles.label}>First Name</Text>
          <TextInput
            placeholder="Enter your first name"
            value={firstName}
            onChangeText={setFirstName}
            style={styles.input}
          />
          {error.firstName ? (
            <Text style={styles.errorText}>{error.firstName}</Text>
          ) : null}

          {/* Email Field */}
          <Text style={styles.label}>Email Address</Text>
          <TextInput
            placeholder="name@example.com"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
            style={styles.input}
          />
          {error.email ? (
            <Text style={styles.errorText}>{error.email}</Text>
          ) : null}

          {/* Password Field */}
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
              <Ionicons
                name={showPassword ? "eye-off-outline" : "eye-outline"}
                size={22}
                color="#6b7280"
              />
            </TouchableOpacity>
          </View>
          {error.password ? (
            <Text style={styles.errorText}>{error.password}</Text>
          ) : null}

          {/* Confirm Password Field */}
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
              <Ionicons
                name={showConfirmPassword ? "eye-off-outline" : "eye-outline"}
                size={22}
                color="#6b7280"
              />
            </TouchableOpacity>
          </View>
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
  container: {
    flex: 1,
    backgroundColor: "#eff6ff",
    justifyContent: "center",
    paddingHorizontal: 24,
  },
  innerContainer: { maxWidth: 360, width: "100%", alignSelf: "center" },
  logoContainer: { alignItems: "center", marginBottom: 32 },
  logoOuter: {
    width: 96,
    height: 96,
    backgroundColor: "#5eead4",
    borderRadius: 24,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 12,
  },
  logoInner: {
    width: 64,
    height: 64,
    backgroundColor: "#0d9488",
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
  },
  logoEmoji: { fontSize: 28, color: "white" },
  title: { fontSize: 22, fontWeight: "600", color: "#1f2937", marginBottom: 4 },
  subtitle: { fontSize: 14, color: "#6b7280" },
  form: { marginBottom: 24 },
  label: {
    fontSize: 14,
    fontWeight: "500",
    color: "#374151",
    marginBottom: 6,
    marginLeft: 4,
  },
  input: {
    height: 56,
    backgroundColor: "white",
    borderWidth: 1,
    borderColor: "#e5e7eb",
    borderRadius: 20,
    paddingHorizontal: 16,
    marginBottom: 14,
  },
  passwordInputContainer: {
    flexDirection: "row",
    height: 56,
    backgroundColor: "white",
    borderWidth: 1,
    borderColor: "#e5e7eb",
    borderRadius: 20,
    marginBottom: 14,
    alignItems: "center",
  },
  passwordTextInput: { flex: 1, height: "100%", paddingHorizontal: 16 },
  eyeIconContainer: {
    paddingHorizontal: 16,
    height: "100%",
    justifyContent: "center",
    alignItems: "center",
  },
  signUpButton: {
    height: 56,
    borderRadius: 20,
    backgroundColor: "#0d9488",
    alignItems: "center",
    justifyContent: "center",
    marginTop: 10,
    marginBottom: 12,
  },
  signUpButtonText: { color: "white", fontSize: 16, fontWeight: "600" },
  errorText: {
    color: "#ef4444",
    marginBottom: 10,
    marginLeft: 4,
    fontSize: 13,
  },
});
