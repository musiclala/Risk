"use client";

import { useState } from "react";

import { useCart } from "@/components/cart/CartProvider";
import { Icon } from "@/components/ui/Icon";
import { useToast } from "@/components/ui/Toast";
import { ApiError } from "@/lib/api";
import { addToCart } from "@/lib/cart";

const baseClass =
  "inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl px-4 text-sm font-semibold transition-all duration-150 active:scale-[0.98] disabled:opacity-70";

export function AddToCartButton({
  slug,
  name,
  className,
}: {
  slug: string;
  name?: string;
  className?: string;
}) {
  const { refresh } = useCart();
  const toast = useToast();
  const [pending, setPending] = useState(false);
  const [added, setAdded] = useState(false);
  const [error, setError] = useState("");

  async function onClick() {
    setPending(true);
    setError("");
    try {
      await addToCart(slug, 1);
      setAdded(true);
      await refresh();
      toast.show({
        title: name ? `«${name.length > 40 ? `${name.slice(0, 40)}…` : name}» в корзине` : "Товар в корзине",
        action: { href: "/cart", label: "Корзина" },
      });
      window.setTimeout(() => setAdded(false), 1600);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Не удалось добавить товар");
    } finally {
      setPending(false);
    }
  }

  const stateClass = added
    ? "bg-success text-white"
    : "bg-brand text-white shadow-card hover:bg-brand-hover hover:shadow-lift";

  return (
    <div>
      <button
        type="button"
        className={`${baseClass} ${stateClass} ${className ?? ""}`}
        onClick={() => void onClick()}
        disabled={pending}
      >
        {pending ? (
          <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" aria-hidden="true" />
        ) : (
          <Icon name={added ? "check" : "cart"} className="h-[18px] w-[18px]" strokeWidth={added ? 2.5 : 1.9} />
        )}
        {pending ? "Добавляем…" : added ? "Добавлено" : "В корзину"}
      </button>
      {error ? (
        <p className="mt-2 text-sm text-danger" role="alert">
          {error}
        </p>
      ) : null}
    </div>
  );
}
