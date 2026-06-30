//AngleEngine.ts
export type Landmark = {
  x: number;
  y: number;
  visibility?: number;
  presence?: number;
};

/**
 * Calculates the angle at point B given three landmarks A, B, C.
 * Returns null if any landmark is missing or has low visibility.
 */
export function calculateAngle(
  a: Landmark,
  b: Landmark,
  c: Landmark
): number | null {
  if (!a || !b || !c) return null;

  // Check visibility
  if (
    (a.visibility !== undefined && a.visibility < 0.3) ||
    (b.visibility !== undefined && b.visibility < 0.3) ||
    (c.visibility !== undefined && c.visibility < 0.3)
  ) {
    return null;
  }

  const radians =
    Math.atan2(c.y - b.y, c.x - b.x) -
    Math.atan2(a.y - b.y, a.x - b.x);

  let angle = Math.abs(radians * (180 / Math.PI));
  if (angle > 180) angle = 360 - angle;

  return Math.round(angle);
}

/**
 * Smooths angle readings using a rolling average buffer.
 * Pass the same buffer array across frames.
 */
export function smoothAngle(
  rawAngle: number,
  buffer: number[],
  bufferSize: number = 8
): number {
  buffer.push(rawAngle);
  if (buffer.length > bufferSize) buffer.shift();
  return Math.round(
    buffer.reduce((a, b) => a + b, 0) / buffer.length
  );
}

/**
 * Extracts the three landmarks for an exercise from a pose result.
 * Returns null if any landmark is missing.
 */
export function extractLandmarks(
  pose: any,
  landmarkNames: [string, string, string]
): [Landmark, Landmark, Landmark] | null {
  const [nameA, nameB, nameC] = landmarkNames;
  const a = pose[nameA];
  const b = pose[nameB];
  const c = pose[nameC];

  if (!a || !b || !c) return null;
  return [a, b, c];
}