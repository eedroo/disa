import type { Metadata } from "next";
import { privacyPolicy } from "@/content/legal";
import { Paragraphs } from "@/components/ui/Paragraphs";
import { pageMetadata } from "@/lib/seo";

export const generateMetadata = (): Promise<Metadata> =>
  pageMetadata({ title: privacyPolicy.seoTitle, description: privacyPolicy.description, path: privacyPolicy.path });

export default function PrivacyPolicyPage() {
  return (
    <section className="section pt-12 lg:pt-20">
      <div className="container-site max-w-3xl">
        <h1 className="h1">{privacyPolicy.title}</h1>
        <p className="mt-4 text-sm text-muted">{privacyPolicy.updated}</p>
        <div className="mt-12 space-y-10">
          {privacyPolicy.sections.map((s) => (
            <div key={s.title}>
              <h2 className="h3">{s.title}</h2>
              <Paragraphs items={s.paragraphs} className="mt-4 text-ink/80" />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
