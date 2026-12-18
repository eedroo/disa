"use client";

import { useState, type ReactNode } from "react";

type Filter = { key: string; label: string; values: string[] };

/**
 * Filters for select fields marked `filter: true` in src/config/items.ts.
 * Cards are rendered on the server; this only hides those that do not match
 * (each card wrapper carries data-<key> attributes).
 */
export function ItemFilters({ filters, allLabel, children }: { filters: Filter[]; allLabel: string; children: ReactNode }) {
  const [active, setActive] = useState<Record<string, string>>({});
  const css = Object.entries(active)
    .filter(([, v]) => v)
    .map(([k, v]) => `[data-filter-scope] li[data-item]:not([data-f-${k}="${v.replace(/["\\]/g, "\\$&")}"]){display:none}`)
    .join("");

  return (
    <div data-filter-scope>
      {filters.length > 0 && (
        <div className="mb-10 space-y-4">
          {filters.map((f) => (
            <div key={f.key} role="group" aria-label={f.label} className="flex flex-wrap items-center gap-2">
              <span className="mr-2 text-xs uppercase tracking-[0.18em] text-muted">{f.label}</span>
              {["", ...f.values].map((v) => {
                const on = (active[f.key] ?? "") === v;
                return (
                  <button
                    key={v || "all"}
                    type="button"
                    aria-pressed={on}
                    onClick={() => setActive((a) => ({ ...a, [f.key]: v }))}
                    className={`rounded-full border px-4 py-1.5 text-sm transition ${on ? "border-ink bg-ink text-paper" : "border-line hover:border-ink/40"}`}
                  >
                    {v || allLabel}
                  </button>
                );
              })}
            </div>
          ))}
        </div>
      )}
      {css && <style>{css}</style>}
      {children}
    </div>
  );
}
