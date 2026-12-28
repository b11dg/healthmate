// Константы и типы, безопасные для импорта и в серверном, и в клиентском коде —
// в отличие от rag.ts, который тянет за собой Prisma/pg и не может
// попадать в клиентский бандл (см. chat-thread.tsx).

export const MEDICAL_DISCLAIMER =
    "HealthMate не ставит диагнозы и не заменяет консультацию врача. Ответы носят справочный характер.";

export const RECOMMENDATION_QUESTION =
    "Дай персональные рекомендации по питанию с учётом моей цели, ограничений и последних показателей анализов. Структурируй ответ по разделам: цель, что стоит есть, чего избегать, на что обратить внимание из-за текущих отклонений в анализах.";

export type ChatSource = {
    index: number;
    id: string;
    label: string | null;
    snippet: string;
    url: string | null;
    score: number;
};

export type ChatMeta = {
    mode: "single-pass" | "repaired" | "fallback";
    citations: number[];
    invalidCitations: number[];
    model: string;
    latencyMs: number;
    profileIncluded: boolean;
    latestLabDate: string | null;
    knowledgeMatches: number;
};

export type MessageSourcesData = {
    sources: ChatSource[];
    meta: ChatMeta | null;
};
