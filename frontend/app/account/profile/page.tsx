"use client";

import { FormEvent, useState } from "react";

import { AccountShell } from "@/components/account/AccountShell";
import { FieldError, fieldClass, primaryButtonClass } from "@/components/auth/fields";
import { useAuth } from "@/components/AuthProvider";
import { patchMe } from "@/lib/auth";
import { ApiError } from "@/lib/api";

export default function ProfilePage() {
  const { user, setUser } = useAuth();
  const [error, setError] = useState("");
  const [ok, setOk] = useState("");
  const [pending, setPending] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!user) return;
    setError("");
    setOk("");
    setPending(true);
    const data = new FormData(event.currentTarget);
    try {
      const next = await patchMe({
        full_name: String(data.get("full_name") || ""),
        phone: String(data.get("phone") || ""),
        company: String(data.get("company") || ""),
        inn: String(data.get("inn") || ""),
        position: String(data.get("position") || ""),
      });
      setUser(next);
      setOk("Сохранено");
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Не удалось сохранить");
    } finally {
      setPending(false);
    }
  }

  return (
    <AccountShell>
      <h1 className="text-2xl font-bold tracking-tight text-brand">Профиль</h1>
      <form onSubmit={onSubmit} className="mt-6 max-w-lg space-y-4 rounded-2xl border border-border/70 bg-surface p-5 shadow-card sm:p-6">
        <label className="block text-sm font-medium text-foreground/80">
          ФИО
          <input className={`${fieldClass} mt-1.5`} name="full_name" defaultValue={user?.full_name} required />
        </label>
        <label className="block text-sm font-medium text-foreground/80">
          Email
          <input className={`${fieldClass} mt-1.5`} value={user?.email ?? ""} disabled />
        </label>
        <label className="block text-sm font-medium text-foreground/80">
          Телефон
          <input className={`${fieldClass} mt-1.5`} name="phone" defaultValue={user?.phone} />
        </label>
        <label className="block text-sm font-medium text-foreground/80">
          Компания
          <input className={`${fieldClass} mt-1.5`} name="company" defaultValue={user?.company} />
        </label>
        <label className="block text-sm font-medium text-foreground/80">
          ИНН
          <input className={`${fieldClass} mt-1.5`} name="inn" defaultValue={user?.inn} />
        </label>
        <label className="block text-sm font-medium text-foreground/80">
          Должность
          <input className={`${fieldClass} mt-1.5`} name="position" defaultValue={user?.position} />
        </label>
        <FieldError message={error} />
        {ok ? <p className="rounded-xl bg-success-50 px-3 py-2.5 text-sm font-medium text-success" role="status">{ok}</p> : null}
        <button className={`${primaryButtonClass} sm:w-auto`} type="submit" disabled={pending}>
          Сохранить
        </button>
      </form>
    </AccountShell>
  );
}
