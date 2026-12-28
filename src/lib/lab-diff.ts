import type { LabResultFlag } from "@prisma/client";

export type LabDiffValue = {
    name: string;
    value: number;
    unit: string;
    refLow: number | null;
    refHigh: number | null;
    flag: LabResultFlag;
};

export type LabDiffItem = {
    name: string;
    previous: LabDiffValue;
    current: LabDiffValue;
    comparable: boolean;
    delta: number | null;
    percent: number | null;
    direction: "up" | "down" | "same" | null;
    statusChanged: boolean;
};

export type LabDiffResult = {
    items: LabDiffItem[];
    newIndicators: string[];
    removedIndicators: string[];
};

export function diffLabResults(
    previous: LabDiffValue[],
    current: LabDiffValue[],
): LabDiffResult {
    const previousByName = new Map(
        previous.map((result) => [result.name, result]),
    );
    const currentByName = new Map(
        current.map((result) => [result.name, result]),
    );

    const items: LabDiffItem[] = [];
    for (const currentResult of current) {
        const previousResult = previousByName.get(currentResult.name);
        if (!previousResult) continue;

        const comparable = previousResult.unit === currentResult.unit;
        const delta = comparable
            ? currentResult.value - previousResult.value
            : null;
        const percent =
            comparable && previousResult.value !== 0
                ? (delta! / Math.abs(previousResult.value)) * 100
                : null;
        const direction =
            delta === null
                ? null
                : delta > 0
                  ? "up"
                  : delta < 0
                    ? "down"
                    : "same";

        items.push({
            name: currentResult.name,
            previous: previousResult,
            current: currentResult,
            comparable,
            delta,
            percent,
            direction,
            statusChanged: previousResult.flag !== currentResult.flag,
        });
    }

    return {
        items,
        newIndicators: current
            .filter((result) => !previousByName.has(result.name))
            .map((result) => result.name),
        removedIndicators: previous
            .filter((result) => !currentByName.has(result.name))
            .map((result) => result.name),
    };
}

export function formatDelta(item: LabDiffItem): string {
    if (!item.comparable || item.delta === null) return "единицы не совпадают";
    const sign = item.delta > 0 ? "+" : "";
    const percent =
        item.percent === null
            ? ""
            : ` (${item.percent > 0 ? "+" : ""}${item.percent.toFixed(1)}%)`;
    return `${sign}${Number(item.delta.toFixed(2))}${percent}`;
}

export function directionLabel(direction: LabDiffItem["direction"]): string {
    if (direction === "up") return "↑ выше";
    if (direction === "down") return "↓ ниже";
    if (direction === "same") return "→ без изменений";
    return "";
}
