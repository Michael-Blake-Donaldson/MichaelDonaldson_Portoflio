import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

test("a slow demo announces progress and preserves focus after the visitor moves on", async ({ page }) => {
  await page.goto("/playground/");
  const route = page.getByRole("region", { name: "ARIS route planner" });
  const launch = route.getByRole("button", { name: "Launch route planner" });
  await expect(launch).toBeVisible();

  const download = Promise.withResolvers<void>();
  await page.route("**/_next/static/chunks/*.js", async (request) => {
    await download.promise;
    await request.continue();
  });

  const nextLink = page.getByRole("link", { name: "ORBIT case study" });
  const announcement = route.locator('[aria-live="polite"]');
  try {
    await launch.press("Enter");
    await expect(announcement).toHaveText("Loading route planner.");
    await nextLink.focus();
    await expect(nextLink).toBeFocused();
  } finally {
    download.resolve();
  }

  await expect(route.getByRole("button", { name: "Run planner" })).toBeVisible();
  await expect(announcement).toHaveText("The route planner is ready.");
  await expect(nextLink).toBeFocused();
});

test("launches ARIS on demand and supports keyboard editing, stepping, and reset", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("navigation").getByRole("link", { name: "Playground" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Playground" })).toBeVisible();
  const route = page.getByRole("region", { name: "ARIS route planner" });
  await expect(route.getByRole("button", { name: "Run planner" })).toHaveCount(0);
  await route.getByRole("button", { name: "Launch route planner" }).click();
  await expect(route.getByRole("heading", { level: 3, name: /^route planner$/i })).toBeFocused();
  const board = route.getByRole("grid", { name: "Stockroom grid" });
  await expect(board.getByRole("row")).toHaveCount(6);
  await expect(board.getByRole("gridcell")).toHaveCount(36);
  await expect(board.locator('button[tabindex="0"]')).toHaveCount(1);
  const start = board.getByRole("button", { name: "A1", exact: true });
  await expect(start).toHaveAccessibleDescription("Start cell");
  await expect(board.getByRole("button", { name: "F6", exact: true })).toHaveAccessibleDescription("Destination cell");
  await start.focus();
  await page.keyboard.press("ArrowRight");
  const b1 = board.getByRole("button", { name: "B1", exact: true });
  await expect(b1).toBeFocused();
  await page.keyboard.press("Space");
  await expect(b1).toHaveAttribute("aria-pressed", "true");
  await expect(b1.getByText("B1", { exact: true })).toBeVisible();
  await page.keyboard.press("End");
  await expect(board.getByRole("button", { name: "F1", exact: true })).toBeFocused();
  await page.keyboard.press("Home");
  await expect(start).toBeFocused();

  await route.getByLabel("Layout preset").selectOption("sealed");
  await route.getByRole("button", { name: "Run planner" }).click();
  await expect(route.getByRole("status")).toHaveText(/No route/);
  await route.getByRole("button", { name: "Reset planner" }).click();
  await route.getByRole("button", { name: "Run planner" }).click();
  await expect(route.getByRole("status")).toHaveText(/10 moves.*Step 0.*A1/);
  await expect(b1.getByText("B1", { exact: true })).toBeVisible();
  await route.getByRole("button", { name: "Next step" }).press("Enter");
  await expect(route.getByRole("status")).toHaveText(/Step 1 of 10/);
  await route.getByRole("button", { name: "Previous step" }).click();
  await expect(route.getByRole("status")).toHaveText(/Step 0 of 10/);

  await route.getByLabel("Destination cell").selectOption("0");
  await route.getByRole("button", { name: "Run planner" }).click();
  await expect(route.getByRole("status")).toHaveText(/0 moves.*A1/);
});

test("launches ORBIT, applies presets, validates edits, and scrubs with the keyboard", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/work/orbit/");
  await page.getByRole("link", { name: "Try the Playground demo" }).click();
  await expect(page).toHaveURL(/\/playground\/#orbit-demo$/);
  const orbit = page.getByRole("region", { name: "ORBIT trajectory" });
  await expect(orbit.getByRole("slider")).toHaveCount(0);
  await orbit.getByRole("button", { name: "Launch trajectory explorer" }).click();
  await expect(orbit.getByRole("heading", { level: 3, name: /^trajectory explorer$/i })).toBeFocused();
  await orbit.getByRole("button", { name: "Circular" }).click();
  await expect(orbit.getByText("5,828.5 s", { exact: true })).toBeVisible();
  const slider = orbit.getByRole("slider", { name: "Elapsed orbital time" });
  await slider.press("End");
  await expect(slider).toHaveAttribute("aria-valuetext", "5,828.5 seconds, radius 7,000 kilometers");
  await orbit.getByRole("button", { name: "Previous sample" }).click();
  await expect(orbit.getByRole("status")).toHaveText(/Sample 119 of 120.*7,000 kilometers/);

  await orbit.getByLabel("Apoapsis (km)").fill("6700");
  await orbit.getByRole("button", { name: "Update orbit" }).click();
  await expect(orbit.getByRole("alert")).toContainText("last valid orbit");
  await expect(orbit.getByText("5,828.5 s", { exact: true })).toBeVisible();
  await orbit.getByLabel("Apoapsis (km)").fill("20000");
  await orbit.getByRole("button", { name: "Update orbit" }).click();
  await expect(orbit.getByRole("alert")).toHaveCount(0);
  await expect(slider).toHaveValue("0");
  await orbit.getByRole("button", { name: "Reset orbit" }).click();
  await expect(orbit.getByLabel("Apoapsis (km)")).toHaveValue("24000");
});

test("keeps both expanded demos accessible and within the viewport width", async ({ page, browserName }) => {
  await page.goto("/playground/");
  await page.getByRole("button", { name: "Launch route planner" }).click();
  await page.getByRole("button", { name: "Run planner" }).click();
  await page.getByRole("button", { name: "Launch trajectory explorer" }).click();
  await expect(page.getByRole("slider")).toBeVisible();
  if (browserName === "firefox") {
    // As with the other challenge panels, Axe can crash Firefox's content process in CI.
    const route = await page.locator("#aris-demo").ariaSnapshot();
    const orbit = await page.locator("#orbit-demo").ariaSnapshot();
    expect(route).toContain('button "Run planner"');
    expect(route).toContain("status");
    expect(orbit).toContain("slider");
    expect(orbit).toContain("status");
  } else {
    const { violations } = await new AxeBuilder({ page }).include("#aris-demo").include("#orbit-demo")
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze();
    expect(violations.map(({ id, nodes }) => ({ id, targets: nodes.map((node) => node.target) }))).toEqual([]);
  }
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(await page.evaluate(() => innerWidth));
});

test.describe("Playground with scripts disabled", () => {
  test.use({ javaScriptEnabled: false });

  test("includes both worked examples and all three challenge rules", async ({ page }) => {
    await page.goto("/playground/");
    await expect(page.getByRole("heading", { name: "Worked example" })).toHaveCount(2);
    await expect(page.getByRole("heading", { name: "How to play" })).toHaveCount(3);
    await expect(page.getByText(/A1 to F6/)).toBeVisible();
    await expect(page.getByText(/Period 5,828.5 s/)).toBeVisible();
    await expect(page.getByRole("link", { name: "ARIS case study" })).toBeVisible();
    await expect(page.getByRole("link", { name: "ORBIT case study" })).toBeVisible();
    await expect(page.getByRole("button", { name: /^Launch/ })).toHaveCount(0);
  });
});
