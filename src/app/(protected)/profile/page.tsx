import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { isDemoEmail } from "@/lib/demo-config";
import { ProfileForm } from "./profile-form";
import { DeleteAccountForm } from "./delete-account-form";

export default async function ProfilePage() {
    const session = await auth();
    const userId = session!.user.id;
    const [profile, user] = await Promise.all([
        prisma.profile.findUnique({ where: { userId } }),
        prisma.user.findUnique({
            where: { id: userId },
            select: { email: true, hashedPassword: true },
        }),
    ]);

    return (
        <div className="mx-auto flex max-w-lg flex-col gap-6">
            <div>
                <h1 className="font-heading text-2xl font-bold">Профиль</h1>
                <p className="text-sm text-[var(--color-text-secondary)]">
                    Цель, параметры и ограничения — используются для
                    рекомендаций в будущих фазах.
                </p>
            </div>
            <ProfileForm
                initial={{
                    goal: profile?.goal ?? null,
                    heightCm: profile?.heightCm ?? null,
                    weightKg: profile?.weightKg ?? null,
                    allergies: profile?.allergies ?? null,
                    restrictions: profile?.restrictions ?? null,
                }}
            />
            <DeleteAccountForm
                googleOnly={!user?.hashedPassword}
                isDemo={isDemoEmail(user?.email)}
            />
        </div>
    );
}
