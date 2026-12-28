"use server";

import bcrypt from "bcryptjs";
import { revalidatePath } from "next/cache";
import { auth, signOut } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { isDemoEmail } from "@/lib/demo-config";
import { normalizeEmail } from "@/lib/email";
import { deleteUserLabFiles } from "@/lib/lab-storage";
import { firstIssueMessage, profileSchema } from "@/lib/validation";

function optionalString(value: FormDataEntryValue | null) {
    return typeof value === "string" && value.trim() ? value.trim() : null;
}

function optionalNumber(value: FormDataEntryValue | null) {
    if (typeof value !== "string" || !value.trim()) return null;
    return Number(value);
}

export async function updateProfile(
    _prevState: string | null,
    formData: FormData,
) {
    const session = await auth();
    if (!session?.user?.id) return "Нужно войти в систему";

    const goalRaw = optionalString(formData.get("goal"));
    const parsed = profileSchema.safeParse({
        goal: goalRaw === "" ? null : goalRaw,
        heightCm: optionalNumber(formData.get("heightCm")),
        weightKg: optionalNumber(formData.get("weightKg")),
        allergies: optionalString(formData.get("allergies")),
        restrictions: optionalString(formData.get("restrictions")),
    });
    if (!parsed.success) {
        return firstIssueMessage(parsed.error);
    }

    try {
        await prisma.profile.upsert({
            where: { userId: session.user.id },
            create: { userId: session.user.id, ...parsed.data },
            update: parsed.data,
        });
    } catch (error) {
        console.error("updateProfile failed", error);
        return "Не удалось сохранить профиль — сервис временно недоступен. Попробуйте позже.";
    }

    revalidatePath("/profile");
    return "Профиль сохранён";
}

export async function deleteAccount(
    _prevState: string | null,
    formData: FormData,
): Promise<string | null> {
    const session = await auth();
    if (!session?.user?.id) return "Нужно войти в систему";

    try {
        const user = await prisma.user.findUnique({
            where: { id: session.user.id },
        });
        if (!user) return "Аккаунт не найден";
        if (isDemoEmail(user.email)) {
            return "Демо-аккаунт нельзя удалить — он общий для посетителей.";
        }

        if (user.hashedPassword) {
            const password = formData.get("password");
            if (typeof password !== "string" || !password) {
                return "Введите текущий пароль для подтверждения.";
            }
            const valid = await bcrypt.compare(password, user.hashedPassword);
            if (!valid) return "Неверный пароль.";
        } else {
            const confirmEmail = formData.get("confirmEmail");
            if (
                typeof confirmEmail !== "string" ||
                normalizeEmail(confirmEmail) !== normalizeEmail(user.email)
            ) {
                return "Введите email аккаунта для подтверждения.";
            }
        }

        await deleteUserLabFiles(user.id);
        await prisma.user.delete({ where: { id: user.id } });
    } catch (error) {
        console.error("deleteAccount failed", error);
        return "Не удалось удалить аккаунт — сервис временно недоступен. Попробуйте позже.";
    }

    await signOut({ redirectTo: "/" });
    return null;
}
