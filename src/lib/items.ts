/**
 * Public data access for items and collections. Pages only talk to these
 * functions. Without DATABASE_URL (or if it is unreachable) they return empty
 * lists, and the pages show their empty states.
 */
import "server-only";
import { cache } from "react";
import { items as itemConfig, type ItemField } from "@/config/items";
import { placeholderCollections, placeholderWorks } from "@/content/placeholder-catalogue";
import { sql } from "@/lib/db";
import type { PaintingSpec } from "@/lib/placeholder-art";

export type ItemImage = { id: number; url: string; alt: string };

export type Collection = {
  id: number;
  slug: string;
  title: string;
  description: string;
  cover: string | null;
  count: number;
};

/* ───────────── Placeholder catalogue (src/content/placeholder-catalogue.ts) ───────────── */

const PLACEHOLDER_IDS = 900000;

const featuredRank = new Map(placeholderWorks.map((w) => [w.slug, w.featured ?? 0]));

const placeholderItems: Item[] = placeholderWorks.map((w, i) => {
  const ci = placeholderCollections.findIndex((c) => c.slug === w.collection);
  return {
    id: PLACEHOLDER_IDS + i,
    slug: w.slug,
    title: w.title,
    summary: "",
    description: "",
    fields: { year: w.year, medium: w.medium, dimensions: w.dimensions, availability: w.availability },
    featured: Boolean(w.featured),
    collection: ci >= 0 ? { id: PLACEHOLDER_IDS + ci, slug: placeholderCollections[ci].slug, title: placeholderCollections[ci].title } : null,
    images: [],
    art: { ...w.art, seed: 101 + i * 37 },
  };
});

const placeholderCollectionList: Collection[] = placeholderCollections.map((c, i) => ({
  id: PLACEHOLDER_IDS + i,
  slug: c.slug,
  title: c.title,
  description: c.description,
  cover: null,
  count: placeholderItems.filter((it) => it.collection?.slug === c.slug).length,
}));

export type Item = {
  id: number;
  slug: string;
  title: string;
  summary: string;
  description: string;
  fields: Record<string, string | number | boolean | null>;
  featured: boolean;
  collection: { id: number; slug: string; title: string } | null;
  images: ItemImage[];
  /** Placeholder catalogue only: the generated painting shown instead of photos */
  art?: PaintingSpec;
};

async function fromDb<T>(label: string, query: () => Promise<T>, fallback: T): Promise<T> {
  if (!sql) return fallback;
  try {
    return await query();
  } catch (err) {
    console.error(`[items] ${label}: database unavailable`, err);
    return fallback;
  }
}

type ItemRow = Omit<Item, "collection" | "images"> & {
  collection_id: number | null;
  collection_slug: string | null;
  collection_title: string | null;
  images: ItemImage[] | null;
};

const toItem = (r: ItemRow): Item => ({
  id: r.id,
  slug: r.slug,
  title: r.title,
  summary: r.summary,
  description: r.description,
  fields: r.fields ?? {},
  featured: r.featured,
  collection: r.collection_id ? { id: r.collection_id, slug: r.collection_slug!, title: r.collection_title! } : null,
  images: r.images ?? [],
});

/** Every published item, in the order set in the backoffice (or the placeholder catalogue while there is none). */
export const getPublishedItems = cache(async (): Promise<Item[]> => {
  const real = await getRealItems();
  return real.length === 0 && itemConfig.placeholderCatalogue ? placeholderItems : real;
});

/** True while the site shows the placeholder catalogue. */
export async function usingPlaceholders(): Promise<boolean> {
  return itemConfig.placeholderCatalogue && (await getRealItems()).length === 0;
}

