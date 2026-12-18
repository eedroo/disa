import type { Metadata } from "next";
import { site } from "@/config/site";
import { resolveImage } from "@/lib/images";
import { getMediaOverrides } from "@/lib/media-slots";

/** Full metadata for a page. Next replaces (not merges) openGraph per page, so build it whole. */
export async function pageMetadata({
  title,
  description,
  path,
  image,
}: {
  title: string;
  description: string;
  path: string;
  /** Page-specific share image (e.g. an item's cover); defaults to the "og-image" slot */
  image?: string | null;
}): Promise<Metadata> {
  const ogImage = image || (await getMediaOverrides()).get("og-image")?.image_url || resolveImage("og-image");
  const ogImages = ogImage ? [{ url: ogImage, ...(image ? {} : { width: 1200, height: 630 }), alt: title }] : undefined;
  return {
    title: { absolute: title },
    description,
    alternates: { canonical: path },
    openGraph: { type: "website", siteName: site.name, locale: site.locale, url: path, title, description, images: ogImages },
    twitter: { card: "summary_large_image", title, description, images: ogImage ? [ogImage] : undefined },
  };
}
