import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { isDemoEmail } from "@/lib/demo-config";
import { DemoBanner } from "@/components/demo-banner";
import { SiteHeader } from "@/components/site-header";

export default async function ProtectedLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const session = await auth();
    if (!session) redirect("/login");

    return (
        <div className="flex min-h-full flex-1 flex-col">
            {isDemoEmail(session.user.email) && <DemoBanner />}
            <SiteHeader />
            <main id="main-content" className="flex-1 p-6">
                {children}
            </main>
        </div>
    );
}
