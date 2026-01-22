import React, { useEffect, useRef, useState } from "react";
import { View, Text, StyleSheet, TouchableOpacity, SafeAreaView, Dimensions } from "react-native";
import { CameraView, useCameraPermissions } from "expo-camera";
import { useRouter, useLocalSearchParams } from 'expo-router';
import * as tf from "@tensorflow/tfjs";
import "@tensorflow/tfjs-react-native";
import * as posenet from "@tensorflow-models/posenet";
import { Ionicons } from "@expo/vector-icons";
import Instructor3D from '../../components/Instructor3D';
import Svg, { Circle } from 'react-native-svg';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

const EXERCISE_CONFIGS: Record<string, any> = {
  "Knee": { vertex: "Knee", p1: "Hip", p2: "Ankle", targetAngle: 170, restAngle: 120, isFlexion: false },
  "Back": { vertex: "Knee", p1: "Hip", p2: "Ankle", targetAngle: 100, restAngle: 160, isFlexion: true },
  "Shoulder": { vertex: "Elbow", p1: "Shoulder", p2: "Wrist", targetAngle: 50, restAngle: 150, isFlexion: true },
  "Hip": { vertex: "Hip", p1: "Shoulder", p2: "Ankle", targetAngle: 145, restAngle: 175, isFlexion: true },
  "Neck": { vertex: "Shoulder", p1: "Ear", p2: "Elbow", targetAngle: 45, restAngle: 10, isFlexion: true }
};

const calculateAngle = (p1: any, vertex: any, p2: any) => {
    const v1 = { x: p1.x - vertex.x, y: p1.y - vertex.y };
    const v2 = { x: p2.x - vertex.x, y: p2.y - vertex.y };
    const dotProduct = (v1.x * v2.x) + (v1.y * v2.y);
    const mag1 = Math.sqrt(v1.x * v1.x + v1.y * v1.y);
    const mag2 = Math.sqrt(v2.x * v2.x + v2.y * v2.y);
    return Math.acos(dotProduct / (mag1 * mag2)) * (180 / Math.PI);
};

