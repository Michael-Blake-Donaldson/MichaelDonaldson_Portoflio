import { expect, test } from "@playwright/test";
import { siteOrigin } from "../../src/content/profile";

const routes = ["/", "/about/", "/archive/", "/contact/", "/playground/", "/work/aris/", "/work/orbit/", "/work/raidbase/", "/work/drastic/"];
const poster = `${siteOrigin}/social/mbd-works.png`;

test("publishes canonical and social metadata on every sitemap page", async ({ request, page }) => {
  const sitemap = await request.get("/sitemap.xml");
  await expect(sitemap).toBeOK();
  expect(sitemap.headers()["content-type"]).toContain("xml");
  const locations = Array.from((await sitemap.text()).matchAll(/<loc>([^<]+)<\/loc>/g), (match) => match[1]);
  expect(locations.sort()).toEqual(routes.map((route) => `${siteOrigin}${route}`).sort());

  for (const route of routes) {
    const response = await page.goto(route, { waitUntil: "domcontentloaded" });
    expect(response?.status(), route).toBe(200);
    const url = `${siteOrigin}${route}`;
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", url);
    await expect(page.locator('meta[property="og:url"]')).toHaveAttribute("content", url);
    await expect(page.locator('meta[property="og:image"]')).toHaveAttribute("content", poster);
    await expect(page.locator('meta[name="twitter:card"]')).toHaveAttribute("content", "summary_large_image");
    await expect(page.locator('link[rel="icon"]')).toHaveAttribute("href", "/favicon.ico");
  }
});

test("serves the crawler instructions, poster, and favicon from the export", async ({ request }) => {
  const robots = await request.get("/robots.txt");
  await expect(robots).toBeOK();
  expect(await robots.text()).toContain(`Sitemap: ${siteOrigin}/sitemap.xml`);

  const image = await request.get("/social/mbd-works.png");
  await expect(image).toBeOK();
  expect(image.headers()["content-type"]).toContain("image/png");
  const png = await image.body();
  expect(png.subarray(1, 4).toString()).toBe("PNG");
  expect([png.readUInt32BE(16), png.readUInt32BE(20)]).toEqual([1200, 630]);

  const icon = await request.get("/favicon.ico");
  await expect(icon).toBeOK();
  expect(icon.headers()["content-type"]).toContain("image/");
  expect((await icon.body()).readUInt16LE(2)).toBe(1);
});
