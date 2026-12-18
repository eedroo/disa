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
  /** Show the value as a small label on the card image (e.g. "Sold"). Select fields only. */
  badge?: boolean;
  /** Offer this select field as a filter on the works page */
  filter?: boolean;
  /** Hide from the public detail page (internal notes) */
  private?: boolean;
};

export const items = {
  /** Words used on the site and in the backoffice */
  singular: "Work",
  plural: "Works",
  /** URL segment: /works and /works/<slug>. Change together with the folder src/app/(site)/works. */
  basePath: "/works",
  /** Collections group items (series, categories, clients…). Set enabled: false to hide them. */
  collections: { enabled: true, singular: "Collection", plural: "Collections", basePath: "/collections" },
  /** Show an "Enquire" button on each item page, linking to the contact form */
  enquire: true,
  /** Extra fields — see the example above */
  fields: [
    { key: "year", label: "Year", type: "text", showOnCard: true },
    { key: "details", label: "Details", type: "text", hint: "Materials, dimensions, role… one short line" },
  ] as ItemField[],
} as const;
