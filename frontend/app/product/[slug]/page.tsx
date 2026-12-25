import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { AddToCartButton } from "@/components/cart/AddToCartButton";
import { ProductImage } from "@/components/catalog/ProductCard";
import { JsonLd } from "@/components/seo/JsonLd";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { Icon, type IconName } from "@/components/ui/Icon";
import { button } from "@/components/ui/styles";
import { fetchProduct, isNotFound } from "@/lib/catalog";
import { findGroupOfCategory, groupHref } from "@/lib/catalogGroups";
import { loadCatalogGroups } from "@/lib/catalogNav";
import { breadcrumbJsonLd, pageMeta, plainText, productJsonLd } from "@/lib/seo";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  try {
    const { slug } = await params;
    const product = await fetchProduct(slug);
    return pageMeta({
      title: product.name,
      description: plainText(product.description, product.name),
      path: `/product/${product.slug}`,
      image: product.image_url,
    });
  } catch {
    return { title: "Товар" };
  }
}

const STEPS: { icon: IconName; title: string; text: string }[] = [
  { icon: "cart", title: "Добавьте в корзину", text: "Соберите всё нужное в одну заявку" },
  { icon: "send", title: "Отправьте заявку", text: "Без оплаты на сайте" },
  { icon: "phone", title: "Менеджер перезвонит", text: "Уточнит наличие и сроки доставки" },
];

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  let product;
  try {
    product = await fetchProduct(slug);
  } catch (error) {
    if (isNotFound(error)) notFound();
    throw error;
  }
  const groups = await loadCatalogGroups();
  const mainCategory = product.categories[product.categories.length - 1];
  const group = mainCategory ? findGroupOfCategory(groups, mainCategory.slug) : undefined;

  const crumbs = [
    { name: "Каталог", path: "/catalog" },
    ...product.categories.map((category) => ({ name: category.name, path: `/catalog/${category.slug}` })),
    { name: product.name, path: `/product/${product.slug}` },
  ];
  const visibleCrumbs = [
    { name: "Каталог", href: "/catalog" },
    ...(group && group.hubCategory?.slug !== mainCategory?.slug ? [{ name: group.name, href: groupHref(group.id) }] : []),
    ...product.categories.map((category) => ({ name: category.name, href: `/catalog/${category.slug}` })),
    { name: product.name },
  ];
  const facts = [
    product.vendor_code ? { name: "Артикул", value: product.vendor_code } : null,
    product.manufacturer ? { name: "Производитель", value: product.manufacturer } : null,
    product.barcode ? { name: "Штрихкод", value: product.barcode } : null,
  ].filter(Boolean) as { name: string; value: string }[];
  const specs = [...facts, ...product.properties];

  return (
    <div className="mx-auto max-w-7xl px-4 py-5 sm:px-6 lg:py-8">
      <JsonLd data={[productJsonLd(product), breadcrumbJsonLd(crumbs)]} />
      <Breadcrumbs items={visibleCrumbs} />

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:gap-10">
        <div className="lg:self-start">
          <div className="relative flex aspect-square items-center justify-center overflow-hidden rounded-3xl border border-border/70 bg-white p-6 shadow-card sm:p-10">
            <ProductImage src={product.image_url} alt={product.name} />
            {product.manufacturer ? (
              <span className="absolute left-4 top-4 rounded-lg bg-brand-50 px-2.5 py-1 text-xs font-semibold uppercase tracking-wider text-brand">
                {product.manufacturer}
              </span>
            ) : null}
          </div>
        </div>

        <div className="min-w-0">
          {product.vendor_code ? (
            <p className="inline-flex items-center gap-1.5 rounded-lg bg-surface px-2.5 py-1 text-xs font-medium text-muted ring-1 ring-inset ring-border">
              Артикул <span className="font-semibold text-foreground">{product.vendor_code}</span>
            </p>
          ) : null}
          <h1 className="mt-3 text-2xl font-bold leading-tight tracking-tight text-brand sm:text-3xl">{product.name}</h1>

          <div className="mt-6 rounded-3xl border border-border/70 bg-surface p-5 shadow-card sm:p-6">
            <div className="hidden gap-3 sm:grid sm:grid-cols-[1fr_auto]">
              <AddToCartButton slug={product.slug} name={product.name} className="min-h-12 text-base" />
              <Link href="/callback" className={`${button.secondary} min-h-12`}>
                <Icon name="phone" className="h-4 w-4" />
                Задать вопрос
              </Link>
            </div>
            <ol className="grid gap-3 sm:mt-5 sm:grid-cols-3 sm:border-t sm:border-border/70 sm:pt-5">
              {STEPS.map((step, index) => (
                <li key={step.title} className="flex gap-3 sm:flex-col sm:gap-2">
                  <span className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand">
                    <Icon name={step.icon} className="h-[18px] w-[18px]" />
                    <span className="absolute -right-1.5 -top-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-brand text-[10px] font-bold text-white">
                      {index + 1}
                    </span>
                  </span>
                  <span>
                    <span className="block text-sm font-semibold text-foreground">{step.title}</span>
                    <span className="block text-xs text-muted">{step.text}</span>
                  </span>
                </li>
              ))}
            </ol>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-3">
            <Link href="/delivery" className="flex min-h-14 items-center gap-3 rounded-2xl border border-border/70 bg-surface px-4 text-sm font-medium shadow-card transition hover:border-brand-200 hover:text-brand">
              <Icon name="truck" className="h-5 w-5 text-brand" />
              Доставка
            </Link>
            <Link href="/contacts" className="flex min-h-14 items-center gap-3 rounded-2xl border border-border/70 bg-surface px-4 text-sm font-medium shadow-card transition hover:border-brand-200 hover:text-brand">
              <Icon name="pin" className="h-5 w-5 text-brand" />
              Контакты
            </Link>
          </div>

          {specs.length > 0 ? (
            <section className="mt-8">
              <h2 className="text-lg font-bold text-brand">Характеристики</h2>
              <dl className="mt-3 overflow-hidden rounded-2xl border border-border/70 bg-surface text-sm shadow-card">
                {specs.map((prop, index) => (
                  <div
                    key={`${prop.name}-${prop.value}-${index}`}
                    className={`grid grid-cols-[minmax(0,2fr)_minmax(0,3fr)] gap-4 px-4 py-3 ${index % 2 ? "bg-background/60" : ""}`}
                  >
                    <dt className="text-muted">{prop.name}</dt>
                    <dd className="font-medium text-foreground">{prop.value}</dd>
                  </div>
                ))}
              </dl>
            </section>
          ) : null}

          {product.description ? (
            <section className="mt-8">
              <h2 className="text-lg font-bold text-brand">Описание</h2>
              <p className="mt-3 max-w-prose whitespace-pre-line text-[15px] leading-7 text-foreground/80">{product.description}</p>
            </section>
          ) : null}

          {product.categories.length > 0 ? (
            <section className="mt-8">
              <h2 className="text-sm font-semibold text-muted">Ещё в разделах</h2>
              <ul className="mt-2 flex flex-wrap gap-2">
                {product.categories.map((category) => (
                  <li key={category.slug}>
                    <Link
                      href={`/catalog/${category.slug}`}
                      className="inline-flex min-h-10 items-center gap-1.5 rounded-full border border-border bg-surface px-4 text-sm font-medium text-brand transition hover:bg-brand-50"
                    >
                      {category.name}
                      <Icon name="arrowRight" className="h-3.5 w-3.5" />
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}
        </div>
      </div>

      <div className="fixed inset-x-0 bottom-16 z-30 border-t border-border bg-surface/95 p-3 shadow-[0_-4px_20px_rgb(17_57_99/0.08)] backdrop-blur sm:hidden">
        <div className="flex gap-2">
          <div className="flex-1">
            <AddToCartButton slug={product.slug} name={product.name} className="min-h-12 text-base" />
          </div>
          <Link href="/callback" aria-label="Задать вопрос" className="inline-flex min-h-12 min-w-12 items-center justify-center rounded-xl border border-border text-brand">
            <Icon name="phone" className="h-5 w-5" />
          </Link>
        </div>
      </div>
      <div className="h-20 sm:hidden" aria-hidden="true" />
    </div>
  );
}
