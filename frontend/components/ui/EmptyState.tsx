import type { ReactNode } from "react";

import { Icon, type IconName } from "@/components/ui/Icon";
import { card } from "@/components/ui/styles";

export function EmptyState({
  icon = "search",
  title,
  text,
  action,
  className = "",
}: {
  icon?: IconName;
  title: string;
  text?: ReactNode;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <div className={`${card} flex flex-col items-center px-6 py-12 text-center ${className}`}>
      <span className="flex h-16 w-16 items-center justify-center rounded-2xl bg-brand-50 text-brand">
        <Icon name={icon} className="h-8 w-8" strokeWidth={1.6} />
      </span>
      <h2 className="mt-5 text-lg font-semibold text-brand">{title}</h2>
      {text ? <p className="mt-2 max-w-md text-sm leading-6 text-muted">{text}</p> : null}
      {action ? <div className="mt-6 flex flex-wrap justify-center gap-3">{action}</div> : null}
    </div>
  );
}
