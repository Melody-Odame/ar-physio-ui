//RepCounter.ts
export type RepState = "IDLE" | "DESCENDING" | "BOTTOM" | "ASCENDING";

interface RepCounterResult {
  count: number;
  state: RepState;
  feedback?: string;
}

export class RepCounter {
  private count = 0;
  private state: RepState = "IDLE";

  // stability controls
  private lastAngle: number | null = null;
  private stableFrames = 0;

  // tweakables (important)
  private readonly downThreshold = 30;   // movement started
  private readonly upThreshold = 160;    // movement completed
  private readonly stabilityLimit = 3;    // frames confirmation

  reset() {
    this.count = 0;
    this.state = "IDLE";
    this.lastAngle = null;
    this.stableFrames = 0;
  }

  update(currentAngle: number, exerciseId: string, targetAngle: number): RepCounterResult {
    if (!currentAngle) {
      return {
        count: this.count,
        state: this.state,
        feedback: "Hold position...",
      };
    }

    // noise filter (VERY important)
    if (this.lastAngle !== null && Math.abs(this.lastAngle - currentAngle) < 2) {
      this.stableFrames++;
    } else {
      this.stableFrames = 0;
    }

    this.lastAngle = currentAngle;

    // wait for stable signal
    if (this.stableFrames < this.stabilityLimit) {
      return {
        count: this.count,
        state: this.state,
        feedback: "Stabilizing movement...",
      };
    }

    // =========================
    // STATE MACHINE LOGIC
    // =========================

    switch (this.state) {
      case "IDLE":
        if (currentAngle < targetAngle - this.downThreshold) {
          this.state = "DESCENDING";
        }
        break;

      case "DESCENDING":
        if (currentAngle <= targetAngle - this.downThreshold) {
          this.state = "BOTTOM";
        }
        break;

      case "BOTTOM":
        if (currentAngle > targetAngle - 10) {
          this.state = "ASCENDING";
        }
        break;

      case "ASCENDING":
        if (currentAngle >= this.upThreshold) {
          this.count += 1;
          this.state = "IDLE";

          return {
            count: this.count,
            state: this.state,
            feedback: "Good rep ✔",
          };
        }
        break;
    }

    return {
      count: this.count,
      state: this.state,
      feedback: this.getFeedback(this.state),
    };
  }

  private getFeedback(state: RepState): string {
    switch (state) {
      case "IDLE":
        return "Start movement slowly";
      case "DESCENDING":
        return "Going down...";
      case "BOTTOM":
        return "Hold position";
      case "ASCENDING":
        return "Coming up...";
      default:
        return "";
    }
  }
}