import Link from "next/link";

export function DemoBanner() {
    return (
        <aside
            aria-label="Демо-режим"
            className="border-b border-[var(--color-border)] bg-[var(--color-warning-bg)] px-6 py-3 text-sm text-[var(--color-warning-fg)]"
        >
            <div className="mx-auto flex max-w-4xl flex-wrap items-center justify-between gap-2">
                <p>
                    Демо-режим: данные синтетические, изменения видны другим
                    посетителям и сбрасываются раз в сутки.
                </p>
                <Link
                    href="/demo/sample-lab-report.pdf"
                    className="font-medium underline underline-offset-2"
                    download
                >
                    Скачать демо-PDF
                </Link>
            </div>
        </aside>
    );
}
