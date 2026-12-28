import { createHmac, timingSafeEqual } from "node:crypto";

const TOKEN_TTL_MS = 10 * 60 * 1000;
const BASE64URL_PATTERN = /^[A-Za-z0-9_-]+$/;

export type GoogleLinkPayload = {
    email: string;
    sub: string;
    exp: number;
};

type GoogleLinkInput = {
    email: string;
    sub: string;
};

function getAuthSecret(): string {
    const secret = process.env.AUTH_SECRET;
    if (!secret) {
        throw new Error("AUTH_SECRET is required to sign Google link tokens");
    }
    return secret;
}

function signBody(body: string): string {
    return createHmac("sha256", getAuthSecret())
        .update(body)
        .digest("base64url");
}

function isExpired(exp: number): boolean {
    if (!Number.isFinite(exp)) return true;
    // Support both millisecond and second epoch values in verification.
    const now = exp > 1e11 ? Date.now() : Math.floor(Date.now() / 1000);
    return exp <= now;
}

export function createGoogleLinkToken(
    payload: GoogleLinkInput,
    ttlMs: number = TOKEN_TTL_MS,
): string {
    const email = payload.email?.trim();
    const sub = payload.sub?.trim();
    if (!email || !sub) {
        throw new Error("email and sub are required for a Google link token");
    }

    const data: GoogleLinkPayload = {
        email,
        sub,
        exp: Date.now() + ttlMs,
    };
    const body = Buffer.from(JSON.stringify(data), "utf8").toString(
        "base64url",
    );
    const signature = signBody(body);
    return `${body}.${signature}`;
}

export function verifyGoogleLinkToken(
    token: string | null | undefined,
): GoogleLinkPayload | null {
    if (!token || typeof token !== "string" || token.length > 4096) {
        return null;
    }

    const parts = token.split(".");
    if (parts.length !== 2) return null;
    const [body, signature] = parts;
    if (
        !body ||
        !signature ||
        !BASE64URL_PATTERN.test(body) ||
        !BASE64URL_PATTERN.test(signature)
    ) {
        return null;
    }

    let expectedSignature: string;
    try {
        expectedSignature = signBody(body);
    } catch {
        return null;
    }

    const providedBuffer = Buffer.from(signature, "utf8");
    const expectedBuffer = Buffer.from(expectedSignature, "utf8");
    if (
        providedBuffer.length !== expectedBuffer.length ||
        !timingSafeEqual(providedBuffer, expectedBuffer)
    ) {
        return null;
    }

    try {
        const decoded = JSON.parse(
            Buffer.from(body, "base64url").toString("utf8"),
        ) as Partial<GoogleLinkPayload> | null;
        if (!decoded || typeof decoded !== "object") return null;
        if (typeof decoded.email !== "string" || !decoded.email.trim()) {
            return null;
        }
        if (typeof decoded.sub !== "string" || !decoded.sub.trim()) {
            return null;
        }
        if (typeof decoded.exp !== "number" || isExpired(decoded.exp)) {
            return null;
        }
        return {
            email: decoded.email,
            sub: decoded.sub,
            exp: decoded.exp,
        };
    } catch {
        return null;
    }
}
