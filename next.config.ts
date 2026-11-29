import type { NextConfig } from "next";
import { fileURLToPath } from "node:url";
import { siteBasePath } from "./src/lib/site-url";

const config: NextConfig = {
  output: "export",
  basePath: siteBasePath,
  trailingSlash: true,
  poweredByHeader: false,
  turbopack: { root: fileURLToPath(new URL(".", import.meta.url)) },
};

export default config;
