import type { MetadataRoute } from "next";
import { absoluteSiteUrl } from "@/lib/site-url";
import { selectedProjects } from "@/content/projects";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const paths = [
    "/", "/about/", "/archive/", "/contact/", "/playground/",
    ...selectedProjects.map(({ slug }) => `/work/${slug}/` as const),
  ] as const;
  return paths.map((path) => ({ url: absoluteSiteUrl(path) }));
}
