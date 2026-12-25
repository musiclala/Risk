"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";

import { useAuth } from "@/components/AuthProvider";
import { useCart } from "@/components/cart/CartProvider";
import { SearchField } from "@/components/catalog/SearchField";
import { MegaMenu } from "@/components/nav/MegaMenu";
import { Icon } from "@/components/ui/Icon";
import { Logo } from "@/components/ui/Logo";
import { groupHref, type CatalogGroup } from "@/lib/catalogGroups";
import { NAV_LINKS } from "@/lib/nav";
import { EMPTY_SETTINGS, telHref, type PublicSettings } from "@/lib/settings";

const iconButton =
  "relative inline-flex min-h-11 min-w-11 items-center justify-center rounded-xl transition hover:bg-white/10";

function useLockScroll(locked: boolean) {
  useEffect(() => {
    if (!locked) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, [locked]);
}

export function Header({
  settings = EMPTY_SETTINGS,
  groups = [],
}: {
  settings?: PublicSettings;
  groups?: CatalogGroup[];
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [catalogOpen, setCatalogOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { user, logout } = useAuth();
  const { count } = useCart();
  const accountLabel = user ? user.full_name.split(" ")[0] || user.email : "Войти";
  const closeCatalog = useCallback(() => setCatalogOpen(false), []);
  const closeMenu = useCallback(() => setMenuOpen(false), []);

  useLockScroll(menuOpen);

  useEffect(() => {
    if (!catalogOpen) return;
    function onOutside(event: Event) {
      const target = event.target;
      if (!(target instanceof Element)) return;
      if (target.closest("[data-mega-panel], [data-mega-toggle], [data-mega-backdrop]")) return;
      setCatalogOpen(false);
    }
    document.addEventListener("pointerdown", onOutside);
    document.addEventListener("focusin", onOutside);
    return () => {
      document.removeEventListener("pointerdown", onOutside);
      document.removeEventListener("focusin", onOutside);
    };
  }, [catalogOpen]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <>
      <div className="hidden bg-brand-900 text-xs text-white/70 lg:block">
        <div className="mx-auto flex h-9 max-w-7xl items-center gap-6 px-6">
          <p className="flex items-center gap-2">
            <Icon name="tag" className="h-3.5 w-3.5 text-brand-200" />
            Оргтехника и канцелярия для офиса
          </p>
          <nav className="ml-auto flex items-center gap-5" aria-label="Основное меню">
            {NAV_LINKS.map((link) => (
              <Link key={link.href} href={link.href} className="inline-flex min-h-9 items-center transition hover:text-white">
                {link.label}
              </Link>
            ))}
          </nav>
          {settings.phone ? (
            <a href={telHref(settings.phone)} className="inline-flex min-h-9 items-center gap-1.5 font-semibold text-white">
              <Icon name="phone" className="h-3.5 w-3.5" />
              {settings.phone}
            </a>
          ) : null}
          <Link
            href="/callback"
            className="inline-flex min-h-7 items-center rounded-lg bg-white/10 px-3 font-medium text-white transition hover:bg-white/20"
          >
            Заказать звонок
          </Link>
        </div>
      </div>

      {catalogOpen ? (
        <button
          type="button"
          aria-label="Закрыть каталог"
          data-mega-backdrop
          className="fixed inset-0 z-40 hidden cursor-default bg-brand-900/40 backdrop-blur-[2px] animate-fade-in lg:block"
          onClick={closeCatalog}
        />
      ) : null}

      <header
        className={`sticky top-0 z-50 bg-brand text-white transition-shadow ${scrolled ? "shadow-lift" : ""}`}
      >
        <div
          className={`relative mx-auto flex max-w-7xl items-center gap-2 px-3 transition-[height] sm:px-6 lg:gap-4 ${
            scrolled ? "h-14 lg:h-16" : "h-16 lg:h-[76px]"
          }`}
        >
          <button
            type="button"
            className={`${iconButton} lg:hidden`}
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
            aria-label={menuOpen ? "Закрыть меню" : "Открыть меню"}
            onClick={() => setMenuOpen((value) => !value)}
          >
            <Icon name={menuOpen ? "close" : "menu"} className="h-6 w-6" />
          </button>

          <Logo />

          <button
            type="button"
            aria-expanded={catalogOpen}
            aria-controls="mega-menu"
            data-mega-toggle
            onClick={() => setCatalogOpen((value) => !value)}
            className={`ml-2 hidden min-h-11 shrink-0 items-center gap-2 rounded-xl px-4 text-sm font-semibold transition lg:inline-flex ${
              catalogOpen ? "bg-brand-100 text-brand" : "bg-white text-brand hover:bg-brand-50"
            }`}
          >
            <Icon name={catalogOpen ? "close" : "grid"} className="h-[18px] w-[18px]" />
            Каталог товаров
          </button>

          <SearchField
            id="header-search"
            placeholder="Поиск по названию или артикулу"
            className="hidden flex-1 lg:block"
            inputClassName="h-11 w-full min-h-11 rounded-xl border-0 bg-white text-sm text-foreground outline-none ring-4 ring-transparent transition focus:ring-white/25"
          />

          <div className="ml-auto flex items-center gap-0.5 lg:ml-0 lg:gap-1">
            <button
              type="button"
              className={`${iconButton} lg:hidden`}
              aria-label="Поиск"
              aria-expanded={searchOpen}
              onClick={() => setSearchOpen((value) => !value)}
            >
              <Icon name={searchOpen ? "close" : "search"} className="h-6 w-6" />
            </button>
            <Link
              href={user ? "/account" : "/login"}
              className="hidden min-h-11 flex-col items-center justify-center rounded-xl px-3 text-[11px] font-medium text-white/85 transition hover:bg-white/10 hover:text-white lg:inline-flex"
            >
              <Icon name="user" className="h-[22px] w-[22px]" />
              <span className="mt-0.5 max-w-24 truncate">{accountLabel}</span>
            </Link>
            {user ? (
              <button
                type="button"
                className="hidden min-h-11 flex-col items-center justify-center rounded-xl px-3 text-[11px] font-medium text-white/85 transition hover:bg-white/10 hover:text-white lg:inline-flex"
                onClick={() => void logout()}
              >
                <Icon name="logout" className="h-[22px] w-[22px]" />
                <span className="mt-0.5">Выйти</span>
              </button>
            ) : null}
            <Link
              href="/cart"
              className={`${iconButton} lg:flex-col lg:px-3 lg:text-[11px] lg:font-medium lg:text-white/85 lg:hover:text-white`}
              aria-label="Корзина"
            >
              <Icon name="cart" className="h-6 w-6 lg:h-[22px] lg:w-[22px]" />
              <span className="mt-0.5 hidden lg:block" aria-hidden="true">
                Корзина
              </span>
              {count > 0 ? (
                <span
                  key={count}
                  className="absolute right-0.5 top-0.5 min-w-5 rounded-full bg-white px-1.5 text-center text-[11px] font-bold leading-5 text-brand ring-2 ring-brand animate-pop lg:right-2"
                >
                  {count > 99 ? "99+" : count}
                </span>
              ) : null}
            </Link>
          </div>
        </div>

        {catalogOpen ? <MegaMenu groups={groups} onClose={closeCatalog} /> : null}

        {searchOpen ? (
          <div className="border-t border-white/10 bg-brand px-3 pb-3 pt-2 animate-fade-in lg:hidden">
            <SearchField
              id="mobile-search"
              autoFocus
              placeholder="Название или артикул"
              inputClassName="h-12 w-full min-h-12 rounded-xl bg-white text-base text-foreground outline-none"
            />
          </div>
        ) : null}
      </header>

      {menuOpen ? (
        <MobileMenu groups={groups} settings={settings} onClose={closeMenu} accountLabel={accountLabel} />
      ) : null}
    </>
  );
}

function MobileMenu({
  groups,
  settings,
  onClose,
  accountLabel,
}: {
  groups: CatalogGroup[];
  settings: PublicSettings;
  onClose: () => void;
  accountLabel: string;
}) {
  const { user, logout } = useAuth();

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") onClose();
    }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);

  const row = "flex min-h-12 items-center gap-3 rounded-xl px-3 text-base font-medium text-foreground transition hover:bg-brand-50";

  return (
    <div className="fixed inset-0 z-[60] lg:hidden">
      <button
        type="button"
        aria-label="Закрыть меню"
        className="absolute inset-0 bg-brand-900/50 animate-fade-in"
        onClick={onClose}
        tabIndex={-1}
      />
      <nav
        id="mobile-menu"
        aria-label="Мобильное меню"
        className="absolute inset-y-0 left-0 flex w-[88%] max-w-sm flex-col bg-surface shadow-pop animate-slide-in-left"
      >
        <div className="flex items-center justify-between bg-brand px-4 py-3 text-white">
          <Logo onClick={onClose} compact />
          <button type="button" className={iconButton} aria-label="Закрыть" onClick={onClose}>
            <Icon name="close" className="h-6 w-6" />
          </button>
        </div>

        <div className="thin-scrollbar flex-1 overflow-y-auto px-3 py-4">
          <Link
            href={user ? "/account" : "/login"}
            onClick={onClose}
            className="mb-4 flex min-h-14 items-center gap-3 rounded-2xl bg-brand-50 px-3"
          >
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand text-white">
              <Icon name="user" />
            </span>
            <span className="flex flex-col">
              <span className="text-base font-semibold text-brand">{user ? accountLabel : "Войти"}</span>
              <span className="text-xs text-muted">{user ? "Личный кабинет" : "Заказы и адреса в кабинете"}</span>
            </span>
          </Link>

          {groups.length > 0 ? (
            <>
              <p className="px-3 pb-1 text-xs font-semibold uppercase tracking-wider text-muted">Каталог</p>
              <ul className="mb-4">
                {groups.map((group) => (
                  <li key={group.id}>
                    <Link href={groupHref(group.id)} onClick={onClose} className={row}>
                      <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-50 text-brand">
                        <Icon name={group.icon} className="h-[18px] w-[18px]" />
                      </span>
                      <span className="flex-1 text-[15px]">{group.name}</span>
                      <Icon name="chevronRight" className="h-4 w-4 text-foreground/25" />
                    </Link>
                  </li>
                ))}
              </ul>
            </>
          ) : null}

          <p className="px-3 pb-1 text-xs font-semibold uppercase tracking-wider text-muted">Покупателям</p>
          <ul className="flex flex-col">
            {NAV_LINKS.map((link) => (
              <li key={link.href}>
                <Link href={link.href} className={row} onClick={onClose}>
                  {link.label}
                </Link>
              </li>
            ))}
            {user ? null : (
              <li>
                <Link href="/login" className={row} onClick={onClose}>
                  Войти
                </Link>
              </li>
            )}
            {user ? (
              <li>
                <button
                  type="button"
                  className={`${row} w-full`}
                  onClick={() => {
                    onClose();
                    void logout();
                  }}
                >
                  Выйти
                </button>
              </li>
            ) : null}
          </ul>
        </div>

        <div className="space-y-2 border-t border-border p-3 pb-safe">
          {settings.phone ? (
            <a
              href={telHref(settings.phone)}
              className="flex min-h-12 items-center justify-center gap-2 rounded-xl border border-border text-base font-semibold text-brand"
            >
              <Icon name="phone" className="h-4 w-4" />
              {settings.phone}
            </a>
          ) : null}
          <Link
            href="/callback"
            onClick={onClose}
            className="flex min-h-12 items-center justify-center rounded-xl bg-brand text-base font-semibold text-white"
          >
            Заказать звонок
          </Link>
        </div>
      </nav>
    </div>
  );
}
