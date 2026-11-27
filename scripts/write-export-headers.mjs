import { createHash } from "node:crypto";
import { readdir, readFile, writeFile } from "node:fs/promises";
import { join, resolve } from "node:path";

const root = resolve("out");
const entries = await readdir(root, { recursive: true, withFileTypes: true });
const pages = entries.filter((entry) => entry.isFile() && entry.name.endsWith(".html"));
const hashes = new Set();

for (const page of pages) {
  const html = (await readFile(join(page.parentPath, page.name), "utf8")).replace(/\r\n?/g, "\n");
  // Next generates trusted HTML. Hash the inline script body exactly as the browser reads it.
  for (const [, attributes, body] of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)) {
    if (/(?:^|\s)src\s*=/i.test(attributes) || !body) continue;
    hashes.add(`'sha256-${createHash("sha256").update(body).digest("base64")}'`);
  }
}

if (!hashes.size) throw new Error("The static export has no inline bootstrap scripts to authorize.");

const directives = [
  "default-src 'none'",
  "base-uri 'none'",
  "object-src 'none'",
  "form-action 'self'",
  "connect-src 'self'",
  "img-src 'self'",
  "font-src 'self'",
  "media-src 'self'",
  "style-src 'self'",
  "style-src-attr 'none'",
  `script-src 'self' ${[...hashes].sort().join(" ")}`,
  "script-src-attr 'none'",
];

const cspLine = `  Content-Security-Policy: ${[...directives, "frame-ancestors 'none'"].join("; ")}`;
if (cspLine.length > 2000) {
  throw new Error("The CSP line exceeds the static host's 2,000-character header rule limit.");
}

// Some static hosts serve the _headers file without applying it to responses.
const metaPolicy = `<meta http-equiv="Content-Security-Policy" content="${directives.join("; ")}">`;
for (const page of pages) {
  const filename = join(page.parentPath, page.name);
  const html = await readFile(filename, "utf8");
  const head = /<head\b[^>]*>/i;
  if (!head.test(html)) throw new Error(`No document head in ${page.name}.`);
  await writeFile(filename, html.replace(head, (tag) => tag + metaPolicy));
}

await writeFile(join(root, "_headers"), [
  "/*",
  cspLine,
  "  X-Content-Type-Options: nosniff",
  "  X-Frame-Options: DENY",
  "  Referrer-Policy: strict-origin-when-cross-origin",
  "  Permissions-Policy: camera=(), geolocation=(), microphone=(), payment=(), usb=()",
  "/_next/static/*",
  "  Cache-Control: public, max-age=31536000, immutable",
  "",
].join("\n"));

console.log(`Wrote enforcing security headers for ${pages.length} HTML files with ${hashes.size} bootstrap hashes.`);
