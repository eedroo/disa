"use server";

import type { TransactionSql } from "postgres";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { sql as maybeSql } from "@/lib/db";
import { FormError, handle, isHttpUrl, isUploadUrl, revalidateSite, text, type FormState } from "@/lib/admin/form";
import { requireAdmin } from "@/lib/admin/session";
import { removeStoredFile } from "@/lib/admin/storage";
import { channels } from "@/config/site";
import { items as itemConfig } from "@/config/items";
import { isKnownSlot, slotAcceptsGif, slotVideoKind } from "@/config/slots";
import { isGif } from "@/lib/images";
import { listTextFields, splitParagraphs, textPageLabels, type TextPageId } from "@/lib/texts";

async function db() {
  await requireAdmin();
  if (!maybeSql) throw new FormError("The database is not connected.");
  return maybeSql;
}

const slug = (s: string) =>
  s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

/* ───────────── Photo & video slots ───────────── */

type MediaField = "image_url" | "video_url" | "video_mobile_url";
const MEDIA_FIELDS: MediaField[] = ["image_url", "video_url", "video_mobile_url"];

/** Saves (url) or clears (null) the official photo/video of a slot. */
export async function setSlotMedia(slot: string, field: MediaField, url: string | null) {
  const q = await db();
  if (!isKnownSlot(slot) || !MEDIA_FIELDS.includes(field)) throw new Error("Unknown slot");
  if (url !== null && !isUploadUrl(url)) throw new Error("Invalid file address");
  if (field === "image_url" && isGif(url) && !slotAcceptsGif(slot)) throw new Error("This space does not accept GIFs");
  const videoKind = slotVideoKind(slot);
  if (field === "video_url" && !videoKind) throw new Error("This space does not take a video");
  if (field === "video_mobile_url" && videoKind !== "background") throw new Error("This space has no phone version");
  const [old] = await q<Record<MediaField, string | null>[]>`SELECT image_url, video_url, video_mobile_url FROM media_slots WHERE slot = ${slot}`;
  await q`
    INSERT INTO media_slots (slot, ${q(field)}) VALUES (${slot}, ${url})
    ON CONFLICT (slot) DO UPDATE SET ${q(field)} = ${url}, updated_at = now()`;
  if (old && old[field] !== url) await removeStoredFile(old[field]);
  revalidateSite();
}

export async function saveSlotAlt(_: FormState, fd: FormData): Promise<FormState> {
  return handle(async () => {
    const q = await db();
    const slot = text(fd, "slot");
    if (!isKnownSlot(slot)) throw new FormError("Unknown photo.");
    const alt = text(fd, "alt", { max: 200 }) || null;
    await q`
      INSERT INTO media_slots (slot, alt) VALUES (${slot}, ${alt})
      ON CONFLICT (slot) DO UPDATE SET alt = ${alt}, updated_at = now()`;
    revalidateSite();
    return "Description saved.";
  });
}

/* ───────────── Items ───────────── */

/** A unique slug in `table`, based on `wanted` (adds -2, -3… when taken). */
async function uniqueSlug(q: TransactionSql | NonNullable<typeof maybeSql>, table: "items" | "collections", wanted: string, exceptId: number | null) {
  const base = slug(wanted) || "untitled";
  const taken = new Set(
    (await q<{ slug: string }[]>`SELECT slug FROM ${q(table)} WHERE (slug = ${base} OR slug LIKE ${base + "-%"}) AND id <> ${exceptId ?? 0}`).map((r) => r.slug),
  );
  if (!taken.has(base)) return base;
  for (let n = 2; ; n++) if (!taken.has(`${base}-${n}`)) return `${base}-${n}`;
}

