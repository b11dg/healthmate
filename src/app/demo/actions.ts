"use server";

import { AuthError } from "next-auth";
import { headers } from "next/headers";
import { unstable_rethrow } from "next/navigation";
import { signIn } from "@/lib/auth";
import { getDemoCredentials } from "@/lib/demo";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";

export async function demoLoginAction(
    _prevState: string | null,
    _formData: FormData,
): Promise<string | null> {
    const credentials = getDemoCredentials();
    if (!credentials) {
        return "Демо-режим временно недоступен.";
    }

    const requestHeaders = await headers();
    const ip = getClientIp(requestHeaders);
    const rate = checkRateLimit(`demo-login:${ip}`, 20, 60 * 1000);
    if (!rate.allowed) {
        return "Слишком много попыток входа в демо — попробуйте через минуту.";
    }

    try {
        await signIn("credentials", {
            email: credentials.email,
            password: credentials.password,
            redirectTo: "/dashboard",
        });
    } catch (error) {
        unstable_rethrow(error);
        if (error instanceof AuthError) {
            return "Не удалось войти в демо. Попробуйте ещё раз.";
        }
        console.error("demoLoginAction failed", error);
        return "Не удалось войти в демо — сервис временно недоступен. Попробуйте позже.";
    }

    void _prevState;
    void _formData;
    return null;
}
