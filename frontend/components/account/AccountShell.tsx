"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

import { AccountNav } from "@/components/account/AccountNav";
import { useAuth } from "@/components/AuthProvider";

export function AccountShell({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !user) router.replace("/login");
  }, [loading, user, router]);

  if (loading || !user) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6" aria-busy="true">
        <div className="h-8 w-48 animate-pulse rounded-lg bg-surface" />
        <div className="mt-6 h-40 animate-pulse rounded-2xl bg-surface" />
        <span className="sr-only">Загрузка…</span>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:grid lg:grid-cols-[260px_minmax(0,1fr)] lg:gap-8 lg:py-10">
      <AccountNav />
      <div className="min-w-0">{children}</div>
    </div>
  );
}
