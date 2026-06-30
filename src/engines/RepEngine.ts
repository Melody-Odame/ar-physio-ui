//RepEngine.ts
export type Phase =
  | 'WAITING'         // user not in position yet
  | 'AT_START'        // user at start position
  | 'MOVING_TO_TARGET'// user moving toward target angle
  | 'AT_TARGET'       // user reached target ✅
  | 'RETURNING';      // user returning to start

export type RepEngineState = {
  phase: Phase;
  reps: number;
  feedback: string;
  isGoodForm: boolean;
  angleDisplay: string;
};

export type RepEngineConfig = {
  startAngle: number;
  targetAngle: number;
  isAscending: boolean; // angle goes up to reach target
  tolerance: number;
  repGoal: number;
};

export class RepEngine {
  private phase: Phase = 'WAITING';
  private reps: number = 0;
  private config: RepEngineConfig;

  constructor(config: RepEngineConfig) {
    this.config = config;
  }

  reset() {
    this.phase = 'WAITING';
    this.reps = 0;
  }

  update(angle: number): RepEngineState {
    const { startAngle, targetAngle, isAscending, tolerance } = this.config;

    const atStart = Math.abs(angle - startAngle) <= tolerance;
    const atTarget = Math.abs(angle - targetAngle) <= tolerance;

    // Phase transitions
    switch (this.phase) {

      case 'WAITING':
        if (atStart) {
          this.phase = 'AT_START';
        }
        break;

      case 'AT_START':
        if (isAscending && angle > startAngle + tolerance) {
          this.phase = 'MOVING_TO_TARGET';
        } else if (!isAscending && angle < startAngle - tolerance) {
          this.phase = 'MOVING_TO_TARGET';
        }
        break;

      case 'MOVING_TO_TARGET':
        if (atTarget) {
          this.phase = 'AT_TARGET';
        } else if (atStart) {
          // Returned without reaching target — reset
          this.phase = 'AT_START';
        }
        break;

      case 'AT_TARGET':
        if (isAscending && angle < targetAngle - tolerance) {
          this.phase = 'RETURNING';
        } else if (!isAscending && angle > targetAngle + tolerance) {
          this.phase = 'RETURNING';
        }
        break;

      case 'RETURNING':
        if (atStart) {
          // Full rep completed ✅
          this.reps += 1;
          this.phase = 'AT_START';
        }
        break;
    }

    return {
      phase: this.phase,
      reps: this.reps,
      isGoodForm: this.phase === 'AT_TARGET' || this.phase === 'MOVING_TO_TARGET',
      feedback: this.getFeedback(angle),
      angleDisplay: `${angle}°`,
    };
  }

  private getFeedback(angle: number): string {
    const { startAngle, targetAngle, isAscending, tolerance } = this.config;

    switch (this.phase) {
      case 'WAITING':
        return isAscending
          ? `Start position: bend to ${startAngle}°`
          : `Start position: straighten to ${startAngle}°`;

      case 'AT_START':
        return isAscending
          ? `Good. Now raise to ${targetAngle}°`
          : `Good. Now lower to ${targetAngle}°`;

      case 'MOVING_TO_TARGET': {
        const diff = Math.abs(angle - targetAngle);
        if (diff > tolerance * 2) {
          return isAscending ? 'Keep going — raise more' : 'Keep going — lower more';
        }
        return 'Almost there — hold it!';
      }

      case 'AT_TARGET':
        return '✅ Good form! Hold it';

      case 'RETURNING':
        return isAscending
          ? 'Good — lower back to start'
          : 'Good — raise back to start';

      default:
        return 'Position yourself in frame';
    }
  }

  getReps(): number {
    return this.reps;
  }

  getPhase(): Phase {
    return this.phase;
  }
}