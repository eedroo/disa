/**
 * ─────────────────────────────────────────────────────────────────────────────
 *  ITEMS — what the portfolio shows (works, artworks, projects, products…)
 * ─────────────────────────────────────────────────────────────────────────────
 * Every item has a fixed core (title, slug, collection, summary, description,
 * images, published/draft, featured, order) plus the extra `fields` below,
 * stored as JSON in items.fields — so adding a field needs NO migration.
 *
 * Example for an art catalogue (copy into `fields`):
 *   { key: "year", label: "Year", type: "text", showOnCard: true },
 *   { key: "technique", label: "Technique", type: "text" },
 *   { key: "dimensions", label: "Dimensions", type: "text", hint: "e.g. 100 × 80 cm" },
 *   { key: "availability", label: "Availability", type: "select",
 *     options: ["Available", "Reserved", "Sold"], badge: true, filter: true },
 *   { key: "price", label: "Price", type: "text", hint: "Leave empty for 'Price on request'" },
 */
export type ItemFieldType = "text" | "textarea" | "number" | "select" | "boolean" | "url";

export type ItemField = {
  key: string;
  label: string;
  type: ItemFieldType;
  /** Choices for type "select" */
  options?: readonly string[];
  hint?: string;
  required?: boolean;
  /** Show the value under the title on cards in grids */
  showOnCard?: boolean;
  /** Show the value as a small label on the card (e.g. "Unavailable"). Select fields only. */
  badge?: boolean;
  /** With `badge`: only these values are shown as a label (others stay unlabelled). */
  badgeValues?: readonly string[];
  /** Offer this select field as a filter on the works page */
  filter?: boolean;
  /** Hide from the public detail page (internal notes) */
  private?: boolean;
};

export const items = {
  /** Words used on the site and in the backoffice */
  singular: "Work",
  plural: "Works",
  /**
   * While the database has no published works (or there is no database), the
   * site shows the placeholder catalogue in src/content/placeholder-catalogue.ts,
   * so every page can be reviewed before the real photographs arrive.
   * It disappears by itself as soon as one real work is published.
   */
  placeholderCatalogue: true,
  /** URL segment: /works and /works/<slug>. Change together with the folder src/app/(site)/works. */
  basePath: "/works",
  /** Collections group items (series, categories, clients…). Set enabled: false to hide them. */
  collections: { enabled: true, singular: "Collection", plural: "Collections", basePath: "/collections" },
  /** Show an "Enquire" button on each item page, linking to the contact form */
  enquire: true,
  /** Extra fields — see the example above */
  fields: [
    { key: "year", label: "Year", type: "text", showOnCard: true, hint: "e.g. 2026" },
    { key: "medium", label: "Medium", type: "text", hint: "e.g. Oil on canvas" },
    { key: "dimensions", label: "Dimensions", type: "text", hint: "e.g. 120 × 90 cm" },
    {
      key: "availability",
      label: "Availability",
      type: "select",
      options: ["Available", "Unavailable"],
      required: true,
      // Copy V1: in the grid only "Unavailable" is labelled; the work page always shows the state.
      badge: true,
      badgeValues: ["Unavailable"],
    },
    { key: "price", label: "Price (private)", type: "text", hint: "Never shown on the site. For your replies to enquiries.", private: true },
  ] as ItemField[],
} as const;
