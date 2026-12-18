import Link from "next/link";
import { site } from "@/config/site";
import { Button } from "@/components/ui/Button";
import { shared } from "@/content/site";

export default function NotFound() {
  return (
    <main className="flex min-h-svh flex-col">
      <div className="container-site py-6">
        <Link href="/" className="font-display text-2xl">
          {site.name}
        </Link>
      </div>
      <section className="section flex flex-1 items-center">
        <div className="container-site max-w-xl text-center">
          <p className="eyebrow text-muted">404</p>
          <h1 className="h2 mt-5">{shared.notFound.title}</h1>
          <p className="body-copy mt-6 text-muted">{shared.notFound.text}</p>
          <div className="mt-10 flex justify-center">
            <Button href="/" variant="outline" arrow={false}>
              {shared.notFound.cta}
            </Button>
          </div>
        </div>
      </section>
    </main>
  );
}
