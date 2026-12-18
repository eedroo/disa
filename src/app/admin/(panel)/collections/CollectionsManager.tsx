"use client";

import { useActionState } from "react";
import { deleteCollection, moveCollection, saveCollection, setCollectionCover } from "../../actions/content";
import { MediaUpload } from "@/components/admin/MediaUpload";
import { ActionButton, ActionForm, Badge, Card, Field, FormMessage, SubmitButton, inputClass } from "@/components/admin/ui";
import { items as itemConfig } from "@/config/items";
import type { AdminCollection } from "@/lib/admin/queries";

function CollectionCard({ c, first, last, storage }: { c: AdminCollection; first: boolean; last: boolean; storage: "blob" | "local" }) {
  const [state, action] = useActionState(saveCollection, undefined);
  return (
    <Card>
      <div className="grid gap-5 md:grid-cols-[10rem_1fr]">
        <div className="space-y-2">
          <div className="aspect-[3/2] overflow-hidden rounded-md bg-ink/5">{c.cover && <img src={c.cover} alt="" className="size-full object-cover" />}</div>
          <MediaUpload name={`collection-${c.slug}`} folder="collections" storage={storage} label={c.cover ? "Replace cover" : "Upload cover"} onUploaded={(url) => setCollectionCover(c.id, url)} />
          {c.cover && (
            <ActionButton action={() => setCollectionCover(c.id, null)} confirm="Remove the cover?">
              Remove cover
            </ActionButton>
          )}
        </div>
        <ActionForm action={action} className="space-y-4">
          <input type="hidden" name="id" value={c.id} />
          <div className="flex flex-wrap items-center gap-2">
            {c.published ? <Badge tone="green">Visible</Badge> : <Badge tone="grey">Hidden</Badge>}
            <Badge tone="grey">
              {c.itemCount} {c.itemCount === 1 ? itemConfig.singular.toLowerCase() : itemConfig.plural.toLowerCase()}
            </Badge>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Title">
              <input name="title" required defaultValue={c.title} className={inputClass} />
            </Field>
            <Field label="Web address" hint={`${itemConfig.collections.basePath}/…`}>
              <input name="slug" defaultValue={c.slug} className={`${inputClass} font-mono`} />
            </Field>
          </div>
          <Field label="Description">
            <textarea name="description" rows={3} defaultValue={c.description} className={`${inputClass} resize-y`} />
          </Field>
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" name="published" defaultChecked={c.published} className="size-4" /> Visible on the website
          </label>
          <div className="flex flex-wrap items-center gap-2 border-t border-ink/10 pt-4">
            <SubmitButton>Save</SubmitButton>
            <ActionButton action={() => moveCollection(c.id, -1)} title="Move up">
              {first ? <span className="opacity-30">↑</span> : "↑"}
            </ActionButton>
            <ActionButton action={() => moveCollection(c.id, 1)} title="Move down">
              {last ? <span className="opacity-30">↓</span> : "↓"}
            </ActionButton>
            <FormMessage state={state} />
            <span className="ml-auto">
              <ActionButton
                variant="danger"
                action={() => deleteCollection(c.id)}
                confirm={`Delete “${c.title}”? Its ${itemConfig.plural.toLowerCase()} are kept, without a ${itemConfig.collections.singular.toLowerCase()}.`}
              >
                Delete
              </ActionButton>
            </span>
          </div>
        </ActionForm>
      </div>
    </Card>
  );
}

export function CollectionsManager({ collections, storage }: { collections: AdminCollection[]; storage: "blob" | "local" }) {
  const [state, action] = useActionState(saveCollection, undefined);
  return (
    <div className="space-y-6">
      <Card>
        <h2 className="font-display text-2xl">New {itemConfig.collections.singular.toLowerCase()}</h2>
        <ActionForm action={action} className="mt-4 flex flex-wrap items-start gap-3">
          <input name="title" required placeholder="Title" aria-label="Title" className={`${inputClass} max-w-sm`} />
          <SubmitButton>Add</SubmitButton>
          <FormMessage state={state} />
        </ActionForm>
      </Card>
      {collections.map((c, i) => (
        <CollectionCard key={c.id} c={c} first={i === 0} last={i === collections.length - 1} storage={storage} />
      ))}
    </div>
  );
}
