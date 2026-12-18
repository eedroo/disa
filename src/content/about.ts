import { photo } from "@/lib/images";

/**
 * About — copy V1 (04 About). A proposal built on Disa's answers so far, not a
 * definitive biography: V2 depends on her briefing. Editable in Texts → About.
 */
export const about = {
  seo: {
    title: "About — Disa",
    description: "Disa is an adventurous, eclectic and nonconformist painter based in Portugal.",
  },
  intro: {
    eyebrow: "About",
    title: "About Disa",
    statement: "An artist in constant evolution.",
    paragraphs: [
      "Adventurous, eclectic and nonconformist, Disa approaches painting with an open mind and an instinctive sense of exploration.",
      "Her practice is ever-changing, shaped by ideas, unexpected impulses and the freedom to follow wherever inspiration leads.",
    ],
    image: photo("about-portrait", "Editorial portrait of Disa"),
  },
  artist: {
    title: "A journey without a fixed direction.",
    paragraphs: [
      "Painting has been part of Disa’s life for as long as she can remember.",
      "What began as spontaneous drawings across school papers, books and desks gradually became a way of exploring ideas, expressing energy and discovering new ways of seeing.",
      "Today, she continues to approach her work with the same curiosity and openness, allowing each piece to find its own direction.",
    ],
    images: [photo("about-studio", "Disa’s studio"), photo("about-process", "Hands at work, materials and process")],
  },
  approach: {
    title: "Following the flow.",
    paragraphs: [
      "For Disa, the creative process is never entirely predictable.",
      "Ideas can emerge suddenly, take unexpected forms and lead to places she did not anticipate. Like water finding its way through a landscape, her practice moves, adapts and transforms.",
      "There is no single subject to follow, nor a fixed formula to repeat.",
      "Only the freedom to create and see where the process leads.",
    ],
    image: photo("about-detail", "Detail of a painting by Disa"),
  },
  portugal: {
    word: "Portugal",
    title: "Currently based in Portugal.",
    paragraphs: [
      "Living in Portugal, Disa draws inspiration from the country's history and the environment around her.",
      "It is part of the context in which her practice continues to evolve.",
    ],
    image: photo("about-portugal", "A place in Portugal close to Disa"),
  },
  closing: {
    title: "Ever changing. Always exploring.",
    text: "Every work is a new beginning, an invitation to discover something that may be felt before it can be explained.",
    cta: { label: "Explore the works", href: "/works" },
  },
};
