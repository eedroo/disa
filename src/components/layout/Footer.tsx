import Link from "next/link";
import { legalLinks, navigation, site } from "@/config/site";
import { getChannels } from "@/lib/settings";
import { getTexts } from "@/lib/texts";

const link = "decoration-1 underline-offset-4 hover:text-ink hover:underline";

/**
 * DS Footer: a `line` rule and 96px of breathing space; DISA, "Paintings & Works",
 * "Based in Portugal."; menu; Instagram and email; then a legal line.
 * Three columns (2fr 1fr 1fr) from 600px, one column on phones.
 */
export async function Footer() {
  const [{ social, contact }, t] = await Promise.all([getChannels(), getTexts("site")]);
  const instagram = social.find((c) => c.key === "instagram_url");
  const email = contact.find((c) => c.key === "email");

  return (
    <footer className="mt-[var(--section-spacing)] grid gap-12 border-t border-line px-[var(--page-padding)] pb-10 pt-24 text-sm text-subtle">
      <div className="grid gap-12 sm:grid-cols-[2fr_1fr_1fr]">
        <div>
          <Link href="/" className="wordmark" aria-label={`${site.name}, home`}>
            {site.name}
          </Link>
          <p className="mt-2">
            {t.tagline}
            <br />
            {t.footer.location}
          </p>
        </div>
        <nav aria-label="Footer">
          <ul className="grid gap-1">
            {navigation.map((n) => (
              <li key={n.href}>
                <Link href={n.href} className={link}>
                  {n.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <ul className="grid content-start gap-1" aria-label="Elsewhere">
          {instagram && (
            <li>
              <a href={instagram.href} target="_blank" rel="noopener noreferrer me" className={link}>
                {t.footer.instagram}
              </a>
            </li>
          )}
          {email && (
            <li>
              <a href={email.href} className={link}>
                {t.footer.email}
              </a>
            </li>
          )}
        </ul>
      </div>
      <div className="flex flex-wrap justify-between gap-4">
        <p>{t.footer.rights}</p>
        {legalLinks.map((l) => (
          <Link key={l.href} href={l.href} className={link}>
            {l.label}
          </Link>
        ))}
      </div>
    </footer>
  );
}
