import { createHash } from "node:crypto";
import { readdir, readFile, writeFile } from "node:fs/promises";
import { join, resolve } from "node:path";

const root = resolve("out");
const entries = await readdir(root, { recursive: true, withFileTypes: true });
const files = entries.filter((entry) => entry.isFile() && entry.name.endsWith(".html"));
const pages = [];
const hashes = new Set();

for (const file of files) {
  const filename = join(file.parentPath, file.name);
  const html = (await readFile(filename, "utf8")).replace(/\r\n?/g, "\n");
  const pageHashes = new Set();
  // Next generates trusted HTML. Hash the inline script body exactly as the browser reads it.
  for (const [, attributes, body] of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)) {
    if (/(?:^|\s)src\s*=/i.test(attributes) || !body) continue;
    const hash = `'sha256-${createHash("sha256").update(body).digest("base64")}'`;
    pageHashes.add(hash);
    hashes.add(hash);
  }
  pages.push({ filename, html, pageHashes });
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
  "script-src-attr 'none'",
];

function scriptSource(allowedHashes) {
  return ["script-src 'self'", ...[...allowedHashes].sort()].join(" ");
}

const cspLine = `  Content-Security-Policy: ${[...directives, scriptSource(hashes), "frame-ancestors 'none'"].join("; ")}`;
if (cspLine.length > 2000) {
  throw new Error("The CSP line exceeds the static host's 2,000-character header rule limit.");
}

// Some static hosts serve the _headers file without applying it to responses.
for (const { filename, html, pageHashes } of pages) {
  const metaPolicy = `<meta http-equiv="Content-Security-Policy" content="${[...directives, scriptSource(pageHashes)].join("; ")}">`;
  const existing = /<meta http-equiv="Content-Security-Policy" content="[^"]*">/i;
  const head = /<head\b[^>]*>/i;
  if (!head.test(html)) throw new Error(`No document head in ${filename}.`);
  const updated = html.replace(existing, "").replace(head, (tag) => tag + metaPolicy);
  await writeFile(filename, updated);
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
