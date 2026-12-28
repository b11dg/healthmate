import { test, expect } from "@playwright/test";

const googleConfigured = Boolean(
    process.env.AUTH_GOOGLE_ID && process.env.AUTH_GOOGLE_SECRET,
);

test.describe("Google OAuth entry", () => {
    test("button visibility matches provider configuration", async ({
        page,
    }) => {
        await page.goto("/login");
        const button = page.getByRole("button", {
            name: /Продолжить с Google/i,
        });

        if (!googleConfigured) {
            await expect(button).toHaveCount(0);
            return;
        }

        await expect(button).toBeVisible();
    });

    test("configured Google button starts OAuth redirect", async ({ page }) => {
        test.skip(
            !googleConfigured,
            "AUTH_GOOGLE_ID/AUTH_GOOGLE_SECRET не заданы",
        );

        await page.route("https://accounts.google.com/**", (route) =>
            route.fulfill({
                status: 200,
                contentType: "text/html",
                body: "<h1>Google OAuth stub</h1>",
            }),
        );

        await page.goto("/login");
        await page
            .getByRole("button", { name: /Продолжить с Google/i })
            .click();
        await page.waitForURL(/accounts\.google\.com/);
        expect(page.url()).toContain("redirect_uri=");
    });

    test("OAuth error parameter shows a readable message", async ({ page }) => {
        await page.goto("/login?error=AccessDenied");
        await expect(page.getByRole("alert")).toContainText("отменён");
    });
});
