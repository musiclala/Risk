import type { MetadataRoute } from "next";

import { API_SERVER_URL } from "@/lib/api";
import { GROUPS, groupHref } from "@/lib/catalogGroups";
import { SITE_URL } from "@/lib/seo";

const STATIC_PATHS = ["/", "/catalog", "/about", "/delivery", "/contacts", "/privacy", "/consent", "/requisites", "/feedback", "/callback"];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();
  const entries: MetadataRoute.Sitemap = STATIC_PATHS.map((path) => ({
    url: path === "/" ? SITE_URL : `${SITE_URL}${path}`,
    lastModified: now,
    changeFrequency: path === "/" || path === "/catalog" ? "daily" : "monthly",
    priority: path === "/" ? 1 : 0.6,
  }));
  for (const group of GROUPS) {
    if (group.id === "other") continue;
    entries.push({ url: `${SITE_URL}${groupHref(group.id)}`, changeFrequency: "weekly", priority: 0.8 });
  }

  try {
    const response = await fetch(`${API_SERVER_URL}/api/v1/seo/urls`, {
      cache: "no-store",
      signal: AbortSignal.timeout(20000),
    });
    if (!response.ok) return entries;
    const data = (await response.json()) as { categories?: string[]; products?: string[] };
    for (const slug of data.categories ?? []) {
      entries.push({
        url: `${SITE_URL}/catalog/${encodeURIComponent(slug)}`,
        changeFrequency: "weekly",
        priority: 0.7,
      });
    }
    for (const slug of data.products ?? []) {
      entries.push({
        url: `${SITE_URL}/product/${encodeURIComponent(slug)}`,
        changeFrequency: "weekly",
        priority: 0.5,
      });
    }
  } catch {
    return entries;
  }
  return entries;
}