const getRealItems = cache(
  (): Promise<Item[]> =>
    fromDb(
      "items",
      async () => {
        const rows = await sql!<ItemRow[]>`
          SELECT i.id, i.slug, i.title, i.summary, i.description, i.fields, i.featured,
                 c.id AS collection_id, c.slug AS collection_slug, c.title AS collection_title,
                 (SELECT json_agg(json_build_object('id', m.id, 'url', m.url, 'alt', m.alt) ORDER BY m.position, m.id)
                    FROM item_images m WHERE m.item_id = i.id) AS images
          FROM items i
          LEFT JOIN collections c ON c.id = i.collection_id AND c.published
          WHERE i.published
          ORDER BY i.position, i.id`;
        return rows.map(toItem);
      },
      [],
    ),
);

export async function getFeaturedItems(limit = 6): Promise<Item[]> {
  const all = await getPublishedItems();
  const featured = all.filter((i) => i.featured);
  if (await usingPlaceholders()) featured.sort((a, b) => (featuredRank.get(a.slug) ?? 0) - (featuredRank.get(b.slug) ?? 0));
  return (featured.length ? featured : all).slice(0, limit);
}

export async function getItem(slug: string): Promise<Item | null> {
  return (await getPublishedItems()).find((i) => i.slug === slug) ?? null;
}

/** Published collections that have at least one published item. */
export const getCollections = cache(async (): Promise<Collection[]> => {
  if (!itemConfig.collections.enabled) return [];
  return (await usingPlaceholders()) ? placeholderCollectionList : getRealCollections();
});

const getRealCollections = cache(
  (): Promise<Collection[]> =>
    fromDb(
          "collections",
          async () => [
            ...(await sql!<Collection[]>`
              SELECT c.id, c.slug, c.title, c.description,
                     coalesce(c.cover_url, (
                       SELECT m.url FROM items i JOIN item_images m ON m.item_id = i.id
                       WHERE i.collection_id = c.id AND i.published ORDER BY i.position, i.id, m.position, m.id LIMIT 1
                     )) AS cover,
                     (SELECT count(*)::int FROM items i WHERE i.collection_id = c.id AND i.published) AS count
              FROM collections c
              WHERE c.published
              ORDER BY c.position, c.id`),
          ].filter((c) => c.count > 0),
          [],
        ),
);

export async function getCollection(slug: string): Promise<Collection | null> {
  return (await getCollections()).find((c) => c.slug === slug) ?? null;
}

/* ───────────── Field helpers ───────────── */

/** "Yes"/"No" for booleans, the plain value otherwise; null when empty. */
export function formatField(field: ItemField, value: unknown): string | null {
  if (value === null || value === undefined || value === "") return null;
  if (field.type === "boolean") return value ? "Yes" : null;
  return String(value);
}

/** Fields to show on the public item page, with their formatted values. */
export function publicFields(item: Item) {
  return itemConfig.fields
    .filter((f) => !f.private)
    .map((f) => ({ field: f, value: formatField(f, item.fields[f.key]) }))
    .filter((f): f is { field: ItemField; value: string } => f.value !== null);
}

export function cardLine(item: Item): string {
  return itemConfig.fields
    .filter((f) => f.showOnCard && !f.private)
    .map((f) => formatField(f, item.fields[f.key]))
    .filter(Boolean)
    .join(" · ");
}

export function cardBadge(item: Item): string | null {
  const f = itemConfig.fields.find((x) => x.badge && x.type === "select");
  const value = f ? formatField(f, item.fields[f.key]) : null;
  if (!f || !value) return null;
  return !f.badgeValues || f.badgeValues.includes(value) ? value : null;
}

/** Value of the availability field (Available / Unavailable), if the site has one. */
export function availability(item: Item): string | null {
  const v = item.fields.availability;
  return typeof v === "string" && v ? v : null;
}

/** Select fields offered as filters on the works page, with the values in use. */
export function filterOptions(list: Item[]) {
  return itemConfig.fields
    .filter((f) => f.filter && f.type === "select" && !f.private)
    .map((f) => ({
      field: f,
      values: (f.options ?? []).filter((o) => list.some((i) => i.fields[f.key] === o)),
    }))
    .filter((f) => f.values.length > 1);
}
