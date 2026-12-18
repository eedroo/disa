"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { navigation, site } from "@/config/site";
import { Close, Menu } from "@/components/ui/Icons";
import type { Channel } from "@/lib/settings";
import { SocialLinks } from "./SocialLinks";

const isActive = (pathname: string, href: string) => (href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`));

/**
 * Site header. Replace the text logo with the client's wordmark (an SVG in
 * /public or an inline component) — keep the link to "/".
 */
export function Header({ social }: { social: Channel[] }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => setOpen(false), [pathname]);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <header className={`sticky top-0 z-50 border-b transition-colors duration-500 ${scrolled || open ? "border-line bg-paper/95 backdrop-blur-md" : "border-transparent bg-paper"}`}>
      <div className="container-site flex h-16 items-center justify-between lg:h-20">
        <Link href="/" className="font-display text-2xl tracking-[0.04em] lg:text-[1.75rem]">
          {site.name}
        </Link>

        <nav aria-label="Main" className="hidden lg:block">
          <ul className="flex items-center gap-10 text-[0.6875rem] uppercase tracking-[0.2em]">
            {navigation.map((item) => {
              const active = isActive(pathname, item.href);
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    className={`relative py-2 transition hover:text-accent ${active ? "text-ink after:absolute after:inset-x-0 after:-bottom-0.5 after:h-px after:bg-ink" : "text-ink/70"}`}
                  >
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          aria-controls="mobile-menu"
          aria-label={open ? "Close menu" : "Open menu"}
          className="-mr-2 p-2 lg:hidden"
        >
          {open ? <Close width={24} height={24} /> : <Menu width={24} height={24} />}
        </button>
      </div>

      <div id="mobile-menu" hidden={!open} className="fixed inset-x-0 top-16 bottom-0 overflow-y-auto bg-paper lg:hidden">
        <nav aria-label="Mobile" className="container-site flex min-h-full flex-col py-10">
          <ul className="space-y-1">
            {navigation.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  aria-current={isActive(pathname, item.href) ? "page" : undefined}
                  className={`block py-2.5 font-display text-4xl transition hover:text-accent ${isActive(pathname, item.href) ? "text-accent" : ""}`}
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
          {social.length > 0 && (
            <div className="mt-auto border-t border-line pt-8">
              <SocialLinks channels={social} size={20} className="flex-wrap" />
            </div>
          )}
        </nav>
      </div>
    </header>
  );
}
