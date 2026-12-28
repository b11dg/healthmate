import { prisma } from "@/lib/prisma";
import { embedText, toVectorLiteral } from "@/lib/embeddings";

export type KnowledgeMatch = {
    id: string;
    content: string;
    sourceLabel: string | null;
    sourceUrl: string | null;
    score: number;
};

const TOP_K = 5;
const MAX_DISTANCE = 0.45;

export async function searchKnowledge(
    question: string,
): Promise<KnowledgeMatch[]> {
    const embedding = await embedText(question);
    const vectorLiteral = toVectorLiteral(embedding);

    const rows = await prisma.$queryRaw<
        {
            id: string;
            content: string;
            sourceLabel: string | null;
            sourceUrl: string | null;
            distance: number;
        }[]
    >`
        SELECT id, content, "sourceLabel", "sourceUrl",
               (embedding <=> ${vectorLiteral}::vector)::float AS distance
        FROM "KnowledgeChunk"
        WHERE embedding IS NOT NULL
          AND (embedding <=> ${vectorLiteral}::vector) <= ${MAX_DISTANCE}
        ORDER BY embedding <=> ${vectorLiteral}::vector
        LIMIT ${TOP_K}
    `;

    return rows.map((row) => ({
        id: row.id,
        content: row.content,
        sourceLabel: row.sourceLabel,
        sourceUrl: row.sourceUrl,
        score: Math.max(0, 1 - Number(row.distance)),
    }));
}

export async function insertKnowledgeChunk(
    content: string,
    sourceLabel: string | null,
    embedding: number[],
    options: { id?: string; sourceUrl?: string | null } = {},
) {
    const id = options.id ?? crypto.randomUUID();
    const vectorLiteral = toVectorLiteral(embedding);
    await prisma.$executeRaw`
        INSERT INTO "KnowledgeChunk" (id, content, "sourceLabel", "sourceUrl", embedding)
        VALUES (${id}, ${content}, ${sourceLabel}, ${options.sourceUrl ?? null}, ${vectorLiteral}::vector)
    `;
}
