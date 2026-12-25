import Link from "next/link";
import type { ReactNode } from "react";

import { CatalogFilters, SortSelect } from "@/components/catalog/CatalogFilters";
import { Pagination } from "@/components/catalog/Pagination";
import { ProductGrid } from "@/components/catalog/ProductGrid";
import { Breadcrumbs, type Crumb } from "@/components/ui/Breadcrumbs";
import { Icon, type IconName } from "@/components/ui/Icon";
import type { CategoryRef, ProductList, SectionTree } from "@/lib/catalog";
import { goods } from "@/lib/plural";

type Query = {
  q?: string;
  manufacturer?: string;
  sort?: string;
  page?: string;
  category?: string;
  sections?: string;
};

export function SectionChips({
  items,
  current,
  label,
}: {
  items: CategoryRef[];
  current?: string;
  label: string;
}) {
  if (items.length === 0) return null;
  return (
    <nav aria-label={label} className="-mx-4 mb-6 sm:-mx-6">
      <ul className="no-scrollbar flex gap-2 overflow-x-auto px-4 pb-1 sm:px-6">
        {items.map((item) => {
          const active = item.slug === current;
          return (
            <li key={item.slug} className="shrink-0">
              <Link
                href={`/catalog/${item.slug}`}
                aria-current={active ? "page" : undefined}
                className={`inline-flex min-h-10 items-center rounded-full border px-4 text-sm font-medium transition ${
                  active
                    ? "border-brand bg-brand text-white shadow-card"
                    : "border-border bg-surface text-foreground/80 hover:border-brand-200 hover:text-brand"
                }`}
              >
                {item.name}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

export function CatalogView({
  title,
  icon,
  pathname,
  list,
  query,
  crumbs,
  before,
  chips,
  listingTitle,
  activeCategory,
  tree,
}: {
  activeCategory?: string;
  tree?: SectionTree;
  title: string;
  icon?: IconName;
  pathname: string;
  list: ProductList;
  query: Query;
  crumbs?: Crumb[];
  before?: ReactNode;
  chips?: ReactNode;
  listingTitle?: string;
}) {
  const current = {
    q: query.q,
    manufacturer: query.manufacturer,
    sort: query.sort,
    category: query.category ?? activeCategory,
    sections: query.sections,
  };
  const pickedSections = query.sections ? (tree?.selected ?? []) : [];
  const categoryLabel =
    list.facets.categories.find((item) => item.slug === query.category)?.value ?? query.category;
  const active = [
    query.q && pathname !== "/search" ? { label: `«${query.q}»`, clear: "q" } : null,
    query.category ? { label: categoryLabel ?? query.category, clear: "category" } : null,
    ...pickedSections.map((slug) => ({
      label: tree?.items.find((item) => item.slug === slug)?.name ?? slug,
      clear: `section:${slug}`,
    })),
    query.manufacturer ? { label: query.manufacturer, clear: "manufacturer" } : null,
  ].filter(Boolean) as { label: string; clear: string }[];

  function chipHref(clear: string) {
    const params = new URLSearchParams();
    if (query.q && clear !== "q") params.set("q", query.q);
    if (query.manufacturer && clear !== "manufacturer") params.set("manufacturer", query.manufacturer);
    if (query.category && clear !== "category") params.set("category", query.category);
    const sections = pickedSections.filter((slug) => clear !== `section:${slug}`);
    if (sections.length) params.set("sections", sections.join(","));
    if (query.sort) params.set("sort", query.sort);
    const qs = params.toString();
    return qs ? `${pathname}?${qs}` : pathname;
  }

  function resetHref() {
    const params = new URLSearchParams();
    if (pathname === "/search" && query.q) params.set("q", query.q);
    const qs = params.toString();
    return qs ? `${pathname}?${qs}` : pathname;
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-5 sm:px-6 lg:py-8">
      {crumbs?.length ? <Breadcrumbs items={crumbs} /> : null}

      <div className="mb-5 flex flex-wrap items-center gap-4">
        {icon ? (
          <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-brand text-white shadow-card">
            <Icon name={icon} className="h-7 w-7" />
          </span>
        ) : null}
        <div className="min-w-0">
          <h1 className="text-2xl font-bold tracking-tight text-brand sm:text-3xl">{title}</h1>
          <p className="mt-1 text-sm text-muted">
            {goods(list.count)}
          </p>
        </div>
      </div>

      {before}
      {chips}

      {listingTitle ? (
        <h2 id="products" className="mb-4 text-xl font-bold tracking-tight text-brand">
          {listingTitle}
        </h2>
      ) : null}

      <div className="lg:grid lg:grid-cols-[272px_1fr] lg:gap-6 xl:gap-8">
        <CatalogFilters facets={list.facets} current={current} total={list.count} tree={tree} />
        <div className="min-w-0">
          <div className="mb-4 hidden items-center justify-between gap-4 lg:flex">
            <p className="text-sm text-muted">
              Показано {list.items.length} из {list.count}
              {list.pages > 1 ? ` · страница ${list.page} из ${list.pages}` : ""}
            </p>
            <SortSelect current={current} className="w-60" />
          </div>
          {active.length > 0 ? (
            <ul className="mb-4 flex flex-wrap items-center gap-2">
              {active.map((chip) => (
                <li key={chip.clear}>
                  <Link
                    href={chipHref(chip.clear)}
                    className="inline-flex min-h-9 items-center gap-1.5 rounded-full bg-brand-50 pl-3 pr-2 text-xs font-semibold text-brand ring-1 ring-inset ring-brand-100 transition hover:bg-brand-100"
                    aria-label={`Убрать фильтр ${chip.label}`}
                  >
                    {chip.label}
                    <Icon name="close" className="h-3.5 w-3.5" strokeWidth={2.4} />
                  </Link>
                </li>
              ))}
              {active.length > 1 ? (
                <li>
                  <Link href={resetHref()} className="inline-flex min-h-9 items-center px-2 text-xs font-medium text-muted underline-offset-4 hover:text-brand hover:underline">
                    Сбросить всё
                  </Link>
                </li>
              ) : null}
            </ul>
          ) : null}
          <ProductGrid products={list.items} />
          <Pagination
            pathname={pathname}
            current={{ q: query.q, manufacturer: query.manufacturer, sort: query.sort, category: query.category, sections: query.sections }}
            page={list.page}
            pages={list.pages}
          />
        </div>
      </div>
    </div>
  );
}
