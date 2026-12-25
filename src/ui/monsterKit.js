/**
 * Workshop for the things that do not pretend. Art only, no game rules.
 * Same paper rules as the cast: opaque sheets, hard shadows, no filter, blur, gradient or gore.
 * Every shape is seeded, so a monster looks the same each time it is drawn.
 */
import { el, add, fill, line, oval, shade } from './svgRig.js';
import { clip } from './heroNamwan.js';

export { el, add, fill, line, oval, shade };
export const NIGHT = '#0B1222';
export const PIT = '#0A0810';
export const GUM = '#5A2F48';
export const at = (t, ...kids) => add(el('g', { transform: t }), ...kids);
export const inside = (svg, d, ...kids) => add(el('g', { 'clip-path': clip(svg, d) }), ...kids);
export const flesh = (h) => ({ base: h, light: shade(h, 1.16), shade: shade(h, 0.78), deep: shade(h, 0.46), nail: shade(h, 0.62) });
export function rng(seed) { let a = seed; return () => { a = (a * 16807) % 2147483647; return a / 2147483647; }; }
const f1 = (n) => n.toFixed(1);

/** Smooth path through points. */
export function smooth(p, closed = false) {
  const n = p.length;
  const q = (i) => (closed ? p[(i + n) % n] : p[Math.max(0, Math.min(n - 1, i))]);
  let d = `M${f1(p[0][0])} ${f1(p[0][1])}`;
  for (let i = 0; i < (closed ? n : n - 1); i++) {
    const [a, b, c, e] = [q(i - 1), q(i), q(i + 1), q(i + 2)];
    d += `C${f1(b[0] + (c[0] - a[0]) / 6)} ${f1(b[1] + (c[1] - a[1]) / 6)} ${f1(c[0] - (e[0] - b[0]) / 6)} ${f1(c[1] - (e[1] - b[1]) / 6)} ${f1(c[0])} ${f1(c[1])}`;
  }
  return closed ? `${d}Z` : d;
}
const normalAt = (p, i) => {
  const [a, b] = [p[Math.max(0, i - 1)], p[Math.min(p.length - 1, i + 1)]];
  const n = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
  return [-(b[1] - a[1]) / n, (b[0] - a[0]) / n];
};
/** Tapered limb. ws = half width at each point; k0..k1 picks a slice across it (-1..1). */
export function limb(p, ws, k0 = -1, k1 = 1) {
  const side = (k) => p.map((v, i) => { const m = normalAt(p, i); return [v[0] + m[0] * ws[i] * k, v[1] + m[1] * ws[i] * k]; });
  const m = normalAt(p, p.length - 1);
  const w = ws[ws.length - 1];
  const mid = (k0 + k1) / 2;
  const e = p[p.length - 1];
  const tip = [e[0] + m[1] * w * 0.9 + m[0] * w * mid, e[1] - m[0] * w * 0.9 + m[1] * w * mid];
  return smooth([...side(k0), tip, ...side(k1).reverse()], true);
}
/** One finger with as many joints as it likes. */
export function digit(g, p, w, S, { taper = 0.62, nail = true, lit = 1 } = {}) {
  const n = p.length - 1;
  const ws = p.map((_, i) => w * (1 - (1 - taper) * (i / n)) * (i && i < n ? 1.1 : 0.94));
  add(g, fill(limb(p, ws), NIGHT, { opacity: 0.34, transform: 'translate(8 13)' }), fill(limb(p, ws), S.base), fill(limb(p, ws, 0.28 * lit, 1 * lit), S.shade), fill(limb(p.slice(0, -1), ws.slice(0, -1).map((v) => v * 0.9), -0.72 * lit, -0.42 * lit), S.light));
  for (let i = 1; i < n; i++) {
    const m = normalAt(p, i);
    const [t0, t1] = [m[1], -m[0]];
    for (const o of [-0.26, 0, 0.26]) {
      const [x, y, k] = [p[i][0] + t0 * w * o, p[i][1] + t1 * w * o, ws[i] * (o ? 0.5 : 0.68)];
      add(g, line(`M${f1(x - m[0] * k)} ${f1(y - m[1] * k)}Q${f1(x + t0 * w * 0.12)} ${f1(y + t1 * w * 0.12)} ${f1(x + m[0] * k)} ${f1(y + m[1] * k)}`, S.deep, Math.max(2.4, w * 0.07), { opacity: o ? 0.5 : 0.85 }));
    }
  }
  if (nail) {
    const m = normalAt(p, n);
    const a = Math.atan2(-m[0], m[1]) * 180 / Math.PI + 90;
    const v = ws[n];
    add(g, at(`translate(${f1(p[n][0])} ${f1(p[n][1])}) rotate(${f1(a)}) scale(${f1(v / 10)})`, fill('M-6.500 5Q-7.500 -9 -5 -15L0 -19L5 -14Q7.500 -8 6.500 5Q0 9 -6.500 5Z', S.deep), fill('M-5 4Q-6 -8 -3.500 -13L0 -16L3.500 -12Q6 -7 5 4Q0 7 -5 4Z', '#C9BE9C'), fill('M1.500 5.500Q3 -6 1 -15L3.500 -12Q6 -7 5 4Z', '#8F8468')));
  }
  return g;
}
/** Open hand, fingers up. fingers: [baseX, baseY, angle, length]. */
export function hand(S, { x = 0, y = 0, rot = 0, s = 1, flip = 1, w = 25, seed = 5, fingers = [[-74, -40, -24, 300], [-30, -74, -8, 372], [22, -76, 6, 390], [70, -48, 20, 330]], thumb = true, pads = false, joints = 4 } = {}) {
  const r = rng(seed);
  const g = at(`translate(${x} ${y}) rotate(${rot}) scale(${s * flip} ${s})`);
  const PALM = 'M-70 190C-66 120 -112 60 -104 -30C-96 -84 -40 -104 6 -102C60 -102 100 -76 100 -22C102 60 62 120 64 190Z';
  add(g, fill(PALM, NIGHT, { opacity: 0.34, transform: 'translate(9 15)' }));
  if (thumb) digit(g, [[70, 70], [126, 6], [168, -74], [178, -150]], w * 1.15, S, { lit: -1 });
  for (const [bx, by, a, len] of fingers) {
    const p = [[bx, by + 26]];
    let t = (a * Math.PI) / 180;
    for (let i = 1; i <= joints; i++) { const q = p[i - 1]; t += (r() - 0.5) * 0.34; p.push([q[0] + Math.sin(t) * (len / joints), q[1] - Math.cos(t) * (len / joints)]); }
    digit(g, p, w, S);
    if (pads) { const e = p[joints]; add(g, oval(e[0], e[1], w * 0.8, w * 0.95, S.light, { opacity: 0.85 })); }
  }
  add(g, fill(PALM, S.base), fill('M40 -98C76 -92 100 -70 100 -22C102 60 62 120 64 190H20C30 110 66 40 62 -20C62 -58 54 -84 40 -98Z', S.shade), fill('M-92 -26C-88 -66 -52 -84 -18 -88C-54 -62 -70 -30 -72 14C-88 10 -92 -8 -92 -26Z', S.light), line('M-82 -8C-40 -40 20 -44 76 -20M-86 30C-30 0 30 10 58 46M-30 -60C-4 0 -14 70 -40 120M34 60C20 90 20 120 28 150', S.deep, 5, { opacity: 0.75 }));
  return g;
}

