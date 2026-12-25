import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { CatalogView, SectionChips } from "@/components/catalog/CatalogView";
import { Icon } from "@/components/ui/Icon";
import { fetchProducts, parseSections, type CategoryRef } from "@/lib/catalog";
import { categoryHref, GROUPS, groupScope, sectionTree, type CatalogGroup } from "@/lib/catalogGroups";
import { loadCatalogGroups } from "@/lib/catalogNav";
import { pageMeta } from "@/lib/seo";

export const dynamic = "force-dynamic";

type Params = Promise<{ group: string }>;
type Search = Promise<{ q?: string; manufacturer?: string; sort?: string; page?: string; sections?: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { group } = await params;
  const meta = GROUPS.find((item) => item.id === group);
  if (!meta) return { title: "Каталог" };
  return pageMeta({
    title: meta.name,
    description: `${meta.name}: все разделы и товары.`,
    path: `/catalog/g/${meta.id}`,
  });
}

const VISIBLE_TILES = 10;
const tilesGrid = "grid grid-cols-2 gap-2 sm:grid-cols-3 sm:gap-3 lg:grid-cols-4 xl:grid-cols-5";

function SectionTiles({ items }: { items: CategoryRef[] }) {
  return (
    <ul className={tilesGrid}>
      {items.map((category) => (
        <li key={category.slug}>
          <Link
            href={categoryHref(category.slug)}
            className="group flex h-full min-h-16 items-center justify-between gap-2 rounded-2xl border border-border/70 bg-surface px-4 py-3 text-sm font-medium leading-snug text-foreground/85 shadow-card transition hover:-translate-y-0.5 hover:border-brand-200 hover:text-brand hover:shadow-lift"
          >
            <span>{category.name}</span>
            <Icon name="chevronRight" className="h-4 w-4 shrink-0 text-foreground/20 transition group-hover:translate-x-0.5 group-hover:text-brand" />
          </Link>
        </li>
      ))}
    </ul>
  );
}

function SectionGrid({ group }: { group: CatalogGroup }) {
  const head = group.categories.slice(0, VISIBLE_TILES);
  const rest = group.categories.slice(VISIBLE_TILES);
  return (
    <section className="mb-8" aria-labelledby="sections-title">
      <h2 id="sections-title" className="mb-4 text-xl font-bold tracking-tight text-brand">
        Разделы <span className="text-base font-medium text-muted">{group.categories.length}</span>
      </h2>
      <div className="sm:hidden">
        <SectionChips items={group.categories} label="Разделы группы" />
      </div>
      <div className="hidden sm:block">
        <SectionTiles items={head} />
        {rest.length > 0 ? (
          <details className="group mt-3 [&_summary::-webkit-details-marker]:hidden">
            <summary className="inline-flex min-h-11 cursor-pointer list-none items-center gap-1.5 rounded-xl px-3 text-sm font-semibold text-brand transition hover:bg-brand-50">
              <span className="group-open:hidden">Показать все {group.categories.length}</span>
              <span className="hidden group-open:inline">Свернуть</span>
              <Icon name="chevronDown" className="h-4 w-4 transition group-open:rotate-180" />
            </summary>
            <div className="mt-3">
              <SectionTiles items={rest} />
            </div>
          </details>
        ) : null}
      </div>
    </section>
  );
}

export default async function GroupPage({ params, searchParams }: { params: Params; searchParams: Search }) {
  const [{ group: id }, query] = await Promise.all([params, searchParams]);
  const groups = await loadCatalogGroups();
  const group = groups.find((item) => item.id === id);
  if (!group) notFound();

  const known = new Set(group.categories.map((category) => category.slug));
  const selected = parseSections(query.sections).filter((slug) => known.has(slug));
  const filtered = Boolean(query.q || query.manufacturer || selected.length || (query.page && query.page !== "1"));

  const list = await fetchProducts({
    ...groupScope(group, selected),
    q: query.q,
    manufacturer: query.manufacturer,
    sort: query.sort,
    page: query.page ? Number(query.page) : 1,
  });

  return (
    <CatalogView
      title={group.name}
      icon={group.icon}
      crumbs={[{ name: "Каталог", href: "/catalog" }, { name: group.name }]}
      pathname={`/catalog/g/${group.id}`}
      list={list}
      query={{ ...query, sections: selected.length ? selected.join(",") : undefined }}
      tree={sectionTree(group, list.facets.categories, selected)}
      before={filtered ? null : <SectionGrid group={group} />}
      listingTitle={selected.length ? "Товары выбранных разделов" : "Все товары группы"}
    />
  );
}
