import { describe, expect, it } from "vitest";
import { normalizeLabResultName } from "@/lib/lab-name";

describe("normalizeLabResultName", () => {
    it("replaces Cyrillic homoglyphs inside parentheses", () => {
        expect(normalizeLabResultName("Гематокрит (НСТ)")).toBe(
            "Гематокрит (HCT)",
        );
    });

    it("keeps ordinary Cyrillic text outside parentheses", () => {
        expect(normalizeLabResultName("  Витамин  D (25-ОН) ")).toBe(
            "Витамин D (25-OH)",
        );
    });

    it("does not touch mixed words with lowercase Cyrillic", () => {
        expect(normalizeLabResultName("Гемоглобин (Hb)")).toBe(
            "Гемоглобин (Hb)",
        );
    });

    it("collapses whitespace", () => {
        expect(normalizeLabResultName("  Ферритин   (MCHC) ")).toBe(
            "Ферритин (MCHC)",
        );
    });
});
