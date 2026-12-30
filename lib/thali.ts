const mod = (n: number, by: number) => ((n % by) + by) % by;

/** `turn` counts steps and never wraps, so the thali keeps turning the same way instead of spinning back. */
export const frontIndex = (turn: number, count: number) => mod(turn, count);

/** The new `turn` that brings bowl `index` to the front by the shorter way round. */
export function turnTo(turn: number, index: number, count: number) {
  const ahead = mod(index - turn, count);
  return turn + (ahead > count / 2 ? ahead - count : ahead);
}

/** Degrees from the front spot, clockwise. */
export const bowlAngle = (index: number, turn: number, count: number) => ((index - turn) * 360) / count;
