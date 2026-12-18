"use client";

import { useActionState } from "react";
import { addItemImage, deleteItemImage, moveItemImage, saveItemImageAlt } from "../../../actions/content";
import { MediaUpload } from "@/components/admin/MediaUpload";
import { ActionButton, ActionForm, Badge, FormMessage, SubmitButton, inputClass } from "@/components/admin/ui";
import type { AdminItem } from "@/lib/admin/queries";

function AltForm({ id, alt }: { id: number; alt: string }) {
  const [state, action] = useActionState(saveItemImageAlt, undefined);
  return (
    <ActionForm action={action} className="space-y-1">
      <input type="hidden" name="id" value={id} />
      <div className="flex gap-2">
        <input name="alt" defaultValue={alt} placeholder="Image description" aria-label="Image description" className={`${inputClass} py-1.5`} />
        <SubmitButton variant="secondary">Save</SubmitButton>
      </div>
      <FormMessage state={state} />
    </ActionForm>
  );
}

/** Upload several images at once; the first one is the cover in grids. */
export function ItemImages({ itemId, slug, images, storage }: { itemId: number; slug: string; images: AdminItem["images"]; storage: "blob" | "local" }) {
  return (
    <div className="mt-4 space-y-4">
      <MediaUpload name={slug} folder="items" storage={storage} multiple label="Upload images" onUploaded={(url) => addItemImage(itemId, url, "")} />
      <p className="text-xs text-ink/55">JPG, PNG or WebP, ideally 2000–2500 px on the long side. The first image is the cover.</p>
      {images.length === 0 ? (
        <p className="rounded-md bg-ink/5 px-3 py-6 text-center text-sm text-ink/50">No images yet</p>
      ) : (
        <ul className="space-y-3">
          {images.map((img, i) => (
            <li key={img.id} className="flex gap-3 rounded-lg border border-ink/10 p-2">
              <div className="relative size-24 shrink-0 overflow-hidden rounded bg-ink/5">
                <img src={img.url} alt="" className="size-full object-cover" />
                {i === 0 && (
                  <span className="absolute left-1 top-1">
                    <Badge tone="green">Cover</Badge>
                  </span>
                )}
              </div>
              <div className="min-w-0 flex-1 space-y-2">
                <AltForm id={img.id} alt={img.alt} />
                <div className="flex gap-1">
                  <ActionButton action={() => moveItemImage(img.id, -1)} title="Move up">
                    ↑
                  </ActionButton>
                  <ActionButton action={() => moveItemImage(img.id, 1)} title="Move down">
                    ↓
                  </ActionButton>
                  <ActionButton action={() => deleteItemImage(img.id)} confirm="Delete this image?">
                    Delete
                  </ActionButton>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
