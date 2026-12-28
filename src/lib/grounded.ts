import {
    needsMedicalGrounding,
    UNGROUNDED_MEDICAL_WARNING,
    validateCitations,
} from "@/lib/citations";
import type { ChatSource } from "@/lib/chat-shared";

export type GroundedEvaluation = {
    text: string;
    citations: number[];
    invalidCitations: number[];
    hasValidCitations: boolean;
    needsRepair: boolean;
};

export type GroundedAnswer = {
    text: string;
    citations: number[];
    invalidCitations: number[];
    repaired: boolean;
    warningApplied: boolean;
};

export function evaluateGroundedText(
    text: string,
    sourceCount: number,
): GroundedEvaluation {
    const validation = validateCitations(text, sourceCount);
    const needsRepair =
        validation.invalidCitations.length > 0 ||
        (needsMedicalGrounding(validation.text) &&
            !validation.hasValidCitations);
    return { ...validation, needsRepair };
}

export function buildRepairPrompt(
    question: string,
    draft: string,
    sources: ChatSource[],
): string {
    const sourceHint =
        sources.length > 0
            ? `Доступные источники: ${sources.map((source) => `[${source.index}] ${source.label ?? "справочник"}`).join("; ")}.`
            : "Справочных карточек нет.";
    return `Черновой ответ на вопрос пользователя: «${question}»

${draft}

Исправь ответ:
- убери несуществующие номера источников;
- ${sourceHint} Ставь [n] только для фактов из этих источников;
- если факт не подтверждён источником, честно скажи, что это общая информация;
- не ставь диагнозы и не назначай лечение или дозировки.
Верни только исправленный текст ответа.`;
}

export async function finalizeGroundedAnswer({
    initialText,
    sourceCount,
    repair,
}: {
    initialText: string;
    sourceCount: number;
    repair?: (draft: string) => Promise<string>;
}): Promise<GroundedAnswer> {
    let evaluation = evaluateGroundedText(initialText, sourceCount);
    let invalidCitations = [...evaluation.invalidCitations];
    let candidate = evaluation.text;
    let repaired = false;

    if (evaluation.needsRepair && repair) {
        repaired = true;
        const repairedText = await repair(candidate);
        evaluation = evaluateGroundedText(repairedText, sourceCount);
        invalidCitations = [
            ...new Set([...invalidCitations, ...evaluation.invalidCitations]),
        ];
        candidate = evaluation.text;
    }

    let warningApplied = false;
    if (needsMedicalGrounding(candidate) && !evaluation.hasValidCitations) {
        candidate = `${candidate}\n\n${UNGROUNDED_MEDICAL_WARNING}`;
        warningApplied = true;
    }

    return {
        text: candidate,
        citations: evaluation.citations,
        invalidCitations,
        repaired,
        warningApplied,
    };
}
