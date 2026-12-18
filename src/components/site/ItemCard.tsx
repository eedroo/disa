import Image from "next/image";
import Link from "next/link";
import { items as itemConfig } from "@/config/items";
import { isGif } from "@/lib/images";
import { cardBadge, cardLine, type Item } from "@/lib/items";

/** Grid card: cover image, optional status label, title and the fields marked showOnCard. */
export function ItemCard({ item, sizes = "(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw", priority }: { item: Item; sizes?: string; priority?: boolean }) {
  const cover = item.images[0];
  const badge = cardBadge(item);
  const line = cardLine(item);
  return (
    <Link href={`${itemConfig.basePath}/${item.slug}`} className="group block">
      <div className="relative aspect-[4/5] overflow-hidden bg-line">
        {cover ? (
          <Image
            src={cover.url}
            alt={cover.alt || item.title}
            fill
            sizes={sizes}
            priority={priority}
            unoptimized={isGif(cover.url)}
            className="object-cover transition-transform duration-700 group-hover:scale-[1.03]"
          />
        ) : (
          <div className="flex size-full items-center justify-center bg-gradient-to-br from-accent-soft to-line text-xs uppercase tracking-[0.2em] text-ink/35">
            No image
          </div>
        )}
        {badge && <span className="absolute left-3 top-3 bg-paper/90 px-2.5 py-1 text-[0.625rem] uppercase tracking-[0.18em]">{badge}</span>}
      </div>
      <div className="mt-4">
        <h3 className="h3 transition group-hover:text-accent">{item.title}</h3>
        {line && <p className="mt-1 text-sm text-muted">{line}</p>}
      </div>
    </Link>
  );
}

export function ItemGridStatic({ list, className = "" }: { list: Item[]; className?: string }) {
  return (
    <ul className={`grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3 ${className}`}>
      {list.map((item, i) => (
        <li key={item.id} data-reveal>
          <ItemCard item={item} priority={i < 3} />
        </li>
      ))}
    </ul>
  );
}
