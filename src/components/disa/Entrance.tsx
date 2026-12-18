"use client";

import { useEffect, useRef } from "react";
import { gardenMarkup } from "./garden";

const STORAGE_KEY = "disa-intro";
/* Unmount ends the intro, but a remount straight away (React dev double effects) plays it again. */
let pendingExit: number | undefined;

/**
 * DS EntranceAnimation — "Secret Garden" (Home, first visit of the session, about 6 s):
 * 1. foliage closed; 2. DISA appears in the centre; 3. the foliage parts, the hero
 * work comes out of the shade; 4. the mark turns ink-chocolate and settles into the
 * header; 5. hero text, then navigation. Skip: button, Esc, wheel, touch or a key.
 * Reduced motion: no movement, the foliage fades in place (about 1.7 s).
 *
 * The garden stays in the hero afterwards, parted, with a few leaves at the margins.
 * Whether to play is decided before first paint by the `intro` class (src/app/layout.tsx).
 */
export function Entrance() {
  const garden = useRef<SVGSVGElement>(null);
  const logo = useRef<HTMLDivElement>(null);
  const skipBtn = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const root = document.documentElement;
    window.clearTimeout(pendingExit);
    if (!root.classList.contains("intro")) return;
    try {
      sessionStorage.setItem(STORAGE_KEY, "1");
    } catch {}

    const svg = garden.current!;
    const mark = logo.current!;
    const parts = [...svg.querySelectorAll<SVGGElement>(".part")];
    const back = svg.querySelector<SVGGElement>(".bk")!;
    const leaves = parts.filter((p) => p !== back);
    const brand = document.querySelector<HTMLElement>("[data-brand]");
    const links = document.querySelector<HTMLElement>("[data-nav-links]");
    const steps = [...document.querySelectorAll<HTMLElement>("[data-hero-step]")];
    const art = document.querySelector<HTMLElement>("[data-hero-art]");
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const anims: Animation[] = [];
    const add = (el: Element | null, k: Keyframe[], o: KeyframeAnimationOptions) => {
      if (el) anims.push(el.animate(k, { fill: "both", ...o }));
    };
    const endOf = (g: SVGGElement) => g.style.getPropertyValue("--end");
    let done = false;
    let unmounted = false;

    const finish = () => {
      if (done || unmounted) return;
      done = true;
      root.classList.remove("intro");
      // Drop the animation layers: CSS already holds the final state.
      requestAnimationFrame(() => anims.forEach((a) => a.cancel()));
      remove();
    };
    const skip = () => anims.forEach((a) => a.finish());

    window.scrollTo(0, 0);

    if (reduced) {
      add(mark, [{ opacity: 0 }, { opacity: 1, offset: 0.3 }, { opacity: 1, offset: 0.6 }, { opacity: 0 }], { duration: 1100 });
      leaves.forEach((g) => add(g, [{ transform: "none", opacity: 1 }, { transform: "none", opacity: 0, offset: 0.55 }, { transform: endOf(g), opacity: 0, offset: 0.56 }, { transform: endOf(g), opacity: 1 }], { duration: 1500, delay: 200 }));
      add(back, [{ opacity: 1 }, { opacity: 0 }], { duration: 800, delay: 200 });
      [...steps, art, links, brand].forEach((el, i) => add(el, [{ opacity: 0 }, { opacity: 1 }], { duration: 600, delay: 900 + i * 90 }));
    } else {
      // Centre the mark, then compute how it travels to the header wordmark.
      mark.style.left = `${(innerWidth - mark.offsetWidth) / 2}px`;
      mark.style.top = `${(innerHeight - mark.offsetHeight) / 2}px`;
      const a = mark.getBoundingClientRect();
      const b = brand?.getBoundingClientRect();
      const scale = brand ? parseFloat(getComputedStyle(brand).fontSize) / parseFloat(getComputedStyle(mark).fontSize) : 0.25;
      const brandColor = brand ? getComputedStyle(brand).color : "#3b2519";
      const T = 1500;
      const E = "cubic-bezier(.6,0,.25,1)";

      // 01–02: closed garden, the mark appears
      add(mark, [{ opacity: 0, filter: "blur(8px)" }, { opacity: 1, filter: "blur(0)" }], { delay: 400, duration: 1300, easing: "ease-out" });
      // 03–05: a glimpse, a pause, then the foliage parts
      add(back, [{ opacity: 1 }, { offset: 0.22, opacity: 1 }, { offset: 0.4, opacity: 0 }, { opacity: 0 }], { delay: T, duration: 3600, easing: E });
      leaves.forEach((g) =>
        add(
          g,
          [
            { transform: "none" },
            { offset: 0.32, transform: g.dataset.mid, easing: "ease-in-out" },
            { offset: 0.42, transform: g.dataset.mid, easing: E },
            { transform: endOf(g) },
          ],
          { delay: T, duration: 3600, easing: "ease-out" },
        ),
      );
      add(art, [{ transform: "scale(1.1)", filter: "brightness(.55)" }, { transform: "none", filter: "none" }], { delay: T, duration: 4200, easing: "cubic-bezier(.3,0,.2,1)" });
      // The mark takes the wordmark colour as the garden opens, then settles into the header
      add(
        mark,
        [
          { transform: "none", color: getComputedStyle(mark).color },
          { offset: 0.35, transform: "none", color: brandColor, easing: "cubic-bezier(.65,0,.35,1)" },
          { transform: b ? `translate(${b.left - a.left}px, ${b.top - a.top}px) scale(${scale})` : "none", color: brandColor },
        ],
        { delay: 2400, duration: 3200 },
      );
      add(mark, [{ opacity: 1 }, { opacity: 0 }], { delay: 5600, duration: 1 });
      add(brand, [{ opacity: 0 }, { opacity: 1 }], { delay: 5600, duration: 1 });
      // 06: hero text one by one, then the navigation
      steps.forEach((el, i) => add(el, [{ opacity: 0, transform: "translateY(14px)" }, { opacity: 1, transform: "none" }], { delay: 4700 + i * 260, duration: 1300, easing: "ease-out" }));
      add(links, [{ opacity: 0 }, { opacity: 1 }], { delay: 5700, duration: 1000 });
    }

    Promise.all(anims.map((x) => x.finished)).then(finish, finish);

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" || e.key === " " || e.key === "Enter" || e.key.startsWith("Arrow") || e.key === "PageDown") skip();
    };
    const opts = { passive: true } as const;
    window.addEventListener("keydown", onKey);
    window.addEventListener("wheel", skip, opts);
    window.addEventListener("touchmove", skip, opts);
    skipBtn.current?.addEventListener("click", skip);
    function remove() {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("wheel", skip);
      window.removeEventListener("touchmove", skip);
    }
    return () => {
      unmounted = true;
      remove();
      anims.forEach((x) => x.cancel());
      pendingExit = window.setTimeout(() => root.classList.remove("intro"), 50);
    };
  }, []);

  return (
    <>
      <svg
        ref={garden}
        className="garden pointer-events-none absolute inset-0 z-[5] h-full w-full"
        viewBox="0 0 1600 1000"
        preserveAspectRatio="xMidYMid slice"
        aria-hidden
        dangerouslySetInnerHTML={{ __html: gardenMarkup }}
      />
      <div className="entrance" aria-hidden>
        <div ref={logo} className="wordmark fixed left-1/2 top-1/2 z-[60] origin-top-left text-[length:var(--fs-wordmark)] text-on-foliage opacity-0">
          Disa
        </div>
      </div>
      <div className="entrance">
        <button
          ref={skipBtn}
          type="button"
          className="t-label fixed bottom-7 right-[var(--page-padding)] z-[61] min-h-11 cursor-pointer px-0 py-3.5 text-on-foliage opacity-90 max-sm:bottom-20"
        >
          Skip intro
        </button>
      </div>
    </>
  );
}
