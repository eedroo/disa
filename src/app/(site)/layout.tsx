import { Footer } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";
import { PageVeil } from "@/components/disa/PageVeil";
import { RevealObserver } from "@/components/ui/Reveal";

/** Public website chrome: header, footer, page veil and reveal-on-scroll. */
export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[90] focus:bg-ink focus:px-4 focus:py-2 focus:text-paper">
        Skip to content
      </a>
      <Header />
      <main id="main">{children}</main>
      <Footer />
      <PageVeil />
      <RevealObserver />
    </>
  );
}
