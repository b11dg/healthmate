"use server";

import { AuthError } from "next-auth";
import { unstable_rethrow } from "next/navigation";
import bcrypt from "bcryptjs";
import { signIn } from "@/lib/auth";
import { verifyGoogleLinkToken } from "@/lib/google-link";
import { normalizeEmail } from "@/lib/email";
import { checkRateLimit } from "@/lib/rate-limit";
import { findUserByEmail } from "@/lib/users";
import { firstIssueMessage, loginSchema } from "@/lib/validation";
import { prisma } from "@/lib/prisma";

const INVALID_LINK_MESSAGE =
    "Ссылка для привязки недействительна или истекла. Попробуйте войти через Google ещё раз.";

export async function linkGoogleAction(
    _prevState: string | null,
    formData: FormData,
) {
    const token = formData.get("token");
    const password = formData.get("password");

    if (typeof token !== "string" || !token) {
        return INVALID_LINK_MESSAGE;
    }
    if (typeof password !== "string" || !password) {
        return "Введите пароль";
    }

    const payload = verifyGoogleLinkToken(token);
    if (!payload) {
        return INVALID_LINK_MESSAGE;
    }

    const normalizedEmail = normalizeEmail(payload.email);
    const parsed = loginSchema.safeParse({
        email: normalizedEmail,
        password,
    });
    if (!parsed.success) {
        return firstIssueMessage(parsed.error);
    }

    const rate = checkRateLimit(
        `link-google:${normalizedEmail}`,
        10,
        15 * 60 * 1000,
    );
    if (!rate.allowed) {
        return "Слишком много попыток — попробуйте позже.";
    }

    const user = await findUserByEmail(normalizedEmail);
    if (!user || !user.hashedPassword) {
        return "Аккаунт с таким email не найден или не использует пароль.";
    }

    if (user.googleSub && user.googleSub !== payload.sub) {
        return "Этот аккаунт уже привязан к другому Google-аккаунту.";
    }

    const subOwner = await prisma.user.findUnique({
        where: { googleSub: payload.sub },
    });
    if (subOwner && subOwner.id !== user.id) {
        return "Этот Google-аккаунт уже привязан к другому пользователю.";
    }

    const valid = await bcrypt.compare(
        parsed.data.password,
        user.hashedPassword,
    );
    if (!valid) {
        return "Неверный пароль";
    }

    try {
        await prisma.user.update({
            where: { id: user.id },
            data: { googleSub: payload.sub },
        });
    } catch (error) {
        console.error("linkGoogleAction: update failed", error);
        return "Не удалось привязать Google-аккаунт — попробуйте позже.";
    }

    try {
        await signIn("credentials", {
            email: user.email,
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
            return "Google-аккаунт привязан, но войти автоматически не удалось — войдите через Google или по паролю.";
        }
        console.error("linkGoogleAction: signIn failed", error);
        return "Не удалось войти — сервис временно недоступен. Попробуйте позже.";
    }

    return null;
}
