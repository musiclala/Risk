"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { useAuth } from "@/components/AuthProvider";
import { Icon, type IconName } from "@/components/ui/Icon";

export const ACCOUNT_LINKS: { href: string; label: string; icon: IconName; hint: string }[] = [
  { href: "/account", label: "Обзор", icon: "home", hint: "Главное в кабинете" },
  { href: "/account/orders", label: "Заказы", icon: "receipt", hint: "История заявок и повтор" },
  { href: "/account/profile", label: "Профиль", icon: "user", hint: "Контакты и компания" },
  { href: "/account/addresses", label: "Адреса", icon: "pin", hint: "Куда доставлять" },
  { href: "/account/password", label: "Пароль", icon: "lock", hint: "Смена пароля" },
];

export function AccountNav() {
  const pathname = usePathname();
  const { user, logout } = useAuth();
  return (
    <div className="mb-6 lg:mb-0">
      <div className="sticky top-24 rounded-2xl border border-border/70 bg-surface p-2 shadow-card">
        {user ? (
          <div className="mb-2 hidden items-center gap-3 rounded-xl bg-brand-50 p-3 lg:flex">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand text-base font-bold text-white">
              {(user.full_name || user.email).trim()[0]?.toUpperCase()}
            </span>
            <span className="min-w-0">
              <span className="block truncate text-sm font-semibold text-brand">{user.full_name || "Покупатель"}</span>
              <span className="block truncate text-xs text-muted">{user.email}</span>
            </span>
          </div>
        ) : null}
        <nav className="no-scrollbar flex gap-1 overflow-x-auto lg:flex-col" aria-label="Кабинет">
          {ACCOUNT_LINKS.map((link) => {
            const active = link.href === "/account" ? pathname === link.href : pathname?.startsWith(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                aria-current={active ? "page" : undefined}
                className={`inline-flex min-h-11 shrink-0 items-center gap-2.5 rounded-xl px-3 text-sm font-medium transition ${
                  active ? "bg-brand text-white shadow-card" : "text-foreground/75 hover:bg-brand-50 hover:text-brand"
                }`}
              >
                <Icon name={link.icon} className="h-[18px] w-[18px]" />
                {link.label}
              </Link>
            );
          })}
          <button
            type="button"
            className="hidden min-h-11 items-center gap-2.5 rounded-xl px-3 text-sm font-medium text-foreground/60 transition hover:bg-danger-50 hover:text-danger lg:inline-flex"
            onClick={() => void logout()}
          >
            <Icon name="logout" className="h-[18px] w-[18px]" />
            Выйти
          </button>
        </nav>
      </div>
    </div>
  );
}
