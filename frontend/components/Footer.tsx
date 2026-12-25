import Link from "next/link";

import { Icon, type IconName } from "@/components/ui/Icon";
import { Logo } from "@/components/ui/Logo";
import { groupHref, type CatalogGroup } from "@/lib/catalogGroups";
import { LEGAL_LINKS, NAV_LINKS, SITE_NAME } from "@/lib/nav";
import { EMPTY_SETTINGS, telHref, type PublicSettings } from "@/lib/settings";

const heading = "text-xs font-semibold uppercase tracking-wider text-white/50";
const linkClass = "inline-flex min-h-9 items-center text-sm text-white/80 transition hover:text-white";

function Contact({ href, icon, label, external }: { href: string; icon: IconName; label: string; external?: boolean }) {
  return (
    <li>
      <a
        href={href}
        className="group inline-flex min-h-11 items-center gap-3 text-sm text-white/85 transition hover:text-white"
        {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      >
        <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/10 transition group-hover:bg-white/20">
          <Icon name={icon} className="h-4 w-4" />
        </span>
        {label}
      </a>
    </li>
  );
}

export function Footer({ settings = EMPTY_SETTINGS, groups = [] }: { settings?: PublicSettings; groups?: CatalogGroup[] }) {
  const year = new Date().getFullYear();
  return (
    <footer className="mt-auto bg-brand text-white">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-6 lg:grid-cols-[1.2fr_2fr_1fr_1.2fr]">
        <div>
          <Logo />
          <p className="mt-4 max-w-xs text-sm leading-6 text-white/70">
            Оргтехника, канцелярия и товары для офиса. Собираете корзину — менеджер уточняет наличие и условия доставки.
          </p>
          <Link
            href="/callback"
            className="mt-6 inline-flex min-h-11 items-center gap-2 rounded-xl bg-white px-5 text-sm font-semibold text-brand transition hover:bg-brand-50"
          >
            <Icon name="phone" className="h-4 w-4" />
            Заказать звонок
          </Link>
        </div>

        {groups.length > 0 ? (
          <div>
            <p className={heading}>Каталог</p>
            <ul className="mt-3 grid grid-cols-1 gap-x-6 sm:grid-cols-2">
              {groups.map((group) => (
                <li key={group.id}>
                  <Link href={groupHref(group.id)} className={linkClass}>
                    {group.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ) : (
          <div />
        )}

        <div>
          <p className={heading}>Покупателям</p>
          <ul className="mt-3">
            {NAV_LINKS.map((link) => (
              <li key={link.href}>
                <Link href={link.href} className={linkClass}>
                  {link.label}
                </Link>
              </li>
            ))}
            <li>
              <Link href="/feedback" className={linkClass}>
                Обратная связь
              </Link>
            </li>
            <li>
              <Link href="/account" className={linkClass}>
                Личный кабинет
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <p className={heading}>Связаться</p>
          <ul className="mt-3 space-y-1">
            {settings.phone ? <Contact href={telHref(settings.phone)} icon="phone" label={settings.phone} /> : null}
            {settings.email ? <Contact href={`mailto:${settings.email}`} icon="mail" label={settings.email} /> : null}
            {settings.whatsapp_url ? <Contact href={settings.whatsapp_url} icon="chat" label="WhatsApp" external /> : null}
            {settings.telegram_url ? <Contact href={settings.telegram_url} icon="send" label="Telegram" external /> : null}
            <li>
              <Link href="/callback" className="group inline-flex min-h-11 items-center gap-3 text-sm text-white/85 transition hover:text-white">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/10 transition group-hover:bg-white/20">
                  <Icon name="clock" className="h-4 w-4" />
                </span>
                Перезвоним в рабочее время
              </Link>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-5 text-xs text-white/50 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <p>
            © {year} ООО «{SITE_NAME}»
          </p>
          <ul className="flex flex-wrap gap-x-5">
            {LEGAL_LINKS.map((link) => (
              <li key={link.href}>
                <Link href={link.href} className="inline-flex min-h-9 items-center transition hover:text-white">
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </footer>
  );
}
