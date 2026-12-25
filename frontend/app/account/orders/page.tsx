"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

import { AccountShell } from "@/components/account/AccountShell";
import { StatusBadge } from "@/components/account/StatusBadge";
import { EmptyState } from "@/components/ui/EmptyState";
import { Icon } from "@/components/ui/Icon";
import { button } from "@/components/ui/styles";
import { ApiError } from "@/lib/api";
import { fetchOrders, type ShopOrder } from "@/lib/cart";
import { positions } from "@/lib/plural";

export default function OrdersPage() {
  const [orders, setOrders] = useState<ShopOrder[] | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchOrders()
      .then(setOrders)
      .catch((err) => setError(err instanceof ApiError ? err.message : "Не удалось загрузить заявки"));
  }, []);

  return (
    <AccountShell>
      <h1 className="text-2xl font-bold tracking-tight text-brand">Заказы</h1>
      {error ? <p className="mt-3 rounded-xl bg-danger-50 px-4 py-3 text-sm text-danger">{error}</p> : null}
      {orders && orders.length === 0 ? (
        <EmptyState
          className="mt-6"
          icon="receipt"
          title="Заявок пока нет"
          text="Соберите корзину и отправьте заявку — она появится здесь."
          action={
            <Link href="/catalog" className={button.primary}>
              Перейти в каталог
            </Link>
          }
        />
      ) : null}
      {!orders && !error ? (
        <div className="mt-6 space-y-3" aria-hidden="true">
          {[0, 1, 2].map((key) => (
            <div key={key} className="h-20 animate-pulse rounded-2xl bg-surface" />
          ))}
        </div>
      ) : null}
      <ul className="mt-6 space-y-3">
        {(orders ?? []).map((order) => {
          const units = order.items.reduce((sum, item) => sum + item.quantity, 0);
          return (
            <li key={order.id}>
              <Link
                href={`/account/orders/${order.id}`}
                className="group flex items-center gap-4 rounded-2xl border border-border/70 bg-surface p-4 shadow-card transition hover:border-brand-200 hover:shadow-lift"
              >
                <span className="hidden h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand sm:flex">
                  <Icon name="receipt" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="flex flex-wrap items-center gap-2">
                    <span className="font-semibold text-brand">№ {order.number}</span>
                    <StatusBadge status={order.status} label={order.status_label} />
                  </span>
                  <span className="mt-1 block text-sm text-muted">
                    {new Date(order.created_at).toLocaleString("ru-RU", { dateStyle: "long", timeStyle: "short" })}
                    {" · "}
                    {positions(order.items.length)}, {units} шт.
                  </span>
                </span>
                <Icon name="chevronRight" className="h-4 w-4 text-foreground/25 transition group-hover:translate-x-0.5 group-hover:text-brand" />
              </Link>
            </li>
          );
        })}
      </ul>
    </AccountShell>
  );
}
