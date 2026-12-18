import Link from "next/link";
import type { Metadata } from "next";
import { items as itemConfig } from "@/config/items";
import { contactForm, legalLinks } from "@/config/site";
import { Artwork } from "@/components/disa/Artwork";
import { ContactForm } from "@/components/site/ContactForm";
import { EditorialImage } from "@/components/ui/EditorialImage";
import { TextLink } from "@/components/ui/TextLink";
import { getFeaturedItems, getItem, type Item } from "@/lib/items";
import { pageMetadata } from "@/lib/seo";
import { getChannels } from "@/lib/settings";
import { getTexts } from "@/lib/texts";

export async function generateMetadata(): Promise<Metadata> {
  const { seo } = await getTexts("contact");
  return pageMetadata({ title: seo.title, description: seo.description, path: "/contact" });
}

type Search = { item?: string; type?: string };

/* Placeholder squares for the Instagram places (same slots as the Home) */
const igArt = [
  { seed: 330, ratio: [1, 1] as const, style: "strokes" as const, palette: 6 },
  { seed: 401, ratio: [1, 1] as const, style: "blobs" as const, palette: 5 },
  { seed: 255, ratio: [1, 1] as const, style: "line" as const, palette: 1 },
  { seed: 466, ratio: [1, 1] as const, style: "botanical" as const, palette: 3 },
];
const tilt = ["-rotate-3", "rotate-2 sm:translate-y-10", "-rotate-1 sm:-translate-y-4", "rotate-3 sm:translate-y-6"];

/** A work in its own proportion, with its title underneath (links to the work). */
function Plate({ item, sizes, className = "", tone = "text-subtle" }: { item: Item; sizes: string; className?: string; tone?: string }) {
  return (
    <Link href={`${itemConfig.basePath}/${item.slug}`} className={`group block ${className}`} aria-label={`${item.title}, view the work`}>
      <Artwork item={item} sizes={sizes} hover />
      <span className={`mt-3 flex gap-2 text-sm ${tone}`}>
        <span className="italic">{item.title}</span>
        {item.fields.year ? <span>· {String(item.fields.year)}</span> : null}
      </span>
    </Link>
  );
}

/**
 * Contact (copy V1, 05) as an editorial sequence, each part in its own DS colour:
 * paper opening with an index → two coloured "doors" (foliage / bloom) → the form as a
 * letter on deep foliage → Instagram on sage → a closing line on paper.
 * Every entry point opens the same form (Revisão V2): ?item=<slug> from a work's
 * "Enquire about this work", ?type=artwork / ?type=general from the two doors.
 */
