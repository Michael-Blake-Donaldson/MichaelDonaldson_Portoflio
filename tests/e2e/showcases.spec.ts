import { expect, test } from "@playwright/test";

test("serves real responsive captures with visible provenance", async ({ page }) => {
  await page.goto("/#work");
  for (const [title, filename, source] of [
    ["ARIS", "aris", "ARIS screenshot source"],
    ["ORBIT", "orbit", "ORBIT screenshot source"],
    ["RaidBase", "raidbase-lfg", "LFG board at the capture revision"],
    ["DRASTIC", "drastic", "DRASTIC screenshot source"],
  ]) {
    const feature = page.getByRole("article", { name: title });
    const capture = feature.getByRole("img");
    await capture.scrollIntoViewIfNeeded();
    await expect(capture).toBeVisible();
    await expect(capture).toHaveAttribute("loading", "lazy");
    await expect(capture).toHaveAttribute("width", /^[1-9]\d+$/);
    await expect(capture).toHaveAttribute("height", /^[1-9]\d+$/);
    await expect.poll(() => capture.evaluate((element: HTMLImageElement) => element.naturalWidth)).toBeGreaterThan(0);
    await expect.poll(() => capture.evaluate((element: HTMLImageElement) => element.currentSrc))
      .toMatch(new RegExp(`/work/${filename}-\\d+\\.webp$`));
    await expect(feature.getByRole("link", { name: source }))
      .toHaveAttribute("href", /\/blob\/[a-f\d]{40}\//);
  }

  const raidbase = page.getByRole("article", { name: "RaidBase" });
  await expect(raidbase.getByText("Original portfolio artwork for RaidBase.")).toBeVisible();
  await expect(raidbase.getByText(/captured locally with seeded demo data/)).toBeVisible();
});

test("keeps the illustrated route keyboard-operable and motion-free", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/#work");
  const feature = page.getByRole("article", { name: "ARIS" });
  const source = feature.getByRole("link", { name: "ARIS screenshot source" });
  const disclosure = feature.locator("summary");
  const description = feature.getByText(/^Illustrated route from berth A to shelf B/);

  await source.focus();
  await page.keyboard.press("Tab");
  await expect(disclosure).toBeFocused();
  await expect(description).toBeHidden();
  await page.keyboard.press("Enter");
  await expect(description).toBeVisible();
  await expect(disclosure).toBeFocused();
  await expect(feature.locator(".route-trace")).toHaveCSS("animation-name", "none");
  await page.keyboard.press("Space");
  await expect(description).toBeHidden();
});

test.describe("static showcase", () => {
  test.use({ javaScriptEnabled: false });

  test("keeps source links and the route disclosure available without scripts", async ({ page }) => {
    await page.goto("/#work");
    await page.getByText("Explore an illustrated route").click();
    await expect(page.getByText(/^Illustrated route from berth A to shelf B/)).toBeVisible();
    await expect(page.getByRole("link", { name: "ORBIT screenshot source" })).toBeVisible();
  });
});
