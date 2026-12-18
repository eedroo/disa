import { EditorialImage } from "@/components/ui/EditorialImage";
import type { ImageContent } from "@/lib/images";

/** Page header: eyebrow, H1, intro and an optional wide image place. */
export function PageHero({ eyebrow, title, text, image }: { eyebrow?: string; title: string; text?: string; image?: ImageContent }) {
  return (
    <section className="pt-12 lg:pt-20">
      <div className="container-site">
        <div className="max-w-3xl" data-reveal>
          {eyebrow && <p className="eyebrow text-muted">{eyebrow}</p>}
          <h1 className="h1 mt-4 text-balance">{title}</h1>
          {text && <p className="body-copy mt-6 max-w-xl text-muted">{text}</p>}
        </div>
        {image && <EditorialImage image={image} priority className="mt-12 aspect-[21/9] w-full lg:mt-16" />}
      </div>
    </section>
  );
}
