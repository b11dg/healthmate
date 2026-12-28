import { describe, expect, it } from "vitest";
import {
    computeStreakFromDates,
    selectNewBadges,
    type Stats,
} from "@/lib/badge-logic";

describe("computeStreakFromDates", () => {
    const now = new Date("2026-12-28T12:00:00Z");

    it("counts consecutive days including today", () => {
        const dates = [
            new Date("2026-12-26T00:00:00Z"),
            new Date("2026-12-27T00:00:00Z"),
            new Date("2026-12-28T00:00:00Z"),
        ];
        expect(computeStreakFromDates(dates, now)).toBe(3);
    });

    it("does not break streak when today is not logged yet", () => {
        const dates = [
            new Date("2026-12-26T00:00:00Z"),
            new Date("2026-12-27T00:00:00Z"),
        ];
        expect(computeStreakFromDates(dates, now)).toBe(2);
    });

    it("stops at a gap", () => {
        const dates = [
            new Date("2026-12-24T00:00:00Z"),
            new Date("2026-12-27T00:00:00Z"),
            new Date("2026-12-28T00:00:00Z"),
        ];
        expect(computeStreakFromDates(dates, now)).toBe(2);
    });

    it("returns zero without dates", () => {
        expect(computeStreakFromDates([], now)).toBe(0);
    });
});

describe("selectNewBadges", () => {
    const base: Stats = {
        currentStreak: 0,
        trackedDays: 0,
        doneLabReports: 0,
        userChatMessages: 0,
    };

    it("awards badges by thresholds and skips already earned", () => {
        const stats: Stats = {
            currentStreak: 7,
            trackedDays: 30,
            doneLabReports: 1,
            userChatMessages: 1,
        };
        expect(selectNewBadges(stats, ["STREAK_7"])).toEqual([
            "FIRST_LAB_REPORT",
            "TRACKING_30_DAYS",
            "FIRST_CHAT_MESSAGE",
        ]);
    });

    it("awards nothing for empty stats", () => {
        expect(selectNewBadges(base, [])).toEqual([]);
    });
});
