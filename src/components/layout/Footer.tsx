import Link from "next/link";
import { legalLinks, navigation, site } from "@/config/site";
import { getChannels } from "@/lib/settings";
import { getTexts } from "@/lib/texts";

/** DS Footer (copy V1): wordmark, "Paintings & Works / Based in Portugal.", menu, Instagram · Email, rights. */
export async function Footer() {
  const [{ social, contact }, t] = await Promise.all([getChannels(), getTexts("site")]);
  const instagram = social.find((c) => c.key === "instagram_url");
  const email = contact.find((c) => c.key === "email");
  const link = "transition-colors duration-[var(--dur-hover)] hover:text-ink";

  return (
    <footer className="mt-[var(--section-spacing)] border-t border-line">
      <div className="grid grid-cols-2 gap-10 px-[var(--page-padding)] pb-10 pt-16 text-sm text-subtle lg:grid-cols-4 lg:pt-24">
        <div className="col-span-2 lg:col-span-1">
          <Link href="/" className="wordmark" aria-label={`${site.name}, home`}>
            {site.name}
          </Link>
          <p className="mt-3">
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
        <div className="col-span-2 grid content-start gap-1 lg:col-span-1">
          <p>{t.footer.rights}</p>
          {legalLinks.map((l) => (
            <Link key={l.href} href={l.href} className={link}>
              {l.label}
            </Link>
          ))}
        </div>
      </div>
    </footer>
  );
}
