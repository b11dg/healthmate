"use client";

import Link from "next/link";
import {
    ResponsiveContainer,
    LineChart,
    Line,
    BarChart,
    Bar,
    CartesianGrid,
    XAxis,
    YAxis,
    Tooltip,
} from "recharts";
import { cardClassName } from "@/components/ui/card";
import type { DashboardSeriesPoint } from "./data";

function formatDay(value: unknown) {
    const str = typeof value === "string" ? value : String(value ?? "");
    const [, month, day] = str.split("-");
    return month && day ? `${day}.${month}` : str;
}

const axisTick = { fill: "var(--color-text-secondary)", fontSize: 12 };
const tooltipStyle = {
    background: "var(--color-surface)",
    border: "1px solid var(--color-border)",
    borderRadius: 8,
    fontSize: 13,
    color: "var(--color-text)",
};

function ChartCard({
    title,
    children,
}: {
    title: string;
    children: React.ReactNode;
}) {
    return (
        <div className={cardClassName}>
            <h3 className="mb-3 font-heading text-sm font-bold">{title}</h3>
            <div aria-hidden="true">{children}</div>
        </div>
    );
}

function formatValue(value: number | null, unit: string) {
    return value === null ? "—" : `${value} ${unit}`;
}

export function DashboardCharts({
    series,
    days,
}: {
    series: DashboardSeriesPoint[];
    days: number;
}) {
    return (
        <section className="flex flex-col gap-4">
            <div className="flex items-center justify-between">
                <h2 className="font-heading text-xl font-bold">Динамика</h2>
                <div className="flex gap-2 text-sm">
                    <PeriodLink days={7} active={days === 7} />
                    <PeriodLink days={30} active={days === 30} />
                </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
                <ChartCard title="Вес, кг">
                    <ResponsiveContainer width="100%" height={200}>
                        <LineChart
                            data={series}
                            margin={{ top: 4, right: 8, left: -16, bottom: 0 }}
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
                                formatter={(value) => [`${value} кг`, "Вес"]}
                            />
                            <Line
                                type="monotone"
                                dataKey="weightKg"
                                stroke="var(--color-accent-strong)"
                                strokeWidth={2}
                                dot={false}
                                connectNulls
                            />
                        </LineChart>
                    </ResponsiveContainer>
                </ChartCard>

                <ChartCard title="Вода, мл">
                    <ResponsiveContainer width="100%" height={200}>
                        <BarChart
                            data={series}
                            margin={{ top: 4, right: 8, left: -16, bottom: 0 }}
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
                            <YAxis tick={axisTick} width={44} />
                            <Tooltip
                                contentStyle={tooltipStyle}
                                labelFormatter={(value) => formatDay(value)}
                                formatter={(value) => [`${value} мл`, "Вода"]}
                            />
                            <Bar
                                dataKey="waterMl"
                                fill="var(--color-accent)"
                                radius={[3, 3, 0, 0]}
                            />
                        </BarChart>
                    </ResponsiveContainer>
                </ChartCard>

                <ChartCard title="Калории, ккал">
                    <ResponsiveContainer width="100%" height={200}>
                        <BarChart
                            data={series}
                            margin={{ top: 4, right: 8, left: -16, bottom: 0 }}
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
                            <YAxis tick={axisTick} width={44} />
                            <Tooltip
                                contentStyle={tooltipStyle}
                                labelFormatter={(value) => formatDay(value)}
                                formatter={(value) => [
                                    `${value} ккал`,
                                    "Калории",
                                ]}
                            />
                            <Bar
                                dataKey="calories"
                                fill="var(--color-accent-strong)"
                                radius={[3, 3, 0, 0]}
                            />
                        </BarChart>
                    </ResponsiveContainer>
                </ChartCard>
            </div>

            <details className={cardClassName}>
                <summary className="cursor-pointer text-sm font-medium">
                    Показать данные таблицей
                </summary>
                <div className="mt-3 overflow-x-auto">
                    <table className="w-full text-sm">
                        <caption className="sr-only">
                            Дневные показатели за выбранный период
                        </caption>
                        <thead>
                            <tr className="border-b border-[var(--color-border)] text-left text-xs uppercase tracking-wide text-[var(--color-text-secondary)]">
                                <th className="px-2 py-2 font-medium">Дата</th>
                                <th className="px-2 py-2 font-medium">Вес</th>
                                <th className="px-2 py-2 font-medium">Вода</th>
                                <th className="px-2 py-2 font-medium">
                                    Калории
                                </th>
                            </tr>
                        </thead>
                        <tbody>
                            {series.map((point) => (
                                <tr
                                    key={point.date}
                                    className="border-b border-[var(--color-border)] last:border-none"
                                >
                                    <td className="px-2 py-2 tabular-nums">
                                        {formatDay(point.date)}
                                    </td>
                                    <td className="px-2 py-2 tabular-nums">
                                        {formatValue(point.weightKg, "кг")}
                                    </td>
                                    <td className="px-2 py-2 tabular-nums">
                                        {formatValue(point.waterMl, "мл")}
                                    </td>
                                    <td className="px-2 py-2 tabular-nums">
                                        {formatValue(point.calories, "ккал")}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </details>
        </section>
    );
}

function PeriodLink({ days, active }: { days: 7 | 30; active: boolean }) {
    return (
        <Link
            href={`?days=${days}`}
            aria-current={active ? "page" : undefined}
            className={`rounded-lg px-3 py-1.5 font-medium transition-colors ${
                active
                    ? "bg-[var(--color-accent-strong)] text-white"
                    : "text-[var(--color-text-secondary)] hover:text-[var(--color-text)]"
            }`}
        >
            {days} дней
        </Link>
    );
}
