import type { Metadata } from "next";
import { absoluteSiteUrl } from "./site-url";

const shareImage = {
  url: absoluteSiteUrl("/social/mbd-works.png"),
  width: 1200,
  height: 630,
  alt: "MBD / WORKS poster with Good software. Loud ideas. and Michael Blake Donaldson.",
};

export function pageMetadata(title: string, description: string, path: `/${string}`): Metadata {
  const url = absoluteSiteUrl(path);
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: { type: "website", siteName: "MBD / WORKS", title, description, url, images: [shareImage] },
    twitter: { card: "summary_large_image", title, description, images: [shareImage] },
  };
}
