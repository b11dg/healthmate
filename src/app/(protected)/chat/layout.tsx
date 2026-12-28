import { auth } from "@/lib/auth";
import { getConversations } from "./data";
import { ConversationSidebar } from "./conversation-sidebar";

export default async function ChatLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const session = await auth();
    const userId = session!.user.id;
    const conversations = await getConversations(userId);

    return (
        <div className="mx-auto flex min-h-[60vh] max-w-4xl flex-col gap-4 sm:h-[calc(100vh-10rem)] sm:flex-row sm:gap-6">
            <ConversationSidebar conversations={conversations} />
            <div className="flex min-h-[50vh] min-w-0 flex-1 flex-col sm:min-h-0">
                {children}
            </div>
        </div>
    );
}
