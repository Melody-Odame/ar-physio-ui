import React, { useEffect, useRef, useState } from "react";
import { Text, View, StyleSheet } from "react-native";
import { CameraView, useCameraPermissions } from "expo-camera";
import * as tf from "@tensorflow/tfjs";
import "@tensorflow/tfjs-react-native";
import * as posedetection from "@tensorflow-models/pose-detection";

let detector: posedetection.PoseDetector;

export default function App() {
  const cameraRef = useRef<CameraView>(null);

  const [ready, setReady] = useState(false);
  const [status, setStatus] = useState("Initializing...");
  const [keypoints, setKeypoints] = useState<
    { x: number; y: number; score?: number }[]
  >([]);

  const [permission, requestPermission] = useCameraPermissions();

  useEffect(() => {
    (async () => {
      if (!permission) return;

      if (!permission.granted) {
        const p = await requestPermission();
        if (!p.granted) {
          setStatus("Camera permission denied");
          return;
        }
      }

      await tf.ready();

      detector = await posedetection.createDetector(
        posedetection.SupportedModels.MoveNet,
        { modelType: posedetection.movenet.modelType.SINGLEPOSE_LIGHTNING }
      );

      setReady(true);
      setStatus("MoveNet Ready");
    })();
  }, [permission]);

  async function runPoseDetection() {
    if (!cameraRef.current || !detector) return;

    setStatus("Detecting...");

    const photo = await cameraRef.current.takePictureAsync({
      skipProcessing: true,
    });

    const imageTensor = tf.browser.fromPixels(photo as any);
    const poses = await detector.estimatePoses(imageTensor);

    if (poses.length > 0) {
      const pts = poses[0].keypoints
        .filter((k) => (k.score ?? 0) > 0.4)
        .map((k) => ({ x: k.x, y: k.y, score: k.score }));
      setKeypoints(pts);
      setStatus("Pose captured");
    } else {
      setKeypoints([]);
      setStatus("No pose found");
    }

    tf.dispose(imageTensor);
  }

  if (!ready) {
    return (
      <View style={styles.center}>
        <Text>{status}</Text>
      </View>
    );
  }

  return (
    <View style={{ flex: 1 }}>
      <CameraView style={{ flex: 1 }} ref={cameraRef} />

      {/* Pose Overlay */}
      <View style={StyleSheet.absoluteFill} pointerEvents="none">
        {keypoints.map((p, i) => (
          <View
            key={i}
            style={[
              styles.dot,
              { left: p.x - 4, top: p.y - 4 },
            ]}
          />
        ))}
      </View>

      {/* HUD */}
      <View style={styles.overlay}>
        <Text style={styles.text}>{status}</Text>
        <Text style={styles.text}>Points: {keypoints.length}</Text>
        <Text onPress={runPoseDetection} style={styles.button}>
          Capture Pose
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  overlay: {
    position: "absolute",
    top: 40,
    left: 20,
    backgroundColor: "rgba(0,0,0,0.6)",
    padding: 12,
    borderRadius: 8,
  },
  text: {
    color: "white",
  },
  button: {
    marginTop: 10,
    color: "cyan",
    fontSize: 16,
  },
  dot: {
    position: "absolute",
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: "cyan",
  },
});
