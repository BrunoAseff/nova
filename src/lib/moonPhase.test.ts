import { describe, expect, it } from "vitest";
import { moonPhase } from "./moonPhase";

describe("moonPhase", () => {
  it("knows known new and full moons", () => {
    // Lua nova em 21/9/2025 19:54 UTC e cheia em 7/9/2025 18:09 UTC.
    expect(moonPhase(new Date(Date.UTC(2025, 8, 21, 19, 54))).name).toBe("New moon");
    expect(moonPhase(new Date(Date.UTC(2025, 8, 21, 19, 54))).lit).toBeLessThan(0.02);
    const full = moonPhase(new Date(Date.UTC(2025, 8, 7, 18, 9)));
    expect(full.name).toBe("Full moon");
    expect(full.lit).toBeGreaterThan(0.98);
  });

  it("waxes before the full moon and wanes after", () => {
    expect(moonPhase(new Date(Date.UTC(2025, 8, 1))).waning).toBe(false);
    expect(moonPhase(new Date(Date.UTC(2025, 8, 12))).waning).toBe(true);
  });
});
