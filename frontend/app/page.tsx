import Link from "next/link";

import { GroupTile } from "@/components/catalog/CategoryDirectory";
import { ProductGrid } from "@/components/catalog/ProductGrid";
import { SearchField } from "@/components/catalog/SearchField";
import { Icon, type IconName } from "@/components/ui/Icon";
import { button } from "@/components/ui/styles";
import { fetchHealth } from "@/lib/api";
import { fetchProducts } from "@/lib/catalog";
import { groupHref } from "@/lib/catalogGroups";
import { loadCatalogGroups } from "@/lib/catalogNav";
import { goods, plural, sections as sectionsLabel } from "@/lib/plural";

export const dynamic = "force-dynamic";

const STEPS: { icon: IconName; title: string; text: string }[] = [
  { icon: "search", title: "Выберите товары", text: "Каталог разбит на понятные группы, есть поиск по названию и артикулу." },
  { icon: "clipboard", title: "Отправьте заявку", text: "Корзина уходит менеджеру. Оплачивать на сайте ничего не нужно." },
  { icon: "phone", title: "Ждите звонка", text: "Перезвоним, уточним наличие, сроки и условия доставки." },
];

const PERKS: { icon: IconName; text: string }[] = [
  { icon: "tag", text: "Без оплаты на сайте" },
  { icon: "mail", text: "Заявка сразу уходит менеджеру" },
  { icon: "receipt", text: "История заказов в личном кабинете" },
];

