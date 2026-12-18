import "server-only";
import { sql } from "@/lib/db";
import { resolveImage, resolveVideo } from "@/lib/images";
import { allSlots, slotGroups, slotLabel, type Slot } from "@/config/slots";
import type { MediaOverride } from "@/lib/media-slots";

/** Backoffice reads go straight to the database (no static fallback). */
function db() {
  if (!sql) throw new Error("Database not connected");
  return sql;
}

export type SlotState = Slot & {
  official: { image: string | null; video: string | null; videoMobile: string | null; alt: string | null };
  temporary: { image: string | null; video: string | null };
  /** "borrowed": no photo of its own yet, the website shows `borrowed.from`'s photo. */
  status: "official" | "temporary" | "borrowed" | "missing";
  borrowed: { from: string; label: string; image: string | null } | null;
};

export async function listSlotStates(): Promise<{ page: string; href: string; slots: SlotState[] }[]> {
  const rows = await db()<MediaOverride[]>`SELECT slot, image_url, alt, video_url, video_mobile_url FROM media_slots`;
  const bySlot = new Map(rows.map((r) => [r.slot, r]));
  return slotGroups.map((g) => ({
    ...g,
    slots: g.slots.map((s) => {
      const o = bySlot.get(s.slot);
      const tempImage = resolveImage(s.slot);
      const tempVideo = s.video ? (resolveVideo(s.slot)?.src ?? null) : null;
      const official = { image: o?.image_url ?? null, video: o?.video_url ?? null, videoMobile: o?.video_mobile_url ?? null, alt: o?.alt ?? null };
      const lender = s.borrowsFrom ? (bySlot.get(s.borrowsFrom)?.image_url ?? resolveImage(s.borrowsFrom)) : null;
      const borrowed = s.borrowsFrom && lender ? { from: s.borrowsFrom, label: slotLabel(s.borrowsFrom), image: lender } : null;
      const status = official.image ? "official" : tempImage ? "temporary" : borrowed ? "borrowed" : "missing";
      return { ...s, official, temporary: { image: tempImage, video: tempVideo }, status, borrowed };
    }),
  }));
}

export async function slotSummary() {
  const groups = await listSlotStates();
  const slots = groups.flatMap((g) => g.slots);
  return {
    total: allSlots.length,
    official: slots.filter((s) => s.status === "official").length,
    borrowed: slots.filter((s) => s.status === "borrowed").length,
    temporary: slots.filter((s) => s.status === "temporary").length,
    missing: slots.filter((s) => s.status === "missing").length,
  };
}

export type AdminItemRow = {
  id: number;
  slug: string;
  title: string;
  published: boolean;
  featured: boolean;
  collectionId: number | null;
  collectionTitle: string | null;
  cover: string | null;
  imageCount: number;
  updatedAt: string;
};

export async function listItems(): Promise<AdminItemRow[]> {
  return [
    ...(await db()<AdminItemRow[]>`
      SELECT i.id, i.slug, i.title, i.published, i.featured,
             i.collection_id AS "collectionId", c.title AS "collectionTitle",
             (SELECT url FROM item_images m WHERE m.item_id = i.id ORDER BY position, id LIMIT 1) AS cover,
             (SELECT count(*)::int FROM item_images m WHERE m.item_id = i.id) AS "imageCount",
             to_char(i.updated_at, 'DD Mon YYYY') AS "updatedAt"
      FROM items i LEFT JOIN collections c ON c.id = i.collection_id
      ORDER BY i.position, i.id`),
  ];
}

export type AdminItem = {
  id: number;
  slug: string;
  title: string;
  collectionId: number | null;
  summary: string;
  description: string;
  fields: Record<string, string | number | boolean | null>;
  published: boolean;
  featured: boolean;
  images: { id: number; url: string; alt: string }[];
};

export async function getItemForEdit(id: number): Promise<AdminItem | null> {
  const [row] = await db()<Omit<AdminItem, "images">[]>`
    SELECT id, slug, title, collection_id AS "collectionId", summary, description, fields, published, featured
    FROM items WHERE id = ${id}`;
  if (!row) return null;
  const images = await db()<AdminItem["images"]>`SELECT id, url, alt FROM item_images WHERE item_id = ${id} ORDER BY position, id`;
  return { ...row, fields: row.fields ?? {}, images: [...images] };
}

export type AdminCollection = {
  id: number;
  slug: string;
  title: string;
  description: string;
  cover: string | null;
  published: boolean;
  itemCount: number;
};

export async function listCollections(): Promise<AdminCollection[]> {
  return [
    ...(await db()<AdminCollection[]>`
      SELECT c.id, c.slug, c.title, c.description, c.cover_url AS cover, c.published,
             (SELECT count(*)::int FROM items i WHERE i.collection_id = c.id) AS "itemCount"
      FROM collections c ORDER BY c.position, c.id`),
  ];
}

export type AdminMessage = {
  id: number;
  name: string;
  email: string;
  topic: string;
  itemId: number | null;
  itemTitle: string | null;
  body: string;
  read: boolean;
  createdAt: string;
};

export async function listMessages(limit = 200): Promise<AdminMessage[]> {
  return [
    ...(await db()<AdminMessage[]>`
      SELECT id, name, email, topic, item_id AS "itemId", item_title AS "itemTitle", body,
             read_at IS NOT NULL AS read, to_char(created_at, 'DD Mon YYYY, HH24:MI') AS "createdAt"
      FROM messages ORDER BY created_at DESC LIMIT ${limit}`),
  ];
}

export async function unreadMessageCount(): Promise<number> {
  const [{ count }] = await db()<{ count: number }[]>`SELECT count(*)::int AS count FROM messages WHERE read_at IS NULL`;
  return count;
}

export type AdminAccount = { id: number; name: string; email: string; lastLogin: string | null };

export async function listAccounts(): Promise<AdminAccount[]> {
  return [
    ...(await db()<AdminAccount[]>`
      SELECT id, name, email, to_char(last_login_at, 'DD Mon YYYY, HH24:MI') AS "lastLogin" FROM admin_users ORDER BY id`),
  ];
}
