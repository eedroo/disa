import Image from "next/image";
import type { CSSProperties } from "react";
import { isGif } from "@/lib/images";
import type { Item } from "@/lib/items";
import { detailViewBox, paintingSvg } from "@/lib/placeholder-art";

type Props = {
  item: Item;
  /** Which image of the work (0 = cover) */
  index?: number;
  /** Placeholder only: a square detail of the painting, at relative (x, y) with relative size */
  detail?: { x: number; y: number; size: number };
  sizes?: string;
  priority?: boolean;
  className?: string;
  /** Slow 1.5% zoom when the surrounding link is hovered (cards) */
  hover?: boolean;
  /** Extra attributes for the entrance animation */
  dataHeroArt?: boolean;
};

/**
 * A work, always in its original proportion and never cropped (DS ArtworkCard).
 * Photo uploaded in the backoffice → generated placeholder painting → empty place.
 */
export function Artwork({ item, index = 0, detail, sizes = "100vw", priority, className = "", hover, dataHeroArt }: Props) {
  const image = item.images[index];
  const hoverClass = hover ? "art-hover" : "";
  const heroAttr = dataHeroArt ? { "data-hero-art": "" } : {};

  if (image) {
    return (
      <span className={`block ${hoverClass} ${className}`} {...heroAttr}>
        <Image
          src={image.url}
          alt={image.alt || item.title}
          width={1600}
          height={2000}
          sizes={sizes}
          priority={priority}
          unoptimized={isGif(image.url)}
          className="block h-auto max-h-[85svh] w-full object-contain"
        />
      </span>
    );
  }

  if (item.art) {
    const ratio = detail ? "1 / 1" : `${item.art.ratio[0]} / ${item.art.ratio[1]}`;
    const svg = paintingSvg(item.art, `${item.title}, placeholder painting`, {
      viewBox: detail ? detailViewBox(item.art, detail.x, detail.y, detail.size) : undefined,
      key: detail ? `d${Math.round(detail.x * 100)}${Math.round(detail.y * 100)}` : undefined,
    });
    return (
      <span
        className={`art ${hoverClass} ${className}`}
        style={{ "--r": ratio } as CSSProperties}
        dangerouslySetInnerHTML={{ __html: svg }}
        {...heroAttr}
      />
    );
  }

  return (
    <span className={`art ${className}`} role="img" aria-label={`${item.title}, image to come`} {...heroAttr}>
      <span className="t-caption absolute bottom-3 left-3">Image to come</span>
    </span>
  );
}

/** Width that keeps very tall works within the screen height (DS WorksGrid: at most ~85vh tall). */
export function artworkWidth(item: Item, vh = 80): CSSProperties {
  if (!item.art || item.images.length) return {};
  return { width: `min(100%, calc(${vh}svh * ${item.art.ratio[0]} / ${item.art.ratio[1]}))` };
}
