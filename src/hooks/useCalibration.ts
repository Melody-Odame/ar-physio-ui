import { useRef, useState } from "react";

export function useCalibration() {
  const maxAngle = useRef<number | null>(null);
  const minAngle = useRef<number | null>(null);

  const [isCalibrated, setIsCalibrated] = useState(false);
  const [progress, setProgress] = useState(0);

  const samples = useRef<number[]>([]);

  const addSample = (angle: number) => {
    if (!angle) return;

    samples.current.push(angle);

    if (maxAngle.current === null || angle > maxAngle.current) {
      maxAngle.current = angle;
    }

    if (minAngle.current === null || angle < minAngle.current) {
      minAngle.current = angle;
    }

    // calibration progress (simple)
    setProgress(Math.min(samples.current.length / 30, 1));

    // finish calibration after ~30 frames (~3–5 sec)
    if (samples.current.length >= 30) {
      setIsCalibrated(true);
    }
  };

  const getTargetAngle = () => {
    if (maxAngle.current === null || minAngle.current === null) {
      return 90;
    }

    // midpoint = safest physio default
    return (maxAngle.current + minAngle.current) / 2;
  };

  const reset = () => {
    maxAngle.current = null;
    minAngle.current = null;
    samples.current = [];
    setIsCalibrated(false);
    setProgress(0);
  };

  return {
    addSample,
    getTargetAngle,
    isCalibrated,
    progress,
    reset,
  };
}