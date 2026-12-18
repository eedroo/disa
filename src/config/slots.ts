/**
 * ─────────────────────────────────────────────────────────────────────────────
 *  IMAGE PLACES ("slots") — every page image the backoffice can replace
 * ─────────────────────────────────────────────────────────────────────────────
 * A component asks for an image by slot name (see `photo()` in src/lib/images.ts).
 * The site shows, in order: the image uploaded in the backoffice (Images), a file
 * public/images/<slot>.(webp|jpg|png…), then a neutral placeholder.
 *
 * To add one: add it here, then use `photo("<slot>", "alt text")` in the page.
 * Slot names are also the SEO file names of uploads: lowercase-with-hyphens.
 */
export type Slot = {
  slot: string;
  label: string;
  format: string;
  /** "background": full-width video behind the section (photo is its cover).
   *  "clip": short loop that plays in place of the photo. */
  video?: "background" | "clip";
  /** Until this slot has its own photo, the site shows this other slot's photo. */
  borrowsFrom?: string;
  /** Where else on the site this same photo appears. */
  alsoUsedOn?: string;
  /** Accepts an animated GIF as well as a photo. */
  gif?: boolean;
};

export type SlotGroup = { page: string; href: string; slots: Slot[] };

const LANDSCAPE = "Landscape 16:9";
const PORTRAIT = "Portrait 4:5";

export const slotGroups: SlotGroup[] = [
  {
    page: "Home",
    href: "/",
    slots: [
      { slot: "home-hero", label: "Hero (full screen)", format: `${LANDSCAPE} · at least 2000 px wide`, video: "background" },
      { slot: "home-about", label: "About preview", format: PORTRAIT, borrowsFrom: "about-portrait" },
    ],
  },
  {
    page: "Works",
    href: "/works",
    slots: [{ slot: "works-hero", label: "Header", format: `${LANDSCAPE} · wide, calm image` }],
  },
  {
    page: "About",
    href: "/about",
    slots: [
      { slot: "about-portrait", label: "Portrait", format: PORTRAIT },
      { slot: "about-studio", label: "Studio / process", format: LANDSCAPE },
    ],
  },
  {
    page: "Contact",
    href: "/contact",
    slots: [{ slot: "contact-side", label: "Image beside the form", format: PORTRAIT }],
  },
  {
    page: "Sharing",
    href: "/",
    slots: [{ slot: "og-image", label: "Preview when a link is shared (WhatsApp, social)", format: "Exactly 1200 × 630" }],
  },
];

export const allSlots = slotGroups.flatMap((g) => g.slots);
export const isKnownSlot = (slot: string) => allSlots.some((s) => s.slot === slot);
export const slotAcceptsGif = (slot: string) => allSlots.some((s) => s.slot === slot && s.gif);
export const slotVideoKind = (slot: string) => allSlots.find((s) => s.slot === slot)?.video;
export const slotLabel = (slot: string) => {
  const group = slotGroups.find((g) => g.slots.some((s) => s.slot === slot));
  const found = group?.slots.find((s) => s.slot === slot);
  return found && group ? `${group.page} · ${found.label}` : slot;
};
