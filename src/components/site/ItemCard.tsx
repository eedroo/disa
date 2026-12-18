import Link from "next/link";
import type { CSSProperties } from "react";
import { items as itemConfig } from "@/config/items";
import { Artwork, artworkWidth } from "@/components/disa/Artwork";
import { cardBadge, cardLine, type Item } from "@/lib/items";

/**
 * DS ArtworkCard: the work in its original proportion, then "Title · year"
 * in caption, and the "Unavailable" label only when it applies. No shadow, no overlay.
 */
export function ItemCard({
  item,
  sizes = "(min-width: 1024px) 50vw, 100vw",
  priority,
  className = "",
  style,
  maxVh = 80,
}: {
  item: Item;
  sizes?: string;
  priority?: boolean;
  className?: string;
  style?: CSSProperties;
  maxVh?: number;
}) {
  const badge = cardBadge(item);
  const line = cardLine(item);
  return (
    <Link href={`${itemConfig.basePath}/${item.slug}`} className={`group block ${className}`} style={{ ...artworkWidth(item, maxVh), ...style }}>
      <Artwork item={item} sizes={sizes} priority={priority} hover />
      <span className="mt-3 flex flex-wrap items-baseline gap-x-2 gap-y-1 text-sm leading-[1.45] text-subtle">
        <span className="text-ink decoration-1 underline-offset-4 group-hover:underline">{item.title}</span>
        {line && <span>· {line}</span>}
        {badge && <span className="status-label ml-auto">{badge}</span>}
      </span>
    </Link>
  );
}

/** Small grid used by "Continue exploring" (DS: Related Works use the medium card). */
export function ItemGridStatic({ list, className = "" }: { list: Item[]; className?: string }) {
  return (
    <ul className={`grid items-end gap-x-6 gap-y-16 sm:grid-cols-2 lg:grid-cols-3 lg:gap-x-10 ${className}`}>
      {list.map((item) => (
        <li key={item.id} data-reveal>
          <ItemCard item={item} sizes="(min-width: 1024px) 30vw, (min-width: 600px) 50vw, 100vw" maxVh={60} />
        </li>
      ))}
    </ul>
  );
}
