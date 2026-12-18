import { leafPath, r1, rng } from "@/lib/placeholder-art";

/**
 * Secret Garden foliage (DS EntranceAnimation), built in the browser for the
 * actual screen size so the leaves keep their size and the margins work on
 * phones too. Five depth layers per side, far (dark, small) to near (light and
 * dark mixed, large). Each leaf is painted like a brush mark: a gradient body,
 * two or three translucent strokes along it, a light midrib, and a layer filter
 * that frays the edges and adds dry-brush streaks. Fixed seed: always the same garden.
 */

export const DEPTHS = 5;
/** Layers that stay at the margins after the entrance (the far ones); the near ones pass by us. */
export const settles = (d: number) => d <= 2;

const PALETTES = [
  ["#121c16", "#1c2620", "#22301f", "#2f3f33"],
  ["#1c2620", "#2f3f33", "#3b4f3e", "#4a5c48", "#263a2c"],
  ["#2f3f33", "#4a5c48", "#5d7155", "#7d8a6c", "#3e5a40"],
  ["#2f3f33", "#5d7155", "#7d8a6c", "#9aab83", "#46663f", "#1c2620"],
  ["#22301f", "#4a5c48", "#7d8a6c", "#9aab83", "#b8c49c", "#5b7a4a"],
];
const LENGTH: [number, number][] = [
  [70, 130],
  [95, 170],
  [125, 225],
  [175, 310],
  [240, 430],
];
/** Leaves per 100 000 px² of layer, per depth */
const DENSITY = [15, 11, 8, 5.2, 3.2];
/** Width of a far layer left visible at the margin, as a share of the screen width */
// how far the leaf tips reach into the page once the garden has opened (fraction of W)
const TIP = [0.032, 0.026, 0.022];

export type GardenLayer = {
  el: HTMLDivElement;
  side: -1 | 1;
  depth: number;
  /** Final transform (margins for far layers, off-screen for near ones) */
  end: string;
  /** Layer width in px */
  w: number;
};

const mix = (R: () => number, list: string[]) => list[Math.floor(R() * list.length)];

function brushLeaf(R: () => number, L: number, pal: string[], gradIds: string[]) {
  const W = L * (0.26 + R() * 0.14);
  const grad = mix(R, gradIds);
  let s = `<path d="${leafPath(L, W)}" fill="url(#${grad})"/>`;
  // translucent strokes along the leaf, like the loaded brush passing again
  const strokes = 2 + ((R() * 2) | 0);
  for (let i = 0; i < strokes; i++) {
    const ox = (R() - 0.5) * W * 0.9;
    const c = mix(R, pal);
    s += `<path d="M${r1(ox * 0.4)} ${r1(-L * 0.06)}Q${r1(ox * 1.3)} ${r1(-L * (0.4 + R() * 0.2))} ${r1(ox * 0.25)} ${r1(-L * (0.82 + R() * 0.1))}" stroke="${c}" stroke-width="${r1(W * (0.22 + R() * 0.3))}" stroke-linecap="round" fill="none" opacity="${r1(0.22 + R() * 0.3)}"/>`;
  }
  s += `<path d="M0 ${r1(-L * 0.02)}Q${r1(W * (R() - 0.5) * 0.25)} ${r1(-L * 0.5)} 0 ${r1(-L * 0.86)}" stroke="#d9e0c4" stroke-opacity="${r1(0.18 + R() * 0.2)}" stroke-width="${r1(Math.max(1.2, L * 0.008))}" fill="none" stroke-linecap="round"/>`;
  return s;
}

/** Strip past the inner edge of a margin layer where only leaf tips live. */
const tipPx = (d: number, W: number) => (W < 600 ? 13 - d * 2 : W * TIP[d]);
const overhang = (d: number, W: number, k: number) => Math.ceil(settles(d) ? tipPx(d, W) + 12 : LENGTH[d][1] * k * 1.2);

