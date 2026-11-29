import { expect, test } from "@playwright/test";
import type { Page } from "@playwright/test";

async function increaseTextSizeAndSpacing(page: Page) {
  await page.evaluate(() => {
    const preferences = new CSSStyleSheet();
    preferences.replaceSync(`
      html { font-size: 200% !important; }
      * { line-height: 1.5 !important; letter-spacing: .12em !important; word-spacing: .16em !important; }
      p { margin-block-end: 2em !important; }
    `);
    document.adoptedStyleSheets = [...document.adoptedStyleSheets, preferences];
  });
}

test("content reflows at narrow, landscape, tablet and wide desktop sizes", async ({ page }) => {
  for (const [width, height] of [[320, 720], [568, 320], [768, 1024], [2560, 1440]]) {
    await page.setViewportSize({ width, height });
    for (const route of ["/", "/playground/", "/work/raidbase/"]) {
      await page.goto(route);
      await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
      const layout = await page.evaluate(() => document.documentElement.scrollWidth);
      expect(layout, `${route} at ${width}px`).toBe(width);
    }
  }
});

test("enlarged text and reading spacing leave primary actions usable", async ({ page }) => {
  await page.setViewportSize({ width: 640, height: 850 });
  await page.goto("/");
  await increaseTextSizeAndSpacing(page);
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(640);
  await page.getByRole("link", { name: "Try the A* route" }).click();
  await page.getByRole("checkbox", { name: "Seal the aisle" }).check();
  await expect(page.locator(".aisle-sealed .aisle-result-title")).toBeVisible();
});

test("tablet layouts reflow with enlarged and spaced text", async ({ page }) => {
  await page.setViewportSize({ width: 768, height: 1024 });
  for (const route of ["/", "/archive/", "/work/drastic/", "/playground/"]) {
    await page.goto(route);
    await increaseTextSizeAndSpacing(page);
    expect(await page.evaluate(() => document.documentElement.scrollWidth), route).toBe(768);
  }
  for (const [label, control] of [
    ["route planner", "Run planner"],
    ["trajectory explorer", "Update orbit"],
    ["squad draft", "Reset squad"],
    ["relief dispatch", "Run dispatch"],
    ["music sequencer", "Check timing"],
  ]) {
    await page.getByRole("button", { name: `Launch ${label}` }).click();
    await expect(page.getByRole("button", { name: control })).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth), label).toBe(768);
  }
});

test("primary checkbox targets are at least 24 CSS pixels", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 720 });
  await page.goto("/#aisle-test");
  const toggle = page.getByRole("checkbox", { name: "Seal the aisle" });
  await expect(toggle).toHaveCSS("width", "24px");
  await expect(toggle).toHaveCSS("height", "24px");
  await page.goto("/playground/#squad-demo");
  await page.getByRole("button", { name: "Launch squad draft" }).click();
  const player = page.getByRole("checkbox").first();
  await expect(player).toHaveCSS("width", "24px");
  await expect(player).toHaveCSS("height", "24px");
});

test("forced colors preserve the route and spacecraft markers", async ({ page, browserName }) => {
  test.skip(browserName !== "chromium", "Chromium provides the forced-colors emulation used by this check.");
  await page.emulateMedia({ forcedColors: "active", reducedMotion: "reduce" });
  await page.goto("/#aisle-test");
  const contrast = await page.locator(".aisle-open").evaluate((map) => ({
    stroke: getComputedStyle(map.querySelector(".aisle-trace")!).stroke,
    wall: getComputedStyle(map.querySelector(".aisle-wall")!).fill,
  }));
  expect(contrast.stroke).not.toBe(contrast.wall);
  await page.goto("/playground/#orbit-demo");
  await page.getByRole("button", { name: "Launch trajectory explorer" }).click();
  const craft = page.locator(".orbit-craft");
  await expect(craft).toBeVisible();
  const colors = await craft.evaluate((element) => ({
    marker: getComputedStyle(element).backgroundColor,
    plot: getComputedStyle(element.parentElement!).backgroundColor,
  }));
  expect(colors.marker).not.toBe(colors.plot);
});
