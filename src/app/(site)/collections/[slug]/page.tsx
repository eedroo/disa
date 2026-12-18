import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { items as itemConfig } from "@/config/items";
import { ClosingInvitation, WorksSequence } from "@/components/disa/WorksSequence";
import { TextLink } from "@/components/ui/TextLink";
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
    title: `${c.title} — Disa`,
    description: c.description || `${c.title}: ${c.count} ${c.count === 1 ? "work" : "works"} by Disa.`,
    path: `${itemConfig.collections.basePath}/${c.slug}`,
    image: c.cover,
  });
}

export default async function CollectionPage({ params }: Props) {
  const { slug } = await params;
  const [collection, all, t] = await Promise.all([getCollection(slug), getPublishedItems(), getTexts("works")]);
  if (!collection || !itemConfig.collections.enabled) notFound();
  const list = all.filter((i) => i.collection?.id === collection.id);

  return (
    <>
      <header className="page-top grid max-w-[52rem] gap-5 px-[var(--page-padding)]">
        <Link href={itemConfig.basePath} className="t-label text-muted transition-colors hover:text-ink">
          ← {t.collection.back}
        </Link>
        <p className="t-label text-muted">{itemConfig.collections.singular}</p>
        <h1 className="t-display-l">{collection.title}</h1>
        {collection.description && <p className="t-body-l whitespace-pre-line text-muted">{collection.description}</p>}
      </header>
      <div className="pt-[var(--section-spacing)]">
        <WorksSequence list={list} priorityFirst />
      </div>
      <ClosingInvitation title={t.closing.title} text={t.closing.text}>
        <TextLink href={t.closing.cta.href}>{t.closing.cta.label}</TextLink>
      </ClosingInvitation>
    </>
  );
}
