const buttonBase =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-xl px-5 text-sm font-semibold transition-all duration-150 active:scale-[0.98] disabled:pointer-events-none disabled:opacity-60";

export const button = {
  primary: `${buttonBase} bg-brand text-white shadow-card hover:bg-brand-hover hover:shadow-lift`,
  secondary: `${buttonBase} border border-border bg-surface text-brand hover:border-brand-200 hover:bg-brand-50`,
  ghost: `${buttonBase} text-brand hover:bg-brand-50`,
  light: `${buttonBase} bg-white text-brand hover:bg-brand-50`,
  outlineLight: `${buttonBase} border border-white/30 text-white hover:bg-white/10`,
};

export const field =
  "min-h-11 w-full rounded-xl border border-border bg-surface px-3.5 text-sm text-foreground shadow-[inset_0_1px_1px_rgb(17_57_99/0.04)] transition placeholder:text-foreground/40 hover:border-brand-200 focus:border-brand-400 focus:outline-none focus:ring-4 focus:ring-brand-100";

export const label = "block text-sm font-medium text-foreground/80";

export const card = "rounded-2xl border border-border/70 bg-surface shadow-card";

export const link = "font-medium text-brand underline decoration-brand-200 underline-offset-4 hover:decoration-brand";

export const container = "mx-auto w-full max-w-7xl px-4 sm:px-6";

export const checkbox =
  "mt-0.5 h-5 w-5 shrink-0 cursor-pointer rounded-md border-border accent-brand";
