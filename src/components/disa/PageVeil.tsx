"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState, type CSSProperties } from "react";

/** The veil stays at least this long, so the small loader reads as a moment, not a flicker. */
const MIN_SHOWN = 700;

/** Reads a CSS time ("320ms" or ".32s": the CSS minifier rewrites units). */
function cssMs(v: string, fallback: number) {
  const n = parseFloat(v);
  if (!Number.isFinite(n)) return fallback;
  return /\ds\s*$/.test(v.trim()) && !/ms\s*$/.test(v.trim()) ? n * 1000 : n;
}

/**
 * The loader's colours: one of the Disa DS colours each time, never the same twice
 * in a row, with the wordmark in the tone that reads best on it, and its own way
 * of drawing the rule.
 */
const THEMES = [
  { bg: "var(--color-paper)", ink: "var(--color-chocolate)", draw: "left" },
  { bg: "var(--color-chocolate)", ink: "var(--color-on-foliage)", draw: "centre" },
  { bg: "var(--color-foliage-900)", ink: "var(--color-on-foliage)", draw: "right" },
  { bg: "var(--color-foliage-700)", ink: "var(--color-on-foliage)", draw: "left" },
  { bg: "var(--color-foliage-500)", ink: "var(--color-on-foliage)", draw: "centre" },
  { bg: "var(--color-foliage-300)", ink: "var(--color-foliage-900)", draw: "right" },
  { bg: "var(--color-bloom)", ink: "var(--color-chocolate)", draw: "left" },
] as const;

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
  const [theme, setTheme] = useState(0);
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
      // a different colour from the last one
      setTheme((last) => (last + 1 + Math.floor(Math.random() * (THEMES.length - 1))) % THEMES.length);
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
    <div
      className="page-veil"
      data-state={state}
      data-draw={THEMES[theme].draw}
      style={{ "--veil-bg": THEMES[theme].bg, "--veil-ink": THEMES[theme].ink } as CSSProperties}
      aria-hidden
    >
      <div className="page-veil__mark">
        <span className="wordmark text-[34px]">Disa</span>
        <span className="page-veil__rule" />
      </div>
    </div>
  );
}
