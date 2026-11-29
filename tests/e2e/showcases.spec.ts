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

test("compares the open and sealed aisle by keyboard with reduced motion", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/#work");
  const feature = page.getByRole("article", { name: "ARIS" });
  const source = feature.getByRole("link", { name: "ARIS screenshot source" });
  const toggle = feature.getByRole("checkbox", { name: "Seal the aisle" });
  const open = feature.locator(".aisle-open .aisle-result-title");
  const sealed = feature.locator(".aisle-sealed .aisle-result-title");
  const status = feature.getByRole("status");

  await source.focus();
  await page.keyboard.press("Tab");
  await expect(toggle).toBeFocused();
  await expect(open).toBeVisible();
  await expect(feature.locator(".aisle-trace")).toHaveCSS("animation-name", "none");
  await page.keyboard.press("Space");
  await expect(sealed).toBeVisible();
  await expect(open).toBeHidden();
  await expect(status).toHaveText("No route found");
  await expect(toggle).toBeFocused();
  await page.keyboard.press("Space");
  await expect(open).toBeVisible();
  await expect(status).toHaveText("Route found · 10 moves");
});

test.describe("static showcase", () => {
  test.use({ javaScriptEnabled: false });

  test("keeps project jumps and the route comparison available without scripts", async ({ page }) => {
    await page.goto("/#work");
    const index = page.getByRole("list", { name: "Jump to a featured project" });
    await expect(index.getByRole("link")).toHaveCount(4);
    await index.getByRole("link", { name: /ARIS/ }).click();
    await expect(page).toHaveURL(/#project-aris$/);
    await page.getByRole("checkbox", { name: "Seal the aisle" }).check();
    await expect(page.getByText("No route found")).toBeVisible();
    await expect(page.getByRole("link", { name: "ORBIT screenshot source" })).toBeVisible();
  });
});
