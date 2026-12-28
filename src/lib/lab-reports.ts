import { prisma } from "@/lib/prisma";

export async function getLatestDoneReportsWithResults(
    userId: string,
    limit = 2,
) {
    return prisma.labReport.findMany({
        where: { userId, status: "done" },
        orderBy: [
            { reportDate: { sort: "desc", nulls: "last" } },
            { createdAt: "desc" },
        ],
        take: limit,
        include: { results: true },
    });
}
