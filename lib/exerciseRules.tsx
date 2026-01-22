export interface ExerciseRule {
  id: string;
  title: string;
  injury: string;
  description: string;
  duration: number; 
  reps: number;
}

export const exerciseMap: Record<string, ExerciseRule> = {
  knee: {
    id: 'knee_basic',
    title: 'Knee Mobility Routine',
    injury: 'knee',
    description: 'A gentle routine to improve knee movement and reduce stiffness.',
    duration: 10,
    reps: 15,
  },
  back: {
    id: 'back_basic',
    title: 'Lower Back Stretch',
    injury: 'back',
    description: 'Light stretches to reduce lower back tension.',
    duration: 8,
    reps: 12,
  },
  shoulder: {
    id: 'shoulder_basic',
    title: 'Shoulder Mobility',
    injury: 'shoulder',
    description: 'Controlled movements to restore shoulder range of motion.',
    duration: 9,
    reps: 14,
  },
   hip: {
    id: 'hip_basic',
    title: 'Hip Flexibility Flow',
    injury: 'hip',
    description: 'Simple hip movements to improve flexibility and stability.',
    duration: 10,
    reps: 16,
  },

  neck: {
    id: 'neck_basic',
    title: 'Neck Relief Routine',
    injury: 'neck',
    description: 'Gentle neck motions to ease tension and improve mobility.',
    duration: 6,
    reps: 10,
  },
};

export function getExercise(injury: string | string[] | undefined): ExerciseRule | null {
  if (!injury || typeof injury !== 'string') return null;
  return exerciseMap[injury.toLowerCase().trim()] || null;
}