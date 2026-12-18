import Link from "next/link";
import { Card, PageTitle } from "@/components/admin/ui";
import { buttonClass } from "@/components/admin/styles";
import { items as itemConfig } from "@/config/items";
import { listItems } from "@/lib/admin/queries";
import { ItemsTable } from "./ItemsTable";

export default async function ItemsPage() {
  const rows = await listItems();
  return (
    <>
      <PageTitle
        title={itemConfig.plural}
        description={`Everything shown on the ${itemConfig.plural.toLowerCase()} page, in this order. Drafts are only visible here. “Featured” ones appear on the home page.`}
      >
        <Link href="/admin/items/new" className={buttonClass.primary}>
          + New {itemConfig.singular.toLowerCase()}
        </Link>
      </PageTitle>
      {rows.length === 0 ? (
        <Card>
          <p className="text-sm text-ink/60">
            Nothing here yet. <Link href="/admin/items/new" className="underline">Add the first {itemConfig.singular.toLowerCase()}</Link>.
          </p>
        </Card>
      ) : (
        <ItemsTable rows={rows} />
      )}
    </>
  );
}
