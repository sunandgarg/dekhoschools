export const SITE_CONFIG = {
  name: "DekhoSchools",
  domain: "dekhocampus.com",
  scheme: "https",
  supportEmail: "outreach@dekhocampus.com",
  searchPath: "/delhi/schools",
  ogImagePath: "/favicon.png",
  logoPath: "/favicon.png",
} as const;

export const SITE_URL = `${SITE_CONFIG.scheme}://${SITE_CONFIG.domain}`;
export const SITE_HOST = SITE_CONFIG.domain;

export function absoluteSiteUrl(path = "/") {
  const normalized = path.startsWith("/") ? path : `/${path}`;
  return `${SITE_URL}${normalized}`;
}

export function absoluteCanonical(urlOrPath?: string) {
  if (!urlOrPath) return undefined;
  if (/^https?:\/\//i.test(urlOrPath)) return urlOrPath;
  return absoluteSiteUrl(urlOrPath);
}
