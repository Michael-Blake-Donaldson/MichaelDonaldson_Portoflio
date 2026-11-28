import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

test("places the developer and work within reach", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByText("Michael Blake Donaldson", { exact: true })).toBeInViewport();
  await expect(page.getByRole("heading", { level: 1, name: /good software\. loud ideas\./i })).toBeInViewport();
  await expect(page.getByRole("navigation").getByRole("link", { name: "GitHub" })).toBeInViewport();
  const resume = page.getByRole("link", { name: "Download résumé" });
  await expect(resume).toBeInViewport();
  await expect(resume).toHaveAttribute("href", /\.chatgpt\.site\/MichaelDonaldson_TechResume\.pdf$/);
  await expect(page.getByRole("link", { name: "Try the A* route" })).toBeInViewport();
  await page.getByRole("link", { name: "Selected work" }).click();
  await expect(page).toHaveURL(/#work$/);
  await expect(page.getByRole("heading", { name: "Selected work" })).toBeInViewport();
  for (const project of ["ARIS", "ORBIT", "RaidBase", "DRASTIC"]) {
    await expect(page.getByRole("link", { name: `${project} repository on GitHub` }))
      .toHaveAttribute("href", /^https:\/\/github\.com\/Michael-Blake-Donaldson\//);
  }
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth))
    .toBe(await page.evaluate(() => window.innerWidth));
});

test("supports keyboard navigation and contains no detected WCAG violations", async ({ page }) => {
  await page.goto("/");
  await page.keyboard.press("Tab");
  await expect(page.getByRole("link", { name: "Skip to content" })).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("main")).toBeFocused();

  const results = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
    .analyze();
  expect(results.violations).toEqual([]);
});

test("responds to reduced motion and retains content without JavaScript", async ({ page, browser }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await expect(page.locator(".hero-title span").last()).toHaveCSS("animation-name", "none");
  await page.evaluate(() => window.scrollTo(0, 100));
  await expect(page.locator(".hero-artwork")).not.toHaveAttribute("style", /--parallax-offset/);

  const staticPage = await browser.newPage({ javaScriptEnabled: false });
  try {
    await staticPage.goto("http://127.0.0.1:4173/");
    await staticPage.getByRole("link", { name: "Selected work" }).click();
    await expect(staticPage.getByRole("heading", { name: "Selected work" })).toBeInViewport();
    await expect(staticPage.getByRole("link", { name: "ARIS repository on GitHub" })).toBeVisible();
  } finally {
    await staticPage.close();
  }
});

test("moves decorative layers on scroll and resets them for reduced motion", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/");
  const artwork = page.locator(".hero-artwork");
  await expect(artwork).toHaveAttribute("style", /--parallax-offset: 0px/);
  await page.evaluate(() => window.scrollTo(0, 100));
  await expect(artwork).toHaveAttribute("style", /--parallax-offset: 16px/);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(artwork).not.toHaveAttribute("style", /--parallax-offset/);
});
