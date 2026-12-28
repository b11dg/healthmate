import { prisma } from "@/lib/prisma";
import { DEMO_LIMITS, isDemoEmail } from "@/lib/demo-config";

export function startOfUtcDay(date = new Date()): Date {
    return new Date(
        Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()),
    );
}

export async function checkDemoChatLimit(
    userId: string,
    email: string | null | undefined,
): Promise<string | null> {
    if (!isDemoEmail(email)) return null;
    const count = await prisma.chatMessage.count({
        where: {
            role: "user",
            createdAt: { gte: startOfUtcDay() },
            conversation: { userId },
        },
    });
    if (count >= DEMO_LIMITS.messagesPerDay) {
        return `В демо-режиме можно отправить не больше ${DEMO_LIMITS.messagesPerDay} сообщений в сутки. Попробуйте завтра.`;
    }
    return null;
}

export async function checkDemoUploadLimit(
    userId: string,
    email: string | null | undefined,
): Promise<string | null> {
    if (!isDemoEmail(email)) return null;
    const count = await prisma.labReport.count({
        where: { userId, createdAt: { gte: startOfUtcDay() } },
    });
    if (count >= DEMO_LIMITS.uploadsPerDay) {
        return `В демо-режиме можно загрузить не больше ${DEMO_LIMITS.uploadsPerDay} анализов в сутки. Попробуйте завтра.`;
    }
    return null;
}
