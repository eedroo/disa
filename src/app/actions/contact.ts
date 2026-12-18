"use server";

import { contactForm, site } from "@/config/site";
import { sql } from "@/lib/db";
import { getSettings } from "@/lib/settings";

export type ContactState = { ok?: boolean; error?: string } | undefined;

const isEmail = (s: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s);
const field = (fd: FormData, key: string, max: number) => String(fd.get(key) ?? "").trim().slice(0, max);

/**
 * Public contact form. Stores the message (backoffice → Messages) and, when
 * RESEND_API_KEY is set, also emails it to the address in Links & contacts.
 * Spam: a hidden honeypot field and a minimum time on the page.
 */
export async function sendMessage(_: ContactState, fd: FormData): Promise<ContactState> {
  // Bots fill every field or submit instantly; pretend it worked.
  const startedAt = Number(fd.get("t"));
  if (field(fd, "website", 200) || (startedAt && Date.now() - startedAt < 2500)) return { ok: true };

  const name = field(fd, "name", 120);
  const email = field(fd, "email", 200).toLowerCase();
  const topicRaw = field(fd, "topic", 120);
  const topic = (contactForm.topics as readonly string[]).includes(topicRaw) ? topicRaw : contactForm.topics[0];
  const body = field(fd, "message", 5000);
  const itemSlug = field(fd, "item", 160);
  if (!name || !email || !body) return { error: "Please fill in your name, email and message." };
  if (!isEmail(email)) return { error: "Please enter a valid email address." };
  if (!sql) return { error: "The form is not connected yet. Please write by email." };

  try {
    const [item] = itemSlug ? await sql<{ id: number; title: string }[]>`SELECT id, title FROM items WHERE slug = ${itemSlug} AND published` : [];
    await sql`
      INSERT INTO messages (name, email, topic, item_id, item_title, body)
      VALUES (${name}, ${email}, ${topic}, ${item?.id ?? null}, ${item?.title ?? null}, ${body})`;
    await notify({ name, email, topic, body, item: item?.title });
    return { ok: true };
  } catch (err) {
    console.error("[contact]", err);
    return { error: "Your message could not be sent. Please try again or write by email." };
  }
}

/** Optional email notification via Resend (https://resend.com). Never fails the form. */
async function notify(m: { name: string; email: string; topic: string; body: string; item?: string }) {
  const key = process.env.RESEND_API_KEY;
  const from = process.env.CONTACT_FROM_EMAIL;
  const to = process.env.CONTACT_TO_EMAIL || (await getSettings()).email;
  if (!key || !from || !to) return;
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from,
        to,
        reply_to: m.email,
        subject: `[${site.name}] ${m.topic}${m.item ? ` — ${m.item}` : ""}`,
        text: `${m.name} <${m.email}>\n${m.topic}${m.item ? ` · ${m.item}` : ""}\n\n${m.body}`,
      }),
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) console.error("[contact] email notification failed", res.status, await res.text());
  } catch (err) {
    console.error("[contact] email notification failed", err);
  }
}
