"use client";

import { FormEvent, useState } from "react";

import { AccountShell } from "@/components/account/AccountShell";
import { FieldError, fieldClass, primaryButtonClass } from "@/components/auth/fields";
import { changePassword } from "@/lib/auth";
import { ApiError } from "@/lib/api";

export default function PasswordPage() {
  const [error, setError] = useState("");
  const [ok, setOk] = useState("");
  const [pending, setPending] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setOk("");
    setPending(true);
    const data = new FormData(event.currentTarget);
    try {
      await changePassword({
        current_password: String(data.get("current_password") || ""),
        new_password: String(data.get("new_password") || ""),
      });
      event.currentTarget.reset();
      setOk("Пароль изменён");
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Не удалось сменить пароль");
    } finally {
      setPending(false);
    }
  }

  return (
    <AccountShell>
      <h1 className="text-2xl font-bold tracking-tight text-brand">Смена пароля</h1>
      <form onSubmit={onSubmit} className="mt-6 max-w-lg space-y-4 rounded-2xl border border-border/70 bg-surface p-5 shadow-card sm:p-6">
        <label className="block text-sm font-medium text-foreground/80">
          Текущий пароль
          <input className={`${fieldClass} mt-1.5`} name="current_password" type="password" required />
        </label>
        <label className="block text-sm font-medium text-foreground/80">
          Новый пароль
          <input className={`${fieldClass} mt-1.5`} name="new_password" type="password" minLength={10} required />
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
