import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, Jost } from "next/font/google";
import { site } from "@/config/site";
import { home } from "@/content/home";
import "./globals.css";

/* DS typography: Cormorant Garamond (display, 300/400 + italic 300) and Jost (text, 400/500). */
const display = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["300", "400", "500"],
  style: ["normal", "italic"],
  variable: "--font-display-face",
  display: "swap",
});

const body = Jost({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-body-face",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: home.seo.title, template: `%s | ${site.name}` },
  description: home.seo.description,
};

export const viewport: Viewport = {
  themeColor: site.themeColor,
};

/*
 * Runs before first paint:
 * - `js` turns on reveal animations (without JS everything stays visible);
 * - `intro` closes the garden on the Home, only on the first visit of the session
 *   `/?intro` replays it on demand (for reviews); the 10 s timeout is a safety net if the animation script never runs.
 */
const boot = `(function(d){d.classList.add('js');try{if(location.pathname==='/'&&(!sessionStorage.getItem('disa-intro')||/[?&]intro(=|&|$)/.test(location.search))){d.classList.add('intro');setTimeout(function(){d.classList.remove('intro')},10000)}}catch(e){}})(document.documentElement)`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang={site.lang} className={`${display.variable} ${body.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: boot }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
