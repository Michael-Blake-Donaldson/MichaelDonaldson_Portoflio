import { expect, test } from "@playwright/test";

test("the export serves its security policy and caches fingerprinted assets", async ({ request }) => {
  for (const path of ["/", "/playground/", "/work/orbit/", "/work/missing/"]) {
    const response = await request.get(path);
    expect(response.status()).toBe(path.includes("missing") ? 404 : 200);
    const headers = response.headers();
    expect(headers["content-security-policy"]).toContain("frame-ancestors 'none'");
    expect(headers["content-security-policy"]).toMatch(/script-src 'self' 'sha256-/);
    expect(headers["content-security-policy"]).not.toMatch(/unsafe-inline|unsafe-eval/);
    expect(headers["x-content-type-options"]).toBe("nosniff");
    expect(headers["x-frame-options"]).toBe("DENY");
    expect(headers["permissions-policy"]).toContain("geolocation=()");
    expect(headers["referrer-policy"]).toBe("strict-origin-when-cross-origin");
  }

  const document = await request.get("/");
  const script = /<script[^>]+src="(\/_next\/static\/[^"]+)"/.exec(await document.text())?.[1];
  expect(script).toBeTruthy();
  const resource = await request.get(script!);
  expect(resource.ok()).toBe(true);
  expect(resource.headers()["cache-control"]).toContain("immutable");
  expect((await request.get("/_headers")).status()).toBe(404);
});

test("hydration, case navigation, and lazy demos run under an enforced CSP", async ({ page }) => {
  const violations: string[] = [];
  const segmentRequests: string[] = [];
  page.on("request", (request) => {
    const url = new URL(request.url());
    if (url.searchParams.has("_rsc")) segmentRequests.push(url.pathname);
  });
  await page.exposeFunction("recordReleasePolicyViolation", (rule: string) => violations.push(rule));
  await page.addInitScript(() => {
    document.addEventListener("securitypolicyviolation", (event) => {
      const report = window as typeof window & { recordReleasePolicyViolation?: (rule: string) => void };
      report.recordReleasePolicyViolation?.(`${event.violatedDirective} ${event.blockedURI}`);
    });
  });

  await page.goto("/");
  await page.getByRole("link", { name: "ORBIT case study" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "ORBIT" })).toBeVisible();
  await page.getByRole("link", { name: "Try the Playground demo" }).click();
  await page.getByRole("button", { name: "Launch trajectory explorer" }).click();
  const marker = page.locator(".orbit-craft");
  await expect(marker).toHaveCSS("position", "absolute");
  const start = await marker.evaluate((element) => element.getBoundingClientRect().y);
  await page.getByRole("button", { name: "Next sample" }).click();
  expect(await marker.evaluate((element) => element.getBoundingClientRect().y)).not.toBe(start);
  await page.getByRole("button", { name: "Launch route planner" }).click();
  await page.getByRole("button", { name: "Run planner" }).click();
  await expect(page.getByRole("status").filter({ hasText: "Route found" })).toBeVisible();
  expect(violations).toEqual([]);
  expect(segmentRequests).toEqual([]);
});

test("the document enforces its CSP on hosts that omit the HTTP policy", async ({ page }) => {
  await page.route("**/playground/", async (route) => {
    const response = await route.fetch();
    const headers = response.headers();
    delete headers["content-security-policy"];
    await route.fulfill({ response, headers });
  });
  const response = await page.goto("/playground/");
  expect(response?.headers()["content-security-policy"]).toBeUndefined();
  const policy = page.locator('head meta[http-equiv="Content-Security-Policy"]');
  await expect(policy).toHaveAttribute("content", /script-src 'self' 'sha256-/);
  await page.getByRole("button", { name: "Launch trajectory explorer" }).click();
  await page.getByRole("button", { name: "Next sample" }).click();
  await expect(page.getByRole("status")).toContainText("Sample 1 of 120");
});

test("case-study entrance motion honors the user preference", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/work/aris/");
  const title = page.getByRole("heading", { level: 1, name: "ARIS" });
  await expect(title).toHaveCSS("animation-name", "case-title-enter");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(title).toHaveCSS("animation-name", "none");
});

test("narrow navigation keeps its height when the web font is unavailable", async ({ page }) => {
  await page.setViewportSize({ width: 412, height: 839 });
  await page.goto("/");
  await page.evaluate(() => document.fonts.ready);
  const navigation = page.getByRole("navigation");
  const loadedHeight = (await navigation.boundingBox())?.height;

  let blockedFont = false;
  await page.route("**/*inter-latin-wght-normal*.woff2", (route) => {
    blockedFont = true;
    return route.abort();
  });
  await page.reload();
  await page.evaluate(() => document.fonts.ready);
  expect(blockedFont).toBe(true);
  expect((await navigation.boundingBox())?.height).toBe(loadedHeight);
});

test("navigation labels stay within their tap targets at intermediate widths", async ({ page }) => {
  await page.goto("/");
  await page.evaluate(() => document.fonts.ready);
  const nav = page.getByRole("navigation", { name: "Main navigation" });
  for (const width of [320, 481, 530, 608, 768]) {
    await page.setViewportSize({ width, height: 839 });
    const overflow = await nav.locator(".nav-links a").evaluateAll((items) => items.flatMap((item) => {
      const text = document.createRange();
      text.selectNodeContents(item);
      return text.getBoundingClientRect().right > item.getBoundingClientRect().right + 1 ? [item.textContent] : [];
    }));
    expect(overflow, `Navigation at ${width}px`).toEqual([]);
  }
});

test("the Playground jump list keeps its height when the web font is unavailable", async ({ page }) => {
  await page.setViewportSize({ width: 393, height: 851 });
  await page.goto("/playground/");
  const list = page.getByRole("list", { name: "Jump to a Playground study" });
  await page.evaluate(() => document.fonts.ready);
  const loadedHeight = (await list.boundingBox())?.height;
  await page.route("**/*inter-latin-wght-normal*.woff2", (route) => route.abort());
  await page.reload();
  await page.evaluate(() => document.fonts.ready);
  expect((await list.boundingBox())?.height).toBe(loadedHeight);
});
