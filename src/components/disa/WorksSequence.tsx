import { ItemCard } from "@/components/site/ItemCard";
import type { Item } from "@/lib/items";

/** DS WorksGrid: one work per row, alternating large (left) and medium (right), slow vertical rhythm. */
export function WorksSequence({ list, priorityFirst }: { list: Item[]; priorityFirst?: boolean }) {
  return (
    <div className="works-seq px-[var(--page-padding)]">
      {list.map((item, i) => (
        <div key={item.id} data-reveal>
          <ItemCard item={item} priority={priorityFirst && i === 0} sizes="(min-width: 1024px) 58vw, (min-width: 600px) 75vw, 100vw" maxVh={78} />
        </div>
      ))}
    </div>
  );
}

/** DS CollectionHeader: a fine rule, the collection name and, if any, one line of introduction. */
export function CollectionHeader({ id, title, text, children }: { id?: string; title: string; text?: string; children?: React.ReactNode }) {
  return (
    <header id={id} className="mx-[var(--page-padding)] mb-16 mt-[var(--section-spacing)] grid max-w-[44em] gap-4 border-t border-line pt-8 lg:mb-24" data-reveal>
      <h2 className="t-display-m">{title}</h2>
      {text && <p className="text-muted">{text}</p>}
      {children}
    </header>
  );
}

/** Closing invitation shared by Works and collection pages. */
export function ClosingInvitation({ title, text, children }: { title: string; text: string; children: React.ReactNode }) {
  return (
    <section className="px-[var(--page-padding)] pt-[var(--section-spacing)]">
      <div className="grid max-w-[40rem] gap-5" data-reveal>
        <h2 className="t-display-m">{title}</h2>
        <p className="t-body text-muted">{text}</p>
        <p>{children}</p>
      </div>
    </section>
  );
}
