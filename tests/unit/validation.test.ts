import { describe, expect, it } from "vitest";
import {
    emailSchema,
    habitLogSchema,
    loginSchema,
    mealLogSchema,
    passwordSchema,
    registerSchema,
    weightLogSchema,
} from "@/lib/validation";
import {
    checkRateLimit,
    getClientIp,
    resetRateLimitsForTests,
} from "@/lib/rate-limit";

describe("validation schemas", () => {
    it("normalizes emails and rejects invalid ones", () => {
        expect(emailSchema.parse("  User@Example.COM ")).toBe(
            "user@example.com",
        );
        expect(emailSchema.safeParse("not-an-email").success).toBe(false);
    });

    it("enforces password length and confirmation", () => {
        expect(passwordSchema.safeParse("short").success).toBe(false);
        expect(
            registerSchema.safeParse({
                email: "user@example.com",
                password: "password123",
                confirmPassword: "different",
            }).success,
        ).toBe(false);
        expect(
            registerSchema.safeParse({
                email: "user@example.com",
                password: "password123",
                confirmPassword: "password123",
            }).success,
        ).toBe(true);
    });

    it("validates login", () => {
        expect(
            loginSchema.safeParse({
                email: "user@example.com",
                password: "x",
            }).success,
        ).toBe(true);
        expect(
            loginSchema.safeParse({ email: "user@example.com", password: "" })
                .success,
        ).toBe(false);
    });

    it("validates weight, habit and meal logs", () => {
        expect(weightLogSchema.safeParse({ weightKg: 80 }).success).toBe(true);
        expect(weightLogSchema.safeParse({ weightKg: 0 }).success).toBe(false);
        expect(habitLogSchema.safeParse({}).success).toBe(false);
        expect(
            habitLogSchema.safeParse({ waterMl: 2000, sleepHours: 7.5 })
                .success,
        ).toBe(true);
        expect(habitLogSchema.safeParse({ waterMl: 99999 }).success).toBe(
            false,
        );
        expect(
            mealLogSchema.safeParse({
                name: "Каша",
                calories: 350,
                proteinG: null,
                fatG: null,
                carbsG: null,
            }).success,
        ).toBe(true);
        expect(
            mealLogSchema.safeParse({
                name: "",
                calories: 0,
                proteinG: null,
                fatG: null,
                carbsG: null,
            }).success,
        ).toBe(false);
    });
});

describe("rate limit", () => {
    it("blocks after limit within window and resets", () => {
        resetRateLimitsForTests();
        expect(checkRateLimit("k", 2, 1000).allowed).toBe(true);
        expect(checkRateLimit("k", 2, 1000).allowed).toBe(true);
        expect(checkRateLimit("k", 2, 1000).allowed).toBe(false);
        resetRateLimitsForTests();
        expect(checkRateLimit("k", 2, 1000).allowed).toBe(true);
    });
});

describe("getClientIp", () => {
    const headers = (values: Record<string, string>) => ({
        get(name: string) {
            return values[name.toLowerCase()] ?? null;
        },
    });

    it("prefers x-real-ip", () => {
        expect(
            getClientIp(
                headers({
                    "x-real-ip": "203.0.113.5",
                    "x-forwarded-for": "1.2.3.4, 10.0.0.1",
                }),
            ),
        ).toBe("203.0.113.5");
    });

    it("uses the rightmost forwarded hop when x-real-ip is absent", () => {
        expect(
            getClientIp(headers({ "x-forwarded-for": "1.2.3.4, 10.0.0.9" })),
        ).toBe("10.0.0.9");
    });

    it("falls back to unknown", () => {
        expect(getClientIp(headers({}))).toBe("unknown");
    });
});
