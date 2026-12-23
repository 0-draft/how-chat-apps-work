import { describe, expect, it } from "vitest";
import { clamp, stepFromHash } from "../src/lib/player";

describe("clamp", () => {
  it("keeps the step inside the sequence", () => {
    expect(clamp(-1, 5)).toBe(0);
    expect(clamp(2, 5)).toBe(2);
    expect(clamp(9, 5)).toBe(4);
  });
});

describe("stepFromHash", () => {
  it("reads a 1-based step anchor as a 0-based index", () => {
    expect(stepFromHash("#overview-3", "overview")).toBe(2);
  });

  it("ignores anchors for other sequences or other shapes", () => {
    expect(stepFromHash("#retry-3", "overview")).toBeUndefined();
    expect(stepFromHash("#overview", "overview")).toBeUndefined();
    expect(stepFromHash("#overview-3x", "overview")).toBeUndefined();
  });
});
