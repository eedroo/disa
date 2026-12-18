"use client";

import Link from "next/link";
import { useActionState, useEffect, useRef, useState } from "react";
import { sendMessage, type ContactFieldErrors } from "@/app/actions/contact";

type Labels = {
  name: string;
  email: string;
  topic: string;
  artwork: string;
  artworkOptional: string;
  message: string;
  privacy: string;
  privacyLink: string;
  submit: string;
  sending: string;
  successTitle: string;
  successText: string;
  successCta: string;
  errors: { validation: string; submission: string; name: string; email: string; message: string; privacy: string };
};

const isEmail = (s: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s.trim());

/**
 * DS ContactForm — the single form of the site. Enquiry types as choices; the
 * artwork reference is filled in when the visitor comes from a work's page.
 * Validates in the browser and again on the server; keeps what was typed if sending fails.
 */
export function ContactForm({
  labels,
  topics,
  defaultTopic,
  itemTopic,
  item,
  privacyHref,
}: {
  labels: Labels;
  topics: readonly string[];
  defaultTopic: string;
  itemTopic: string;
  item?: { slug: string; title: string } | null;
  privacyHref: string;
}) {
  const [state, action, pending] = useActionState(sendMessage, undefined);
  const [startedAt, setStartedAt] = useState(0);
  const [values, setValues] = useState({ name: "", email: "", topic: defaultTopic, artwork: "", message: "", privacy: false });
  const [errors, setErrors] = useState<ContactFieldErrors>({});
  const [summary, setSummary] = useState<string | null>(null);
  const sentRef = useRef<HTMLDivElement>(null);
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => setStartedAt(Date.now()), []);
  useEffect(() => {
    if (state?.ok) sentRef.current?.focus();
    if (state?.error) {
      setErrors(state.fields ?? {});
      setSummary(state.error);
    }
  }, [state]);

  const set = <K extends keyof typeof values>(k: K, v: (typeof values)[K]) => {
    setValues((s) => ({ ...s, [k]: v }));
    if (errors[k as keyof ContactFieldErrors]) setErrors((e) => ({ ...e, [k]: undefined }));
  };

  const validate = (e: React.FormEvent<HTMLFormElement>) => {
    const next: ContactFieldErrors = {};
    if (!values.name.trim()) next.name = labels.errors.name;
    if (!isEmail(values.email)) next.email = labels.errors.email;
    if (!values.message.trim()) next.message = labels.errors.message;
    if (!values.privacy) next.privacy = labels.errors.privacy;
    setErrors(next);
    const first = (["name", "email", "message", "privacy"] as const).find((k) => next[k]);
    if (first) {
      e.preventDefault();
      setSummary(labels.errors.validation);
      formRef.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
    } else {
      setSummary(null);
    }
  };

  if (state?.ok) {
    return (
      <div ref={sentRef} tabIndex={-1} role="status" className="grid max-w-[36em] gap-4 bg-surface p-8 outline-none sm:p-12">
        <h2 className="t-display-m">{labels.successTitle}</h2>
        <p className="t-body">{labels.successText}</p>
        <p>
          <Link href="/works" className="text-link">
            {labels.successCta}
          </Link>
        </p>
      </div>
    );
  }

  const isArtwork = values.topic === itemTopic;
  const err = (k: keyof ContactFieldErrors) =>
    errors[k] ? (
      <p id={`f-${k}-error`} className="text-sm text-error">
        {errors[k]}
      </p>
    ) : null;
  const described = (k: keyof ContactFieldErrors) => (errors[k] ? { "aria-invalid": true as const, "aria-describedby": `f-${k}-error` } : {});

  return (
    <form ref={formRef} action={action} onSubmit={validate} noValidate className="grid max-w-[36em] gap-8">
      <input type="hidden" name="t" value={startedAt} />
      {item && isArtwork && <input type="hidden" name="item" value={item.slug} />}
      {/* Honeypot: hidden from people, filled by bots */}
      <div aria-hidden className="absolute left-[-9999px] h-px w-px overflow-hidden">
        <label>
          Website <input name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      <div className="grid gap-2">
        <label htmlFor="f-name" className="t-label text-muted">
          {labels.name}
        </label>
        <input id="f-name" name="name" autoComplete="name" maxLength={120} value={values.name} onChange={(e) => set("name", e.target.value)} className="field-input" {...described("name")} />
        {err("name")}
      </div>

      <div className="grid gap-2">
        <label htmlFor="f-email" className="t-label text-muted">
          {labels.email}
        </label>
        <input id="f-email" name="email" type="email" autoComplete="email" maxLength={200} value={values.email} onChange={(e) => set("email", e.target.value)} className="field-input" {...described("email")} />
        {err("email")}
      </div>

      <fieldset className="grid gap-3">
        <legend className="t-label mb-3 text-muted">{labels.topic}</legend>
        <div className="flex flex-wrap gap-x-4 gap-y-2">
          {topics.map((topic) => (
            <label key={topic} className="relative">
              <input type="radio" name="topic" value={topic} checked={values.topic === topic} onChange={() => set("topic", topic)} className="peer absolute inset-0 m-0 cursor-pointer opacity-0" />
              <span className="inline-flex min-h-11 items-center border border-line-strong px-3.5 py-2.5 text-sm text-muted transition-colors duration-[var(--dur-hover)] peer-hover:text-ink peer-checked:border-ink peer-checked:bg-ink peer-checked:text-paper peer-focus-visible:outline-2 peer-focus-visible:outline-offset-[3px] peer-focus-visible:outline-ink">
                {topic}
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      {isArtwork && (
        <div className="grid gap-2">
          {item ? (
            <>
              <p className="t-label text-muted">{labels.artwork}</p>
              <p className="border-b border-line-strong py-2.5">{item.title}</p>
            </>
          ) : (
            <>
              <label htmlFor="f-artwork" className="t-label text-muted">
                {labels.artwork} <span className="text-sm font-normal normal-case tracking-normal text-subtle">{labels.artworkOptional}</span>
              </label>
              <input id="f-artwork" name="artwork" maxLength={200} value={values.artwork} onChange={(e) => set("artwork", e.target.value)} className="field-input" />
            </>
          )}
        </div>
      )}

      <div className="grid gap-2">
        <label htmlFor="f-message" className="t-label text-muted">
          {labels.message}
        </label>
        <textarea id="f-message" name="message" rows={6} maxLength={5000} value={values.message} onChange={(e) => set("message", e.target.value)} className="field-input min-h-[140px] resize-y" {...described("message")} />
        {err("message")}
      </div>

      <div className="grid gap-2">
        <label className="flex max-w-[34em] cursor-pointer items-start gap-3 text-sm text-subtle">
          <input
            type="checkbox"
            name="privacy"
            checked={values.privacy}
            onChange={(e) => set("privacy", e.target.checked)}
            className="mt-0.5 size-5 shrink-0 cursor-pointer accent-ink"
            {...described("privacy")}
          />
          <span>
            {labels.privacy}{" "}
            <Link href={privacyHref} className="whitespace-nowrap text-ink underline decoration-1 underline-offset-4" target="_blank">
              {labels.privacyLink}
            </Link>
          </span>
        </label>
        {err("privacy")}
      </div>

      {summary && (
        <p role="alert" className="text-sm text-error">
          {summary}
        </p>
      )}

      <p>
        <button type="submit" disabled={pending} className="text-link">
          {pending ? labels.sending : labels.submit}
        </button>
      </p>
    </form>
  );
}
