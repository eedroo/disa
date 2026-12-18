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
const reason = (err: unknown) => (err instanceof Error ? err.message : String(err)).slice(0, 300);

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

    // One work at a time, each saved as soon as it is ready, so a slow or failed step never
    // loses what was already done; stops before the function time limit and asks for another click.
    const started = Date.now();
    let done = 0;
    for (const { w, i } of todo) {
      if (Date.now() - started > 35_000) break;
      // the same painting the site shows as a placeholder (same seed), as a real image file
      const spec = { ...w.art, seed: 101 + i * 37 };
      const [rw, rh] = spec.ratio;
      const long = 1400;
      const size = rw >= rh ? { width: long, height: Math.round((long * rh) / rw) } : { width: Math.round((long * rw) / rh), height: long };
      let webp: Buffer;
      try {
        webp = await sharp(Buffer.from(paintingSvg(spec, w.title))).resize(size).webp({ quality: 84 }).toBuffer();
      } catch (err) {
        console.error("[import] painting", w.slug, err);
        throw new FormError(`Could not create the picture for “${w.title}”: ${reason(err)}`);
      }
      let url: string;
      try {
        url = await storeFile(`works/${w.slug}.webp`, webp, "image/webp");
      } catch (err) {
        console.error("[import] storage", w.slug, err);
        throw new FormError(
          `Could not save the picture for “${w.title}” in Vercel Blob: ${reason(err)}` +
            (done ? ` (${done} works were imported before this.)` : ".") +
            " Check that the Blob store is Public and connected to this project, then redeploy.",
        );
      }
      const fields = { year: w.year, medium: w.medium, dimensions: w.dimensions, availability: w.availability };
      const collectionId = w.collection ? (collectionIds.get(w.collection) ?? null) : null;
      await q.begin(async (tx) => {
        const [item] = await tx<{ id: number }[]>`
          INSERT INTO items (slug, title, collection_id, fields, published, featured, position)
          VALUES (${w.slug}, ${w.title}, ${collectionId}, ${tx.json(fields)}, true, ${Boolean(w.featured)}, ${position})
          ON CONFLICT (slug) DO NOTHING
          RETURNING id`;
        if (item) await tx`INSERT INTO item_images (item_id, url, alt, position) VALUES (${item.id}, ${url}, ${`${w.title}, painting by Disa`}, 0)`;
      });
      position += 1;
      done += 1;
    }

    revalidateSite();
    if (!todo.length) return "The examples were already imported. Nothing changed.";
    if (done < todo.length) return `${done} of ${todo.length} works imported. Click the button again to import the rest.`;
    redirect("/admin/items");
  });
}
