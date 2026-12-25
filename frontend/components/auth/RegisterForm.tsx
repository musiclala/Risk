"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";

import { FieldError, fieldClass, primaryButtonClass } from "@/components/auth/fields";
import { registerAccount } from "@/lib/auth";
import { ApiError } from "@/lib/api";

export function RegisterForm() {
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);
  const [pending, setPending] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setPending(true);
    const data = new FormData(event.currentTarget);
    try {
      await registerAccount({
        email: String(data.get("email") || ""),
        password: String(data.get("password") || ""),
        full_name: String(data.get("full_name") || ""),
        phone: String(data.get("phone") || ""),
        consent: data.get("consent") === "on",
      });
      setDone(true);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Не удалось зарегистрироваться");
    } finally {
      setPending(false);
    }
  }

  if (done) {
    return (
      <section className="mx-4 my-6 rounded-3xl border border-border/70 bg-surface p-6 shadow-card sm:mx-auto sm:my-12 sm:max-w-md sm:p-8">
        <h1 className="text-2xl font-bold tracking-tight text-brand">Проверьте почту</h1>
        <p className="mt-3 text-sm leading-6">
          Мы отправили ссылку для подтверждения email. После перехода по ней можно войти в кабинет.
        </p>
      </section>
    );
  }

  return (
    <form onSubmit={onSubmit} className="mx-4 my-6 space-y-4 rounded-3xl border border-border/70 bg-surface p-6 shadow-card sm:mx-auto sm:my-12 sm:max-w-md sm:p-8">
      <h1 className="text-2xl font-bold tracking-tight text-brand">Регистрация</h1>
      <p className="!mt-1.5 text-sm text-muted">Заявки будут сохраняться в кабинете, данные подставятся автоматически.</p>
      <label className="block text-sm font-medium text-foreground/80">
        ФИО
        <input className={`${fieldClass} mt-1.5`} name="full_name" autoComplete="name" required />
      </label>
      <label className="block text-sm font-medium text-foreground/80">
        Email
        <input className={`${fieldClass} mt-1.5`} name="email" type="email" autoComplete="email" required />
      </label>
      <label className="block text-sm font-medium text-foreground/80">
        Телефон
        <input className={`${fieldClass} mt-1.5`} name="phone" type="tel" autoComplete="tel" required />
      </label>
      <label className="block text-sm font-medium text-foreground/80">
        Пароль (от 10 символов)
        <input
          className={`${fieldClass} mt-1.5`}
          name="password"
          type="password"
          autoComplete="new-password"
          minLength={10}
          required
        />
      </label>
      <label className="flex min-h-11 cursor-pointer items-start gap-3 rounded-xl bg-background/70 p-3 text-sm leading-6 text-foreground/80">
        <input className="mt-0.5 h-5 w-5 shrink-0 cursor-pointer accent-brand" name="consent" type="checkbox" required />
        <span>
          Согласен на обработку персональных данных согласно{" "}
          <Link href="/privacy" className="font-medium text-brand underline decoration-brand-200 underline-offset-4 hover:decoration-brand">
            политике
          </Link>
        </span>
      </label>
      <FieldError message={error} />
      <button className={primaryButtonClass} type="submit" disabled={pending}>
        {pending ? "Отправляем…" : "Зарегистрироваться"}
      </button>
      <p className="text-sm">
        Уже есть аккаунт?{" "}
        <Link href="/login" className="font-medium text-brand underline decoration-brand-200 underline-offset-4 hover:decoration-brand">
          Войти
        </Link>
      </p>
    </form>
  );
}
