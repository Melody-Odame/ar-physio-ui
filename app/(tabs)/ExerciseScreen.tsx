import { useLocalSearchParams, useRouter } from "expo-router";
import React, { useEffect, useRef, useState } from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { runOnJS } from "react-native-reanimated";
import {
  Camera,
  useCameraDevice,
  useCameraPermission,
  useFrameProcessor,
} from "react-native-vision-camera";
import { usePoseLandmarksPlugin } from "vision-camera-pose-landmarks-plugin";

// --- Exercise configuration ---
const EXERCISE_DATA: Record<
  string,
  {
    name: string;
    joints: [number, number, number];
    thresholds: { active: number; neutral: number };
    isDescending: boolean;
    feedback: { start: string; active: string; end: string };
  }
> = {
  SQUATS: {
    name: "Squats",
    joints: [23, 25, 27],
    thresholds: { active: 90, neutral: 155 },
    isDescending: true,
    feedback: {
      start: "Lower your hips",
      active: "Good Depth!",
      end: "Stand up straight",
    },
  },
  LUNGES: {
    name: "Lunges",
    joints: [24, 26, 28],
    thresholds: { active: 100, neutral: 155 },
    isDescending: true,
    feedback: {
      start: "Step forward",
      active: "Perfect Lunge",
      end: "Push back up",
    },
  },
  SHOULDER_ABDUCTION: {
    name: "Shoulder Abduction",
    joints: [23, 11, 13],
    thresholds: { active: 110, neutral: 30 },
    isDescending: false,
    feedback: {
      start: "Raise your arm",
      active: "Great Range",
      end: "Lower slowly",
    },
  },
  HIP_ABDUCTION: {
    name: "Hip Abduction",
    joints: [24, 23, 25],
    thresholds: { active: 135, neutral: 95 },
    isDescending: false,
    feedback: {
      start: "Lift leg out",
      active: "Strong Movement",
      end: "Bring leg back",
    },
  },
  KNEE_EXTENSION: {
    name: "Knee Extension",
    joints: [23, 25, 27],
    thresholds: { active: 165, neutral: 100 },
    isDescending: false,
    feedback: {
      start: "Straighten knee",
      active: "Full Extension",
      end: "Bend knee",
    },
  },
  KNEE_BEND: {
    name: "Knee Bend",
    joints: [23, 25, 27],
    thresholds: { active: 90, neutral: 155 },
    isDescending: true,
    feedback: {
      start: "Lower your hips slowly",
      active: "Good depth!",
      end: "Stand back up",
    },
  },
  SHOULDER_RAISE: {
    name: "Shoulder Raise",
    joints: [23, 11, 13],
    thresholds: { active: 110, neutral: 30 },
    isDescending: false,
    feedback: {
      start: "Raise your arm out",
      active: "Great range!",
      end: "Lower slowly",
    },
  },
  HIP_FLEXION: {
    name: "Hip Flexion",
    joints: [11, 23, 25],
    thresholds: { active: 90, neutral: 150 },
    isDescending: false,
    feedback: {
      start: "Lift your knee up",
      active: "Perfect!",
      end: "Lower your leg",
    },
  },
};

// Normalize exerciseId from route params to a key in EXERCISE_DATA
function resolveExerciseKey(id?: string): string {
  if (!id) return "SQUATS";
  const upper = id.toUpperCase().replace(/ /g, "_");
  return EXERCISE_DATA[upper] ? upper : "SQUATS";
}

