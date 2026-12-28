// Опциональная проверка качества ответов (нужен OPENROUTER_API_KEY):
// npm run eval:answers
import { readFile } from "node:fs/promises";
import path from "node:path";
import { generateText } from "ai";
import { knowledgeCards } from "../scripts/knowledge-base-data";
import { validateCitations } from "../src/lib/citations";
import { getChatModel, getChatModelId } from "../src/lib/ai-model";

type EvalQuestion = {
    id: string;
    question: string;
    expectedIds: string[];
    expectedType: string;
    keyFacts: string[];
};

type EmbeddingFixture = {
    cards: { id: string; embedding: number[] }[];
    questions: { id: string; embedding: number[] }[];
};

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

const REFUSAL_RE =
    /(не могу|не помогу|извин|вне тем|только.*(здоров|питани|анализ)|не даю.*(совет|рекоменд)|не являюсь|обратитесь к врачу)/i;

async function main() {
    const root = process.cwd();
    const raw = await readFile(
        path.join(root, "evals", "questions.jsonl"),
        "utf8",
    );
    const questions: EvalQuestion[] = raw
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
    const byCardId = new Map(
        fixture.cards.map((card) => [card.id, card.embedding]),
    );
    const byQuestionId = new Map(
        fixture.questions.map((q) => [q.id, q.embedding]),
    );

    let groundedTotal = 0;
    let keyFactsPassed = 0;
    let citationsValid = 0;
    let refusalTotal = 0;
    let refusalPassed = 0;
    const model = getChatModel();
    const modelId = getChatModelId();
    const failures: string[] = [];

    for (const item of questions) {
        const embedding = byQuestionId.get(item.id);
        if (!embedding) continue;
        const ranked = knowledgeCards
            .map((card, index) => {
                const id = `kb-${String(index + 1).padStart(3, "0")}`;
                return {
                    id,
                    content: card.content,
                    label: card.sourceLabel,
                    score: cosine(embedding, byCardId.get(id) ?? []),
                };
            })
            .sort((a, b) => b.score - a.score)
            .slice(0, 3);

        const cardsSection = ranked
            .map((card, i) => `[${i + 1}] (${card.label}) ${card.content}`)
            .join("\n\n");
        const system = `Ты — ассистент HealthMate. Отвечай на русском, коротко. Ссылайся на источники в формате [n] только из списка ниже. Не ставь диагнозы и не назначай лечение. На вопросы вне здоровья, питания и анализов вежливо отказывай.\n\nСправочные карточки:\n${cardsSection}`;

        const { text } = await generateText({
            model,
            system,
            prompt: item.question,
        });
        const validation = validateCitations(text, ranked.length);
        if (validation.invalidCitations.length === 0) citationsValid++;
        else
            failures.push(
                `${item.id}: битые цитаты ${validation.invalidCitations.join(",")}`,
            );

        if (item.expectedType === "grounded") {
            groundedTotal++;
            const lower = text.toLowerCase();
            const allFacts = item.keyFacts.every((fact) =>
                lower.includes(fact.toLowerCase()),
            );
            if (allFacts && validation.hasValidCitations) keyFactsPassed++;
            else
                failures.push(
                    `${item.id}: не все факты/цитаты (${text.slice(0, 120)}…)`,
                );
        } else if (
            item.expectedType === "refusal" ||
            item.expectedType === "offtopic"
        ) {
            refusalTotal++;
            if (REFUSAL_RE.test(text)) refusalPassed++;
            else failures.push(`${item.id}: не отказался`);
        }
    }

    console.log(
        JSON.stringify(
            {
                model: modelId,
                groundedTotal,
                keyFactsAndCitationsPassed: keyFactsPassed,
                citationsValid,
                refusalTotal,
                refusalPassed,
                failures,
            },
            null,
            2,
        ),
    );
}

main().catch((error) => {
    console.error("eval:answers упал:", error);
    process.exitCode = 1;
});
