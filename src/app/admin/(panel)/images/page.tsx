import { PageTitle } from "@/components/admin/ui";
import { listSlotStates } from "@/lib/admin/queries";
import { blobEnabled } from "@/lib/admin/storage";
import { SlotCard } from "./SlotCard";

export default async function ImagesPage() {
  const groups = await listSlotStates();
  const storage = blobEnabled() ? "blob" : "local";
  return (
    <>
      <PageTitle
        title="Page images"
        description="The fixed images of each page (hero, sections, sharing preview). “Missing” means a neutral placeholder is showing. The description helps search engines and screen readers. Images of each work are managed in the work itself."
      />
      <div className="space-y-12">
        {groups.map((g) => (
          <section key={g.page}>
            <div className="mb-4 flex items-baseline justify-between">
              <h2 className="font-display text-3xl">{g.page}</h2>
              <a href={g.href} target="_blank" rel="noopener noreferrer" className="text-sm text-ink/55 underline">
                View page ↗
              </a>
            </div>
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {g.slots.map((s) => (
                <SlotCard key={s.slot} slot={s} storage={storage} />
              ))}
            </div>
          </section>
        ))}
      </div>
    </>
  );
}
