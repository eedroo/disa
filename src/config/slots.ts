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

const LANDSCAPE = "Landscape 3:2";
const PORTRAIT = "Portrait 4:5";
const SQUARE = "Square 1:1";

/*
 * Works (paintings) are not slots: they are added in Backoffice → Works.
 * The Home hero shows the first featured work. These are the other photos.
 */
export const slotGroups: SlotGroup[] = [
  {
    page: "Home",
    href: "/",
    slots: [
      { slot: "home-portrait", label: "Portrait beside “An ever-changing practice.”", format: "Portrait 3:4", borrowsFrom: "about-portrait" },
      { slot: "instagram-1", label: "Instagram 1", format: SQUARE },
      { slot: "instagram-2", label: "Instagram 2", format: SQUARE },
      { slot: "instagram-3", label: "Instagram 3", format: SQUARE },
      { slot: "instagram-4", label: "Instagram 4", format: SQUARE },
      // "Get in touch" background slideshow: only the slides that have a photo are shown
      { slot: "home-contact-1", label: "“Get in touch” slideshow, photo 1", format: "Landscape 16:9" },
      { slot: "home-contact-2", label: "“Get in touch” slideshow, photo 2", format: "Landscape 16:9" },
      { slot: "home-contact-3", label: "“Get in touch” slideshow, photo 3", format: "Landscape 16:9" },
      { slot: "home-contact-4", label: "“Get in touch” slideshow, photo 4", format: "Landscape 16:9" },
    ],
  },
  {
    page: "About",
    href: "/about",
    slots: [
      { slot: "about-portrait", label: "Editorial portrait", format: PORTRAIT, alsoUsedOn: "Home, until it has its own portrait" },
      { slot: "about-studio", label: "Studio", format: PORTRAIT },
      { slot: "about-process", label: "Process (hands, materials)", format: LANDSCAPE },
      { slot: "about-detail", label: "Detail of a painting", format: "Portrait 3:4" },
      { slot: "about-portugal", label: "Portugal", format: LANDSCAPE },
    ],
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
