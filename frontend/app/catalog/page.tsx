import type { Metadata } from "next";

import { CatalogView } from "@/components/catalog/CatalogView";
import { CategoryDirectory } from "@/components/catalog/CategoryDirectory";
import { fetchCategories, fetchProducts } from "@/lib/catalog";
import { pageMeta } from "@/lib/seo";

export const dynamic = "force-dynamic";
export const metadata: Metadata = pageMeta({
  title: "Каталог",
  description: "Каталог оргтехники, канцелярии и товаров для офиса.",
  path: "/catalog",
});

type Search = Promise<{ q?: string; manufacturer?: string; sort?: string; page?: string }>;

export default async function CatalogPage({ searchParams }: { searchParams: Search }) {
  const query = await searchParams;
  const [list, directories] = await Promise.all([
    fetchProducts({
      q: query.q,
      manufacturer: query.manufacturer,
      sort: query.sort,
      page: query.page ? Number(query.page) : 1,
    }),
    fetchCategories(),
  ]);
  const filtered = Boolean(query.q || query.manufacturer || (query.page && query.page !== "1"));
  return (
    <CatalogView
      title="Каталог"
      crumbs={[{ name: "Каталог" }]}
      pathname="/catalog"
      list={list}
      query={query}
      before={filtered ? null : <CategoryDirectory categories={directories} />}
      listingTitle="Все товары"
    />
  );
}
