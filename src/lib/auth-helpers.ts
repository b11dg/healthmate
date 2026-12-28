import { isDemoEmail } from "@/lib/demo-config";

type Env = Record<string, string | undefined>;

export type GoogleProfileLike = {
    email?: string | null;
    email_verified?: boolean | null;
};

export function isGoogleAuthEnabled(env: Env = process.env): boolean {
    return Boolean(
        env.AUTH_GOOGLE_ID?.trim() && env.AUTH_GOOGLE_SECRET?.trim(),
    );
}

export function isGoogleProfileAllowed(
    profile: GoogleProfileLike,
    env: Env = process.env,
): boolean {
    const email = profile.email?.trim();
    if (!email || profile.email_verified !== true) return false;
    if (isDemoEmail(email, env)) return false;
    return true;
}

const OAUTH_ERROR_MESSAGES: Record<string, string> = {
    AccessDenied:
        "Вход через Google отменён или отклонён. Попробуйте ещё раз или войдите по паролю.",
    OAuthAccountNotLinked:
        "Не удалось связать аккаунт Google с существующим аккаунтом. Войдите по паролю.",
    OAuthCallback:
        "Не удалось завершить вход через Google. Попробуйте ещё раз.",
    OAuthSignin: "Не удалось начать вход через Google. Попробуйте ещё раз.",
    OAuthCreateAccount:
        "Не удалось создать аккаунт через Google. Попробуйте ещё раз.",
    Configuration: "Вход через Google временно не настроен.",
    CredentialsSignin: "Неверный email или пароль.",
    Callback: "Не удалось завершить вход. Попробуйте ещё раз.",
    Default: "Не удалось войти через Google. Попробуйте ещё раз.",
};

export function mapOAuthError(code: string | null | undefined): string | null {
    if (!code) return null;
    return (
        OAUTH_ERROR_MESSAGES[code] ??
        "Не удалось войти через Google. Попробуйте ещё раз."
    );
}
