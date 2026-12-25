import type { Metadata } from "next";

import { PlaceholderPage } from "@/components/PlaceholderPage";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { fetchPage, type CmsPage } from "@/lib/cms";
import { pageMeta } from "@/lib/seo";

export async function loadPage(slug: string, fallbackTitle: string): Promise<CmsPage> {
  try {
    return await fetchPage(slug);
  } catch {
    return {
      slug,
      title: fallbackTitle,
      body: "",
      seo_title: fallbackTitle,
      seo_description: "",
    };
  }
}

export async function cmsMetadata(slug: string, fallbackTitle: string): Promise<Metadata> {
  const page = await loadPage(slug, fallbackTitle);
  const title = page.seo_title || page.title;
  return pageMeta({
    title,
    description: page.seo_description || `${page.title}.`,
    path: `/${slug}`,
  });
}

export function CmsArticle({ page }: { page: CmsPage }) {
  if (!page.body.trim()) {
    return <PlaceholderPage title={page.title} />;
  }
  return (
    <article className="mx-auto max-w-3xl px-4 py-6 sm:px-6 lg:py-10">
      <Breadcrumbs items={[{ name: page.title }]} />
      <div className="rounded-3xl border border-border/70 bg-surface p-6 shadow-card sm:p-10">
        <h1 className="text-2xl font-bold tracking-tight text-brand sm:text-3xl">{page.title}</h1>
        <div className="cms-body mt-6 text-base leading-7" dangerouslySetInnerHTML={{ __html: page.body }} />
      </div>
    </article>
  );
}
