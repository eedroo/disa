import { photo } from "@/lib/images";

/** Works index, collection pages and item pages. Editable in Texts → Works. */
export const works = {
  seo: {
    title: "Works — Studio Name",
    description: "Browse the complete portfolio of Studio Name.",
  },
  hero: {
    eyebrow: "Portfolio",
    title: "Works",
    text: "Browse the complete collection.",
    image: photo("works-hero", "Detail of a work"),
  },
  filters: {
    all: "All",
  },
  empty: "New works will be published here soon.",
  item: {
    back: "Back to works",
    enquire: "Enquire about this work",
    previous: "Previous",
    next: "Next",
    related: "More from this collection",
  },
};
