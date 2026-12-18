import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import { items as itemConfig } from "@/config/items";
import { BackgroundMedia } from "@/components/ui/BackgroundMedia";
import { Button } from "@/components/ui/Button";
import { EditorialImage } from "@/components/ui/EditorialImage";
import { Paragraphs } from "@/components/ui/Paragraphs";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { ItemGridStatic } from "@/components/site/ItemCard";
import { getCollections, getFeaturedItems } from "@/lib/items";
import { pageMetadata } from "@/lib/seo";
import { getTexts } from "@/lib/texts";

export async function generateMetadata(): Promise<Metadata> {
  const { seo } = await getTexts("home");
  return pageMetadata({ title: seo.title, description: seo.description, path: "/" });
}

export default async function HomePage() {
  const [t, featured, collections] = await Promise.all([getTexts("home"), getFeaturedItems(6), getCollections()]);

  return (
    <>
      {/* Hero — full-bleed image place "home-hero" (photo or background video) */}
      <section className="relative isolate flex min-h-[calc(100svh-4rem)] items-end overflow-hidden text-paper lg:min-h-[calc(100svh-5rem)]">
        <BackgroundMedia image={t.hero.media} video={t.hero.media.video} priority />
        <div className="absolute inset-0 -z-10 bg-gradient-to-t from-ink/70 via-ink/20 to-transparent" />
        <div className="container-site pb-16 lg:pb-24">
          <p className="eyebrow text-paper/80">{t.hero.eyebrow}</p>
          <h1 className="h1 mt-4 max-w-4xl text-balance">{t.hero.title}</h1>
          <p className="body-copy mt-6 max-w-xl text-paper/85">{t.hero.text}</p>
          <Button href={t.hero.cta.href} variant="outline-light" className="mt-10">
            {t.hero.cta.label}
          </Button>
        </div>
      </section>

      {/* Intro */}
      <section className="section">
        <div className="container-site grid gap-8 lg:grid-cols-[1fr_1.4fr]" data-reveal>
          <h2 className="h2">{t.intro.title}</h2>
          <Paragraphs items={t.intro.paragraphs} className="max-w-2xl text-ink/80" />
        </div>
      </section>

      {/* Featured items */}
      {featured.length > 0 && (
        <section className="section border-t border-line">
          <div className="container-site">
            <div className="mb-12 flex flex-wrap items-end justify-between gap-6">
              <SectionHeading eyebrow={t.featured.eyebrow} title={t.featured.title} />
              <Button href={t.featured.cta.href || itemConfig.basePath} variant="text">
                {t.featured.cta.label}
              </Button>
            </div>
            <ItemGridStatic list={featured} />
          </div>
        </section>
      )}

      {/* Collections */}
      {collections.length > 0 && (
        <section className="section border-t border-line">
          <div className="container-site">
            <SectionHeading eyebrow={t.collections.eyebrow} title={t.collections.title} className="mb-12" />
            <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {collections.map((c) => (
                <li key={c.id} data-reveal>
                  <Link href={`${itemConfig.collections.basePath}/${c.slug}`} className="group block">
                    <div className="relative aspect-[3/2] overflow-hidden bg-line">
                      {c.cover && <Image src={c.cover} alt="" fill sizes="(min-width: 1024px) 33vw, 50vw" className="object-cover transition-transform duration-700 group-hover:scale-[1.03]" />}
                    </div>
                    <p className="h3 mt-4 group-hover:text-accent">{c.title}</p>
                    <p className="text-sm text-muted">
                      {c.count} {c.count === 1 ? itemConfig.singular.toLowerCase() : itemConfig.plural.toLowerCase()}
                    </p>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {/* About preview */}
      <section className="section border-t border-line">
        <div className="container-site grid items-center gap-12 lg:grid-cols-2 lg:gap-20">
          <EditorialImage image={t.about.image} sizes="(min-width: 1024px) 50vw, 100vw" className="aspect-[4/5] w-full" />
          <div data-reveal>
            <SectionHeading eyebrow={t.about.eyebrow} title={t.about.title} />
            <p className="body-copy mt-6 max-w-lg text-ink/80">{t.about.text}</p>
            <Button href={t.about.cta.href} variant="outline" className="mt-10">
              {t.about.cta.label}
            </Button>
          </div>
        </div>
      </section>

      {/* Contact call to action */}
      <section className="section bg-ink text-paper">
        <div className="container-site max-w-3xl text-center" data-reveal>
          <h2 className="h2">{t.contact.title}</h2>
          <p className="body-copy mx-auto mt-6 max-w-xl text-paper/75">{t.contact.text}</p>
          <Button href={t.contact.cta.href} variant="light" className="mt-10">
            {t.contact.cta.label}
          </Button>
        </div>
      </section>
    </>
  );
}
