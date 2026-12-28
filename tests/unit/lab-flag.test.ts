import { describe, expect, it } from "vitest";
import { computeFlag } from "@/lib/lab-flag";

describe("computeFlag", () => {
    it("returns unknown when both bounds are null", () => {
        expect(computeFlag(5, null, null)).toBe("unknown");
    });

    it("handles low boundary strictly", () => {
        expect(computeFlag(2.9, 3, 6)).toBe("low");
        expect(computeFlag(3, 3, 6)).toBe("normal");
    });

    it("handles high boundary strictly", () => {
        expect(computeFlag(6, 3, 6)).toBe("normal");
        expect(computeFlag(6.1, 3, 6)).toBe("high");
    });

    it("handles one-sided bounds", () => {
        expect(computeFlag(0.5, null, 1)).toBe("normal");
        expect(computeFlag(1.5, null, 1)).toBe("high");
        expect(computeFlag(-1, 0, null)).toBe("low");
        expect(computeFlag(0, 0, null)).toBe("normal");
    });
});
