"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { useAuth } from "@/components/AuthProvider";
import { useCart } from "@/components/cart/CartProvider";
import { Icon, type IconName } from "@/components/ui/Icon";

type Tab = { href: string; label: string; icon: IconName; match: (path: string) => boolean };

export function MobileTabBar() {
  const pathname = usePathname() ?? "/";
  const { user } = useAuth();
  const { count } = useCart();

  const tabs: Tab[] = [
    { href: "/", label: "Главная", icon: "home", match: (path) => path === "/" },
    {
      href: "/catalog",
      label: "Каталог",
      icon: "grid",
      match: (path) => path.startsWith("/catalog") || path.startsWith("/product"),
    },
    { href: "/search", label: "Поиск", icon: "search", match: (path) => path.startsWith("/search") },
    { href: "/cart", label: "Корзина", icon: "cart", match: (path) => path.startsWith("/cart") || path.startsWith("/checkout") },
    {
      href: user ? "/account" : "/login",
      label: user ? "Кабинет" : "Войти",
      icon: "user",
      match: (path) => path.startsWith("/account") || path.startsWith("/login") || path.startsWith("/register"),
    },
  ];

  return (
    <nav
      aria-label="Быстрая навигация"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-surface/95 pb-safe shadow-[0_-4px_20px_rgb(17_57_99/0.08)] backdrop-blur lg:hidden"
    >
      <ul className="mx-auto grid max-w-lg grid-cols-5">
        {tabs.map((tab) => {
          const active = tab.match(pathname);
          return (
            <li key={tab.label}>
              <Link
                href={tab.href}
                aria-current={active ? "page" : undefined}
                className={`relative flex min-h-16 flex-col items-center justify-center gap-1 text-[11px] font-medium transition ${
                  active ? "text-brand" : "text-foreground/50"
                }`}
              >
                {active ? <span className="absolute top-0 h-0.5 w-8 rounded-full bg-brand" /> : null}
                <span className={`relative flex h-8 w-12 items-center justify-center rounded-full transition ${active ? "bg-brand-50" : ""}`}>
                  <Icon name={tab.icon} className="h-[22px] w-[22px]" strokeWidth={active ? 2 : 1.8} />
                  {tab.href === "/cart" && count > 0 ? (
                    <span className="absolute -right-0.5 -top-1 min-w-[18px] rounded-full bg-brand px-1 text-center text-[10px] font-bold leading-[18px] text-white">
                      {count > 99 ? "99+" : count}
                    </span>
                  ) : null}
                </span>
                {tab.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
