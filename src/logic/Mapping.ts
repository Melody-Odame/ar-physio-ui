//Mapping.ts
import {
  EXERCISE_DB,
  getExerciseId,
  getRepGoal,
  getTargetAngle,
  getTolerance,
} from "../engines/ExerciseDatabase";

export const AssessmentMapper = {
  getWorkoutPlan: (injury: string, painLevel: number, age: number) => {
    const exerciseId = getExerciseId(injury, painLevel);
    const exercise = EXERCISE_DB[exerciseId];

    if (!exercise) {
      return {
        exerciseId: "SHALLOW_SQUAT",
        targetAngle: 120,
        repGoal: 8,
        tolerance: 20,
        instructions: "Bend knees gently.",
      };
    }

    return {
      exerciseId: exercise.id,
      targetAngle: getTargetAngle(exercise, painLevel),
      repGoal: getRepGoal(exercise, painLevel, age),
      tolerance: getTolerance(exercise, painLevel, age),
      instructions: exercise.instruction,
      cameraHint: exercise.cameraHint,
    };
  },
};
