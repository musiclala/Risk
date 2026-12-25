"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { FormEvent, useState } from "react";

import { FieldError, fieldClass, primaryButtonClass } from "@/components/auth/fields";
import { confirmPasswordReset } from "@/lib/auth";
import { ApiError } from "@/lib/api";

export function ResetPasswordForm() {
  const params = useSearchParams();
  const router = useRouter();
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setPending(true);
    const data = new FormData(event.currentTarget);
    try {
      await confirmPasswordReset({
        uid: params.get("uid") || "",
        token: params.get("token") || "",
        password: String(data.get("password") || ""),
      });
      router.push("/login");
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Не удалось обновить пароль");
    } finally {
      setPending(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="mx-4 my-6 space-y-4 rounded-3xl border border-border/70 bg-surface p-6 shadow-card sm:mx-auto sm:my-12 sm:max-w-md sm:p-8">
      <h1 className="text-2xl font-bold tracking-tight text-brand">Новый пароль</h1>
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
      <FieldError message={error} />
      <button className={primaryButtonClass} type="submit" disabled={pending}>
        {pending ? "Сохраняем…" : "Сохранить пароль"}
      </button>
    </form>
  );
}
