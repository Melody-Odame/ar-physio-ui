//ExerciseScreen.tsx
import React, { useEffect, useRef, useState } from 'react';
import { View, StyleSheet, Text, TouchableOpacity } from 'react-native';
import {
  Camera,
  useCameraDevice,
  useCameraPermission,
  useFrameProcessor,
} from 'react-native-vision-camera';
import { usePoseLandmarksPlugin } from 'vision-camera-pose-landmarks-plugin';
import { runOnJS } from 'react-native-reanimated';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { EXERCISE_DB } from '../../src/engines/ExerciseDatabase';
import { calculateAngle, smoothAngle, extractLandmarks } from '../../src/engines/AngleEngine';
import { RepEngine, RepEngineState } from '../../src/engines/RepEngine';

export default function ExerciseScreen() {
  const { hasPermission, requestPermission } = useCameraPermission();
  const device = useCameraDevice('front');
  const router = useRouter();
  const params = useLocalSearchParams();

  const exerciseId = (params.exerciseId as string) || 'SHALLOW_SQUAT';
  const repGoal = Number(params.repGoal) || 10;
  const targetAngle = Number(params.targetAngle) || 120;
  const tolerance = Number(params.tolerance) || 15;
  const injury = (params.injury as string) || 'General';

  const exercise = EXERCISE_DB[exerciseId];

  const { detectPoseLandmarks } = usePoseLandmarksPlugin();
  const angleBuffer = useRef<number[]>([]);
  const engineRef = useRef(
    new RepEngine({
      startAngle: exercise?.joint.startAngle ?? 170,
      targetAngle,
      isAscending: exercise?.joint.isAscending ?? false,
      tolerance,
      repGoal,
    })
  );

  const [engineState, setEngineState] = useState<RepEngineState>({
    phase: 'WAITING',
    reps: 0,
    feedback: 'Position yourself in frame',
    isGoodForm: false,
    angleDisplay: '--',
  });
  const [poseDetected, setPoseDetected] = useState(false);

  useEffect(() => {
    if (!hasPermission) requestPermission();
  }, [hasPermission]);

  // Check if rep goal reached
  useEffect(() => {
    if (engineState.reps >= repGoal) {
      router.replace({
        pathname: '/(tabs)/SessionSummaryScreen',
        params: { reps: String(engineState.reps), injury },
      });
    }
  }, [engineState.reps]);

  useEffect(() => {
  if (exercise) {
    engineRef.current = new RepEngine({
      startAngle: exercise.joint.startAngle,
      targetAngle,
      isAscending: exercise.joint.isAscending,
      tolerance,
      repGoal,
    });
    engineRef.current.reset();
  }
}, [exerciseId, targetAngle, repGoal, tolerance]);

  const handlePose = (pose: any) => {
    if (!exercise) return;

    const landmarks = extractLandmarks(pose, exercise.joint.landmarks);
    if (!landmarks) {
      setPoseDetected(false);
      return;
    }

    const [a, b, c] = landmarks;
    const rawAngle = calculateAngle(a, b, c);

    if (rawAngle === null) {
      setPoseDetected(false);
      return;
    }

    setPoseDetected(true);
    const smoothed = smoothAngle(rawAngle, angleBuffer.current);
    const state = engineRef.current.update(smoothed);
    setEngineState(state);
  };

  const handleNoPose = () => {
    setPoseDetected(false);
    setEngineState((prev) => ({
      ...prev,
      feedback: 'No person detected — step back',
      isGoodForm: false,
    }));
  };

  const frameProcessor = useFrameProcessor((frame) => {
    'worklet';
    try {
      const poses = detectPoseLandmarks(frame);
      if (!poses || poses.length === 0) {
        runOnJS(handleNoPose)();
        return;
      }
      runOnJS(handlePose)(poses[0]);
    } catch (_) {}
  }, [detectPoseLandmarks]);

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

  if (!exercise) {
    return (
      <View style={styles.fallback}>
        <Text style={styles.fallbackText}>Exercise not found</Text>
      </View>
    );
  }

  const progress = Math.min(engineState.reps / repGoal, 1);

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
        <Text style={styles.exerciseName}>{exercise.name}</Text>
        {poseDetected && (
          <Text style={styles.angleText}>{engineState.angleDisplay}</Text>
        )}
      </View>

      {/* Rep counter */}
      <View style={styles.repContainer}>
        <Text style={[
          styles.repCount,
          { color: engineState.isGoodForm ? '#22c55e' : '#00ffff' }
        ]}>
          {engineState.reps}
        </Text>
        <Text style={styles.repLabel}>/ {repGoal} reps</Text>
        <View style={styles.progressBg}>
          <View style={[
            styles.progressFill,
            { width: `${progress * 100}%` as any }
          ]} />
        </View>
      </View>

      {/* No pose indicator */}
      {!poseDetected && (
        <View style={styles.noposePill}>
          <Text style={styles.noposeText}>👤 Looking for you...</Text>
        </View>
      )}

      {/* Feedback */}
      <View style={[
        styles.feedbackPill,
        { borderColor: engineState.isGoodForm ? '#22c55e' : 'rgba(255,255,255,0.3)' }
      ]}>
        <Text style={styles.feedbackText}>{engineState.feedback}</Text>
      </View>

      {/* Phase indicator */}
      <View style={styles.phasePill}>
        <Text style={styles.phaseText}>{engineState.phase.replace(/_/g, ' ')}</Text>
      </View>

      {/* End session */}
      <TouchableOpacity
        style={styles.exitBtn}
        onPress={() =>
          router.replace({
            pathname: '/(tabs)/SessionSummaryScreen',
            params: { reps: String(engineState.reps), injury },
          })
        }
      >
        <Text style={styles.exitText}>End Session</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000' },
  fallback: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#111', gap: 16 },
  fallbackText: { color: '#fff', fontSize: 16 },
  permBtn: { backgroundColor: '#0d9488', paddingHorizontal: 24, paddingVertical: 12, borderRadius: 12 },
  permBtnText: { color: '#fff', fontWeight: '600' },
  topHud: { position: 'absolute', top: 56, left: 0, right: 0, alignItems: 'center', gap: 4 },
  exerciseName: {
    color: '#fff', fontSize: 20, fontWeight: '800',
    textShadowColor: 'rgba(0,0,0,0.8)', textShadowOffset: { width: 0, height: 1 }, textShadowRadius: 8,
  },
  angleText: {
    color: '#00ffff', fontSize: 18, fontWeight: '700',
    textShadowColor: 'rgba(0,0,0,0.8)', textShadowOffset: { width: 0, height: 1 }, textShadowRadius: 6,
  },
  repContainer: { position: 'absolute', top: 120, alignSelf: 'center', alignItems: 'center' },
  repCount: {
    fontSize: 96, fontWeight: '900', lineHeight: 100,
    textShadowColor: 'rgba(0,0,0,0.5)', textShadowOffset: { width: 0, height: 1 }, textShadowRadius: 5,
  },
  repLabel: { color: 'rgba(255,255,255,0.7)', fontSize: 16, fontWeight: '600', marginTop: 4 },
  progressBg: {
    marginTop: 10, width: 180, height: 6,
    backgroundColor: 'rgba(255,255,255,0.2)', borderRadius: 999, overflow: 'hidden',
  },
  progressFill: { height: '100%', backgroundColor: '#22c55e', borderRadius: 999 },
  noposePill: {
    position: 'absolute', top: '45%', alignSelf: 'center',
    backgroundColor: 'rgba(0,0,0,0.7)', paddingHorizontal: 20, paddingVertical: 10,
    borderRadius: 20,
  },
  noposeText: { color: '#fff', fontSize: 16 },
  feedbackPill: {
    position: 'absolute', bottom: 140, alignSelf: 'center',
    backgroundColor: 'rgba(0,0,0,0.8)', paddingHorizontal: 24, paddingVertical: 14,
    borderRadius: 30, borderWidth: 1.5, maxWidth: '85%',
  },
  feedbackText: { color: '#fff', fontSize: 16, fontWeight: '700', textAlign: 'center' },
  phasePill: {
    position: 'absolute', bottom: 100, alignSelf: 'center',
    backgroundColor: 'rgba(13,148,136,0.8)', paddingHorizontal: 16, paddingVertical: 6,
    borderRadius: 20,
  },
  phaseText: { color: '#fff', fontSize: 12, fontWeight: '600' },
  exitBtn: {
    position: 'absolute', bottom: 40, alignSelf: 'center',
    backgroundColor: 'rgba(239,68,68,0.85)', paddingHorizontal: 32, paddingVertical: 14,
    borderRadius: 20,
  },
  exitText: { color: '#fff', fontWeight: '700', fontSize: 16 },
});