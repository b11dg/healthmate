import { normalizeEmail } from "@/lib/email";

export const DEMO_LIMITS = {
    messagesPerDay: 20,
    uploadsPerDay: 3,
} as const;

export const MAX_CHAT_MESSAGE_LENGTH = 4000;
export const MAX_CHAT_HISTORY_MESSAGES = 40;
export const MAX_CHAT_HISTORY_CHARS = 32000;
export const MAX_CHAT_HISTORY_MESSAGES_ACCEPTED = 2000;
export const MAX_CHAT_REQUEST_BYTES = 1_000_000;

type Env = Record<string, string | undefined>;

export function isDemoModeEnabled(env: Env = process.env): boolean {
    return (
        env.DEMO_MODE === "true" &&
        Boolean(env.DEMO_EMAIL?.trim()) &&
        Boolean(env.DEMO_PASSWORD)
    );
}

export function getDemoEmail(env: Env = process.env): string | null {
    const email = env.DEMO_EMAIL?.trim();
    return email ? normalizeEmail(email) : null;
}

export function isDemoEmail(
    email: string | null | undefined,
    env: Env = process.env,
): boolean {
    const demoEmail = getDemoEmail(env);
    if (!email || !demoEmail) return false;
    return normalizeEmail(email) === demoEmail;
}
