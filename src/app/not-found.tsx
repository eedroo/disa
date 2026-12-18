import Link from "next/link";
import { site } from "@/config/site";
import { shared } from "@/content/site";

export default function NotFound() {
  return (
    <main className="flex min-h-svh flex-col">
      <div className="flex h-[var(--header-h)] items-center px-[var(--page-padding)]">
        <Link href="/" className="wordmark" aria-label={`${site.name}, home`}>
          {site.name}
        </Link>
      </div>
      <section className="flex flex-1 items-center px-[var(--page-padding)]">
        <div className="grid max-w-xl gap-6">
          <p className="t-label text-muted">404</p>
          <h1 className="t-display-m">{shared.notFound.title}</h1>
          <p className="t-body text-muted">{shared.notFound.text}</p>
          <p>
            <Link href="/works" className="text-link">
              {shared.notFound.cta}
            </Link>
          </p>
        </div>
      </section>
    </main>
  );
}
