import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { items as itemConfig } from "@/config/items";
import { ItemGridStatic } from "@/components/site/ItemCard";
import { getCollection, getCollections, getPublishedItems } from "@/lib/items";
import { pageMetadata } from "@/lib/seo";
import { getTexts } from "@/lib/texts";

type Props = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  return (await getCollections()).map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const c = await getCollection((await params).slug);
  if (!c) return {};
  return pageMetadata({
    title: `${c.title} — ${itemConfig.plural}`,
    description: c.description || `${c.title}: ${c.count} ${itemConfig.plural.toLowerCase()}.`,
    path: `${itemConfig.collections.basePath}/${c.slug}`,
    image: c.cover,
  });
}

export default async function CollectionPage({ params }: Props) {
  const { slug } = await params;
  const [collection, collections, all, t] = await Promise.all([getCollection(slug), getCollections(), getPublishedItems(), getTexts("works")]);
  if (!collection || !itemConfig.collections.enabled) notFound();
  const list = all.filter((i) => i.collection?.id === collection.id);

  return (
    <section className="section pt-12 lg:pt-20">
      <div className="container-site">
        <p className="eyebrow text-muted">{itemConfig.collections.singular}</p>
        <h1 className="h1 mt-4">{collection.title}</h1>
        {collection.description && <p className="body-copy mt-6 max-w-2xl whitespace-pre-line text-muted">{collection.description}</p>}

        <nav aria-label={itemConfig.collections.plural} className="mb-12 mt-10 flex flex-wrap gap-2">
          <Link href={itemConfig.basePath} className="rounded-full border border-line px-4 py-1.5 text-sm transition hover:border-ink/40">
            {t.filters.all}
          </Link>
          {collections.map((c) => (
            <Link
              key={c.id}
              href={`${itemConfig.collections.basePath}/${c.slug}`}
              aria-current={c.id === collection.id ? "page" : undefined}
              className={`rounded-full border px-4 py-1.5 text-sm transition ${c.id === collection.id ? "border-ink bg-ink text-paper" : "border-line hover:border-ink/40"}`}
            >
              {c.title}
            </Link>
          ))}
        </nav>

        <ItemGridStatic list={list} />
      </div>
    </section>
  );
}
