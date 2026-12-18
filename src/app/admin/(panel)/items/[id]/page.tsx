import Link from "next/link";
import { notFound } from "next/navigation";
import { Card, PageTitle } from "@/components/admin/ui";
import { items as itemConfig } from "@/config/items";
import { getItemForEdit, listCollections } from "@/lib/admin/queries";
import { blobEnabled } from "@/lib/admin/storage";
import { ItemForm } from "./ItemForm";
import { ItemImages } from "./ItemImages";

type Props = { params: Promise<{ id: string }>; searchParams: Promise<{ created?: string }> };

export default async function EditItemPage({ params, searchParams }: Props) {
  const { id } = await params;
  const isNew = id === "new";
  const [item, collections] = await Promise.all([isNew ? null : getItemForEdit(Number(id) || 0), listCollections()]);
  if (!isNew && !item) notFound();
  const created = (await searchParams).created === "1";

  return (
    <>
      <p className="mb-4 text-sm">
        <Link href="/admin/items" className="text-ink/55 hover:underline">
          ← {itemConfig.plural}
        </Link>
      </p>
      <PageTitle title={item ? item.title : `New ${itemConfig.singular.toLowerCase()}`}>
        {item?.published && (
          <a href={`${itemConfig.basePath}/${item.slug}`} target="_blank" rel="noopener noreferrer" className="text-sm text-ink/55 underline">
            View on website ↗
          </a>
        )}
      </PageTitle>
      {created && (
        <p role="status" className="mb-6 rounded-md bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
          Saved. Now add the images below{item?.published ? "" : ", then publish it when it is ready"}.
        </p>
      )}
      <div className="grid gap-6 xl:grid-cols-[1.2fr_1fr]">
        <ItemForm item={item} collections={collections.map((c) => ({ id: c.id, title: c.title }))} />
        <Card>
          <h2 className="font-display text-2xl">Images</h2>
          {item ? (
            <ItemImages itemId={item.id} slug={item.slug} images={item.images} storage={blobEnabled() ? "blob" : "local"} />
          ) : (
            <p className="mt-3 text-sm text-ink/60">Save the {itemConfig.singular.toLowerCase()} first, then add its images here.</p>
          )}
        </Card>
      </div>
    </>
  );
}
