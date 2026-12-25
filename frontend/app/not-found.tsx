import type { Metadata } from "next";
import Link from "next/link";

import { SearchField } from "@/components/catalog/SearchField";
import { Icon } from "@/components/ui/Icon";
import { button } from "@/components/ui/styles";

export const metadata: Metadata = { title: "Страница не найдена" };

export default function NotFound() {
  return (
    <section className="mx-auto max-w-xl px-4 py-16 text-center sm:py-24">
      <p className="text-7xl font-black tracking-tight text-brand/10 sm:text-8xl">404</p>
      <h1 className="-mt-4 text-2xl font-bold tracking-tight text-brand sm:text-3xl">Страница не найдена</h1>
      <p className="mt-3 text-muted">Возможно, товар сняли с продажи или адрес набран с ошибкой. Попробуйте найти нужное:</p>
      <SearchField
        id="notfound-search"
        placeholder="Название или артикул"
        className="mx-auto mt-6 max-w-md text-left"
        inputClassName="h-12 w-full min-h-12 rounded-2xl border border-border bg-surface text-base text-foreground shadow-card outline-none focus:border-brand-400 focus:ring-4 focus:ring-brand-100"
      />
      <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
        <Link href="/catalog" className={button.primary}>
          <Icon name="grid" className="h-4 w-4" />
          В каталог
        </Link>
        <Link href="/" className={button.secondary}>
          На главную
        </Link>
      </div>
    </section>
  );
}
