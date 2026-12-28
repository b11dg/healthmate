import { describe, expect, it } from "vitest";
import { needsMedicalGrounding, validateCitations } from "@/lib/citations";

describe("validateCitations", () => {
    it("keeps valid citations and reports them", () => {
        const result = validateCitations("Норма [1] и ещё [2].", 2);
        expect(result.text).toBe("Норма [1] и ещё [2].");
        expect(result.citations).toEqual([1, 2]);
        expect(result.invalidCitations).toEqual([]);
        expect(result.hasValidCitations).toBe(true);
    });

    it("removes unknown citations and fixes punctuation", () => {
        const result = validateCitations("Факт [3] и [9].", 2);
        expect(result.text).toBe("Факт и.");
        expect(result.citations).toEqual([]);
        expect(result.invalidCitations).toEqual([3, 9]);
        expect(result.hasValidCitations).toBe(false);
    });

    it("deduplicates valid citations and sorts them", () => {
        const result = validateCitations("[2] [1] [2]", 2);
        expect(result.citations).toEqual([1, 2]);
    });

    it("handles empty text", () => {
        expect(validateCitations("", 3).text).toBe("");
    });
});

describe("needsMedicalGrounding", () => {
    it("detects medical wording", () => {
        expect(needsMedicalGrounding("Ваш гемоглобин ниже нормы")).toBe(true);
        expect(needsMedicalGrounding("Показатель в норме")).toBe(true);
    });

    it("does not flag small talk", () => {
        expect(needsMedicalGrounding("Привет! Чем помочь?")).toBe(false);
    });
});
