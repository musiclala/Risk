"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

import { Icon } from "@/components/ui/Icon";

const STORAGE_KEY = "risk_cookie_ok";

export function CookieBanner() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    setOpen(window.localStorage.getItem(STORAGE_KEY) !== "1");
  }, []);

  if (!open) return null;

  return (
    <div
      className="fixed inset-x-3 bottom-[calc(4.5rem+env(safe-area-inset-bottom))] z-30 animate-slide-up sm:inset-x-auto sm:left-6 sm:max-w-md lg:bottom-6"
      role="dialog"
      aria-label="Файлы cookie"
    >
      <div className="flex items-start gap-3 rounded-2xl border border-border/70 bg-surface p-4 shadow-pop">
        <span className="hidden h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand sm:flex">
          <Icon name="shield" />
        </span>
        <div className="flex-1">
          <p className="text-sm leading-6 text-foreground/80">
            Сайт использует cookie, чтобы запомнить корзину и вход.{" "}
            <Link href="/privacy" className="font-medium text-brand underline underline-offset-4">
              Подробнее
            </Link>
          </p>
          <button
            type="button"
            className="mt-3 inline-flex min-h-10 items-center justify-center rounded-xl bg-brand px-5 text-sm font-semibold text-white transition hover:bg-brand-hover"
            onClick={() => {
              window.localStorage.setItem(STORAGE_KEY, "1");
              setOpen(false);
            }}
          >
            Понятно
          </button>
        </div>
      </div>
    </div>
  );
}