export default function ExerciseScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const [permission, requestPermission] = useCameraPermissions();
  const [currentPose, setCurrentPose] = useState<posenet.Pose | null>(null);
  
  const [feedback, setFeedback] = useState<string>("Loading AI Engine...");
  const [repCount, setRepCount] = useState<number>(0);
  const [holdTimer, setHoldTimer] = useState<number>(0);
  const [phase, setPhase] = useState<"bent" | "straight">("bent");
  const [isModelReady, setIsModelReady] = useState<boolean>(false);

  const cameraRef = useRef<any>(null);
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const posenetRef = useRef<posenet.PoseNet | null>(null);
  const isProcessing = useRef(false);

  useEffect(() => {
    async function setupAI() {
      try {
        await tf.ready();
        const net = await posenet.load({
          architecture: 'MobileNetV1',
          outputStride: 16,
          inputResolution: { width: 257, height: 200 },
          multiplier: 0.5 
        });
        posenetRef.current = net;
        setIsModelReady(true);
        setFeedback("AI Ready! Position your body.");
      } catch (err) {
        setFeedback("AI Error. Please restart.");
      }
    }
    setupAI();
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, []);

  useEffect(() => {
    if (!isModelReady || !posenetRef.current) return;

    const interval = setInterval(async () => {
      if (isProcessing.current || !cameraRef.current) return;

      try {
        isProcessing.current = true;
        const photo = await cameraRef.current.takeSnapshotAsync({ quality: 0.1, base64: true });
        const imageData = tf.util.encodeString(photo.base64, 'base64');
        const imageBuffer = new Uint8Array(imageData.buffer);
        const imageTensor = tf.browser.fromPixels({ data: imageBuffer, width: 200, height: 200 } as any);

        if (!posenetRef.current) return;
        const pose = await posenetRef.current.estimateSinglePose(imageTensor, { flipHorizontal: true });
        setCurrentPose(pose);

        const injuryType = (params.injury as string) || "Knee";
        const config = EXERCISE_CONFIGS[injuryType];

        const getPart = (name: string) => 
          pose.keypoints.find(k => k.part === `left${name}`) || 
          pose.keypoints.find(k => k.part === `right${name}`);

        const pt1 = getPart(config.p1);
        const vtx = getPart(config.vertex);
        const pt2 = getPart(config.p2);

        if (pt1 && vtx && pt2 && pt1.score > 0.5 && vtx.score > 0.5 && pt2.score > 0.5) {
          const angle = calculateAngle(pt1.position, vtx.position, pt2.position);
          
          if (config.isFlexion) {
            if (angle < config.targetAngle && phase === "straight") {
                setPhase("bent");
                startHoldTimer();
            } else if (angle > config.restAngle && phase === "bent") {
                setPhase("straight");
                setFeedback("Repeat!");
            }
          } else {
            if (angle > config.targetAngle && phase === "bent") {
                setPhase("straight");
                startHoldTimer();
            } else if (angle < config.restAngle && phase === "straight") {
                setPhase("bent");
                setFeedback("Move into position.");
            }
          }
        }
        imageTensor.dispose();
        isProcessing.current = false;
      } catch (err) {
        isProcessing.current = false;
      }
    }, 500);

    return () => clearInterval(interval);
  }, [isModelReady, phase]);

  const startHoldTimer = () => {
    if (timerRef.current) clearInterval(timerRef.current);
    let timeLeft = 3;
    setHoldTimer(timeLeft);
    setFeedback("HOLD IT!");
    timerRef.current = setInterval(() => {
      timeLeft -= 1;
      setHoldTimer(timeLeft);
      if (timeLeft <= 0) {
        clearInterval(timerRef.current!);
        setRepCount((prev) => prev + 1);
        setFeedback("Great! Relax.");
        setHoldTimer(0);
      }
    }, 1000);
  };

  const handleFinish = () => {
    router.replace({
      pathname: '/SessionSummaryScreen',
      params: { reps: repCount, injury: params.injury }
    });
  };

  if (!permission?.granted) {
    return (
      <View style={styles.center}>
        <TouchableOpacity style={styles.btn} onPress={requestPermission}><Text style={styles.btnText}>Enable Camera</Text></TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <CameraView ref={cameraRef} style={styles.camera} facing="front">
        <Svg style={StyleSheet.absoluteFill}>
          {currentPose && currentPose.keypoints.map((kp, i) => {
            if (kp.score > 0.5) {
              return <Circle key={i} cx={kp.position.x * (SCREEN_WIDTH / 200)} cy={kp.position.y * (SCREEN_HEIGHT / 200)} r="6" fill="#0d9488" />;
            }
            return null;
          })}
        </Svg>

        <SafeAreaView style={styles.overlay}>
          <View style={styles.topBar}>
            <TouchableOpacity onPress={() => router.back()}><Ionicons name="close" size={28} color="white" /></TouchableOpacity>
            {!isModelReady && <Text style={styles.loadingText}>AI Loading...</Text>}
          </View>

          <View style={styles.instructorContainer}>
            {/* Added the injury prop here */}
            <Instructor3D exercise={params.injury || "Knee"} />
          </View>

          <View style={styles.statsRow}>
            <View style={styles.statBox}>
              <Text style={styles.statLabel}>REPS</Text>
              <Text style={styles.statValue}>{repCount}</Text>
            </View>
            {holdTimer > 0 && (
              <View style={[styles.statBox, styles.timerBox]}>
                <Text style={styles.statLabel}>HOLD</Text>
                <Text style={styles.statValue}>{holdTimer}s</Text>
              </View>
            )}
          </View>

          <View style={styles.bottomControls}>
            <View style={styles.feedbackBox}><Text style={styles.feedbackText}>{feedback}</Text></View>
            <TouchableOpacity style={styles.finishBtn} onPress={handleFinish}><Text style={styles.finishBtnText}>FINISH</Text></TouchableOpacity>
          </View>
        </SafeAreaView>
      </CameraView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#000" },
  camera: { flex: 1 },
  overlay: { flex: 1, padding: 20 },
  center: { flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: "#000" },
  topBar: { flexDirection: 'row', justifyContent: 'space-between' },
  loadingText: { color: '#fbbf24', fontWeight: 'bold' },
  instructorContainer: { position: 'absolute', top: 100, right: 20, zIndex: 10, width: 120, height: 120 },
  statsRow: { flexDirection: "row", justifyContent: "center", gap: 20, marginTop: 'auto', marginBottom: 20 },
  statBox: { alignItems: "center", backgroundColor: "rgba(0,0,0,0.7)", padding: 15, borderRadius: 20, minWidth: 100 },
  timerBox: { borderColor: "#fbbf24", borderWidth: 2 },
  statLabel: { color: "#9ca3af", fontSize: 12 },
  statValue: { color: "#fff", fontSize: 40, fontWeight: "900" },
  bottomControls: { gap: 15, marginBottom: 20 },
  feedbackBox: { backgroundColor: "rgba(255,255,255,0.9)", padding: 20, borderRadius: 20 },
  feedbackText: { color: "#111827", fontSize: 18, fontWeight: "700", textAlign: "center" },
  finishBtn: { backgroundColor: "#0d9488", padding: 20, borderRadius: 20, alignItems: "center" },
  finishBtnText: { color: "white", fontWeight: "bold" },
  btn: { backgroundColor: "#0d9488", padding: 15, borderRadius: 12 },
  btnText: { color: "white", fontWeight: "bold" }
});