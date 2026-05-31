// PoseAnalyzer.ts

// =========================
// SAFE ANGLE CALCULATION
// =========================
const calculateAngle = (a: any, b: any, c: any): number | null => {
  if (!a || !b || !c) return null;

  const ab = { x: a.x - b.x, y: a.y - b.y };
  const cb = { x: c.x - b.x, y: c.y - b.y };

  const dot = ab.x * cb.x + ab.y * cb.y;
  const magAB = Math.sqrt(ab.x * ab.x + ab.y * ab.y);
  const magCB = Math.sqrt(cb.x * cb.x + cb.y * cb.y);

  if (magAB === 0 || magCB === 0) return null;

  let angle = Math.acos(dot / (magAB * magCB)) * (180 / Math.PI);

  return Math.round(angle);
};

// =========================
// ANGLE MAPPING PER EXERCISE
// =========================
export const getTargetAngleForExercise = (
  exerciseId: string,
  keypoints: any
): number | null => {
  if (!keypoints) return null;

  const id = exerciseId.toUpperCase();

  try {
    switch (id) {
      // LOWER BODY KINETICS
      case "SQUATS":
      case "LUNGES":
      case "KNEE_EXTENSION": {
        if (!keypoints.rightHip || !keypoints.rightKnee || !keypoints.rightAnkle)
          return null;

        return calculateAngle(
          keypoints.rightHip,
          keypoints.rightKnee,
          keypoints.rightAnkle
        );
      }

      // SHOULDER MOVEMENT
      case "SHOULDER_ABDUCTION": {
        if (!keypoints.rightHip || !keypoints.rightShoulder || !keypoints.rightElbow)
          return null;

        return calculateAngle(
          keypoints.rightHip,
          keypoints.rightShoulder,
          keypoints.rightElbow
        );
      }

      // HIP MOVEMENT
      case "HIP_ABDUCTION": {
        if (!keypoints.rightShoulder || !keypoints.rightHip || !keypoints.rightKnee)
          return null;

        return calculateAngle(
          keypoints.rightShoulder,
          keypoints.rightHip,
          keypoints.rightKnee
        );
      }

      default:
        return null;
    }
  } catch (error) {
    console.error("Angle calculation error:", error);
    return null;
  }
};

// =========================
// SAFETY CHECK SYSTEM
// =========================
export const checkSafety = (
  exerciseId: string,
  keypoints: any
): string | null => {
  if (!keypoints) return "Waiting for tracking...";

  const id = exerciseId.toUpperCase();

  switch (id) {
    // =========================
    // LOWER BODY SAFETY
    // =========================
    case "SQUATS":
    case "LUNGES": {
      const { rightHip, rightKnee, rightAnkle } = keypoints;

      if (!rightHip || !rightKnee || !rightAnkle)
        return "Align your lower body";

      // knee tracking stability (side drift)
      const kneeDrift = Math.abs(rightKnee.x - rightAnkle.x);

      // hip-knee alignment
      const hipDrift = Math.abs(rightHip.x - rightKnee.x);

      if (kneeDrift > 0.12) return "Keep knees aligned";
      if (hipDrift > 0.18) return "Stabilize your hips";

      break;
    }

    // =========================
    // SHOULDER SAFETY
    // =========================
    case "SHOULDER_ABDUCTION": {
      const { rightShoulder, rightElbow } = keypoints;

      if (!rightShoulder || !rightElbow)
        return "Align your arm properly";

      // MediaPipe: Y decreases when going up
      const armRaise = rightElbow.y - rightShoulder.y;

      if (armRaise < -0.28) {
        return "Do not raise above shoulder level";
      }

      break;
    }

    // =========================
    // HIP CONTROL SAFETY
    // =========================
    case "HIP_ABDUCTION": {
      const { rightHip, rightKnee } = keypoints;

      if (!rightHip || !rightKnee)
        return "Align lower body";

      const lateralDrift = Math.abs(rightHip.x - rightKnee.x);

      if (lateralDrift > 0.2) {
        return "Control hip movement";
      }

      break;
    }
  }

  return null;
};