/** Reads the extra fields declared in src/config/items.ts from the form. */
function readFields(fd: FormData) {
  const out: Record<string, string | number | boolean | null> = {};
  for (const f of itemConfig.fields) {
    const name = `field_${f.key}`;
    if (f.type === "boolean") {
      out[f.key] = fd.get(name) === "on";
      continue;
    }
    const value = text(fd, name, { max: f.type === "textarea" ? 5000 : 300 });
    if (f.required && !value) throw new FormError(`Please fill in “${f.label}”.`);
    if (!value) {
      out[f.key] = null;
    } else if (f.type === "number") {
      const n = Number(value.replace(",", "."));
      if (!Number.isFinite(n)) throw new FormError(`“${f.label}” must be a number.`);
      out[f.key] = n;
    } else if (f.type === "select") {
      if (!f.options?.includes(value)) throw new FormError(`Choose a valid option for “${f.label}”.`);
      out[f.key] = value;
    } else if (f.type === "url") {
      if (!isHttpUrl(value)) throw new FormError(`“${f.label}” must be a full link starting with https://`);
      out[f.key] = value;
    } else {
      out[f.key] = value;
    }
  }
  return out;
}

async function collectionIdFrom(q: NonNullable<typeof maybeSql>, fd: FormData): Promise<number | null> {
  const id = Number(fd.get("collection_id")) || null;
  if (!id) return null;
  const [row] = await q`SELECT id FROM collections WHERE id = ${id}`;
  if (!row) throw new FormError("This collection no longer exists.");
  return id;
}

export async function saveItem(_: FormState, fd: FormData): Promise<FormState> {
  let createdId: number | null = null;
  const result = await handle(async () => {
    const q = await db();
    const id = Number(fd.get("id")) || null;
    const title = text(fd, "title", { max: 200, required: true });
    const wantedSlug = text(fd, "slug", { max: 120 }) || title;
    const summary = text(fd, "summary", { max: 400 });
    const description = splitParagraphs(String(fd.get("description") ?? "").replace(/\r\n/g, "\n")).join("\n\n").slice(0, 10000);
    const published = fd.get("published") === "on";
    const featured = fd.get("featured") === "on";
    const fields = readFields(fd);
    const collectionId = await collectionIdFrom(q, fd);
    const itemSlug = await uniqueSlug(q, "items", wantedSlug, id);

    if (id) {
      const rows = await q`
        UPDATE items SET title = ${title}, slug = ${itemSlug}, summary = ${summary}, description = ${description},
          collection_id = ${collectionId}, published = ${published}, featured = ${featured},
          fields = ${q.json(fields)}, updated_at = now()
        WHERE id = ${id} RETURNING id`;
      if (rows.length === 0) throw new FormError("This item no longer exists.");
    } else {
      const [row] = await q<{ id: number }[]>`
        INSERT INTO items (title, slug, summary, description, collection_id, published, featured, fields, position)
        VALUES (${title}, ${itemSlug}, ${summary}, ${description}, ${collectionId}, ${published}, ${featured}, ${q.json(fields)},
          (SELECT coalesce(max(position), 0) + 1 FROM items))
        RETURNING id`;
      createdId = row.id;
    }
    revalidateSite();
    return `“${title}” saved.`;
  });
  if (createdId) redirect(`/admin/items/${createdId}?created=1`);
  return result;
}

export async function setItemFlag(id: number, flag: "published" | "featured", value: boolean) {
  const q = await db();
  await q`UPDATE items SET ${q(flag)} = ${value}, updated_at = now() WHERE id = ${id}`;
  revalidateSite();
}

export async function moveItem(id: number, direction: -1 | 1) {
  const q = await db();
  await q.begin(async (tx) => {
    const ids = (await tx<{ id: number }[]>`SELECT id FROM items ORDER BY position, id`).map((r) => r.id);
    await reorder(tx, "items", ids, id, direction);
  });
  revalidateSite();
}

export async function deleteItem(id: number) {
  const q = await db();
  const images = await q<{ url: string }[]>`SELECT url FROM item_images WHERE item_id = ${id}`;
  await q`DELETE FROM items WHERE id = ${id}`;
  for (const img of images) await removeStoredFile(img.url);
  revalidateSite();
  redirect("/admin/items");
}

