import { createReadStream } from "node:fs";
import { readFile, stat } from "node:fs/promises";
import { createServer } from "node:http";
import { extname, relative, resolve, sep } from "node:path";
import { siteBasePath } from "../src/lib/site-url.ts";

const root = resolve("out");
const port = Number(process.env.PORT ?? 4173);
const types = {
  ".css": "text/css; charset=utf-8",
  ".html": "text/html; charset=utf-8",
  ".ico": "image/x-icon",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".pdf": "application/pdf",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".txt": "text/plain; charset=utf-8",
  ".webp": "image/webp",
  ".woff": "font/woff",
  ".woff2": "font/woff2",
  ".xml": "application/xml; charset=utf-8",
};

async function exportHeaders(pathname) {
  const config = await readFile(resolve(root, "_headers"), "utf8");
  const headers = {};
  let matches = false;
  for (const line of config.split(/\r?\n/)) {
    if (line.startsWith("/")) matches = pathname.startsWith(line.replace(/\*$/, ""));
    const header = /^\s+([^:]+): (.*)$/.exec(line);
    if (matches && header) headers[header[1]] = header[2];
  }
  return headers;
}

createServer(async (request, response) => {
  if (request.method !== "GET" && request.method !== "HEAD") {
    response.writeHead(405, { Allow: "GET, HEAD" }).end();
    return;
  }

  let file;
  let status = 200;
  try {
    const url = new URL(request.url ?? "/", "http://localhost");
    if (siteBasePath && url.pathname === siteBasePath) {
      response.writeHead(308, { Location: siteBasePath + "/" + url.search }).end();
      return;
    }
    if (!url.pathname.startsWith(siteBasePath + "/")) {
      response.writeHead(404).end("Not found");
      return;
    }
    const path = decodeURIComponent(url.pathname.slice(siteBasePath.length));
    file = resolve(root, `.${path}`);
    if (file === resolve(root, "_headers") || (file !== root && !file.startsWith(root + sep))) {
      response.writeHead(404).end("Not found");
      return;
    }
    if ((await stat(file)).isDirectory()) file = resolve(file, "index.html");
    if (!(await stat(file)).isFile()) throw new Error("Missing page");
  } catch {
    if (extname(file ?? "")) {
      response.writeHead(404).end("Not found");
      return;
    }
    status = 404;
    file = resolve(root, "404.html");
  }

  try {
    const pathname = `/${relative(root, file).split(sep).join("/")}`;
    response.writeHead(status, {
      ...await exportHeaders(pathname),
      "Content-Type": types[extname(file)] ?? "application/octet-stream",
    });
  } catch {
    response.writeHead(503).end("Run npm run build to generate the static export and security headers.");
    return;
  }
  if (request.method === "HEAD") {
    response.end();
    return;
  }

  createReadStream(file).on("error", () => response.destroy()).pipe(response);
}).listen(port, "127.0.0.1", () => console.log(`Local: http://127.0.0.1:${port}${siteBasePath}/`));
