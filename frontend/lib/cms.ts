import type { ApiError } from "@/lib/api";
import { apiGet } from "@/lib/api";

export type CmsPage = {
  slug: string;
  title: string;
  body: string;
  seo_title: string;
  seo_description: string;
};

export async function fetchPage(slug: string): Promise<CmsPage> {
  return apiGet<CmsPage>(`/api/v1/pages/${encodeURIComponent(slug)}`, {
    server: true,
    cache: "no-store",
    signal: AbortSignal.timeout(8000),
  });
}

export function isNotFound(error: unknown): error is ApiError {
  return typeof error === "object" && error !== null && "status" in error && (error as ApiError).status === 404;
}
