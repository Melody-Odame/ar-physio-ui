//useMediaPipeDetector.ts
import { useEffect, useState } from "react";

export function useMediaPipePoseDetector() {
  const [detector, setDetector] = useState<any | null>(null);

  useEffect(() => {
    let isMounted = true;

    const init = async () => {
      try {
        // Use dynamic import to solve the ESM/CommonJS conflict
        const { PoseLandmarker, FilesetResolver } = await import("@mediapipe/tasks-vision");

        const vision = await FilesetResolver.forVisionTasks(
          "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@latest/wasm"
        );

        const poseLandmarker = await PoseLandmarker.createFromOptions(vision, {
          baseOptions: {
            modelAssetPath: "https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task",
            delegate: "GPU" // Ensure you use GPU for smooth performance in PT/Rehab apps
          },
          runningMode: "VIDEO",
          numPoses: 1,
        });

        if (isMounted) {
          setDetector(poseLandmarker);
        }
      } catch (error) {
        console.error("MediaPipe Initialization Failed:", error);
      }
    };

    init();
    return () => { isMounted = false; };
  }, []);

  return detector;
}