import Link from "next/link";
import { Badge, Card, PageTitle } from "@/components/admin/ui";
import { items as itemConfig } from "@/config/items";
import { listCollections, listItems, listMessages, slotSummary } from "@/lib/admin/queries";
import { ImportExamples } from "@/components/admin/ImportExamples";
import { placeholderWorks } from "@/content/placeholder-catalogue";

// importing the examples paints and uploads every picture: give it time
export const maxDuration = 60;

export default async function DashboardPage() {
  const [items, collections, messages, slots] = await Promise.all([listItems(), listCollections(), listMessages(5), slotSummary()]);
  const published = items.filter((i) => i.published).length;
  const unread = messages.filter((m) => !m.read).length;
  // the import card stays while only example works exist and some are still missing (an import can run in parts)
  const exampleSlugs = new Set(placeholderWorks.map((w) => w.slug));
  const examplesPending = items.every((i) => exampleSlugs.has(i.slug)) && items.length < placeholderWorks.length;
  const withoutImages = items.filter((i) => i.published && i.imageCount === 0).length;

  const stats = [
    { label: `Published ${itemConfig.plural.toLowerCase()}`, value: String(published), detail: `${items.length - published} draft${items.length - published === 1 ? "" : "s"}`, href: "/admin/items" },
    ...(itemConfig.collections.enabled
      ? [{ label: itemConfig.collections.plural, value: String(collections.length), detail: `${collections.filter((c) => c.published).length} visible`, href: "/admin/collections" }]
      : []),
    { label: "Page images", value: `${slots.official} / ${slots.total}`, detail: slots.missing ? `${slots.missing} still missing` : "All in place", href: "/admin/images" },
    { label: "New messages", value: String(unread), detail: "From the contact form", href: "/admin/messages" },
  ];

  const actions = [
    { href: "/admin/items/new", title: `Add a ${itemConfig.singular.toLowerCase()}`, text: "Title, details, images — publish when ready." },
    { href: "/admin/images", title: "Change page images", text: "Hero, about, contact and sharing images." },
    { href: "/admin/texts", title: "Edit texts", text: "Any text on the website, page by page." },
    { href: "/admin/links", title: "Links & contacts", text: "Email, phone and social channels." },
  ];

  return (
    <>
      <PageTitle title="Dashboard" description="Manage the website content. Every change is live straight away." />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((s) => (
          <Link key={s.label} href={s.href} className="rounded-xl border border-ink/10 bg-white p-5 shadow-sm transition hover:border-accent">
            <p className="text-xs uppercase tracking-[0.16em] text-ink/55">{s.label}</p>
            <p className="mt-2 font-display text-3xl">{s.value}</p>
            <p className="mt-1 text-sm text-ink/55">{s.detail}</p>
          </Link>
        ))}
      </div>

      {(slots.missing > 0 || withoutImages > 0) && (
        <Card className="mt-6 border-amber-700/20 bg-amber-50/60">
          <ul className="space-y-1 text-sm text-amber-900">
            {slots.missing > 0 && (
              <li>
                <strong>Before launch:</strong> {slots.missing} page image{slots.missing === 1 ? " is" : "s are"} still a placeholder.{" "}
                <Link href="/admin/images" className="underline">Upload them in Page images</Link>.
              </li>
            )}
            {withoutImages > 0 && (
              <li>
                {withoutImages} published {withoutImages === 1 ? itemConfig.singular.toLowerCase() : itemConfig.plural.toLowerCase()} without images.{" "}
                <Link href="/admin/items" className="underline">Open the list</Link>.
              </li>
            )}
          </ul>
        </Card>
      )}

      {examplesPending && (
        <Card className="mt-6">
          <p className="font-medium">The site is showing example works</p>
          <p className="mt-1 mb-4 max-w-2xl text-sm text-ink/60">
            Import them to make them real: each example becomes a work you can edit here, with its picture saved as a photo you can
            replace. Then change the photos and details one by one, and delete the ones you don’t need.
          </p>
          <ImportExamples />
        </Card>
      )}

      <h2 className="mt-10 font-display text-2xl">Quick actions</h2>
      <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {actions.map((a) => (
          <Link key={a.href} href={a.href} className="rounded-xl border border-ink/10 bg-white p-5 shadow-sm transition hover:border-accent">
            <p className="font-medium">{a.title}</p>
            <p className="mt-1 text-sm text-ink/55">{a.text}</p>
          </Link>
        ))}
      </div>

      <h2 className="mt-10 font-display text-2xl">Latest messages</h2>
      <Card className="mt-4">
        {messages.length === 0 ? (
          <p className="text-sm text-ink/60">No messages yet.</p>
        ) : (
          <ul className="divide-y divide-ink/10">
            {messages.map((m) => (
              <li key={m.id} className="flex items-center justify-between gap-4 py-3">
                <div className="min-w-0">
                  <p className="font-medium">
                    {m.name} <span className="text-sm font-normal text-ink/55">· {m.topic}</span>
                  </p>
                  <p className="truncate text-sm text-ink/55">{m.body}</p>
                </div>
                {!m.read && <Badge tone="amber">New</Badge>}
              </li>
            ))}
          </ul>
        )}
        <Link href="/admin/messages" className="mt-3 inline-block text-sm underline">
          All messages
        </Link>
      </Card>
    </>
  );
}
