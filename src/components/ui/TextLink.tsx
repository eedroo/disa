import Link from "next/link";
import type { ReactNode } from "react";

/**
 * DS TextLink — the only public "button": a rule that grows on hover and a
 * label in caps (by CSS; the text itself stays in sentence case).
 * `quiet` (ink-muted) for secondary CTAs, e.g. "Contact Disa" on unavailable works.
 */
export function TextLink({ href, children, className = "", quiet }: { href: string; children: ReactNode; className?: string; quiet?: boolean }) {
  const classes = `text-link ${quiet ? "text-link--quiet" : ""} ${className}`;
  if (/^(https?:|mailto:|tel:)/.test(href)) {
    return (
      <a href={href} className={classes} {...(href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
        {children}
      </a>
    );
  }
  return (
    <Link href={href} className={classes}>
      {children}
    </Link>
  );
}
