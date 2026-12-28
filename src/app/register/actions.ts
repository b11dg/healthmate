"use server";

import { AuthError } from "next-auth";
import { unstable_rethrow } from "next/navigation";
import { signIn } from "@/lib/auth";
import { checkRateLimit } from "@/lib/rate-limit";
import { normalizeEmail } from "@/lib/email";
import { firstIssueMessage, registerSchema } from "@/lib/validation";
import { createUser, UserAlreadyExistsError } from "@/lib/users";

export async function registerAction(
    _prevState: string | null,
    formData: FormData,
) {
    const email = formData.get("email");
    const password = formData.get("password");
    const confirmPassword = formData.get("confirmPassword");

    if (
        typeof email !== "string" ||
        typeof password !== "string" ||
        typeof confirmPassword !== "string" ||
        !email ||
        !password
    ) {
        return "Введите email и пароль";
    }

    const parsed = registerSchema.safeParse({
        email,
        password,
        confirmPassword,
    });
    if (!parsed.success) {
        return firstIssueMessage(parsed.error);
    }
    const normalizedEmail = normalizeEmail(parsed.data.email);

    const rate = checkRateLimit(
        `register:${normalizedEmail}`,
        5,
        15 * 60 * 1000,
    );
    if (!rate.allowed) {
        return "Слишком много попыток регистрации — попробуйте позже.";
    }

    try {
        await createUser(normalizedEmail, parsed.data.password);
    } catch (error) {
        if (error instanceof UserAlreadyExistsError) {
            return "Пользователь с таким email уже существует";
        }
        console.error("registerAction: createUser failed", error);
        return "Не удалось зарегистрироваться — сервис временно недоступен. Попробуйте позже.";
    }

    try {
        await signIn("credentials", {
            email: normalizedEmail,
            password: parsed.data.password,
            redirectTo: "/profile",
        });
    } catch (error) {
        unstable_rethrow(error);
        if (error instanceof AuthError) {
            return "Регистрация прошла, но вход не удался — попробуйте войти вручную";
        }
        console.error("registerAction: signIn failed", error);
        return "Регистрация прошла, но вход не удался — попробуйте войти вручную";
    }

    return null;
}
