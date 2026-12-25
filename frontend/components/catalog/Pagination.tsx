import Link from "next/link";

import { Icon } from "@/components/ui/Icon";

type Props = {
  pathname: string;
  current: Record<string, string | undefined>;
  page: number;
  pages: number;
};

function hrefFor(pathname: string, current: Record<string, string | undefined>, page: number) {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(current)) {
    if (value && key !== "page") params.set(key, value);
  }
  if (page > 1) params.set("page", String(page));
  const qs = params.toString();
  return qs ? `${pathname}?${qs}` : pathname;
}

function pageList(page: number, pages: number): (number | "gap")[] {
  const wanted = new Set([1, pages, page - 1, page, page + 1]);
  if (page <= 3) [2, 3, 4].forEach((n) => wanted.add(n));
  if (page >= pages - 2) [pages - 1, pages - 2, pages - 3].forEach((n) => wanted.add(n));
  const sorted = [...wanted].filter((n) => n >= 1 && n <= pages).sort((a, b) => a - b);
  const result: (number | "gap")[] = [];
  sorted.forEach((n, index) => {
    if (index > 0 && n - sorted[index - 1] > 1) result.push("gap");
    result.push(n);
  });
  return result;
}

const cell = "inline-flex min-h-11 min-w-11 items-center justify-center rounded-xl text-sm font-medium transition";

export function Pagination({ pathname, current, page, pages }: Props) {
  if (pages <= 1) return null;
  const prev = page > 1 ? hrefFor(pathname, current, page - 1) : null;
  const next = page < pages ? hrefFor(pathname, current, page + 1) : null;
  return (
    <nav className="mt-8 flex flex-wrap items-center justify-center gap-1.5" aria-label="Страницы">
      {prev ? (
        <Link href={prev} className={`${cell} gap-1 border border-border bg-surface px-3 text-brand hover:bg-brand-50`} aria-label="Назад">
          <Icon name="chevronLeft" className="h-4 w-4" />
          <span className="hidden sm:inline">Назад</span>
        </Link>
      ) : (
        <span className={`${cell} gap-1 px-3 text-foreground/30`} aria-hidden="true">
          <Icon name="chevronLeft" className="h-4 w-4" />
          <span className="hidden sm:inline">Назад</span>
        </span>
      )}
      {pageList(page, pages).map((item, index) =>
        item === "gap" ? (
          <span key={`gap-${index}`} className="px-1 text-foreground/40">
            …
          </span>
        ) : item === page ? (
          <span key={item} aria-current="page" className={`${cell} bg-brand text-white shadow-card`}>
            {item}
          </span>
        ) : (
          <Link key={item} href={hrefFor(pathname, current, item)} className={`${cell} bg-surface text-foreground/80 hover:bg-brand-50 hover:text-brand`}>
            {item}
          </Link>
        ),
      )}
      {next ? (
        <Link href={next} className={`${cell} gap-1 border border-border bg-surface px-3 text-brand hover:bg-brand-50`} aria-label="Вперёд">
          <span className="hidden sm:inline">Вперёд</span>
          <Icon name="chevronRight" className="h-4 w-4" />
        </Link>
      ) : (
        <span className={`${cell} gap-1 px-3 text-foreground/30`} aria-hidden="true">
          <span className="hidden sm:inline">Вперёд</span>
          <Icon name="chevronRight" className="h-4 w-4" />
        </span>
      )}
    </nav>
  );
}
