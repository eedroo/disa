import type { Metadata } from "next";
import { EditorialImage } from "@/components/ui/EditorialImage";
import { TextLink } from "@/components/ui/TextLink";
import { pageMetadata } from "@/lib/seo";
import { getTexts } from "@/lib/texts";

export async function generateMetadata(): Promise<Metadata> {
  const { seo } = await getTexts("about");
  return pageMetadata({ title: seo.title, description: seo.description, path: "/about" });
}

const greys = (seed: number, ratio: [number, number]) => ({ seed, ratio, style: "blobs" as const, palette: 8 });

function Copy({ paragraphs, lead = false }: { paragraphs: string[]; lead?: boolean }) {
  return (
    <>
      {paragraphs.map((p, i) => (
        <p key={i} className={lead && i === 0 ? "t-body-l" : "t-body text-ink/85"}>
          {p}
        </p>
      ))}
    </>
  );
}

/** About (copy V1, 04): introduction, the artist, her approach, Portugal, closing statement. */
export default async function AboutPage() {
  const t = await getTexts("about");
  return (
    <>
      {/* 01 Introduction */}
      <section className="page-top grid items-end gap-12 px-[var(--page-padding)] lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:gap-24">
        <EditorialImage
          image={t.intro.image}
          priority
          sizes="(min-width: 1024px) 40vw, 100vw"
          className="aspect-[4/5] w-full"
          placeholder={{ art: greys(21, [4, 5]), caption: "Editorial portrait placeholder" }}
        />
        <div className="grid max-w-[34rem] gap-6">
          <h1 className="t-display-l">{t.intro.title}</h1>
          <p className="t-statement text-[length:var(--fs-display-m)]">{t.intro.statement}</p>
          <Copy paragraphs={t.intro.paragraphs} lead />
        </div>
      </section>

      {/* 02 The artist — studio and process */}
      <section className="px-[var(--page-padding)] pt-[var(--section-spacing)]">
        <div className="grid gap-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-24">
          <div className="grid max-w-[34rem] content-start gap-6" data-reveal>
            <h2 className="t-display-m">{t.artist.title}</h2>
            <Copy paragraphs={t.artist.paragraphs} />
          </div>
          <div className="grid grid-cols-[minmax(0,4fr)_minmax(0,5fr)] items-start gap-6">
            <div data-reveal>
              <EditorialImage image={t.artist.images[0]} sizes="(min-width: 1024px) 20vw, 45vw" className="aspect-[4/5] w-full" placeholder={{ art: greys(33, [4, 5]), caption: "Studio placeholder" }} />
            </div>
            <div className="mt-[16vh]" data-reveal>
              <EditorialImage image={t.artist.images[1]} sizes="(min-width: 1024px) 25vw, 55vw" className="aspect-[3/2] w-full" placeholder={{ art: greys(45, [3, 2]), caption: "Process placeholder" }} />
            </div>
          </div>
        </div>
      </section>

      {/* 03 Her approach — a detail of a painting */}
      <section className="px-[var(--page-padding)] pt-[var(--section-spacing)]">
        <div className="grid items-center gap-12 lg:grid-cols-[minmax(0,4fr)_minmax(0,6fr)] lg:gap-24">
          <div data-reveal className="max-lg:order-2">
            <EditorialImage
              image={t.approach.image}
              sizes="(min-width: 1024px) 35vw, 100vw"
              className="aspect-[3/4] w-full"
              placeholder={{ art: { seed: 175, ratio: [3, 4], style: "botanical", palette: 2 } }}
            />
          </div>
          <div className="grid max-w-[34rem] gap-6" data-reveal>
            <h2 className="t-display-m">{t.approach.title}</h2>
            <Copy paragraphs={t.approach.paragraphs} />
          </div>
        </div>
      </section>

      {/* 04 Based in Portugal */}
      <section className="px-[var(--page-padding)] pt-[var(--section-spacing)]">
        <div className="grid items-end gap-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-24">
          <div className="grid max-w-[30rem] gap-6" data-reveal>
            <h2 className="t-display-m">{t.portugal.title}</h2>
            <Copy paragraphs={t.portugal.paragraphs} />
          </div>
          <div data-reveal>
            <EditorialImage image={t.portugal.image} sizes="(min-width: 1024px) 55vw, 100vw" className="aspect-[3/2] w-full" placeholder={{ art: greys(57, [3, 2]), caption: "Portugal placeholder" }} />
          </div>
        </div>
      </section>

      {/* 05 Closing statement */}
      <section className="px-[var(--page-padding)] pt-[var(--section-spacing)] text-center">
        <div className="mx-auto grid max-w-3xl justify-items-center gap-6" data-reveal>
          <h2 className="t-display-l">{t.closing.title}</h2>
          <p className="t-body-l text-muted">{t.closing.text}</p>
          <p>
            <TextLink href={t.closing.cta.href}>{t.closing.cta.label}</TextLink>
          </p>
        </div>
      </section>
    </>
  );
}
