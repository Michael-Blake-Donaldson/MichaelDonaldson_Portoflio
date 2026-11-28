import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const projects = [
  { slug: "aris", title: "ARIS", demo: "aris" },
  { slug: "orbit", title: "ORBIT", demo: "orbit" },
  { slug: "raidbase", title: "RaidBase", demo: "squad" },
  { slug: "drastic", title: "DRASTIC", demo: "relief" },
];

for (const { slug, title, demo } of projects) {
  test(`${title} case study presents verified evidence and readable architecture`, async ({ page, browserName }) => {
    await page.goto("/#work");
    await page.getByRole("link", { name: `${title} case study` }).click();
    await expect(page).toHaveURL(new RegExp(`/work/${slug}/$`));
    await expect(page).toHaveTitle(`${title} case study · MBD / WORKS`);
    await expect(page.getByRole("heading", { level: 1, name: title })).toBeVisible();
    const contribution = page.getByRole("region", { name: "My contribution" });
    await expect(contribution.getByRole("link")).toHaveCount(2);
    for (const source of await contribution.getByRole("link").all()) {
      await expect(source).toHaveAttribute("href", /^https:\/\/github\.com\/Michael-Blake-Donaldson\/[^/]+\/(?:blob|commit)\/[0-9a-f]{40}/);
    }
    await expect(page.getByRole("link", { name: "Try the Playground demo" })).toHaveAttribute("href", `/playground/#${demo}-demo`);
    for (const section of ["The problem", "Architecture", "Engineering decisions", "Testing", "Limitations"]) {
      await expect(page.getByRole("heading", { level: 2, name: section })).toBeVisible();
    }
    const diagram = page.getByRole("list", { name: "System data flow" });
    await expect(diagram.getByRole("listitem")).toHaveCount(3);
    const sources = page.getByRole("list", { name: "Source references" }).getByRole("link");
    expect(await sources.count()).toBeGreaterThanOrEqual(5);
    for (const source of await sources.all()) {
      await expect(source).toHaveAttribute("href", /^https:\/\/github\.com\/Michael-Blake-Donaldson\/[^/]+\/blob\/[0-9a-f]{40}\//);
    }
    await expect(page.getByRole("main").getByRole("img")).toHaveCount(slug === "raidbase" ? 2 : 1);
    if (slug === "raidbase") {
      await expect(page.getByRole("link", { name: "LFG application workflow" }))
        .toHaveAttribute("href", /\/posts\/%5BpostId%5D\/applications\/route\.ts$/);
      await expect(page.getByRole("link", { name: "Squad membership workflow" }))
        .toHaveAttribute("href", /\/squads\/%5BsquadId%5D\/members\/route\.ts$/);
      const pendingCapture = page.getByRole("img", { name: /Application pending status/ });
      await pendingCapture.scrollIntoViewIfNeeded();
      await expect.poll(() => pendingCapture.evaluate((image: HTMLImageElement) => image.naturalWidth)).toBeGreaterThan(0);
      await expect(page.getByRole("link", { name: "Application card at the capture revision" }))
        .toHaveAttribute("href", /\/blob\/820f35b046bf23708cb51c0f5612563d3fab9e74\//);
    }

    if (browserName === "firefox") {
      // The Axe scan crashes Firefox's content process on these pages in CI.
      const tree = await page.getByRole("main").ariaSnapshot();
      expect(tree).toContain('heading "My contribution"');
      expect(tree).toContain('list "System data flow"');
      expect(tree).toContain('link "Try the Playground demo"');
    } else {
      const results = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze();
      expect(results.violations.map(({ id, nodes }) => ({ id, targets: nodes.map((node) => node.target) }))).toEqual([]);
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(await page.evaluate(() => innerWidth));

    await page.getByRole("link", { name: "Back to selected work" }).click();
    await expect(page.getByRole("heading", { name: "Selected work" })).toBeInViewport();
  });
}

test("the home leads open contribution-first studies with pinned evidence", async ({ page }) => {
  for (const { link, title, commit, tests } of [
    { link: "Start with ARIS", title: "ARIS", commit: "a96a0aa2c34db8208effbee00467f3948aed49d9", tests: "tests/unit/navigation_test.cpp" },
    { link: "Explore ORBIT", title: "ORBIT", commit: "766168e3ac6ddaaa517f2f748b4211ad2a2a02cc", tests: "tests/test_finite_burns.py" },
  ]) {
    await page.goto("/");
    const shortcut = page.getByRole("link", { name: link, exact: true });
    await expect(shortcut).toBeInViewport();
    await shortcut.click();
    await expect(page.getByRole("heading", { level: 1, name: title })).toBeVisible();
    const contribution = page.getByRole("region", { name: "My contribution" });
    await expect(contribution.getByText("Key trade-off.")).toBeVisible();
    await expect(contribution.getByRole("link").first()).toHaveAttribute("href", new RegExp(`/commit/${commit}$`));
    expect(await contribution.getByRole("link").last().getAttribute("href")).toMatch(/\/blob\/[a-f0-9]{40}\//);
    expect(await contribution.getByRole("link").last().getAttribute("href")).toContain(tests);
  }
});

test("provides About, Archive, and Contact through the primary navigation", async ({ page }) => {
  await page.goto("/");
  const navigation = page.getByRole("navigation", { name: "Main navigation" });
  await navigation.getByRole("link", { name: "About" }).click();
  await expect(page.getByRole("heading", { name: "Michael Blake Donaldson", level: 1 })).toBeVisible();
  const outside = page.getByRole("region", { name: "Outside of code" });
  await expect(outside).toContainText("New Jersey Devils");
  await expect(outside).toContainText("Houston Texans");
  await expect(page.getByText("I build software and make music.", { exact: true })).toBeVisible();
  await expect(page.getByRole("link", { name: "Explore the Playground" })).toHaveAttribute("href", "/playground/");
  await expect(page.getByRole("link", { name: "Download résumé" })).toHaveAttribute("href", /\.chatgpt\.site\/MichaelDonaldson_TechResume\.pdf$/);
  await navigation.getByRole("link", { name: "Archive" }).click();
  for (const name of ["TradeU", "Flint & Fern", "ASTRA", "Ecosystem Simulator"]) {
    await expect(page.getByRole("link", { name: `${name} repository README` }))
      .toHaveAttribute("href", /\/blob\/[a-f0-9]{40}\/README\.md$/);
  }
  await navigation.getByRole("link", { name: "Contact" }).click();
  await expect(page.getByRole("heading", { name: "Contact", level: 1 })).toBeVisible();
  await expect(page.getByRole("link", { name: "GitHub profile" }))
    .toHaveAttribute("href", "https://github.com/Michael-Blake-Donaldson");
  await expect(page.getByRole("link", { name: "Email Michael" })).toHaveAttribute("href", /^mailto:/);
  await expect(page.getByRole("link", { name: "Download résumé" }))
    .toHaveAttribute("href", /\.chatgpt\.site\/MichaelDonaldson_TechResume\.pdf$/);
});

test.describe("static routes", () => {
  test.use({ javaScriptEnabled: false });

  test("loads case studies without client JavaScript and serves a real 404", async ({ page }) => {
    await page.goto("/#work");
    await page.evaluate(() => document.fonts.ready);
    await page.getByRole("link", { name: "ORBIT case study" }).press("Enter");
    await expect(page.getByRole("heading", { name: "ORBIT", level: 1 })).toBeVisible();
    await expect(page.getByRole("list", { name: "System data flow" })).toBeVisible();

    const response = await page.goto("/work/missing-project/");
    expect(response?.status()).toBe(404);
    await expect(page.getByRole("heading", { name: "Page not found", level: 1 })).toBeVisible();
    await page.getByRole("link", { name: "Selected work" }).click();
    await expect(page.getByRole("heading", { name: "Selected work" })).toBeInViewport();
  });
});
