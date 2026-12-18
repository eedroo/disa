"use client";

import { useActionState } from "react";
import { deleteItem, saveItem } from "../../../actions/content";
import { ActionButton, ActionForm, Card, Field, FormMessage, SubmitButton, inputClass } from "@/components/admin/ui";
import { items as itemConfig, type ItemField } from "@/config/items";
import type { AdminItem } from "@/lib/admin/queries";

function ExtraField({ field, value }: { field: ItemField; value: unknown }) {
  const name = `field_${field.key}`;
  const str = value === null || value === undefined ? "" : String(value);
  if (field.type === "boolean") {
    return (
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" name={name} defaultChecked={Boolean(value)} className="size-4" />
        {field.label}
      </label>
    );
  }
  return (
    <Field label={`${field.label}${field.required ? " *" : ""}${field.private ? " (not shown on the website)" : ""}`} hint={field.hint}>
      {field.type === "select" ? (
        <select name={name} defaultValue={str} required={field.required} className={inputClass}>
          <option value="">—</option>
          {field.options?.map((o) => (
            <option key={o}>{o}</option>
          ))}
        </select>
      ) : field.type === "textarea" ? (
        <textarea name={name} defaultValue={str} rows={4} required={field.required} className={`${inputClass} resize-y`} />
      ) : (
        <input
          name={name}
          defaultValue={str}
          required={field.required}
          type={field.type === "url" ? "url" : "text"}
          inputMode={field.type === "number" ? "decimal" : undefined}
          className={inputClass}
        />
      )}
    </Field>
  );
}

export function ItemForm({ item, collections }: { item: AdminItem | null; collections: { id: number; title: string }[] }) {
  const [state, action] = useActionState(saveItem, undefined);
  return (
    <Card>
      <ActionForm action={action} className="space-y-5">
        {item && <input type="hidden" name="id" value={item.id} />}
        <Field label="Title *">
          <input name="title" required maxLength={200} defaultValue={item?.title} className={inputClass} />
        </Field>
        <Field label="Web address" hint={`${itemConfig.basePath}/… — leave empty to create it from the title.`}>
          <input name="slug" maxLength={120} defaultValue={item?.slug} className={`${inputClass} font-mono`} />
        </Field>
        {itemConfig.collections.enabled && (
          <Field label={itemConfig.collections.singular}>
            <select name="collection_id" defaultValue={item?.collectionId ?? ""} className={inputClass}>
              <option value="">—</option>
              {collections.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.title}
                </option>
              ))}
            </select>
          </Field>
        )}
        <Field label="Short summary" hint="One or two sentences, shown under the title and to search engines.">
          <textarea name="summary" rows={2} maxLength={400} defaultValue={item?.summary} className={`${inputClass} resize-y`} />
        </Field>

        {itemConfig.fields.length > 0 && (
          <div className="grid gap-5 border-y border-ink/10 py-5 sm:grid-cols-2">
            {itemConfig.fields.map((f) => (
              <div key={f.key} className={f.type === "textarea" ? "sm:col-span-2" : ""}>
                <ExtraField field={f} value={item?.fields[f.key]} />
              </div>
            ))}
          </div>
        )}

        <Field label="Description" hint="Separate paragraphs with an empty line.">
          <textarea name="description" rows={8} defaultValue={item?.description} className={`${inputClass} resize-y leading-relaxed`} />
        </Field>

        <div className="flex flex-wrap gap-6 text-sm">
          <label className="flex items-center gap-2">
            <input type="checkbox" name="published" defaultChecked={item?.published ?? false} className="size-4" />
            Published on the website
          </label>
          <label className="flex items-center gap-2">
            <input type="checkbox" name="featured" defaultChecked={item?.featured ?? false} className="size-4" />
            Featured on the home page
          </label>
        </div>

        <div className="flex flex-wrap items-center gap-3 border-t border-ink/10 pt-5">
          <SubmitButton>{item ? "Save" : `Create ${itemConfig.singular.toLowerCase()}`}</SubmitButton>
          <FormMessage state={state} />
          {item && (
            <span className="ml-auto">
              <ActionButton variant="danger" action={() => deleteItem(item.id)} confirm={`Delete “${item.title}” and its images? This cannot be undone.`}>
                Delete
              </ActionButton>
            </span>
          )}
        </div>
      </ActionForm>
    </Card>
  );
}