export default async function ContactPage({ searchParams }: { searchParams: Promise<Search> }) {
  const { item: slug, type } = await searchParams;
  const [t, home, siteTexts, { social, contact }, item, featured] = await Promise.all([
    getTexts("contact"),
    getTexts("home"),
    getTexts("site"),
    getChannels(),
    slug ? getItem(slug) : null,
    getFeaturedItems(4),
  ]);
  const instagram = social.find((c) => c.key === "instagram_url");
  const email = contact.find((c) => c.key === "email");
  const topic = item || type === "artwork" ? contactForm.itemTopic : contactForm.defaultTopic;
  const [lead, door, letter] = [featured[0], featured[1] ?? featured[0], featured[2] ?? featured[0]];
  const [first, ...rest] = t.hero.title.split(" ");

  const index = [
    { n: "i", label: t.artwork.title, href: "#artwork" },
    { n: "ii", label: t.general.title, href: "#conversations" },
    { n: "iii", label: t.form.title, href: "#message" },
    ...(instagram ? [{ n: "iv", label: t.social.title, href: "#instagram" }] : []),
  ];

  return (
    <>
      {/* 01 Opening — large title, an index of the page, one work */}
      <header className="page-top grid gap-14 px-[var(--page-padding)] pb-[clamp(72px,10vw,160px)] lg:grid-cols-[minmax(0,7fr)_minmax(0,4fr)] lg:items-end lg:gap-20">
        <div className="grid gap-10">
          <p className="t-label text-muted">
            {t.hero.eyebrow}
          </p>
          <h1 className="font-display text-[clamp(64px,11vw,176px)] font-light leading-[0.9] tracking-[-0.02em]">
            {first}
            <br />
            <em className="pl-[0.6em] text-foliage-500">{rest.join(" ")}</em>
          </h1>
          <div className="grid gap-10 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] sm:gap-12">
            <p className="t-body-l text-muted">{t.hero.text}</p>
            <ol className="grid content-start border-t border-ink/70">
              {index.map((e) => (
                <li key={e.href} className="border-b border-line">
                  <a href={e.href} className="group flex items-baseline gap-4 py-3 transition-colors duration-[var(--dur-hover)] hover:text-foliage-500">
                    <span className="w-7 font-display text-lg italic text-subtle">{e.n}.</span>
                    <span className="flex-1 font-display text-xl leading-snug">{e.label}</span>
                    <span aria-hidden className="translate-x-0 opacity-40 transition-all duration-[var(--dur-hover)] group-hover:translate-x-1 group-hover:opacity-100">
                      ↓
                    </span>
                  </a>
                </li>
              ))}
            </ol>
          </div>
        </div>
        {lead && <Plate item={lead} sizes="(min-width: 1024px) 30vw, 80vw" className="max-w-[26rem] justify-self-end max-lg:w-[72%]" />}
      </header>

      {/* 02–03 Two doors, two colours, both opening the same form */}
      <div className="grid lg:grid-cols-2">
        <section id="artwork" className="relative grid scroll-mt-[var(--header-h)] content-between gap-16 overflow-hidden bg-foliage-700 px-[var(--page-padding)] py-[clamp(72px,9vw,144px)] text-on-foliage">
          <span aria-hidden className="pointer-events-none absolute -right-[0.06em] -top-[0.18em] font-display text-[clamp(200px,26vw,420px)] italic leading-none text-foliage-500/45">
            i.
          </span>
          <div className="relative grid max-w-[30rem] gap-6" data-reveal>
            <h2 className="t-display-l">{t.artwork.title}</h2>
            {t.artwork.paragraphs.map((p, i) => (
              <p key={i} className={i === 0 ? "t-body-l" : "t-body opacity-80"}>
                {p}
              </p>
            ))}
            <p>
              <TextLink href="/contact?type=artwork#message">{t.artwork.cta.label}</TextLink>
            </p>
          </div>
          {door && (
            <div className="relative justify-self-end bg-paper p-3 shadow-[0_30px_60px_-30px_rgb(0_0_0/0.6)] sm:p-4" data-reveal>
              <Plate item={door} sizes="(min-width: 1024px) 18vw, 50vw" className="w-[min(15rem,52vw)]" />
            </div>
          )}
        </section>

        <section id="conversations" className="relative grid scroll-mt-[var(--header-h)] content-between gap-16 overflow-hidden bg-bloom px-[var(--page-padding)] py-[clamp(72px,9vw,144px)] text-chocolate">
          <span aria-hidden className="pointer-events-none absolute -right-[0.06em] -top-[0.18em] font-display text-[clamp(200px,26vw,420px)] italic leading-none text-paper/35">
            ii.
          </span>
          <div className="relative grid max-w-[30rem] gap-6" data-reveal>
            <h2 className="t-display-l">{t.general.title}</h2>
            <p className="t-body-l">{t.general.text}</p>
            <p>
              <TextLink href="/contact?type=general#message">{t.general.cta.label}</TextLink>
            </p>
          </div>
          <ul className="relative flex max-w-[30rem] flex-wrap gap-2 justify-self-end" data-reveal aria-label="Topics">
            {contactForm.topics
              .filter((x) => x !== contactForm.itemTopic)
              .map((x) => (
                <li key={x} className="rounded-full border border-chocolate/40 px-4 py-1.5 text-sm">
                  {x}
                </li>
              ))}
          </ul>
        </section>
      </div>

      {/* 04 The form — a letter laid on deep foliage */}
      <section id="message" className="scroll-mt-[var(--header-h)] bg-foliage-900 px-[var(--page-padding)] py-[clamp(80px,10vw,176px)] text-on-foliage">
        <div className="mx-auto grid max-w-[var(--container-site)] gap-14 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:gap-24">
          <div className="grid content-start gap-8 lg:sticky lg:top-[calc(var(--header-h)+32px)] lg:self-start">
            <p className="t-label opacity-70">{t.form.eyebrow}</p>
            <h2 className="font-display text-[clamp(52px,7vw,112px)] font-light leading-[0.95] tracking-[-0.01em]">
              <em>{t.form.title}</em>
            </h2>
            <p className="t-body-l opacity-80">{t.form.note}</p>
            {letter && (
              <div className="hidden w-40 rotate-[-4deg] bg-paper p-2.5 lg:block">
                <Artwork item={letter} sizes="160px" />
              </div>
            )}
          </div>
          <div className="relative bg-paper px-6 py-10 text-ink shadow-[0_40px_80px_-40px_rgb(0_0_0/0.7)] sm:px-12 sm:py-14 lg:px-16">
            <div className="mb-10 flex items-center justify-between gap-6 border-b border-line pb-5">
              <span className="wordmark" aria-hidden>
                Disa
              </span>
              <span className="t-caption">{siteTexts.footer.location}</span>
            </div>
            <ContactForm
              key={`${topic}-${item?.slug ?? ""}`}
              labels={t.form}
              topics={contactForm.topics}
              defaultTopic={topic}
              itemTopic={contactForm.itemTopic}
              item={item && { slug: item.slug, title: item.title }}
              privacyHref={legalLinks[0].href}
            />
          </div>
        </div>
      </section>

      {/* 05 Instagram — the handle as a headline, scattered squares */}
      {instagram && (
        <section id="instagram" className="scroll-mt-[var(--header-h)] overflow-hidden bg-foliage-300 px-[var(--page-padding)] pb-[clamp(80px,10vw,160px)] pt-[clamp(64px,8vw,128px)] text-foliage-900">
          <div className="grid gap-6 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-end" data-reveal>
            <div className="grid gap-4">
              <h2 className="t-label">{t.social.title}</h2>
              <p className="t-body-l">{t.social.text}</p>
            </div>
            <TextLink href={instagram.href}>{t.social.cta.label}</TextLink>
          </div>
          <a
            href={instagram.href}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-10 block break-all font-display text-[clamp(44px,10.5vw,184px)] font-light italic leading-none tracking-[-0.02em] transition-colors duration-[var(--dur-hover)] hover:text-paper"
          >
            {t.social.handle}
          </a>
          <ul className="mt-14 grid grid-cols-2 gap-6 sm:grid-cols-4 sm:gap-8 lg:px-[4vw]">
            {home.instagram.posts.map((post, i) => (
              <li key={post.slot} className={`bg-paper p-2 shadow-[0_24px_48px_-28px_rgb(0_0_0/0.55)] sm:p-3 ${tilt[i % tilt.length]}`} data-reveal>
                <a href={instagram.href} target="_blank" rel="noopener noreferrer" aria-label={`${post.alt} ${i + 1} on Instagram`} className="block">
                  <EditorialImage image={post} sizes="(min-width: 1024px) 20vw, 45vw" className="aspect-square w-full" placeholder={{ art: igArt[i % igArt.length] }} />
                </a>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* 06 Closing */}
      <section className="grid justify-items-center gap-8 px-[var(--page-padding)] pt-[var(--section-spacing)] text-center" data-reveal>
        <span aria-hidden className="h-16 w-px bg-ink/40" />
        <h2 className="max-w-[14em] font-display text-[clamp(40px,6vw,96px)] font-light italic leading-[1.02] text-chocolate">{t.closing.title}</h2>
        {email ? (
          <a href={email.href} className="t-body-l underline decoration-1 underline-offset-4 hover:no-underline">
            {email.display}
          </a>
        ) : (
          <p className="t-caption">{t.closing.emailPending}</p>
        )}
      </section>
    </>
  );
}
