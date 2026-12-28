import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
    createGoogleLinkToken,
    verifyGoogleLinkToken,
} from "@/lib/google-link";

const TEST_SECRET = "test-auth-secret-for-google-link-tokens";

describe("Google link tokens", () => {
    beforeEach(() => {
        vi.stubEnv("AUTH_SECRET", TEST_SECRET);
    });

    afterEach(() => {
        vi.useRealTimers();
        vi.unstubAllEnvs();
    });

    it("creates and verifies a valid token", () => {
        const token = createGoogleLinkToken({
            email: "nickybondarinno@gmail.com",
            sub: "google-sub-123",
        });

        expect(token).toMatch(/^[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+$/);

        const payload = verifyGoogleLinkToken(token);
        expect(payload).not.toBeNull();
        expect(payload?.email).toBe("nickybondarinno@gmail.com");
        expect(payload?.sub).toBe("google-sub-123");
        expect(payload?.exp).toBeGreaterThan(Date.now());
        expect(payload?.exp).toBeLessThanOrEqual(
            Date.now() + 10 * 60 * 1000 + 1000,
        );
    });

    it("rejects tampered tokens", () => {
        const token = createGoogleLinkToken({
            email: "user@example.com",
            sub: "google-sub-123",
        });
        const [body, signature] = token.split(".");
        const tamperedBody =
            body.slice(0, -1) + (body.endsWith("A") ? "B" : "A");
        const tamperedSignature =
            signature.slice(0, -1) + (signature.endsWith("A") ? "B" : "A");

        expect(
            verifyGoogleLinkToken(`${tamperedBody}.${signature}`),
        ).toBeNull();
        expect(
            verifyGoogleLinkToken(`${body}.${tamperedSignature}`),
        ).toBeNull();
        expect(verifyGoogleLinkToken(`${token}x`)).toBeNull();
        expect(verifyGoogleLinkToken("not-a-token")).toBeNull();
        expect(verifyGoogleLinkToken("")).toBeNull();
        expect(verifyGoogleLinkToken(null)).toBeNull();
    });

    it("rejects expired tokens", () => {
        vi.useFakeTimers();
        vi.setSystemTime(new Date("2026-01-01T00:00:00.000Z"));

        const token = createGoogleLinkToken({
            email: "user@example.com",
            sub: "google-sub-123",
        });
        expect(verifyGoogleLinkToken(token)).not.toBeNull();

        vi.setSystemTime(new Date("2026-01-01T00:10:00.000Z"));
        expect(verifyGoogleLinkToken(token)).toBeNull();
    });

    it("rejects tokens signed with a different secret", () => {
        const token = createGoogleLinkToken({
            email: "user@example.com",
            sub: "google-sub-123",
        });
        vi.stubEnv("AUTH_SECRET", "another-secret");
        expect(verifyGoogleLinkToken(token)).toBeNull();
    });
});
