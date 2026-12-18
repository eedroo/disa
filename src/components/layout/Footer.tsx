import Link from "next/link";
import { legalLinks, navigation, site } from "@/config/site";
import { getChannels } from "@/lib/settings";
import { getTexts } from "@/lib/texts";
import { channelLinkProps } from "./SocialLinks";

function FooterList({ title, items }: { title: string; items: { label: string; href: string; external?: boolean }[] }) {
  if (items.length === 0) return null;
  return (
    <div>
      <p className="eyebrow text-muted">{title}</p>
      <ul className="mt-5 space-y-3 text-sm text-ink/80">
        {items.map((i) => (
          <li key={i.label}>
            {i.external ? (
              <a href={i.href} {...channelLinkProps(i.href)} className="transition hover:text-accent">
                {i.label}
              </a>
            ) : (
              <Link href={i.href} className="transition hover:text-accent">
                {i.label}
              </Link>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}

export async function Footer() {
  const [{ social, contact }, texts] = await Promise.all([getChannels(), getTexts("site")]);
  const year = new Date().getFullYear();
  return (
    <footer className="border-t border-line">
      <div className="container-site grid gap-12 py-16 md:grid-cols-2 lg:grid-cols-[1.6fr_repeat(4,1fr)] lg:py-20">
        <div>
          <Link href="/" className="font-display text-3xl">
            {site.name}
          </Link>
          <p className="mt-3 max-w-xs text-sm text-muted">{texts.tagline}</p>
        </div>
        <FooterList title={texts.footer.navigation} items={navigation.map((n) => ({ ...n }))} />
        <FooterList title={texts.footer.contact} items={contact.map(({ display, href }) => ({ label: display, href, external: true }))} />
        <FooterList title={texts.footer.social} items={social.map(({ label, href }) => ({ label, href, external: true }))} />
        <FooterList title={texts.footer.legal} items={legalLinks.map((l) => ({ ...l }))} />
      </div>
      <div className="border-t border-line">
        <p className="container-site py-6 text-[0.6875rem] uppercase tracking-[0.18em] text-muted">
          © {year} {site.name}. {texts.footer.rights}
        </p>
      </div>
    </footer>
  );
}
