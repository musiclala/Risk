import Link from "next/link";

import { ProductCard } from "@/components/catalog/ProductCard";
import { EmptyState } from "@/components/ui/EmptyState";
import { button } from "@/components/ui/styles";
import type { ProductCard as ProductCardType } from "@/lib/catalog";

export function ProductGrid({
  products,
  columns = "catalog",
}: {
  products: ProductCardType[];
  columns?: "catalog" | "wide";
}) {
  if (products.length === 0) {
    return (
      <EmptyState
        title="Товары не найдены"
        text="Измените фильтры или поисковый запрос. Если нужного товара нет — закажите звонок, подберём под задачу."
        action={
          <>
            <Link href="/catalog" className={button.primary}>
              Весь каталог
            </Link>
            <Link href="/callback" className={button.secondary}>
              Заказать звонок
            </Link>
          </>
        }
      />
    );
  }
  const grid =
    columns === "wide"
      ? "grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5"
      : "grid-cols-2 sm:grid-cols-3 xl:grid-cols-4";
  return (
    <div className={`grid gap-3 sm:gap-4 ${grid}`}>
      {products.map((product) => (
        <ProductCard key={product.slug} product={product} />
      ))}
    </div>
  );
}