/** A human tooth. Root at 0,0; it grows towards +y. */
export function tooth(w, h, tone = '#E6DCBB') {
  const g = el('g');
  const d = `M${f1(-w * 0.44)} 0C${f1(-w * 0.58)} ${f1(h * 0.4)} ${f1(-w * 0.52)} ${f1(h * 0.88)} ${f1(-w * 0.3)} ${f1(h)}Q0 ${f1(h * 1.07)} ${f1(w * 0.32)} ${f1(h * 0.97)}C${f1(w * 0.52)} ${f1(h * 0.86)} ${f1(w * 0.58)} ${f1(h * 0.4)} ${f1(w * 0.44)} 0Q0 ${f1(-h * 0.24)} ${f1(-w * 0.44)} 0Z`;
  return add(g, fill(d, shade(tone, 0.34)), at('scale(.9 .95)', fill(d, tone), fill(`M${f1(w * 0.16)} ${f1(-h * 0.1)}C${f1(w * 0.3)} ${f1(h * 0.4)} ${f1(w * 0.26)} ${f1(h * 0.8)} ${f1(w * 0.1)} ${f1(h * 1.02)}L${f1(w * 0.32)} ${f1(h * 0.97)}C${f1(w * 0.52)} ${f1(h * 0.86)} ${f1(w * 0.58)} ${f1(h * 0.4)} ${f1(w * 0.44)} 0Z`, shade(tone, 0.76)), fill(`M${f1(-w * 0.42)} 0Q0 ${f1(-h * 0.24)} ${f1(w * 0.42)} 0Q0 ${f1(h * 0.24)} ${f1(-w * 0.42)} 0Z`, '#A98D5F'), line(`M${f1(-w * 0.26)} ${f1(h * 0.34)}V${f1(h * 0.7)}`, '#FFFBEA', Math.max(2, w * 0.1))));
}
/** Teeth along f(t) = [x, y, angle]. size(t) = [w, h]. */
export function teeth(g, f, n, size, seed = 3, wobble = 1) {
  const r = rng(seed);
  for (let i = 0; i < n; i++) {
    const t = (i + 0.5) / n;
    const [x, y, a] = f(t);
    const [w, h] = size(t);
    const tone = ['#E8DEBD', '#DCCFA6', '#EFE7CD', '#CDBB8B'][Math.floor(r() * 4)];
    add(g, at(`translate(${f1(x)} ${f1(y)}) rotate(${f1(a + (r() - 0.5) * 13 * wobble)})`, tooth(w * (0.94 + r() * 0.16), h * (0.82 + r() * 0.34 * wobble), tone)));
  }
  return g;
}
/** Ring of teeth pointing at the middle, on its gum. */
export function maw(cx, cy, rx, ry, n, h, { gum = GUM, pit = PIT, seed = 7 } = {}) {
  const g = el('g');
  add(g, oval(cx + 10, cy + 18, rx + 16, ry + 16, NIGHT, { opacity: 0.5 }), oval(cx, cy, rx + 14, ry + 14, shade(gum, 1.3)), oval(cx, cy + 6, rx + 2, ry, gum), oval(cx, cy, rx - h * 0.3, ry - h * 0.3, pit));
  const per = (Math.PI * (rx + ry)) / n;
  return teeth(g, (t) => { const a = t * Math.PI * 2; const [x, y] = [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]; return [x, y, Math.atan2(cy - y, cx - x) * 180 / Math.PI - 90]; }, n, () => [per * 1.02, h], seed);
}

