import { expect, test } from "vitest";
import { frontIndex, turnTo } from "@/lib/thali";

test("the thali turns the short way and ends with the chosen bowl in front", () => {
  expect(turnTo(0, 1, 7)).toBe(1);
  expect(turnTo(0, 6, 7)).toBe(-1);
  expect(turnTo(6, 0, 7)).toBe(7);
  for (let turn = -9; turn < 9; turn++)
    for (let index = 0; index < 7; index++) {
      const next = turnTo(turn, index, 7);
      expect(frontIndex(next, 7)).toBe(index);
      expect(Math.abs(next - turn)).toBeLessThanOrEqual(3);
    }
});
