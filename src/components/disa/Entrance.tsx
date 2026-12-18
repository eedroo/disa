"use client";

import { useEffect, useRef } from "react";
import { buildGarden, settles, swayKeyframes, walkKeyframes, type GardenLayer } from "./garden";

/* Unmount ends the intro, but a remount straight away (React dev double effects) plays it again. */
let pendingExit: number | undefined;

type Host = HTMLDivElement & { rebuild?: () => Promise<GardenLayer[]> };

/**
 * DS EntranceAnimation — "Secret Garden", on every visit of the Home (about 7 s).
 * 1. the garden is closed and DISA appears in the centre;
 * 2. we walk forward into it: the near plants brush past us and grow as they leave,
 *    each one pushed against the next, swinging back across before going on its way;
 *    the far ones part and stay at the margins (on phones too);
 * 3. the hero work comes out of the shade, DISA takes its chocolate and settles in the
 *    header; 4. hero text one line at a time, then the navigation.
 * Reduced motion: no movement, the garden fades in place (about 1.7 s).
 * Whether to play is decided before first paint by the `intro` class (src/app/layout.tsx).
 */
export function Entrance() {
  const host = useRef<Host>(null);
  const back = useRef<HTMLDivElement>(null);
  const logo = useRef<HTMLDivElement>(null);

  // Build the garden for this screen, and rebuild it (at rest) when the size changes.
  useEffect(() => {
    const el = host.current!;
    let size = "";
    const sizeKey = () => {
      const r = el.getBoundingClientRect();
      return { r, key: `${Math.round(r.width)}x${Math.round(r.height / 80)}` };
    };
    el.rebuild = () => {
      const { r, key } = sizeKey();
      size = key;
      return buildGarden(el, r.width, r.height);
    };
    const maybeBuild = () => {
      if (document.documentElement.classList.contains("intro")) return;
      if (sizeKey().key !== size) el.rebuild!();
    };
    maybeBuild();
    let t: number | undefined;
    const onResize = () => {
      window.clearTimeout(t);
      t = window.setTimeout(maybeBuild, 200);
    };
    window.addEventListener("resize", onResize);
    return () => {
      window.removeEventListener("resize", onResize);
      window.clearTimeout(t);
    };
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    window.clearTimeout(pendingExit);
    if (!root.classList.contains("intro")) return;
    let unmounted = false;
    let cleanup: (() => void) | undefined;
    host.current!.rebuild!().then((layers) => {
      if (!unmounted) cleanup = play(layers);
    });
    return () => {
      unmounted = true;
      cleanup?.();
      pendingExit = window.setTimeout(() => root.classList.remove("intro"), 50);
    };
  }, []);

  /** Runs the choreography on freshly built layers; returns a cleanup. */
  function play(layers: GardenLayer[]) {
    const root = document.documentElement;
    const gardenHost = host.current!;
    const mark = logo.current!;
    const brand = document.querySelector<HTMLElement>("[data-brand]");
    const links = document.querySelector<HTMLElement>("[data-nav-links]");
    const steps = [...document.querySelectorAll<HTMLElement>("[data-hero-step]")];
    const art = document.querySelector<HTMLElement>("[data-hero-art]");
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const anims: Animation[] = [];
    const add = (el: Element | null, k: Keyframe[], o: KeyframeAnimationOptions) => {
      if (!el) return;
      const anim = el.animate(k, { fill: "both", ...o });
      // keep finished animations: the browser would otherwise drop the walk once the
      // additive sway on the same element ends, and the leaves would jump back closed
      anim.persist();
      anims.push(anim);
    };
    let done = false;
    let stopped = false;

    window.scrollTo(0, 0);
    const W = gardenHost.getBoundingClientRect().width;
    // closed garden: every layer at rest, in front of the hero
    layers.forEach((l) => (l.el.style.transform = "none"));

    const finish = () => {
      if (done || stopped) return;
      done = true;
      layers.forEach((l) => (l.el.style.transform = l.end));
      root.classList.remove("intro");
      requestAnimationFrame(() => anims.forEach((a) => a.cancel()));
    };

    if (reduced) {
      add(mark, [{ opacity: 0 }, { opacity: 1, offset: 0.3 }, { opacity: 1, offset: 0.6 }, { opacity: 0 }], { duration: 1100 });
      layers.forEach((l) =>
        add(
          l.el,
          settles(l.depth)
            ? [{ transform: "none", opacity: 1 }, { transform: "none", opacity: 0, offset: 0.55 }, { transform: l.end, opacity: 0, offset: 0.56 }, { transform: l.end, opacity: 1 }]
            : [{ transform: "none", opacity: 1 }, { transform: "none", opacity: 0 }],
          { duration: 1500, delay: 200 },
        ),
      );
      add(back.current, [{ opacity: 1 }, { opacity: 0 }], { duration: 800, delay: 200 });
      [...steps, art, links, brand].forEach((el, i) => add(el, [{ opacity: 0 }, { opacity: 1 }], { duration: 600, delay: 900 + i * 90 }));
    } else {
      mark.style.left = `${(innerWidth - mark.offsetWidth) / 2}px`;
      mark.style.top = `${(innerHeight - mark.offsetHeight) / 2}px`;
      const a = mark.getBoundingClientRect();
      const b = brand?.getBoundingClientRect();
      const scale = brand ? parseFloat(getComputedStyle(brand).fontSize) / parseFloat(getComputedStyle(mark).fontSize) : 0.25;
      const brandColor = brand ? getComputedStyle(brand).color : "#3b2519";
      // Everything moves from the first frame to the last: no layer waits, none stops halfway.
      // 0. the painted garden appears (softly: it is drawn just before)
      layers.forEach((l) => add(l.el, [{ opacity: 0 }, { opacity: 1 }], { duration: 350, easing: "ease-out" }));
      // 1. DISA in the garden, while we already start walking
      add(mark, [{ opacity: 0, filter: "blur(10px)" }, { opacity: 1, filter: "blur(0px)" }], { delay: 50, duration: 550, easing: "cubic-bezier(.22,.61,.36,1)" });
      // 2. the walk: it starts slowly and gathers pace; the near plants leave the screen still moving,
      //    the far ones glide to the margins. The sway (rotation only) rides on top, so it never
      //    reverses the movement.
      layers.forEach((l) => {
        const timing = { delay: (4 - l.depth) * 15 + (l.side > 0 ? 10 : 0), duration: settles(l.depth) ? 1900 : 1500 };
        add(l.el, walkKeyframes(l), { ...timing, easing: settles(l.depth) ? "cubic-bezier(.55,.03,.25,1)" : "cubic-bezier(.55,.06,.7,.62)" });
        add(l.el, swayKeyframes(l), { ...timing, composite: "add" });
      });
      add(back.current, [{ opacity: 1 }, { opacity: 0 }], { delay: 600, duration: 900, easing: "cubic-bezier(.5,0,.5,1)" });
      // 3. the work comes out of the shade, as if we were getting closer
      add(art, [{ transform: "scale(1.12)", filter: "brightness(.45) saturate(.8)" }, { transform: "none", filter: "none" }], {
        delay: 300,
        duration: 1600,
        easing: "cubic-bezier(.3,0,.2,1)",
      });
      // DISA takes the wordmark colour while it glides into the header
      add(
        mark,
        [
          { transform: "none", color: getComputedStyle(mark).color },
          { offset: 0.4, color: brandColor },
          { transform: b ? `translate(${b.left - a.left}px, ${b.top - a.top}px) scale(${scale})` : "none", color: brandColor },
        ],
        { delay: 750, duration: 1150, easing: "cubic-bezier(.55,0,.2,1)" },
      );
      add(mark, [{ visibility: "visible" }, { visibility: "hidden" }], { delay: 1900, duration: 1 });
      add(brand, [{ opacity: 0 }, { opacity: 1 }], { delay: 1900, duration: 1 });
      // 4. hero text, then the navigation
      steps.forEach((el, i) => add(el, [{ opacity: 0, transform: "translateY(14px)" }, { opacity: 1, transform: "none" }], { delay: 1250 + i * 110, duration: 650, easing: "ease-out" }));
      add(links, [{ opacity: 0 }, { opacity: 1 }], { delay: 1500, duration: 500 });
    }

    Promise.all(anims.map((x) => x.finished)).then(finish, finish);

    return () => {
      stopped = true;
      anims.forEach((x) => x.cancel());
      layers.forEach((l) => (l.el.style.transform = l.end));
    };
  }

  return (
    <>
      <div ref={host} className="garden pointer-events-none absolute inset-0 z-[5] overflow-hidden" aria-hidden>
        <div ref={back} className="garden-back absolute inset-0 z-0 bg-foliage-900" />
      </div>
      <div className="entrance" aria-hidden>
        <div ref={logo} className="wordmark fixed left-1/2 top-1/2 z-[60] origin-top-left text-[length:var(--fs-wordmark)] text-on-foliage opacity-0">
          Disa
        </div>
      </div>
    </>
  );
}
