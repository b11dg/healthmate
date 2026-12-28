import { readFile } from "node:fs/promises";
import path from "node:path";

type EvalQuestion = {
    id: string;
    question: string;
    expectedIds: string[];
    expectedType: string;
    keyFacts: string[];
};

type EmbeddingFixture = {
    model: string;
    cards: { id: string; embedding: number[] }[];
    questions: { id: string; embedding: number[] }[];
};

const TOP_K = 5;
const GATE = process.argv.includes("--gate");

function cosine(a: number[], b: number[]): number {
    let dot = 0;
    let normA = 0;
    let normB = 0;
    for (let i = 0; i < a.length; i++) {
        dot += a[i] * b[i];
        normA += a[i] * a[i];
        normB += b[i] * b[i];
    }
    return dot / (Math.sqrt(normA) * Math.sqrt(normB) || 1);
}

async function main() {
    const root = process.cwd();
    const questionsRaw = await readFile(
        path.join(root, "evals", "questions.jsonl"),
        "utf8",
    );
    const questions: EvalQuestion[] = questionsRaw
        .split("\n")
        .map((line) => line.trim())
        .filter(Boolean)
        .map((line) => JSON.parse(line) as EvalQuestion);
    const fixture = JSON.parse(
        await readFile(
            path.join(root, "evals", "fixtures", "embeddings.json"),
            "utf8",
        ),
    ) as EmbeddingFixture;

    const embeddingByQuestion = new Map(
        fixture.questions.map((q) => [q.id, q.embedding]),
    );

    let groundedTotal = 0;
    let hit1 = 0;
    let hit5 = 0;
    let mrrSum = 0;
    const misses: string[] = [];

    for (const question of questions) {
        if (question.expectedType !== "grounded") continue;
        groundedTotal++;
        const questionEmbedding = embeddingByQuestion.get(question.id);
        if (!questionEmbedding) {
            misses.push(`${question.id}: нет эмбеддинга вопроса`);
            continue;
        }
        const ranked = fixture.cards
            .map((card) => ({
                id: card.id,
                score: cosine(questionEmbedding, card.embedding),
            }))
            .sort((a, b) => b.score - a.score)
            .slice(0, TOP_K);

        const topIds = ranked.map((row) => row.id);
        const expected = question.expectedIds;
        const firstRelevant = topIds.findIndex((id) => expected.includes(id));

        if (firstRelevant === 0) hit1++;
        if (firstRelevant >= 0 && firstRelevant < TOP_K) hit5++;
        if (firstRelevant >= 0) mrrSum += 1 / (firstRelevant + 1);
        else
            misses.push(
                `${question.id}: ожидались ${expected.join(",")}, получены ${topIds.join(",")}`,
            );
    }

    const hit1Rate = groundedTotal ? hit1 / groundedTotal : 0;
    const hit5Rate = groundedTotal ? hit5 / groundedTotal : 0;
    const mrr = groundedTotal ? mrrSum / groundedTotal : 0;

    console.log(
        JSON.stringify(
            {
                questionsTotal: questions.length,
                groundedQuestions: groundedTotal,
                topK: TOP_K,
                model: fixture.model,
                hitAt1: Number(hit1Rate.toFixed(3)),
                hitAt5: Number(hit5Rate.toFixed(3)),
                mrr: Number(mrr.toFixed(3)),
                misses,
            },
            null,
            2,
        ),
    );

    if (GATE) {
        const thresholds = { hitAt5: 0.8, hitAt1: 0.6, mrr: 0.7 };
        const failed =
            hit5Rate < thresholds.hitAt5 ||
            hit1Rate < thresholds.hitAt1 ||
            mrr < thresholds.mrr;
        if (failed) {
            console.error(
                `Retrieval gate не пройден: требуется hit@5≥${thresholds.hitAt5}, hit@1≥${thresholds.hitAt1}, MRR≥${thresholds.mrr}.`,
            );
            process.exitCode = 1;
        }
    }
}

main().catch((error) => {
    console.error("eval:retrieval упал:", error);
    process.exitCode = 1;
});
