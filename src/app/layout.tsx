import type { Metadata } from "next";
import { Manrope, Inter } from "next/font/google";
import { ThemeProvider } from "@/components/theme-provider";
import { SkipLink } from "@/components/skip-link";
import "./globals.css";

const manrope = Manrope({
    variable: "--font-heading",
    subsets: ["latin"],
    weight: ["700", "800"],
});

const inter = Inter({
    variable: "--font-sans",
    subsets: ["latin"],
    weight: ["400", "500"],
});

export const metadata: Metadata = {
    title: "HealthMate",
    description: "Персональный трекер здоровья и AI-разбор анализов",
    openGraph: {
        title: "HealthMate — анализы, привычки и AI-чат в одном месте",
        description:
            "Персональный трекер здоровья: дневник питания и привычек, AI-разбор анализов и чат с опорой на ваши данные.",
        type: "website",
        locale: "ru_RU",
    },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
    return (
        <html
            lang="ru"
            className={`${manrope.variable} ${inter.variable} h-full antialiased`}
            suppressHydrationWarning
        >
            <body className="min-h-full flex flex-col">
                <ThemeProvider
                    attribute="class"
                    defaultTheme="system"
                    enableSystem
                >
                    <SkipLink />
                    {children}
                </ThemeProvider>
            </body>
        </html>
    );
}
