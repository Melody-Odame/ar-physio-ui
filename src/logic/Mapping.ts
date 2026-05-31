//src/engines/Mapping.ts


const PLAN_CONFIG = {
  knee: {
    highPain: { id: 'KNEE_EXTENSION', angle: 170, reps: 8, instr: "Sit upright, extend slowly." },
    lowPain: { id: 'SQUATS', angle: 90, reps: 12, instr: "Lower hips slowly, weight on heels." }
  },
  shoulder: {
    highPain: { id: 'SHOULDER_ABDUCTION', angle: 90, reps: 8, instr: "Raise arm halfway. Stop if pinching." },
    lowPain: { id: 'SHOULDER_ABDUCTION', angle: 160, reps: 12, instr: "Raise arm to full range. Keep steady." }
  },
  hip: {
    highPain: { id: 'HIP_ABDUCTION', angle: 30, reps: 8, instr: "Lift leg gently to the side." },
    lowPain: { id: 'HIP_ABDUCTION', angle: 45, reps: 15, instr: "Stand tall, controlled leg lift." }
  },
  back: {
    highPain: { id: 'REVERSE_LUNGE', angle: 120, reps: 6, instr: "Gentle step back, focus on balance." },
    lowPain: { id: 'REVERSE_LUNGE', angle: 90, reps: 10, instr: "Deep lunge, keep chest upright." }
  }
};

export const AssessmentMapper = {
  getWorkoutPlan: (injury: string, pain: number, age: number) => {
    const injuryKey = injury.toLowerCase().replace(/\s+/g, '');
    const config = (PLAN_CONFIG as any)[injuryKey];

    // Fallback for unknown inputs
    if (!config) {
      return { exerciseId: 'GENERAL_STRETCH', targetAngle: 180, repGoal: 5, instructions: "Move gently." };
    }

    // Determine intensity based on pain
    const intensity = pain >= 4 ? 'highPain' : 'lowPain';
    const selected = config[intensity];

    // Age-based modification: Reduce rep count for older patients
    const ageAdjustedReps = age > 65 ? Math.max(selected.reps - 4, 4) : selected.reps;

    return {
      exerciseId: selected.id,
      targetAngle: selected.angle,
      repGoal: ageAdjustedReps,
      instructions: selected.instr
    };
  }
};