"use client";

import Link from "next/link";

import { EmptyState } from "@/components/ui/EmptyState";
import { button } from "@/components/ui/styles";

export default function Error({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <section className="mx-auto max-w-xl px-4 py-16">
      <EmptyState
        icon="alert"
        title="Не удалось загрузить страницу"
        text="Проверьте соединение с сервером и попробуйте ещё раз."
        action={
          <>
            <button type="button" className={button.primary} onClick={() => reset()}>
              Повторить
            </button>
            <Link href="/" className={button.secondary}>
              На главную
            </Link>
          </>
        }
      />
    </section>
  );
}
