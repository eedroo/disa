/**
 * Generated placeholder paintings (ported from the Home prototype).
 * Deliberately varied palettes and gestures, to test the interface next to
 * any kind of painting until Disa's photographs arrive. Deterministic: the
 * same seed always draws the same picture, on the server and in the browser.
 */

export type PaintingStyle = "fields" | "blobs" | "strokes" | "botanical" | "line";

export type PaintingSpec = {
  seed: number;
  /** Width and height of the painting, e.g. [4, 5] */
  ratio: readonly [number, number];
  style: PaintingStyle;
  /** Index into PALETTES */
  palette: number;
};

const PALETTES = [
  ["#1f2a44", "#c8553d", "#f2d0a4", "#588b8b", "#ffd5c2"],
  ["#ece6d8", "#2b2b2b", "#c94f3d", "#7a9e9f", "#e3b23c"],
  ["#0f3b2e", "#6b8f71", "#d9c5a0", "#a63d40", "#e9e3d5"],
  ["#f3c9c1", "#d1495b", "#edae49", "#00798c", "#30638e"],
  ["#2e2a26", "#8c6e54", "#d9b38c", "#f2e8d8", "#6d7b8d"],
  ["#dfe7ec", "#9fb7c8", "#3d5a80", "#ee6c4d", "#293241"],
  ["#e8d33f", "#151515", "#f6f1e7", "#2f6690", "#d1495b"],
  ["#5b2a86", "#9a879d", "#e0b1cb", "#f4e3d7", "#1b998b"],
  /* 8: muted greys for photo placeholders (portrait, studio…) */
  ["#cfcac0", "#a49e92", "#6f6a62", "#e7e3dc", "#8f8a80"],
] as const;

