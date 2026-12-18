import Link from "next/link";
import { items as itemConfig } from "@/config/items";
import { Artwork } from "@/components/disa/Artwork";
import type { Item } from "@/lib/items";

/** A work in its own proportion, with its title underneath, linking to the work (editorial pages). */
export function Plate({ item, sizes, className = "", tone = "text-subtle" }: { item: Item; sizes: string; className?: string; tone?: string }) {
  return (
    <Link href={`${itemConfig.basePath}/${item.slug}`} className={`group block ${className}`} aria-label={`${item.title}, view the work`}>
      <Artwork item={item} sizes={sizes} hover />
      <span className={`mt-3 flex flex-wrap gap-x-2 text-sm ${tone}`}>
        <span className="italic">{item.title}</span>
        {item.fields.year ? <span>· {String(item.fields.year)}</span> : null}
      </span>
    </Link>
  );
}
