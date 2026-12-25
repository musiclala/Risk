"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";

import { useAuth } from "@/components/AuthProvider";
import { useCart } from "@/components/cart/CartProvider";
import { confirmEmail } from "@/lib/auth";
import { ApiError } from "@/lib/api";

export function ConfirmEmailView() {
  const params = useSearchParams();
  const router = useRouter();
  const { setUser } = useAuth();
  const { refresh } = useCart();
  const [error, setError] = useState("");

  useEffect(() => {
    const uid = params.get("uid");
    const token = params.get("token");
    if (!uid || !token) {
      setError("В ссылке нет кода подтверждения");
      return;
    }
    confirmEmail({ uid, token })
      .then(async (user) => {
        setUser(user);
        await refresh();
        router.replace("/account");
      })
      .catch((err) => {
        setError(err instanceof ApiError ? err.message : "Ссылка недействительна");
      });
  }, [params, refresh, router, setUser]);

  return (
    <section className="mx-4 my-6 rounded-3xl border border-border/70 bg-surface p-6 shadow-card sm:mx-auto sm:my-12 sm:max-w-md sm:p-8">
      <h1 className="text-2xl font-bold tracking-tight text-brand">Подтверждение email</h1>
      {error ? (
        <p className="mt-4 text-sm text-danger">
          {error}.{" "}
          <Link href="/login" className="underline">
            Ко входу
          </Link>
        </p>
      ) : (
        <p className="mt-4 text-sm">Подтверждаем…</p>
      )}
    </section>
  );
}