export const rng = (seed: number) => {
  let s = seed | 0;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

export const leafPath = (L: number, W: number) =>
  `M0 0C${W} ${-L * 0.25} ${W * 0.8} ${-L * 0.75} 0 ${-L}C${-W * 0.8} ${-L * 0.75} ${-W} ${-L * 0.25} 0 0Z`;

export const r1 = (n: number) => Math.round(n * 10) / 10;

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

/**
 * SVG markup of a placeholder painting.
 * `viewBox` crops a detail (used for the "detail" images of a work);
 * `key` keeps filter ids unique when the same painting appears twice on a page.
 */
export function paintingSvg(spec: PaintingSpec, label: string, opts: { viewBox?: string; key?: string; caption?: string } = {}): string {
  const R = rng(spec.seed);
  const pal = PALETTES[spec.palette % PALETTES.length];
  const W = spec.ratio[0] * 100;
  const H = spec.ratio[1] * 100;
  const S = Math.max(W, H);
  const id = `p${spec.seed}${opts.key ?? ""}`;
  const pick = () => pal[1 + Math.floor(R() * (pal.length - 1))];
  let b = "";

  if (spec.style === "fields") {
    const n = 2 + ((R() * 2) | 0);
    for (let i = 0; i < n; i++) {
      const h = (H * 0.84) / n;
      b += `<rect x="${r1(W * 0.09)}" y="${r1(H * 0.08 + i * h + h * 0.06)}" width="${r1(W * 0.82)}" height="${r1(h * 0.88)}" rx="${r1(S * 0.012)}" fill="${pick()}" opacity="${r1(0.75 + R() * 0.25)}"/>`;
    }
    b = `<g filter="url(#${id}s)">${b}</g>`;
  } else if (spec.style === "blobs") {
    for (let i = 0; i < 9; i++)
      b += `<ellipse cx="${r1(R() * W)}" cy="${r1(R() * H)}" rx="${r1(S * (0.12 + R() * 0.28))}" ry="${r1(S * (0.1 + R() * 0.22))}" fill="${pick()}" opacity="${r1(0.5 + R() * 0.45)}"/>`;
    b = `<g filter="url(#${id}b)">${b}</g><g filter="url(#${id}r)">`;
    for (let i = 0; i < 4; i++) {
      const x = R() * W;
      const y = R() * H;
      b += `<path d="M${r1(x)} ${r1(y)}q${r1((R() - 0.5) * W * 0.5)} ${r1((R() - 0.5) * H * 0.5)} ${r1((R() - 0.5) * W * 0.7)} ${r1((R() - 0.5) * H * 0.3)}" stroke="${pick()}" stroke-width="${r1(S * (0.006 + R() * 0.02))}" fill="none" stroke-linecap="round"/>`;
    }
    b += "</g>";
  } else if (spec.style === "strokes") {
    for (let i = 0; i < 28; i++) {
      const x = R() * W;
      const y = R() * H;
      b += `<path d="M${r1(x)} ${r1(y)}q${r1((R() - 0.5) * W * 0.6)} ${r1((R() - 0.5) * H * 0.4)} ${r1((R() - 0.5) * W * 0.8)} ${r1((R() - 0.5) * H * 0.5)}" stroke="${pick()}" stroke-width="${r1(S * (0.01 + R() * 0.05))}" fill="none" stroke-linecap="round" opacity="${r1(0.7 + R() * 0.3)}"/>`;
    }
    b = `<g filter="url(#${id}r)">${b}</g>`;
  } else if (spec.style === "botanical") {
    for (let i = 0; i < 42; i++) {
      const L = S * (0.06 + R() * 0.16);
      b += `<path d="${leafPath(L, L * 0.32)}" transform="translate(${r1(R() * W)} ${r1(R() * H)}) rotate(${r1(R() * 360)})" fill="${pick()}" opacity="${r1(0.65 + R() * 0.35)}"/>`;
    }
    for (let i = 0; i < 9; i++) b += `<circle cx="${r1(R() * W)}" cy="${r1(R() * H)}" r="${r1(S * (0.01 + R() * 0.03))}" fill="${pal[R() < 0.5 ? 2 : 4]}"/>`;
    b = `<g filter="url(#${id}r)">${b}</g>`;
  } else {
    b = `<rect x="${r1(W * (0.1 + R() * 0.4))}" y="${r1(H * (0.1 + R() * 0.4))}" width="${r1(W * (0.2 + R() * 0.3))}" height="${r1(H * (0.15 + R() * 0.3))}" fill="${pal[3]}" filter="url(#${id}s)"/>`;
    for (let i = 0; i < 7; i++)
      b += `<path d="M${r1(R() * W)} ${r1(R() * H)}L${r1(R() * W)} ${r1(R() * H)}" stroke="${pal[1]}" stroke-width="${r1(S * 0.004)}" stroke-linecap="round"/>`;
    b = `<g filter="url(#${id}r)">${b}</g>`;
  }

  const caption = opts.caption
    ? `<text x="${r1(W * 0.06)}" y="${r1(H * 0.94)}" font-family="Jost, sans-serif" font-size="${r1(S * 0.032)}" fill="#3e3b36">${esc(opts.caption)}</text>`
    : "";

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${opts.viewBox ?? `0 0 ${W} ${H}`}" preserveAspectRatio="xMidYMid slice" role="img" aria-label="${esc(label)}">
<defs><filter id="${id}b" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="${r1(S * 0.045)}"/></filter>
<filter id="${id}s" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="${r1(S * 0.008)}"/></filter>
<filter id="${id}r" x="-10%" y="-10%" width="120%" height="120%"><feTurbulence type="fractalNoise" baseFrequency="${(9 / S).toFixed(4)}" numOctaves="3" seed="${spec.seed % 97}"/><feDisplacementMap in="SourceGraphic" scale="${r1(S * 0.025)}" xChannelSelector="R" yChannelSelector="G"/></filter>
<filter id="${id}g" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".75" numOctaves="2" seed="${spec.seed % 31}"/><feColorMatrix values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 -.7 0 0 0 .42"/></filter></defs>
<rect width="${W}" height="${H}" fill="${pal[0]}"/>${b}<rect width="${W}" height="${H}" filter="url(#${id}g)"/>${caption}</svg>`;
}

/** viewBox of a square detail of a painting, at relative position (x, y) and size. */
export function detailViewBox(spec: PaintingSpec, x: number, y: number, size: number) {
  const W = spec.ratio[0] * 100;
  const H = spec.ratio[1] * 100;
  const s = Math.min(W, H) * size;
  return `${r1(W * x)} ${r1(H * y)} ${r1(s)} ${r1(s)}`;
}
