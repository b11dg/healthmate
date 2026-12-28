export type CitationValidation = {
    text: string;
    citations: number[];
    invalidCitations: number[];
    hasValidCitations: boolean;
};

export function validateCitations(
    text: string,
    sourceCount: number,
): CitationValidation {
    const valid = new Set<number>();
    const invalid: number[] = [];

    const cleaned = text
        .replace(/\[(\d+)\]/g, (match, raw: string) => {
            const number = Number(raw);
            if (
                Number.isInteger(number) &&
                number >= 1 &&
                number <= sourceCount
            ) {
                valid.add(number);
                return match;
            }
            invalid.push(number);
            return "";
        })
        .replace(/[ \t]+([.,;:!?])/g, "$1")
        .replace(/[ \t]{2,}/g, " ")
        .trim();

    const citations = [...valid].sort((a, b) => a - b);
    return {
        text: cleaned,
        citations,
        invalidCitations: invalid,
        hasValidCitations: citations.length > 0,
    };
}

export function needsMedicalGrounding(text: string): boolean {
    return /(анализ|показател|гемоглоб|ферритин|холестерин|глюкоз|витамин|норм[аеыу]|отклонен|дефицит|диагноз|лечен|дозиров|симптом|ммоль|нг\/мл|г\/л)/i.test(
        text,
    );
}

export const UNGROUNDED_MEDICAL_WARNING =
    "⚠️ Для этого ответа не нашлось подтверждающих карточек в справочнике — проверьте информацию у врача.";
