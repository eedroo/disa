"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";

/**
 * DS page transition (700 ms): a paper veil covers the page, the next page
 * loads underneath, and the veil lifts. Only for internal links clicked
 * normally (no new tab, no hash on the same page). Reduced motion: 200 ms.
 */
export function PageVeil() {
  const router = useRouter();
  const pathname = usePathname();
  const [state, setState] = useState<"idle" | "cover">("idle");
  const pending = useRef<string | null>(null);

  useEffect(() => {
    const half = () => parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--dur-page")) / 2 || 350;

    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element | null)?.closest?.("a");
      if (!a || a.target || a.hasAttribute("download") || a.dataset.noVeil !== undefined) return;
      const url = new URL(a.href, location.href);
      if (url.origin !== location.origin || url.pathname.startsWith("/admin")) return;
      if (url.pathname === location.pathname) return; // same page (hash or query change)
      e.preventDefault();
      const href = url.pathname + url.search + url.hash;
      pending.current = href;
      setState("cover");
      window.setTimeout(() => router.push(href), half());
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, [router]);

  // New page rendered: lift the veil.
  useEffect(() => {
    if (!pending.current) return;
    pending.current = null;
    const id = window.setTimeout(() => setState("idle"), 30);
    return () => window.clearTimeout(id);
  }, [pathname]);

  // Safety: never leave the veil down (e.g. navigation to the same path with a new query).
  useEffect(() => {
    if (state !== "cover") return;
    const id = window.setTimeout(() => setState("idle"), 2500);
    return () => window.clearTimeout(id);
  }, [state]);

  return <div className="page-veil" data-state={state} aria-hidden />;
}
