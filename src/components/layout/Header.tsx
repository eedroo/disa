"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { navigation, site } from "@/config/site";

const isActive = (pathname: string, href: string) => pathname === href || pathname.startsWith(`${href}/`);

/**
 * DS Navigation: the DISA wordmark (chocolate) on the left, three links in
 * label style on the right. Transparent at the top, gains a paper background
 * on scroll. `data-brand` / `data-nav-links` are targets of the Home entrance.
 */
export function Header() {
  const pathname = usePathname();
  const [solid, setSolid] = useState(false);

  useEffect(() => {
    const onScroll = () => setSolid(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Works pages include collections and single works
  const current = (href: string) => isActive(pathname, href) || (href === "/works" && pathname.startsWith("/collections/"));

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-colors duration-[800ms] ease-[var(--ease-garden)] ${solid ? "bg-paper/95" : "bg-transparent"}`}
    >
      <div className="flex h-[var(--header-h)] items-center justify-between gap-6 px-[var(--page-padding)]">
        <Link href="/" className="wordmark text-[26px] sm:text-[30px]" aria-label={`${site.name}, home`} data-brand>
          {site.name}
        </Link>
        <nav aria-label="Main" data-nav-links>
          <ul className="flex gap-[clamp(18px,3vw,40px)]">
            {navigation.map((item) => {
              const active = current(item.href);
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    className={`t-label relative inline-flex min-h-11 items-center tracking-[0.1em] after:absolute after:inset-x-0 after:bottom-2 after:h-px after:origin-left after:bg-current after:transition-transform after:duration-[var(--dur-hover)] after:ease-[var(--ease-garden)] hover:after:scale-x-100 sm:tracking-[0.16em] ${active ? "after:scale-x-100" : "after:scale-x-0"}`}
                  >
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      </div>
    </header>
  );
}
