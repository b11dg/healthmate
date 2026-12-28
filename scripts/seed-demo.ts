import { prisma } from "@/lib/prisma";
import { resetDemoUser } from "./demo-data";

async function main() {
    const result = await resetDemoUser();
    console.log(
        `Демо-пользователь ${result.email} пересоздан: ${result.weightLogs} дней веса, ${result.habitLogs} дней привычек, ${result.mealLogs} приёмов пищи, ${result.labReports} анализа, диалог с историей.`,
    );
}

main()
    .catch((error) => {
        console.error("Seed демо-данных завершился с ошибкой:", error);
        process.exitCode = 1;
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
