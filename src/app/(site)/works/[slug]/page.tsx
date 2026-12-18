import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { items as itemConfig } from "@/config/items";
import { Button } from "@/components/ui/Button";
import { Paragraphs } from "@/components/ui/Paragraphs";
import { ItemGridStatic } from "@/components/site/ItemCard";
import { ItemGallery } from "@/components/site/ItemGallery";
import { getItem, getPublishedItems, publicFields } from "@/lib/items";
import { pageMetadata } from "@/lib/seo";
import { getTexts } from "@/lib/texts";

type Props = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  return (await getPublishedItems()).map((i) => ({ slug: i.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const item = await getItem((await params).slug);
  if (!item) return {};
  return pageMetadata({
    title: `${item.title} — ${itemConfig.plural}`,
    description: item.summary || item.description.slice(0, 160) || item.title,
    path: `${itemConfig.basePath}/${item.slug}`,
    image: item.images[0]?.url,
  });
}

export default async function ItemPage({ params }: Props) {
  const { slug } = await params;
  const [item, all, t] = await Promise.all([getItem(slug), getPublishedItems(), getTexts("works")]);
  if (!item) notFound();

  const index = all.findIndex((i) => i.id === item.id);
  const prev = all[index - 1];
  const next = all[index + 1];
  const related = item.collection ? all.filter((i) => i.collection?.id === item.collection!.id && i.id !== item.id).slice(0, 3) : [];
  const fields = publicFields(item);

  return (
    <>
      <section className="pt-8 lg:pt-12">
        <div className="container-site">
          <Link href={itemConfig.basePath} className="text-sm text-muted transition hover:text-ink">
            ← {t.item.back}
          </Link>
          <div className="mt-8 grid gap-10 lg:grid-cols-[1.3fr_1fr] lg:gap-16">
            <ItemGallery images={item.images} title={item.title} />
            <div className="lg:sticky lg:top-28 lg:self-start">
              {item.collection && itemConfig.collections.enabled && (
                <Link href={`${itemConfig.collections.basePath}/${item.collection.slug}`} className="eyebrow text-muted hover:text-ink">
                  {item.collection.title}
                </Link>
              )}
              <h1 className="h2 mt-4">{item.title}</h1>
              {item.summary && <p className="body-copy mt-5 text-ink/80">{item.summary}</p>}

              {fields.length > 0 && (
                <dl className="mt-8 divide-y divide-line border-y border-line text-sm">
                  {fields.map(({ field, value }) => (
                    <div key={field.key} className="grid grid-cols-[8rem_1fr] gap-4 py-3">
                      <dt className="text-muted">{field.label}</dt>
                      <dd>{field.type === "url" ? <a href={value} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4">{value.replace(/^https?:\/\//, "")}</a> : value}</dd>
                    </div>
                  ))}
                </dl>
              )}

              {item.description && <Paragraphs items={item.description.split(/\n\s*\n/)} className="mt-8 text-ink/80" />}

              {itemConfig.enquire && (
                <Button href={`/contact?item=${encodeURIComponent(item.slug)}`} className="mt-10">
                  {t.item.enquire}
                </Button>
              )}
            </div>
          </div>

          <nav aria-label="More" className="mt-20 flex justify-between gap-6 border-t border-line pt-6 text-sm">
            {prev ? (
              <Link href={`${itemConfig.basePath}/${prev.slug}`} className="hover:text-accent">
                ← {t.item.previous}: {prev.title}
              </Link>
            ) : (
              <span />
            )}
            {next && (
              <Link href={`${itemConfig.basePath}/${next.slug}`} className="text-right hover:text-accent">
                {t.item.next}: {next.title} →
              </Link>
            )}
          </nav>
        </div>
      </section>

      {related.length > 0 && (
        <section className="section">
          <div className="container-site">
            <h2 className="h3 mb-10">{t.item.related}</h2>
            <ItemGridStatic list={related} />
          </div>
        </section>
      )}
      <div className="pb-16" />
    </>
  );
}
