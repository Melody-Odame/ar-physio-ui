// src/engines/PoseEngine.ts

export type Point = { x: number; y: number };

export const PoseEngine = {
  /**
   * Calculates the angle between three points (a, b, c) where b is the vertex.
   */
  calculateAngle: (a: Point, b: Point, c: Point): number => {
    const radians =
      Math.atan2(c.y - b.y, c.x - b.x) -
      Math.atan2(a.y - b.y, a.x - b.x);

    let angle = Math.abs((radians * 180) / Math.PI);

    // Ensure we always get the interior angle
    if (angle > 180) angle = 360 - angle;

    return Math.round(angle);
  },

  /**
   * Provides real-time feedback based on how close the user is to their goal.
   * @param currentAngle The current angle from MoveNet
   * @param targetAngle The goal angle from the user's Assessment Plan
   */
  getDynamicFeedback: (currentAngle: number, targetAngle: number, direction: "greater" | "less") => {
    const diff = Math.abs(currentAngle - targetAngle);

    if (direction === "greater") {
      if (currentAngle >= targetAngle) return "Goal reached! Hold it... ✅";
      if (diff < 20) return "Almost there, push a bit more! 💪";
      return "Keep moving... 🔄";
    } else {
      // For Squats/Lunges where you want a LOWER angle
      if (currentAngle <= targetAngle) return "Great depth! Now stand up. ✅";
      if (diff < 20) return "A bit lower... 📉";
      return "Start your descent... ⬇️";
    }
  }
};