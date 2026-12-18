import type { Metadata } from "next";
import { Artwork } from "@/components/disa/Artwork";
import { Plate } from "@/components/disa/Plate";
import { EditorialImage } from "@/components/ui/EditorialImage";
import { TextLink } from "@/components/ui/TextLink";
import { getFeaturedItems } from "@/lib/items";
import { pageMetadata } from "@/lib/seo";
import { getTexts } from "@/lib/texts";

export async function generateMetadata(): Promise<Metadata> {
  const { seo } = await getTexts("about");
  return pageMetadata({ title: seo.title, description: seo.description, path: "/about" });
}

const greys = (seed: number, ratio: [number, number]) => ({ seed, ratio, style: "blobs" as const, palette: 8 });
const frame = "bg-paper p-2.5 shadow-[0_30px_60px_-30px_rgb(0_0_0/0.55)] sm:p-3.5";

/** Splits "Ever changing. Always exploring." into its sentences. */
const sentences = (s: string) => s.match(/[^.!?]+[.!?]*/g)?.map((x) => x.trim()).filter(Boolean) ?? [s];

/**
 * About (copy V1, 04) as an editorial sequence, each part in its own DS colour:
 * paper opening with the portrait → the artist on bloom (collage) → her approach on deep
 * foliage around an arch → Portugal on sage over a wide landscape → closing on paper with works.
 */
