"use client";

import Link from "next/link";
import { FormEvent, useEffect, useRef, useState } from "react";

import { FieldError, fieldClass, primaryButtonClass } from "@/components/auth/fields";
import { useAuth } from "@/components/AuthProvider";
import { useCart } from "@/components/cart/CartProvider";
import { Steps } from "@/components/cart/Steps";
import { Icon, type IconName } from "@/components/ui/Icon";
import { button, link } from "@/components/ui/styles";
import { ApiError } from "@/lib/api";
import { placeOrder, type ShopOrder } from "@/lib/cart";

export function CheckoutForm() {
  const { user } = useAuth();
  const { refresh } = useCart();
  const idempotencyKey = useRef(
    typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID() : `order-${Date.now()}`,
  );
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  const [order, setOrder] = useState<ShopOrder | null>(null);
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [company, setCompany] = useState("");

  useEffect(() => {
    if (!user) return;
    setFullName((value) => value || user.full_name);
    setPhone((value) => value || user.phone);
    setEmail((value) => value || user.email);
    setCompany((value) => value || user.company);
  }, [user]);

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
      const created = await placeOrder(
        {
          full_name: String(data.get("full_name") || ""),
          phone: String(data.get("phone") || ""),
          email: String(data.get("email") || ""),
          company: String(data.get("company") || ""),
          address: String(data.get("address") || ""),
          comment: String(data.get("comment") || ""),
          consent: true,
        },
        idempotencyKey.current,
      );
      setOrder(created);
      await refresh();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Не удалось отправить заявку");
    } finally {
      setPending(false);
    }
  }

  const labelClass = "block text-sm font-medium text-foreground/80";
  const sectionClass = "rounded-3xl border border-border/70 bg-surface p-5 shadow-card sm:p-6";
  const legend = "mb-4 flex items-center gap-2.5 text-base font-bold text-brand";
  const legendIcon = "flex h-8 w-8 items-center justify-center rounded-lg bg-brand-50 text-brand";

  if (order) {
    return (
      <section className="mx-auto max-w-2xl px-4 py-6 sm:px-6 lg:py-10">
        <Steps current={2} />
        <div className="rounded-3xl border border-border/70 bg-surface p-6 text-center shadow-card sm:p-10">
          <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-success-50 text-success">
            <Icon name="check" className="h-8 w-8" strokeWidth={2.5} />
          </span>
          <h1 className="mt-5 text-2xl font-bold tracking-tight text-brand">Заявка {order.number} принята</h1>
          <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-muted">
            Мы свяжемся с вами, чтобы уточнить наличие и доставку. Оплаты на сайте нет. Копия письма ушла на {order.email}.
          </p>
          <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
            {user ? (
              <Link href={`/account/orders/${order.id}`} className={button.primary}>
                Открыть в кабинете
              </Link>
            ) : null}
            <Link href="/catalog" className={button.secondary}>
              Вернуться в каталог
            </Link>
          </div>
          {user ? null : (
            <p className="mt-6 text-sm text-muted">
              <Link href="/login" className={link}>
                Войдите
              </Link>
              , чтобы следующие заявки сохранялись в кабинете. Эта заявка к аккаунту не привяжется.
            </p>
          )}
        </div>
      </section>
    );
  }

  return (
    <section className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:py-10">
      <Steps current={1} />
      <div className="mb-6">
        <h1 className="text-2xl font-bold tracking-tight text-brand sm:text-3xl">Заявка</h1>
        <p className="mt-1.5 text-sm text-muted">Без оплаты на сайте.</p>
      </div>
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px] lg:items-start">
        <form onSubmit={onSubmit} className="space-y-4">
          {!user ? (
            <p className="flex flex-wrap items-center gap-x-1.5 rounded-2xl bg-brand-50 px-4 py-3 text-sm text-brand">
              <Icon name="user" className="h-4 w-4" />
              <Link href="/login" className={link}>
                Войти
              </Link>
              или оформить как гость.
            </p>
          ) : null}
          <fieldset className={sectionClass}>
            <legend className="sr-only">Контакты</legend>
            <p className={legend} aria-hidden="true">
              <span className={legendIcon}>
                <Icon name="user" className="h-4 w-4" />
              </span>
              Контакты
            </p>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className={`${labelClass} sm:col-span-2`}>
                ФИО
                <input className={`${fieldClass} mt-1.5`} name="full_name" autoComplete="name" value={fullName} onChange={(event) => setFullName(event.target.value)} required />
              </label>
              <label className={labelClass}>
                Телефон
                <input className={`${fieldClass} mt-1.5`} name="phone" type="tel" autoComplete="tel" value={phone} onChange={(event) => setPhone(event.target.value)} required />
              </label>
              <label className={labelClass}>
                Email
                <input className={`${fieldClass} mt-1.5`} name="email" type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} required />
              </label>
            </div>
          </fieldset>

          <fieldset className={sectionClass}>
            <legend className="sr-only">Компания и доставка</legend>
            <p className={legend} aria-hidden="true">
              <span className={legendIcon}>
                <Icon name="truck" className="h-4 w-4" />
              </span>
              Компания и доставка
            </p>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className={labelClass}>
                Компания
                <input className={`${fieldClass} mt-1.5`} name="company" autoComplete="organization" placeholder="Необязательно" value={company} onChange={(event) => setCompany(event.target.value)} />
              </label>
              <label className={labelClass}>
                Адрес
                <input className={`${fieldClass} mt-1.5`} name="address" autoComplete="street-address" placeholder="Город, улица, дом" />
              </label>
              <label className={`${labelClass} sm:col-span-2`}>
                Комментарий
                <textarea className={`${fieldClass} mt-1.5 min-h-28 py-3`} name="comment" placeholder="Удобное время звонка, пожелания по товарам" />
              </label>
            </div>
          </fieldset>

          <label className="flex min-h-11 cursor-pointer items-start gap-3 rounded-2xl border border-border/70 bg-surface p-4 text-sm leading-6 text-foreground/80">
            <input className="mt-0.5 h-5 w-5 shrink-0 cursor-pointer accent-brand" name="consent" type="checkbox" />
            <span>
              Согласен на обработку персональных данных.{" "}
              <Link href="/privacy" className={link}>
                Политика
              </Link>{" "}
              и{" "}
              <Link href="/consent" className={link}>
                согласие
              </Link>
              .
            </span>
          </label>
          <FieldError message={error} />
          <button className={`${primaryButtonClass} min-h-12 text-base sm:w-auto sm:px-8`} type="submit" disabled={pending}>
            {pending ? "Отправляем…" : "Отправить заявку"}
          </button>
        </form>

        <aside className="rounded-3xl border border-border/70 bg-surface p-5 shadow-card sm:p-6 lg:sticky lg:top-24">
          <h2 className="text-lg font-bold text-brand">Что будет дальше</h2>
          <ol className="mt-4 space-y-4">
            {[
              ["send", "Заявка уйдёт менеджеру", "Состав корзины и контакты придут на почту"],
              ["phone", "Мы перезвоним", "Уточним наличие, предложим аналоги, если нужно"],
              ["truck", "Согласуем доставку", "Сроки и адрес обсудим по телефону"],
            ].map(([icon, title, text]) => (
              <li key={title} className="flex gap-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand">
                  <Icon name={icon as IconName} className="h-4 w-4" />
                </span>
                <span>
                  <span className="block text-sm font-semibold">{title}</span>
                  <span className="block text-xs leading-5 text-muted">{text}</span>
                </span>
              </li>
            ))}
          </ol>
          <Link href="/cart" className="mt-5 inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-brand hover:underline">
            <Icon name="chevronLeft" className="h-4 w-4" />
            Вернуться в корзину
          </Link>
        </aside>
      </div>
    </section>
  );
}
