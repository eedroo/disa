"use client";

import Link from "next/link";
import { moveItem, setItemFlag } from "../../actions/content";
import { ActionButton, Badge } from "@/components/admin/ui";
import { items as itemConfig } from "@/config/items";
import type { AdminItemRow } from "@/lib/admin/queries";

export function ItemsTable({ rows }: { rows: AdminItemRow[] }) {
  return (
    <ul className="divide-y divide-ink/10 overflow-hidden rounded-xl border border-ink/10 bg-white shadow-sm">
      {rows.map((r, i) => (
        <li key={r.id} className="flex flex-wrap items-center gap-4 p-3 sm:flex-nowrap">
          <div className="size-16 shrink-0 overflow-hidden rounded-md bg-ink/5">
            {r.cover && <img src={r.cover} alt="" className="size-full object-cover" />}
          </div>
          <div className="min-w-0 flex-1">
            <Link href={`/admin/items/${r.id}`} className="font-medium hover:underline">
              {r.title}
            </Link>
            <p className="mt-0.5 text-xs text-ink/55">
              {itemConfig.collections.enabled && (r.collectionTitle ?? `No ${itemConfig.collections.singular.toLowerCase()}`)}
              {itemConfig.collections.enabled && " · "}
              {r.imageCount} image{r.imageCount === 1 ? "" : "s"} · updated {r.updatedAt}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {r.published ? <Badge tone="green">Published</Badge> : <Badge tone="grey">Draft</Badge>}
            {r.featured && <Badge tone="amber">Featured</Badge>}
          </div>
          <div className="flex items-center gap-1">
            <ActionButton action={() => setItemFlag(r.id, "published", !r.published)}>{r.published ? "Unpublish" : "Publish"}</ActionButton>
            <ActionButton action={() => setItemFlag(r.id, "featured", !r.featured)} title={r.featured ? "Remove from home" : "Feature on home"}>
              {r.featured ? "★" : "☆"}
            </ActionButton>
            <ActionButton action={() => moveItem(r.id, -1)} title="Move up">
              {i === 0 ? <span className="opacity-30">↑</span> : "↑"}
            </ActionButton>
            <ActionButton action={() => moveItem(r.id, 1)} title="Move down">
              {i === rows.length - 1 ? <span className="opacity-30">↓</span> : "↓"}
            </ActionButton>
            <Link href={`/admin/items/${r.id}`} className="ml-1 rounded-md px-2.5 py-1.5 text-sm text-ink/70 hover:bg-ink/5">
              Edit
            </Link>
          </div>
        </li>
      ))}
    </ul>
  );
}
