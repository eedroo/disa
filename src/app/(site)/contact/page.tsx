import type { Metadata } from "next";
import { contactForm, legalLinks } from "@/config/site";
import { ContactForm } from "@/components/site/ContactForm";
import { TextLink } from "@/components/ui/TextLink";
import { getItem } from "@/lib/items";
import { pageMetadata } from "@/lib/seo";
import { getChannels } from "@/lib/settings";
import { getTexts } from "@/lib/texts";

export async function generateMetadata(): Promise<Metadata> {
  const { seo } = await getTexts("contact");
  return pageMetadata({ title: seo.title, description: seo.description, path: "/contact" });
}

type Search = { item?: string; type?: string };

/**
 * Contact (copy V1, 05). Every entry point opens the same form (Revisão V2):
 * ?item=<slug> comes from a work's "Enquire about this work" (Artwork enquiry + reference),
 * ?type=artwork / ?type=general from the two invitations on this page.
 */
export default async function ContactPage({ searchParams }: { searchParams: Promise<Search> }) {
  const { item: slug, type } = await searchParams;
  const [t, { social, contact }, item] = await Promise.all([getTexts("contact"), getChannels(), slug ? getItem(slug) : null]);
  const instagram = social.find((c) => c.key === "instagram_url");
  const email = contact.find((c) => c.key === "email");
  const topic = item || type === "artwork" ? contactForm.itemTopic : contactForm.defaultTopic;

  return (
    <>
      {/* 01 Introduction */}
      <header className="page-top mx-auto grid max-w-[40rem] gap-6 px-[var(--page-padding)] sm:box-content">
        <h1 className="t-display-l">{t.hero.title}</h1>
        <p className="t-body-l text-muted">{t.hero.text}</p>
      </header>

      {/* 02–03 Two ways in, both to the same form */}
      <div className="mx-auto grid max-w-[40rem] gap-12 px-[var(--page-padding)] pt-24 sm:box-content">
        <section className="grid gap-4 border-t border-line pt-8" data-reveal>
          <h2 className="t-display-m">{t.artwork.title}</h2>
          {t.artwork.paragraphs.map((p, i) => (
            <p key={i} className="t-body text-muted">
              {p}
            </p>
          ))}
          <p>
            <TextLink href="/contact?type=artwork#message">{t.artwork.cta.label}</TextLink>
          </p>
        </section>
        <section className="grid gap-4 border-t border-line pt-8" data-reveal>
          <h2 className="t-display-m">{t.general.title}</h2>
          <p className="t-body text-muted">{t.general.text}</p>
          <p>
            <TextLink href="/contact?type=general#message">{t.general.cta.label}</TextLink>
          </p>
        </section>
      </div>

      {/* 04 The form */}
      <section id="message" className="mx-auto grid max-w-[40rem] scroll-mt-[calc(var(--header-h)+24px)] gap-10 px-[var(--page-padding)] pt-24 sm:box-content">
        <h2 className="t-display-m border-t border-line pt-8">{t.form.title}</h2>
        <ContactForm
          key={`${topic}-${item?.slug ?? ""}`}
          labels={t.form}
          topics={contactForm.topics}
          defaultTopic={topic}
          itemTopic={contactForm.itemTopic}
          item={item && { slug: item.slug, title: item.title }}
          privacyHref={legalLinks[0].href}
        />
      </section>

      {/* 05 Social, 06 Closing */}
      <div className="mx-auto grid max-w-[40rem] gap-16 px-[var(--page-padding)] pt-[var(--section-spacing)] sm:box-content">
        {instagram && (
          <section className="grid gap-4" data-reveal>
            <h2 className="t-display-m">{t.social.title}</h2>
            <p className="t-body text-muted">{t.social.text}</p>
            <p>
              <TextLink href={instagram.href}>{t.social.cta.label}</TextLink>
            </p>
          </section>
        )}
        <section className="grid gap-4" data-reveal>
          <h2 className="t-statement">{t.closing.title}</h2>
          {email ? (
            <a href={email.href} className="t-body-l underline decoration-1 underline-offset-4 hover:no-underline">
              {email.display}
            </a>
          ) : (
            <p className="t-caption">{t.closing.emailPending}</p>
          )}
        </section>
      </div>
    </>
  );
}
