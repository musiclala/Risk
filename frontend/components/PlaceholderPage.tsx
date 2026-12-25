import Link from "next/link";

import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { Icon } from "@/components/ui/Icon";

export function PlaceholderPage({
  title,
  description = "Текст страницы пока не опубликован.",
}: {
  title: string;
  description?: string;
}) {
  return (
    <section className="mx-auto max-w-3xl px-4 py-6 sm:px-6 lg:py-10">
      <Breadcrumbs items={[{ name: title }]} />
      <div className="rounded-3xl border border-border/70 bg-surface p-6 shadow-card sm:p-10">
        <h1 className="text-2xl font-bold tracking-tight text-brand sm:text-3xl">{title}</h1>
        <p className="mt-4 text-base leading-7 text-muted">{description}</p>
        <Link href="/catalog" className="mt-6 inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-brand hover:underline">
          Перейти в каталог
          <Icon name="arrowRight" className="h-4 w-4" />
        </Link>
      </div>
    </section>
  );
}
