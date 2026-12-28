import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { normalizeEmail } from "@/lib/email";
import { computeFlag } from "@/lib/lab-flag";
import { normalizeLabResultName } from "@/lib/lab-name";
import { checkAndAwardAchievements } from "@/lib/badges";
import { deleteUserLabFiles } from "@/lib/lab-storage";

type DemoResult = {
    name: string;
    value: number;
    unit: string;
    refLow: number | null;
    refHigh: number | null;
};

type DemoReport = {
    daysAgo: number;
    fileName: string;
    results: DemoResult[];
};

const DEMO_PROFILE = {
    goal: "lose",
    heightCm: 178,
    weightKg: 81.4,
    allergies: "Нет",
    restrictions: "Без лактозы",
};

const DEMO_REPORTS: DemoReport[] = [
    {
        daysAgo: 28,
        fileName: "demo-lab-report-1.pdf",
        results: [
            {
                name: "Гемоглобин",
                value: 128,
                unit: "г/л",
                refLow: 130,
                refHigh: 175,
            },
            {
                name: "Ферритин",
                value: 14,
                unit: "нг/мл",
                refLow: 15,
                refHigh: 200,
            },
            {
                name: "Глюкоза",
                value: 5.6,
                unit: "ммоль/л",
                refLow: 3.9,
                refHigh: 6.1,
            },
            {
                name: "Холестерин общий",
                value: 5.8,
                unit: "ммоль/л",
                refLow: 3.0,
                refHigh: 5.2,
            },
            {
                name: "ЛПНП",
                value: 3.9,
                unit: "ммоль/л",
                refLow: 0,
                refHigh: 3.0,
            },
            {
                name: "ЛПВП",
                value: 1.1,
                unit: "ммоль/л",
                refLow: 1.0,
                refHigh: 2.2,
            },
            {
                name: "Триглицериды",
                value: 1.9,
                unit: "ммоль/л",
                refLow: 0.4,
                refHigh: 1.7,
            },
            {
                name: "ТТГ",
                value: 2.1,
                unit: "мМЕ/л",
                refLow: 0.4,
                refHigh: 4.2,
            },
            {
                name: "АЛТ",
                value: 32,
                unit: "Ед/л",
                refLow: 0,
                refHigh: 40,
            },
            {
                name: "АСТ",
                value: 24,
                unit: "Ед/л",
                refLow: 0,
                refHigh: 40,
            },
            {
                name: "Витамин D (25-OH)",
                value: 18,
                unit: "нг/мл",
                refLow: 30,
                refHigh: 100,
            },
            {
                name: "СРБ",
                value: 4.2,
                unit: "мг/л",
                refLow: 0,
                refHigh: 3.0,
            },
        ],
    },
    {
        daysAgo: 14,
        fileName: "demo-lab-report-2.pdf",
        results: [
            {
                name: "Гемоглобин",
                value: 132,
                unit: "г/л",
                refLow: 130,
                refHigh: 175,
            },
            {
                name: "Ферритин",
                value: 19,
                unit: "нг/мл",
                refLow: 15,
                refHigh: 200,
            },
            {
                name: "Глюкоза",
                value: 5.4,
                unit: "ммоль/л",
                refLow: 3.9,
                refHigh: 6.1,
            },
            {
                name: "Холестерин общий",
                value: 5.5,
                unit: "ммоль/л",
                refLow: 3.0,
                refHigh: 5.2,
            },
            {
                name: "ЛПНП",
                value: 3.6,
                unit: "ммоль/л",
                refLow: 0,
                refHigh: 3.0,
            },
            {
                name: "ЛПВП",
                value: 1.2,
                unit: "ммоль/л",
                refLow: 1.0,
                refHigh: 2.2,
            },
            {
                name: "Триглицериды",
                value: 1.6,
                unit: "ммоль/л",
                refLow: 0.4,
                refHigh: 1.7,
            },
            {
                name: "ТТГ",
                value: 2.0,
                unit: "мМЕ/л",
                refLow: 0.4,
                refHigh: 4.2,
            },
            {
                name: "АЛТ",
                value: 29,
                unit: "Ед/л",
                refLow: 0,
                refHigh: 40,
            },
            {
                name: "АСТ",
                value: 22,
                unit: "Ед/л",
                refLow: 0,
                refHigh: 40,
            },
            {
                name: "Витамин D (25-OH)",
                value: 24,
                unit: "нг/мл",
                refLow: 30,
                refHigh: 100,
            },
            {
                name: "СРБ",
                value: 3.1,
                unit: "мг/л",
                refLow: 0,
                refHigh: 3.0,
            },
        ],
    },
    {
        daysAgo: 2,
        fileName: "demo-lab-report-3.pdf",
        results: [
            {
                name: "Гемоглобин",
                value: 136,
                unit: "г/л",
                refLow: 130,
                refHigh: 175,
            },
            {
                name: "Ферритин",
                value: 27,
                unit: "нг/мл",
                refLow: 15,
                refHigh: 200,
            },
            {
                name: "Глюкоза",
                value: 5.2,
                unit: "ммоль/л",
                refLow: 3.9,
                refHigh: 6.1,
            },
            {
                name: "Холестерин общий",
                value: 5.1,
                unit: "ммоль/л",
                refLow: 3.0,
                refHigh: 5.2,
            },
            {
                name: "ЛПНП",
                value: 3.3,
                unit: "ммоль/л",
                refLow: 0,
                refHigh: 3.0,
            },
            {
                name: "ЛПВП",
                value: 1.3,
                unit: "ммоль/л",
                refLow: 1.0,
                refHigh: 2.2,
            },
            {
                name: "Триглицериды",
                value: 1.4,
                unit: "ммоль/л",
                refLow: 0.4,
                refHigh: 1.7,
            },
            {
                name: "ТТГ",
                value: 1.9,
                unit: "мМЕ/л",
                refLow: 0.4,
                refHigh: 4.2,
            },
            {
                name: "АЛТ",
                value: 26,
                unit: "Ед/л",
                refLow: 0,
                refHigh: 40,
            },
            {
                name: "АСТ",
                value: 21,
                unit: "Ед/л",
                refLow: 0,
                refHigh: 40,
            },
            {
                name: "Витамин D (25-OH)",
                value: 31,
                unit: "нг/мл",
                refLow: 30,
                refHigh: 100,
            },
            {
                name: "СРБ",
                value: 2.0,
                unit: "мг/л",
                refLow: 0,
                refHigh: 3.0,
            },
        ],
    },
];

