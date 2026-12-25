import Link from "next/link";

import { AddToCartButton } from "@/components/cart/AddToCartButton";
import { Icon } from "@/components/ui/Icon";
import type { ProductCard as ProductCardType } from "@/lib/catalog";

export function ProductImage({ src, alt, className = "" }: { src: string | null; alt: string; className?: string }) {
  if (!src) {
    return (
      <span className={`flex h-full w-full flex-col items-center justify-center gap-2 text-foreground/25 ${className}`}>
        <Icon name="image" className="h-10 w-10" strokeWidth={1.4} />
        <span className="text-xs font-medium">Фото скоро появится</span>
      </span>
    );
  }
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={src} alt={alt} loading="lazy" className={`max-h-full max-w-full object-contain ${className}`} />
  );
}

export function ProductCard({ product }: { product: ProductCardType }) {
  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-border/70 bg-surface shadow-card transition duration-200 hover:-translate-y-0.5 hover:border-brand-200 hover:shadow-lift">
      <Link href={`/product/${product.slug}`} className="flex min-h-0 flex-1 flex-col">
        <div className="relative flex aspect-square items-center justify-center overflow-hidden bg-white p-4">
          <ProductImage
            src={product.image_url}
            alt={product.name}
            className="transition duration-300 group-hover:scale-105"
          />
        </div>
        <div className="flex flex-1 flex-col gap-1.5 border-t border-border/50 p-3.5">
          {product.manufacturer ? (
            <p className="truncate text-[11px] font-semibold uppercase tracking-wider text-brand-400">{product.manufacturer}</p>
          ) : null}
          <h2 className="line-clamp-3 text-sm font-medium leading-5 text-foreground transition group-hover:text-brand">
            {product.name}
          </h2>
          {product.vendor_code ? (
            <div className="mt-auto pt-2">
              <span className="inline-flex min-h-7 max-w-full items-center truncate rounded-lg bg-background px-2 text-xs text-muted">
                Арт. {product.vendor_code}
              </span>
            </div>
          ) : null}
        </div>
      </Link>
      <div className="p-3.5 pt-0">
        <AddToCartButton slug={product.slug} name={product.name} />
      </div>
    </article>
  );
}
