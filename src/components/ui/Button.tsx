import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowRight } from "./Icons";

type Variant = "primary" | "outline" | "light" | "outline-light" | "text";

const variants: Record<Variant, string> = {
  primary: "bg-ink text-paper border-ink hover:bg-ink-soft hover:border-ink-soft",
  outline: "border-ink/60 text-ink hover:bg-ink hover:text-paper",
  light: "bg-paper text-ink border-paper hover:bg-surface",
  "outline-light": "border-paper/70 text-paper hover:bg-paper hover:text-ink",
  text: "border-transparent px-0 text-ink underline-offset-8 hover:underline",
};

type Props = {
  href: string;
  children: ReactNode;
  variant?: Variant;
  arrow?: boolean;
  className?: string;
};

const isExternal = (href: string) => /^(https?:|mailto:|tel:)/.test(href);

export function Button({ href, children, variant = "primary", arrow = true, className = "" }: Props) {
  const classes = `group inline-flex min-h-12 items-center justify-center gap-3 border px-7 py-3 text-[0.6875rem] font-medium uppercase tracking-[0.2em] transition-colors duration-300 ${variants[variant]} ${className}`;
  const content = (
    <>
      {children}
      {arrow && <ArrowRight width={14} height={14} className="transition-transform duration-300 group-hover:translate-x-1" />}
    </>
  );
  return isExternal(href) ? (
    <a href={href} {...(href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})} className={classes}>
      {content}
    </a>
  ) : (
    <Link href={href} className={classes}>
      {content}
    </Link>
  );
}
