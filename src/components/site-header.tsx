"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Logo } from "@/components/logo";
import { ThemeToggle } from "@/components/theme-toggle";
import { Button } from "@/components/ui/button";
import { signOutAction } from "@/lib/actions";

const navLinks = [
    { href: "/dashboard", label: "Дашборд" },
    { href: "/labs", label: "Анализы" },
    { href: "/chat", label: "Чат" },
    { href: "/recommendations", label: "Рекомендации" },
    { href: "/profile", label: "Профиль" },
];

export function SiteHeader() {
    const pathname = usePathname();

    return (
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--color-border)] px-4 py-3 sm:px-6">
            <Link href="/dashboard" aria-label="HealthMate — дашборд">
                <Logo iconSize={26} />
            </Link>
            <nav
                aria-label="Основная навигация"
                className="flex flex-wrap items-center gap-x-4 gap-y-2"
            >
                {navLinks.map((link) => {
                    const active =
                        pathname === link.href ||
                        pathname.startsWith(`${link.href}/`);
                    return (
                        <Link
                            key={link.href}
                            href={link.href}
                            aria-current={active ? "page" : undefined}
                            className={`text-sm font-medium transition-colors hover:text-[var(--color-text)] ${
                                active
                                    ? "text-[var(--color-text)] underline underline-offset-4"
                                    : "text-[var(--color-text-secondary)]"
                            }`}
                        >
                            {link.label}
                        </Link>
                    );
                })}
                <ThemeToggle />
                <form action={signOutAction}>
                    <Button type="submit" variant="ghost">
                        Выйти
                    </Button>
                </form>
            </nav>
        </header>
    );
}
