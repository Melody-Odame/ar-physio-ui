import React, { useEffect, useRef } from 'react';
import { View } from 'react-native';
import { GLView } from 'expo-gl';
import { Renderer } from 'expo-three';
import * as THREE from 'three';

// 1. ADD THE INTERFACE TO FIX THE TYPESCRIPT ERROR
interface InstructorProps {
  exercise: string | string[];
}

export default function Instructor3D({ exercise }: InstructorProps) {
  const requestRef = useRef<number>();
  
  // Clean the exercise prop to ensure it's a string
  const currentEx = Array.isArray(exercise) ? exercise[0] : exercise;

  const onContextCreate = async (gl: any) => {
    const scene = new THREE.Scene();
    
    const camera = new THREE.PerspectiveCamera(
      75, 
      gl.drawingBufferWidth / gl.drawingBufferHeight, 
      0.1, 
      1000
    );
    camera.position.z = 2.5; 
    camera.position.y = 0; 

    const renderer = new Renderer({ gl });

    const ambientLight = new THREE.AmbientLight(0xffffff, 1.2);
    scene.add(ambientLight);

    // --- 3D GEOMETRY ---
    // Upper Part (Thigh / Upper Arm)
    const upperGeom = new THREE.CylinderGeometry(0.35, 0.35, 1.2);
    const upperMat = new THREE.MeshPhongMaterial({ color: 0x0d9488 });
    const upperPart = new THREE.Mesh(upperGeom, upperMat);
    scene.add(upperPart);

    // Pivot Point (The "Joint")
    const jointPivot = new THREE.Group();
    jointPivot.position.y = -0.6; 
    upperPart.add(jointPivot);

    // Lower Part (Lower Leg / Forearm)
    const lowerGeom = new THREE.CylinderGeometry(0.3, 0.25, 1.2);
    const lowerMat = new THREE.MeshPhongMaterial({ color: 0x14b8a6 });
    const lowerPart = new THREE.Mesh(lowerGeom, lowerMat);
    lowerPart.position.y = -0.6; 
    jointPivot.add(lowerPart);

    const render = () => {
      const time = Date.now() * 0.003;
      const move = (Math.sin(time) + 1) / 2; // Smooth 0 to 1 loop

      // 2. DYNAMIC ANIMATION SWITCH
      switch (currentEx) {
        case "Back": // Squat logic
          upperPart.position.y = move * 0.5; // Up and down motion
          jointPivot.rotation.x = move * (Math.PI / 2.5); // Knee bend
          break;
          
        case "Shoulder": // Arm Curl logic
          upperPart.rotation.z = Math.PI; // Flip arm for curl
          jointPivot.rotation.x = -move * (Math.PI / 1.5); // Elbow bend
          break;

        case "Neck": // Side tilt logic
          upperPart.rotation.z = (Math.sin(time) * 0.5); // Neck tilting
          jointPivot.rotation.x = 0;
          break;

        case "Hip": // Side leg lift
          jointPivot.rotation.z = move * (Math.PI / 4); // Lift leg out to side
          break;

        case "Knee":
        default: // Standard Knee Extension
          jointPivot.rotation.x = move * (Math.PI / 2.2); 
          break;
      }

      (renderer as any).render(scene, camera);
      gl.endFrameEXP();
      requestRef.current = requestAnimationFrame(render);
    };

    render();
  };

  useEffect(() => {
    return () => {
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
    };
  }, [currentEx]); // Restart animation if exercise changes

  return (
    <View style={{ 
      width: 140, 
      height: 200, 
      borderRadius: 20, 
      overflow: 'hidden', 
      backgroundColor: 'rgba(0,0,0,0.6)', 
      borderWidth: 2,
      borderColor: '#0d9488' 
    }}>
      <GLView style={{ flex: 1 }} onContextCreate={onContextCreate} />
    </View>
  );
}