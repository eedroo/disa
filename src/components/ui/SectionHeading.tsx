import type { ReactNode } from "react";

type Props = {
  eyebrow?: string;
  title: ReactNode;
  as?: "h1" | "h2";
  align?: "left" | "center";
  className?: string;
};

export function SectionHeading({ eyebrow, title, as: Tag = "h2", align = "left", className = "" }: Props) {
  return (
    <div className={`${align === "center" ? "text-center" : ""} ${className}`}>
      {eyebrow && <p className="eyebrow text-muted">{eyebrow}</p>}
      <Tag className={`${Tag === "h1" ? "h1" : "h2"} ${eyebrow ? "mt-4" : ""} text-balance`}>{title}</Tag>
    </div>
  );
}
