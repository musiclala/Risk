"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";

import { Icon } from "@/components/ui/Icon";
import { categoryHref, groupHref, type CatalogGroup } from "@/lib/catalogGroups";
import { sections } from "@/lib/plural";

export function MegaMenu({ groups, onClose }: { groups: CatalogGroup[]; onClose: () => void }) {
  const [activeId, setActiveId] = useState(groups[0]?.id);
  const [query, setQuery] = useState("");
  const searchInput = useRef<HTMLInputElement>(null);

  useEffect(() => {
    searchInput.current?.focus();
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") onClose();
    }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);

  const active = groups.find((group) => group.id === activeId) ?? groups[0];
  const matches = useMemo(() => {
    const needle = query.trim().toLowerCase();
    if (!needle) return [];
    return groups.flatMap((group) =>
      group.categories
        .filter((category) => category.name.toLowerCase().includes(needle))
        .map((category) => ({ ...category, group })),
    );
  }, [groups, query]);

  return (
    <>
      <div
        id="mega-menu"
        role="dialog"
        aria-label="Меню каталога"
        className="pointer-events-none absolute inset-x-0 top-full z-50 hidden text-foreground lg:block"
      >
        <div className="mx-auto max-w-7xl px-6">
          <div data-mega-panel className="pointer-events-auto mt-2 flex h-[min(640px,calc(100dvh-120px))] overflow-hidden rounded-3xl border border-border bg-surface shadow-pop animate-slide-up">
            <div className="flex w-80 shrink-0 flex-col border-r border-border bg-background/60">
              <div className="p-3">
                <label className="relative block">
                  <span className="sr-only">Найти раздел</span>
                  <Icon name="search" className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-foreground/40" />
                  <input
                    ref={searchInput}
                    value={query}
                    onChange={(event) => setQuery(event.target.value)}
                    placeholder="Найти раздел"
                    className="min-h-11 w-full rounded-xl border border-border bg-surface pl-9 pr-3 text-sm outline-none transition focus:border-brand-400 focus:ring-4 focus:ring-brand-100"
                  />
                </label>
              </div>
              <ul className="thin-scrollbar flex-1 overflow-y-auto px-2 pb-3">
                {groups.map((group) => {
                  const selected = !query && group.id === active?.id;
                  return (
                    <li key={group.id}>
                      <Link
                        href={groupHref(group.id)}
                        onMouseEnter={() => {
                          setQuery("");
                          setActiveId(group.id);
                        }}
                        onFocus={() => setActiveId(group.id)}
                        onClick={onClose}
                        className={`group flex min-h-11 items-center gap-3 rounded-xl px-3 text-sm font-medium transition ${
                          selected ? "bg-surface text-brand shadow-card" : "text-foreground/80 hover:text-brand"
                        }`}
                      >
                        <span
                          className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg transition ${
                            selected ? "bg-brand text-white" : "bg-brand-50 text-brand"
                          }`}
                        >
                          <Icon name={group.icon} className="h-[18px] w-[18px]" />
                        </span>
                        <span className="flex-1">{group.name}</span>
                        <Icon name="chevronRight" className={`h-4 w-4 transition ${selected ? "text-brand" : "text-foreground/20"}`} />
                      </Link>
                    </li>
                  );
                })}
              </ul>
              <div className="border-t border-border p-3">
                <Link
                  href="/catalog"
                  onClick={onClose}
                  className="flex min-h-11 items-center justify-center gap-2 rounded-xl bg-brand text-sm font-semibold text-white transition hover:bg-brand-hover"
                >
                  <Icon name="grid" className="h-4 w-4" />
                  Весь каталог
                </Link>
              </div>
            </div>

            <div className="thin-scrollbar flex-1 overflow-y-auto p-8">
              {query ? (
                <>
                  <p className="text-sm text-muted">
                    {matches.length ? `Найдено разделов: ${matches.length}` : "Разделы не найдены — попробуйте поиск по товарам в шапке"}
                  </p>
                  <ul className="mt-4 grid grid-cols-2 gap-2 xl:grid-cols-3">
                    {matches.map((item) => (
                      <li key={item.slug}>
                        <Link
                          href={categoryHref(item.slug)}
                          onClick={onClose}
                          className="flex min-h-11 flex-col justify-center rounded-xl px-3 py-2 transition hover:bg-brand-50"
                        >
                          <span className="text-sm font-medium text-foreground">{item.name}</span>
                          <span className="text-xs text-muted">{item.group.name}</span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </>
              ) : active ? (
                <>
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <h2 className="text-2xl font-bold tracking-tight text-brand">{active.name}</h2>
                      <p className="mt-1 text-sm text-muted">{sections(active.categories.length)}</p>
                    </div>
                    <Link
                      href={groupHref(active.id)}
                      onClick={onClose}
                      className="inline-flex min-h-10 shrink-0 items-center gap-1.5 rounded-xl bg-brand-50 px-4 text-sm font-semibold text-brand transition hover:bg-brand-100"
                    >
                      Все товары группы
                      <Icon name="arrowRight" className="h-4 w-4" />
                    </Link>
                  </div>
                  <ul className="mt-6 grid grid-cols-2 gap-x-6 gap-y-0.5 xl:grid-cols-3">
                    {active.categories.map((category) => (
                      <li key={category.slug}>
                        <Link
                          href={categoryHref(category.slug)}
                          onClick={onClose}
                          className="flex min-h-10 items-center rounded-lg px-2 text-sm text-foreground/80 transition hover:bg-brand-50 hover:text-brand"
                        >
                          {category.name}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </>
              ) : null}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
