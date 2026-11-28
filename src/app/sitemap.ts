import type { MetadataRoute } from "next";
import { siteOrigin } from "@/content/profile";
import { selectedProjects } from "@/content/projects";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    "/", "/about/", "/archive/", "/contact/", "/playground/",
    ...selectedProjects.map(({ slug }) => `/work/${slug}/`),
  ].map((path) => ({ url: new URL(path, siteOrigin).href }));
}
