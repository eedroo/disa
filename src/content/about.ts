import { photo } from "@/lib/images";

/** About page. Editable in Texts → About. */
export const about = {
  seo: {
    title: "About — Studio Name",
    description: "Biography, background and approach of Studio Name.",
  },
  hero: {
    eyebrow: "About",
    title: "A short headline about the person or studio",
    image: photo("about-portrait", "Portrait"),
  },
  bio: {
    title: "Biography",
    paragraphs: [
      "First paragraph of the biography: who, where, since when.",
      "Second paragraph: training, influences, path.",
      "Third paragraph: what the work explores today.",
    ],
  },
  process: {
    title: "Approach",
    paragraphs: ["A paragraph about the process, materials or method."],
    image: photo("about-studio", "The studio"),
  },
  cta: {
    title: "Get in touch",
    text: "Enquiries, commissions and collaborations are welcome.",
    button: { label: "Contact", href: "/contact" },
  },
};
