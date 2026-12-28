import {
    createUIMessageStream,
    createUIMessageStreamResponse,
    generateText,
    type UIMessage,
} from "ai";
import type { Prisma } from "@prisma/client";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { buildRagContext } from "@/lib/rag";
import { EmbeddingError } from "@/lib/embeddings";
import { checkAndAwardAchievements } from "@/lib/badges";
import {
    MAX_CHAT_HISTORY_CHARS,
    MAX_CHAT_HISTORY_MESSAGES,
    MAX_CHAT_MESSAGE_LENGTH,
    MAX_CHAT_REQUEST_BYTES,
} from "@/lib/demo-config";
import { checkDemoChatLimit } from "@/lib/demo-server";
import { checkRateLimit } from "@/lib/rate-limit";
import { chatRequestSchema, firstIssueMessage } from "@/lib/validation";
import { buildRepairPrompt, finalizeGroundedAnswer } from "@/lib/grounded";
import type { ChatMeta } from "@/lib/chat-shared";
import { getChatModel, getChatModelId } from "@/lib/ai-model";

function isUIMessageLike(value: unknown): value is UIMessage {
    if (typeof value !== "object" || value === null) return false;
    const candidate = value as { role?: unknown; parts?: unknown };
    return (
        (candidate.role === "user" || candidate.role === "assistant") &&
        Array.isArray(candidate.parts) &&
        candidate.parts.every(
            (part) =>
                typeof part === "object" &&
                part !== null &&
                typeof (part as { type?: unknown }).type === "string",
        )
    );
}

function extractText(message: UIMessage): string {
    return message.parts
        .filter((part) => part.type === "text")
        .map((part) => part.text)
        .join("\n")
        .trim();
}

function trimHistoryByChars(
    history: { role: "user" | "assistant"; content: string }[],
    maxChars: number,
): { role: "user" | "assistant"; content: string }[] {
    const kept: { role: "user" | "assistant"; content: string }[] = [];
    let total = 0;
    for (let i = history.length - 1; i >= 0; i--) {
        const length = history[i].content.length;
        if (kept.length > 0 && total + length > maxChars) break;
        kept.push(history[i]);
        total += length;
    }
    return kept.reverse();
}

