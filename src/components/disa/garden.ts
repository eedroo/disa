import { leafPath, r1, rng } from "@/lib/placeholder-art";

/**
 * Secret Garden foliage (DS EntranceAnimation): procedural leaves in three depth
 * layers per side, fixed seed so it is always the same garden. Each layer is a
 * group whose `--end` is its parted position (leaves left at the margins) and
 * `data-mid` the first glimpse; under html.intro it starts closed.
 */
const FOLIAGE = { f900: "#1c2620", f700: "#2f3f33", f500: "#4a5c48", f300: "#7d8a6c", bloom: "#b88a80", onFoliage: "#ece6db" };

const DEPTH: [number, [number, number], string[]][] = [
  [60, [140, 270], [FOLIAGE.f900, FOLIAGE.f900, FOLIAGE.f700]],
  [50, [110, 220], [FOLIAGE.f700, FOLIAGE.f700, FOLIAGE.f500]],
  [42, [90, 190], [FOLIAGE.f500, FOLIAGE.f500, FOLIAGE.f300, FOLIAGE.f300]],
];
const END = [930, 960, 1000];

function build(): string {
  const G = rng(7);
  const layers: string[][] = [[], [], []];
  for (const side of ["l", "r"] as const) {
    const sg = side === "l" ? -1 : 1;
    const ox = side === "l" ? 0 : 1600;
    DEPTH.forEach(([n, [a, b], cols], d) => {
      let leaves = "";
      for (let i = 0; i < n; i++) {
        const u = 1 - Math.pow(G(), 1.7);
        const x = -160 + u * 995;
        const X = side === "l" ? x : 1600 - x;
        const y = -120 + G() * 1240;
        const L = a + G() * (b - a);
        const c = cols[(G() * cols.length) | 0];
        leaves += `<g transform="translate(${r1(X)} ${r1(y)}) rotate(${r1(G() * 360)})"><path d="${leafPath(L, L * (0.28 + G() * 0.12))}" fill="${c}"/><path d="M0 -4L0 ${r1(-L * 0.9)}" stroke="#0b1a12" stroke-opacity=".35" stroke-width="2"/></g>`;
      }
      if (d === 2) {
        for (let i = 0; i < 10; i++) {
          const x = 320 + G() * 520;
          leaves += `<circle cx="${r1(side === "l" ? x : 1600 - x)}" cy="${r1(G() * 1000)}" r="${r1(4 + G() * 6)}" fill="${G() < 0.6 ? FOLIAGE.onFoliage : FOLIAGE.bloom}" opacity=".9"/>`;
        }
      }
      const end = `translate(${sg * END[d]}px, ${-10 - d * 8}px) rotate(${sg * (2 + d)}deg)`;
      const mid = `translate(${sg * (150 + d * 30)}px, 0px) rotate(${sg}deg)`;
      layers[d].push(`<g class="part" data-mid="${mid}" style="--end:${end};transform-origin:${ox}px 500px">${leaves}</g>`);
    });
  }
  return `<g class="part bk"><rect x="-1000" y="-200" width="3600" height="1400" fill="${FOLIAGE.f900}"/></g>${layers.flat().join("")}`;
}

export const gardenMarkup = build();
