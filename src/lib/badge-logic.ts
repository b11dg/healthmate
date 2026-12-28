export type BadgeKey =
    "STREAK_7" | "FIRST_LAB_REPORT" | "TRACKING_30_DAYS" | "FIRST_CHAT_MESSAGE";

export type Stats = {
    currentStreak: number;
    trackedDays: number;
    doneLabReports: number;
    userChatMessages: number;
};

export type Badge = {
    key: BadgeKey;
    title: string;
    description: string;
    check: (stats: Stats) => boolean;
};

export const BADGES: Badge[] = [
    {
        key: "STREAK_7",
        title: "7 дней подряд",
        description: "Трекинг привычек 7 дней подряд без пропуска",
        check: (stats) => stats.currentStreak >= 7,
    },
    {
        key: "FIRST_LAB_REPORT",
        title: "Первый анализ загружен",
        description: "Загружен и обработан первый анализ крови",
        check: (stats) => stats.doneLabReports >= 1,
    },
    {
        key: "TRACKING_30_DAYS",
        title: "30 дней трекинга",
        description: "Всего 30 дней с хотя бы одной записью",
        check: (stats) => stats.trackedDays >= 30,
    },
    {
        key: "FIRST_CHAT_MESSAGE",
        title: "Первый вопрос в чате",
        description: "Задан первый вопрос AI-чату",
        check: (stats) => stats.userChatMessages >= 1,
    },
];

function dayKey(date: Date) {
    return date.toISOString().slice(0, 10);
}

export function computeStreakFromDates(
    dates: Date[],
    now = new Date(),
): number {
    const activeDays = new Set<string>();
    for (const date of dates) activeDays.add(dayKey(date));

    const cursor = new Date(now);
    cursor.setUTCHours(0, 0, 0, 0);
    if (!activeDays.has(dayKey(cursor))) {
        // Сегодняшний день ещё не закрыт — не считаем его обрывом серии,
        // просто начинаем отсчёт со вчера.
        cursor.setUTCDate(cursor.getUTCDate() - 1);
    }
    let currentStreak = 0;
    while (activeDays.has(dayKey(cursor))) {
        currentStreak++;
        cursor.setUTCDate(cursor.getUTCDate() - 1);
    }
    return currentStreak;
}

export function selectNewBadges(
    stats: Stats,
    earnedKeys: Iterable<string>,
): BadgeKey[] {
    const earned = new Set(earnedKeys);
    return BADGES.filter(
        (badge) => !earned.has(badge.key) && badge.check(stats),
    ).map((badge) => badge.key);
}
