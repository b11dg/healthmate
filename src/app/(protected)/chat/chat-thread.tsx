"use client";

import { useState, type FormEvent } from "react";
import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport, type UIMessage } from "ai";
import { Button } from "@/components/ui/button";
import { MEDICAL_DISCLAIMER, RECOMMENDATION_QUESTION } from "@/lib/chat-shared";
import type { MessageSourcesData } from "@/lib/chat-shared";

const QUICK_HINTS = [
    {
        label: "Объясни последний анализ",
        text: "Объясни мой последний анализ простыми словами и на что стоит обратить внимание.",
    },
    { label: "Дай рекомендации по питанию", text: RECOMMENDATION_QUESTION },
];

function messageText(message: UIMessage): string {
    return message.parts
        .filter((part) => part.type === "text")
        .map((part) => part.text)
        .join("");
}

function messageSources(message: UIMessage): MessageSourcesData | null {
    for (const part of message.parts) {
        if (part.type === "data-sources") {
            const data = part.data as Partial<MessageSourcesData> | undefined;
            if (data && Array.isArray(data.sources)) {
                return {
                    sources: data.sources,
                    meta: data.meta ?? null,
                };
            }
        }
    }
    return null;
}

function SourcesBlock({ data }: { data: MessageSourcesData }) {
    const { sources, meta } = data;
    const cited = meta?.citations ?? [];
    const citedSources = cited
        .map((index) => sources.find((source) => source.index === index))
        .filter((source): source is (typeof sources)[number] =>
            Boolean(source),
        );

    return (
        <div className="mt-3 flex max-w-full flex-col gap-2 border-t border-[var(--color-border)] pt-3 text-xs">
            {citedSources.length > 0 ? (
                <div className="flex flex-col gap-2">
                    <p className="font-medium text-[var(--color-text-secondary)]">
                        Источники ответа
                    </p>
                    <ul className="flex flex-col gap-2">
                        {citedSources.map((source) => (
                            <li
                                key={source.id}
                                className="rounded-lg border border-[var(--color-border)] bg-[var(--color-bg)] p-2.5"
                            >
                                <p className="font-medium">
                                    [{source.index}]{" "}
                                    {source.label ?? "Справочник"}
                                </p>
                                <p className="mt-1 text-[var(--color-text-secondary)]">
                                    {source.snippet.length > 180
                                        ? `${source.snippet.slice(0, 180)}…`
                                        : source.snippet}
                                </p>
                                {source.url && (
                                    <a
                                        href={source.url}
                                        target="_blank"
                                        rel="noreferrer"
                                        className="mt-1 inline-block text-[var(--color-accent-strong)] underline underline-offset-2"
                                    >
                                        Открыть источник
                                    </a>
                                )}
                            </li>
                        ))}
                    </ul>
                </div>
            ) : sources.length === 0 ? (
                <p className="text-[var(--color-text-secondary)]">
                    Релевантных справочных карточек не найдено — ответ основан
                    на общих знаниях и данных профиля.
                </p>
            ) : (
                <p className="text-[var(--color-text-secondary)]">
                    Ответ не ссылается на справочные карточки — проверьте
                    информацию у врача.
                </p>
            )}

            {meta && (
                <details className="text-[var(--color-text-secondary)]">
                    <summary className="cursor-pointer font-medium">
                        На чём основан ответ
                    </summary>
                    <ul className="mt-2 list-disc space-y-1 pl-4">
                        <li>
                            Профиль:{" "}
                            {meta.profileIncluded ? "учтён" : "не заполнен"}
                        </li>
                        <li>
                            Последний анализ:{" "}
                            {meta.latestLabDate ?? "не загружен"}
                        </li>
                        <li>
                            Справочных карточек передано в контекст:{" "}
                            {meta.knowledgeMatches}
                            {meta.citations.length > 0
                                ? `, процитировано: ${meta.citations.join(", ")}`
                                : ""}
                        </li>
                    </ul>
                </details>
            )}
        </div>
    );
}

export function ChatThread({
    conversationId,
    initialMessages,
    initialInput,
}: {
    conversationId: string;
    initialMessages: UIMessage[];
    initialInput?: string;
}) {
    const [input, setInput] = useState(initialInput ?? "");
    const { messages, sendMessage, status, error } = useChat({
        id: conversationId,
        messages: initialMessages,
        transport: new DefaultChatTransport({
            api: "/api/chat",
            body: { conversationId },
        }),
    });

    const isBusy = status === "submitted" || status === "streaming";

    function handleSubmit(event: FormEvent) {
        event.preventDefault();
        const text = input.trim();
        if (!text || isBusy) return;
        sendMessage({ text });
        setInput("");
    }

    return (
        <div className="flex h-full flex-col">
            <div
                className="flex flex-1 flex-col gap-4 space-y-4 overflow-y-auto py-4"
                role="log"
                aria-label="Сообщения чата"
            >
                {messages.length === 0 && (
                    <div className="flex flex-wrap items-center gap-2 self-start">
                        {QUICK_HINTS.map((hint) => (
                            <button
                                key={hint.label}
                                type="button"
                                onClick={() => sendMessage({ text: hint.text })}
                                className="min-h-11 cursor-pointer rounded-full border border-[var(--color-border)] px-3 py-1.5 text-sm text-[var(--color-text-secondary)] transition-colors hover:text-[var(--color-text)]"
                            >
                                {hint.label}
                            </button>
                        ))}
                    </div>
                )}

                {messages.map((message) => {
                    const sourcesData = messageSources(message);
                    return (
                        <div
                            key={message.id}
                            className={`flex ${message.role === "user" ? "justify-end" : "justify-start"}`}
                        >
                            <div
                                className={`max-w-[80%] rounded-xl px-4 py-2.5 text-sm whitespace-pre-wrap ${
                                    message.role === "user"
                                        ? "bg-[var(--color-accent-strong)] text-white"
                                        : "border border-[var(--color-border)] bg-[var(--color-surface)]"
                                }`}
                            >
                                {messageText(message)}
                                {message.role === "assistant" &&
                                    sourcesData && (
                                        <SourcesBlock data={sourcesData} />
                                    )}
                            </div>
                        </div>
                    );
                })}

                {isBusy && (
                    <p
                        role="status"
                        aria-live="polite"
                        className="text-xs text-[var(--color-text-secondary)]"
                    >
                        Печатает…
                    </p>
                )}
                {error && (
                    <p
                        role="alert"
                        className="text-sm text-[var(--color-accent-strong)]"
                    >
                        {error.message}
                    </p>
                )}
            </div>

            <form
                onSubmit={handleSubmit}
                className="flex gap-2 border-t border-[var(--color-border)] pt-3"
            >
                <label htmlFor="chat-input" className="sr-only">
                    Сообщение
                </label>
                <input
                    id="chat-input"
                    value={input}
                    onChange={(event) => setInput(event.target.value)}
                    placeholder="Спросите про анализы, питание, привычки…"
                    autoComplete="off"
                    className="min-w-0 flex-1 rounded-lg border border-[var(--color-border)] bg-[var(--color-bg)] px-3 py-2.5 text-sm text-[var(--color-text)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-accent-strong)]"
                />
                <Button type="submit" disabled={isBusy || !input.trim()}>
                    Отправить
                </Button>
            </form>
            <p className="pt-2 text-xs text-[var(--color-text-secondary)]">
                {MEDICAL_DISCLAIMER}
            </p>
        </div>
    );
}
