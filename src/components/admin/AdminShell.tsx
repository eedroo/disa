"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { logout } from "@/app/admin/actions/auth";
import { Close, Menu } from "@/components/ui/Icons";
import { items } from "@/config/items";
import { site } from "@/config/site";

const nav = [
  { href: "/admin", label: "Dashboard" },
  { href: "/admin/items", label: items.plural },
  ...(items.collections.enabled ? [{ href: "/admin/collections", label: items.collections.plural }] : []),
  { href: "/admin/images", label: "Page images" },
  { href: "/admin/texts", label: "Texts" },
  { href: "/admin/messages", label: "Messages" },
  { href: "/admin/links", label: "Links & contacts" },
  { href: "/admin/account", label: "Account" },
];

export function AdminShell({ name, unread = 0, warning, children }: { name: string; unread?: number; warning?: string | null; children: ReactNode }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  useEffect(() => setOpen(false), [pathname]);

  const sidebar = (
    <nav aria-label="Backoffice" className="flex h-full flex-col">
      <Link href="/admin" className="font-display text-2xl text-paper">
        {site.name}
      </Link>
      <p className="mt-1 text-xs uppercase tracking-[0.2em] text-muted">Backoffice</p>
      <ul className="mt-10 space-y-1">
        {nav.map((item) => {
          const active = item.href === "/admin" ? pathname === "/admin" : pathname.startsWith(item.href);
          return (
            <li key={item.href}>
              <Link
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`block rounded-md px-3 py-2.5 text-sm transition ${
                  active ? "bg-paper/10 text-paper" : "text-paper/75 hover:bg-paper/5 hover:text-paper"
                }`}
              >
                {item.label}
                {item.href === "/admin/messages" && unread > 0 && (
                  <span className="ml-2 rounded-full bg-paper px-1.5 py-0.5 text-[0.6875rem] font-medium text-ink">{unread}</span>
                )}
              </Link>
            </li>
          );
        })}
      </ul>
      <div className="mt-auto space-y-2 border-t border-paper/10 pt-5 text-sm">
        <a href="/" target="_blank" rel="noopener noreferrer" className="block rounded-md px-3 py-2 text-paper/75 hover:text-paper">
          View website ↗
        </a>
        <form action={logout}>
          <button type="submit" className="block w-full rounded-md px-3 py-2 text-left text-paper/75 hover:text-paper">
            Log out
          </button>
        </form>
      </div>
    </nav>
  );

  return (
    <div className="min-h-svh bg-paper text-ink lg:flex">
      <aside className="hidden w-64 shrink-0 bg-ink p-6 lg:block lg:sticky lg:top-0 lg:h-svh">{sidebar}</aside>

      <div className="flex items-center justify-between bg-ink px-5 py-4 lg:hidden">
        <span className="font-display text-xl text-paper">{site.name}</span>
        <button type="button" onClick={() => setOpen(true)} aria-label="Open menu" className="text-paper">
          <Menu width={22} height={22} />
        </button>
      </div>
      {open && (
        <div className="fixed inset-0 z-50 bg-ink p-6 lg:hidden">
          <button type="button" onClick={() => setOpen(false)} aria-label="Close menu" className="absolute right-5 top-5 text-paper">
            <Close width={22} height={22} />
          </button>
          {sidebar}
        </div>
      )}

      <main className="min-w-0 flex-1 px-5 py-8 sm:px-8 lg:px-12 lg:py-12">
        <p className="mb-6 text-sm text-ink/55">Hello, {name}</p>
        {warning && (
          <p role="alert" className="mx-auto mb-8 max-w-6xl rounded-lg border border-amber-700/20 bg-amber-50 px-4 py-3 text-sm text-amber-900">
            {warning}
          </p>
        )}
        <div className="mx-auto max-w-6xl">{children}</div>
      </main>
    </div>
  );
}
