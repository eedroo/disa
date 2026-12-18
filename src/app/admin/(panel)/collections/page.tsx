import { notFound } from "next/navigation";
import { PageTitle } from "@/components/admin/ui";
import { items as itemConfig } from "@/config/items";
import { listCollections } from "@/lib/admin/queries";
import { blobEnabled } from "@/lib/admin/storage";
import { CollectionsManager } from "./CollectionsManager";

export default async function CollectionsPage() {
  if (!itemConfig.collections.enabled) notFound();
  const collections = await listCollections();
  return (
    <>
      <PageTitle
        title={itemConfig.collections.plural}
        description={`Group ${itemConfig.plural.toLowerCase()} into ${itemConfig.collections.plural.toLowerCase()}. Each one gets its own page; empty or hidden ones do not appear on the website. Without a cover, the first image of its first ${itemConfig.singular.toLowerCase()} is used.`}
      />
      <CollectionsManager collections={collections} storage={blobEnabled() ? "blob" : "local"} />
    </>
  );
}
