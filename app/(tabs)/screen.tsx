import React, { useEffect, useRef, useState } from "react";
import { View, StyleSheet, Text, TouchableOpacity, Dimensions } from "react-native";
import { 
  Camera, 
  useCameraDevice, 
  useCameraPermission, 
  useFrameProcessor 
} from 'react-native-vision-camera';
import { usePoseLandmarksPlugin } from 'vision-camera-pose-landmarks-plugin';
import { runOnJS } from 'react-native-reanimated';

// --- STEP 1: EXERCISE CONFIGURATION DATA ---
const EXERCISE_DATA: any = {
  SQUATS: {
    name: "Squats",
    joints: [23, 25, 27], // Left Hip, Knee, Ankle
    thresholds: { active: 90, neutral: 155 },
    isDescending: true, 
    feedback: { start: "Lower your hips", end: "Stand up straight", active: "Good Depth!" }
  },
  LUNGES: {
    name: "Lunges",
    joints: [24, 26, 28], // Right Hip, Knee, Ankle
    thresholds: { active: 100, neutral: 155 },
    isDescending: true,
    feedback: { start: "Step forward", end: "Push back up", active: "Perfect Lunge" }
  },
  SHOULDER_ABDUCTION: {
    name: "Shoulder Abduction",
    joints: [23, 11, 13], // Left Hip, Shoulder, Elbow
    thresholds: { active: 110, neutral: 30 },
    isDescending: false, 
    feedback: { start: "Raise your arm", end: "Lower slowly", active: "Great Range" }
  },
  HIP_ABDUCTION: {
    name: "Hip Abduction",
    joints: [24, 23, 25], // Right Hip, Left Hip, Left Knee
    thresholds: { active: 135, neutral: 95 },
    isDescending: false,
    feedback: { start: "Lift leg out", end: "Bring leg back", active: "Strong Movement" }
  },
  KNEE_EXTENSION: {
    name: "Knee Extension",
    joints: [23, 25, 27], // Hip, Knee, Ankle
    thresholds: { active: 165, neutral: 100 },
    isDescending: false,
    feedback: { start: "Straighten knee", end: "Bend knee", active: "Full Extension" }
  }
};

