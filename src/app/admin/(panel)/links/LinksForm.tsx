"use client";

import { useActionState } from "react";
import { saveSettings } from "../../actions/content";
import { ActionForm, Card, Field, FormMessage, SubmitButton, inputClass } from "@/components/admin/ui";
import type { ChannelDef } from "@/config/site";

/** One field per channel in src/config/site.ts → channels. */
export function LinksForm({ channels, values }: { channels: ChannelDef[]; values: Record<string, string> }) {
  const [state, action] = useActionState(saveSettings, undefined);
  const group = (g: ChannelDef["group"]) => channels.filter((c) => c.group === g);
  const input = (c: ChannelDef) => (
    <Field key={c.key} label={c.label}>
      <input
        name={c.key}
        type={c.kind === "email" ? "email" : c.kind === "phone" ? "tel" : "url"}
        defaultValue={values[c.key] ?? ""}
        placeholder={c.kind === "url" ? "https://" : undefined}
        className={inputClass}
      />
    </Field>
  );
  return (
    <ActionForm action={action} className="grid gap-6 lg:grid-cols-2">
      <Card className="space-y-4">
        <h2 className="font-display text-2xl">Contact</h2>
        <p className="text-xs text-ink/55">The email also receives the contact form notifications (when email sending is set up).</p>
        {group("contact").map(input)}
      </Card>
      <Card className="space-y-4">
        <h2 className="font-display text-2xl">Social channels</h2>
        <p className="text-xs text-ink/55">Full links starting with https://. Leave empty to hide a channel.</p>
        {group("social").map(input)}
      </Card>
      <div className="flex items-center gap-4 lg:col-span-2">
        <SubmitButton>Save links</SubmitButton>
        <FormMessage state={state} />
      </div>
    </ActionForm>
  );
}
