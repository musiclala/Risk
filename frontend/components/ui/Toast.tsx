"use client";

import Link from "next/link";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";

import { Icon } from "@/components/ui/Icon";

type Toast = { id: number; title: string; action?: { href: string; label: string } };
type ToastApi = { show: (toast: Omit<Toast, "id">) => void };

const ToastContext = createContext<ToastApi | null>(null);

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toast, setToast] = useState<Toast | null>(null);
  const timer = useRef<number | undefined>(undefined);

  const show = useCallback((next: Omit<Toast, "id">) => {
    window.clearTimeout(timer.current);
    setToast({ ...next, id: Date.now() });
    timer.current = window.setTimeout(() => setToast(null), 3200);
  }, []);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const value = useMemo(() => ({ show }), [show]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-20 z-[70] flex justify-center px-4 lg:bottom-6 lg:justify-end lg:px-6">
        {toast ? (
          <div
            key={toast.id}
            role="status"
            className="pointer-events-auto flex w-full max-w-sm items-center gap-3 rounded-2xl bg-brand-900 px-4 py-3 text-sm text-white shadow-pop animate-slide-up"
          >
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-success text-white">
              <Icon name="check" className="h-4 w-4" strokeWidth={2.5} />
            </span>
            <span className="flex-1 font-medium">{toast.title}</span>
            {toast.action ? (
              <Link
                href={toast.action.href}
                className="inline-flex min-h-9 shrink-0 items-center rounded-lg bg-white/10 px-3 font-semibold text-white transition hover:bg-white/20"
                onClick={() => setToast(null)}
              >
                {toast.action.label}
              </Link>
            ) : null}
          </div>
        ) : null}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast(): ToastApi {
  return useContext(ToastContext) ?? { show: () => undefined };
}
