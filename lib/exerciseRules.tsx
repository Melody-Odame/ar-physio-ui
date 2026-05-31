// lib/exerciseRules.ts

export const getExercise = (injury: string, painLevel: number) => {
  const cleanInjury = injury.toLowerCase().trim();

  // Mapping Logic
  if (cleanInjury.includes('knee')) {
    // If pain is high (4-5), do gentle seated extension. 
    // If pain is low (1-3), do standing lunges or squats.
    if (painLevel > 3) {
      return {
        id: 'KNEE_EXTENSION',
        title: 'Seated Knee Extension',
        targetAngle: 170, // Aim for nearly straight
        repGoal: 10,
        instructions: 'Sit tall and slowly straighten your leg.'
      };
    } else {
      return {
        id: 'LUNGES',
        title: 'Forward Lunges',
        targetAngle: 90, // Aim for 90 degree bend
        repGoal: 8,
        instructions: 'Step forward and lower your hips until both knees are bent at 90 degrees.'
      };
    }
  }

  if (cleanInjury.includes('shoulder')) {
    return {
      id: 'SHOULDER_ABDUCTION',
      title: 'Shoulder Abduction',
      // If pain is high, reduce the target height to 90 degrees
      targetAngle: painLevel > 3 ? 90 : 150,
      repGoal: 12,
      instructions: 'Lift your arm out to the side slowly.'
    };
  }

  if (cleanInjury.includes('back') || cleanInjury.includes('hip')) {
    if (painLevel > 3) {
      return {
        id: 'HIP_ABDUCTION',
        title: 'Side-Lying Hip Abduction',
        targetAngle: 45,
        repGoal: 10,
        instructions: 'Lift your top leg toward the ceiling while keeping it straight.'
      };
    } else {
      return {
        id: 'SQUATS',
        title: 'Bodyweight Squats',
        targetAngle: 100, // Thighs parallel to floor
        repGoal: 15,
        instructions: 'Lower your hips as if sitting in a chair, then stand back up.'
      };
    }
  }

  return null;
};