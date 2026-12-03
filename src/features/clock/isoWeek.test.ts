import { describe, expect, it } from "vitest";
import { isoWeek } from "./Clock";

describe("isoWeek", () => {
  it("conta a semana pela regra ISO (segunda a domingo, semana 1 tem a primeira quinta)", () => {
    expect(isoWeek(new Date(2026, 10, 30))).toBe(49);
    expect(isoWeek(new Date(2026, 0, 1))).toBe(1); // quinta-feira
    expect(isoWeek(new Date(2021, 0, 3))).toBe(53); // domingo: ainda é a última de 2020
    expect(isoWeek(new Date(2020, 11, 31))).toBe(53);
    expect(isoWeek(new Date(2024, 11, 30))).toBe(1); // segunda: já é a 1 de 2025
  });
});
