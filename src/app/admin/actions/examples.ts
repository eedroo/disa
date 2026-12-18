"use server";

import { redirect } from "next/navigation";
import sharp from "sharp";
import { sql as maybeSql } from "@/lib/db";
import { FormError, handle, revalidateSite, type FormState } from "@/lib/admin/form";
import { requireAdmin } from "@/lib/admin/session";
import { storeFile } from "@/lib/admin/storage";
import { placeholderCollections, placeholderWorks } from "@/content/placeholder-catalogue";
import { paintingSvg } from "@/lib/placeholder-art";

/**
 * Turns the example catalogue (src/content/placeholder-catalogue.ts) into real
 * works and collections in the database, each with its generated painting saved
 * as a real image, so they can be edited in the backoffice and their photos
 * swapped one by one. Safe to run again: anything whose slug already exists is left as it is.
 */
export async function importExamples(_: FormState, _fd: FormData): Promise<FormState> {
  return handle(async () => {
    await requireAdmin();
    const q = maybeSql;
    if (!q) throw new FormError("The database is not connected.");

    const collectionIds = new Map<string, number>();
    for (const [i, c] of placeholderCollections.entries()) {
      await q`
        INSERT INTO collections (slug, title, description, position, published)
        VALUES (${c.slug}, ${c.title}, ${c.description}, ${i}, true)
        ON CONFLICT (slug) DO NOTHING`;
      const [row] = await q<{ id: number }[]>`SELECT id FROM collections WHERE slug = ${c.slug}`;
      collectionIds.set(c.slug, row.id);
    }

    // Home order: the featured works first (1 = hero, 2–5 = Selected Works), then the rest
    const ordered = placeholderWorks
      .map((w, i) => ({ w, i }))
      .sort((a, b) => (a.w.featured ?? 99) - (b.w.featured ?? 99) || a.i - b.i);
    const [{ max }] = await q<{ max: number | null }[]>`SELECT max(position) AS max FROM items`;
    let position = (max ?? -1) + 1;

    const existing = new Set((await q<{ slug: string }[]>`SELECT slug FROM items`).map((r) => r.slug));
    const todo = ordered.filter(({ w }) => !existing.has(w.slug));

    // paint and store the pictures a few at a time (the brush filters are CPU-heavy)
    const urls = new Map<string, string>();
    for (let k = 0; k < todo.length; k += 4) {
      await Promise.all(
        todo.slice(k, k + 4).map(async ({ w, i }) => {
          // the same painting the site shows as a placeholder (same seed), as a real image file
          const spec = { ...w.art, seed: 101 + i * 37 };
          const [rw, rh] = spec.ratio;
          const long = 1400;
          const size = rw >= rh ? { width: long, height: Math.round((long * rh) / rw) } : { width: Math.round((long * rw) / rh), height: long };
          const webp = await sharp(Buffer.from(paintingSvg(spec, w.title))).resize(size).webp({ quality: 84 }).toBuffer();
          urls.set(w.slug, await storeFile(`works/${w.slug}.webp`, webp, "image/webp"));
        }),
      );
    }

    for (const { w } of todo) {
      const fields = { year: w.year, medium: w.medium, dimensions: w.dimensions, availability: w.availability };
      const collectionId = w.collection ? (collectionIds.get(w.collection) ?? null) : null;
      await q.begin(async (tx) => {
        const [item] = await tx<{ id: number }[]>`
          INSERT INTO items (slug, title, collection_id, fields, published, featured, position)
          VALUES (${w.slug}, ${w.title}, ${collectionId}, ${tx.json(fields)}, true, ${Boolean(w.featured)}, ${position})
          ON CONFLICT (slug) DO NOTHING
          RETURNING id`;
        if (item) await tx`INSERT INTO item_images (item_id, url, alt, position) VALUES (${item.id}, ${urls.get(w.slug)!}, ${`${w.title}, painting by Disa`}, 0)`;
      });
      position += 1;
    }

    revalidateSite();
    if (!todo.length) return "The examples were already imported. Nothing changed.";
    redirect("/admin/items");
  });
}
