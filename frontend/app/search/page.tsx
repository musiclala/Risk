import type { Metadata } from "next";
import Link from "next/link";

import { CatalogView } from "@/components/catalog/CatalogView";
import { SearchField } from "@/components/catalog/SearchField";
import { Icon } from "@/components/ui/Icon";
import { fetchSearch } from "@/lib/catalog";
import { groupHref } from "@/lib/catalogGroups";
import { loadCatalogGroups } from "@/lib/catalogNav";
import { NO_INDEX, pageMeta } from "@/lib/seo";

export const dynamic = "force-dynamic";

type Search = Promise<{ q?: string; manufacturer?: string; sort?: string; page?: string; category?: string }>;

export async function generateMetadata({ searchParams }: { searchParams: Search }): Promise<Metadata> {
  const query = await searchParams;
  const title = query.q ? `Поиск: ${query.q}` : "Поиск";
  return {
    ...pageMeta({
      title,
      description: "Поиск по каталогу: название, артикул, штрихкод и бренд.",
      path: "/search",
    }),
    robots: NO_INDEX,
  };
}

async function SearchStart() {
  const groups = await loadCatalogGroups();
  return (
    <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6 lg:py-14">
      <h1 className="text-2xl font-bold tracking-tight text-brand sm:text-3xl">Поиск по каталогу</h1>
      <p className="mt-2 text-sm text-muted">Название, артикул, штрихкод или бренд — например, «скрепки 28 мм» или «229075».</p>
      <SearchField
        id="page-search"
        autoFocus
        placeholder="Что ищете?"
        className="mt-6"
        inputClassName="h-14 w-full min-h-14 rounded-2xl border border-border bg-surface text-base text-foreground shadow-card outline-none transition focus:border-brand-400 focus:ring-4 focus:ring-brand-100"
      />
      {groups.length > 0 ? (
        <>
          <p className="mt-10 text-xs font-semibold uppercase tracking-wider text-muted">Или выберите группу</p>
          <ul className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3">
            {groups.map((group) => (
              <li key={group.id}>
                <Link
                  href={groupHref(group.id)}
                  className="flex min-h-14 items-center gap-3 rounded-2xl border border-border/70 bg-surface px-3 text-sm font-medium shadow-card transition hover:border-brand-200 hover:text-brand"
                >
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand">
                    <Icon name={group.icon} className="h-[18px] w-[18px]" />
                  </span>
                  <span className="leading-snug">{group.short}</span>
                </Link>
              </li>
            ))}
          </ul>
        </>
      ) : null}
    </div>
  );
}

export default async function SearchPage({ searchParams }: { searchParams: Search }) {
  const query = await searchParams;
  if (!query.q?.trim()) return <SearchStart />;
  const list = await fetchSearch({
    q: query.q,
    category: query.category,
    manufacturer: query.manufacturer,
    sort: query.sort || "relevance",
    page: query.page ? Number(query.page) : 1,
  });
  return (
    <CatalogView
      title={`Поиск: «${query.q}»`}
      crumbs={[{ name: "Поиск" }]}
      pathname="/search"
      list={list}
      query={{ ...query, sort: query.sort || "relevance" }}
    />
  );
}
