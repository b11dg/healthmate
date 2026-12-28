"use server";

import { AuthError } from "next-auth";
import { unstable_rethrow } from "next/navigation";
import { signIn } from "@/lib/auth";
import { isGoogleAuthEnabled } from "@/lib/auth-helpers";

export async function googleSignInAction(
    _prevState: string | null,
    _formData: FormData,
): Promise<string | null> {
    if (!isGoogleAuthEnabled()) {
        return "Вход через Google не настроен.";
    }

    try {
        await signIn("google", { redirectTo: "/dashboard" });
    } catch (error) {
        unstable_rethrow(error);
        if (error instanceof AuthError) {
            return "Не удалось войти через Google. Попробуйте ещё раз.";
        }
        console.error("googleSignInAction failed", error);
        return "Не удалось войти через Google — сервис временно недоступен. Попробуйте позже.";
    }

    void _prevState;
    void _formData;
    return null;
}
