"use client";

import { useActionState, useEffect, useState } from "react";
import { sendMessage } from "@/app/actions/contact";

type Labels = {
  name: string;
  email: string;
  topic: string;
  message: string;
  about: string;
  submit: string;
  sending: string;
  success: string;
  error: string;
  consent: string;
};

const input = "w-full border-b border-ink/25 bg-transparent py-3 text-base outline-none transition placeholder:text-muted focus:border-ink";

export function ContactForm({
  labels,
  topics,
  defaultTopic,
  item,
}: {
  labels: Labels;
  topics: readonly string[];
  defaultTopic: string;
  item?: { slug: string; title: string } | null;
}) {
  const [state, action, pending] = useActionState(sendMessage, undefined);
  const [startedAt, setStartedAt] = useState(0);
  useEffect(() => setStartedAt(Date.now()), []);

  if (state?.ok) {
    return (
      <p role="status" className="border border-line bg-surface p-6 body-copy">
        {labels.success}
      </p>
    );
  }

  return (
    <form action={action} className="space-y-6">
      <input type="hidden" name="t" value={startedAt} />
      {item && <input type="hidden" name="item" value={item.slug} />}
      {/* Honeypot: hidden from people, filled by bots */}
      <div aria-hidden className="absolute left-[-9999px]">
        <label>
          Website <input name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      {item && (
        <p className="text-sm text-muted">
          {labels.about}: <strong className="font-medium text-ink">{item.title}</strong>
        </p>
      )}
      <div className="grid gap-6 sm:grid-cols-2">
        <label className="block">
          <span className="eyebrow text-muted">{labels.name}</span>
          <input name="name" required autoComplete="name" maxLength={120} className={input} />
        </label>
        <label className="block">
          <span className="eyebrow text-muted">{labels.email}</span>
          <input name="email" type="email" required autoComplete="email" maxLength={200} className={input} />
        </label>
      </div>
      <label className="block">
        <span className="eyebrow text-muted">{labels.topic}</span>
        <select name="topic" defaultValue={defaultTopic} className={`${input} cursor-pointer`}>
          {topics.map((t) => (
            <option key={t}>{t}</option>
          ))}
        </select>
      </label>
      <label className="block">
        <span className="eyebrow text-muted">{labels.message}</span>
        <textarea name="message" required rows={6} maxLength={5000} className={`${input} resize-y`} />
      </label>
      {state?.error && (
        <p role="alert" className="text-sm text-red-800">
          {state.error}
        </p>
      )}
      <div className="flex flex-wrap items-center gap-6">
        <button
          type="submit"
          disabled={pending}
          className="inline-flex min-h-12 items-center justify-center border border-ink bg-ink px-8 text-[0.6875rem] font-medium uppercase tracking-[0.2em] text-paper transition hover:bg-ink-soft disabled:opacity-60"
        >
          {pending ? labels.sending : labels.submit}
        </button>
        <p className="text-xs text-muted">{labels.consent}</p>
      </div>
    </form>
  );
}
