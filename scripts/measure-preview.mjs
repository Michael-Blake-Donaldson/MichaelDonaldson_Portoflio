import { chromium, devices } from "@playwright/test";

const base = "http://127.0.0.1:4173";
const browser = await chromium.launch();
const samples = [];

try {
  for (let trial = 1; trial <= 3; trial += 1) {
    for (const route of ["/", "/playground/"]) {
      const context = await browser.newContext({ ...devices["Pixel 7"], reducedMotion: "reduce" });
      try {
        const page = await context.newPage();
        const cdp = await context.newCDPSession(page);
        await cdp.send("Network.enable");
        await cdp.send("Network.setCacheDisabled", { cacheDisabled: true });
        await cdp.send("Network.emulateNetworkConditions", {
          offline: false, latency: 150, downloadThroughput: 200000, uploadThroughput: 93750,
        });
        await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });
        await page.addInitScript(() => {
          const metrics = { lcp: 0, cls: 0, interaction: 0 };
          let shiftStart = -Infinity;
          let lastShift = -Infinity;
          let shiftWindow = 0;
          window.portfolioMetrics = metrics;
          new PerformanceObserver((list) => {
            for (const entry of list.getEntries()) metrics.lcp = entry.startTime;
          }).observe({ type: "largest-contentful-paint", buffered: true });
          new PerformanceObserver((list) => {
            for (const entry of list.getEntries()) {
              if (entry.hadRecentInput) continue;
              if (entry.startTime - lastShift >= 1000 || entry.startTime - shiftStart >= 5000) {
                shiftStart = entry.startTime;
                shiftWindow = 0;
              }
              lastShift = entry.startTime;
              shiftWindow += entry.value;
              metrics.cls = Math.max(metrics.cls, shiftWindow);
            }
          }).observe({ type: "layout-shift", buffered: true });
          new PerformanceObserver((list) => {
            for (const entry of list.getEntries()) {
              if (entry.interactionId) metrics.interaction = Math.max(metrics.interaction, entry.duration);
            }
          }).observe({ type: "event", buffered: true, durationThreshold: 16 });
        });

        const response = await page.goto(base + route);
        if (!response?.ok()) throw new Error(`Could not load ${route} from the local production preview.`);
        await page.evaluate(() => document.fonts.ready);
        await page.waitForFunction(() => window.portfolioMetrics?.lcp > 0);
        if (route === "/") {
          await page.getByRole("link", { name: "Selected work", exact: true }).click();
          await page.waitForURL("**/#work");
        } else {
          await page.getByRole("button", { name: "Launch route planner" }).click();
          await page.getByRole("button", { name: "Run planner" }).click();
          await page.getByRole("button", { name: "Next step" }).click();
          await page.getByRole("button", { name: "Launch trajectory explorer" }).click();
          await page.getByRole("button", { name: "Next sample" }).click();
        }
        const metrics = await page.evaluate(async () => {
          await new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)));
          return window.portfolioMetrics;
        });
        samples.push({
          route, trial,
          lcpMs: Math.round(metrics.lcp),
          cls: Number(metrics.cls.toFixed(3)),
          longestObservedInteractionMs: metrics.interaction || "<16",
        });
      } finally {
        await context.close();
      }
    }
  }
} finally {
  await browser.close();
}

console.table(samples);
