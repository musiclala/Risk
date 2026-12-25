"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";

import { Icon } from "@/components/ui/Icon";
import type { Facets, SectionTree } from "@/lib/catalog";
import { goods } from "@/lib/plural";

type Current = {
  q?: string;
  manufacturer?: string;
  sort?: string;
  category?: string;
  sections?: string;
};

type Props = {
  facets: Facets;
  current: Current;
  total?: number;
  tree?: SectionTree;
};

function buildHref(pathname: string, current: Current, patch: Partial<Current> & { clear?: string }) {
  const next = { ...current, ...patch };
  if (patch.clear) {
    delete (next as Record<string, string | undefined>)[patch.clear];
  }
  const params = new URLSearchParams();
  if (next.q) params.set("q", next.q);
  if (next.manufacturer) params.set("manufacturer", next.manufacturer);
  if (next.category && pathname === "/search") params.set("category", next.category);
  if (next.sections) params.set("sections", next.sections);
  if (next.sort && next.sort !== "name" && next.sort !== "relevance") params.set("sort", next.sort);
  if (next.sort === "relevance" && pathname !== "/search") params.set("sort", next.sort);
  if (next.sort === "name" && pathname === "/search") params.set("sort", "name");
  const qs = params.toString();
  return qs ? `${pathname}?${qs}` : pathname;
}

function FacetRow({
  href,
  label,
  count,
  active,
  onNavigate,
}: {
  href: string;
  label: string;
  count?: number;
  active: boolean;
  onNavigate?: () => void;
}) {
  const empty = count === 0 && !active;
  return (
    <Link
      href={href}
      aria-current={active ? "true" : undefined}
      className={`group flex min-h-10 items-center gap-2.5 rounded-lg px-2 text-sm transition ${
        active
          ? "bg-brand-50 font-semibold text-brand"
          : empty
            ? "text-foreground/40 hover:bg-background"
            : "text-foreground/80 hover:bg-background hover:text-brand"
      }`}
      onClick={onNavigate}
    >
      <span
        className={`flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-md border transition ${
          active ? "border-brand bg-brand text-white" : "border-border bg-surface group-hover:border-brand-300"
        }`}
      >
        {active ? <Icon name="check" className="h-3 w-3" strokeWidth={3} /> : null}
      </span>
      <span className="line-clamp-2 min-w-0 flex-1 py-1.5 leading-snug">{label}</span>
      {typeof count === "number" ? (
        <span className="shrink-0 rounded-md bg-background px-1.5 text-xs tabular-nums text-muted">{count}</span>
      ) : null}
    </Link>
  );
}

const TREE_HEAD = 8;

