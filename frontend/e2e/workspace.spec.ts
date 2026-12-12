import { test, expect } from "@playwright/test";
for (const width of [390, 1280]) {
  test("generate and recover at " + width, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/");
    await expect(page.getByText("Local templates")).toBeVisible();
    await page.getByText("Try example").click();
    await page.screenshot({
      path: "test-results/input-" + width + ".png",
      fullPage: true,
    });
    await page.getByText("Generate test cases").click();
    await expect(page.locator("details")).toHaveCount(15);
    await page.getByRole("button", { name: "Smoke" }).click();
    await expect(page.locator("details")).toHaveCount(3);
    await page.locator("summary").first().click();
    await expect(page.getByText("Expected").first()).toBeVisible();
    await page.screenshot({
      path: "test-results/output-" + width + ".png",
      fullPage: true,
    });
    await page.getByRole("button", { name: "Playwright", exact: true }).click();
    await expect(page.locator("pre")).toContainText("test.fixme");
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(width);
    const file = page.waitForEvent("download");
    await page.getByText("Excel").click();
    expect((await file).suggestedFilename()).toMatch(/xlsx$/);
    await page.reload();
    await page.getByText("History").click();
    await page.locator(".row").first().click();
    await expect(page.locator("details")).toHaveCount(15);
  });
}
