import { expect, test } from "vitest";
import { rowSpans } from "@/lib/row-spans";

test("every row of the menu grid is full", () => {
  for (const feature of [true, false]) for (let n = 2; n <= 50; n++) {
    const spans = rowSpans(n, feature);
    expect(spans).toHaveLength(n);
    let row = 0;
    for (const s of spans) { row += s; expect(row).toBeLessThanOrEqual(12); if (row === 12) row = 0; }
    expect(row).toBe(0);
  }
});