function SectionTreeFilter({
  tree,
  current,
  onNavigate,
}: {
  tree: SectionTree;
  current: Current;
  onNavigate?: () => void;
}) {
  const [query, setQuery] = useState("");
  const [expanded, setExpanded] = useState(false);
  const selected = new Set(tree.selected);
  const base = { ...current, category: undefined, sections: undefined };

  function hrefWith(slugs: string[]) {
    return buildHref(tree.href, base, slugs.length ? { sections: slugs.join(",") } : {});
  }

  const needle = query.trim().toLowerCase();
  const matched = tree.items.filter((item) => item.name.toLowerCase().includes(needle));
  const visible =
    needle || expanded ? matched : matched.filter((item, index) => index < TREE_HEAD || selected.has(item.slug));
  const hidden = matched.length - visible.length;

  return (
    <Section title="Разделы">
      <Link
        href={hrefWith([])}
        onClick={onNavigate}
        aria-current={selected.size === 0 ? "true" : undefined}
        className={`flex min-h-10 items-center gap-2 rounded-lg px-2 text-sm font-semibold transition ${
          selected.size === 0 ? "bg-brand-50 text-brand" : "text-foreground hover:bg-background hover:text-brand"
        }`}
      >
        <Icon name="folder" className="h-[18px] w-[18px] shrink-0 text-brand" />
        <span className="min-w-0 flex-1 truncate">{tree.title}</span>
        <span className="shrink-0 text-xs font-medium text-muted">
          {selected.size === 0 ? "все разделы" : `выбрано ${selected.size}`}
        </span>
      </Link>
      {tree.items.length > 12 ? (
        <input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Найти раздел"
          aria-label="Найти раздел в фильтре"
          className="my-2 min-h-10 w-full rounded-xl border border-border bg-surface px-3 text-sm outline-none transition focus:border-brand-400 focus:ring-4 focus:ring-brand-100"
        />
      ) : null}
      <ul className="thin-scrollbar ml-[17px] mt-0.5 max-h-80 space-y-0.5 overflow-y-auto border-l border-border pl-1 pr-1">
        {visible.map((item) => {
          const active = selected.has(item.slug);
          const next = active ? tree.selected.filter((slug) => slug !== item.slug) : [...tree.selected, item.slug];
          return (
            <li key={item.slug}>
              <FacetRow
                href={hrefWith(next)}
                label={item.name}
                count={item.count}
                active={active}
                onNavigate={onNavigate}
              />
            </li>
          );
        })}
        {needle && matched.length === 0 ? <li className="px-2 py-2 text-sm text-muted">Ничего не найдено</li> : null}
      </ul>
      {!needle && hidden > 0 ? (
        <button
          type="button"
          className="mt-1 inline-flex min-h-10 items-center gap-1 rounded-lg px-2 text-sm font-medium text-brand transition hover:bg-brand-50"
          onClick={() => setExpanded(true)}
        >
          Ещё {hidden}
          <Icon name="chevronDown" className="h-4 w-4" />
        </button>
      ) : null}
    </Section>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <details open className="group border-b border-border/70 pb-3 last:border-b-0 [&_summary::-webkit-details-marker]:hidden">
      <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between text-sm font-semibold text-brand">
        {title}
        <Icon name="chevronDown" className="h-4 w-4 text-foreground/40 transition group-open:rotate-180" />
      </summary>
      {children}
    </details>
  );
}

