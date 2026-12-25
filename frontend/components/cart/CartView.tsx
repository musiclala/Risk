"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

import { useCart } from "@/components/cart/CartProvider";
import { Steps } from "@/components/cart/Steps";
import { ProductImage } from "@/components/catalog/ProductCard";
import { EmptyState } from "@/components/ui/EmptyState";
import { Icon } from "@/components/ui/Icon";
import { button } from "@/components/ui/styles";
import { ApiError } from "@/lib/api";
import { browserMediaUrl } from "@/lib/catalog";
import { fetchCart, removeCartItem, updateCartItem, type Cart } from "@/lib/cart";
import { positions } from "@/lib/plural";

const stepButton =
  "inline-flex min-h-10 min-w-10 items-center justify-center rounded-lg text-brand transition hover:bg-brand-50 disabled:text-foreground/25 disabled:hover:bg-transparent";

function CartSkeleton() {
  return (
    <div className="space-y-3" aria-hidden="true">
      {[0, 1, 2].map((key) => (
        <div key={key} className="flex gap-4 rounded-2xl border border-border/70 bg-surface p-4">
          <div className="h-20 w-20 animate-pulse rounded-xl bg-background" />
          <div className="flex-1 space-y-2 py-1">
            <div className="h-4 w-3/4 animate-pulse rounded bg-background" />
            <div className="h-3 w-1/3 animate-pulse rounded bg-background" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function CartView() {
  const { refresh } = useCart();
  const [cart, setCart] = useState<Cart | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState<number | null>(null);

  async function load() {
    try {
      setCart(await fetchCart());
      await refresh();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Не удалось открыть корзину");
    }
  }

  useEffect(() => {
    void load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function change(id: number, quantity: number) {
    setError("");
    setBusy(id);
    try {
      setCart(await updateCartItem(id, quantity));
      await refresh();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Не удалось изменить количество");
    } finally {
      setBusy(null);
    }
  }

  async function remove(id: number) {
    setBusy(id);
    try {
      setCart(await removeCartItem(id));
      await refresh();
    } finally {
      setBusy(null);
    }
  }

  return (
    <section className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:py-10">
      <Steps current={0} />
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-brand sm:text-3xl">Корзина</h1>
          {cart ? (
            <p className="mt-1.5 text-sm text-muted">
              {positions(cart.items.length)} · {cart.count} шт.
            </p>
          ) : null}
        </div>
        {cart && cart.items.length > 0 ? (
          <Link href="/catalog" className="inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-brand hover:underline">
            <Icon name="chevronLeft" className="h-4 w-4" />
            Продолжить покупки
          </Link>
        ) : null}
      </div>

      {error ? (
        <p className="mb-4 flex items-center gap-2 rounded-xl bg-danger-50 px-4 py-3 text-sm text-danger" role="alert">
          <Icon name="alert" className="h-4 w-4 shrink-0" />
          {error}
        </p>
      ) : null}

      {!cart ? (
        error ? null : <CartSkeleton />
      ) : cart.items.length === 0 ? (
        <EmptyState
          icon="cart"
          title="Корзина пуста"
          text="Добавьте товары из каталога — потом отправите одну заявку, и менеджер свяжется с вами."
          action={
            <Link href="/catalog" className={button.primary}>
              Перейти в каталог
            </Link>
          }
        />
      ) : (
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px] lg:items-start">
          <ul className="space-y-3">
            {cart.items.map((item) => (
              <li
                key={item.id}
                className={`flex gap-4 rounded-2xl border border-border/70 bg-surface p-3 shadow-card transition sm:p-4 ${
                  busy === item.id ? "opacity-60" : ""
                }`}
              >
                <Link
                  href={`/product/${item.slug}`}
                  className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-white p-1.5 ring-1 ring-inset ring-border/70 sm:h-24 sm:w-24"
                  tabIndex={-1}
                  aria-hidden="true"
                >
                  <ProductImage src={browserMediaUrl(item.image_url)} alt="" className="[&_span]:hidden" />
                </Link>
                <div className="flex min-w-0 flex-1 flex-col">
                  <div className="flex items-start gap-2">
                    <Link
                      href={`/product/${item.slug}`}
                      className="line-clamp-2 flex-1 text-sm font-medium leading-5 text-foreground transition hover:text-brand sm:text-[15px]"
                    >
                      {item.name}
                    </Link>
                    <button
                      type="button"
                      aria-label={`Удалить ${item.name}`}
                      className="inline-flex min-h-10 min-w-10 shrink-0 items-center justify-center rounded-lg text-foreground/40 transition hover:bg-danger-50 hover:text-danger"
                      onClick={() => void remove(item.id)}
                    >
                      <Icon name="trash" className="h-[18px] w-[18px]" />
                    </button>
                  </div>
                  {item.vendor_code ? <p className="mt-0.5 text-xs text-muted">Арт. {item.vendor_code}</p> : null}
                  <div className="mt-auto flex flex-wrap items-center gap-3 pt-3">
                    <div className="flex items-center rounded-xl border border-border bg-surface">
                      <button
                        type="button"
                        aria-label="Меньше"
                        className={stepButton}
                        disabled={item.quantity <= 1 || busy === item.id}
                        onClick={() => void change(item.id, item.quantity - 1)}
                      >
                        <Icon name="minus" className="h-4 w-4" />
                      </button>
                      <label className="sr-only" htmlFor={`qty-${item.id}`}>
                        Количество
                      </label>
                      <input
                        id={`qty-${item.id}`}
                        key={`${item.id}-${item.quantity}`}
                        className="min-h-10 w-12 border-x border-border bg-transparent text-center text-sm font-semibold tabular-nums outline-none [appearance:textfield] focus:bg-brand-50 [&::-webkit-inner-spin-button]:appearance-none"
                        type="number"
                        min={1}
                        max={999}
                        defaultValue={item.quantity}
                        onBlur={(event) => {
                          const quantity = Number(event.target.value);
                          if (Number.isFinite(quantity) && quantity !== item.quantity) void change(item.id, quantity);
                        }}
                        onKeyDown={(event) => {
                          if (event.key === "Enter") event.currentTarget.blur();
                        }}
                      />
                      <button
                        type="button"
                        aria-label="Больше"
                        className={stepButton}
                        disabled={item.quantity >= 999 || busy === item.id}
                        onClick={() => void change(item.id, item.quantity + 1)}
                      >
                        <Icon name="plus" className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>
              </li>
            ))}
          </ul>

          <aside className="rounded-3xl border border-border/70 bg-surface p-5 shadow-card lg:sticky lg:top-24 sm:p-6">
            <h2 className="text-lg font-bold text-brand">Ваша заявка</h2>
            <dl className="mt-4 space-y-2.5 text-sm">
              <div className="flex justify-between">
                <dt className="text-muted">Позиций</dt>
                <dd className="font-semibold tabular-nums">{cart.items.length}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-muted">Всего штук</dt>
                <dd className="font-semibold tabular-nums">{cart.count}</dd>
              </div>
            </dl>
            <Link href="/checkout" className={`${button.primary} mt-5 min-h-12 w-full text-base`}>
              Оформить заявку
              <Icon name="arrowRight" className="h-4 w-4" />
            </Link>
            <p className="mt-4 flex gap-2 text-xs leading-5 text-muted">
              <Icon name="shield" className="h-4 w-4 shrink-0 text-brand" />
              Оплаты на сайте нет. Менеджер свяжется с вами, уточнит наличие и согласует доставку.
            </p>
          </aside>
        </div>
      )}
    </section>
  );
}
