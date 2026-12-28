"use server";

import { AuthError } from "next-auth";
import { unstable_rethrow } from "next/navigation";
import { signIn } from "@/lib/auth";
import { normalizeEmail } from "@/lib/email";
import { firstIssueMessage, loginSchema } from "@/lib/validation";

export async function loginAction(
    _prevState: string | null,
    formData: FormData,
) {
    const email = formData.get("email");
    const password = formData.get("password");

    if (
        typeof email !== "string" ||
        typeof password !== "string" ||
        !email ||
        !password
    ) {
        return "Введите email и пароль";
    }

    const parsed = loginSchema.safeParse({ email, password });
    if (!parsed.success) {
        return firstIssueMessage(parsed.error);
    }
    const normalizedEmail = normalizeEmail(parsed.data.email);

    try {
        await signIn("credentials", {
            email: normalizedEmail,
            password: parsed.data.password,
            redirectTo: "/dashboard",
        });
    } catch (error) {
        unstable_rethrow(error);
        if (error instanceof AuthError) {
            if (
                error.type === "CredentialsSignin" &&
                "code" in error &&
                error.code === "rate_limited"
            ) {
                return "Слишком много попыток входа — попробуйте позже.";
            }
            return "Неверный email или пароль";
        }
        console.error("loginAction failed", error);
        return "Не удалось войти — сервис временно недоступен. Попробуйте позже.";
    }

    return null;
}
