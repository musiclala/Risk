import type { ApiError } from "@/lib/api";
import { API_BROWSER_URL, apiGet } from "@/lib/api";

export type CategoryRef = { slug: string; name: string };
export type CategoryNode = CategoryRef & { children: CategoryNode[] };
export type CategoryDetail = {
  slug: string;
  name: string;
  breadcrumbs: CategoryRef[];
  children: CategoryRef[];
};
export type FacetValue = { value: string; slug: string | null; count: number };
export type Facets = { manufacturers: FacetValue[]; categories: FacetValue[] };
export type ProductCard = {
  slug: string;
  name: string;
  vendor_code: string;
  manufacturer: string;
  image_url: string | null;
  price_on_request: boolean;
};
export type ProductDetail = ProductCard & {
  description: string;
  unit_code: string;
  barcode: string;
  categories: CategoryRef[];
  properties: { name: string; value: string }[];
};
export type SectionTree = {
  title: string;
  href: string;
  items: { slug: string; name: string; count: number }[];
  selected: string[];
};

export function parseSections(raw: string | undefined): string[] {
  return (raw ?? "")
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
}

export type ProductList = {
  items: ProductCard[];
  count: number;
  page: number;
  page_size: number;
  pages: number;
  facets: Facets;
};

export type ProductQuery = {
  category?: string;
  sections?: string[];
  q?: string;
  manufacturer?: string;
  sort?: string;
  page?: number;
  page_size?: number;
};

function toQuery(params: ProductQuery): string {
  const search = new URLSearchParams();
  if (params.category) search.set("category", params.category);
  if (params.sections?.length) search.set("sections", params.sections.join(","));
  if (params.q) search.set("q", params.q);
  if (params.manufacturer) search.set("manufacturer", params.manufacturer);
  if (params.sort) search.set("sort", params.sort);
  if (params.page) search.set("page", String(params.page));
  if (params.page_size) search.set("page_size", String(params.page_size));
  const encoded = search.toString();
  return encoded ? `?${encoded}` : "";
}

export function decodeSlug(slug: string): string {
  let current = slug;
  for (let i = 0; i < 2; i += 1) {
    try {
      const next = decodeURIComponent(current);
      if (next === current) break;
      current = next;
    } catch {
      break;
    }
  }
  return current;
}

/** Картинки с серверного запроса приходят как http://api:8000/media/... — браузеру нужен публичный API. */
export function browserMediaUrl(url: string | null): string | null {
  if (!url) return null;
  try {
    const parsed = new URL(url);
    if (parsed.pathname.startsWith("/media/")) {
      return `${API_BROWSER_URL}${parsed.pathname}`;
    }
  } catch {
    if (url.startsWith("/media/")) return `${API_BROWSER_URL}${url}`;
  }
  return url;
}

function withPublicImage<T extends { image_url: string | null }>(product: T): T {
  return { ...product, image_url: browserMediaUrl(product.image_url) };
}

function serverInit(): RequestInit & { server: boolean } {
  return { server: true, cache: "no-store", signal: AbortSignal.timeout(8000) };
}

export async function fetchCategories(): Promise<CategoryNode[]> {
  return apiGet<CategoryNode[]>("/api/v1/categories", serverInit());
}

export async function fetchCategory(slug: string): Promise<CategoryDetail> {
  return apiGet<CategoryDetail>(`/api/v1/categories/${encodeURIComponent(decodeSlug(slug))}`, serverInit());
}

export async function fetchProducts(params: ProductQuery = {}): Promise<ProductList> {
  const list = await apiGet<ProductList>(`/api/v1/products${toQuery(params)}`, serverInit());
  return { ...list, items: list.items.map(withPublicImage) };
}

export async function fetchProduct(slug: string): Promise<ProductDetail> {
  const product = await apiGet<ProductDetail>(`/api/v1/products/${encodeURIComponent(decodeSlug(slug))}`, serverInit());
  return withPublicImage(product);
}

export async function fetchSearch(params: ProductQuery = {}): Promise<ProductList> {
  const list = await apiGet<ProductList>(`/api/v1/search${toQuery({ ...params, category: undefined })}`, serverInit());
  return { ...list, items: list.items.map(withPublicImage) };
}

export function isNotFound(error: unknown): error is ApiError {
  return typeof error === "object" && error !== null && "status" in error && (error as ApiError).status === 404;
}

export function catalogPath(category?: string): string {
  return category ? `/catalog/${encodeURIComponent(category)}` : "/catalog";
}
