import React, { useState } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Camera, useCameraDevice, useCameraPermission } from 'react-native-vision-camera';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, useGLTF } from '@react-three/drei';

export default function ExerciseScreen() {
  const { hasPermission, requestPermission } = useCameraPermission();
  const device = useCameraDevice('front');
  const [feedback] = useState("Camera + 3D Model Test");

  if (!hasPermission) {
    requestPermission();
    return <View style={styles.center}><Text>Requesting Camera...</Text></View>;
  }

  if (!device) {
    return <View style={styles.center}><Text>No Front Camera</Text></View>;
  }

  return (
    <View style={styles.container}>
      <Camera style={StyleSheet.absoluteFill} device={device} isActive={true} />

      <View style={styles.avatarContainer}>
        <Canvas style={styles.canvas} camera={{ position: [0, 1.5, 4] }}>
          <ambientLight intensity={0.8} />
          <pointLight position={[5, 5, 5]} />
          <Model />
          <OrbitControls enablePan={false} enableZoom={true} />
        </Canvas>
      </View>

      <View style={styles.uiOverlay}>
        <Text style={styles.title}>AR Physiotherapy Test</Text>
        <Text style={styles.feedback}>{feedback}</Text>
      </View>
    </View>
  );
}

function Model() {
  const gltf = useGLTF(require('../../assets/model/model.glb'));
  const scene = Array.isArray(gltf) ? gltf[0].scene : gltf.scene;
  return <primitive object={scene} scale={1.5} position={[0, -1.5, 0]} />;
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000' },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#111' },
  avatarContainer: {
    position: 'absolute',
    bottom: 40,
    right: 16,
    width: 200,
    height: 280,
    backgroundColor: 'rgba(0,0,0,0.8)',
    borderRadius: 20,
    overflow: 'hidden',
  },
  canvas: { flex: 1 },
  uiOverlay: {
    position: 'absolute',
    top: 60,
    left: 20,
    right: 20,
    backgroundColor: 'rgba(0,0,0,0.85)',
    padding: 20,
    borderRadius: 16,
    alignItems: 'center',
  },
  title: { color: 'white', fontSize: 24, fontWeight: 'bold' },
  feedback: { color: '#22c55e', fontSize: 18, marginTop: 10 },
});