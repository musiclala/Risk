import Link from "next/link";

import { Icon } from "@/components/ui/Icon";

export type Crumb = { name: string; href?: string };

export function Breadcrumbs({ items }: { items: Crumb[] }) {
  return (
    <nav aria-label="Навигация" className="mb-4 overflow-x-auto no-scrollbar">
      <ol className="flex min-w-max items-center gap-1 text-sm text-muted">
        <li>
          <Link href="/" className="inline-flex min-h-8 items-center rounded-lg px-1 hover:text-brand" aria-label="Главная">
            <Icon name="home" className="h-4 w-4" />
          </Link>
        </li>
        {items.map((item, index) => {
          const last = index === items.length - 1;
          return (
            <li key={`${item.name}-${index}`} className="flex items-center gap-1">
              <Icon name="chevronRight" className="h-3.5 w-3.5 text-foreground/30" />
              {item.href && !last ? (
                <Link href={item.href} className="inline-flex min-h-8 items-center rounded-lg px-1 hover:text-brand">
                  {item.name}
                </Link>
              ) : (
                <span className="inline-flex min-h-8 max-w-[16rem] items-center truncate px-1 font-medium text-foreground/80" aria-current={last ? "page" : undefined}>
                  {item.name}
                </span>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
