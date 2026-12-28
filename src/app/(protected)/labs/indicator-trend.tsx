"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import {
    ResponsiveContainer,
    LineChart,
    Line,
    ReferenceLine,
    CartesianGrid,
    XAxis,
    YAxis,
    Tooltip,
} from "recharts";
import { Select } from "@/components/ui/select";
import { cardClassName } from "@/components/ui/card";
import { computeFlag, FLAG_LABELS } from "@/lib/lab-flag";
import type { TrendPoint } from "./data";

const axisTick = { fill: "var(--color-text-secondary)", fontSize: 12 };
const tooltipStyle = {
    background: "var(--color-surface)",
    border: "1px solid var(--color-border)",
    borderRadius: 8,
    fontSize: 13,
    color: "var(--color-text)",
};

function formatDay(value: unknown) {
    const str = typeof value === "string" ? value : String(value ?? "");
    const [, month, day] = str.split("-");
    return month && day ? `${day}.${month}` : str;
}

export function IndicatorTrend({
    indicatorNames,
    selected,
    data,
}: {
    indicatorNames: string[];
    selected: string | null;
    data: TrendPoint[];
}) {
    const router = useRouter();
    const latest = data[data.length - 1];

    return (
        <section className="flex flex-col gap-4">
            <div className="flex items-center justify-between gap-4">
                <h2 className="font-heading text-xl font-bold">
                    Динамика показателя
                </h2>
                <div className="flex items-center gap-2">
                    <label
                        htmlFor="indicator-select"
                        className="text-sm text-[var(--color-text-secondary)]"
                    >
                        Показатель
                    </label>
                    <Select
                        id="indicator-select"
                        value={selected ?? ""}
                        onChange={(event) =>
                            router.push(
                                `?indicator=${encodeURIComponent(event.target.value)}`,
                            )
                        }
                        className="max-w-[220px]"
                    >
                        {indicatorNames.map((name) => (
                            <option key={name} value={name}>
                                {name}
                            </option>
                        ))}
                    </Select>
                </div>
            </div>

            {selected && (
                <Link
                    href={`/chat?q=${encodeURIComponent(
                        `Расскажи подробнее про показатель «${selected}» с учётом моих последних анализов.`,
                    )}`}
                    className="self-start text-sm font-medium text-[var(--color-accent-strong)] hover:underline"
                >
                    Спросить AI об этом показателе
                </Link>
            )}

            {data.length < 2 ? (
                <p className="text-sm text-[var(--color-text-secondary)]">
                    Нужно хотя бы два анализа с этим показателем, чтобы
                    построить график.
                    {latest
                        ? ` Сейчас есть один: ${latest.value} ${latest.unit}.`
                        : ""}
                </p>
            ) : (
                <>
                    <div className={cardClassName} aria-hidden="true">
                        <ResponsiveContainer width="100%" height={240}>
                            <LineChart
                                data={data}
                                margin={{
                                    top: 4,
                                    right: 8,
                                    left: -16,
                                    bottom: 0,
                                }}
                            >
                                <CartesianGrid
                                    stroke="var(--color-border)"
                                    strokeDasharray="3 3"
                                    vertical={false}
                                />
                                <XAxis
                                    dataKey="date"
                                    tickFormatter={formatDay}
                                    tick={axisTick}
                                />
                                <YAxis
                                    tick={axisTick}
                                    domain={["auto", "auto"]}
                                    width={44}
                                />
                                <Tooltip
                                    contentStyle={tooltipStyle}
                                    labelFormatter={(value) => formatDay(value)}
                                    formatter={(value) => [
                                        `${value} ${latest?.unit ?? ""}`,
                                        "Значение",
                                    ]}
                                />
                                {latest?.refLow != null && (
                                    <ReferenceLine
                                        y={latest.refLow}
                                        ifOverflow="extendDomain"
                                        stroke="var(--color-warning-fg)"
                                        strokeDasharray="4 4"
                                        label={{
                                            value: `норма от ${latest.refLow}`,
                                            position: "insideBottomLeft",
                                            fill: "var(--color-warning-fg)",
                                            fontSize: 11,
                                        }}
                                    />
                                )}
                                {latest?.refHigh != null && (
                                    <ReferenceLine
                                        y={latest.refHigh}
                                        ifOverflow="extendDomain"
                                        stroke="var(--color-danger-fg)"
                                        strokeDasharray="4 4"
                                        label={{
                                            value: `норма до ${latest.refHigh}`,
                                            position: "insideTopLeft",
                                            fill: "var(--color-danger-fg)",
                                            fontSize: 11,
                                        }}
                                    />
                                )}
                                <Line
                                    type="monotone"
                                    dataKey="value"
                                    stroke="var(--color-accent-strong)"
                                    strokeWidth={2}
                                    dot={{ r: 3 }}
                                />
                            </LineChart>
                        </ResponsiveContainer>
                    </div>
                    <details className={cardClassName}>
                        <summary className="cursor-pointer text-sm font-medium">
                            Показать данные таблицей
                        </summary>
                        <div className="mt-3 overflow-x-auto">
                            <table className="w-full text-sm">
                                <caption className="sr-only">
                                    Значения показателя {selected} по датам
                                </caption>
                                <thead>
                                    <tr className="border-b border-[var(--color-border)] text-left text-xs uppercase tracking-wide text-[var(--color-text-secondary)]">
                                        <th className="px-2 py-2 font-medium">
                                            Дата
                                        </th>
                                        <th className="px-2 py-2 font-medium">
                                            Значение
                                        </th>
                                        <th className="px-2 py-2 font-medium">
                                            Норма
                                        </th>
                                        <th className="px-2 py-2 font-medium">
                                            Статус
                                        </th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {data.map((point) => {
                                        const status =
                                            FLAG_LABELS[
                                                computeFlag(
                                                    point.value,
                                                    point.refLow,
                                                    point.refHigh,
                                                )
                                            ];
                                        return (
                                            <tr
                                                key={point.date}
                                                className="border-b border-[var(--color-border)] last:border-none"
                                            >
                                                <td className="px-2 py-2 tabular-nums">
                                                    {formatDay(point.date)}
                                                </td>
                                                <td className="px-2 py-2 tabular-nums">
                                                    {point.value} {point.unit}
                                                </td>
                                                <td className="px-2 py-2 tabular-nums">
                                                    {point.refLow != null ||
                                                    point.refHigh != null
                                                        ? `${point.refLow ?? "–"} – ${point.refHigh ?? "–"}`
                                                        : "—"}
                                                </td>
                                                <td className="px-2 py-2">
                                                    {status}
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                    </details>
                </>
            )}
        </section>
    );
}
