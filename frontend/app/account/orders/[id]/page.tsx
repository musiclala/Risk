"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import { AccountShell } from "@/components/account/AccountShell";
import { StatusBadge } from "@/components/account/StatusBadge";
import { useCart } from "@/components/cart/CartProvider";
import { Icon } from "@/components/ui/Icon";
import { button } from "@/components/ui/styles";
import { ApiError } from "@/lib/api";
import { fetchOrder, repeatOrder, type ShopOrder } from "@/lib/cart";
import { positions } from "@/lib/plural";

export default function OrderDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const { refresh } = useCart();
  const [order, setOrder] = useState<ShopOrder | null>(null);
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  useEffect(() => {
    fetchOrder(Number(params.id))
      .then(setOrder)
      .catch((err) => setError(err instanceof ApiError ? err.message : "Заявка не найдена"));
  }, [params.id]);

  async function repeat() {
    if (!order) return;
    setPending(true);
    try {
      await repeatOrder(order.id);
      await refresh();
      router.push("/cart");
    } finally {
      setPending(false);
    }
  }

  const contacts = order
    ? [
        { icon: "user" as const, value: order.full_name },
        { icon: "phone" as const, value: order.phone },
        { icon: "mail" as const, value: order.email },
        { icon: "clipboard" as const, value: order.company },
        { icon: "pin" as const, value: order.address },
      ].filter((item) => item.value)
    : [];

  return (
    <AccountShell>
      <Link href="/account/orders" className="inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-brand hover:underline">
        <Icon name="chevronLeft" className="h-4 w-4" />
        Все заявки
      </Link>
      {error ? <p className="mt-3 rounded-xl bg-danger-50 px-4 py-3 text-sm text-danger">{error}</p> : null}
      {order ? (
        <article className="mt-2">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <div className="flex flex-wrap items-center gap-3">
                <h1 className="text-2xl font-bold tracking-tight text-brand">№ {order.number}</h1>
                <StatusBadge status={order.status} label={order.status_label} />
              </div>
              <p className="mt-1.5 text-sm text-muted">
                {new Date(order.created_at).toLocaleString("ru-RU", { dateStyle: "long", timeStyle: "short" })}
              </p>
            </div>
            <button type="button" className={button.primary} onClick={() => void repeat()} disabled={pending}>
              <Icon name="refresh" className="h-4 w-4" />
              Повторить в корзину
            </button>
          </div>

          <div className="mt-6 grid gap-4 lg:grid-cols-[minmax(0,1fr)_300px] lg:items-start">
            <section className="rounded-2xl border border-border/70 bg-surface shadow-card">
              <h2 className="border-b border-border/70 px-4 py-3 text-sm font-semibold text-brand">
                Состав · {positions(order.items.length)}
              </h2>
              <ul className="divide-y divide-border/70">
                {order.items.map((item) => (
                  <li key={`${item.slug}-${item.name}`} className="flex flex-wrap items-center gap-3 px-4 py-3 text-sm">
                    <Link href={`/product/${item.slug}`} className="min-w-0 flex-1 font-medium hover:text-brand">
                      {item.name}
                      {item.vendor_code ? <span className="mt-0.5 block text-xs font-normal text-muted">Арт. {item.vendor_code}</span> : null}
                    </Link>
                    <span className="rounded-lg bg-background px-2 py-1 text-xs font-semibold tabular-nums">× {item.quantity}</span>
                  </li>
                ))}
              </ul>
            </section>

            <aside className="space-y-4">
              <section className="rounded-2xl border border-border/70 bg-surface p-4 shadow-card">
                <h2 className="text-sm font-semibold text-brand">Контакты</h2>
                <ul className="mt-3 space-y-2.5 text-sm">
                  {contacts.map((item) => (
                    <li key={item.icon} className="flex items-start gap-2.5">
                      <Icon name={item.icon} className="mt-0.5 h-4 w-4 shrink-0 text-muted" />
                      <span className="min-w-0 break-words">{item.value}</span>
                    </li>
                  ))}
                </ul>
              </section>
              {order.comment ? (
                <section className="rounded-2xl border border-border/70 bg-surface p-4 shadow-card">
                  <h2 className="text-sm font-semibold text-brand">Комментарий</h2>
                  <p className="mt-2 text-sm leading-6 text-foreground/80">{order.comment}</p>
                </section>
              ) : null}
            </aside>
          </div>
        </article>
      ) : null}
    </AccountShell>
  );
}
