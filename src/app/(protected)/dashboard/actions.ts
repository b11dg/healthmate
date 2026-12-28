"use server";

import { revalidatePath } from "next/cache";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { checkAndAwardAchievements } from "@/lib/badges";
import {
    firstIssueMessage,
    habitLogSchema,
    mealLogSchema,
    weightLogSchema,
} from "@/lib/validation";

function todayDate() {
    const now = new Date();
    return new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()));
}

async function requireUserId() {
    const session = await auth();
    if (!session?.user?.id) throw new Error("Unauthorized");
    return session.user.id;
}

export async function logWeight(_prevState: string | null, formData: FormData) {
    const userId = await requireUserId();
    const parsed = weightLogSchema.safeParse({
        weightKg: Number(formData.get("weightKg")),
    });
    if (!parsed.success) return firstIssueMessage(parsed.error);
    const { weightKg } = parsed.data;

    try {
        await prisma.weightLog.upsert({
            where: { userId_date: { userId, date: todayDate() } },
            create: { userId, date: todayDate(), weightKg },
            update: { weightKg },
        });
    } catch (error) {
        console.error("logWeight failed", error);
        return "Не удалось сохранить вес — сервис временно недоступен. Попробуйте позже.";
    }

    revalidatePath("/dashboard");
    return null;
}

export async function logHabit(_prevState: string | null, formData: FormData) {
    const userId = await requireUserId();
    const waterRaw = formData.get("waterMl");
    const sleepRaw = formData.get("sleepHours");
    const waterMl =
        typeof waterRaw === "string" && waterRaw ? Number(waterRaw) : undefined;
    const sleepHours =
        typeof sleepRaw === "string" && sleepRaw ? Number(sleepRaw) : undefined;

    const parsed = habitLogSchema.safeParse({ waterMl, sleepHours });
    if (!parsed.success) {
        return firstIssueMessage(parsed.error);
    }

    try {
        await prisma.habitLog.upsert({
            where: { userId_date: { userId, date: todayDate() } },
            create: { userId, date: todayDate(), waterMl, sleepHours },
            update: {
                ...(waterMl !== undefined ? { waterMl } : {}),
                ...(sleepHours !== undefined ? { sleepHours } : {}),
            },
        });
        await checkAndAwardAchievements(userId);
    } catch (error) {
        console.error("logHabit failed", error);
        return "Не удалось сохранить — сервис временно недоступен. Попробуйте позже.";
    }

    revalidatePath("/dashboard");
    return null;
}

export async function logMeal(_prevState: string | null, formData: FormData) {
    const userId = await requireUserId();
    const name = formData.get("name");
    const calories = Number(formData.get("calories"));
    const proteinG = formData.get("proteinG")
        ? Number(formData.get("proteinG"))
        : null;
    const fatG = formData.get("fatG") ? Number(formData.get("fatG")) : null;
    const carbsG = formData.get("carbsG")
        ? Number(formData.get("carbsG"))
        : null;

    const parsed = mealLogSchema.safeParse({
        name: typeof name === "string" ? name : "",
        calories,
        proteinG: proteinG ?? null,
        fatG: fatG ?? null,
        carbsG: carbsG ?? null,
    });
    if (!parsed.success) {
        return firstIssueMessage(parsed.error);
    }

    try {
        await prisma.mealLog.create({
            data: {
                userId,
                name: parsed.data.name,
                calories: parsed.data.calories,
                proteinG: parsed.data.proteinG,
                fatG: parsed.data.fatG,
                carbsG: parsed.data.carbsG,
            },
        });
        await checkAndAwardAchievements(userId);
    } catch (error) {
        console.error("logMeal failed", error);
        return "Не удалось сохранить приём пищи — сервис временно недоступен. Попробуйте позже.";
    }

    revalidatePath("/dashboard");
    return null;
}
