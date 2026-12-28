import { prisma } from "@/lib/prisma";
import { searchKnowledge } from "@/lib/knowledge";
import { getLatestDoneReportsWithResults } from "@/lib/lab-reports";
import { MEDICAL_DISCLAIMER, RECOMMENDATION_QUESTION } from "@/lib/chat-shared";
import type { ChatSource } from "@/lib/chat-shared";
import { diffLabResults, directionLabel, formatDelta } from "@/lib/lab-diff";

export { MEDICAL_DISCLAIMER, RECOMMENDATION_QUESTION };

export type RagContext = {
    systemPrompt: string;
    sources: ChatSource[];
    profileIncluded: boolean;
    latestLabDate: string | null;
};

async function getProfileSummary(
    userId: string,
): Promise<{ summary: string; included: boolean }> {
    const profile = await prisma.profile.findUnique({ where: { userId } });
    if (!profile) {
        return { summary: "Профиль не заполнен.", included: false };
    }

    const parts = [
        profile.goal && `цель: ${profile.goal}`,
        profile.heightCm && `рост: ${profile.heightCm} см`,
        profile.weightKg && `вес: ${profile.weightKg} кг`,
        profile.allergies && `аллергии: ${profile.allergies}`,
        profile.restrictions &&
            `ограничения в питании: ${profile.restrictions}`,
    ].filter(Boolean);

    return {
        summary:
            parts.length > 0 ? parts.join(", ") : "Профиль заполнен частично.",
        included: parts.length > 0,
    };
}

async function getLatestLabSummary(
    userId: string,
): Promise<{ summary: string; latestLabDate: string | null }> {
    const reports = await getLatestDoneReportsWithResults(userId, 2);
    const latestReport = reports[0];

    if (!latestReport || latestReport.results.length === 0) {
        return {
            summary: "Загруженных анализов пока нет.",
            latestLabDate: null,
        };
    }

    const date = (latestReport.reportDate ?? latestReport.createdAt)
        .toISOString()
        .slice(0, 10);
    const lines = latestReport.results.map(
        (result) =>
            `- ${result.name}: ${result.value} ${result.unit} (норма ${result.refLow ?? "?"}–${result.refHigh ?? "?"}, отклонение: ${result.flag})`,
    );

    let diffSection = "";
    const previousReport = reports[1];
    if (previousReport && previousReport.results.length > 0) {
        const diff = diffLabResults(
            previousReport.results,
            latestReport.results,
        );
        if (diff.items.length > 0) {
            const previousDate = (
                previousReport.reportDate ?? previousReport.createdAt
            )
                .toISOString()
                .slice(0, 10);
            const diffLines = diff.items.map(
                (item) =>
                    `- ${item.name}: ${item.previous.value} ${item.previous.unit} → ${item.current.value} ${item.current.unit} (${directionLabel(item.direction)} ${formatDelta(item)}, статус: ${item.previous.flag} → ${item.current.flag})`,
            );
            diffSection = `\n\nИзменения с предыдущего анализа от ${previousDate}:\n${diffLines.join("\n")}`;
        }
    }

    return {
        summary: `Последний анализ от ${date}:\n${lines.join("\n")}${diffSection}`,
        latestLabDate: date,
    };
}

function formatKnowledgeSection(sources: ChatSource[]): string {
    if (sources.length === 0) {
        return "Релевантных справочных карточек не найдено.";
    }
    return sources
        .map(
            (source) =>
                `[${source.index}] (${source.label ?? "справочник"}) ${source.snippet}`,
        )
        .join("\n\n");
}

export async function buildRagContext(
    userId: string,
    question: string,
): Promise<RagContext> {
    const [profile, lab, knowledgeMatches] = await Promise.all([
        getProfileSummary(userId),
        getLatestLabSummary(userId),
        searchKnowledge(question),
    ]);

    const sources: ChatSource[] = knowledgeMatches.map((match, index) => ({
        index: index + 1,
        id: match.id,
        label: match.sourceLabel,
        snippet: match.content,
        url: match.sourceUrl,
        score: match.score,
    }));

    const systemPrompt = `Ты — ассистент HealthMate, персонального сервиса трекинга здоровья и анализов. Отвечай на русском языке, коротко и по делу, опираясь на данные пользователя и справочные карточки ниже.

Правила:
- Используй только те номера источников, которые есть в списке ниже. Для фактов из справочника ставь ссылки в квадратных скобках: [1], [2] и т.п.
- Не выдумывай источники и номера. Если справочные карточки не покрывают вопрос — прямо скажи, что ответ основан на общих знаниях, и не имитируй опору на справочник.
- Не ставь диагнозы, не назначай лечение и дозировки; при медицинских вопросах рекомендуй обсудить с врачом.
- Отвечай только на темы здоровья, питания, анализов и данных профиля. На посторонние вопросы вежливо откажи.
- ${MEDICAL_DISCLAIMER}

Профиль пользователя: ${profile.summary}

${lab.summary}

Справочные карточки по теме вопроса:
${formatKnowledgeSection(sources)}`;

    return {
        systemPrompt,
        sources,
        profileIncluded: profile.included,
        latestLabDate: lab.latestLabDate,
    };
}
