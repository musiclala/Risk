const STYLES: Record<string, string> = {
  new: "bg-brand text-white ring-brand",
  in_progress: "bg-brand-50 text-brand ring-brand-100",
  closed: "bg-success-50 text-success ring-success/20",
};

export function StatusBadge({ status, label }: { status: string; label: string }) {
  return (
    <span
      className={`inline-flex min-h-6 items-center gap-1.5 rounded-full px-2.5 text-xs font-semibold ring-1 ring-inset ${
        STYLES[status] ?? "bg-background text-muted ring-border"
      }`}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-current" aria-hidden="true" />
      {label}
    </span>
  );
}
