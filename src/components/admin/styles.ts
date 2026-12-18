/** Shared class names (plain module, so server components can import them too). */
export const inputClass =
  "w-full rounded-md border border-ink/15 bg-white px-3.5 py-2.5 text-sm text-ink outline-none transition placeholder:text-ink/35 focus:border-accent focus:ring-2 focus:ring-accent/40";

export const buttonClass = {
  primary: "inline-flex min-h-10 items-center justify-center gap-2 rounded-md bg-ink px-4 text-sm font-medium text-paper transition hover:bg-ink-soft disabled:opacity-50",
  secondary: "inline-flex min-h-10 items-center justify-center gap-2 rounded-md border border-ink/20 bg-white px-4 text-sm text-ink transition hover:border-ink/50 disabled:opacity-50",
  danger: "inline-flex min-h-10 items-center justify-center gap-2 rounded-md border border-red-800/30 bg-white px-4 text-sm text-red-800 transition hover:bg-red-50 disabled:opacity-50",
  ghost: "inline-flex min-h-9 items-center justify-center gap-1.5 rounded-md px-2.5 text-sm text-ink/70 transition hover:bg-ink/5 hover:text-ink disabled:opacity-30",
};
