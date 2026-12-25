"use client";

import { FormEvent, useState } from "react";

import { FieldError, fieldClass, primaryButtonClass } from "@/components/auth/fields";
import { requestPasswordReset } from "@/lib/auth";
import { ApiError } from "@/lib/api";

export function ForgotPasswordForm() {
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);
  const [pending, setPending] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setPending(true);
    const data = new FormData(event.currentTarget);
    try {
      await requestPasswordReset(String(data.get("email") || ""));
      setDone(true);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Не удалось отправить письмо");
    } finally {
      setPending(false);
    }
  }

  if (done) {
    return (
      <section className="mx-4 my-6 rounded-3xl border border-border/70 bg-surface p-6 shadow-card sm:mx-auto sm:my-12 sm:max-w-md sm:p-8">
        <h1 className="text-2xl font-bold tracking-tight text-brand">Письмо отправлено</h1>
        <p className="mt-3 text-sm leading-6">
          Если такой email есть в системе, на него уйдёт ссылка для сброса пароля.
        </p>
      </section>
    );
  }

  return (
    <form onSubmit={onSubmit} className="mx-4 my-6 space-y-4 rounded-3xl border border-border/70 bg-surface p-6 shadow-card sm:mx-auto sm:my-12 sm:max-w-md sm:p-8">
      <h1 className="text-2xl font-bold tracking-tight text-brand">Сброс пароля</h1>
      <label className="block text-sm font-medium text-foreground/80">
        Email
        <input className={`${fieldClass} mt-1.5`} name="email" type="email" autoComplete="email" required />
      </label>
      <FieldError message={error} />
      <button className={primaryButtonClass} type="submit" disabled={pending}>
        {pending ? "Отправляем…" : "Отправить ссылку"}
      </button>
    </form>
  );
}
