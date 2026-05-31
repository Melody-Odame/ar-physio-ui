//src/logic/PoseAdapter.ts
// src/logic/PoseAdapter.ts

export type MPPoint = {
  x: number;
  y: number;
  z?: number;
  visibility?: number;
};

export const MP_JOINTS = {
  nose: 0,
  leftShoulder: 11,
  rightShoulder: 12,
  leftElbow: 13,
  rightElbow: 14,
  leftWrist: 15,
  rightWrist: 16,
  leftHip: 23,
  rightHip: 24,
  leftKnee: 25,
  rightKnee: 26,
  leftAnkle: 27,
  rightAnkle: 28,
};

// Convert MediaPipe landmarks → your old “keypoints array style access”
export const normalizePose = (landmarks: MPPoint[]) => {
  if (!landmarks || landmarks.length < 33) return null;

  return {
    rightShoulder: landmarks[MP_JOINTS.rightShoulder],
    rightElbow: landmarks[MP_JOINTS.rightElbow],
    rightWrist: landmarks[MP_JOINTS.rightWrist],
    rightHip: landmarks[MP_JOINTS.rightHip],
    rightKnee: landmarks[MP_JOINTS.rightKnee],
    rightAnkle: landmarks[MP_JOINTS.rightAnkle],

    leftShoulder: landmarks[MP_JOINTS.leftShoulder],
    leftHip: landmarks[MP_JOINTS.leftHip],
  };
};