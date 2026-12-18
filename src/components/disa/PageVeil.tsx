"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";

/** The veil stays at least this long, so the small loader reads as a moment, not a flicker. */
const MIN_SHOWN = 700;

/** Reads a CSS time ("320ms" or ".32s": the CSS minifier rewrites units). */
function cssMs(v: string, fallback: number) {
  const n = parseFloat(v);
  if (!Number.isFinite(n)) return fallback;
  return /\ds\s*$/.test(v.trim()) && !/ms\s*$/.test(v.trim()) ? n * 1000 : n;
}

/**
 * Loader between pages (DS page transition): a paper veil covers the page, DISA in
 * chocolate with a fine rule drawing underneath while the next page loads, then the
 * veil lifts. Only internal links clicked normally (no new tab, not the same page).
 * Reduced motion: a plain short fade, no drawing.
 */
export function PageVeil() {
  const router = useRouter();
  const pathname = usePathname();
  const [state, setState] = useState<"idle" | "cover">("idle");
  const started = useRef(0);
  const pending = useRef(false);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element | null)?.closest?.("a");
      if (!a || a.target || a.hasAttribute("download") || a.dataset.noVeil !== undefined) return;
      const url = new URL(a.href, location.href);
      if (url.origin !== location.origin || url.pathname.startsWith("/admin")) return;
      if (url.pathname === location.pathname) return; // same page (hash or query change)
      e.preventDefault();
      const href = url.pathname + url.search + url.hash;
      const cover = cssMs(getComputedStyle(document.documentElement).getPropertyValue("--veil-in"), 320);
      pending.current = true;
      started.current = performance.now();
      setState("cover");
      window.setTimeout(() => router.push(href), cover);
    };
    // capture phase: runs before next/link's own handler, which then sees defaultPrevented and stands down
    window.addEventListener("click", onClick, true);
    return () => window.removeEventListener("click", onClick, true);
  }, [router]);

  // New page rendered: lift the veil once the loader has had its moment.
  useEffect(() => {
    if (!pending.current) return;
    pending.current = false;
    const wait = Math.max(30, MIN_SHOWN - (performance.now() - started.current));
    const id = window.setTimeout(() => setState("idle"), wait);
    return () => window.clearTimeout(id);
  }, [pathname]);

  // Safety: never leave the veil down.
  useEffect(() => {
    if (state !== "cover") return;
    const id = window.setTimeout(() => setState("idle"), 4000);
    return () => window.clearTimeout(id);
  }, [state]);

  return (
    <div className="page-veil" data-state={state} aria-hidden>
      <div className="page-veil__mark">
        <span className="wordmark text-[34px]">Disa</span>
        <span className="page-veil__rule" />
      </div>
    </div>
  );
}