export default async function AboutPage() {
  const [t, featured] = await Promise.all([getTexts("about"), getFeaturedItems(4)]);
  const words = t.intro.title.split(" ");
  const last = words.pop();
  const [w1, w2, w3] = [featured[0], featured[1] ?? featured[0], featured[2] ?? featured[0]];
  const half = Math.ceil(t.approach.paragraphs.length / 2);
  const [closeA, ...closeB] = sentences(t.closing.title);

  return (
    <>
      {/* 01 Opening — the name, a statement, the portrait with a work laid over it */}
      <section className="page-top grid gap-14 px-[var(--page-padding)] pb-[clamp(80px,10vw,176px)] lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:gap-20">
        <div className="grid content-between gap-12">
          <div className="grid gap-10">
            <p className="t-label text-muted">{t.intro.eyebrow}</p>
            <h1 className="font-display text-[clamp(64px,11vw,176px)] font-light leading-[0.9] tracking-[-0.02em]">
              {words.join(" ")}
              <br />
              <em className="pl-[0.9em] text-foliage-500">{last}</em>
            </h1>
          </div>
          <div className="grid gap-10 sm:grid-cols-[minmax(0,6fr)_minmax(0,5fr)] sm:gap-12">
            <p className="font-display text-[clamp(30px,3.4vw,48px)] font-light italic leading-[1.1] text-chocolate">{t.intro.statement}</p>
            <div className="grid content-start gap-5">
              {t.intro.paragraphs.map((p, i) => (
                <p key={i} className={i === 0 ? "t-body-l" : "t-body text-muted"}>
                  {p}
                </p>
              ))}
            </div>
          </div>
        </div>
        <div className="relative self-end max-lg:w-[86%] max-lg:justify-self-end">
          <EditorialImage
            image={t.intro.image}
            priority
            sizes="(min-width: 1024px) 38vw, 86vw"
            className="aspect-[4/5] w-full"
            placeholder={{ art: greys(21, [4, 5]), caption: "Editorial portrait placeholder" }}
          />
          {w1 && (
            <div className={`absolute -bottom-10 -left-8 w-[38%] -rotate-3 sm:-left-14 ${frame}`}>
              <Artwork item={w1} sizes="200px" />
            </div>
          )}
        </div>
      </section>

      {/* 02 The artist — a collage of studio and process on bloom */}
      <section className="overflow-hidden bg-bloom px-[var(--page-padding)] py-[clamp(80px,10vw,176px)] text-chocolate">
        <div className="grid gap-16 lg:grid-cols-[minmax(0,6fr)_minmax(0,5fr)] lg:gap-24">
          <div className="relative min-h-[26rem] sm:min-h-[36rem] lg:min-h-0" data-reveal>
            <div className={`relative z-[1] w-[62%] -rotate-2 ${frame}`}>
              <EditorialImage image={t.artist.images[0]} sizes="(min-width: 1024px) 28vw, 60vw" className="aspect-[4/5] w-full" placeholder={{ art: greys(33, [4, 5]), caption: "Studio placeholder" }} />
            </div>
            <div className={`absolute bottom-0 right-0 z-[2] w-[58%] rotate-2 lg:bottom-[8%] ${frame}`}>
              <EditorialImage image={t.artist.images[1]} sizes="(min-width: 1024px) 26vw, 56vw" className="aspect-[3/2] w-full" placeholder={{ art: greys(45, [3, 2]), caption: "Process placeholder" }} />
            </div>
          </div>
          <div className="grid content-center gap-8" data-reveal>
            <h2 className="font-display text-[clamp(44px,5.6vw,84px)] font-light italic leading-[0.98]">{t.artist.title}</h2>
            <div className="grid gap-5">
              {t.artist.paragraphs.map((p, i) => (
                <p
                  key={i}
                  className={
                    i === 0
                      ? "t-body-l first-letter:float-left first-letter:mr-3 first-letter:mt-1 first-letter:font-display first-letter:text-[78px] first-letter:leading-[0.8]"
                      : "t-body"
                  }
                >
                  {p}
                </p>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 03 Her approach — text flowing around an arch, on deep foliage */}
      <section className="bg-foliage-900 px-[var(--page-padding)] py-[clamp(80px,10vw,176px)] text-on-foliage">
        <h2 className="mx-auto mb-16 max-w-[12em] text-center font-display text-[clamp(52px,8vw,136px)] font-light leading-[0.92] tracking-[-0.01em] lg:mb-24" data-reveal>
          {t.approach.title}
        </h2>
        <div className="grid items-center gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)_minmax(0,1fr)] lg:gap-16">
          <div className="grid gap-5 lg:text-right" data-reveal>
            {t.approach.paragraphs.slice(0, half).map((p, i) => (
              <p key={i} className={`lg:ml-auto ${i === 0 ? "t-body-l" : "t-body opacity-80"}`}>
                {p}
              </p>
            ))}
          </div>
          <div className="mx-auto w-full max-w-[26rem] overflow-hidden rounded-t-full" data-reveal>
            <EditorialImage
              image={t.approach.image}
              sizes="(min-width: 1024px) 30vw, 90vw"
              className="aspect-[3/4] w-full"
              placeholder={{ art: { seed: 175, ratio: [3, 4], style: "botanical", palette: 2 } }}
            />
          </div>
          <div className="grid gap-6" data-reveal>
            {t.approach.paragraphs.slice(half).map((p, i) => (
              <p key={i} className="font-display text-[clamp(24px,2.4vw,34px)] font-light italic leading-[1.2]">
                {p}
              </p>
            ))}
          </div>
        </div>
      </section>

      {/* 04 Based in Portugal — a wide landscape on sage, the text laid over it */}
      <section className="bg-foliage-300 px-[var(--page-padding)] pb-[clamp(80px,10vw,176px)] pt-[clamp(64px,8vw,128px)] text-foliage-900">
        <p className="relative z-[1] font-display text-[clamp(72px,15vw,260px)] font-light italic leading-[0.8] tracking-[-0.03em]" aria-hidden>
          {t.portugal.word}
        </p>
        <div className="relative mt-6 lg:-mt-[3vw]">
          <div data-reveal>
            <EditorialImage image={t.portugal.image} sizes="100vw" className="aspect-[3/2] w-full lg:aspect-[21/9]" placeholder={{ art: greys(57, [21, 9]), caption: "Portugal placeholder" }} />
          </div>
          <div className="relative grid max-w-[30rem] gap-5 bg-paper p-8 text-ink max-lg:-mt-16 max-lg:ml-6 sm:p-12 lg:absolute lg:-bottom-16 lg:right-[6%]" data-reveal>
            <h2 className="t-display-m">{t.portugal.title}</h2>
            {t.portugal.paragraphs.map((p, i) => (
              <p key={i} className="t-body text-muted">
                {p}
              </p>
            ))}
          </div>
        </div>
      </section>

      {/* 05 Closing — the statement split in two, three works, the way to the gallery */}
      <section className="px-[var(--page-padding)] pt-[var(--section-spacing)]">
        <h2 className="grid font-display text-[clamp(48px,8vw,140px)] font-light leading-[0.95] tracking-[-0.01em]" data-reveal>
          <span>{closeA}</span>
          {closeB.length > 0 && <em className="justify-self-end text-foliage-500">{closeB.join(" ")}</em>}
        </h2>
        <div className="mt-16 grid gap-12 lg:mt-24 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)] lg:items-end lg:gap-20">
          <div className="grid max-w-[26rem] gap-6" data-reveal>
            <p className="t-body-l text-muted">{t.closing.text}</p>
            <p>
              <TextLink href={t.closing.cta.href}>{t.closing.cta.label}</TextLink>
            </p>
          </div>
          <div className="grid grid-cols-3 items-end gap-4 sm:gap-8">
            {[w2, w3, w1].filter(Boolean).map((w, i) => (
              <div key={`${w!.id}-${i}`} className={i === 1 ? "sm:-translate-y-12" : ""} data-reveal>
                <Plate item={w!} sizes="(min-width: 1024px) 20vw, 30vw" />
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
