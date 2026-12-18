import type { Metadata } from "next";
import { Button } from "@/components/ui/Button";
import { EditorialImage } from "@/components/ui/EditorialImage";
import { Paragraphs } from "@/components/ui/Paragraphs";
import { pageMetadata } from "@/lib/seo";
import { getTexts } from "@/lib/texts";

export async function generateMetadata(): Promise<Metadata> {
  const { seo } = await getTexts("about");
  return pageMetadata({ title: seo.title, description: seo.description, path: "/about" });
}

export default async function AboutPage() {
  const t = await getTexts("about");
  return (
    <>
      <section className="section pt-12 lg:pt-20">
        <div className="container-site grid gap-12 lg:grid-cols-[1fr_1.1fr] lg:gap-20">
          <EditorialImage image={t.hero.image} priority sizes="(min-width: 1024px) 45vw, 100vw" className="aspect-[4/5] w-full" />
          <div className="lg:pt-10" data-reveal>
            <p className="eyebrow text-muted">{t.hero.eyebrow}</p>
            <h1 className="h1 mt-4 text-balance">{t.hero.title}</h1>
            <h2 className="eyebrow mt-12 text-muted">{t.bio.title}</h2>
            <Paragraphs items={t.bio.paragraphs} className="mt-5 max-w-xl text-ink/80" />
          </div>
        </div>
      </section>

      <section className="section border-t border-line">
        <div className="container-site grid items-center gap-12 lg:grid-cols-2 lg:gap-20">
          <div data-reveal>
            <h2 className="h2">{t.process.title}</h2>
            <Paragraphs items={t.process.paragraphs} className="mt-6 max-w-xl text-ink/80" />
          </div>
          <EditorialImage image={t.process.image} sizes="(min-width: 1024px) 50vw, 100vw" className="aspect-[3/2] w-full" />
        </div>
      </section>

      <section className="section bg-ink text-paper">
        <div className="container-site max-w-3xl text-center" data-reveal>
          <h2 className="h2">{t.cta.title}</h2>
          <p className="body-copy mx-auto mt-6 max-w-xl text-paper/75">{t.cta.text}</p>
          <Button href={t.cta.button.href} variant="light" className="mt-10">
            {t.cta.button.label}
          </Button>
        </div>
      </section>
    </>
  );
}
