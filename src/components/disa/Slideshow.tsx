"use client";

import { Children, useEffect, useState, type ReactNode } from "react";

/** Time each picture stays on screen; the crossfade takes the last 1.8 s of it. */
const EACH = 6000;

/**
 * Background slideshow: the pictures crossfade slowly while the visible one
 * zooms in a touch. Pauses while the section is off-screen or the tab is hidden.
 * Reduced motion: the first picture only.
 */
export function Slideshow({ children }: { children: ReactNode }) {
  const slides = Children.toArray(children);
  const [active, setActive] = useState(0);

  useEffect(() => {
    if (slides.length < 2 || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let id = 0;
    const start = () => {
      if (!id) id = window.setInterval(() => setActive((a) => (a + 1) % slides.length), EACH);
    };
    const stop = () => {
      window.clearInterval(id);
      id = 0;
    };
    start();
    const onVisibility = () => (document.hidden ? stop() : start());
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      stop();
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [slides.length]);

  return (
    <div className="slideshow absolute inset-0" aria-hidden>
      {slides.map((slide, i) => (
        <div key={i} className="slideshow__slide" data-active={i === active || undefined}>
          {slide}
        </div>
      ))}
    </div>
  );
}
