import type { MetadataRoute } from "next";
import { items as itemConfig } from "@/config/items";
import { legalLinks, navigation, site } from "@/config/site";
import { getCollections, getPublishedItems } from "@/lib/items";

/** Rebuilt at most hourly, so new items appear without a redeploy. */
export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const url = (path: string) => new URL(path, site.url).toString();
  const [list, collections] = await Promise.all([getPublishedItems(), getCollections()]);
  return [
    { url: url("/"), changeFrequency: "monthly" as const, priority: 1 },
    ...navigation.map((n) => ({ url: url(n.href), changeFrequency: "monthly" as const, priority: 0.7 })),
    ...collections.map((c) => ({ url: url(`${itemConfig.collections.basePath}/${c.slug}`), changeFrequency: "monthly" as const, priority: 0.6 })),
    ...list.map((i) => ({ url: url(`${itemConfig.basePath}/${i.slug}`), changeFrequency: "monthly" as const, priority: 0.6 })),
    ...legalLinks.map((l) => ({ url: url(l.href), changeFrequency: "yearly" as const, priority: 0.2 })),
  ];
}
