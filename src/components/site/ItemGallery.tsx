"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { Close } from "@/components/ui/Icons";
import type { ItemImage } from "@/lib/items";

const gif = (src: string) => /\.gif($|\?)/i.test(src);

/** Item images: large current image, thumbnails, and a full-screen view on click. */
export function ItemGallery({ images, title }: { images: ItemImage[]; title: string }) {
  const [index, setIndex] = useState(0);
  const [zoom, setZoom] = useState(false);
  const current = images[index];

  useEffect(() => {
    if (!zoom) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setZoom(false);
      if (e.key === "ArrowRight") setIndex((i) => (i + 1) % images.length);
      if (e.key === "ArrowLeft") setIndex((i) => (i - 1 + images.length) % images.length);
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [zoom, images.length]);

  if (!current) {
    return <div className="flex aspect-[4/5] items-center justify-center bg-gradient-to-br from-accent-soft to-line text-xs uppercase tracking-[0.2em] text-ink/35">No image</div>;
  }

  return (
    <div>
      <button type="button" onClick={() => setZoom(true)} className="relative block aspect-[4/5] w-full cursor-zoom-in overflow-hidden bg-line" aria-label="View full screen">
        <Image src={current.url} alt={current.alt || title} fill priority sizes="(min-width: 1024px) 55vw, 100vw" unoptimized={gif(current.url)} className="object-contain" />
      </button>

      {images.length > 1 && (
        <ul className="mt-4 grid grid-cols-5 gap-2 sm:grid-cols-6">
          {images.map((img, i) => (
            <li key={img.id}>
              <button
                type="button"
                onClick={() => setIndex(i)}
                aria-label={`Image ${i + 1}`}
                aria-current={i === index}
                className={`relative block aspect-square w-full overflow-hidden bg-line transition ${i === index ? "ring-1 ring-ink ring-offset-2 ring-offset-paper" : "opacity-70 hover:opacity-100"}`}
              >
                <Image src={img.url} alt="" fill sizes="120px" unoptimized={gif(img.url)} className="object-cover" />
              </button>
            </li>
          ))}
        </ul>
      )}

      {zoom && (
        <div role="dialog" aria-modal="true" aria-label={title} className="fixed inset-0 z-[70] bg-ink/95" onClick={() => setZoom(false)}>
          <Image src={current.url} alt={current.alt || title} fill sizes="100vw" unoptimized={gif(current.url)} className="object-contain p-4 sm:p-10" />
          <button type="button" onClick={() => setZoom(false)} aria-label="Close" className="absolute right-4 top-4 p-2 text-paper">
            <Close width={26} height={26} />
          </button>
          {images.length > 1 && (
            <p className="absolute bottom-5 left-1/2 -translate-x-1/2 text-xs tracking-[0.2em] text-paper/70">
              {index + 1} / {images.length}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
