import Link from "next/link";

import { SITE_NAME, SITE_TAGLINE } from "@/lib/nav";

export function Logo({ onClick, compact = false }: { onClick?: () => void; compact?: boolean }) {
  return (
    <Link href="/" className="group flex min-h-11 shrink-0 items-center gap-2.5" onClick={onClick}>
      <span
        aria-hidden="true"
        className="flex h-9 w-9 items-center justify-center rounded-xl bg-white text-lg font-black text-brand shadow-card transition-transform group-hover:-rotate-6"
      >
        Р
      </span>
      <span className="flex flex-col leading-none">
        <span className="text-lg font-bold tracking-tight">{SITE_NAME}</span>
        {compact ? null : <span className="mt-1 hidden text-[11px] font-medium text-white/60 xl:block">{SITE_TAGLINE}</span>}
      </span>
    </Link>
  );
}
