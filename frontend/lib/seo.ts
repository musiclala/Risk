import type { Metadata } from "next";

import type { ProductDetail } from "@/lib/catalog";
import { SITE_NAME } from "@/lib/nav";
import type { PublicSettings } from "@/lib/settings";

export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(/\/$/, "");

export const NO_INDEX: Metadata["robots"] = { index: false, follow: false };

export function plainText(value: string, fallback: string, limit = 180): string {
  const clean = value.replace(/\s+/g, " ").trim();
  const source = clean || fallback;
  if (source.length <= limit) return source;
  return `${source.slice(0, limit - 1).trim()}…`;
}

export function pageMeta(options: {
  title: string;
  description: string;
  path: string;
  image?: string | null;
}): Metadata {
  return {
    title: options.title,
    description: options.description,
    alternates: { canonical: options.path },
    openGraph: {
      title: options.title,
      description: options.description,
      url: options.path,
      locale: "ru_RU",
      type: "website",
      siteName: SITE_NAME,
      ...(options.image ? { images: [{ url: options.image }] } : {}),
    },
  };
}

export function organizationJsonLd(settings: Pick<PublicSettings, "phone">): Record<string, unknown> {
  const data: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: SITE_NAME,
    url: SITE_URL,
  };
  if (settings.phone) data.telephone = settings.phone;
  return data;
}

export function productJsonLd(product: ProductDetail): Record<string, unknown> {
  const data: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: plainText(product.description, product.name),
    url: `${SITE_URL}/product/${encodeURIComponent(product.slug)}`,
  };
  if (product.vendor_code) data.sku = product.vendor_code;
  if (product.image_url) data.image = product.image_url;
  if (product.manufacturer) data.brand = { "@type": "Brand", name: product.manufacturer };
  return data;
}

export function breadcrumbJsonLd(items: { name: string; path: string }[]): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: `${SITE_URL}${item.path}`,
    })),
  };
}
