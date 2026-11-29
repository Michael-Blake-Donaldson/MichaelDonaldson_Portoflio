import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const routes = ["/", "/about/", "/archive/", "/contact/", "/work/aris/", "/work/orbit/", "/work/raidbase/", "/work/drastic/", "/playground/"];
const tags = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice"];

test("all public pages and the expanded Playground pass automated accessibility rules", async ({ page, browserName }) => {
  test.skip(browserName !== "chromium", "Chromium runs the full-page Axe sweep on desktop and mobile.");

  async function check(location: string) {
    const { violations } = await new AxeBuilder({ page }).withTags(tags).analyze();
    expect(violations.map(({ id, nodes }) => ({ id, targets: nodes.map((node) => node.target) })), location).toEqual([]);
  }

  for (const route of routes) {
    await page.goto(route);
    await check(route);
  }

  for (const [label, action] of [
    ["route planner", "Run planner"],
    ["trajectory explorer", "Update orbit"],
    ["squad draft", "Reset squad"],
    ["relief dispatch", "Run dispatch"],
    ["music sequencer", "Check timing"],
  ]) {
    await page.getByRole("button", { name: `Launch ${label}` }).click();
    await expect(page.getByRole("button", { name: action })).toBeVisible();
  }
  await page.getByRole("button", { name: "Run planner" }).click();
  await page.getByRole("button", { name: "Run dispatch" }).click();
  await page.getByRole("button", { name: "Check timing" }).click();
  await check("/playground/ (expanded)");
});
