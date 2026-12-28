import { z } from "zod";
import { MAX_CHAT_HISTORY_MESSAGES_ACCEPTED } from "@/lib/demo-config";

export const emailSchema = z
    .string()
    .trim()
    .toLowerCase()
    .min(1, "Введите email и пароль")
    .max(254, "Email слишком длинный")
    .refine((value) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value), {
        message: "Введите корректный email",
    });

export const passwordSchema = z
    .string()
    .min(8, "Пароль должен быть не короче 8 символов")
    .max(128, "Пароль слишком длинный");

export const registerSchema = z
    .object({
        email: emailSchema,
        password: passwordSchema,
        confirmPassword: z.string(),
    })
    .refine((data) => data.password === data.confirmPassword, {
        message: "Пароли не совпадают",
        path: ["confirmPassword"],
    });

export const loginSchema = z.object({
    email: emailSchema,
    password: z.string().min(1, "Введите email и пароль").max(128),
});

export const apiRegisterSchema = z.object({
    email: emailSchema,
    password: passwordSchema,
});

export const profileSchema = z.object({
    goal: z.enum(["lose", "gain", "maintain"]).nullable(),
    heightCm: z.number().int().min(50).max(300).nullable(),
    weightKg: z.number().min(2).max(500).nullable(),
    allergies: z.string().trim().max(500).nullable(),
    restrictions: z.string().trim().max(500).nullable(),
});

export const weightLogSchema = z.object({
    weightKg: z
        .number()
        .finite("Введите вес в кг")
        .min(2, "Вес должен быть от 2 до 500 кг")
        .max(500, "Вес должен быть от 2 до 500 кг"),
});

export const habitLogSchema = z
    .object({
        waterMl: z.number().int().min(0).max(10000).optional(),
        sleepHours: z.number().min(0).max(24).optional(),
    })
    .refine(
        (data) => data.waterMl !== undefined || data.sleepHours !== undefined,
        { message: "Укажите воду или сон" },
    );

export const mealLogSchema = z.object({
    name: z
        .string()
        .trim()
        .min(1, "Укажите название и калории")
        .max(200, "Слишком длинное название"),
    calories: z
        .number()
        .int()
        .min(1, "Укажите название и калории")
        .max(20000, "Слишком большое значение калорий"),
    proteinG: z.number().min(0).max(2000).nullable(),
    fatG: z.number().min(0).max(2000).nullable(),
    carbsG: z.number().min(0).max(2000).nullable(),
});

export const chatRequestSchema = z.object({
    conversationId: z.string().trim().min(1).max(100),
    messages: z
        .array(z.unknown())
        .min(1)
        .max(MAX_CHAT_HISTORY_MESSAGES_ACCEPTED),
});

export function firstIssueMessage(error: z.ZodError): string {
    return error.issues[0]?.message ?? "Проверьте введённые данные";
}
