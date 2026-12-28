import type { Metadata } from "next";
import Link from "next/link";
import { Logo } from "@/components/logo";
import { ThemeToggle } from "@/components/theme-toggle";
import { DemoLoginButton } from "@/components/demo-login-button";
import { buttonClassName } from "@/components/ui/button";
import { cardClassName } from "@/components/ui/card";
import { isDemoModeEnabled } from "@/lib/demo-config";

export const metadata: Metadata = {
    title: "HealthMate — анализы, привычки и AI-чат в одном месте",
    description:
        "Персональный веб-трекер здоровья: дневник питания и привычек, AI-разбор медицинских анализов, динамика показателей и чат с опорой на ваши данные.",
    openGraph: {
        title: "HealthMate — анализы, привычки и AI-чат в одном месте",
        description:
            "Дневник питания и привычек, AI-разбор анализов крови, динамика показателей и чат с опорой на ваши данные.",
        type: "website",
        locale: "ru_RU",
    },
};

const features = [
    {
        title: "AI-разбор анализов крови",
        text: "Загрузите PDF из лаборатории — HealthMate извлечёт показатели, единицы и нормы, отметит отклонения.",
    },
    {
        title: "Динамика показателей",
        text: "Сравнивайте несколько анализов на одном графике и смотрите, что изменилось между ними.",
    },
    {
        title: "Питание, вода, сон и вес",
        text: "Короткие ежедневные записи и наглядные графики за 7 или 30 дней.",
    },
    {
        title: "AI-чат с опорой на данные",
        text: "Ответы учитывают ваш профиль и последние анализы, а справочные материалы показываются как источники.",
    },
    {
        title: "Персональные рекомендации",
        text: "Подсказки по рациону с учётом цели, ограничений и отклонений в анализах.",
    },
    {
        title: "Продуманная доступность",
        text: "Клавиатурная навигация, контрастные темы и адаптация под небольшие экраны.",
    },
];

const steps = [
    {
        number: "01",
        title: "Заполните профиль",
        text: "Цель, рост, вес, аллергии и ограничения в питании.",
    },
    {
        number: "02",
        title: "Ведите дневник",
        text: "Записывайте приёмы пищи, воду, сон и вес — и следите за динамикой.",
    },
    {
        number: "03",
        title: "Загрузите анализ",
        text: "PDF с результатами крови превратится в структурированные показатели и тренды.",
    },
    {
        number: "04",
        title: "Спросите AI-чат",
        text: "Получите разбор с опорой на личные данные и справочные источники.",
    },
];

