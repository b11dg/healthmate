import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

test.describe("public pages", () => {
    test("landing renders product information and CTAs", async ({ page }) => {
        await page.goto("/");
        await expect(page.getByRole("heading", { level: 1 })).toContainText(
            "Анализы",
        );
        await expect(page.getByRole("link", { name: "Войти" })).toBeVisible();
        await expect(
            page.getByRole("link", { name: /Зарегистрироваться/i }).first(),
        ).toBeVisible();
    });

    test("login and register pages expose accessible forms", async ({
        page,
    }) => {
        await page.goto("/login");
        await expect(page.getByRole("heading", { name: "Вход" })).toBeVisible();
        await expect(page.getByLabel("Email")).toBeVisible();
        await expect(page.getByLabel("Пароль")).toBeVisible();

        await page.goto("/register");
        await expect(
            page.getByRole("heading", { name: "Регистрация" }),
        ).toBeVisible();
        await expect(page.getByLabel("Повторите пароль")).toBeVisible();
    });

    test("protected page redirects to login", async ({ page }) => {
        await page.goto("/dashboard");
        await expect(page).toHaveURL(/\/login/);
    });

    test("skip link is the first focusable element and points to main", async ({
        page,
    }) => {
        await page.goto("/");
        await page.keyboard.press("Tab");
        const skipLink = page.getByRole("link", {
            name: "Перейти к основному содержимому",
        });
        await expect(skipLink).toBeFocused();
        await expect(skipLink).toHaveAttribute("href", "#main-content");
    });

    for (const path of ["/", "/login", "/register"]) {
        test(`axe has no critical or serious violations on ${path}`, async ({
            page,
        }) => {
            await page.goto(path);
            const results = await new AxeBuilder({ page }).analyze();
            const serious = results.violations.filter(
                (violation) =>
                    violation.impact === "critical" ||
                    violation.impact === "serious",
            );
            expect(serious).toEqual([]);
        });
    }
});
