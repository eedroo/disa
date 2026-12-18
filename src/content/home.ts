import { photo } from "@/lib/images";

/**
 * Home — copy V1 (02_Copywriting/01 Home). Editable in Backoffice → Texts → Home.
 * The hero work is the first "featured" work; Selected Works are the next four.
 */
export const home = {
  seo: {
    title: "Disa — Paintings & Works",
    description: "Paintings and works by Disa, an artist based in Portugal. Some things are meant to be felt, not explained.",
  },
  hero: {
    eyebrow: "Paintings & Works",
    statement: "Some things are meant to be felt, not explained.",
    cta: { label: "Explore the works", href: "/works" },
  },
  selected: {
    title: "Selected Works",
    text: "A selection of paintings, each following its own direction.",
    cta: { label: "View all works", href: "/works" },
  },
  intro: {
    title: "An ever-changing practice.",
    paragraphs: [
      "Adventurous, eclectic and nonconformist, Disa approaches painting as an ongoing journey of discovery.",
      "Following intuition, sudden ideas and unexpected directions, her work is never confined to a single subject or way of seeing.",
    ],
    cta: { label: "Discover Disa", href: "/about" },
    image: photo("home-portrait", "Portrait of Disa", "about-portrait"),
  },
  instagram: {
    title: "Beyond the canvas.",
    text: "A glimpse into Disa’s world, her works and the moments in between.",
    cta: { label: "Follow @auntiegriselda" },
    posts: [
      photo("instagram-1", "Instagram post by Disa"),
      photo("instagram-2", "Instagram post by Disa"),
      photo("instagram-3", "Instagram post by Disa"),
      photo("instagram-4", "Instagram post by Disa"),
    ],
  },
  contact: {
    title: "Found something that speaks to you?",
    text: "For enquiries about available works, exhibitions, collaborations or simply to get in touch.",
    cta: { label: "Get in touch", href: "/contact" },
    slides: [
      photo("home-contact-1", "Disa's studio"),
      photo("home-contact-2", "Disa's studio"),
      photo("home-contact-3", "Disa's studio"),
      photo("home-contact-4", "Disa's studio"),
    ],
  },
};