/** A wet eye. open 0..1, look [x, y] in -1..1. */
export function eye(svg, x, y, r, { S, iris = '#6C8A78', pupil = 0.2, size = 0.52, open = 1, look = [0, 0], rot = 0, veins = 6, seed = 9, lash = false, tone = '#EFE9D2' } = {}) {
  const g = el('g', { class: 'mon-eye' });
  const e = at(`translate(${f1(x)} ${f1(y)}) rotate(${rot}) scale(${(r / 50).toFixed(3)})`);
  const [u, l] = [open * 66, open * 58];
  const d = `M-50 2C-38 ${f1(-u)} 34 ${f1(-u)} 50 0C36 ${f1(l)} -34 ${f1(l)} -50 2Z`;
  add(e, oval(5, 9, 60, 57, NIGHT, { opacity: 0.3 }), oval(0, 0, 58, 54, S.shade), oval(-3, -4, 53, 49, S.base), line('M-46 -30Q0 -58 44 -32M-42 30Q0 54 44 28M-30 42Q0 56 30 40', S.deep, 3.5, { opacity: 0.6 }), fill(d, tone));
  if (open > 0.1) {
    const n = inside(svg, d);
    const q = rng(seed);
    for (let i = 0; i < veins; i++) { const a = q() * 6.28; const c = Math.cos(a); const s = Math.sin(a); add(n, line(`M${f1(c * 50)} ${f1(s * 46)}L${f1(c * 39 + s * 4)} ${f1(s * 36 - c * 4)}L${f1(c * 30)} ${f1(s * 29)}`, '#A9767C', 2.2)); }
    const k = 50 * size;
    const i = at(`translate(${f1(look[0] * 20)} ${f1(look[1] * 16)})`);
    add(i, oval(0, 0, k, k, PIT), oval(0, 0, k * 0.87, k * 0.87, iris), fill(`M${f1(-k * 0.78)} ${f1(k * 0.2)}Q0 ${f1(k * 1.4)} ${f1(k * 0.78)} ${f1(k * 0.2)}Q0 ${f1(k * 0.62)} ${f1(-k * 0.78)} ${f1(k * 0.2)}Z`, shade(iris, 1.4)), oval(0, 0, 50 * pupil, 50 * pupil, PIT));
    add(n, i, fill('M-60 -70H60V-14Q0 -44 -60 -14Z', NIGHT, { opacity: 0.2 }), fill('M-24 -26L-9 -29L-7 -15L-22 -12Z', '#FFFEF8'));
    add(e, n);
  }
  add(e, line(`M-50 2C-38 ${f1(-u)} 34 ${f1(-u)} 50 0`, PIT, 6), line(`M-50 2C-34 ${f1(l)} 36 ${f1(l)} 50 0`, S.deep, 4));
  if (lash) add(e, line(`M-40 ${f1(-u * 0.42)}l-9 -11M-22 ${f1(-u * 0.7)}l-5 -13M0 ${f1(-u * 0.78)}v-14M22 ${f1(-u * 0.7)}l6 -13M38 ${f1(-u * 0.45)}l10 -10`, PIT, 4));
  return add(g, e);
}
/** Lidless ball with a pinprick. */
export function stare(x, y, r, S, { pin = 0.12, look = [0, 0], ring = '#8C8468' } = {}) {
  const g = el('g', { class: 'mon-eye' });
  return add(g, oval(x + 4, y + 7, r * 1.42, r * 1.46, S.shade), oval(x, y, r * 1.22, r * 1.26, S.deep), oval(x + 2, y + 3, r * 1.08, r * 1.1, PIT), oval(x, y, r, r, '#F3EDD8'), fill(`M${f1(x + r * 0.3)} ${f1(y - r * 0.94)}A${r} ${r} 0 0 1 ${f1(x - r * 0.2)} ${f1(y + r * 0.97)}A${f1(r * 1.3)} ${f1(r * 1.3)} 0 0 0 ${f1(x + r * 0.3)} ${f1(y - r * 0.94)}Z`, '#CFC5A6'), add(el('g', { class: 'mon-pin' }), oval(x + look[0] * r * 0.4, y + look[1] * r * 0.4, r * pin * 2.1, r * pin * 2.1, ring), oval(x + look[0] * r * 0.4, y + look[1] * r * 0.4, r * pin, r * pin, PIT)), fill(`M${f1(x - r * 0.62)} ${f1(y - r * 0.6)}l${f1(r * 0.26)} ${f1(-r * 0.07)}l${f1(r * 0.05)} ${f1(r * 0.24)}l${f1(-r * 0.27)} ${f1(r * 0.05)}Z`, '#FFFFFF'));
}

/** Torn paper outline around an ellipse. */
export function torn(cx, cy, rx, ry, n, amp, seed) {
  const r = rng(seed);
  let d = '';
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    const k = 1 + (i % 2 ? 1 : -1) * amp * (0.35 + r() * 0.65);
    d += `${i ? 'L' : 'M'}${f1(cx + Math.cos(a) * rx * k)} ${f1(cy + Math.sin(a) * ry * k)}`;
  }
  return `${d}Z`;
}
/** Greedy circle packing for the thing made of eyes. fits(x, y, r) says whether a circle is inside. */
export function pack(seed, tries, box, sizes, fits) {
  const r = rng(seed);
  const out = [];
  for (const size of sizes) for (let i = 0; i < tries; i++) {
    const [x, y] = [box[0] + r() * box[2], box[1] + r() * box[3]];
    if (fits(x, y, size) && out.every((c) => Math.hypot(c[0] - x, c[1] - y) > (c[2] + size) * 1.06)) out.push([x, y, size]);
  }
  return out;
}