const MEAL_TEMPLATES = [
    {
        time: "08:00",
        name: "Овсянка с ягодами и орехами",
        calories: 420,
        proteinG: 16,
        fatG: 12,
        carbsG: 61,
    },
    {
        time: "13:00",
        name: "Куриная грудка с гречкой и овощами",
        calories: 560,
        proteinG: 42,
        fatG: 14,
        carbsG: 62,
    },
    {
        time: "19:00",
        name: "Лосось с рисом и салатом",
        calories: 610,
        proteinG: 38,
        fatG: 24,
        carbsG: 58,
    },
];

function utcDay(daysAgo: number): Date {
    const now = new Date();
    return new Date(
        Date.UTC(
            now.getUTCFullYear(),
            now.getUTCMonth(),
            now.getUTCDate() - daysAgo,
        ),
    );
}

function withTime(day: Date, hour: number): Date {
    const date = new Date(day);
    date.setUTCHours(hour, 0, 0, 0);
    return date;
}

function hashPassword(password: string): Promise<string> {
    return bcrypt.hash(password, 10);
}

export async function resetDemoUser() {
    const rawEmail = process.env.DEMO_EMAIL?.trim();
    const password = process.env.DEMO_PASSWORD;
    if (!rawEmail || !password) {
        throw new Error(
            "Для демо-сида нужны переменные окружения DEMO_EMAIL и DEMO_PASSWORD",
        );
    }
    if (password.length < 8) {
        throw new Error("DEMO_PASSWORD должен быть не короче 8 символов");
    }
    const email = normalizeEmail(rawEmail);

    const existing = await prisma.user.findFirst({
        where: { email: { equals: email, mode: "insensitive" } },
    });
    const hashedPassword = await hashPassword(password);
    let user: { id: string; email: string };
    if (existing) {
        try {
            await deleteUserLabFiles(existing.id);
        } catch (error) {
            console.warn(
                "Не удалось очистить файлы демо-пользователя в Storage:",
                error,
            );
        }
        user = await prisma.$transaction(async (tx) => {
            await tx.profile.deleteMany({ where: { userId: existing.id } });
            await tx.weightLog.deleteMany({ where: { userId: existing.id } });
            await tx.habitLog.deleteMany({ where: { userId: existing.id } });
            await tx.mealLog.deleteMany({ where: { userId: existing.id } });
            await tx.labReport.deleteMany({ where: { userId: existing.id } });
            await tx.conversation.deleteMany({
                where: { userId: existing.id },
            });
            await tx.achievement.deleteMany({ where: { userId: existing.id } });
            return tx.user.update({
                where: { id: existing.id },
                data: { email, hashedPassword },
            });
        });
    } else {
        user = await prisma.user.create({
            data: { email, hashedPassword },
        });
    }

    await prisma.profile.create({
        data: { userId: user.id, ...DEMO_PROFILE },
    });

    const days = 35;
    const weightLogs = [];
    const habitLogs = [];
    const mealLogs = [];
    for (let index = 0; index < days; index++) {
        const daysAgo = days - 1 - index;
        const date = utcDay(daysAgo);
        const weightKg = Number(
            (83.2 - index * 0.06 + Math.sin(index / 3) * 0.15).toFixed(1),
        );
        weightLogs.push({ userId: user.id, date, weightKg });
        habitLogs.push({
            userId: user.id,
            date,
            waterMl: 1900 + ((index * 170) % 600),
            sleepHours: Number((7.4 + Math.sin(index / 2.5) * 0.6).toFixed(1)),
        });
        for (const meal of MEAL_TEMPLATES) {
            const hour = Number(meal.time.slice(0, 2));
            mealLogs.push({
                userId: user.id,
                name: meal.name,
                calories: meal.calories,
                proteinG: meal.proteinG,
                fatG: meal.fatG,
                carbsG: meal.carbsG,
                eatenAt: withTime(date, hour),
            });
        }
    }

    await prisma.weightLog.createMany({ data: weightLogs });
    await prisma.habitLog.createMany({ data: habitLogs });
    await prisma.mealLog.createMany({ data: mealLogs });

    for (const report of DEMO_REPORTS) {
        const date = utcDay(report.daysAgo);
        await prisma.labReport.create({
            data: {
                userId: user.id,
                fileName: report.fileName,
                filePath: "",
                status: "done",
                reportDate: date,
                createdAt: withTime(date, 10),
                results: {
                    create: report.results.map((result) => ({
                        name: normalizeLabResultName(result.name),
                        value: result.value,
                        unit: result.unit,
                        refLow: result.refLow,
                        refHigh: result.refHigh,
                        flag: computeFlag(
                            result.value,
                            result.refLow,
                            result.refHigh,
                        ),
                    })),
                },
            },
        });
    }

    const conversation = await prisma.conversation.create({
        data: {
            userId: user.id,
            title: "Разбор последнего анализа",
            createdAt: withTime(utcDay(2), 12),
        },
    });
    await prisma.chatMessage.createMany({
        data: [
            {
                conversationId: conversation.id,
                role: "user",
                content:
                    "Объясни мой последний анализ простыми словами и на что стоит обратить внимание.",
                createdAt: withTime(utcDay(2), 12),
            },
            {
                conversationId: conversation.id,
                role: "assistant",
                content:
                    "В последнем анализе большинство показателей вернулись в норму: гемоглобин 136 г/л, холестерин 5,1 ммоль/л, витамин D 31 нг/мл. Обратить внимание стоит на ферритин (27 нг/мл — ниже комфортного уровня) и ЛПНП (3,3 ммоль/л — чуть выше целевого). Это справочная информация: обсудите динамику с врачом.",
                createdAt: withTime(utcDay(2), 12),
            },
            {
                conversationId: conversation.id,
                role: "user",
                content: "Что изменилось по сравнению с предыдущим анализом?",
                createdAt: withTime(utcDay(2), 12),
            },
            {
                conversationId: conversation.id,
                role: "assistant",
                content:
                    "За две недели улучшились ЛПНП (3,6 → 3,3 ммоль/л), триглицериды (1,6 → 1,4), витамин D (24 → 31) и СРБ (3,1 → 2,0). Ферритин вырос с 19 до 27 нг/мл, но остаётся ниже комфортного уровня. Это демонстрационные синтетические данные.",
                createdAt: withTime(utcDay(2), 12),
            },
        ],
    });

    await checkAndAwardAchievements(user.id);

    return {
        userId: user.id,
        email: user.email,
        weightLogs: weightLogs.length,
        habitLogs: habitLogs.length,
        mealLogs: mealLogs.length,
        labReports: DEMO_REPORTS.length,
    };
}
