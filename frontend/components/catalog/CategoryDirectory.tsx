"use client";

import Link from "next/link";
import { useMemo, useState } from "react";

import { Icon } from "@/components/ui/Icon";
import type { CategoryNode, CategoryRef } from "@/lib/catalog";
import { categoryHref, groupCategories, groupHref, type CatalogGroup } from "@/lib/catalogGroups";
import { sections } from "@/lib/plural";

const PREVIEW = 5;

function preview(group: CatalogGroup): CategoryRef[] {
  return [...group.categories].sort((a, b) => a.name.length - b.name.length).slice(0, PREVIEW);
}

export function GroupTile({ group }: { group: CatalogGroup }) {
  const rest = group.categories.length - PREVIEW;
  return (
    <article className="group/tile flex h-full flex-col rounded-2xl border border-border/70 bg-surface p-5 shadow-card transition duration-200 hover:-translate-y-0.5 hover:border-brand-200 hover:shadow-lift">
      <Link href={groupHref(group.id)} className="flex items-start gap-3">
        <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-brand-50 text-brand transition group-hover/tile:bg-brand group-hover/tile:text-white">
          <Icon name={group.icon} className="h-6 w-6" />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-base font-semibold leading-snug text-brand">{group.name}</span>
          <span className="mt-0.5 block text-xs text-muted">{sections(group.categories.length)}</span>
        </span>
        <Icon name="arrowRight" className="mt-1 h-4 w-4 shrink-0 text-foreground/20 transition group-hover/tile:translate-x-0.5 group-hover/tile:text-brand" />
      </Link>
      <ul className="mt-4 flex flex-wrap items-center gap-y-1 border-t border-border/60 pt-3 text-sm leading-6">
        {preview(group).map((category) => (
          <li key={category.slug} className="after:mx-2 after:text-foreground/25 after:content-['·'] last:after:content-none">
            <Link
              href={categoryHref(category.slug)}
              className="min-h-0! text-muted transition hover:text-brand hover:underline hover:underline-offset-4"
            >
              {category.name}
            </Link>
          </li>
        ))}
        {rest > 0 ? (
          <li>
            <Link
              href={groupHref(group.id)}
              className="min-h-0! font-semibold text-brand hover:underline hover:underline-offset-4"
            >
              ещё {rest}
            </Link>
          </li>
        ) : null}
      </ul>
    </article>
  );
}

function Alphabet({ categories }: { categories: CategoryRef[] }) {
  const letters = useMemo(() => {
    const map = new Map<string, CategoryRef[]>();
    for (const category of [...categories].sort((a, b) => a.name.localeCompare(b.name, "ru"))) {
      const first = category.name.trim()[0]?.toUpperCase() ?? "#";
      const key = /[А-ЯЁ]/.test(first) ? first : /[A-Z]/.test(first) ? first : "#";
      map.set(key, [...(map.get(key) ?? []), category]);
    }
    return [...map.entries()];
  }, [categories]);

  return (
    <div className="rounded-2xl border border-border/70 bg-surface p-4 shadow-card sm:p-6">
      <ul className="no-scrollbar -mx-1 mb-5 flex gap-1 overflow-x-auto px-1 sm:flex-wrap">
        {letters.map(([letter]) => (
          <li key={letter}>
            <a
              href={`#letter-${letter}`}
              className="inline-flex min-h-9 min-w-9 items-center justify-center rounded-lg bg-background text-sm font-semibold text-brand transition hover:bg-brand hover:text-white"
            >
              {letter}
            </a>
          </li>
        ))}
      </ul>
      <div className="columns-1 gap-8 sm:columns-2 lg:columns-3 xl:columns-4">
        {letters.map(([letter, items]) => (
          <section key={letter} id={`letter-${letter}`} className="mb-5 break-inside-avoid">
            <h3 className="mb-1 text-lg font-bold text-brand">{letter}</h3>
            <ul>
              {items.map((category) => (
                <li key={category.slug}>
                  <Link
                    href={categoryHref(category.slug)}
                    className="flex min-h-9 items-center rounded-lg px-1.5 text-sm text-foreground/80 transition hover:bg-brand-50 hover:text-brand"
                  >
                    {category.name}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </div>
  );
}

export function CategoryDirectory({ categories }: { categories: CategoryNode[] }) {
  const groups = useMemo(() => groupCategories(categories), [categories]);
  const all = useMemo(() => groups.flatMap((group) => group.categories), [groups]);
  const [mode, setMode] = useState<"groups" | "alphabet">("groups");
  const [query, setQuery] = useState("");
  const needle = query.trim().toLowerCase();
  const found = needle ? all.filter((category) => category.name.toLowerCase().includes(needle)) : [];

  if (categories.length === 0) return null;

  const tab = (value: typeof mode, label: string) => (
    <button
      type="button"
      aria-pressed={mode === value}
      onClick={() => setMode(value)}
      className={`inline-flex min-h-10 items-center rounded-lg px-4 text-sm font-semibold transition ${
        mode === value ? "bg-surface text-brand shadow-card" : "text-muted hover:text-brand"
      }`}
    >
      {label}
    </button>
  );

  return (
    <section className="mb-10" aria-labelledby="directory-title">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h2 id="directory-title" className="text-xl font-bold tracking-tight text-brand">
          Все разделы <span className="text-base font-medium text-muted">{all.length}</span>
        </h2>
        <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row sm:items-center">
          <label className="relative block sm:w-72">
            <span className="sr-only">Найти раздел</span>
            <Icon name="search" className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-foreground/40" />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Найти раздел: скрепки, гуашь…"
              className="min-h-11 w-full rounded-xl border border-border bg-surface pl-9 pr-3 text-sm outline-none transition focus:border-brand-400 focus:ring-4 focus:ring-brand-100"
            />
          </label>
          <div className="inline-flex rounded-xl bg-brand-50 p-1">
            {tab("groups", "По группам")}
            {tab("alphabet", "А–Я")}
          </div>
        </div>
      </div>

      {needle ? (
        <div className="rounded-2xl border border-border/70 bg-surface p-4 shadow-card">
          {found.length ? (
            <ul className="grid gap-1 sm:grid-cols-2 lg:grid-cols-3">
              {found.map((category) => (
                <li key={category.slug}>
                  <Link
                    href={categoryHref(category.slug)}
                    className="flex min-h-11 items-center justify-between rounded-xl px-3 text-sm font-medium transition hover:bg-brand-50 hover:text-brand"
                  >
                    {category.name}
                    <Icon name="chevronRight" className="h-4 w-4 text-foreground/25" />
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="px-2 py-4 text-sm text-muted">
              Раздел не найден. Попробуйте{" "}
              <Link href={`/search?q=${encodeURIComponent(query.trim())}`} className="font-semibold text-brand underline">
                поиск по товарам
              </Link>
              .
            </p>
          )}
        </div>
      ) : mode === "groups" ? (
        <ul className="grid gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3 xl:grid-cols-4">
          {groups.map((group) => (
            <li key={group.id}>
              <GroupTile group={group} />
            </li>
          ))}
        </ul>
      ) : (
        <Alphabet categories={all} />
      )}
    </section>
  );
}