/* ───────────── Item images ───────────── */

export async function addItemImage(itemId: number, url: string, alt: string) {
  const q = await db();
  if (!isUploadUrl(url)) throw new Error("Invalid image");
  await q`
    INSERT INTO item_images (item_id, url, alt, position)
    VALUES (${itemId}, ${url}, ${alt.slice(0, 200)},
      (SELECT coalesce(max(position), 0) + 1 FROM item_images WHERE item_id = ${itemId}))`;
  await q`UPDATE items SET updated_at = now() WHERE id = ${itemId}`;
  revalidateSite();
}

export async function saveItemImageAlt(_: FormState, fd: FormData): Promise<FormState> {
  return handle(async () => {
    const q = await db();
    const id = Number(fd.get("id"));
    const alt = text(fd, "alt", { max: 200 });
    await q`UPDATE item_images SET alt = ${alt} WHERE id = ${id}`;
    revalidateSite();
    return "Description saved.";
  });
}

export async function moveItemImage(id: number, direction: -1 | 1) {
  const q = await db();
  await q.begin(async (tx) => {
    const [row] = await tx<{ item_id: number }[]>`SELECT item_id FROM item_images WHERE id = ${id}`;
    if (!row) return;
    const ids = (await tx<{ id: number }[]>`SELECT id FROM item_images WHERE item_id = ${row.item_id} ORDER BY position, id`).map((r) => r.id);
    await reorder(tx, "item_images", ids, id, direction);
  });
  revalidateSite();
}

export async function deleteItemImage(id: number) {
  const q = await db();
  const [row] = await q<{ url: string }[]>`DELETE FROM item_images WHERE id = ${id} RETURNING url`;
  await removeStoredFile(row?.url);
  revalidateSite();
}

/* ───────────── Collections ───────────── */

export async function saveCollection(_: FormState, fd: FormData): Promise<FormState> {
  return handle(async () => {
    const q = await db();
    const id = Number(fd.get("id")) || null;
    const title = text(fd, "title", { max: 120, required: true });
    const description = text(fd, "description", { max: 1000 });
    const published = id ? fd.get("published") === "on" : true;
    const collectionSlug = await uniqueSlug(q, "collections", text(fd, "slug", { max: 120 }) || title, id);
    if (id) {
      await q`
        UPDATE collections SET title = ${title}, slug = ${collectionSlug}, description = ${description}, published = ${published}
        WHERE id = ${id}`;
    } else {
      await q`
        INSERT INTO collections (title, slug, description, published, position)
        VALUES (${title}, ${collectionSlug}, ${description}, ${published}, (SELECT coalesce(max(position), 0) + 1 FROM collections))`;
    }
    revalidateSite();
    return id ? `“${title}” saved.` : `“${title}” added.`;
  });
}

export async function setCollectionCover(id: number, url: string | null) {
  const q = await db();
  if (url !== null && !isUploadUrl(url)) throw new Error("Invalid image");
  const [old] = await q<{ cover_url: string | null }[]>`SELECT cover_url FROM collections WHERE id = ${id}`;
  await q`UPDATE collections SET cover_url = ${url} WHERE id = ${id}`;
  if (old && old.cover_url !== url) await removeStoredFile(old.cover_url);
  revalidateSite();
}

export async function moveCollection(id: number, direction: -1 | 1) {
  const q = await db();
  await q.begin(async (tx) => {
    const ids = (await tx<{ id: number }[]>`SELECT id FROM collections ORDER BY position, id`).map((r) => r.id);
    await reorder(tx, "collections", ids, id, direction);
  });
  revalidateSite();
}

export async function deleteCollection(id: number) {
  const q = await db();
  const [row] = await q<{ cover_url: string | null }[]>`DELETE FROM collections WHERE id = ${id} RETURNING cover_url`;
  await removeStoredFile(row?.cover_url);
  revalidateSite();
}