function layerSvg(side: -1 | 1, d: number, w: number, h: number, k: number, R: () => number, W: number, ratio: number) {
  const pal = PALETTES[d];
  const id = `g${side < 0 ? "l" : "r"}${d}`;
  // gradients: darker at the stem, lighter towards the tip (or the reverse, now and then)
  const grads: string[] = [];
  let defs = "";
  for (let i = 0; i < 6; i++) {
    const a = mix(R, pal);
    const b = mix(R, pal);
    const gid = `${id}c${i}`;
    grads.push(gid);
    defs += `<linearGradient id="${gid}" x1="0" y1="0" x2="${r1(R() - 0.5)}" y2="-1" gradientUnits="objectBoundingBox"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`;
  }
  const blur = d === 4 ? `<feGaussianBlur stdDeviation="1.4"/>` : "";
  defs += `<filter id="${id}f" x="-5%" y="-5%" width="110%" height="110%" color-interpolation-filters="sRGB">
<feTurbulence type="fractalNoise" baseFrequency="${(0.03 / k).toFixed(4)}" numOctaves="2" seed="${11 + d * 7 + (side > 0 ? 3 : 0)}" result="n"/>
<feDisplacementMap in="SourceGraphic" in2="n" scale="${r1((6 + d * 2.5) * k)}" xChannelSelector="R" yChannelSelector="G" result="frayed"/>
<feTurbulence type="fractalNoise" baseFrequency="${(0.9 / k).toFixed(3)} ${(0.06 / k).toFixed(3)}" numOctaves="2" seed="${5 + d}" result="bristle"/>
<feColorMatrix in="bristle" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1.6 0.15" result="dry"/>
<feComposite in="frayed" in2="dry" operator="in"/>${blur}</filter>`;

  const L0 = LENGTH[d][0] * k;
  const L1 = LENGTH[d][1] * k;
  const count = Math.round((DENSITY[d] * w * h) / 100000);
  let leaves = "";
  // inner edge = towards the centre of the screen
  const fw = w + overhang(d, W, k); // full width: body + strip for the tips
  const place = (x: number, y: number, L: number, rot: number) => {
    const X = side < 0 ? x : fw - x;
    leaves += `<g transform="translate(${r1(X)} ${r1(y)}) rotate(${r1(rot)})">${brushLeaf(R, L, pal, grads)}</g>`;
  };
  // the leaves fill the whole layer up to its inner edge, so the garden stays full while it
  // opens; on margin layers they are clipped at that edge (off-screen once settled), and the
  // strip beyond it only gets the edge tips below
  const reach = settles(d) ? w : w + L0 * 0.6;
  for (let i = 0; i < count; i++) {
    const x = -L0 * 0.4 + R() * (reach + L0 * 0.4);
    place(x, -L1 * 0.3 + R() * (h + L1 * 0.6), L0 + R() * (L1 - L0), R() * 360);
  }
  if (settles(d)) {
    defs += `<clipPath id="${id}k"><rect x="${side < 0 ? 0 : r1(fw - w + 14)}" y="-50" width="${r1(w - 14)}" height="${r1(h + 100)}"/></clipPath>`;
    leaves = `<g clip-path="url(#${id}k)">${leaves}</g>`;
  }
  // a few leaves on the inner edge: they are what stays visible at the margins
  if (d === 0 || d === 2) {
    // a light frame: few leaves, well spaced, offset between depths so they don't stack
    const n = 1 + Math.round(h / 320);
    for (let i = 0; i < n; i++) {
      const L = L0 + R() * (L1 - L0) * 0.5;
      const y = ((i + (d === 0 ? 0.25 : 0.75) + (R() - 0.5) * 0.2) / n) * h;
      // pointing towards the page centre, slightly up or down; only the tip shows
      const rot = side < 0 ? 65 + R() * 50 : -65 - R() * 50;
      // the body stays hidden past the screen edge: the tip reaches into the page, never cut
      place(w + tipPx(d, W) * (0.35 + R() * 0.65) - L * 0.9, y, L, rot);
    }
  }
  // dabs of bloom and light among the middle layers
  if (d === 2 || d === 3) {
    for (let i = 0; i < 9; i++) {
      const x = Math.pow(R(), 0.8) * w;
      const X = side < 0 ? x : fw - x;
      const r = (3 + R() * 6) * k;
      leaves += `<ellipse cx="${r1(X)}" cy="${r1(R() * h)}" rx="${r1(r)}" ry="${r1(r * (0.7 + R() * 0.4))}" fill="${R() < 0.6 ? "#ece6db" : "#b88a80"}" opacity="${r1(0.7 + R() * 0.25)}"/>`;
    }
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${Math.round(fw * ratio)}" height="${Math.round(h * ratio)}" viewBox="0 0 ${r1(fw)} ${r1(h)}" overflow="visible" aria-hidden="true"><defs>${defs}</defs><g filter="url(#${id}f)">${leaves}</g></svg>`;
}

/**
 * Builds the foliage layers inside `host` for a W × H area, far first. Each layer is
 * painted once into a canvas (the brush filters are costly), so the entrance only
 * moves bitmaps around and stays smooth on phones.
 */
export async function buildGarden(host: HTMLElement, W: number, H: number): Promise<GardenLayer[]> {
  const R = rng(7);
  const k = Math.min(1.25, Math.max(0.5, Math.min(W, H) / 900));
  // painterly leaves don't need full retina sharpness; the near ones are moving fast (and blurred)
  const base = Math.min(window.devicePixelRatio || 1, W < 900 ? 1.5 : 1.25);
  const layers: GardenLayer[] = [];
  const jobs: Promise<void>[] = [];
  const fresh = document.createDocumentFragment();
  for (let d = 0; d < DEPTHS; d++) {
    for (const side of [-1, 1] as const) {
      // each side covers a bit more than half the screen, so the closed garden has no gap
      // wide layers that overlap a lot: the centre stays full of leaves until late in the walk
      const w = Math.round(W * (settles(d) ? 0.72 + d * 0.03 : 0.6 + d * 0.03));
      const fw = w + overhang(d, W, k);
      const el = document.createElement("div");
      el.className = "garden-layer";
      el.style.cssText = `position:absolute;top:0;${side < 0 ? "left" : "right"}:0;width:${fw}px;height:${Math.round(H)}px;transform-origin:${side < 0 ? "0%" : "100%"} 50%;will-change:transform;z-index:${d + 1}`;
      const canvas = document.createElement("canvas");
      const ratio = base * (d === 4 ? 0.6 : d === 3 ? 0.85 : 1);
      canvas.width = Math.round(fw * ratio);
      canvas.height = Math.round(H * ratio);
      canvas.style.cssText = "display:block;width:100%;height:100%";
      el.appendChild(canvas);
      const svg = layerSvg(side, d, w, H, k, R, W, ratio);
      jobs.push(
        (async () => {
          const url = URL.createObjectURL(new Blob([svg], { type: "image/svg+xml" }));
          try {
            const img = new Image();
            img.src = url;
            await img.decode();
            const ctx = canvas.getContext("2d")!;
            ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
            // twice the leaves for free: the same painting again, flipped, under the first.
            // On margin layers the strip of tips is left out so the final frame stays light.
            const cw = canvas.width;
            const ch = canvas.height;
            const body = settles(d) ? Math.round(w * ratio) : cw;
            // copy the pixels once: drawing the SVG again would re-run its costly filters
            const painted = await createImageBitmap(canvas);
            ctx.save();
            ctx.globalCompositeOperation = "destination-over";
            ctx.beginPath();
            ctx.rect(side < 0 ? 0 : cw - body, 0, body, ch);
            ctx.clip();
            ctx.translate(0, ch);
            ctx.scale(1, -1);
            ctx.drawImage(painted, 0, Math.round(ch * 0.07));
            ctx.drawImage(painted, 0, Math.round(-ch * 0.93));
            painted.close();
            ctx.restore();
          } finally {
            URL.revokeObjectURL(url);
          }
        })(),
      );
      const end = settles(d)
        ? `translate3d(${r1(side * w)}px, ${-4 - d * 3}px, 0) rotate(${r1(side * (0.3 + d * 0.25))}deg)`
        : // scaled from the outer edge, so it must travel its scaled width to clear the screen
          `translate3d(${r1(side * (fw * 1.9 + W * 0.15 + H * 0.3))}px, 0, 0) rotate(${side * 8}deg) scale(1.9)`;
      el.style.transform = end;
      fresh.appendChild(el);
      layers.push({ el, side, depth: d, end, w });
    }
  }
  await Promise.all(jobs.map((j) => j.catch(() => {})));
  host.querySelectorAll(".garden-layer").forEach((n) => n.remove());
  host.appendChild(fresh);
  return layers;
}

/**
 * The walk into the garden, for one layer, as two motions played together so
 * nothing ever stops: the parting (one long eased move from closed to its end
 * place, growing for the near plants as we pass them) and, added on top, the
 * sway (pushed against the next plant, it swings back across, then settles).
 */
export function walkKeyframes(l: GardenLayer): Keyframe[] {
  return [{ transform: "translate3d(0px,0px,0) rotate(0deg) scale(1)" }, { transform: l.end }];
}

export function swayKeyframes(l: GardenLayer): Keyframe[] {
  // pushed against the next plant, it tilts back across, then the other way, and settles
  const s = l.side;
  const tilt = (settles(l.depth) ? 2.2 : 4.5) * (l.depth % 2 ? 1 : 0.75);
  const ease = "cubic-bezier(.37,0,.63,1)";
  return [
    { transform: "rotate(0deg)", easing: ease },
    { offset: 0.3, transform: `rotate(${r1(-s * tilt)}deg)`, easing: ease },
    { offset: 0.65, transform: `rotate(${r1(s * tilt * 0.45)}deg)`, easing: ease },
    { transform: "rotate(0deg)" },
  ];
}