export default async function HomePage() {
  let apiOk = false;
  let products: Awaited<ReturnType<typeof fetchProducts>>["items"] = [];
  let total = 0;
  try {
    const health = await fetchHealth();
    apiOk = health.status === "ok";
  } catch {
    apiOk = false;
  }
  try {
    const list = await fetchProducts({ page_size: 10, sort: "new" });
    products = list.items;
    total = list.count;
  } catch {
    products = [];
  }
  const groups = await loadCatalogGroups();
  const sectionCount = groups.reduce((sum, group) => sum + group.categories.length, 0);

  return (
    <div>
      <section className="relative overflow-hidden bg-brand text-white">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0">
          <div className="absolute -right-24 -top-32 h-[28rem] w-[28rem] rounded-full bg-brand-500/40 blur-3xl" />
          <div className="absolute -bottom-40 left-1/3 h-80 w-80 rounded-full bg-brand-400/25 blur-3xl" />
          <div className="absolute inset-0 bg-[radial-gradient(rgb(255_255_255/0.07)_1px,transparent_1px)] [background-size:22px_22px]" />
        </div>
        <div className="relative mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-6 sm:py-16 lg:grid-cols-[1.25fr_1fr] lg:items-center lg:py-20">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1.5 text-xs font-semibold text-white/90 ring-1 ring-inset ring-white/15">
              <Icon name="sparkles" className="h-3.5 w-3.5 text-brand-200" />
              Канцелярия, бумага, техника и хозтовары
            </p>
            <h1 className="mt-5 text-3xl font-bold leading-[1.1] tracking-tight sm:text-5xl">
              Всё для офиса — <span className="text-brand-200">в одной заявке</span>
            </h1>
            <p className="mt-5 max-w-xl text-base leading-7 text-white/75 sm:text-lg">
              Соберите корзину, отправьте заявку — менеджер перезвонит и всё уточнит. Без оплаты на сайте.
            </p>
            <SearchField
              id="hero-search"
              placeholder="Например: бумага А4, скрепки, 229075"
              className="mt-8 max-w-xl"
              inputClassName="h-14 w-full min-h-14 rounded-2xl border-0 bg-white text-base text-foreground shadow-pop outline-none ring-4 ring-white/10 transition focus:ring-white/30"
            />
            {groups.length > 0 ? (
              <ul className="mt-5 flex flex-wrap gap-2">
                {groups.slice(0, 6).map((group) => (
                  <li key={group.id}>
                    <Link
                      href={groupHref(group.id)}
                      className="inline-flex min-h-9 items-center gap-1.5 rounded-full bg-white/10 px-3 text-sm font-medium text-white/90 transition hover:bg-white/20 hover:text-white"
                    >
                      <Icon name={group.icon} className="h-4 w-4" />
                      {group.short}
                    </Link>
                  </li>
                ))}
              </ul>
            ) : null}
          </div>

          <div className="hidden lg:block">
            <div className="relative ml-auto max-w-md">
              <div className="grid grid-cols-2 gap-4">
                {groups.slice(0, 4).map((group, index) => (
                  <Link
                    key={group.id}
                    href={groupHref(group.id)}
                    className={`group rounded-3xl bg-white/[0.08] p-5 ring-1 ring-inset ring-white/15 backdrop-blur transition hover:-translate-y-1 hover:bg-white/[0.14] ${
                      index % 2 ? "translate-y-8" : ""
                    }`}
                  >
                    <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-brand shadow-card transition group-hover:bg-brand group-hover:text-white">
                      <Icon name={group.icon} className="h-6 w-6" />
                    </span>
                    <span className="mt-4 block font-semibold leading-snug">{group.name}</span>
                    <span className="mt-1 block text-xs text-white/60">{sectionsLabel(group.categories.length)}</span>
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </div>
        <div className="relative border-t border-white/10 bg-brand-900/40">
          <ul className="mx-auto grid max-w-7xl grid-cols-1 gap-3 px-4 py-4 text-sm text-white/80 sm:grid-cols-3 sm:px-6">
            {PERKS.map((perk) => (
              <li key={perk.text} className="flex items-center gap-2.5">
                <Icon name={perk.icon} className="h-5 w-5 text-brand-200" />
                {perk.text}
              </li>
            ))}
          </ul>
        </div>
      </section>

      {groups.length > 0 ? (
        <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:py-16">
          <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="text-2xl font-bold tracking-tight text-brand sm:text-3xl">Каталог</h2>
              <p className="mt-1 text-sm text-muted">
                {total ? `${goods(total)} в ${sectionCount} ${plural(sectionCount, ["разделе", "разделах", "разделах"])}` : sectionsLabel(sectionCount)}
              </p>
            </div>
            <Link href="/catalog" className={button.secondary}>
              Весь каталог
              <Icon name="arrowRight" className="h-4 w-4" />
            </Link>
          </div>
          <ul className="grid gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3 xl:grid-cols-4">
            {groups.slice(0, 8).map((group) => (
              <li key={group.id}>
                <GroupTile group={group} />
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <section className="border-y border-border/70 bg-surface">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:py-16">
          <h2 className="text-2xl font-bold tracking-tight text-brand sm:text-3xl">Как заказать</h2>
          <ol className="mt-8 grid gap-4 md:grid-cols-3">
            {STEPS.map((step, index) => (
              <li key={step.title} className="relative rounded-3xl bg-background p-6">
                <span className="absolute right-6 top-5 text-5xl font-black text-brand/[0.07]">{index + 1}</span>
                <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand text-white shadow-card">
                  <Icon name={step.icon} className="h-6 w-6" />
                </span>
                <h3 className="mt-5 text-lg font-semibold text-brand">{step.title}</h3>
                <p className="mt-2 text-sm leading-6 text-muted">{step.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {products.length > 0 ? (
        <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:py-16">
          <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
            <h2 className="text-2xl font-bold tracking-tight text-brand sm:text-3xl">Новые товары</h2>
            <Link href="/catalog?sort=new" className="inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-brand hover:underline">
              Все новинки
              <Icon name="arrowRight" className="h-4 w-4" />
            </Link>
          </div>
          <ProductGrid products={products} columns="wide" />
        </section>
      ) : null}

      <section className="mx-auto max-w-7xl px-4 pb-14 sm:px-6">
        <div className="relative overflow-hidden rounded-3xl bg-brand px-6 py-10 text-white sm:px-10 lg:flex lg:items-center lg:justify-between lg:gap-10">
          <div aria-hidden="true" className="pointer-events-none absolute -right-16 -top-24 h-72 w-72 rounded-full bg-white/10 blur-3xl" />
          <div className="relative">
            <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">Не нашли нужное?</h2>
            <p className="mt-2 max-w-xl text-white/75">
              Оставьте номер — подберём товар под задачу, предложим аналоги и соберём всю заявку.
            </p>
          </div>
          <div className="relative mt-6 flex flex-col gap-3 sm:flex-row lg:mt-0 lg:shrink-0">
            <Link href="/callback" className={button.light}>
              <Icon name="phone" className="h-4 w-4" />
              Заказать звонок
            </Link>
            <Link href="/feedback" className={button.outlineLight}>
              Написать нам
            </Link>
          </div>
        </div>
      </section>

      <p className="sr-only" data-testid="api-status">
        {apiOk ? "API доступен" : "API недоступен"}
      </p>
    </div>
  );
}
