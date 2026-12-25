"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";

import { FieldError, fieldClass, primaryButtonClass } from "@/components/auth/fields";
import { Icon } from "@/components/ui/Icon";
import { button } from "@/components/ui/styles";
import { ApiError } from "@/lib/api";
import { sendCallback, sendFeedback } from "@/lib/cart";

type Kind = "feedback" | "callback";

export function ContactForm({ kind }: { kind: Kind }) {
  const [error, setError] = useState("");
  const [done, setDone] = useState("");
  const [pending, setPending] = useState(false);
  const title = kind === "feedback" ? "Обратная связь" : "Заказать звонок";

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    const data = new FormData(event.currentTarget);
    if (!data.get("consent")) {
      setError("Нужно согласие на обработку персональных данных");
      return;
    }
    setPending(true);
    try {
      if (kind === "feedback") {
        const result = await sendFeedback({
          name: String(data.get("name") || ""),
          email: String(data.get("email") || ""),
          phone: String(data.get("phone") || ""),
          message: String(data.get("message") || ""),
          consent: true,
          website: String(data.get("website") || ""),
        });
        setDone(result.detail);
      } else {
        const result = await sendCallback({
          name: String(data.get("name") || ""),
          phone: String(data.get("phone") || ""),
          comment: String(data.get("comment") || ""),
          consent: true,
          website: String(data.get("website") || ""),
        });
        setDone(result.detail);
      }
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Не удалось отправить форму");
    } finally {
      setPending(false);
    }
  }

  if (done) {
    return (
      <section className="mx-4 my-6 rounded-3xl border border-border/70 bg-surface p-6 text-center shadow-card sm:mx-auto sm:my-12 sm:max-w-md sm:p-10">
        <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-success-50 text-success">
          <Icon name="check" className="h-8 w-8" strokeWidth={2.5} />
        </span>
        <h1 className="mt-5 text-2xl font-bold tracking-tight text-brand">{title}</h1>
        <p className="mt-3 text-sm leading-6 text-muted">{done}</p>
        <Link href="/catalog" className={`${button.secondary} mt-6`}>
          Вернуться в каталог
        </Link>
      </section>
    );
  }

  return (
    <section className="mx-auto grid max-w-5xl gap-6 px-4 py-6 sm:px-6 lg:grid-cols-[minmax(0,1fr)_320px] lg:items-start lg:py-12">
      <form onSubmit={onSubmit} className="space-y-4 rounded-3xl border border-border/70 bg-surface p-6 shadow-card sm:p-8">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-brand sm:text-3xl">{title}</h1>
          <p className="mt-1.5 text-sm text-muted">
            {kind === "feedback" ? "Вопрос, пожелание или претензия — ответим на почту." : "Оставьте номер — перезвоним в рабочее время."}
          </p>
        </div>
        <label className="block text-sm font-medium text-foreground/80">
          Имя
          <input className={`${fieldClass} mt-1.5`} name="name" required />
        </label>
        {kind === "feedback" ? (
          <label className="block text-sm font-medium text-foreground/80">
            Email
            <input className={`${fieldClass} mt-1.5`} name="email" type="email" required />
          </label>
        ) : null}
        <label className="block text-sm font-medium text-foreground/80">
          Телефон
          <input className={`${fieldClass} mt-1.5`} name="phone" type="tel" autoComplete="tel" required={kind === "callback"} />
        </label>
        <label className="block text-sm font-medium text-foreground/80">
          {kind === "feedback" ? "Сообщение" : "Комментарий"}
          <textarea
            className={`${fieldClass} mt-1.5 min-h-28 py-3`}
            name={kind === "feedback" ? "message" : "comment"}
            required={kind === "feedback"}
          />
        </label>
        <label className="flex min-h-11 cursor-pointer items-start gap-3 rounded-xl bg-background/70 p-3 text-sm leading-6 text-foreground/80">
          <input name="consent" type="checkbox" className="mt-0.5 h-5 w-5 shrink-0 cursor-pointer accent-brand" />
          <span>
            Согласен на обработку персональных данных.{" "}
            <Link href="/privacy" className="font-medium text-brand underline decoration-brand-200 underline-offset-4 hover:decoration-brand">
              Политика
            </Link>
            .
          </span>
        </label>
        <input className="hidden" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" />
        <FieldError message={error} />
        <button className={`${primaryButtonClass} min-h-12 text-base`} type="submit" disabled={pending}>
          {pending ? "Отправляем…" : "Отправить"}
        </button>
      </form>
      <aside className="rounded-3xl bg-brand p-6 text-white shadow-card">
        <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/10 text-white">
          <Icon name={kind === "feedback" ? "chat" : "phone"} className="h-6 w-6" />
        </span>
        <h2 className="mt-4 text-lg font-bold">{kind === "feedback" ? "Есть вопрос?" : "Поможем с выбором"}</h2>
        <p className="mt-2 text-sm leading-6 text-white/75">
          Подберём товары под задачу, предложим аналоги и соберём всю заявку.
        </p>
        <Link href="/catalog" className="mt-5 inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-white hover:underline">
          Перейти в каталог
          <Icon name="arrowRight" className="h-4 w-4" />
        </Link>
      </aside>
    </section>
  );
}
