import { useLocalSearchParams, useRouter } from "expo-router";
import React, { useEffect, useRef } from "react";
import { StyleSheet, View, Text } from "react-native";
import UnityView from "react-native-unity-view";
import {
  Camera,
  useCameraDevice,
  useCameraPermission,
} from "react-native-vision-camera";

export default function ExerciseScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const unityRef = useRef<any>(null);
  const device = useCameraDevice("front");
  const { hasPermission, requestPermission } = useCameraPermission();

  useEffect(() => {
    if (!hasPermission) {
      requestPermission();
    }
  }, [hasPermission, requestPermission]);

  const sessionConfig = {
    exerciseId: (params.exerciseId as string) || "SQUAT",
    targetAngle: Number(params.targetAngle) || 90,
    repGoal: Number(params.repGoal) || 10,
    tolerance: Number(params.tolerance) || 15,
  };

  const handleUnityMessage = (event: any) => {
    try {
      const message =
        typeof event.nativeEvent?.message === "string"
          ? JSON.parse(event.nativeEvent.message)
          : event.nativeEvent?.message;

      if (message?.type === "ON_UNITY_READY") {
        unityRef.current?.postMessage(
          "RNBridge",
          "InitializeSession",
          JSON.stringify(sessionConfig),
        );
      } else if (message?.type === "SESSION_COMPLETE") {
        router.replace({
          pathname: "/(tabs)/SessionSummaryScreen",
          params: {
            reps: String(message.totalReps),
            completionTime: message.timeTaken,
          },
        });
      }
    } catch (e) {
      console.error("Error parsing Unity message:", e);
    }
  };

  // Wait until permission is explicitly granted and device is found
  if (!hasPermission || !device) {
    return <View style={styles.container} />;
  }

  return (
    <View style={styles.container}>
      <Camera
        style={StyleSheet.absoluteFill}
        device={device}
        isActive={true}
        androidPreviewViewType="surface-view"
      />
      <UnityView
        ref={unityRef}
        style={StyleSheet.absoluteFill}
        onUnityMessage={handleUnityMessage}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#000" },
});