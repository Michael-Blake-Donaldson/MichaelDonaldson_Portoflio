import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import type { Page } from "@playwright/test";

async function checkChallengeAccessibility(page: Page, panel: string) {
  // Axe crashes the Firefox test process on these panels. The Firefox run still checks native roles and the live result.
  if (page.context().browser()?.browserType().name() === "firefox") {
    const tree = await page.locator(panel).ariaSnapshot();
    expect(tree).toContain("heading");
    expect(tree).toContain("status");
    return;
  }
  const { violations } = await new AxeBuilder({ page }).include(panel)
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze();
  expect(violations.map(({ id, nodes }) => ({ id, targets: nodes.map((node) => node.target) }))).toEqual([]);
}

test("presents five Playground studies and completes a squad draft with the keyboard", async ({ page }) => {
  await page.goto("/playground/");
  await expect(page.getByRole("list", { name: "Jump to a Playground study" }).getByRole("link")).toHaveCount(5);
  await expect(page.getByRole("button", { name: /^Launch / })).toHaveCount(5);
  const squad = page.getByRole("region", { name: "Squad drafting", exact: true });
  await expect(squad.getByRole("checkbox")).toHaveCount(0);
  await squad.getByRole("button", { name: "Launch squad draft" }).press("Enter");
  for (const name of [/^Mira/, /^Jules/, /^Vale/]) {
    const player = squad.getByRole("checkbox", { name });
    await player.press("Space");
    await expect(player).toBeChecked();
  }
  await squad.getByRole("button", { name: "Score squad" }).press("Enter");
  await expect(squad.getByRole("status")).toContainText("99 points; best possible 99");
  await expect(squad.getByText("60 coverage + 15 schedule + 24 fit")).toBeVisible();
  await checkChallengeAccessibility(page, "#squad-demo");
  await squad.getByRole("button", { name: "Reset squad" }).click();
  await expect(squad.getByRole("status")).toContainText("0 of 3 selected");
});

test("a dispatch plan exposes missed deadlines and can deliver all kits", async ({ page }) => {
  await page.goto("/playground/#relief-demo");
  const relief = page.getByRole("region", { name: "Relief logistics", exact: true });
  await relief.getByRole("button", { name: "Launch relief dispatch" }).click();
  await relief.getByRole("button", { name: "Run dispatch" }).click();
  await expect(relief.getByRole("status")).toContainText("4 of 14 kits");
  await expect(relief.getByText("Shelter · late")).toBeVisible();
  await relief.getByLabel(/^Clinic vehicle/).selectOption("Van");
  await relief.getByLabel(/^Supply depot vehicle/).selectOption("Van");
  await relief.getByRole("button", { name: "Run dispatch" }).click();
  await expect(relief.getByRole("status")).toContainText("14 of 14 kits");
  await expect(relief.getByText(/leaves 6, arrives 8, returns 10 min/)).toBeVisible();
  await checkChallengeAccessibility(page, "#relief-demo");
  await relief.getByRole("button", { name: "Reset dispatch" }).click();
  await expect(relief.getByLabel(/^Clinic vehicle/)).toHaveValue("Truck");
});

test("music timing is playable muted, accessible, and fits the viewport", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/playground/#sequencer-demo");
  const music = page.getByRole("region", { name: "Music sequencing", exact: true });
  await music.getByRole("button", { name: "Launch music sequencer" }).click();
  for (const [time, step] of [[65, 1], [415, 3], [590, 5], [935, 7]]) {
    await music.getByLabel(`Hit at ${time} ms`).selectOption(String(step));
  }
  await music.getByRole("button", { name: "Check timing" }).click();
  await expect(music.getByRole("status")).toContainText("4 of 4 hits");
  await expect(music.getByText("-40 ms · nearest step 4")).toBeVisible();
  await checkChallengeAccessibility(page, "#sequencer-demo");
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(await page.evaluate(() => innerWidth));
  await music.getByRole("button", { name: "Reset pattern" }).click();
  await expect(music.getByLabel("Hit at 65 ms")).toHaveValue("0");
});
