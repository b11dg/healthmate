// Генерирует кэш эмбеддингов для офлайн-evals. Запускать с GEMINI_API_KEY:
// npm run eval:embeddings
import { readFile, writeFile, mkdir } from "node:fs/promises";
import path from "node:path";
import { embedText } from "@/lib/embeddings";
import { knowledgeCards } from "../scripts/knowledge-base-data";

type EvalQuestion = {
    id: string;
    question: string;
};

const root = process.cwd();
const questionsPath = path.join(root, "evals", "questions.jsonl");
const fixturePath = path.join(root, "evals", "fixtures", "embeddings.json");

async function main() {
    const raw = await readFile(questionsPath, "utf8");
    const questions: EvalQuestion[] = raw
        .split("\n")
        .map((line) => line.trim())
        .filter(Boolean)
        .map((line) => JSON.parse(line) as EvalQuestion);

    console.log(
        `Генерирую эмбеддинги: ${knowledgeCards.length} карточек и ${questions.length} вопросов…`,
    );

    const cards: { id: string; embedding: number[] }[] = [];
    for (const [index, card] of knowledgeCards.entries()) {
        const embedding = await embedText(card.content);
        cards.push({
            id: `kb-${String(index + 1).padStart(3, "0")}`,
            embedding,
        });
        console.log(`[card ${index + 1}/${knowledgeCards.length}]`);
    }

    const questionVectors: { id: string; embedding: number[] }[] = [];
    for (const [index, question] of questions.entries()) {
        const embedding = await embedText(question.question);
        questionVectors.push({ id: question.id, embedding });
        console.log(`[question ${index + 1}/${questions.length}]`);
    }

    await mkdir(path.dirname(fixturePath), { recursive: true });
    await writeFile(
        fixturePath,
        JSON.stringify({
            model: "gemini-embedding-001",
            cards,
            questions: questionVectors,
        }),
        "utf8",
    );
    console.log(`Готово: ${fixturePath}`);
}

main().catch((error) => {
    console.error("Не удалось сгенерировать эмбеддинги:", error);
    process.exitCode = 1;
});
