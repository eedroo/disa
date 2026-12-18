import type { Metadata } from "next";
import { contactForm } from "@/config/site";
import { SocialLinks } from "@/components/layout/SocialLinks";
import { ContactForm } from "@/components/site/ContactForm";
import { EditorialImage } from "@/components/ui/EditorialImage";
import { getItem } from "@/lib/items";
import { pageMetadata } from "@/lib/seo";
import { getChannels } from "@/lib/settings";
import { getTexts } from "@/lib/texts";

export async function generateMetadata(): Promise<Metadata> {
  const { seo } = await getTexts("contact");
  return pageMetadata({ title: seo.title, description: seo.description, path: "/contact" });
}

/** ?item=<slug> (from an item's "Enquire" button) names the item in the form. */
export default async function ContactPage({ searchParams }: { searchParams: Promise<{ item?: string }> }) {
  const slug = (await searchParams).item;
  const [t, { social, contact }, item] = await Promise.all([getTexts("contact"), getChannels(), slug ? getItem(slug) : null]);

  return (
    <section className="section pt-12 lg:pt-20">
      <div className="container-site grid gap-14 lg:grid-cols-[1.2fr_1fr] lg:gap-20">
        <div>
          <p className="eyebrow text-muted">{t.hero.eyebrow}</p>
          <h1 className="h1 mt-4">{t.hero.title}</h1>
          <p className="body-copy mt-6 max-w-xl text-muted">{t.hero.text}</p>
          <div className="mt-12">
            <ContactForm
              labels={t.form}
              topics={contactForm.topics}
              defaultTopic={item ? contactForm.itemTopic : contactForm.topics[0]}
              item={item && { slug: item.slug, title: item.title }}
            />
          </div>
        </div>
        <aside className="space-y-10">
          <EditorialImage image={t.hero.image} sizes="(min-width: 1024px) 40vw, 100vw" className="aspect-[4/5] w-full" />
          {(contact.length > 0 || social.length > 0) && (
            <div>
              <p className="eyebrow text-muted">{t.channels.title}</p>
              <ul className="mt-4 space-y-2">
                {contact.map((c) => (
                  <li key={c.key}>
                    <a href={c.href} className="body-copy underline-offset-4 hover:underline">
                      {c.display}
                    </a>
                  </li>
                ))}
              </ul>
              {social.length > 0 && <SocialLinks channels={social} className="mt-6" size={20} />}
            </div>
          )}
        </aside>
      </div>
    </section>
  );
}
