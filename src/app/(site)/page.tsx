import Link from "next/link";
import type { CSSProperties } from "react";
import type { Metadata } from "next";
import { items as itemConfig } from "@/config/items";
import { Artwork } from "@/components/disa/Artwork";
import { Entrance } from "@/components/disa/Entrance";
import { Slideshow } from "@/components/disa/Slideshow";
import { ItemCard } from "@/components/site/ItemCard";
import { EditorialImage } from "@/components/ui/EditorialImage";
import { TextLink } from "@/components/ui/TextLink";
import { getFeaturedItems } from "@/lib/items";
import { getMediaOverrides } from "@/lib/media-slots";
import { pageMetadata } from "@/lib/seo";
import { getChannels } from "@/lib/settings";
import { getTexts } from "@/lib/texts";

export async function generateMetadata(): Promise<Metadata> {
  const { seo } = await getTexts("home");
  return pageMetadata({ title: seo.title, description: seo.description, path: "/" });
}

/* Placeholder pictures for photo places that have no photo yet */
const greys = (seed: number, ratio: [number, number]) => ({ seed, ratio, style: "blobs" as const, palette: 8 });
const igArt = [
  { seed: 330, ratio: [1, 1] as const, style: "strokes" as const, palette: 6 },
  { seed: 401, ratio: [1, 1] as const, style: "blobs" as const, palette: 5 },
  { seed: 255, ratio: [1, 1] as const, style: "line" as const, palette: 1 },
  { seed: 466, ratio: [1, 1] as const, style: "botanical" as const, palette: 3 },
];
const slideArt = [
  { seed: 512, ratio: [16, 9] as const, style: "blobs" as const, palette: 2 },
  { seed: 618, ratio: [16, 9] as const, style: "strokes" as const, palette: 4 },
  { seed: 733, ratio: [16, 9] as const, style: "botanical" as const, palette: 3 },
  { seed: 845, ratio: [16, 9] as const, style: "blobs" as const, palette: 7 },
];

