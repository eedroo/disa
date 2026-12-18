import type { Metadata } from "next";
import { site } from "@/config/site";

export const metadata: Metadata = {
  title: { absolute: `Backoffice · ${site.name}` },
  robots: { index: false, follow: false },
};

export default function AdminRootLayout({ children }: { children: React.ReactNode }) {
  return <div className="min-h-svh bg-paper text-ink">{children}</div>;
}