export async function POST(req: Request) {
    const session = await auth();
    if (!session?.user?.id) {
        return new Response("Unauthorized", { status: 401 });
    }
    const userId = session.user.id;

    const contentLength = Number(req.headers.get("content-length") ?? 0);
    if (
        Number.isFinite(contentLength) &&
        contentLength > MAX_CHAT_REQUEST_BYTES
    ) {
        return new Response("Слишком большой запрос", { status: 413 });
    }

    const rate = checkRateLimit(`chat:${userId}`, 60, 10 * 60 * 1000);
    if (!rate.allowed) {
        return new Response("Слишком много запросов — попробуйте чуть позже.", {
            status: 429,
        });
    }

    let parsedBody: ReturnType<typeof chatRequestSchema.safeParse>;
    try {
        parsedBody = chatRequestSchema.safeParse(await req.json());
    } catch {
        return new Response("Некорректный запрос", { status: 400 });
    }
    if (!parsedBody.success) {
        return new Response(firstIssueMessage(parsedBody.error), {
            status: 400,
        });
    }
    const conversationId = parsedBody.data.conversationId;
    const messages = parsedBody.data.messages as UIMessage[];
    if (!messages.every(isUIMessageLike)) {
        return new Response("Некорректный формат сообщений", { status: 400 });
    }

    const conversation = await prisma.conversation.findFirst({
        where: { id: conversationId, userId },
    });
    if (!conversation) {
        return new Response("Разговор не найден", { status: 404 });
    }

    const lastMessage = messages[messages.length - 1];
    if (lastMessage.role !== "user") {
        return new Response("Последнее сообщение должно быть от пользователя", {
            status: 400,
        });
    }
    const question = extractText(lastMessage);
    if (!question) {
        return new Response("Пустое сообщение", { status: 400 });
    }
    if (question.length > MAX_CHAT_MESSAGE_LENGTH) {
        return new Response("Сообщение слишком длинное", { status: 400 });
    }

    const demoLimitMessage = await checkDemoChatLimit(
        userId,
        session.user.email,
    );
    if (demoLimitMessage) {
        return new Response(demoLimitMessage, { status: 429 });
    }

    await prisma.chatMessage.create({
        data: { conversationId, role: "user", content: question },
    });
    await checkAndAwardAchievements(userId);

    let context: Awaited<ReturnType<typeof buildRagContext>>;
    try {
        context = await buildRagContext(userId, question);
    } catch (error) {
        console.error("RAG context assembly failed", error);
        const message =
            error instanceof EmbeddingError
                ? "Не удалось подготовить ответ — сервис эмбеддингов временно недоступен. Попробуйте позже."
                : "Не удалось подготовить ответ — сервис временно недоступен. Попробуйте позже.";
        return new Response(message, { status: 502 });
    }

    const startedAt = Date.now();
    const model = getChatModel();
    const modelId = getChatModelId();
    let finalText = "";
    let metaMode: ChatMeta["mode"] = "single-pass";
    let invalidCitations: number[] = [];
    let citations: number[] = [];

    try {
        const recentMessages = await prisma.chatMessage.findMany({
            where: { conversationId },
            orderBy: { createdAt: "desc" },
            take: MAX_CHAT_HISTORY_MESSAGES,
            select: { role: true, content: true },
        });
        const history = trimHistoryByChars(
            recentMessages.reverse().map((message) => ({
                role:
                    message.role === "assistant"
                        ? ("assistant" as const)
                        : ("user" as const),
                content: message.content,
            })),
            MAX_CHAT_HISTORY_CHARS,
        );

        const initial = await generateText({
            model,
            system: context.systemPrompt,
            messages: history,
        });
        const finalized = await finalizeGroundedAnswer({
            initialText: initial.text,
            sourceCount: context.sources.length,
            repair: async (draft) => {
                const repaired = await generateText({
                    model,
                    system: context.systemPrompt,
                    prompt: buildRepairPrompt(question, draft, context.sources),
                });
                return repaired.text;
            },
        });

        citations = finalized.citations;
        invalidCitations = finalized.invalidCitations;
        finalText = finalized.text;
        metaMode = finalized.warningApplied
            ? "fallback"
            : finalized.repaired
              ? "repaired"
              : "single-pass";
    } catch (error) {
        console.error("Chat generation failed", error);
        return new Response(
            "OpenRouter временно недоступен или превышен лимит бесплатного тарифа. Попробуйте позже.",
            { status: 502 },
        );
    }

    if (!finalText.trim()) {
        return new Response(
            "Не удалось сформировать ответ. Попробуйте позже.",
            { status: 502 },
        );
    }

    const meta: ChatMeta = {
        mode: metaMode,
        citations,
        invalidCitations,
        model: modelId,
        latencyMs: Date.now() - startedAt,
        profileIncluded: context.profileIncluded,
        latestLabDate: context.latestLabDate,
        knowledgeMatches: context.sources.length,
    };

    try {
        await prisma.chatMessage.create({
            data: {
                conversationId,
                role: "assistant",
                content: finalText,
                sources: context.sources as unknown as Prisma.InputJsonValue,
                meta: meta as unknown as Prisma.InputJsonValue,
            },
        });
    } catch (error) {
        console.error("Failed to persist assistant message", error);
    }

    const stream = createUIMessageStream({
        originalMessages: messages,
        execute: ({ writer }) => {
            writer.write({ type: "start" });
            writer.write({ type: "start-step" });
            writer.write({ type: "text-start", id: "text-1" });
            writer.write({
                type: "text-delta",
                id: "text-1",
                delta: finalText,
            });
            writer.write({ type: "text-end", id: "text-1" });
            writer.write({
                type: "data-sources",
                id: "sources-1",
                data: { sources: context.sources, meta },
            });
            writer.write({ type: "finish-step" });
            writer.write({ type: "finish" });
        },
        onError: (error) => {
            console.error("Chat stream error", error);
            return "Не удалось отобразить ответ. Попробуйте позже.";
        },
    });

    return createUIMessageStreamResponse({ stream });
}
