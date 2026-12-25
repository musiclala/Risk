"use client";

import { FormEvent, useEffect, useState } from "react";

import { AccountShell } from "@/components/account/AccountShell";
import { FieldError, fieldClass, primaryButtonClass } from "@/components/auth/fields";
import { createAddress, deleteAddress, fetchAddresses, type Address } from "@/lib/auth";
import { ApiError } from "@/lib/api";

export default function AddressesPage() {
  const [items, setItems] = useState<Address[]>([]);
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  async function load() {
    try {
      setItems(await fetchAddresses());
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Не удалось загрузить адреса");
    }
  }

  useEffect(() => {
    void load();
  }, []);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setPending(true);
    const data = new FormData(event.currentTarget);
    try {
      await createAddress({
        title: String(data.get("title") || ""),
        city: String(data.get("city") || ""),
        line: String(data.get("line") || ""),
        postal_code: String(data.get("postal_code") || ""),
        is_default: data.get("is_default") === "on",
      });
      event.currentTarget.reset();
      await load();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Не удалось добавить адрес");
    } finally {
      setPending(false);
    }
  }

  return (
    <AccountShell>
      <h1 className="text-2xl font-bold tracking-tight text-brand">Адреса</h1>
      <ul className="mt-4 space-y-3">
        {items.length === 0 ? <li className="text-sm text-foreground/70">Пока нет сохранённых адресов.</li> : null}
        {items.map((item) => (
          <li key={item.id} className="rounded-2xl border border-border/70 bg-surface p-4 shadow-card">
            <p className="font-medium">
              {item.title || "Адрес"} {item.is_default ? "· основной" : ""}
            </p>
            <p className="mt-1 text-sm">
              {item.postal_code} {item.city}, {item.line}
            </p>
            <button
              type="button"
              className="mt-2 text-sm font-medium text-brand underline decoration-brand-200 underline-offset-4 hover:decoration-brand"
              onClick={async () => {
                await deleteAddress(item.id);
                await load();
              }}
            >
              Удалить
            </button>
          </li>
        ))}
      </ul>
      <form onSubmit={onSubmit} className="mt-8 max-w-lg space-y-4 rounded-2xl border border-border/70 bg-surface p-5 shadow-card sm:p-6">
        <h2 className="text-lg font-bold text-brand">Новый адрес</h2>
        <label className="block text-sm font-medium text-foreground/80">
          Название
          <input className={`${fieldClass} mt-1.5`} name="title" placeholder="Офис" />
        </label>
        <label className="block text-sm font-medium text-foreground/80">
          Город
          <input className={`${fieldClass} mt-1.5`} name="city" required />
        </label>
        <label className="block text-sm font-medium text-foreground/80">
          Улица, дом
          <input className={`${fieldClass} mt-1.5`} name="line" required />
        </label>
        <label className="block text-sm font-medium text-foreground/80">
          Индекс
          <input className={`${fieldClass} mt-1.5`} name="postal_code" />
        </label>
        <label className="flex min-h-11 items-center gap-2 text-sm">
          <input name="is_default" type="checkbox" className="mt-0.5 h-5 w-5 shrink-0 cursor-pointer accent-brand" />
          Сделать основным
        </label>
        <FieldError message={error} />
        <button className={`${primaryButtonClass} sm:w-auto`} type="submit" disabled={pending}>
          Добавить
        </button>
      </form>
    </AccountShell>
  );
}