export default function PhysioApp() {
  const { hasPermission, requestPermission } = useCameraPermission();
  const device = useCameraDevice('front');
  
  const angleBuffer = useRef<number[]>([]);
  const phaseRef = useRef<"NEUTRAL" | "ACTIVE">("NEUTRAL");

  const [currentEx, setCurrentEx] = useState("SQUATS");
  const [reps, setReps] = useState(0);
  const [feedback, setFeedback] = useState("Position yourself");
  const [isGoodForm, setIsGoodForm] = useState(false);

  // Sync state cleanly back from frame processor threads
  const handleRepetitionUpdate = (angle: number, visibilityLow: boolean) => {
    const config = EXERCISE_DATA[currentEx];
    
    if (visibilityLow) {
      setFeedback("Adjusting... Move your full body into view");
      return;
    }

    if (config.isDescending) {
      if (angle < config.thresholds.active && phaseRef.current === "NEUTRAL") {
        phaseRef.current = "ACTIVE";
        setFeedback(config.feedback.active);
        setIsGoodForm(true);
      } else if (angle > config.thresholds.neutral && phaseRef.current === "ACTIVE") {
        phaseRef.current = "NEUTRAL";
        setReps((r) => r + 1);
        setFeedback(config.feedback.end);
        setIsGoodForm(false);
      }
    } else {
      if (angle > config.thresholds.active && phaseRef.current === "NEUTRAL") {
        phaseRef.current = "ACTIVE";
        setFeedback(config.feedback.active);
        setIsGoodForm(true);
      } else if (angle < config.thresholds.neutral && phaseRef.current === "ACTIVE") {
        phaseRef.current = "NEUTRAL";
        setReps((r) => r + 1);
        setFeedback(config.feedback.end);
        setIsGoodForm(false);
      }
    }

    if (phaseRef.current === "NEUTRAL") {
      setFeedback(config.feedback.start);
    }
  };

  const posePlugin = usePoseLandmarksPlugin();

  // High-performance real-time vector analysis pass
  const frameProcessor = useFrameProcessor((frame) => {
    'worklet';
    try {
      const pose = posePlugin.detectPoseLandmarks(frame) as any;
      if (pose?.landmarks?.[0]) {
        const lm = pose.landmarks[0];
        const config = EXERCISE_DATA[currentEx];
        const [idxA, idxB, idxC] = config.joints;

        const p1 = lm[idxA];
        const p2 = lm[idxB];
        const p3 = lm[idxC];

        if (!p1 || !p2 || !p3) return;

        // Visibility check logic
        if (p1.visibility < 0.3 || p2.visibility < 0.3 || p3.visibility < 0.3) {
          runOnJS(handleRepetitionUpdate)(0, true);
        } else {
          // Calculate joint isolation angle
          const rad = Math.atan2(p3.y - p2.y, p3.x - p2.x) - Math.atan2(p1.y - p2.y, p1.x - p2.x);
          let deg = Math.abs((rad * 180) / Math.PI);
          const rawAngle = deg > 180 ? 360 - deg : deg;

          // Inline smoothing buffer logic optimized for worklets
          angleBuffer.current.push(rawAngle);
          if (angleBuffer.current.length > 8) angleBuffer.current.shift();
          const angle = angleBuffer.current.reduce((a, b) => a + b, 0) / angleBuffer.current.length;

          runOnJS(handleRepetitionUpdate)(angle, false);
        }
      } else {
        runOnJS(setFeedback)("No person detected. Step back.");
      }
    } catch (e) {
      // Silent catch
    }
  }, [currentEx, posePlugin]);

  useEffect(() => {
    if (!hasPermission) requestPermission();
  }, [hasPermission]);

  if (!hasPermission) {
    return (
      <View style={styles.fallback}>
        <Text style={styles.fallbackText}>Camera permission required</Text>
      </View>
    );
  }

  if (!device) {
    return (
      <View style={styles.fallback}>
        <Text style={styles.fallbackText}>No front camera available</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Native Front Camera Engine */}
      <Camera
        style={StyleSheet.absoluteFill}
        device={device}
        isActive={true}
        frameProcessor={frameProcessor}
        pixelFormat="yuv"
      />

      {/* UI OVERLAY HUD */}
      <View style={styles.overlay}>
        <Text style={styles.title}>{EXERCISE_DATA[currentEx].name}</Text>
        <Text style={[styles.repCount, { color: isGoodForm ? '#22c55e' : '#00ffff' }]}>{reps}</Text>
        <Text style={styles.feedbackText}>{feedback}</Text>

        {/* Configuration Selector Dashboard */}
        <View style={styles.menu}>
          {Object.keys(EXERCISE_DATA).map((key) => (
            <TouchableOpacity 
              key={key} 
              onPress={() => { 
                setCurrentEx(key); 
                setReps(0); 
                phaseRef.current = "NEUTRAL"; 
                angleBuffer.current = [];
              }}
              style={[styles.button, currentEx === key && styles.activeBtn]}
            >
              <Text style={styles.btnText}>{key.replace("_", " ")}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#000" },
  fallback: { flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: "#111" },
  fallbackText: { color: "#fff", fontSize: 16 },
  overlay: { position: "absolute", top: 50, width: "100%", alignItems: "center", paddingHorizontal: 16 },  title: { color: "#fff", fontSize: 24, fontWeight: "bold", textShadowColor: 'rgba(0, 0, 0, 0.75)', textShadowOffset: { width: -1, height: 1 }, textShadowRadius: 10 },
  repCount: { fontSize: 90, fontWeight: "bold", marginVertical: 10, textShadowColor: 'rgba(0, 0, 0, 0.5)', textShadowOffset: { width: -1, height: 1 }, textShadowRadius: 5 },
  feedbackText: { color: "#fff", fontSize: 18, backgroundColor: "rgba(0,0,0,0.75)", paddingHorizontal: 16, paddingVertical: 10, borderRadius: 12, overflow: 'hidden', fontWeight: '600', textAlign: 'center' },
  menu: { flexDirection: "row", flexWrap: "wrap", justifyContent: "center", marginTop: 24, paddingHorizontal: 10 },
  button: { backgroundColor: "rgba(34,34,34,0.85)", paddingHorizontal: 12, paddingVertical: 10, margin: 4, borderRadius: 8, borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)' },
  activeBtn: { backgroundColor: "#007AFF", borderColor: '#3b82f6' },
  btnText: { color: "#fff", fontSize: 11, fontWeight: '700' }
});