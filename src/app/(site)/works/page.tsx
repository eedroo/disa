import Link from "next/link";
import type { Metadata } from "next";
import { items as itemConfig } from "@/config/items";
import { ClosingInvitation, CollectionHeader, WorksSequence } from "@/components/disa/WorksSequence";
import { TextLink } from "@/components/ui/TextLink";
import { getCollections, getPublishedItems } from "@/lib/items";
import { pageMetadata } from "@/lib/seo";
import { getTexts } from "@/lib/texts";

/*
 * Works — collections, then individual works (copy V1, 02 Works).
 * No filters, no sorting by availability (DS: not a shop).
 * The URL comes from this folder's name (items.basePath).
 */
export async function generateMetadata(): Promise<Metadata> {
  const { seo } = await getTexts("works");
  return pageMetadata({ title: seo.title, description: seo.description, path: itemConfig.basePath });
}

export default async function WorksPage() {
  const [t, list, collections] = await Promise.all([getTexts("works"), getPublishedItems(), getCollections()]);
  const grouped = collections.map((c) => ({ collection: c, items: list.filter((i) => i.collection?.id === c.id) })).filter((g) => g.items.length);
  const individual = list.filter((i) => !i.collection || !collections.some((c) => c.id === i.collection!.id));

  return (
    <>
      {/* 01 Introduction */}
      <header className="page-top grid gap-5 px-[var(--page-padding)]">
        <h1 className="t-display-l">{t.hero.title}</h1>
        <p className="t-statement max-w-[24em] text-[length:var(--fs-display-m)]">{t.hero.statement}</p>
        <p className="t-body-l text-muted">{t.hero.text}</p>
      </header>

      {list.length === 0 && <p className="t-body px-[var(--page-padding)] pt-24 text-muted">{t.empty}</p>}

      {/* 02 Collections */}
      {grouped.length > 0 && (
        <section className="px-[var(--page-padding)] pt-[var(--section-spacing)]" aria-labelledby="collections-title">
          <div className="grid gap-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-24" data-reveal>
            <div className="grid content-start gap-4">
              <h2 id="collections-title" className="t-display-m">
                {t.collections.title}
              </h2>
              {t.collections.paragraphs.map((p, i) => (
                <p key={i} className="t-body text-muted">
                  {p}
                </p>
              ))}
              <p>
                <TextLink href="#works-list">{t.collections.cta.label}</TextLink>
              </p>
            </div>
            <ul className="border-t border-line">
              {grouped.map(({ collection: c, items }) => (
                <li key={c.id} className="border-b border-line">
                  <Link href={`${itemConfig.collections.basePath}/${c.slug}`} className="group flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 py-6">
                    <span className="t-title decoration-1 underline-offset-[6px] group-hover:underline">{c.title}</span>
                    <span className="t-caption">
                      {items.length} {items.length === 1 ? "work" : "works"}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {/* 03–04 Each collection, then its works */}
      <div id="works-list">
        {grouped.map(({ collection: c, items }, gi) => (
          <section key={c.id} aria-label={c.title}>
            <CollectionHeader title={c.title} text={c.description || undefined}>
              <p>
                <TextLink href={`${itemConfig.collections.basePath}/${c.slug}`}>{t.collections.explore}</TextLink>
              </p>
            </CollectionHeader>
            <WorksSequence list={items} priorityFirst={gi === 0} />
          </section>
        ))}

        {/* 05 Individual works */}
        {individual.length > 0 && (
          <section aria-label={t.individual.title}>
            {grouped.length > 0 ? (
              <CollectionHeader id="individual-works" title={t.individual.title} text={t.individual.text} />
            ) : (
              <div className="pt-[var(--section-spacing)]" />
            )}
            <WorksSequence list={individual} priorityFirst={grouped.length === 0} />
          </section>
        )}
      </div>

      {/* 06 Closing invitation */}
      <ClosingInvitation title={t.closing.title} text={t.closing.text}>
        <TextLink href={t.closing.cta.href}>{t.closing.cta.label}</TextLink>
      </ClosingInvitation>
    </>
  );
}