function FilterBody({
  facets,
  current,
  pathname,
  tree,
  onNavigate,
}: Props & { pathname: string; onNavigate?: () => void }) {
  const [brandQuery, setBrandQuery] = useState("");
  const [expanded, setExpanded] = useState(false);
  const brands = useMemo(() => {
    const query = brandQuery.trim().toLowerCase();
    const matched = facets.manufacturers.filter((item) => item.value.toLowerCase().includes(query));
    if (query || expanded) return matched;
    const head = matched.slice(0, 8);
    const selected = matched.find((item) => item.value === current.manufacturer);
    if (selected && !head.some((item) => item.value === selected.value)) return [selected, ...head];
    return head;
  }, [brandQuery, current.manufacturer, expanded, facets.manufacturers]);
  const hiddenBrands = Math.max(facets.manufacturers.length - brands.length, 0);
  const sortValue = current.sort || (pathname === "/search" ? "relevance" : "name");

  return (
    <div className="space-y-3">
      <form action={pathname} className="border-b border-border/70 pb-4">
        <label className="mb-2 block text-sm font-semibold text-brand" htmlFor="catalog-q">
          {pathname === "/search" ? "Уточнить запрос" : "В этом разделе"}
        </label>
        <div className="relative">
          <Icon name="search" className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-foreground/40" />
          <input
            id="catalog-q"
            name="q"
            defaultValue={current.q ?? ""}
            placeholder="Название, артикул, бренд"
            className="min-h-11 w-full rounded-xl border border-border bg-surface pl-9 pr-3 text-sm outline-none transition focus:border-brand-400 focus:ring-4 focus:ring-brand-100"
          />
        </div>
        {current.manufacturer ? <input type="hidden" name="manufacturer" value={current.manufacturer} /> : null}
        {current.category && pathname === "/search" ? (
          <input type="hidden" name="category" value={current.category} />
        ) : null}
        {current.sections ? <input type="hidden" name="sections" value={current.sections} /> : null}
        {sortValue !== "name" && !(pathname === "/search" && sortValue === "relevance") ? (
          <input type="hidden" name="sort" value={sortValue} />
        ) : null}
      </form>

      {tree ? (
        <SectionTreeFilter tree={tree} current={current} onNavigate={onNavigate} />
      ) : facets.categories.length > 0 ? (
        <Section title="Разделы">
          <ul className="thin-scrollbar max-h-80 space-y-0.5 overflow-y-auto pr-1">
            {facets.categories.slice(0, 12).map((item) => {
              const href =
                pathname === "/search" && item.slug
                  ? buildHref(pathname, current, { category: item.slug })
                  : item.slug
                    ? `/catalog/${item.slug}`
                    : pathname;
              return (
                <li key={item.slug ?? item.value}>
                  <FacetRow
                    href={href}
                    label={item.value}
                    count={item.count}
                    active={current.category === item.slug}
                    onNavigate={onNavigate}
                  />
                </li>
              );
            })}
          </ul>
        </Section>
      ) : null}

      {facets.manufacturers.length > 0 ? (
        <Section title="Производитель">
          {facets.manufacturers.length > 8 ? (
            <input
              value={brandQuery}
              onChange={(event) => setBrandQuery(event.target.value)}
              placeholder="Найти бренд"
              className="mb-2 min-h-10 w-full rounded-xl border border-border bg-surface px-3 text-sm outline-none transition focus:border-brand-400 focus:ring-4 focus:ring-brand-100"
              aria-label="Найти бренд"
            />
          ) : null}
          <ul className="space-y-0.5">
            {brands.map((item) => {
              const active = current.manufacturer === item.value;
              return (
                <li key={item.value}>
                  <FacetRow
                    href={buildHref(
                      pathname,
                      current,
                      active ? { clear: "manufacturer", manufacturer: undefined } : { manufacturer: item.value },
                    )}
                    label={item.value}
                    count={item.count}
                    active={active}
                    onNavigate={onNavigate}
                  />
                </li>
              );
            })}
          </ul>
          {!brandQuery && hiddenBrands > 0 ? (
            <button
              type="button"
              className="mt-1 inline-flex min-h-10 items-center gap-1 rounded-lg px-2 text-sm font-medium text-brand transition hover:bg-brand-50"
              onClick={() => setExpanded(true)}
            >
              Ещё {hiddenBrands}
              <Icon name="chevronDown" className="h-4 w-4" />
            </button>
          ) : null}
        </Section>
      ) : null}

      {current.q || current.manufacturer || current.sections || (pathname === "/search" && current.category) ? (
        <Link
          href={pathname}
          className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl border border-border text-sm font-medium text-brand transition hover:bg-brand-50"
          onClick={onNavigate}
        >
          <Icon name="refresh" className="h-4 w-4" />
          Сбросить фильтры
        </Link>
      ) : null}
    </div>
  );
}

export function SortSelect({ current, className = "" }: { current: Current; className?: string }) {
  const pathname = usePathname();
  const router = useRouter();
  const value = current.sort || (pathname === "/search" ? "relevance" : "name");
  return (
    <label className={`relative inline-flex items-center ${className}`}>
      <Icon name="sort" className="pointer-events-none absolute left-3 h-4 w-4 text-foreground/50" />
      <select
        className="min-h-11 w-full cursor-pointer appearance-none rounded-xl border border-border bg-surface pl-9 pr-9 text-sm font-medium text-foreground outline-none transition hover:border-brand-200 focus:border-brand-400 focus:ring-4 focus:ring-brand-100"
        value={value}
        aria-label="Сортировка"
        onChange={(event) => {
          router.push(buildHref(pathname, current, { sort: event.target.value }));
        }}
      >
        {current.q || pathname === "/search" ? <option value="relevance">По релевантности</option> : null}
        <option value="name">По названию А–Я</option>
        <option value="-name">По названию Я–А</option>
        <option value="new">Сначала новые</option>
      </select>
      <Icon name="chevronDown" className="pointer-events-none absolute right-3 h-4 w-4 text-foreground/50" />
    </label>
  );
}

