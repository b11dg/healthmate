import { notFound } from "next/navigation";
import { auth } from "@/lib/auth";
import type { UIMessage } from "ai";
import { getConversationWithMessages } from "../data";
import { ChatThread } from "../chat-thread";

export default async function ChatConversationPage({
    params,
    searchParams,
}: {
    params: Promise<{ id: string }>;
    searchParams: Promise<{ q?: string }>;
}) {
    const session = await auth();
    const userId = session!.user.id;
    const { id } = await params;
    const initialInput = (await searchParams).q?.slice(0, 500);

    const conversation = await getConversationWithMessages(userId, id);
    if (!conversation) notFound();

    const initialMessages: UIMessage[] = conversation.messages.map(
        (message) => {
            const parts: UIMessage["parts"] = [
                { type: "text", text: message.content },
            ];
            if (message.role === "assistant" && message.sources) {
                parts.push({
                    type: "data-sources",
                    data: {
                        sources: message.sources,
                        meta: message.meta,
                    },
                } as UIMessage["parts"][number]);
            }
            return {
                id: message.id,
                role: message.role,
                parts,
            };
        },
    );

    return (
        <ChatThread
            conversationId={conversation.id}
            initialMessages={initialMessages}
            initialInput={initialInput}
        />
    );
}
