import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { setTimeout } from "node:timers/promises";
import { chromium } from "@playwright/test";
import { absoluteSiteUrl } from "../src/lib/site-url.ts";

const target = new URL(process.argv[2] ?? absoluteSiteUrl("/"));
const expectedRevision = process.argv[3];
const resumePath = "/MichaelDonaldson_TechResume.pdf";
const routes = ["/", "/about/", "/archive/", "/contact/", "/playground/", "/work/aris/", "/work/orbit/", "/work/raidbase/", "/work/drastic/"];
const href = (path) => new URL(path.slice(1), target).href;

if (expectedRevision) {
  const deployedRevision = new URL(href("/deployment.json"));
  let revision;
  for (let attempt = 0; attempt < 20 && revision !== expectedRevision; attempt += 1) {
    deployedRevision.searchParams.set("verify", `${Date.now()}`);
    try {
      const response = await fetch(deployedRevision, { signal: AbortSignal.timeout(5000) });
      if (response.ok) ({ revision } = await response.json());
    } catch {
      // The deployment can take a short time to reach the public edge.
    }
    if (revision !== expectedRevision) await setTimeout(3000);
  }
  assert.equal(revision, expectedRevision, "The public build revision does not match the tested commit");
}

const browser = await chromium.launch();
try {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, reducedMotion: "reduce" });
  const failedResources = new Set();
  page.on("response", (response) => {
    const url = new URL(response.url());
    if (url.origin === target.origin && response.status() >= 400) failedResources.add(response.url());
  });
  const links = new Set();
  const targets = new Map();

  for (const route of routes) {
    const response = await page.goto(href(route));
    assert.equal(response?.status(), 200, `Could not load ${route}`);
    assert.equal(await page.locator('link[rel="canonical"]').getAttribute("href"), absoluteSiteUrl(route));
    assert.equal(await page.locator('meta[property="og:image"]').getAttribute("content"), absoluteSiteUrl("/social/mbd-works.png"));
    assert.equal(new URL(await page.locator('link[rel="icon"]').getAttribute("href"), target).href, href("/favicon.ico"));
    const snapshot = await page.evaluate(() => ({
      links: [...document.querySelectorAll("a[href]")].map((link) => link.href),
      ids: [...document.querySelectorAll("[id]")].map((element) => element.id),
      fits: document.documentElement.scrollWidth <= innerWidth,
    }));
    assert.ok(snapshot.fits, `Horizontal overflow on ${route}`);
    snapshot.links.forEach((link) => links.add(link));
    targets.set(href(route), new Set(snapshot.ids));
  }

  for (const link of links) {
    const url = new URL(link);
    if (url.origin !== target.origin || link === absoluteSiteUrl(resumePath)) continue;
    const fragment = url.hash.slice(1);
    url.hash = "";
    assert.ok(targets.has(url.href), `Internal link escapes the published routes: ${link}`);
    if (fragment) assert.ok(targets.get(url.href).has(decodeURIComponent(fragment)), `Missing fragment: ${link}`);
  }

  for (const asset of ["/favicon.ico", "/social/mbd-works.png", "/sitemap.xml", resumePath]) {
    const response = await page.request.get(href(asset));
    assert.ok(response.ok(), `Could not load ${asset}`);
    if (asset === "/sitemap.xml") {
      const entries = [...(await response.text()).matchAll(/<loc>([^<]+)<\/loc>/g)].map(([, url]) => url);
      assert.deepEqual(entries.sort(), routes.map(absoluteSiteUrl).sort());
    }
    if (asset === resumePath) {
      const pdf = await response.body();
      assert.equal(pdf.subarray(0, 5).toString(), "%PDF-");
      if (process.env.PAGES_RESUME_SHA256) {
        assert.equal(createHash("sha256").update(pdf).digest("hex"), process.env.PAGES_RESUME_SHA256);
      }
    }
  }

  await page.goto(href("/"));
  assert.equal(await page.getByRole("link", { name: "Download résumé" }).getAttribute("href"), absoluteSiteUrl(resumePath));
  const capture = page.getByRole("article", { name: "ARIS" }).getByRole("img");
  await capture.scrollIntoViewIfNeeded();
  await capture.evaluate((image) => image.decode());
  assert.ok((await capture.evaluate((image) => image.currentSrc)).startsWith(href("/work/")));
  await page.getByRole("link", { name: "Start with ARIS" }).click();
  await page.getByRole("link", { name: "Try the Playground demo" }).click();
  await page.getByRole("button", { name: "Launch route planner" }).press("Enter");
  await page.getByRole("button", { name: "Run planner" }).press("Enter");
  await page.getByRole("status").filter({ hasText: "Route found in 10 moves" }).waitFor();
  assert.deepEqual([...failedResources], [], "The browser could not load a same-origin resource");
  console.log(`Verified ${routes.length} pages, navigation, metadata, responsive media, the résumé and the ARIS demo at ${target.href}`);
} finally {
  await browser.close();
}
