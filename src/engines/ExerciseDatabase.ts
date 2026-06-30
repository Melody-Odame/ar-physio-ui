//ExerciseDatabase.ts
export type ExercisePhase = 'START' | 'MOVING_TO_TARGET' | 'TARGET' | 'RETURNING';

export type JointConfig = {
  landmarks: [string, string, string]; // [pointA, vertex, pointC]
  startAngle: number;
  targetAngle: number;
  isAscending: boolean; // true = angle increases to reach target
};

export type ExerciseConfig = {
  id: string;
  name: string;
  joint: JointConfig;
  instruction: string;
  cameraHint: string;
  reps: {
    highPain: number;
    lowPain: number;
  };
  tolerance: {
    highPain: number;
    lowPain: number;
  };
  targetAngleOverride?: {
    highPain: number;
    lowPain: number;
  };
};

export const EXERCISE_DB: Record<string, ExerciseConfig> = {

  KNEE_EXTENSION: {
    id: 'KNEE_EXTENSION',
    name: 'Seated Knee Extension',
    joint: {
      landmarks: ['leftHip', 'leftKnee', 'leftAnkle'],
      startAngle: 90,
      targetAngle: 165,
      isAscending: true,
    },
    instruction: 'Sit on a chair. Slowly straighten your leg until it is fully extended, then lower it back down.',
    cameraHint: 'Place phone to your side so your full leg is visible.',
    reps: { highPain: 6, lowPain: 10 },
    tolerance: { highPain: 20, lowPain: 15 },
  },

  SHALLOW_SQUAT: {
    id: 'SHALLOW_SQUAT',
    name: 'Shallow Squat',
    joint: {
      landmarks: ['leftHip', 'leftKnee', 'leftAnkle'],
      startAngle: 170,
      targetAngle: 120,
      isAscending: false,
    },
    instruction: 'Stand with feet shoulder-width apart. Slowly bend your knees to a comfortable depth, then stand back up.',
    cameraHint: 'Place phone in front of you so your full body is visible.',
    reps: { highPain: 8, lowPain: 12 },
    tolerance: { highPain: 20, lowPain: 15 },
  },

  SHOULDER_ABDUCTION: {
    id: 'SHOULDER_ABDUCTION',
    name: 'Shoulder Abduction',
    joint: {
      landmarks: ['leftHip', 'leftShoulder', 'leftElbow'],
      startAngle: 10,
      targetAngle: 90,
      isAscending: true,
    },
    instruction: 'Stand straight. Slowly raise your arm out to the side. Stop at shoulder height for high pain, or raise fully for low pain.',
    cameraHint: 'Place phone in front of you so your upper body is visible.',
    reps: { highPain: 6, lowPain: 10 },
    tolerance: { highPain: 20, lowPain: 15 },
    targetAngleOverride: { highPain: 90, lowPain: 160 },
  },

  STANDING_HIP_FLEXION: {
    id: 'STANDING_HIP_FLEXION',
    name: 'Standing Hip Flexion',
    joint: {
      landmarks: ['leftShoulder', 'leftHip', 'leftKnee'],
      startAngle: 170,
      targetAngle: 90,
      isAscending: false,
    },
    instruction: 'Stand straight. Slowly lift your knee up toward your chest, then lower it back down.',
    cameraHint: 'Place phone in front of you so your full body is visible.',
    reps: { highPain: 6, lowPain: 10 },
    tolerance: { highPain: 20, lowPain: 15 },
  },

  REVERSE_LUNGE: {
    id: 'REVERSE_LUNGE',
    name: 'Reverse Lunge',
    joint: {
      landmarks: ['leftHip', 'leftKnee', 'leftAnkle'],
      startAngle: 170,
      targetAngle: 100,
      isAscending: false,
    },
    instruction: 'Stand straight. Step one foot back and lower your back knee toward the floor, then return to standing.',
    cameraHint: 'Place phone to your side so your full body is visible.',
    reps: { highPain: 6, lowPain: 10 },
    tolerance: { highPain: 20, lowPain: 15 },
  },

};

// Maps injury + pain level to exercise ID
export function getExerciseId(injury: string, painLevel: number): string {
  const high = painLevel >= 4;

  switch (injury.toLowerCase()) {
    case 'knee':
      return high ? 'KNEE_EXTENSION' : 'SHALLOW_SQUAT';
    case 'shoulder':
      return 'SHOULDER_ABDUCTION';
    case 'hip':
      return 'STANDING_HIP_FLEXION';
    case 'back':
      return 'REVERSE_LUNGE';
    default:
      return 'SHALLOW_SQUAT';
  }
}

// Returns rep goal adjusted for pain and age
export function getRepGoal(
  exercise: ExerciseConfig,
  painLevel: number,
  age: number
): number {
  const high = painLevel >= 4;
  let reps = high ? exercise.reps.highPain : exercise.reps.lowPain;

  // Age adjustment
  if (age > 65) {
    reps = Math.max(Math.round(reps * 0.65), 4);
  } else if (age >= 50) {
    reps = Math.max(Math.round(reps * 0.80), 5);
  }

  return reps;
}

// Returns tolerance adjusted for pain and age
export function getTolerance(
  exercise: ExerciseConfig,
  painLevel: number,
  age: number
): number {
  const high = painLevel >= 4;
  let tolerance = high
    ? exercise.tolerance.highPain
    : exercise.tolerance.lowPain;

  // Age adjustment — more forgiving
  if (age > 65) tolerance += 5;
  else if (age >= 50) tolerance += 3;

  return tolerance;
}

// Returns target angle adjusted for pain level (mainly for shoulder)
export function getTargetAngle(
  exercise: ExerciseConfig,
  painLevel: number
): number {
  const high = painLevel >= 4;
  if (exercise.targetAngleOverride) {
    return high
      ? exercise.targetAngleOverride.highPain
      : exercise.targetAngleOverride.lowPain;
  }
  return exercise.joint.targetAngle;
}