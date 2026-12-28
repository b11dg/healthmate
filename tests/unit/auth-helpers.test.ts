import { describe, expect, it } from "vitest";
import { isDemoEmail, isDemoModeEnabled } from "@/lib/demo-config";
import {
    isGoogleAuthEnabled,
    isGoogleProfileAllowed,
    mapOAuthError,
} from "@/lib/auth-helpers";
import { normalizeEmail } from "@/lib/email";

describe("normalizeEmail", () => {
    it("trims and lowercases", () => {
        expect(normalizeEmail("  Demo@Example.COM ")).toBe("demo@example.com");
    });
});

describe("Google auth helpers", () => {
    it("is enabled only when both env vars are present", () => {
        expect(isGoogleAuthEnabled({})).toBe(false);
        expect(isGoogleAuthEnabled({ AUTH_GOOGLE_ID: "id" })).toBe(false);
        expect(
            isGoogleAuthEnabled({
                AUTH_GOOGLE_ID: "id",
                AUTH_GOOGLE_SECRET: "secret",
            }),
        ).toBe(true);
    });

    it("requires verified email and blocks demo email", () => {
        const env = { DEMO_EMAIL: "demo@healthmate.example" };
        expect(
            isGoogleProfileAllowed(
                { email: "user@example.com", email_verified: true },
                env,
            ),
        ).toBe(true);
        expect(
            isGoogleProfileAllowed(
                { email: "user@example.com", email_verified: false },
                env,
            ),
        ).toBe(false);
        expect(
            isGoogleProfileAllowed(
                { email: "USER@example.com", email_verified: null },
                env,
            ),
        ).toBe(false);
        expect(
            isGoogleProfileAllowed(
                { email: "demo@healthmate.example", email_verified: true },
                env,
            ),
        ).toBe(false);
        expect(
            isGoogleProfileAllowed({ email: "", email_verified: true }, env),
        ).toBe(false);
    });

    it("maps OAuth error codes to readable messages", () => {
        expect(mapOAuthError("AccessDenied")).toContain("отменён");
        expect(mapOAuthError("OAuthCallback")).toContain("Google");
        expect(mapOAuthError("Configuration")).toContain("не настроен");
        expect(mapOAuthError("Unknown")).toContain("Google");
        expect(mapOAuthError(undefined)).toBeNull();
    });
});

describe("demo helpers", () => {
    const env = {
        DEMO_MODE: "true",
        DEMO_EMAIL: "demo@healthmate.example",
        DEMO_PASSWORD: "secret123",
    };

    it("requires mode flag and credentials", () => {
        expect(isDemoModeEnabled(env)).toBe(true);
        expect(isDemoModeEnabled({ ...env, DEMO_MODE: "false" })).toBe(false);
        expect(isDemoModeEnabled({ ...env, DEMO_PASSWORD: "" })).toBe(false);
    });

    it("matches demo email case-insensitively", () => {
        expect(isDemoEmail("DEMO@healthmate.example", env)).toBe(true);
        expect(isDemoEmail("other@example.com", env)).toBe(false);
        expect(isDemoEmail(null, env)).toBe(false);
    });
});
