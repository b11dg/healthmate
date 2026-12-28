import { describe, expect, it } from "vitest";
import { diffLabResults, formatDelta, type LabDiffValue } from "@/lib/lab-diff";

const base: LabDiffValue = {
    name: "Гемоглобин",
    value: 128,
    unit: "г/л",
    refLow: 130,
    refHigh: 175,
    flag: "low",
};

describe("diffLabResults", () => {
    it("computes delta, percent, direction and status change", () => {
        const result = diffLabResults(
            [base],
            [{ ...base, value: 136, flag: "normal" }],
        );
        expect(result.items).toHaveLength(1);
        const item = result.items[0];
        expect(item.delta).toBe(8);
        expect(item.direction).toBe("up");
        expect(item.percent).toBeCloseTo(6.25);
        expect(item.statusChanged).toBe(true);
        expect(formatDelta(item)).toContain("+8");
    });

    it("marks unit mismatch as not comparable", () => {
        const result = diffLabResults([base], [{ ...base, unit: "g/l" }]);
        expect(result.items[0].comparable).toBe(false);
        expect(result.items[0].delta).toBeNull();
        expect(formatDelta(result.items[0])).toBe("единицы не совпадают");
    });

    it("tracks new and removed indicators", () => {
        const other: LabDiffValue = {
            ...base,
            name: "Ферритин",
            value: 14,
            unit: "нг/мл",
        };
        const result = diffLabResults([base], [other]);
        expect(result.newIndicators).toEqual(["Ферритин"]);
        expect(result.removedIndicators).toEqual(["Гемоглобин"]);
        expect(result.items).toHaveLength(0);
    });

    it("handles zero previous value without percent", () => {
        const zero = { ...base, value: 0 };
        const result = diffLabResults([zero], [{ ...zero, value: 1 }]);
        expect(result.items[0].delta).toBe(1);
        expect(result.items[0].percent).toBeNull();
    });
});