const STICKY_TOP = 96;
const STICKY_GAP = 16;

/** Высокая панель едет вместе со страницей и закрепляется, когда показался её низ. */
function StickyPanel({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const [top, setTop] = useState(STICKY_TOP);

  useEffect(() => {
    const panel = ref.current;
    if (!panel) return;
    const update = () => setTop(Math.min(STICKY_TOP, window.innerHeight - panel.offsetHeight - STICKY_GAP));
    update();
    const observer = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(update);
    observer?.observe(panel);
    window.addEventListener("resize", update);
    return () => {
      observer?.disconnect();
      window.removeEventListener("resize", update);
    };
  }, []);

  return (
    <div
      ref={ref}
      style={{ top }}
      className="sticky rounded-2xl border border-border/70 bg-surface p-4 shadow-card"
    >
      {children}
    </div>
  );
}

export function CatalogFilters({ facets, current, total, tree }: Props) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const activeCount =
    [current.q, current.manufacturer, pathname === "/search" ? current.category : undefined].filter(Boolean).length +
    (current.sections ? current.sections.split(",").length : 0);

  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, [open]);

  return (
    <>
      <div className="mb-4 flex items-center gap-2 lg:hidden">
        <button
          type="button"
          className="relative inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-xl bg-brand px-4 text-sm font-semibold text-white shadow-card"
          onClick={() => setOpen(true)}
        >
          <Icon name="filter" className="h-4 w-4" />
          Фильтры
          {activeCount > 0 ? (
            <span className="rounded-full bg-white px-1.5 text-xs font-bold leading-5 text-brand" aria-hidden="true">
              {activeCount}
            </span>
          ) : null}
        </button>
        <SortSelect current={current} className="flex-1" />
      </div>

      {open ? (
        <div className="fixed inset-0 z-[60] lg:hidden" role="dialog" aria-label="Фильтры">
          <button
            type="button"
            className="absolute inset-0 bg-brand-900/50 animate-fade-in"
            aria-label="Закрыть фильтры"
            onClick={() => setOpen(false)}
          />
          <div className="absolute inset-x-0 bottom-0 flex max-h-[88dvh] flex-col rounded-t-3xl bg-surface shadow-pop animate-slide-up">
            <div className="flex justify-center pt-2.5">
              <span className="h-1.5 w-10 rounded-full bg-border" />
            </div>
            <div className="flex items-center justify-between px-4 pb-2 pt-1">
              <p className="text-lg font-bold text-brand">Фильтры</p>
              <button
                type="button"
                className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-xl text-foreground/60 hover:bg-brand-50"
                aria-label="Закрыть"
                onClick={() => setOpen(false)}
              >
                <Icon name="close" className="h-5 w-5" />
              </button>
            </div>
            <div className="thin-scrollbar flex-1 overflow-y-auto px-4 pb-4">
              <FilterBody facets={facets} current={current} pathname={pathname} tree={tree} onNavigate={() => setOpen(false)} />
            </div>
            <div className="border-t border-border p-3 pb-safe">
              <button
                type="button"
                className="inline-flex min-h-12 w-full items-center justify-center rounded-xl bg-brand text-base font-semibold text-white"
                onClick={() => setOpen(false)}
              >
                {typeof total === "number" ? `Показать ${goods(total)}` : "Показать"}
              </button>
            </div>
          </div>
        </div>
      ) : null}

      <aside className="hidden lg:block">
        <StickyPanel>
          <FilterBody facets={facets} current={current} pathname={pathname} tree={tree} />
        </StickyPanel>
      </aside>
    </>
  );
}
