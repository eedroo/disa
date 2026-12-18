"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { navigation, site } from "@/config/site";

const isActive = (pathname: string, href: string) => pathname === href || pathname.startsWith(`${href}/`);

const linkClass =
  "t-label relative inline-flex min-h-11 items-center after:absolute after:inset-x-0 after:bottom-2 after:h-px after:origin-left after:bg-current after:transition-transform after:duration-[var(--dur-hover)] after:ease-[var(--ease-garden)] hover:after:scale-x-100";

/**
 * DS Navigation: the DISA wordmark (chocolate) on the left, WORKS · ABOUT · CONTACT
 * in label style on the right, no background or rule; it gains a paper background on
 * scroll so it never sits over a work. Below 600px: a "Menu" button opens the list
 * in a column over paper. `data-brand` / `data-nav-links` are targets of the Home entrance.
 */
export function Header() {
  const pathname = usePathname();
  const [solid, setSolid] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setSolid(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  // Works pages include collections and single works
  const current = (href: string) => isActive(pathname, href) || (href === "/works" && pathname.startsWith("/collections/"));

  return (
    <header className={`fixed inset-x-0 top-0 z-50 transition-colors duration-[800ms] ease-[var(--ease-garden)] ${solid || open ? "bg-paper/95" : "bg-transparent"}`}>
      <div className="flex h-[var(--header-h)] items-center justify-between gap-6 px-[var(--page-padding)]">
        <Link href="/" className="wordmark text-[26px] sm:text-[30px]" aria-label={`${site.name}, home`} data-brand>
          {site.name}
        </Link>
        <nav aria-label="Main" data-nav-links>
          <button
            type="button"
            className="t-label min-h-11 cursor-pointer py-3 sm:hidden"
            aria-expanded={open}
            aria-controls="main-menu"
            onClick={() => setOpen((v) => !v)}
          >
            {open ? "Close" : "Menu"}
          </button>
          <ul
            id="main-menu"
            className={`${open ? "flex" : "hidden"} absolute inset-x-0 top-[var(--header-h)] flex-col gap-2 bg-paper px-[var(--page-padding)] pb-12 pt-6 sm:static sm:flex sm:flex-row sm:gap-[clamp(24px,3vw,40px)] sm:bg-transparent sm:p-0`}
          >
            {navigation.map((item) => {
              const active = current(item.href);
              return (
                <li key={item.href}>
                  <Link href={item.href} aria-current={active ? "page" : undefined} className={`${linkClass} ${active ? "after:scale-x-100" : "after:scale-x-0"}`}>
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
