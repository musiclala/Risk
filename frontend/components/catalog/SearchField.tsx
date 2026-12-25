"use client";

import { useRouter } from "next/navigation";
import { FormEvent, useEffect, useId, useRef, useState } from "react";

import { Icon } from "@/components/ui/Icon";
import { API_BROWSER_URL } from "@/lib/api";

type Suggest = {
  slug: string;
  name: string;
  vendor_code: string;
  manufacturer: string;
};

function Highlight({ text, query }: { text: string; query: string }) {
  const needle = query.trim().toLowerCase();
  const index = needle ? text.toLowerCase().indexOf(needle) : -1;
  if (index < 0) return <>{text}</>;
  return (
    <>
      {text.slice(0, index)}
      <mark className="rounded bg-brand-100 px-0.5 font-semibold text-brand">{text.slice(index, index + needle.length)}</mark>
      {text.slice(index + needle.length)}
    </>
  );
}

export function SearchField({
  id,
  placeholder,
  className,
  inputClassName,
  autoFocus = false,
}: {
  id: string;
  placeholder: string;
  className?: string;
  inputClassName: string;
  autoFocus?: boolean;
}) {
  const router = useRouter();
  const listId = useId();
  const box = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const [q, setQ] = useState("");
  const [items, setItems] = useState<Suggest[]>([]);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const [picked, setPicked] = useState(false);

  useEffect(() => {
    const query = q.trim();
    if (query.length < 2) {
      setItems([]);
      setOpen(false);
      return;
    }
    const timer = window.setTimeout(() => {
      void fetch(`${API_BROWSER_URL}/api/v1/search/suggest?q=${encodeURIComponent(query)}`)
        .then((response) => (response.ok ? response.json() : []))
        .then((data: Suggest[]) => {
          setItems(data);
          setActive(0);
          setPicked(false);
          setOpen(data.length > 0);
        })
        .catch(() => setOpen(false));
    }, 250);
    return () => window.clearTimeout(timer);
  }, [q]);

  useEffect(() => {
    function onPointer(event: MouseEvent) {
      if (!box.current?.contains(event.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", onPointer);
    return () => document.removeEventListener("mousedown", onPointer);
  }, []);

  function go(item: Suggest) {
    setOpen(false);
    router.push(`/product/${item.slug}`);
  }

  function searchAll() {
    const query = q.trim();
    if (!query) return;
    setOpen(false);
    router.push(`/search?q=${encodeURIComponent(query)}`);
  }

  function onSubmit(event: FormEvent) {
    event.preventDefault();
    const query = q.trim();
    if (!query) return;
    if (open && picked && items[active]) {
      go(items[active]);
      return;
    }
    searchAll();
  }

  return (
    <div ref={box} className={`relative ${className ?? ""}`}>
      <form action="/search" role="search" onSubmit={onSubmit} className="relative">
        <label className="sr-only" htmlFor={id}>
          Поиск товаров
        </label>
        <Icon
          name="search"
          className="pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-foreground/40"
        />
        <input
          ref={input}
          id={id}
          name="q"
          type="search"
          autoFocus={autoFocus}
          autoComplete="off"
          placeholder={placeholder}
          className={`${inputClassName} pl-11 pr-11 [&::-webkit-search-cancel-button]:hidden`}
          value={q}
          role="combobox"
          aria-expanded={open}
          aria-controls={listId}
          aria-autocomplete="list"
          onChange={(event) => setQ(event.target.value)}
          onFocus={() => items.length > 0 && setOpen(true)}
          onKeyDown={(event) => {
            if (event.key === "Escape") {
              setOpen(false);
              return;
            }
            if (!open || items.length === 0) return;
            if (event.key === "ArrowDown") {
              event.preventDefault();
              setPicked(true);
              setActive((index) => (index + 1) % items.length);
            }
            if (event.key === "ArrowUp") {
              event.preventDefault();
              setPicked(true);
              setActive((index) => (index - 1 + items.length) % items.length);
            }
          }}
        />
        {q ? (
          <button
            type="button"
            aria-label="Очистить поиск"
            className="absolute right-1 top-1/2 inline-flex min-h-9 min-w-9 -translate-y-1/2 items-center justify-center rounded-lg text-foreground/40 transition hover:bg-brand-50 hover:text-brand"
            onClick={() => {
              setQ("");
              input.current?.focus();
            }}
          >
            <Icon name="close" className="h-4 w-4" />
          </button>
        ) : null}
      </form>
      {open ? (
        <div className="absolute left-0 right-0 z-50 mt-2 overflow-hidden rounded-2xl border border-border bg-surface text-foreground shadow-pop animate-fade-in">
          <ul id={listId} role="listbox" className="thin-scrollbar max-h-96 overflow-y-auto p-1.5">
            {items.map((item, index) => (
              <li key={item.slug} role="presentation">
                <button
                  type="button"
                  role="option"
                  aria-selected={index === active}
                  className={`flex min-h-11 w-full items-center gap-3 rounded-xl px-3 py-2 text-left text-sm transition ${
                    index === active ? "bg-brand-50" : ""
                  }`}
                  onMouseEnter={() => setActive(index)}
                  onClick={() => go(item)}
                >
                  <Icon name="search" className="h-4 w-4 shrink-0 text-foreground/30" />
                  <span className="min-w-0 flex-1">
                    <span className="line-clamp-1">
                      <Highlight text={item.name} query={q} />
                    </span>
                    {item.vendor_code || item.manufacturer ? (
                      <span className="mt-0.5 block text-xs text-muted">
                        {item.vendor_code ? `Арт. ${item.vendor_code}` : ""}
                        {item.vendor_code && item.manufacturer ? " · " : ""}
                        {item.manufacturer}
                      </span>
                    ) : null}
                  </span>
                </button>
              </li>
            ))}
          </ul>
          <button
            type="button"
            className="flex min-h-11 w-full items-center justify-between border-t border-border bg-background/60 px-4 text-sm font-semibold text-brand transition hover:bg-brand-50"
            onClick={searchAll}
          >
            Все результаты по «{q.trim()}»
            <Icon name="arrowRight" className="h-4 w-4" />
          </button>
        </div>
      ) : null}
    </div>
  );
}
