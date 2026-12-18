import Link from "next/link";
import { notFound } from "next/navigation";
import type { CSSProperties } from "react";
import type { Metadata } from "next";
import { items as itemConfig } from "@/config/items";
import { Artwork } from "@/components/disa/Artwork";
import { ItemGridStatic } from "@/components/site/ItemCard";
import { Paragraphs } from "@/components/ui/Paragraphs";
import { TextLink } from "@/components/ui/TextLink";
import { availability, getItem, getPublishedItems, type Item } from "@/lib/items";
import { pageMetadata } from "@/lib/seo";
import { getTexts } from "@/lib/texts";

type Props = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  return (await getPublishedItems()).map((i) => ({ slug: i.slug }));
}

const text = (item: Item, key: string) => {
  const v = item.fields[key];
  return v === null || v === undefined || v === "" ? null : String(v);
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const item = await getItem((await params).slug);
  if (!item) return {};
  const line = [text(item, "year"), text(item, "medium"), text(item, "dimensions")].filter(Boolean).join(" · ");
  return pageMetadata({
    title: `${item.title} — Disa`,
    description: item.summary || (line ? `${item.title}, ${line}. A painting by Disa.` : `${item.title}, a painting by Disa.`),
    path: `${itemConfig.basePath}/${item.slug}`,
    image: item.images[0]?.url,
  });
}

/* Placeholder works show two square details of the painting, like detail photographs. */
const DETAILS = [
  { x: 0.15, y: 0.2, size: 0.4 },
  { x: 0.5, y: 0.55, size: 0.35 },
];

/** Artwork Detail (copy V1, 03): the work, its information, availability, then other works. */
export default async function ItemPage({ params }: Props) {
  const { slug } = await params;
  const [item, all, t] = await Promise.all([getItem(slug), getPublishedItems(), getTexts("works")]);
  if (!item) notFound();

  const status = availability(item);
  const unavailable = status === "Unavailable";
  const state = unavailable ? t.item.unavailable : t.item.available;
  const rows = [
    { label: t.item.labels.medium, value: text(item, "medium") },
    { label: t.item.labels.dimensions, value: text(item, "dimensions") },
  ].filter((r) => r.value);
  const year = text(item, "year");

  // Related: the rest of the collection first, then other works (copy V1: prolong the visit).
  const others = all.filter((i) => i.id !== item.id);
  const sameCollection = item.collection ? others.filter((i) => i.collection?.id === item.collection!.id) : [];
  const related = [...sameCollection, ...others.filter((i) => !sameCollection.includes(i))].slice(0, 3);

  const details = item.images.length > 1 ? item.images.slice(1).map((_, i) => ({ index: i + 1 })) : item.art ? DETAILS.map((d) => ({ detail: d })) : [];
  const ratio = item.art ? `${item.art.ratio[0]} / ${item.art.ratio[1]}` : null;
  const enquireHref = `/contact?item=${encodeURIComponent(item.slug)}#message`;

  return (
    <>
      <section className="page-top grid items-start gap-12 px-[var(--page-padding)] lg:grid-cols-[minmax(0,7fr)_minmax(0,4fr)] lg:gap-24">
        {/* 01–02 The work */}
        <div className="justify-self-center" style={ratio ? ({ width: `min(100%, calc(82svh * ${ratio}))` } as CSSProperties) : { width: "100%" }}>
          <Artwork item={item} priority sizes="(min-width: 1024px) 60vw, 100vw" />
        </div>

        {/* 01 + 03 Information and availability */}
        <div className="grid max-w-[26em] gap-10 lg:sticky lg:top-[calc(var(--header-h)+40px)]">
          <Link href={itemConfig.basePath} className="t-label text-muted transition-colors hover:text-ink">
            ← {t.item.back}
          </Link>
          <div className="grid gap-2">
            <h1 className="t-title">{item.title}</h1>
            {year && <p className="t-caption">{year}</p>}
          </div>
          {(rows.length > 0 || item.collection) && (
            <dl className="grid grid-cols-[9em_1fr] border-t border-line text-base">
              {rows.map((r) => (
                <div key={r.label} className="contents">
                  <dt className="t-label border-b border-line pb-3 pt-[15px] text-muted">{r.label}</dt>
                  <dd className="border-b border-line py-3">{r.value}</dd>
                </div>
              ))}
              {item.collection && itemConfig.collections.enabled && (
                <div className="contents">
                  <dt className="t-label border-b border-line pb-3 pt-[15px] text-muted">{t.item.labels.collection}</dt>
                  <dd className="border-b border-line py-3">
                    <Link href={`${itemConfig.collections.basePath}/${item.collection.slug}`} className="underline decoration-1 underline-offset-4 hover:no-underline">
                      {item.collection.title}
                    </Link>
                  </dd>
                </div>
              )}
            </dl>
          )}
          {item.description && <Paragraphs items={item.description.split(/\n\s*\n/)} className="t-body text-ink/80" />}
          {status && (
            <div className="grid gap-2">
              <p className={`status-label ${unavailable ? "" : "text-ink"}`}>{state.status}</p>
              <p className="text-muted">{state.text}</p>
              <p className="mt-2">
                <TextLink href={unavailable ? "/contact#message" : enquireHref} quiet={unavailable}>
                  {state.cta}
                </TextLink>
              </p>
            </div>
          )}
        </div>
      </section>

      {/* 02 Detail images */}
      {details.length > 0 && (
        <div className="grid max-w-[1200px] grid-cols-2 gap-6 lg:gap-12 px-[var(--page-padding)] pt-24 lg:pt-32">
          {details.map((d, i) => (
            <div key={i} data-reveal>
              {"index" in d ? (
                <Artwork item={item} index={d.index} sizes="(min-width: 1024px) 40vw, 50vw" />
              ) : (
                <Artwork item={item} detail={d.detail} sizes="(min-width: 1024px) 40vw, 50vw" />
              )}
            </div>
          ))}
        </div>
      )}

      {/* 04 Related works */}
      {related.length > 0 && (
        <section className="px-[var(--page-padding)] pt-[var(--section-spacing)]">
          <div className="mb-12 grid gap-3 lg:mb-16" data-reveal>
            <h2 className="t-display-m">{t.item.related.title}</h2>
            <p className="t-body text-muted">{t.item.related.text}</p>
          </div>
          <ItemGridStatic list={related} />
        </section>
      )}
    </>
  );
}