export default function ExerciseScreen() {
  const { hasPermission, requestPermission } = useCameraPermission();
  const device = useCameraDevice("front");
  const router = useRouter();
  const params = useLocalSearchParams();

  const repGoal = Number(params.repGoal) || 10;
  const injury = (params.injury as string) || "General";

  // If launched from AssessmentScreen with a specific exercise, use it
  // Otherwise allow manual selection like screen.tsx did
  const initialKey = resolveExerciseKey(params.exerciseId as string);
  const [currentEx, setCurrentEx] = useState(initialKey);
  const fromAssessment = !!params.exerciseId;

  const angleBuffer = useRef<number[]>([]);
  const phaseRef = useRef<"NEUTRAL" | "ACTIVE">("NEUTRAL");

  const [reps, setReps] = useState(0);
  const [feedback, setFeedback] = useState("Position yourself in frame");
  const [isGoodForm, setIsGoodForm] = useState(false);
  const [currentAngle, setCurrentAngle] = useState(0);

  const posePlugin = usePoseLandmarksPlugin();

  const handleRepetitionUpdate = (angle: number, visibilityLow: boolean) => {
    const config = EXERCISE_DATA[currentEx];
    if (!config) return;

    setCurrentAngle(Math.round(angle));

    if (visibilityLow) {
      setFeedback("Move your full body into view");
      setIsGoodForm(false);
      return;
    }

    if (config.isDescending) {
      if (angle < config.thresholds.active && phaseRef.current === "NEUTRAL") {
        phaseRef.current = "ACTIVE";
        setFeedback(config.feedback.active);
        setIsGoodForm(true);
      } else if (
        angle > config.thresholds.neutral &&
        phaseRef.current === "ACTIVE"
      ) {
        phaseRef.current = "NEUTRAL";
        setIsGoodForm(false);
        setFeedback(config.feedback.end);
        setReps((r) => {
          const next = r + 1;
          if (fromAssessment && next >= repGoal) {
            router.replace({
              pathname: "/(tabs)/SessionSummaryScreen",
              params: { reps: String(next), injury },
            });
          }
          return next;
        });
      }
    } else {
      if (angle > config.thresholds.active && phaseRef.current === "NEUTRAL") {
        phaseRef.current = "ACTIVE";
        setFeedback(config.feedback.active);
        setIsGoodForm(true);
      } else if (
        angle < config.thresholds.neutral &&
        phaseRef.current === "ACTIVE"
      ) {
        phaseRef.current = "NEUTRAL";
        setIsGoodForm(false);
        setFeedback(config.feedback.end);
        setReps((r) => {
          const next = r + 1;
          if (fromAssessment && next >= repGoal) {
            router.replace({
              pathname: "/(tabs)/SessionSummaryScreen",
              params: { reps: String(next), injury },
            });
          }
          return next;
        });
      }
    }

    if (phaseRef.current === "NEUTRAL") {
      setFeedback(config.feedback.start);
    }
  };

  const frameProcessor = useFrameProcessor(
    (frame) => {
      "worklet";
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

          if (
            p1.visibility < 0.3 ||
            p2.visibility < 0.3 ||
            p3.visibility < 0.3
          ) {
            runOnJS(handleRepetitionUpdate)(0, true);
          } else {
            const rad =
              Math.atan2(p3.y - p2.y, p3.x - p2.x) -
              Math.atan2(p1.y - p2.y, p1.x - p2.x);
            let deg = Math.abs((rad * 180) / Math.PI);
            const rawAngle = deg > 180 ? 360 - deg : deg;

            angleBuffer.current.push(rawAngle);
            if (angleBuffer.current.length > 8) angleBuffer.current.shift();
            const smoothed =
              angleBuffer.current.reduce((a, b) => a + b, 0) /
              angleBuffer.current.length;

            runOnJS(handleRepetitionUpdate)(smoothed, false);
          }
        } else {
          runOnJS(setFeedback)("No person detected — step back");
        }
      } catch (_) {}
    },
    [currentEx, posePlugin],
  );

  useEffect(() => {
    // Reset state when exercise changes
    setReps(0);
    setFeedback("Position yourself in frame");
    setIsGoodForm(false);
    phaseRef.current = "NEUTRAL";
    angleBuffer.current = [];
  }, [currentEx]);

  useEffect(() => {
    if (!hasPermission) requestPermission();
  }, [hasPermission]);

  if (!hasPermission) {
    return (
      <View style={styles.fallback}>
        <Text style={styles.fallbackText}>Camera permission required</Text>
        <TouchableOpacity onPress={requestPermission} style={styles.permBtn}>
          <Text style={styles.permBtnText}>Grant Permission</Text>
        </TouchableOpacity>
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

  const progress = Math.min(reps / repGoal, 1);

  return (
    <View style={styles.container}>
      <Camera
        style={StyleSheet.absoluteFill}
        device={device}
        isActive={true}
        frameProcessor={frameProcessor}
        pixelFormat="yuv"
      />

      {/* Top HUD */}
      <View style={styles.topHud}>
        <Text style={styles.exerciseName}>{EXERCISE_DATA[currentEx].name}</Text>
        <Text style={styles.angleText}>{currentAngle}°</Text>
      </View>

      {/* Rep counter + progress */}
      <View style={styles.repContainer}>
        <Text
          style={[
            styles.repCount,
            { color: isGoodForm ? "#22c55e" : "#00ffff" },
          ]}
        >
          {reps}
        </Text>
        {fromAssessment && (
          <>
            <Text style={styles.repLabel}>/ {repGoal} reps</Text>
            <View style={styles.progressBg}>
              <View
                style={[
                  styles.progressFill,
                  { width: `${progress * 100}%` as any },
                ]}
              />
            </View>
          </>
        )}
      </View>

      {/* Feedback */}
      <View
        style={[
          styles.feedbackPill,
          { borderColor: isGoodForm ? "#22c55e" : "rgba(255,255,255,0.3)" },
        ]}
      >
        <Text style={styles.feedbackText}>{feedback}</Text>
      </View>

      {/* Exercise selector — only shown in free mode (not from assessment) */}
      {!fromAssessment && (
        <View style={styles.menu}>
          {Object.keys(EXERCISE_DATA).map((key) => (
            <TouchableOpacity
              key={key}
              onPress={() => setCurrentEx(key)}
              style={[
                styles.menuBtn,
                currentEx === key && styles.menuBtnActive,
              ]}
            >
              <Text style={styles.menuBtnText}>{key.replace(/_/g, " ")}</Text>
            </TouchableOpacity>
          ))}
        </View>
      )}

      {/* End session button */}
      <TouchableOpacity
        style={styles.exitBtn}
        onPress={() =>
          router.replace({
            pathname: "/(tabs)/SessionSummaryScreen",
            params: { reps: String(reps), injury },
          })
        }
      >
        <Text style={styles.exitText}>End Session</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#000" },
  fallback: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#111",
    gap: 16,
  },
  fallbackText: { color: "#fff", fontSize: 16 },
  permBtn: {
    backgroundColor: "#0d9488",
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 12,
  },
  permBtnText: { color: "#fff", fontWeight: "600" },
  topHud: {
    position: "absolute",
    top: 56,
    left: 0,
    right: 0,
    alignItems: "center",
    gap: 4,
  },
  exerciseName: {
    color: "#fff",
    fontSize: 22,
    fontWeight: "800",
    textShadowColor: "rgba(0,0,0,0.8)",
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 8,
  },
  angleText: {
    color: "#00ffff",
    fontSize: 16,
    fontWeight: "600",
    textShadowColor: "rgba(0,0,0,0.8)",
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 6,
  },
  repContainer: {
    position: "absolute",
    top: 130,
    alignSelf: "center",
    alignItems: "center",
  },
  repCount: {
    fontSize: 96,
    fontWeight: "900",
    lineHeight: 100,
    textShadowColor: "rgba(0,0,0,0.5)",
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 5,
  },
  repLabel: {
    color: "rgba(255,255,255,0.7)",
    fontSize: 16,
    fontWeight: "600",
    marginTop: 4,
  },
  progressBg: {
    marginTop: 10,
    width: 180,
    height: 6,
    backgroundColor: "rgba(255,255,255,0.2)",
    borderRadius: 999,
    overflow: "hidden",
  },
  progressFill: {
    height: "100%",
    backgroundColor: "#22c55e",
    borderRadius: 999,
  },
  feedbackPill: {
    position: "absolute",
    bottom: 130,
    alignSelf: "center",
    backgroundColor: "rgba(0,0,0,0.8)",
    paddingHorizontal: 24,
    paddingVertical: 14,
    borderRadius: 30,
    borderWidth: 1.5,
  },
  feedbackText: {
    color: "#fff",
    fontSize: 17,
    fontWeight: "700",
    textAlign: "center",
  },
  menu: {
    position: "absolute",
    bottom: 190,
    left: 0,
    right: 0,
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "center",
    paddingHorizontal: 10,
  },
  menuBtn: {
    backgroundColor: "rgba(34,34,34,0.85)",
    paddingHorizontal: 12,
    paddingVertical: 10,
    margin: 4,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.1)",
  },
  menuBtnActive: { backgroundColor: "#007AFF", borderColor: "#3b82f6" },
  menuBtnText: { color: "#fff", fontSize: 11, fontWeight: "700" },
  exitBtn: {
    position: "absolute",
    bottom: 48,
    alignSelf: "center",
    backgroundColor: "rgba(239,68,68,0.85)",
    paddingHorizontal: 32,
    paddingVertical: 14,
    borderRadius: 20,
  },
  exitText: { color: "#fff", fontWeight: "700", fontSize: 16 },
});
