import Image from "next/image";
import { isGif, type ImageContent } from "@/lib/images";
import { getMediaOverrides } from "@/lib/media-slots";
import { paintingSvg, type PaintingSpec } from "@/lib/placeholder-art";

type Props = {
  image: ImageContent;
  className?: string;
  sizes?: string;
  priority?: boolean;
  /** Placeholder mood while final photography is not in place */
  tone?: "light" | "dark";
  /**
   * While there is no photo: a generated picture instead of the flat placeholder
   * (DS: muted greys for photos, varied palettes for painting details/Instagram).
   * `caption` is written on it, e.g. "Portrait placeholder".
   */
  placeholder?: { art: PaintingSpec; caption?: string };
};

/**
 * Renders, in order of preference: the official photo saved in the backoffice
 * for `image.slot`, the file in /public/images, then the same two for
 * `image.fallback` (a slot whose photo is borrowed until this one has its own),
 * or a neutral placeholder naming the slot (so it is easy to find in the backoffice).
 */
export async function EditorialImage({ image: given, className = "", sizes = "100vw", priority, tone = "light", placeholder }: Props) {
  const overrides = await getMediaOverrides();
  const own = given.slot ? overrides.get(given.slot) : undefined;
  const borrowed = given.fallback ? overrides.get(given.fallback.slot) : undefined;
  const image = {
    ...given,
    src: own?.image_url || given.src || borrowed?.image_url || given.fallback?.src || null,
    alt: own?.alt || given.alt,
  };
  // Background images pass "absolute"; adding "relative" too would collapse them to zero height.
  const position = /(^|\s)(absolute|fixed)(\s|$)/.test(className) ? "" : "relative";

  if (image.src) {
    return (
      <div className={`${position} overflow-hidden ${className}`}>
        <Image src={image.src} alt={image.alt} fill sizes={sizes} priority={priority} unoptimized={isGif(image.src)} className="object-cover" />
      </div>
    );
  }

  if (placeholder) {
    return (
      <div
        data-placeholder="image"
        title={image.slot ? `Image place: ${image.slot}` : undefined}
        className={`${position} overflow-hidden bg-placeholder [&>svg]:block [&>svg]:size-full ${className}`}
        dangerouslySetInnerHTML={{ __html: paintingSvg(placeholder.art, image.alt, { caption: placeholder.caption, key: image.slot }) }}
      />
    );
  }

  return (
    <div
      role="img"
      aria-label={image.alt}
      data-placeholder="image"
      className={`${position} overflow-hidden ${tone === "dark" ? "bg-ink-soft" : "bg-placeholder"} ${className}`}
    >
      <span className={`absolute bottom-3 left-3 text-xs ${tone === "dark" ? "text-paper/60" : "text-subtle"}`}>
        {image.slot ? `Image · ${image.slot}` : "Image"}
      </span>
    </div>
  );
}
