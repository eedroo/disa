import type { Metadata } from "next";
import { privacyPolicy } from "@/content/legal";
import { Paragraphs } from "@/components/ui/Paragraphs";
import { pageMetadata } from "@/lib/seo";

export const generateMetadata = (): Promise<Metadata> =>
  pageMetadata({ title: privacyPolicy.seoTitle, description: privacyPolicy.description, path: privacyPolicy.path });

export default function PrivacyPolicyPage() {
  return (
    <section className="page-top px-[var(--page-padding)]">
      <div className="mx-auto max-w-[40rem]">
        <h1 className="t-display-l">{privacyPolicy.title}</h1>
        <p className="t-caption mt-4">{privacyPolicy.updated}</p>
        <div className="mt-12 space-y-10">
          {privacyPolicy.sections.map((s) => (
            <div key={s.title}>
              <h2 className="t-title">{s.title}</h2>
              <Paragraphs items={s.paragraphs} className="t-body mt-4 text-ink/85" />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
