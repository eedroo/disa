"use server";

import { contactForm, site } from "@/config/site";
import { sql } from "@/lib/db";
import { getItem } from "@/lib/items";
import { getSettings } from "@/lib/settings";
import { getTexts } from "@/lib/texts";

export type ContactFieldErrors = Partial<Record<"name" | "email" | "topic" | "message" | "privacy", string>>;
export type ContactState = { ok?: boolean; error?: string; fields?: ContactFieldErrors } | undefined;

const isEmail = (s: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s);
const field = (fd: FormData, key: string, max: number) => String(fd.get(key) ?? "").trim().slice(0, max);

/**
 * The single public contact form (Contact & CRM functional spec V1).
 * Validates on the server, stores the enquiry (Backoffice → Messages) and then,
 * when RESEND_API_KEY is set, notifies Disa by email. A failed email never loses the enquiry.
 * Spam: hidden honeypot, minimum time on the page, and at most 5 messages per email per hour.
 */
export async function sendMessage(_: ContactState, fd: FormData): Promise<ContactState> {
  const { errors } = (await getTexts("contact")).form;

  // Bots fill every field or submit instantly: pretend it worked.
  const startedAt = Number(fd.get("t"));
  if (field(fd, "website", 200) || (startedAt && Date.now() - startedAt < 2500)) return { ok: true };

  const name = field(fd, "name", 120);
  const email = field(fd, "email", 200).toLowerCase();
  const topic = field(fd, "topic", 120);
  const body = field(fd, "message", 5000);
  const privacy = fd.get("privacy") === "on";
  const itemSlug = field(fd, "item", 160);
  const artworkText = field(fd, "artwork", 200);

  const fields: ContactFieldErrors = {};
  if (!name) fields.name = errors.name;
  if (!isEmail(email)) fields.email = errors.email;
  if (!(contactForm.topics as readonly string[]).includes(topic)) fields.topic = errors.validation;
  if (!body) fields.message = errors.message;
  if (!privacy) fields.privacy = errors.privacy;
  if (Object.keys(fields).length) return { error: errors.validation, fields };

  // The artwork reference must be a published work (placeholders included while there is no catalogue).
  const item = itemSlug ? await getItem(itemSlug) : null;
  if (itemSlug && !item) return { error: errors.validation };
  const itemId = item && item.id < 900000 ? item.id : null;
  const itemTitle = item?.title ?? (topic === contactForm.itemTopic && artworkText ? artworkText : null);

  if (!sql) return { error: errors.submission };

  try {
    const [{ recent }] = await sql<{ recent: number }[]>`
      SELECT count(*)::int AS recent FROM messages WHERE email = ${email} AND created_at > now() - interval '1 hour'`;
    if (recent >= 5) return { error: errors.submission };

    await sql`
      INSERT INTO messages (name, email, topic, item_id, item_title, body)
      VALUES (${name}, ${email}, ${topic}, ${itemId}, ${itemTitle}, ${body})`;
  } catch (err) {
    console.error("[contact]", err);
    return { error: errors.submission };
  }

  await notify({ name, email, topic, body, item: itemTitle ?? undefined, itemSlug: item?.slug });
  return { ok: true };
}

/** Email notification via Resend (https://resend.com), after the enquiry is saved. Never fails the form. */
async function notify(m: { name: string; email: string; topic: string; body: string; item?: string; itemSlug?: string }) {
  const key = process.env.RESEND_API_KEY;
  const from = process.env.CONTACT_FROM_EMAIL;
  const to = process.env.CONTACT_TO_EMAIL || (await getSettings()).email;
  if (!key || !from || !to) return;
  const itemLine = m.item ? `Artwork: ${m.item}${m.itemSlug ? ` — ${new URL(`/works/${m.itemSlug}`, site.url)}` : ""}\n` : "";
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from,
        to,
        reply_to: m.email,
        subject: `New enquiry — ${m.topic} — ${m.name}`,
        text: `Name: ${m.name}\nEmail: ${m.email}\nEnquiry type: ${m.topic}\n${itemLine}Date: ${new Date().toISOString()}\n\n${m.body}\n\nOpen in the backoffice: ${new URL("/admin/messages", site.url)}`,
      }),
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) console.error("[contact] email notification failed", res.status, await res.text());
  } catch (err) {
    console.error("[contact] email notification failed", err);
  }
}
