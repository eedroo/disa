import Link from "next/link";
import type { Metadata } from "next";
import { items as itemConfig } from "@/config/items";
import { ItemCard } from "@/components/site/ItemCard";
import { ItemFilters } from "@/components/site/ItemFilters";
import { PageHero } from "@/components/site/PageHero";
import { filterOptions, getCollections, getPublishedItems } from "@/lib/items";
import { pageMetadata } from "@/lib/seo";
import { getTexts } from "@/lib/texts";

/*
 * Works index. The URL comes from this folder's name: if you change
 * items.basePath in src/config/items.ts, rename src/app/(site)/works too.
 */
export async function generateMetadata(): Promise<Metadata> {
  const { seo } = await getTexts("works");
  return pageMetadata({ title: seo.title, description: seo.description, path: itemConfig.basePath });
}

export default async function WorksPage() {
  const [t, list, collections] = await Promise.all([getTexts("works"), getPublishedItems(), getCollections()]);
  const filters = filterOptions(list).map(({ field, values }) => ({ key: field.key, label: field.label, values }));

  return (
    <>
      <PageHero eyebrow={t.hero.eyebrow} title={t.hero.title} text={t.hero.text} image={t.hero.image} />
      <section className="section">
        <div className="container-site">
          {collections.length > 0 && (
            <nav aria-label={itemConfig.collections.plural} className="mb-8 flex flex-wrap gap-2">
              <span className="rounded-full border border-ink bg-ink px-4 py-1.5 text-sm text-paper">{t.filters.all}</span>
              {collections.map((c) => (
                <Link key={c.id} href={`${itemConfig.collections.basePath}/${c.slug}`} className="rounded-full border border-line px-4 py-1.5 text-sm transition hover:border-ink/40">
                  {c.title}
                </Link>
              ))}
            </nav>
          )}
          {list.length === 0 ? (
            <p className="body-copy py-16 text-center text-muted">{t.empty}</p>
          ) : (
            <ItemFilters filters={filters} allLabel={t.filters.all}>
              <ul className="grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
                {list.map((item, i) => (
                  <li
                    key={item.id}
                    data-item
                    {...Object.fromEntries(filters.map((f) => [`data-f-${f.key}`, String(item.fields[f.key] ?? "")]))}
                  >
                    <ItemCard item={item} priority={i < 3} />
                  </li>
                ))}
              </ul>
            </ItemFilters>
          )}
        </div>
      </section>
    </>
  );
}
