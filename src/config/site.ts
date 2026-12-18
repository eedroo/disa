/**
 * ─────────────────────────────────────────────────────────────────────────────
 *  SITE CONFIGURATION — the first file to edit for a new client.
 * ─────────────────────────────────────────────────────────────────────────────
 * Identity, navigation, contact channels and contact-form topics.
 * Visible copy lives in src/content/* (editable in the backoffice → Texts).
 * Colours and fonts live in src/app/globals.css and src/app/layout.tsx.
 */
import { items } from "./items";

export const site = {
  /** Shown in the header, footer, backoffice and page titles */
  name: "Disa",
  /** Short line under the name in the footer (editable in Texts → All pages) */
  tagline: "Paintings & Works",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
  /** <html lang> and Open Graph locale */
  lang: "en",
  locale: "en_GB",
  /** Browser UI colour on phones; match --color-paper in globals.css */
  themeColor: "#f4f0e8",
} as const;

/** Main menu. The works entry follows src/config/items.ts. */
export const navigation = [
  { label: items.plural, href: items.basePath },
  { label: "About", href: "/about" },
  { label: "Contact", href: "/contact" },
] as const;

export const legalLinks = [{ label: "Privacy Policy", href: "/privacy-policy" }] as const;

/**
 * Contact and social channels. Each one becomes a field in the backoffice
 * (Links & contacts); empty channels are hidden on the site. `default` is used
 * until the backoffice saves a value. Add or remove entries freely; an `icon`
 * must exist in src/components/ui/Icons.tsx (channelIcons in SocialLinks.tsx).
 */
export type ChannelDef = {
  key: string;
  label: string;
  kind: "email" | "phone" | "url";
  group: "contact" | "social";
  icon?: "mail" | "phone" | "instagram" | "facebook" | "linkedin" | "behance" | "x" | "tiktok" | "youtube" | "whatsapp";
  default: string;
};

export const channels: ChannelDef[] = [
  /* Disa's professional email is still to be created: empty = hidden on the site until saved in the backoffice. */
  { key: "email", label: "Email", kind: "email", group: "contact", icon: "mail", default: "" },
  { key: "instagram_url", label: "Instagram", kind: "url", group: "social", icon: "instagram", default: "https://www.instagram.com/auntiegriselda/" },
];

/** Contact form. Messages are stored in the database and listed in the backoffice (Messages). */
export const contactForm = {
  /** Enquiry types (Contact & CRM functional spec V1, 2.2). */
  topics: ["Artwork enquiry", "Exhibition", "Collaboration", "Press / Media", "General enquiry"],
  /** Preselected on the Contact page */
  defaultTopic: "General enquiry",
  /** Preselected when the visitor arrives from a work's "Enquire" button */
  itemTopic: "Artwork enquiry",
} as const;

/** Backoffice behaviour */
export const backoffice = {
  /** Lock page titles/descriptions (seo.*) against edits in Texts, to protect search ranking. */
  lockSeoTexts: false,
  /** Lock section headings (*.title) against edits in Texts. */
  lockHeadings: false,
} as const;
