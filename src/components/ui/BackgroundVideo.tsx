"use client";

import { useEffect, useRef } from "react";
import type { VideoSource } from "@/lib/images";

/**
 * Muted looping video. Respects reduced-motion by staying on its first frame.
 * `lazy`: downloads only when near the viewport and pauses off-screen
 * (used where several play at once, e.g. the home gallery preview).
 */
export function BackgroundVideo({ video, className = "", lazy = false }: { video: VideoSource; className?: string; lazy?: boolean }) {
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    let inView = !lazy;
    const apply = () => (inView && !query.matches ? el.play().catch(() => {}) : el.pause());

    let io: IntersectionObserver | undefined;
    if (lazy) {
      io = new IntersectionObserver(
        ([entry]) => {
          inView = entry.isIntersecting;
          if (inView && el.preload === "none") el.preload = "auto";
          apply();
        },
        { rootMargin: "200px 0px" },
      );
      io.observe(el);
    }
    apply();
    query.addEventListener("change", apply);
    return () => {
      io?.disconnect();
      query.removeEventListener("change", apply);
    };
  }, [lazy]);

  return (
    <video
      ref={ref}
      autoPlay={!lazy}
      muted
      loop
      playsInline
      preload={lazy ? "none" : "metadata"}
      aria-hidden
      tabIndex={-1}
      className={`h-full w-full object-cover ${className}`}
    >
      {video.mobileSrc && <source src={video.mobileSrc} media="(max-width: 767px)" type="video/mp4" />}
      <source src={video.src} type={video.src.endsWith(".webm") ? "video/webm" : "video/mp4"} />
    </video>
  );
}
