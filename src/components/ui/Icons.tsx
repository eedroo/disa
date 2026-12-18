import type { SVGProps } from "react";

type IconProps = SVGProps<SVGSVGElement>;

const base = {
  width: 18,
  height: 18,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.4,
  strokeLinecap: "round",
  strokeLinejoin: "round",
  "aria-hidden": true,
} as const;

export const ArrowRight = (p: IconProps) => (
  <svg {...base} {...p}><path d="M4 12h15M14 7l5 5-5 5" /></svg>
);

export const ArrowDown = (p: IconProps) => (
  <svg {...base} {...p}><path d="M12 4v15M7 14l5 5 5-5" /></svg>
);

export const Instagram = (p: IconProps) => (
  <svg {...base} {...p}>
    <rect x="3" y="3" width="18" height="18" rx="5" />
    <circle cx="12" cy="12" r="4" />
    <circle cx="17.5" cy="6.5" r="0.6" fill="currentColor" />
  </svg>
);

export const XLogo = (p: IconProps) => (
  <svg {...base} {...p}><path d="M4 4l16 16M20 4L4 20" /></svg>
);

export const WhatsApp = (p: IconProps) => (
  <svg {...base} {...p}>
    <path d="M4 20l1.2-4A8 8 0 1 1 8 18.8L4 20z" />
    <path d="M9 9.5c0 3 2.5 5.5 5.5 5.5l1-1.5-2-1-1 .8a3.5 3.5 0 0 1-1.8-1.8l.8-1-1-2L9 9.5z" />
  </svg>
);

export const Mail = (p: IconProps) => (
  <svg {...base} {...p}>
    <rect x="3" y="5" width="18" height="14" rx="1.5" />
    <path d="M3.5 6l8.5 7 8.5-7" />
  </svg>
);

export const Menu = (p: IconProps) => (
  <svg {...base} {...p}><path d="M3 7h18M3 12h18M3 17h18" /></svg>
);

export const Close = (p: IconProps) => (
  <svg {...base} {...p}><path d="M5 5l14 14M19 5L5 19" /></svg>
);


export const Phone = (p: IconProps) => (
  <svg {...base} {...p}><path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a1 1 0 0 1-1 1A16 16 0 0 1 4 5a1 1 0 0 1 1-1z" /></svg>
);

export const Facebook = (p: IconProps) => (
  <svg {...base} {...p}><path d="M14 8h3V4h-3a4 4 0 0 0-4 4v3H7v4h3v6h4v-6h3l1-4h-4V8z" /></svg>
);

export const LinkedIn = (p: IconProps) => (
  <svg {...base} {...p}>
    <rect x="3" y="3" width="18" height="18" rx="2" />
    <path d="M8 10v7M8 7v.01M12 17v-4a2 2 0 0 1 4 0v4M12 10v7" />
  </svg>
);

export const Behance = (p: IconProps) => (
  <svg {...base} {...p}>
    <path d="M3 6h5a3 3 0 0 1 0 6H3zM3 12h6a3 3 0 0 1 0 6H3z" />
    <path d="M14 14h7a3.5 3.5 0 0 0-7 0 3.5 3.5 0 0 0 6.5 1.8M15 7h5" />
  </svg>
);

export const TikTok = (p: IconProps) => (
  <svg {...base} {...p}><path d="M14 3v11a4 4 0 1 1-4-4M14 3c.5 2.5 2.5 4.5 5 5" /></svg>
);

export const YouTube = (p: IconProps) => (
  <svg {...base} {...p}>
    <rect x="2.5" y="5.5" width="19" height="13" rx="3.5" />
    <path d="M10 9.5v5l4.5-2.5z" />
  </svg>
);
