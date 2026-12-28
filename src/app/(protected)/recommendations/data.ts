import { generateText } from "ai";
import { buildRagContext, RECOMMENDATION_QUESTION } from "@/lib/rag";
import type { ChatSource } from "@/lib/chat-shared";
import { EmbeddingError } from "@/lib/embeddings";
import { buildRepairPrompt, finalizeGroundedAnswer } from "@/lib/grounded";
import { getChatModel } from "@/lib/ai-model";

export type RecommendationResult =
    | { ok: true; text: string; sources: ChatSource[] }
    | { ok: false; message: string };

export async function getRecommendation(
    userId: string,
): Promise<RecommendationResult> {
    try {
        const context = await buildRagContext(userId, RECOMMENDATION_QUESTION);
        const model = getChatModel();
        const { text } = await generateText({
            model,
            system: context.systemPrompt,
            prompt: RECOMMENDATION_QUESTION,
        });
        const finalized = await finalizeGroundedAnswer({
            initialText: text,
            sourceCount: context.sources.length,
            repair: async (draft) => {
                const repaired = await generateText({
                    model,
                    system: context.systemPrompt,
                    prompt: buildRepairPrompt(
                        RECOMMENDATION_QUESTION,
                        draft,
                        context.sources,
                    ),
                });
                return repaired.text;
            },
        });
        return {
            ok: true,
            text: finalized.text,
            sources: context.sources,
        };
    } catch (error) {
        console.error("recommendation generation failed", error);
        const message =
            error instanceof EmbeddingError
                ? "Не удалось подготовить рекомендации — сервис эмбеддингов временно недоступен. Попробуйте позже."
                : "Не удалось подготовить рекомендации — сервис временно недоступен. Попробуйте позже.";
        return { ok: false, message };
    }
}
