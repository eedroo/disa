import "server-only";
import { cache } from "react";
import { channels as channelDefs, type ChannelDef } from "@/config/site";
import { sql } from "@/lib/db";

/** Contact/social values saved in the backoffice (Links & contacts); defaults from src/config/site.ts. */
export type SiteSettings = Record<string, string>;

const defaults: SiteSettings = Object.fromEntries(channelDefs.map((c) => [c.key, c.default]));

export const getSettings = cache(async (): Promise<SiteSettings> => {
  if (!sql) return defaults;
  try {
    const rows = await sql<{ key: string; value: string }[]>`SELECT key, value FROM settings`;
    const saved = Object.fromEntries(rows.map((r) => [r.key, r.value]));
    return { ...defaults, ...saved };
  } catch (err) {
    console.error("[settings] falling back to defaults", err);
    return defaults;
  }
});

/** A contact or social link, serialisable so server components can pass it to client ones. */
export type Channel = { key: string; label: string; href: string; display: string; icon?: ChannelDef["icon"] };

const hrefFor = (c: ChannelDef, value: string) =>
  c.kind === "email" ? `mailto:${value}` : c.kind === "phone" ? `tel:${value.replace(/[^\d+]/g, "")}` : value;
const displayFor = (c: ChannelDef, value: string) =>
  c.kind === "url" ? value.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "") : value;

export const getChannels = cache(async (): Promise<{ social: Channel[]; contact: Channel[] }> => {
  const s = await getSettings();
  const list = channelDefs
    .filter((c) => s[c.key]?.trim())
    .map((c) => ({ key: c.key, label: c.label, icon: c.icon, group: c.group, href: hrefFor(c, s[c.key].trim()), display: displayFor(c, s[c.key].trim()) }));
  const strip = ({ group: _g, ...rest }: (typeof list)[number]): Channel => rest;
  return {
    social: list.filter((c) => c.group === "social").map(strip),
    contact: list.filter((c) => c.group === "contact").map(strip),
  };
});
