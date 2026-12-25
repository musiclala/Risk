"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";

import { FieldError, fieldClass, primaryButtonClass } from "@/components/auth/fields";
import { useAuth } from "@/components/AuthProvider";
import { useCart } from "@/components/cart/CartProvider";
import { loginAccount } from "@/lib/auth";
import { ApiError } from "@/lib/api";

export function LoginForm() {
  const router = useRouter();
  const { setUser } = useAuth();
  const { refresh } = useCart();
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setPending(true);
    const data = new FormData(event.currentTarget);
    try {
      const user = await loginAccount({
        email: String(data.get("email") || ""),
        password: String(data.get("password") || ""),
      });
      setUser(user);
      await refresh();
      router.push("/account");
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Не удалось войти");
    } finally {
      setPending(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="mx-4 my-6 space-y-4 rounded-3xl border border-border/70 bg-surface p-6 shadow-card sm:mx-auto sm:my-12 sm:max-w-md sm:p-8">
      <h1 className="text-2xl font-bold tracking-tight text-brand">Вход</h1>
      <p className="!mt-1.5 text-sm text-muted">История заявок, адреса и быстрый повтор заказа.</p>
      <label className="block text-sm font-medium text-foreground/80">
        Email
        <input className={`${fieldClass} mt-1.5`} name="email" type="email" autoComplete="email" required />
      </label>
      <label className="block text-sm font-medium text-foreground/80">
        Пароль
        <input
          className={`${fieldClass} mt-1.5`}
          name="password"
          type="password"
          autoComplete="current-password"
          required
        />
      </label>
      <FieldError message={error} />
      <button className={primaryButtonClass} type="submit" disabled={pending}>
        {pending ? "Входим…" : "Войти"}
      </button>
      <p className="flex flex-wrap items-center justify-center gap-x-1 border-t border-border/70 pt-4 text-sm">
        <Link href="/register" className="font-medium text-brand underline decoration-brand-200 underline-offset-4 hover:decoration-brand">
          Регистрация
        </Link>
        {" · "}
        <Link href="/forgot-password" className="font-medium text-brand underline decoration-brand-200 underline-offset-4 hover:decoration-brand">
          Забыли пароль
        </Link>
      </p>
    </form>
  );
}
