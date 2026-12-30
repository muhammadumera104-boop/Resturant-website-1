import { expect, test } from "vitest";
import { nextPath } from "@/lib/next-path";

test("only paths on this site are followed after login", () => {
  expect(nextPath("/checkout?x=1")).toBe("/checkout?x=1");
  for (const bad of [undefined, "", "//evil.test", "/\\evil.test", "https://evil.test", "javascript:alert(1)", "/a b", "/a\\b"]) expect(nextPath(bad)).toBe("home");
});
