import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

const demoEnabled = process.env.E2E_DEMO === "1";

test.describe("demo mode", () => {
    test.skip(!demoEnabled, "E2E_DEMO=1 не задан — демо-сид не подготовлен");

    test("one-click demo opens populated dashboard and has no critical axe issues", async ({
        page,
    }) => {
        await page.goto("/");
        await page
            .getByRole("button", { name: /Открыть демо/i })
            .first()
            .click();
        await expect(page).toHaveURL(/\/dashboard/);
        await expect(
            page.getByRole("heading", { name: "Сегодня" }),
        ).toBeVisible();
        await expect(page.getByText(/Демо-режим/i)).toBeVisible();
        await expect(
            page.getByRole("heading", { name: "Достижения" }),
        ).toBeVisible();

        const results = await new AxeBuilder({ page }).exclude("svg").analyze();
        const serious = results.violations.filter(
            (violation) =>
                violation.impact === "critical" ||
                violation.impact === "serious",
        );
        expect(serious).toEqual([]);
    });

    test("demo user cannot delete account", async ({ page }) => {
        await page.goto("/");
        await page
            .getByRole("button", { name: /Открыть демо/i })
            .first()
            .click();
        await page.goto("/profile");
        await expect(
            page.getByText(/Демо-аккаунт общий для посетителей/i),
        ).toBeVisible();
        await expect(
            page.getByRole("button", { name: /Удалить аккаунт/i }),
        ).toHaveCount(0);
    });
});