export default function Home() {
    const demoEnabled = isDemoModeEnabled();

    return (
        <div className="flex min-h-full flex-1 flex-col">
            <header className="border-b border-[var(--color-border)]">
                <div className="mx-auto flex w-full max-w-5xl items-center justify-between gap-4 px-6 py-4">
                    <Link href="/" aria-label="HealthMate — главная">
                        <Logo iconSize={26} />
                    </Link>
                    <nav
                        aria-label="Основная навигация"
                        className="flex items-center gap-2"
                    >
                        <Link
                            href="/login"
                            className={buttonClassName("ghost")}
                        >
                            Войти
                        </Link>
                        <Link
                            href="/register"
                            className={buttonClassName("primary")}
                        >
                            Зарегистрироваться
                        </Link>
                        <ThemeToggle />
                    </nav>
                </div>
            </header>

            <main id="main-content" className="flex-1">
                <section className="mx-auto grid w-full max-w-5xl items-center gap-10 px-6 py-16 md:grid-cols-2 md:py-24">
                    <div className="flex flex-col items-start gap-5">
                        <span className="rounded-full border border-[var(--color-border)] px-3 py-1 text-xs font-medium text-[var(--color-text-secondary)]">
                            Персональный трекер здоровья
                        </span>
                        <h1 className="font-heading text-3xl font-extrabold leading-tight sm:text-4xl">
                            Анализы, привычки и AI-чат — в одной понятной
                            картине
                        </h1>
                        <p className="max-w-xl text-base leading-relaxed text-[var(--color-text-secondary)]">
                            HealthMate хранит историю анализов и повседневные
                            привычки, отмечает отклонения от нормы и отвечает на
                            вопросы с опорой на ваши данные и справочные
                            источники.
                        </p>
                        <div className="flex flex-wrap items-center gap-3">
                            {demoEnabled ? (
                                <DemoLoginButton className="min-w-44" />
                            ) : (
                                <Link
                                    href="/register"
                                    className={buttonClassName("primary")}
                                >
                                    Создать аккаунт
                                </Link>
                            )}
                            <a
                                href="#how-it-works"
                                className={buttonClassName("secondary")}
                            >
                                Как устроено
                            </a>
                        </div>
                        <p className="text-xs text-[var(--color-text-secondary)]">
                            {demoEnabled
                                ? "Демо-аккаунт с синтетическими данными — можно посмотреть без регистрации."
                                : "Регистрация по email или через Google."}
                        </p>
                    </div>

                    <div
                        className={`${cardClassName} flex flex-col gap-4 p-6`}
                        aria-label="Пример сводки HealthMate"
                    >
                        <div className="flex items-center justify-between">
                            <span className="text-xs font-medium uppercase tracking-wide text-[var(--color-text-secondary)]">
                                Сегодня
                            </span>
                            <span className="rounded-full bg-[var(--color-success-bg)] px-2.5 py-1 text-xs font-medium text-[var(--color-success-fg)]">
                                Демо-данные
                            </span>
                        </div>
                        <div className="grid grid-cols-2 gap-3">
                            {[
                                ["Калории", "1 590 ккал"],
                                ["Вода", "2 100 мл"],
                                ["Вес", "81,4 кг"],
                                ["Сон", "7,6 ч"],
                            ].map(([label, value]) => (
                                <div
                                    key={label}
                                    className="rounded-lg border border-[var(--color-border)] bg-[var(--color-bg)] p-3"
                                >
                                    <p className="text-xs text-[var(--color-text-secondary)]">
                                        {label}
                                    </p>
                                    <p className="mt-0.5 font-heading text-lg font-bold tabular-nums">
                                        {value}
                                    </p>
                                </div>
                            ))}
                        </div>
                        <div className="rounded-lg border border-[var(--color-border)] bg-[var(--color-bg)] p-3">
                            <p className="text-xs text-[var(--color-text-secondary)]">
                                Последний анализ · 2 дня назад
                            </p>
                            <p className="mt-1 text-sm">
                                Гемоглобин 136 г/л · Холестерин 5,1 ммоль/л ·
                                Витамин D 31 нг/мл
                            </p>
                            <p className="mt-2 text-xs text-[var(--color-text-secondary)]">
                                Ферритин ниже комфортного уровня, ЛПНП чуть выше
                                цели — детали в разборе.
                            </p>
                        </div>
                        <p className="text-xs text-[var(--color-text-secondary)]">
                            HealthMate не ставит диагнозы и не заменяет врача.
                        </p>
                    </div>
                </section>

                <section
                    aria-labelledby="problem-heading"
                    className="border-y border-[var(--color-border)] bg-[var(--color-surface)]"
                >
                    <div className="mx-auto grid w-full max-w-5xl gap-8 px-6 py-16 md:grid-cols-3">
                        <div className="md:col-span-1">
                            <h2
                                id="problem-heading"
                                className="font-heading text-2xl font-bold"
                            >
                                Проблема → решение
                            </h2>
                        </div>
                        <div className="flex flex-col gap-5 md:col-span-2">
                            <p className="text-sm leading-relaxed text-[var(--color-text-secondary)]">
                                Результаты анализов обычно лежат в PDF на почте,
                                а трекеры веса, воды и питания живут в отдельных
                                приложениях. Ни одно из них не даёт целостной
                                картины.
                            </p>
                            <p className="text-sm leading-relaxed">
                                HealthMate собирает анализы, дневник привычек и
                                AI-чат в одном месте: показатели
                                структурируются, отклонения подсвечиваются, а
                                ответы опираются на ваш профиль и проверяемые
                                справочные материалы.
                            </p>
                        </div>
                    </div>
                </section>

                <section
                    aria-labelledby="features-heading"
                    className="mx-auto w-full max-w-5xl px-6 py-16"
                >
                    <h2
                        id="features-heading"
                        className="font-heading text-2xl font-bold"
                    >
                        Возможности
                    </h2>
                    <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                        {features.map((feature) => (
                            <article
                                key={feature.title}
                                className={`${cardClassName} flex flex-col gap-2`}
                            >
                                <h3 className="font-heading text-base font-bold">
                                    {feature.title}
                                </h3>
                                <p className="text-sm leading-relaxed text-[var(--color-text-secondary)]">
                                    {feature.text}
                                </p>
                            </article>
                        ))}
                    </div>
                </section>

                <section
                    id="how-it-works"
                    aria-labelledby="how-heading"
                    className="border-y border-[var(--color-border)] bg-[var(--color-surface)]"
                >
                    <div className="mx-auto w-full max-w-5xl px-6 py-16">
                        <h2
                            id="how-heading"
                            className="font-heading text-2xl font-bold"
                        >
                            Как это работает
                        </h2>
                        <ol className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                            {steps.map((step) => (
                                <li
                                    key={step.number}
                                    className={`${cardClassName} flex flex-col gap-2`}
                                >
                                    <span className="font-heading text-sm font-bold text-[var(--color-accent-strong)]">
                                        {step.number}
                                    </span>
                                    <h3 className="font-heading text-base font-bold">
                                        {step.title}
                                    </h3>
                                    <p className="text-sm leading-relaxed text-[var(--color-text-secondary)]">
                                        {step.text}
                                    </p>
                                </li>
                            ))}
                        </ol>
                        <p className="mt-8 max-w-2xl text-xs leading-relaxed text-[var(--color-text-secondary)]">
                            HealthMate не ставит диагнозы, не назначает лечение
                            и не заменяет консультацию врача. Все ответы носят
                            справочный характер; демо-данные синтетические.
                        </p>
                    </div>
                </section>

                <section className="mx-auto w-full max-w-5xl px-6 py-16 text-center">
                    <h2 className="font-heading text-2xl font-bold">
                        Посмотрите, как это работает
                    </h2>
                    <p className="mx-auto mt-2 max-w-xl text-sm text-[var(--color-text-secondary)]">
                        {demoEnabled
                            ? "Один клик — и вы в наполненном демо-аккаунте: дашборд, анализы, графики и чат."
                            : "Зарегистрируйтесь по email или через Google и начните вести дневник здоровья."}
                    </p>
                    <div className="mt-6 flex justify-center">
                        {demoEnabled ? (
                            <DemoLoginButton
                                className="min-w-44"
                                label="Открыть демо"
                            />
                        ) : (
                            <Link
                                href="/register"
                                className={buttonClassName("primary")}
                            >
                                Зарегистрироваться
                            </Link>
                        )}
                    </div>
                </section>
            </main>

            <footer className="border-t border-[var(--color-border)]">
                <div className="mx-auto flex w-full max-w-5xl flex-col gap-3 px-6 py-8 text-sm text-[var(--color-text-secondary)] sm:flex-row sm:items-center sm:justify-between">
                    <p>© 2026 HealthMate · MIT License</p>
                    <nav
                        aria-label="Ссылки в подвале"
                        className="flex flex-wrap gap-4"
                    >
                        <a
                            href="https://github.com/b11dg/healthmate"
                            className="hover:text-[var(--color-text)] hover:underline"
                            rel="noreferrer"
                            target="_blank"
                        >
                            GitHub
                        </a>
                        <a
                            href="https://github.com/b11dg/healthmate#readme"
                            className="hover:text-[var(--color-text)] hover:underline"
                            rel="noreferrer"
                            target="_blank"
                        >
                            Документация
                        </a>
                        <a
                            href="https://github.com/b11dg/healthmate/blob/master/LICENSE"
                            className="hover:text-[var(--color-text)] hover:underline"
                            rel="noreferrer"
                            target="_blank"
                        >
                            MIT
                        </a>
                    </nav>
                </div>
            </footer>
        </div>
    );
}