/** Moves `id` one place within `ids` and rewrites positions 1..n. */
async function reorder(tx: TransactionSql, table: "items" | "item_images" | "collections", ids: number[], id: number, direction: -1 | 1) {
  const from = ids.indexOf(id);
  const to = from + direction;
  if (from < 0 || to < 0 || to >= ids.length) return;
  [ids[from], ids[to]] = [ids[to], ids[from]];
  for (const [i, rowId] of ids.entries()) {
    await tx`UPDATE ${tx(table)} SET position = ${i + 1} WHERE id = ${rowId}`;
  }
}

/* ───────────── Messages ───────────── */

export async function setMessageRead(id: number, read: boolean) {
  const q = await db();
  await q`UPDATE messages SET read_at = ${read ? new Date() : null} WHERE id = ${id}`;
  revalidatePath("/admin", "layout");
}

export async function deleteMessage(id: number) {
  const q = await db();
  await q`DELETE FROM messages WHERE id = ${id}`;
  revalidatePath("/admin", "layout");
}

/* ───────────── Links & contacts ───────────── */

export async function saveSettings(_: FormState, fd: FormData): Promise<FormState> {
  return handle(async () => {
    const q = await db();
    for (const c of channels) {
      const value = text(fd, c.key, { max: 300 });
      if (value && c.kind === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) throw new FormError(`“${c.label}”: please enter a valid email address.`);
      if (value && c.kind === "phone" && !/^\+?[\d\s().-]{6,20}$/.test(value)) throw new FormError(`“${c.label}”: please enter a valid phone number.`);
      if (value && c.kind === "url" && !isHttpUrl(value)) throw new FormError(`“${c.label}” must be a full link starting with https://`);
      await q`
        INSERT INTO settings (key, value) VALUES (${c.key}, ${value})
        ON CONFLICT (key) DO UPDATE SET value = ${value}, updated_at = now()`;
    }
    revalidateSite();
    return "Links saved. The website is updated.";
  });
}

/* ───────────── Texts ───────────── */

/** Saves one section of a page. Empty or unchanged fields fall back to the original text. */
export async function saveTexts(_: FormState, fd: FormData): Promise<FormState> {
  return handle(async () => {
    const q = await db();
    const page = text(fd, "page") as TextPageId;
    const section = text(fd, "section");
    if (!(page in textPageLabels)) throw new FormError("Unknown page.");
    const fields = listTextFields(page).filter((f) => f.section === section);
    if (fields.length === 0) throw new FormError("Unknown section.");

    const normalise = (s: string) => s.replace(/\r\n/g, "\n").trim();
    for (const field of fields) {
      const raw = fd.get(field.key);
      if (raw === null) continue;
      const value = field.kind === "paragraphs" ? splitParagraphs(normalise(String(raw))).join("\n\n") : normalise(String(raw)).replace(/\s*\n\s*/g, " ");
      const missing = field.placeholders.filter((p) => !value.includes(p));
      if (value && missing.length) throw new FormError(`“${field.label}” must keep ${missing.join(", ")} — it is replaced automatically on the website.`);
      if (value.length > 5000) throw new FormError(`“${field.label}” is too long.`);

      if (!value || value === normalise(field.defaultValue)) {
        await q`DELETE FROM content_texts WHERE key = ${field.key}`;
      } else {
        await q`
          INSERT INTO content_texts (key, value) VALUES (${field.key}, ${value})
          ON CONFLICT (key) DO UPDATE SET value = ${value}, updated_at = now()`;
      }
    }
    revalidateSite();
    return "Texts saved. The website is updated.";
  });
}

/** Back to the original copy for one section. */
export async function resetTexts(page: string, section: string) {
  const q = await db();
  if (!(page in textPageLabels)) throw new Error("Unknown page");
  const keys = listTextFields(page as TextPageId)
    .filter((f) => f.section === section)
    .map((f) => f.key);
  if (keys.length) await q`DELETE FROM content_texts WHERE key IN ${q(keys)}`;
  revalidateSite();
}
