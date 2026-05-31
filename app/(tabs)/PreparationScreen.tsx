// PreparationScreen.tsx (IMPROVED)

import React from "react";
import { Pressable, StyleSheet, Text, View, Alert } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";

export default function PreparationScreen() {
  const router = useRouter();
  const { sessionId, exerciseId, isResuming } = useLocalSearchParams();

  // ❌ Prevent silent crashes
  if (!exerciseId) {
    Alert.alert("Error", "Missing exercise data");
    router.back();
    return null;
  }

  const getPrep = () => {
    switch (exerciseId) {
      case "KNEE_EXTENSION":
        return {
          title: "Sit Sideways",
          desc: "Align your leg clearly with the camera.",
          icon: "body",
        };
      case "SQUATS":
        return {
          title: "Full Body View",
          desc: "Make sure your entire body is visible.",
          icon: "resize",
        };
      default:
        return {
          title: "Get Ready",
          desc: "Stand clearly in front of the camera.",
          icon: "videocam",
        };
    }
  };

  const prep = getPrep();

  return (
    <View style={styles.container}>
      <Ionicons name={prep.icon as any} size={70} color="#0d9488" />

      <Text style={styles.title}>{prep.title}</Text>
      <Text style={styles.desc}>{prep.desc}</Text>

      {/* 🔥 NEW: UX clarity */}
      <View style={styles.tipBox}>
        <Text style={styles.tip}>
          • Ensure good lighting{"\n"}• Keep your full body visible{"\n"}•
          Follow on-screen feedback
        </Text>
      </View>

      <Pressable
        style={styles.button}
        onPress={() =>
          router.push({
            pathname: "/(tabs)/ExerciseScreen",
            params: { sessionId, exerciseId, isResuming },
          })
        }
      >
        <Text style={styles.buttonText}>
          {isResuming === "true" ? "Resume Session" : "Start Exercise"}
        </Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 20,
    backgroundColor: "#f8fafc",
  },
  title: { fontSize: 24, fontWeight: "bold", marginTop: 20 },
  desc: { fontSize: 16, color: "#64748b", marginTop: 10, textAlign: "center" },
  tipBox: {
    marginTop: 25,
    backgroundColor: "#e0f2fe",
    padding: 15,
    borderRadius: 12,
  },
  tip: { color: "#0369a1", textAlign: "center" },
  button: {
    marginTop: 30,
    backgroundColor: "#0d9488",
    padding: 18,
    borderRadius: 15,
    width: "100%",
    alignItems: "center",
  },
  buttonText: { color: "#fff", fontWeight: "bold", fontSize: 16 },
});
