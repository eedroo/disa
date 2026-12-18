import { Footer } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";
import { RevealObserver } from "@/components/ui/Reveal";
import { getChannels } from "@/lib/settings";

/** Public website chrome: header and footer. */
export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const { social } = await getChannels();
  return (
    <>
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:bg-ink focus:px-4 focus:py-2 focus:text-paper">
        Skip to content
      </a>
      <Header social={social} />
      <main id="main">{children}</main>
      <Footer />
      <RevealObserver />
    </>
  );
}
