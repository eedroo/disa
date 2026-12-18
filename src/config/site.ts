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
  name: "Studio Name",
  /** Short line under the name in the footer (editable in Texts → All pages) */
  tagline: "Selected works and projects.",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
  /** <html lang> and Open Graph locale */
  lang: "en",
  locale: "en_GB",
  /** Browser UI colour on phones; match --color-paper in globals.css */
  themeColor: "#f5f3ef",
} as const;

/** Main menu. The works entry follows src/config/items.ts. */
export const navigation = [
  { label: "Home", href: "/" },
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
  { key: "email", label: "Email", kind: "email", group: "contact", icon: "mail", default: "hello@example.com" },
  { key: "phone", label: "Phone", kind: "phone", group: "contact", icon: "phone", default: "" },
  { key: "instagram_url", label: "Instagram", kind: "url", group: "social", icon: "instagram", default: "" },
  { key: "facebook_url", label: "Facebook", kind: "url", group: "social", icon: "facebook", default: "" },
  { key: "linkedin_url", label: "LinkedIn", kind: "url", group: "social", icon: "linkedin", default: "" },
  { key: "behance_url", label: "Behance", kind: "url", group: "social", icon: "behance", default: "" },
];

/** Contact form. Messages are stored in the database and listed in the backoffice (Messages). */
export const contactForm = {
  /** Options of the "subject" select. The first one is preselected. */
  topics: ["General enquiry", "Work enquiry", "Collaboration", "Press / Media"],
  /** Preselected when the visitor arrives from a work's "Enquire" button */
  itemTopic: "Work enquiry",
} as const;

/** Backoffice behaviour */
export const backoffice = {
  /** Lock page titles/descriptions (seo.*) against edits in Texts, to protect search ranking. */
  lockSeoTexts: false,
  /** Lock section headings (*.title) against edits in Texts. */
  lockHeadings: false,
} as const;
