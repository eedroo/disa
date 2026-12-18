import { media, photo } from "@/lib/images";

/**
 * Home copy. Default texts: the backoffice (Texts → Home) can override every
 * string here. Images are named places (src/config/slots.ts), replaced in
 * the backoffice (Images).
 */
export const home = {
  seo: {
    title: "Studio Name — Selected works",
    description: "Portfolio of Studio Name: selected works, collections and contact.",
  },
  hero: {
    eyebrow: "Portfolio",
    title: "Selected works",
    text: "A short sentence that introduces the person or studio behind the work.",
    cta: { label: "View the works", href: "/works" },
    media: media("home-hero", "Featured work"),
  },
  intro: {
    title: "About the work",
    paragraphs: [
      "Two or three sentences about the practice, the approach or what makes this work distinctive.",
    ],
  },
  featured: {
    eyebrow: "Featured",
    title: "Highlights",
    cta: { label: "All works", href: "/works" },
  },
  collections: {
    eyebrow: "Collections",
    title: "Explore by collection",
  },
  about: {
    eyebrow: "About",
    title: "The person behind the work",
    text: "A short biography teaser. The full story lives on the About page.",
    cta: { label: "Read more", href: "/about" },
    image: photo("home-about", "Portrait", "about-portrait"),
  },
  contact: {
    title: "Let’s talk",
    text: "For enquiries, commissions or collaborations, get in touch.",
    cta: { label: "Contact", href: "/contact" },
  },
};