export default async function HomePage() {
  const [t, featured, { social }, overrides] = await Promise.all([getTexts("home"), getFeaturedItems(5), getChannels(), getMediaOverrides()]);
  // only the slides that have a photo; generated placeholders until the first one is uploaded
  const withPhoto = t.contact.slides.filter((s) => (s.slot && overrides.get(s.slot)?.image_url) || s.src);
  const slides = withPhoto.length ? withPhoto : t.contact.slides;
  const [hero, ...selected] = featured;
  const instagram = social.find((c) => c.key === "instagram_url")?.href;
  const heroRatio = hero?.art ? `${hero.art.ratio[0]} / ${hero.art.ratio[1]}` : "4 / 5";

  return (
    <>
      {/* 01 Hero — the Secret Garden opens onto one work */}
      <section className="relative grid min-h-svh items-end gap-10 overflow-hidden px-[var(--page-padding)] pb-16 pt-24 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-16 lg:pt-28">
        <div className="relative z-[6] grid max-w-[30rem] gap-6 pb-6 max-lg:order-2">
          <p className="t-label text-muted" data-hero-step>
            {t.hero.eyebrow}
          </p>
          <h1 className="t-statement" data-hero-step>
            {t.hero.statement}
          </h1>
          <p data-hero-step>
            <TextLink href={t.hero.cta.href}>{t.hero.cta.label}</TextLink>
          </p>
        </div>
        {hero && (
          <Link
            href={`${itemConfig.basePath}/${hero.slug}`}
            className="group block self-center justify-self-center lg:justify-self-end"
            style={{ width: `min(100%, calc(72svh * ${heroRatio}))` } as CSSProperties}
            aria-label={`${hero.title}, view the work`}
          >
            <span className="block overflow-hidden">
              <Artwork item={hero} priority sizes="(min-width: 1024px) 55vw, 100vw" dataHeroArt />
            </span>
            <span className="mt-3 flex gap-2 text-sm text-subtle" data-hero-step>
              <span className="text-ink">{hero.title}</span>
              {hero.fields.year ? <span>· {String(hero.fields.year)}</span> : null}
            </span>
          </Link>
        )}
        <Entrance />
      </section>

      {/* 02 Selected Works */}
      {selected.length > 0 && (
        <section className="px-[var(--page-padding)] pt-[var(--section-spacing)]">
          <div className="mb-16 flex flex-wrap items-end justify-between gap-6 lg:mb-28">
            <div className="grid gap-4" data-reveal>
              <h2 className="t-display-l">{t.selected.title}</h2>
              <p className="t-body text-muted">{t.selected.text}</p>
            </div>
            <span data-reveal>
              <TextLink href={t.selected.cta.href}>{t.selected.cta.label}</TextLink>
            </span>
          </div>
          <div className="selected">
            {selected.slice(0, 4).map((item) => (
              <div key={item.id} data-reveal>
                <ItemCard item={item} maxVh={75} />
              </div>
            ))}
          </div>
        </section>
      )}

      {/* 03 Artist introduction */}
      <section className="px-[var(--page-padding)] pt-[var(--section-spacing)]">
        <div className="grid items-center gap-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:gap-24">
          <div data-reveal>
            <EditorialImage
              image={t.intro.image}
              sizes="(min-width: 1024px) 40vw, 100vw"
              className="aspect-[3/4] w-full"
              placeholder={{ art: greys(9, [3, 4]), caption: "Portrait placeholder" }}
            />
          </div>
          <div className="grid max-w-[32rem] gap-6" data-reveal>
            <h2 className="t-display-l">{t.intro.title}</h2>
            {t.intro.paragraphs.map((p, i) => (
              <p key={i} className={i === 0 ? "t-body-l" : "t-body text-muted"}>
                {p}
              </p>
            ))}
            <p>
              <TextLink href={t.intro.cta.href}>{t.intro.cta.label}</TextLink>
            </p>
          </div>
        </div>
      </section>

      {/* 04 Instagram */}
      <section className="pt-[var(--section-spacing)]">
        <div className="bg-surface px-[var(--page-padding)] py-16 lg:py-24">
          <div className="mb-12 flex flex-wrap items-end justify-between gap-6 lg:mb-16">
            <div className="grid gap-4" data-reveal>
              <h2 className="t-display-l">{t.instagram.title}</h2>
              <p className="t-body text-muted">{t.instagram.text}</p>
            </div>
            {instagram && (
              <span data-reveal>
                <TextLink href={instagram}>{t.instagram.cta.label}</TextLink>
              </span>
            )}
          </div>
          <ul className="grid grid-cols-2 gap-4 sm:grid-cols-4 sm:gap-6">
            {t.instagram.posts.map((post, i) => (
              <li key={post.slot} data-reveal>
                <a href={instagram ?? "#"} target="_blank" rel="noopener noreferrer" aria-label={`${post.alt} ${i + 1} on Instagram`} className="block">
                  <EditorialImage image={post} sizes="(min-width: 1024px) 22vw, 45vw" className="aspect-square w-full" placeholder={{ art: igArt[i % igArt.length] }} />
                </a>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* 05 Contact invitation, over a slow slideshow of studio photos (Backoffice → Images) */}
      <section className="pt-[var(--section-spacing)]">
        <div className="relative isolate grid min-h-[78vh] place-items-center overflow-hidden px-[var(--page-padding)] py-[clamp(96px,14vw,200px)] text-center text-on-foliage">
          <Slideshow>
            {slides.map((slide, i) => (
              <EditorialImage key={slide.slot} image={slide} sizes="100vw" className="absolute inset-0" placeholder={{ art: slideArt[i % slideArt.length] }} />
            ))}
          </Slideshow>
          <div className="slideshow-shade absolute inset-0" aria-hidden />
          <div className="relative mx-auto grid max-w-4xl justify-items-center gap-8" data-reveal>
            <h2 className="t-display-m">{t.contact.title}</h2>
            <p className="t-body max-w-[40em] opacity-85">{t.contact.text}</p>
            <Link
              href={t.contact.cta.href}
              className="font-display text-[clamp(44px,8vw,104px)] font-light italic leading-[1.05] [background:linear-gradient(currentColor,currentColor)_0_100%/0_1px_no-repeat] transition-[background-size] duration-[1200ms] ease-[var(--ease-garden)] hover:[background-size:100%_1px]"
            >
              {t.contact.cta.label}
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
