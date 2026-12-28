import { describe, expect, it, vi } from "vitest";
import { evaluateGroundedText, finalizeGroundedAnswer } from "@/lib/grounded";

describe("evaluateGroundedText", () => {
    it("requires repair for invalid citations", () => {
        const result = evaluateGroundedText("Факт [5].", 2);
        expect(result.invalidCitations).toEqual([5]);
        expect(result.needsRepair).toBe(true);
    });

    it("requires repair for ungrounded medical claims", () => {
        const result = evaluateGroundedText("Ваш гемоглобин ниже нормы.", 2);
        expect(result.needsRepair).toBe(true);
    });

    it("does not require repair for grounded answer", () => {
        const result = evaluateGroundedText("Норма [1].", 1);
        expect(result.needsRepair).toBe(false);
        expect(result.citations).toEqual([1]);
    });
});

describe("finalizeGroundedAnswer", () => {
    it("calls repair once and returns repaired citations", async () => {
        const repair = vi.fn(async () => "Исправленный ответ [1].");
        const result = await finalizeGroundedAnswer({
            initialText: "Ответ [9].",
            sourceCount: 1,
            repair,
        });
        expect(repair).toHaveBeenCalledTimes(1);
        expect(result.repaired).toBe(true);
        expect(result.citations).toEqual([1]);
        expect(result.invalidCitations).toEqual([9]);
        expect(result.text).toBe("Исправленный ответ [1].");
        expect(result.warningApplied).toBe(false);
    });

    it("appends warning when grounding is still missing", async () => {
        const result = await finalizeGroundedAnswer({
            initialText: "Ваш гемоглобин ниже нормы.",
            sourceCount: 0,
            repair: async () => "Гемоглобин всё ещё ниже нормы.",
        });
        expect(result.warningApplied).toBe(true);
        expect(result.text).toContain("не нашлось подтверждающих карточек");
    });

    it("does not call repair when not needed", async () => {
        const repair = vi.fn(async () => "never");
        const result = await finalizeGroundedAnswer({
            initialText: "Привет! Чем помочь?",
            sourceCount: 0,
            repair,
        });
        expect(repair).not.toHaveBeenCalled();
        expect(result.repaired).toBe(false);
    });
});
