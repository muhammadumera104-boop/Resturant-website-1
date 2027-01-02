/** Widths (of 12 columns) for n cards so that no row is left half empty. */
export function rowSpans(n: number, feature = false): number[] {
  const head = feature && n >= 3 && n !== 4 ? [6, 3, 3] : [];
  const rest = n - head.length;
  if (rest === 1) return [...head, head.length ? 12 : 6];
  if (rest === 2) return [...head, 6, 6];
  if (rest === 5) return [...head, 4, 4, 4, 6, 6];
  const thirds = [0, 9, 6, 3][rest % 4];
  return [...head, ...Array(thirds).fill(4), ...Array(rest - thirds).fill(3)];
}
