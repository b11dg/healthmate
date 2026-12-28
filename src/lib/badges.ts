import { prisma } from "@/lib/prisma";
import {
    BADGES,
    computeStreakFromDates,
    selectNewBadges,
    type BadgeKey,
    type Stats,
} from "@/lib/badge-logic";

export { BADGES, computeStreakFromDates, selectNewBadges };
export type { BadgeKey, Stats };

function dayKey(date: Date) {
    return date.toISOString().slice(0, 10);
}

export async function computeStats(userId: string): Promise<Stats> {
    const [habitDates, mealDates, doneLabReports, userChatMessages] =
        await Promise.all([
            prisma.habitLog.findMany({
                where: { userId },
                select: { date: true },
            }),
            prisma.mealLog.findMany({
                where: { userId },
                select: { eatenAt: true },
            }),
            prisma.labReport.count({ where: { userId, status: "done" } }),
            prisma.chatMessage.count({
                where: { role: "user", conversation: { userId } },
            }),
        ]);

    const activeDays = new Set<string>();
    for (const row of habitDates) activeDays.add(dayKey(row.date));
    for (const row of mealDates) activeDays.add(dayKey(row.eatenAt));

    const allDates = [
        ...habitDates.map((row) => row.date),
        ...mealDates.map((row) => row.eatenAt),
    ];

    return {
        currentStreak: computeStreakFromDates(allDates),
        trackedDays: activeDays.size,
        doneLabReports,
        userChatMessages,
    };
}

export async function checkAndAwardAchievements(
    userId: string,
): Promise<BadgeKey[]> {
    const [stats, earned] = await Promise.all([
        computeStats(userId),
        prisma.achievement.findMany({
            where: { userId },
            select: { badgeKey: true },
        }),
    ]);
    const newlyEarned = selectNewBadges(
        stats,
        earned.map((row) => row.badgeKey),
    );

    if (newlyEarned.length > 0) {
        await prisma.achievement.createMany({
            data: newlyEarned.map((badgeKey) => ({ userId, badgeKey })),
            skipDuplicates: true,
        });
    }

    return newlyEarned;
}

export type AchievementsSummary = {
    currentStreak: number;
    earned: {
        key: BadgeKey;
        title: string;
        description: string;
        earnedAt: Date;
    }[];
};

export async function getAchievementsSummary(
    userId: string,
): Promise<AchievementsSummary> {
    const [stats, rows] = await Promise.all([
        computeStats(userId),
        prisma.achievement.findMany({
            where: { userId },
            orderBy: { earnedAt: "asc" },
        }),
    ]);

    const byKey = new Map(BADGES.map((badge) => [badge.key, badge]));
    const earned = rows.flatMap((row) => {
        const badge = byKey.get(row.badgeKey as BadgeKey);
        if (!badge) return [];
        return [
            {
                key: badge.key,
                title: badge.title,
                description: badge.description,
                earnedAt: row.earnedAt,
            },
        ];
    });

    return { currentStreak: stats.currentStreak, earned };
}
