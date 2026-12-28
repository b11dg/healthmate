import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { getConversations, createConversation } from "./data";

export default async function ChatIndexPage({
    searchParams,
}: {
    searchParams: Promise<{ q?: string }>;
}) {
    const session = await auth();
    const userId = session!.user.id;

    const conversations = await getConversations(userId);
    const target = conversations[0] ?? (await createConversation(userId));
    const q = (await searchParams).q?.slice(0, 500);

    redirect(`/chat/${target.id}${q ? `?q=${encodeURIComponent(q)}` : ""}`);
}
