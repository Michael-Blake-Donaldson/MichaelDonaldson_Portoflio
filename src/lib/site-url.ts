const siteUrl = new URL(process.env.MBD_SITE_URL ?? "https://michael-donaldson-portfolio.yvr5jjv8mk.chatgpt.site");

export const siteOrigin = siteUrl.origin;
export const siteBasePath = siteUrl.pathname.replace(/\/$/, "");

export function sitePath(path: `/${string}`) {
  return `${siteBasePath}${path}`;
}

export function absoluteSiteUrl(path: `/${string}`) {
  return new URL(sitePath(path), siteOrigin).href;
}
