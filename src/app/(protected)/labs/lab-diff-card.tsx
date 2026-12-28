import type { LabResultFlag } from "@prisma/client";
import { cardClassName } from "@/components/ui/card";
import { FLAG_LABELS } from "@/lib/lab-flag";
import {
    diffLabResults,
    directionLabel,
    formatDelta,
    type LabDiffResult,
} from "@/lib/lab-diff";

type LabResultRow = {
    name: string;
    value: number;
    unit: string;
    refLow: number | null;
    refHigh: number | null;
    flag: LabResultFlag;
};

export function LabDiffCard({
    previous,
    current,
}: {
    previous:
        | { reportDate: Date | null; createdAt: Date; results: LabResultRow[] }
        | undefined;
    current:
        | { reportDate: Date | null; createdAt: Date; results: LabResultRow[] }
        | undefined;
}) {
    if (!previous || !current) {
        return (
            <section className={cardClassName}>
                <h2 className="font-heading text-lg font-bold">
                    Изменения между анализами
                </h2>
                <p className="mt-1 text-sm text-[var(--color-text-secondary)]">
                    Загрузите два готовых анализа, чтобы увидеть, что изменилось
                    между ними.
                </p>
            </section>
        );
    }

    const diff: LabDiffResult = diffLabResults(
        previous.results,
        current.results,
    );
    const previousDate = (
        previous.reportDate ?? previous.createdAt
    ).toLocaleDateString("ru-RU");
    const currentDate = (
        current.reportDate ?? current.createdAt
    ).toLocaleDateString("ru-RU");

    if (
        diff.items.length === 0 &&
        diff.newIndicators.length === 0 &&
        diff.removedIndicators.length === 0
    ) {
        return (
            <section className={cardClassName}>
                <h2 className="font-heading text-lg font-bold">
                    Изменения между анализами
                </h2>
                <p className="mt-1 text-sm text-[var(--color-text-secondary)]">
                    Общих показателей для сравнения с прошлым анализом от{" "}
                    {previousDate} не нашлось.
                </p>
            </section>
        );
    }

    return (
        <section className={cardClassName}>
            <h2 className="font-heading text-lg font-bold">
                Изменения с прошлого анализа от {previousDate}
            </h2>
            <p className="mt-1 text-xs text-[var(--color-text-secondary)]">
                Сравнение анализов от {previousDate} и {currentDate}.
            </p>

            {diff.items.length > 0 && (
                <div className="mt-4 overflow-x-auto">
                    <table className="w-full text-sm">
                        <caption className="sr-only">
                            Изменения показателей между двумя последними
                            анализами
                        </caption>
                        <thead>
                            <tr className="border-b border-[var(--color-border)] text-left text-xs uppercase tracking-wide text-[var(--color-text-secondary)]">
                                <th className="px-2 py-2 font-medium">
                                    Показатель
                                </th>
                                <th className="px-2 py-2 font-medium">Было</th>
                                <th className="px-2 py-2 font-medium">Стало</th>
                                <th className="px-2 py-2 font-medium">
                                    Изменение
                                </th>
                                <th className="px-2 py-2 font-medium">
                                    Статус
                                </th>
                            </tr>
                        </thead>
                        <tbody>
                            {diff.items.map((item) => (
                                <tr
                                    key={item.name}
                                    className="border-b border-[var(--color-border)] last:border-none"
                                >
                                    <td className="px-2 py-2 font-medium">
                                        {item.name}
                                    </td>
                                    <td className="px-2 py-2 tabular-nums">
                                        {item.previous.value}{" "}
                                        {item.previous.unit}
                                    </td>
                                    <td className="px-2 py-2 tabular-nums">
                                        {item.current.value} {item.current.unit}
                                    </td>
                                    <td className="px-2 py-2 tabular-nums">
                                        {directionLabel(item.direction)}{" "}
                                        {formatDelta(item)}
                                    </td>
                                    <td className="px-2 py-2">
                                        {FLAG_LABELS[item.previous.flag]} →{" "}
                                        {FLAG_LABELS[item.current.flag]}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            {(diff.newIndicators.length > 0 ||
                diff.removedIndicators.length > 0) && (
                <div className="mt-3 flex flex-col gap-1 text-xs text-[var(--color-text-secondary)]">
                    {diff.newIndicators.length > 0 && (
                        <p>
                            Новые показатели: {diff.newIndicators.join(", ")}.
                        </p>
                    )}
                    {diff.removedIndicators.length > 0 && (
                        <p>
                            Пропали из анализа:{" "}
                            {diff.removedIndicators.join(", ")}.
                        </p>
                    )}
                </div>
            )}
        </section>
    );
}
