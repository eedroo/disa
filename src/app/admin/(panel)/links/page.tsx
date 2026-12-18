import { PageTitle } from "@/components/admin/ui";
import { channels } from "@/config/site";
import { getSettings } from "@/lib/settings";
import { LinksForm } from "./LinksForm";

export default async function LinksPage() {
  const values = await getSettings();
  return (
    <>
      <PageTitle title="Links & contacts" description="Used across the website: footer, contact page and menu. Empty channels are hidden." />
      <LinksForm channels={channels} values={values} />
    </>
  );
}
