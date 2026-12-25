"use client";

import Link from "next/link";

import { ACCOUNT_LINKS } from "@/components/account/AccountNav";
import { AccountShell } from "@/components/account/AccountShell";
import { useAuth } from "@/components/AuthProvider";
import { Icon } from "@/components/ui/Icon";
import { button } from "@/components/ui/styles";

export default function AccountPage() {
  const { user } = useAuth();
  const firstName = user?.full_name.split(" ")[0];
  return (
    <AccountShell>
      <div className="relative overflow-hidden rounded-3xl bg-brand p-6 text-white shadow-card sm:p-8">
        <div aria-hidden="true" className="pointer-events-none absolute -right-16 -top-20 h-64 w-64 rounded-full bg-white/10 blur-3xl" />
        <p className="relative text-sm text-white/70">Личный кабинет</p>
        <h1 className="relative mt-1 text-2xl font-bold tracking-tight sm:text-3xl">
          {firstName ? `Здравствуйте, ${firstName}` : "Кабинет"}
        </h1>
        <p className="relative mt-2 text-sm text-white/75">{user?.full_name || user?.email}</p>
        <div className="relative mt-6 flex flex-wrap gap-3">
          <Link href="/catalog" className={button.light}>
            <Icon name="grid" className="h-4 w-4" />
            В каталог
          </Link>
          <Link href="/account/orders" className={button.outlineLight}>
            Мои заказы
          </Link>
        </div>
      </div>
      <ul className="mt-6 grid gap-3 sm:grid-cols-2">
        {ACCOUNT_LINKS.filter((link) => link.href !== "/account").map((link) => (
          <li key={link.href}>
            <Link
              href={link.href}
              className="group flex items-center gap-4 rounded-2xl border border-border/70 bg-surface p-4 shadow-card transition hover:-translate-y-0.5 hover:border-brand-200 hover:shadow-lift"
            >
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand transition group-hover:bg-brand group-hover:text-white">
                <Icon name={link.icon} />
              </span>
              <span className="flex-1">
                <span className="block font-semibold text-brand">{link.label}</span>
                <span className="block text-sm text-muted">{link.hint}</span>
              </span>
              <Icon name="chevronRight" className="h-4 w-4 text-foreground/25 transition group-hover:translate-x-0.5 group-hover:text-brand" />
            </Link>
          </li>
        ))}
      </ul>
    </AccountShell>
  );
}
