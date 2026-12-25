/**
 * Workshop shared by the hand-drawn cast (heroFloor1-4, heroVisitors). It holds only what every person needs:
 * layer order, clue states, hands, ears and close-ups. Faces, hair, clothes and belongings live with each character.
 * Frame 960 x 1240. No filter, blur or gradient. Clue shapes are the same strength for everyone.
 */
import { el, add, fill, line, oval, shade, CREAM } from './svgRig.js';
import { card, clip } from './heroNamwan.js';

export { el, add, fill, line, oval, shade, card, clip, CREAM };
export const NIGHT = '#0B1222';
export const INKY = '#17141D';
export const PAINT = { red: '#C8463C', teal: '#4D8E9C', ochre: '#D9B24C' };
const SOIL = '#553726';
const WALL = '#40536A';

/** Skin sheets, by the roster's palette.skin. */
export const TONES = [
  { base: '#EFC7A6', light: '#FADCC2', shade: '#D29F7E', deep: '#9A5D4B', lid: '#C98F72', nail: '#F3BFA9' },
  { base: '#DFAE84', light: '#F0C8A2', shade: '#BD8862', deep: '#8A5040', lid: '#AE7657', nail: '#E9B597' },
  { base: '#BD8560', light: '#D6A47D', shade: '#996546', deep: '#673B2F', lid: '#885640', nail: '#D8A283' },
  { base: '#F5D7C3', light: '#FFEBDD', shade: '#DBAF9A', deep: '#A56B5E', lid: '#D09F8C', nail: '#F2BFB4' },
];
export const cloth = (h) => ({ base: h, shade: shade(h, 0.82), deep: shade(h, 0.6), light: shade(h, 1.16), edge: shade(h, 1.4) });
export const hairTone = (h) => ({ base: h, dark: shade(h, 0.72), deep: shade(h, 0.48), light: shade(h, 1.42), sheen: shade(h, 2.05) });

export const at = (t, ...kids) => add(el('g', { transform: t }), ...kids);
export const inside = (svg, d, ...kids) => add(el('g', { 'clip-path': clip(svg, d) }), ...kids);
export const stitch = (d, c, w = 2.8) => line(d, c, w, { 'stroke-dasharray': '8 7', 'stroke-linecap': 'butt' });
export const mirror = (...kids) => at('translate(960 0) scale(-1 1)', ...kids);

/** One lock of hair: a leaf from root to tip, so no cut edge ever shows. */
export function lock(x0, y0, x1, y1, w, bend = 0) {
  const [dx, dy] = [x1 - x0, y1 - y0];
  const n = Math.hypot(dx, dy) || 1;
  const [px, py] = [-dy / n, dx / n];
  const p = (t, k) => `${(x0 + dx * t + px * k).toFixed(1)} ${(y0 + dy * t + py * k).toFixed(1)}`;
  return `M${x0} ${y0}C${p(0.2, w * 0.75 + bend * 0.4)} ${p(0.62, w * 0.62 + bend)} ${x1} ${y1}C${p(0.6, -w * 0.5 + bend)} ${p(0.2, -w * 0.75 + bend * 0.4)} ${x0} ${y0}Z`;
}
/** Locks with a hard shadow and a glint. [x0, y0, x1, y1, width, bend, tone] */
export function locks(g, H, list) {
  for (const [x0, y0, x1, y1, w, b = 0, t = 'base'] of list) {
    const d = lock(x0, y0, x1, y1, w, b);
    add(g, fill(d, NIGHT, { opacity: 0.24, transform: 'translate(4 8)' }), fill(d, H[t]));
    if (w > 22) add(g, fill(lock(x0 + (x1 - x0) * 0.18 - w * 0.1, y0 + (y1 - y0) * 0.18, x0 + (x1 - x0) * 0.72 - w * 0.08, y0 + (y1 - y0) * 0.72, w * 0.22, b * 0.7), t === 'dark' ? H.base : H.light));
  }
  return g;
}

/** Neck with its shadow and neck clues. n = half width. */
export function neck(S, o, n = 62, base = 900) {
  const g = el('g');
  const [l, r] = [480 - n, 480 + n];
  add(g, fill(`M${l} 660H${r}V${base - 50}L${r + 26} ${base - 20}Q480 ${base + 40} ${l - 26} ${base - 20}L${l} ${base - 50}Z`, S.base));
  add(g, fill(`M${r - 30} 780L${r} 776V${base - 50}L${r + 26} ${base - 20}Q${r - 10} ${base} ${r - 40} ${base + 6}Q${r - 26} 830 ${r - 30} 780Z`, S.shade));
  add(g, fill(`M${l} 700H${r}V776C${r - 30} 806 ${l + 30} 804 ${l} 768Z`, S.deep, { opacity: 0.6 }));
  add(g, line(`M${l + 26} 822Q${l + 30} 850 ${l + 46} ${base - 26}`, S.shade, 6, { opacity: 0.8 }));
  if (o.neck === 'seam') add(g, line(`M${l + 1} 802Q480 838 ${r - 1} 798`, S.deep, 5), line(`M${l + 2} 808Q480 844 ${r - 1} 804`, S.light, 3));
  if (o.neck === 'plaster') add(g, card(`M${r - 62} 806L${r - 8} 790L${r} 818L${r - 54} 834Z`, '#EBD3AE', { x: 2, y: 4 }));
  return g;
}

/* ---------- Noses: g, skin, x, y, scale ---------- */
const nose = (d) => (g, S, x = 480, y = 560, k = 1, f = 1) => {
  const n = at(`translate(${x} ${y}) scale(${k * f} ${k})`);
  d(n, S);
  add(g, n);
};
export const NOSE = {
  button: nose((n, S) => add(n, fill('M-24 6Q-26 22 -10 21Q0 30 14 20Q30 20 27 3Q14 14 0 13Q-14 14 -24 6Z', S.deep, { opacity: 0.72 }), oval(-2, 0, 15, 11, S.light), oval(-6, -4, 5, 3.6, '#FFF3E4'))),
  snub: nose((n, S) => add(n, fill('M-7 -50L-11 0H10L5 -50Z', S.light, { opacity: 0.75 }), fill('M10 -34L17 -6Q30 2 24 16Q10 24 -2 18Q-16 24 -24 12Q-10 14 2 8Q14 6 10 -34Z', S.deep, { opacity: 0.72 }), oval(-3, 0, 7, 5, '#FFF3E4'))),
  long: nose((n, S) => add(n, fill('M-10 -104L-22 8L-8 26H8L4 -104Z', S.light), fill('M6 -96L14 -26L34 10Q30 28 14 25Q0 36 -14 26Q-28 24 -30 12Q-8 20 10 10Q16 4 6 -96Z', S.deep, { opacity: 0.76 }), oval(-8, 8, 8, 6, '#FFF0DC'))),
  broad: nose((n, S) => add(n, fill('M-12 -66L-20 4H16L10 -66Z', S.light, { opacity: 0.85 }), fill('M12 -50L20 -12Q44 -6 42 14Q32 28 14 21Q0 30 -14 21Q-32 28 -42 12Q-42 -4 -28 -8Q-30 6 -14 10Q6 14 18 4Q20 -10 12 -50Z', S.deep, { opacity: 0.72 }), oval(-6, 0, 11, 7, '#FFF0DC'))),
  hook: nose((n, S) => add(n, fill('M-8 -100C-26 -60 -24 -40 -16 -20L-12 26H8L6 -100Z', S.light), fill('M8 -96C24 -60 22 -40 18 -18L30 14Q18 24 8 20L-2 40L-12 20Q-24 22 -30 10Q-10 16 4 8Q10 -10 8 -96Z', S.deep, { opacity: 0.76 }), oval(-6, 8, 6, 8, '#FFF0DC'))),
};

/* ---------- Eyes ---------- */
function eyeShape(s, E) {
  const { w = 56, h = 38, b = 34, oy = 6, iy = 8, p = 0 } = E;
  const X = (v) => (s < 0 ? v : -v);
  const top = `M${X(-w)} ${oy}C${X(-w * 0.72 + p * w)} ${-h * 1.33} ${X(w * 0.6 + p * w)} ${-h * 1.33} ${X(w)} ${iy}`;
  return { top, all: `${top}C${X(w * 0.62)} ${b * 1.3} ${X(-w * 0.62)} ${b * 1.3} ${X(-w)} ${oy}Z` };
}

function drawEye(svg, g, s, C, o, x) {
  const { S } = C;
  const E = { ...C.eye, ...(s < 0 ? C.eye.L : C.eye.R), ...(x.mood === 'annoyed' ? { ...C.eye.angry, ...(s < 0 ? C.eye.angry?.L : C.eye.angry?.R) } : {}) };
  const { w = 56, h = 38, b = 34, r = 28, dx = 88, y = 492, gx = 0, gy = 0, lash = 1, ink = 7, lid = 0.08, low = 0, bag = 0.5, c = ['#6B4630', '#A06C3F', '#D09A56'] } = E;
  const tired = o.eyes === 'tired';
  const eye = el('g', { class: `rig-eye rig-eye-${s < 0 ? 'l' : 'r'}`, transform: `translate(${480 + s * dx} ${y})` });
  const shape = eyeShape(s, E);
  add(eye, oval(0, 3, w + 9, (h + b) / 2 + 13, S.shade, { opacity: 0.5 }), line(`M${-w * 0.75} ${b + 14}Q0 ${b + 28} ${w * 0.75} ${b + 13}`, S.deep, 3.5, { opacity: bag }));
  add(eye, fill(shape.all, tired ? '#F2C9BC' : '#FCF6E8'));
  const inner = inside(svg, shape.all);
  if (tired) add(inner, line(`M${-w} 7L${-w + 15} 6L${-w + 24} 12M${-w * 0.8} ${b * 0.7}L${-w * 0.58} ${b * 0.55}M${-w * 0.42} ${b}L${-w * 0.34} ${b * 0.72}M${w} 7L${w - 15} 6L${w - 24} 12M${w * 0.8} ${b * 0.7}L${w * 0.58} ${b * 0.55}M${w * 0.42} ${b}L${w * 0.34} ${b * 0.75}`, '#BC3F49', 3.2));
  const lim = (v) => Math.max(-1, Math.min(1, v || 0));
  const iris = el('g', { class: 'rig-iris', transform: `translate(${gx + lim(x.lookAt?.x) * w * 0.3} ${gy + lim(x.lookAt?.y) * 7})` });
  const k = at(`scale(${(r / 23).toFixed(3)})`);
  add(k, oval(0, 0, 23, 24, INKY), oval(0, 0.5, 19.5, 20.5, c[0]), fill('M-18 5C-14 25 14 25 18 5C12 13 -12 13 -18 5Z', c[1]), fill('M-11 14C-6 21 6 21 11 14C6 17 -6 17 -11 14Z', c[2]), line('M-16 -3l5 1M16 -3l-5 1M-12 -12l4 4M-15 5l5 -1M15 5l-5 -1', shade(c[0], 0.6), 2), oval(0, 0, E.pupil || 9, (E.pupil || 9) + 1, '#0D0B11'));
  // The booth window, reflected. Missing on a copy.
  if (o.eyeHighlight !== 'none') add(k, add(el('g', { class: 'rig-highlight', ...(E.hy ? { transform: `translate(0 ${E.hy})` } : {}) }), fill('M1 -14L16 -15.500L17.500 -1L2.500 0Z', '#FFFEF8'), line('M9 -15L10.500 -0.500M1.500 -7L17 -8', shade(c[0], 0.75), 1.7)), oval(-8, 10, 3.8, 3, '#FFF3DF'));
  add(iris, k);
  add(inner, iris);
  const X = (v) => (s < 0 ? v : -v);
  const ly = -h + (h + b) * lid;
  const slope = E.slope || 0; // + lets the outer corner droop
  const [yo, yi] = [ly + slope, ly - slope];
  const edge = `M${X(-w - 8)} ${yo + 6}Q0 ${(yo + yi) / 2 - 10} ${X(w + 8)} ${yi + 6}`;
  add(inner, fill(`${edge}V${yi + 16}Q0 ${(yo + yi) / 2} ${X(-w - 8)} ${yo + 16}Z`, NIGHT, { opacity: 0.26 }), fill(`${edge}V${-h - 40}H${X(-w - 8)}Z`, S.lid));
  if (low) add(inner, fill(`M-80 90H80V${b - low * 26}Q0 ${b - low * 44} -80 ${b - low * 26}Z`, S.lid), line(`M-80 ${b - low * 26}Q0 ${b - low * 44} 80 ${b - low * 26}`, S.deep, 3.5));
  if (lid > 0.16) add(inner, line(edge, INKY, ink));
  add(eye, inner, line(shape.top, lid > 0.3 ? S.deep : INKY, lid > 0.3 ? 4 : ink + 1));
  if (lash) add(eye, line(`M${X(-w + 2)} ${E.oy ?? 6}l${X(-13)} -3M${X(-w * 0.84)} ${-h * 0.36}l${X(-12)} -8${lash > 1 ? `M${X(-w * 0.64)} ${-h * 0.72}l${X(-10)} -13` : ''}`, INKY, lash > 1 ? 6 : 4.5));
  if (lid < 0.3) add(eye, line(`M${X(-w * 0.8)} ${-h * 0.98}Q${X(-w * 0.1)} ${-h * 1.52} ${X(w * 0.72)} ${-h * 1.06}`, S.deep, 3.5, { opacity: 0.7 }));
  const cover = el('g', { class: `rig-lid rig-lid-${s < 0 ? 'l' : 'r'}`, opacity: x.blink ? 1 : 0 });
  add(cover, oval(0, 0, w + 4, Math.max(h, b) + 5, S.lid), line(`M${-w + 4} 10Q0 ${b + 2} ${w - 4} 10`, INKY, ink + 1), line(`M${X(-w + 8)} 15l${X(-12)} 7`, INKY, 5));
  add(eye, cover);
  if (C.eye.over) C.eye.over(eye, s, X);
  add(g, eye);
}

function drawBrow(g, s, C, x) {
  const B = C.brow;
  const angry = x.mood === 'annoyed';
  const [bx, by, turn] = (angry && (s < 0 ? B.La : B.Ra)) || (s < 0 ? B.L : B.R);
  const d = B.d || 'M-60 4C-40 -16 10 -20 56 -6L58 8C16 0 -30 2 -60 4Z';
  add(g, add(el('g', { transform: `translate(${bx} ${by}) rotate(${turn}) scale(${-s} 1)` }), fill(d, B.c || C.H.dark), line(B.hi || 'M-40 -4Q-6 -14 40 -6', B.cl || C.H.light, 3.2)));
}

/* ---------- Mouth ---------- */
/** Teeth on show. M: { y, w, h, sag (corner lift), lip, lip2, x } */
function drawGrin(svg, g, S, o, M) {
  const { y = 634, w = 74, h = 48, sag = 18, lip = '#9A4A4C', lip2 = '#C27A72', x = 480 } = M;
  const uniform = o.teeth === 'uniform';
  const [l, r] = [x - w - (uniform ? 8 : 0), x + w + (uniform ? 8 : 0)];
  const lipD = `M${l} ${y - sag}Q${x} ${y + sag * 0.9} ${r} ${y - sag}C${r + 4} ${y + h * 0.5} ${x + w * 0.5} ${y + h} ${x} ${y + h}C${x - w * 0.5} ${y + h} ${l - 4} ${y + h * 0.5} ${l} ${y - sag}Z`;
  const inD = `M${l + 12} ${y - sag + 13}Q${x} ${y + sag * 0.9 + 9} ${r - 12} ${y - sag + 13}C${r - 10} ${y + h * 0.42} ${x + w * 0.46} ${y + h - 10} ${x} ${y + h - 10}C${x - w * 0.46} ${y + h - 10} ${l + 10} ${y + h * 0.42} ${l + 12} ${y - sag + 13}Z`;
  add(g, fill(lipD, lip), fill(`M${l + 10} ${y + 4}C${l + 16} ${y + h * 0.7} ${x - w * 0.4} ${y + h} ${x} ${y + h}C${x + w * 0.4} ${y + h} ${r - 16} ${y + h * 0.7} ${r - 10} ${y + 4}C${r - 24} ${y + h * 0.6} ${x + w * 0.4} ${y + h - 9} ${x} ${y + h - 9}C${x - w * 0.4} ${y + h - 9} ${l + 24} ${y + h * 0.6} ${l + 10} ${y + 4}Z`, lip2), fill(inD, '#35171F'));
  const t = inside(svg, inD);
  const tone = o.teeth === 'white' ? '#FFFFFF' : '#F1E6CB';
  const mid = h * (uniform ? 0.5 : 0.42);
  add(t, fill(`M${l} ${y - sag - 4}Q${x} ${y + sag * 0.9} ${r} ${y - sag - 4}V${y - sag + 12 + mid * 0.7}Q${x} ${y + sag * 0.9 + 8 + mid * 0.8} ${l} ${y - sag + 12 + mid * 0.7}Z`, tone));
  if (uniform) add(t, fill(`M${l} ${y - sag + 15 + mid * 0.7}Q${x} ${y + sag * 0.9 + 11 + mid * 0.8} ${r} ${y - sag + 15 + mid * 0.7}V${y + h}H${l}Z`, '#E4D7B6'));
  const n = uniform ? 15 : 7;
  add(t, line(Array.from({ length: n - 1 }, (_, i) => `M${l + 10 + ((r - l - 20) / n) * (i + 1)} ${y - sag}V${uniform ? y + h : y + sag * 0.9 + 6 + mid * 0.8}`).join(''), '#B3A17F', 2.2));
  add(g, t, line(`M${l - 9} ${y - sag - 8}Q${l - 13} ${y - sag + 6} ${l - 4} ${y - sag + 16}M${r + 9} ${y - sag - 8}Q${r + 13} ${y - sag + 6} ${r + 4} ${y - sag + 16}`, S.deep, 4.5));
}

function drawMouth(svg, g, C, o, x) {
  const m = el('g', { class: 'rig-mouth' });
  if (o.teeth || x.talking || x.mood === 'smile') drawGrin(svg, m, C.S, o, C.grin || {});
  else C.mouth(m, C.S, x.mood, svg);
  add(g, m);
}

/* ---------- Head ---------- */
function drawEar(g, flip, C, o) {
  const { S } = C;
  const [dx = 0, dy = 0, k = 1] = C.ear || [];
  const e = el('g', flip ? { transform: 'translate(960 0) scale(-1 1)' } : {});
  const p = at(`translate(${dx} ${dy}) translate(322 500) scale(${k}) translate(-322 -500)`);
  add(p, card('M322 442C296 416 256 424 256 474C256 526 284 578 324 570Z', S.base, { x: 0, y: 5, o: 0.24 }));
  const fold = el('g', flip && o.ear === 'mirrored' ? { transform: 'translate(574 0) scale(-1 1)' } : {});
  add(fold, fill('M310 462C286 444 270 466 276 496C280 528 292 548 310 546C298 524 296 494 310 462Z', S.shade), line('M306 450C280 436 264 462 270 504', S.deep, 4.5));
  add(p, fold);
  if (!flip && o.ear === 'piercing') add(p, oval(292, 562, 7, 7, '#E2B04A'), oval(290, 560, 2, 2, CREAM));
  add(g, add(e, p));
}

function drawHead(svg, g, C, o, x) {
  const { S } = C;
  drawEar(g, false, C, o);
  drawEar(g, true, C, o);
  add(g, card(C.face, S.base, { x: 4, y: 13, o: 0.32 }));
  const s = C.side || 0;
  add(g, inside(svg, C.face,
    at(`translate(${s} 0)`, fill('M612 190C640 340 640 480 614 580C592 652 546 700 480 790H800V190Z', S.shade, { opacity: 0.55 }), fill('M648 330C646 500 640 590 596 660C570 698 548 730 524 790H800V330Z', S.deep, { opacity: 0.3 })),
    at(`translate(${-s} 0)`, fill('M200 540C320 570 344 612 356 690L200 700Z', S.shade, { opacity: 0.45 }))));
  if (C.mark) C.mark(g, S, o, x, svg);
  C.nose(g, S);
  const eyes = el('g', { class: 'rig-eyes' });
  drawEye(svg, eyes, -1, C, o, x);
  drawEye(svg, eyes, 1, C, o, x);
  add(g, eyes);
  drawMouth(svg, g, C, o, x);
  if (!C.browsOnTop) { drawBrow(g, -1, C, x); drawBrow(g, 1, C, x); }
  C.hair(svg, g, x);
  if (C.browsOnTop) { drawBrow(g, -1, C, x); drawBrow(g, 1, C, x); }
  if (C.wear) C.wear(svg, g, x);
}

/** The same face, small enough for a card. */
export function mini(svg, C, x, y, k, win) {
  const m = el('g', { class: 'is-frozen', transform: `translate(${x} ${y}) scale(${k}) translate(-480 -470)` });
  if (C.back) add(m, fill(C.back, C.H.dark));
  add(m, neck(C.S, {}, C.neckW), fill('M400 846C300 870 220 900 190 1040H770C740 900 660 870 560 846Q480 920 400 846Z', C.K.base));
  drawHead(svg, m, C, {}, {});
  return win ? inside(svg, win, m) : m;
}

/* ---------- Hands and cards ---------- */
/** Closed hand; origin is where the thumb pinches. */
export function grip(C, o, { flip = false, sleeve = 'long', slim = 0, nail = C.nail } = {}) {
  const { S, K } = C;
  const g = el('g', { class: 'rig-hand' });
  if (sleeve === 'bare') add(g, fill('M-36 100L-46 290H70L64 96Z', S.base), fill('M30 110L36 290H70L64 96Z', S.shade));
  else {
    add(g, card('M-46 116L-64 290H82L72 110Z', flip ? K.base : K.shade, { x: 6, y: 6 }), fill('M32 118L40 290H82L72 110Z', K.deep, { opacity: 0.7 }));
    if (sleeve === 'rib') add(g, card('M-42 98L-50 142Q14 158 76 134L68 92Z', K.light, { x: 3, y: 6 }), line('M-28 106l-4 36M-8 110l-2 38M12 110l1 40M32 108l3 38M50 102l5 36', K.shade, 4));
    else add(g, stitch('M-46 136Q14 150 74 130', K.edge));
  }
  add(g, card('M-46 10C-54 48 -48 92 -30 110C4 120 50 116 66 98C80 72 80 22 62 -2C30 -16 -20 -14 -46 10Z', S.base, { x: 5, y: 8 }));
  [[-4, 80], [24, 84], [51, 80], [77, 70]].forEach(([y, len], i) => {
    const d = `M${66 - len} ${y}Q${70 - len / 2} ${y - 4} ${68 - i * 2} ${y + 1}`;
    add(g, line(d, S.deep, 28 - slim, { transform: 'translate(0 4)' }), line(d, i > 1 ? shade(S.base, 0.93) : S.base, 26 - slim), line(`M${74 - len} ${y - 8}Q${70 - len / 2} ${y - 11} 52 ${y - 8}`, S.light, 3.5, { opacity: 0.8 }));
    if (o.hand === 'extraJoint') add(g, line(`M${84 - len} ${y - 8}v15M${104 - len} ${y - 9}v16M${124 - len} ${y - 9}v16`, S.deep, 3.4));
  });
  if (o.hand === 'paint') add(g, fill('M-4 -12C16 -22 52 -14 60 2C54 18 34 12 22 20C6 22 -10 6 -4 -12Z', PAINT.red), oval(38, 52, 17, 8, PAINT.red), oval(4, 78, 9, 6, PAINT.ochre), oval(48, 80, 9, 5, PAINT.teal));
  if (o.hand === 'soil') add(g, oval(18, 76, 26, 9, SOIL, { opacity: 0.9 }), oval(40, 24, 15, 6, SOIL, { opacity: 0.88 }), oval(-6, 0, 8, 5, SOIL, { opacity: 0.88 }));
  if (C.hand) C.hand(g, flip);
  const thumb = 'M-54 60C-66 32 -62 -8 -50 -44C-40 -62 -12 -60 -9 -38C-8 -8 -10 22 -14 48C-20 72 -46 76 -54 60Z';
  add(g, fill(thumb, NIGHT, { opacity: 0.26, transform: 'translate(6 6)' }), fill(thumb, S.base), fill('M-18 -52C-8 -46 -9 -24 -9 -14C-10 10 -12 34 -14 48C-18 60 -26 66 -36 67C-22 40 -22 -14 -18 -52Z', S.shade));
  add(g, fill('M-46 -38C-42 -54 -22 -54 -20 -38L-22 -20Q-32 -13 -44 -20Z', nail || S.nail), line('M-42 -43Q-32 -51 -23 -42', '#FBEBD8', 4), line('M-50 6Q-36 12 -24 6', S.deep, 3));
  return g;
}

function drawHeld(svg, C, o, slip) {
  const g = el('g', { class: 'rig-held' });
  const [x, y, turn] = C.cardAt || [782, 1008, 5];
  const c = at(`translate(${x} ${y}) rotate(${turn})`);
  if (slip) add(c, card('M-84 -200H60V20L48 8L36 20L24 8L12 20L0 8L-12 20L-24 8L-36 20L-48 8L-60 20L-72 8L-84 20Z', '#FFF9EA', { x: 7, y: 10 }), line('M-62 -166H36M-62 -136H20M-62 -106H36M-62 -76H4M-62 -46H28', '#7C8078', 6));
  else {
    const win = 'M-104 -106H-36V-20H-104Z';
    add(c, card('M-118 -136Q-118 -146 -108 -146H96Q106 -146 106 -136V-10Q106 0 96 0H-108Q-118 0 -118 -10Z', '#C6D8CB', { x: 7, y: 11, edge: '#8FA79A' }), fill('M-118 -136Q-118 -146 -108 -146H96Q106 -146 106 -136V-116H-118Z', '#5F8584'), fill(win, '#8FA9B0'));
    add(c, mini(svg, C, -70, -64, 0.112, win));
    add(c, line('M-22 -94H84M-22 -74H60M-22 -54H76', '#54706B', 6), el('rect', { x: 52, y: -44, width: 34, height: 26, rx: 4, fill: '#D9B24C' }), line('M-104 -131H-30', CREAM, 5), line('M-114 -138H98', '#FFF8EB', 2.4, { opacity: 0.6 }));
  }
  return add(g, c, at(`translate(${x + 16} ${y + 24}) rotate(2)`, grip(C, o, C.sleeve)));
}
/** Left hand mirrored, thumb toward the middle. */
export const leftHand = (C, o, x, y, turn = 4) => at(`translate(${x} ${y}) rotate(${turn}) scale(-1 1)`, grip(C, o, { ...C.sleeve, flip: true }));

/* ---------- Close-ups: 320 x 240 ---------- */
function zoomEyes(svg, g, C, o) {
  const [y, k] = C.zoomEye || [(C.eye.y || 492) + 2, 0.78];
  const head = el('g', { class: 'is-frozen', transform: `translate(160 124) scale(${k}) translate(-480 ${-y})` });
  add(g, el('rect', { width: 320, height: 240, fill: WALL }));
  if (C.back) add(head, fill(C.back, C.H.dark));
  drawHead(svg, head, C, o, {});
  add(g, head);
}

const LIPS = {
  stiff: ['M42 100Q48 80 78 80Q120 76 146 74Q160 82 176 74Q206 76 246 80Q274 80 280 100L272 172Q264 200 232 202H92Q58 200 50 172Z', 'M56 106Q60 94 82 94H240Q262 94 266 106L258 168Q252 186 230 188H94Q70 186 64 168Z', 'M54 180Q92 194 160 194Q232 194 268 180Q258 202 232 202H92Q62 200 54 180Z'],
  smile: ['M30 88Q90 80 144 84Q160 92 176 84Q230 80 290 88Q286 156 234 194Q160 224 86 194Q34 156 30 88Z', 'M48 98Q160 100 272 98Q264 150 224 180Q160 204 96 180Q56 150 48 98Z', 'M52 144Q86 196 160 200Q234 196 268 144Q258 182 226 198Q160 222 94 198Q62 182 52 144Z'],
  round: ['M66 104Q100 76 144 80Q160 90 176 80Q220 76 254 104Q268 142 238 182Q204 210 160 210Q116 210 82 182Q52 142 66 104Z', 'M82 110Q160 88 238 110Q248 142 222 170Q160 196 98 170Q72 142 82 110Z', 'M78 164Q110 194 160 194Q210 194 242 164Q226 204 160 210Q94 204 78 164Z'],
  crooked: ['M36 112Q80 84 142 82Q158 92 174 80Q232 70 284 78Q286 146 236 188Q168 216 96 198Q48 172 36 112Z', 'M54 116Q160 92 268 90Q264 142 224 176Q160 200 100 184Q64 164 54 116Z', 'M62 160Q104 192 164 192Q230 186 264 136Q258 178 226 192Q162 214 96 198Q74 186 62 160Z'],
};

function zoomTeeth(svg, g, C, o) {
  const { S } = C;
  const Z = { kind: 'smile', lip: '#9A4A4C', lip2: '#C27A72', up: [[22, 36], [24, 40], [26, 44], [32, 50], [32, 50], [26, 44], [24, 40], [22, 36]], low: [18, 19, 19, 21, 21, 19, 19, 18, 18], ...C.zTeeth };
  add(g, el('rect', { width: 320, height: 240, fill: S.base }), fill('M262 0C268 90 262 170 206 240H320V0Z', S.shade, { opacity: 0.55 }), fill('M300 0C302 100 296 180 252 240H320V0Z', S.deep, { opacity: 0.3 }));
  C.nose(g, S, 160, 26, Z.nose || 1.15);
  add(g, fill('M147 54H171L174 68Q160 75 144 68Z', S.shade, { opacity: 0.55 }));
  if (Z.skin) Z.skin(g, S);
  const [lip, inD, low] = LIPS[Z.kind];
  add(g, card(lip, Z.lip, { x: 0, y: 7, o: 0.22 }), fill(low, Z.lip2), fill(inD, '#35171F'));
  const c = inside(svg, inD, fill('M40 84H280V101Q160 97 40 103Z', '#A85A5A'), fill('M50 204H270V180Q160 190 50 180Z', '#A85A5A'));
  if (o.teeth === 'uniform') {
    for (let i = 0; i < 21; i++) add(c, el('rect', { x: 40 + i * 11.45, y: 92, width: 10.7, height: 48, rx: 2, fill: '#F1E4C6' }), el('rect', { x: 40 + i * 11.45, y: 141, width: 10.7, height: 66, rx: 2, fill: '#DCCDAA' }));
  } else {
    const tone = o.teeth === 'white' ? ['#FFFFFF', '#EFF7F8', '#BFD9DD'] : Z.tone || ['#F4E9CD', '#EADBB5', '#C2AB80'];
    let q = 160 - Z.low.reduce((a, b) => a + b, 0) / 2;
    Z.low.forEach((w, i) => { add(c, card(`M${q + 5} ${152 + (i % 3) * 3}H${q + w - 6}Q${q + w - 1} ${152 + (i % 3) * 3} ${q + w - 1} ${158 + (i % 3) * 3}V206H${q}V${158 + (i % 3) * 3}Q${q} ${152 + (i % 3) * 3} ${q + 5} ${152 + (i % 3) * 3}Z`, tone[1], { x: 1, y: 1, o: 0.3 })); q += w; });
    q = 160 - Z.up.reduce((a, b) => a + b[0], 0) / 2;
    Z.up.forEach(([w, h, turn = 0], i) => {
      const t = el('g', { transform: `rotate(${turn} ${q + w / 2} 94)` });
      add(t, card(`M${q} 86H${q + w - 1.4}V${94 + h - 7}Q${q + w - 1.4} ${94 + h} ${q + w - 8} ${94 + h}H${q + 7}Q${q} ${94 + h} ${q} ${94 + h - 7}Z`, tone[i % 2 ? 1 : 0], { x: 1, y: 3, o: 0.32 }), line(`M${q + w - 4} 100V${94 + h - 9}`, tone[2], 2));
      if (o.teeth === 'white' && i > 1 && i < 6) add(t, line(`M${q + 6} 104v12`, '#A9D3DA', 3));
      add(c, t); q += w;
    });
    if (Z.over) Z.over(c, o);
  }
  add(g, c);
  if (Z.kind === 'round') add(g, line('M50 94Q38 136 60 176M270 94Q282 136 260 176', S.deep, 5));
  else add(g, line('M20 76Q8 92 20 112M300 72Q312 90 300 110M78 40Q40 58 22 84M242 38Q280 56 298 82', S.deep, 5, { opacity: 0.75 }));
  add(g, line('M84 88Q116 86 138 89M182 89Q212 85 236 88', Z.lip2, 3), line('M126 228Q160 220 196 228', S.shade, 7));
}

function zoomHands(svg, g, C, o) {
  const { S } = C;
  const Z = { wide: 1, len: [74, 84, 78, 60], fan: 1, cuff: 'sleeve', ...C.zHand };
  const extra = o.hand === 'extraJoint';
  add(g, el('rect', { width: 320, height: 240, fill: WALL }), fill('M0 190L320 164V240H0Z', '#334459'));
  const F = [[122, 140, -9 * Z.fan, Z.len[0], 13.5, 11.5], [149, 134, -3 * Z.fan, extra ? Math.min(126, Math.round(Z.len[1] * 1.5)) : Z.len[1], 14, 12], [176, 135, 3 * Z.fan, Z.len[2], 13.5, 11.5], [201, 144, 10 * Z.fan, Z.len[3], 12, 10]].map(([a, b, t, n, p, q]) => [a, b, t, n, p * Z.wide, q * Z.wide]);
  const e = Math.min(9, 9 * Z.wide);
  const shape = ([, , , n, a, b]) => `M${-a} 14C${-a} ${-n * 0.3} ${-b - 2} ${-n * 0.4} ${-b} ${-n * 0.6}V${e - n}Q${-b} ${-n} ${e - b} ${-n}H${b - e}Q${b} ${-n} ${b} ${e - n}V${-n * 0.6}C${b + 2} ${-n * 0.4} ${a} ${-n * 0.3} ${a} 14Z`;
  const palm = 'M107 138C108 126 122 122 134 122H192C208 123 216 132 215 150C214 178 206 194 200 212L202 236H118L118 212C108 192 104 164 107 138Z';
  const thumb = 'M114 200C92 186 74 164 64 138C60 120 80 112 90 126C98 142 108 152 124 160L138 200Z';
  for (const d of [palm, thumb]) add(g, fill(d, NIGHT, { opacity: 0.34, transform: 'translate(8 9)' }));
  F.forEach((f) => add(g, fill(shape(f), NIGHT, { opacity: 0.34, transform: `translate(${f[0] + 8} ${f[1] + 9}) rotate(${f[2]})` })));
  F.forEach((f, i) => {
    const [x, y, turn, n, a, b] = f;
    const s = at(`translate(${x} ${y}) rotate(${turn})`);
    add(s, fill(shape(f), S.deep, { transform: 'translate(1.600 1.500)' }), fill(shape(f), i === 3 ? shade(S.base, 0.94) : S.base));
    add(s, fill(`M${b * 0.4} ${-n}H${b - e}Q${b} ${-n} ${b} ${e - n}V${-n * 0.6}L${a} 14H${a * 0.5}Z`, S.shade, { opacity: 0.6 }), oval(-1, 12 - n, b * 0.55, 6.5, S.light));
    for (const k of extra && i === 1 ? [0.22, 0.48, 0.74] : [0.33, 0.66]) add(s, line(`M${-b + 1} ${-n * k}Q0 ${-n * k + 3} ${b - 1} ${-n * k}M${-b + 4} ${-n * k + 5}H${b - 4}`, S.deep, 2.2));
    if (o.hand === 'soil') add(s, line(`M${-b + 3} ${6 - n}Q0 ${-n - 1} ${b - 3} ${6 - n}`, '#4E3425', 5));
    if (o.hand === 'paint' && i < 3) add(s, fill(`M${-b} ${e - n}Q${-b} ${-n} ${e - b} ${-n}H${b - e}Q${b} ${-n} ${b} ${e - n}V${17 - n + i * 3}Q2 ${25 - n} ${-b} ${19 - n}Z`, i === 2 ? PAINT.teal : PAINT.red));
    if (Z.finger) Z.finger(s, i, n, b);
    add(g, s);
  });
  add(g, fill(thumb, S.deep, { transform: 'translate(1 2.500)' }), fill(thumb, S.base), fill(palm, S.base), fill('M196 122C209 124 216 132 215 150C214 178 206 194 200 212L202 236H172C178 200 198 170 196 122Z', S.shade, { opacity: 0.6 }));
  add(g, fill('M112 158C134 160 148 176 147 198C144 212 126 214 119 206C110 192 107 172 112 158Z', S.light, { opacity: 0.7 }), oval(75, 134, 5, 8, S.light, { transform: 'rotate(-28 75 134)' }));
  add(g, line(Z.lines || 'M112 158C140 162 154 184 146 212M116 154L196 172M130 142Q160 154 212 144', S.deep, 3), line('M88 150l10 -8', S.deep, 2.4));
  if (Z.palm) Z.palm(g, S);
  if (o.hand === 'paint') add(g, fill('M130 168L192 154L198 163L174 169L196 172L193 181L160 182L180 188L176 195L136 193L146 185L126 182Z', PAINT.red), line('M142 172L178 163', '#E2786A', 3), line('M132 203L160 207', PAINT.ochre, 5), oval(190, 200, 6, 4, PAINT.teal), oval(120, 188, 5, 7, PAINT.teal));
  if (o.hand === 'soil') {
    add(g, fill('M130 182Q150 164 186 176Q195 192 176 204Q140 210 130 182Z', SOIL, { opacity: 0.9 }));
    for (const [cx, cy] of [[120, 172], [202, 164], [152, 150], [186, 208], [82, 146]]) add(g, oval(cx, cy, 4, 3, SOIL));
  }
  const { K } = C;
  if (Z.cuff === 'sleeve') add(g, card('M100 218Q160 232 220 216L230 250H90Z', K.base, { x: 3, y: -4 }), fill('M184 222L220 216L230 250H188Z', K.shade), stitch('M104 228Q160 241 220 226', K.edge, 2));
  if (Z.cuff === 'rib') add(g, card('M100 212Q160 226 218 210L224 250H94Z', K.light, { x: 3, y: -4 }), line('M114 220V250M130 222V250M146 224V250M162 224V250M178 222V250M194 220V250M208 216V250', K.shade, 4));
}

function zoomEarsNeck(svg, g, C, o) {
  const { S, H, K } = C;
  const Z = { jaw: 'soft', ear: 1, ...C.zEar };
  add(g, el('rect', { width: 320, height: 240, fill: WALL }));
  if (Z.behind) Z.behind(g, H); else add(g, fill('M0 0H140V100C122 134 96 142 70 132L0 118Z', H.deep));
  const t = Z.thin || 0;
  add(g, card(`M${66 + t} 244L${78 + t} 130L108 80H${240 - t}L${236 - t} 244Z`, S.base, { x: 6, y: 5 }), fill(`M92 104Q160 164 ${239 - t} 130L${237 - t} 162Q166 186 ${84 + t} 134Z`, S.deep, { opacity: 0.58 }), fill(`M${239 - t} 138L${236 - t} 244H${198 - t}C${214 - t} 206 ${220 - t} 178 ${218 - t} 150Z`, S.shade), line('M130 162Q142 186 172 214', S.shade, 7));
  const jaw = Z.jaw === 'soft' ? 'M96 0H330V70C304 108 268 132 232 134C190 132 150 118 128 92L112 40Z' : Z.jaw === 'long' ? 'M96 0H330V112L280 146Q252 152 226 146L166 124Q134 112 126 92L112 40Z' : 'M96 0H330V92L262 134Q246 140 226 138L160 124Q134 116 126 94L112 40Z';
  add(g, card(jaw, S.base, { x: 2, y: 8 }), inside(svg, jaw, fill('M330 56L258 108C210 116 160 104 128 86L140 156H330Z', S.shade, { opacity: 0.55 }), line('M272 0Q290 26 290 60', S.deep, 4, { opacity: 0.5 })));
  if (Z.cheek) Z.cheek(g, S);
  Z.hair(g, H, svg);
  const e = at(`translate(140 60) scale(${Z.ear}) translate(-140 -60)`);
  const ear = el('g', o.ear === 'mirrored' ? { transform: 'translate(272 0) scale(-1 1)' } : {});
  add(ear, card('M160 28Q140 0 117 14Q98 34 111 66Q118 96 138 104Q156 106 156 84L162 66Z', S.base, { x: 3, y: 6, edge: S.shade }));
  add(ear, fill('M155 40Q138 18 122 32Q113 50 124 70Q136 86 149 77Z', S.shade), line('M155 31Q136 10 119 27Q108 46 121 73', S.deep, 4.5), line('M149 43Q134 36 131 52Q133 64 141 68', S.deep, 3), oval(146, 60, 5, 7, '#4F2C27'), fill('M162 47Q147 51 150 61Q152 69 161 69Z', S.base), line('M113 36Q108 53 118 76', S.light, 3));
  add(g, add(e, ear));
  if (o.ear === 'piercing') add(e, oval(142, 92, 10, 8, '#A8434B', { opacity: 0.65 }), oval(142, 91, 5.5, 5.5, '#E2B04A'), oval(140.5, 89.2, 1.7, 1.7, '#FFF8EB'));
  if (Z.over) Z.over(g, H);
  if (o.neck === 'seam') {
    const n = `M${76 + t} 170Q160 208 ${232 - t} 174`;
    add(g, fill(`M${80 + t} 166Q160 202 ${238 - t} 168L${237 - t} 180Q160 214 ${78 + t} 178Z`, NIGHT, { opacity: 0.35 }), fill(`${n}L${236 - t} 187Q160 220 ${74 + t} 185Z`, S.light), line(n, S.deep, 2.4), at(`translate(${-t} 0)`, card('M206 186L234 172L230 194Z', CREAM, { x: 2, y: 4 })));
  }
  if (o.neck === 'plaster') {
    const p = at('translate(-8 -4) rotate(-12 170 184)', card('M140 173Q133 173 133 184Q133 195 140 195H202Q209 195 209 184Q209 173 202 173Z', '#EBD3AE', { x: 2, y: 4, edge: '#B98F63' }), fill('M158 174H184V194H158Z', '#F8E6C8'));
    for (const q of [142, 149, 193, 200]) add(p, oval(q, 180, 1.5, 1.5, '#A87C50'), oval(q, 188, 1.5, 1.5, '#A87C50'));
    add(g, p);
  }
  if (Z.collar) Z.collar(g, K, S);
  else add(g, card('M0 214Q60 206 74 212Q150 246 236 214Q280 206 320 216V260H0Z', K.base, { x: 0, y: -3 }), line('M70 212Q150 246 240 214', K.deep, 7), stitch('M60 222Q150 258 250 224', K.edge, 2));
}

const ZOOM = { eyes: zoomEyes, teeth: zoomTeeth, hands: zoomHands, ears_neck: zoomEarsNeck };

/** C: see any character file. Returns the pair that svgRig.js registers. */
export function person(C) {
  const render = (o, x) => {
    const photo = x.crop === 'photo';
    const svg = el('svg', { viewBox: photo ? '144 -10 680 856' : '0 -40 960 1240', class: `rig rig-hero${x.frozen ? ' is-frozen' : ''}${o.blink === 'async' ? ' blink-async' : ''}${photo ? ' is-photo' : ''}`, 'data-mood': x.mood || 'neutral', role: 'img', 'aria-label': 'ผู้มาติดต่อหน้าป้อม' });
    if (photo) add(svg, el('rect', { x: 144, y: -10, width: 680, height: 856, fill: '#A9BDB5' }), fill('M144 600L824 512V846H144Z', '#93AAA3'));
    const pose = x.mood === 'annoyed' && !photo ? C.lean : photo ? 'translate(0 34)' : C.pose || 'translate(0 34)';
    const root = el('g', { class: 'rig-root' });
    const ghost = el('g', { class: 'rig-ghost', fill: NIGHT, opacity: photo ? 0.16 : 0.34, transform: 'translate(34 22)' });
    add(ghost, el('path', { d: C.torso }), at(pose, C.back ? el('path', { d: C.back }) : null, el('path', { d: C.face })));
    add(root, ghost);
    if (C.behind && !photo) add(root, C.behind(svg, o));
    if (C.back) { const b = at(pose, card(C.back, C.H.dark, { x: 7, y: 10 })); if (C.backHair) C.backHair(svg, b); add(root, b); }
    const body = el('g', { class: 'rig-body' });
    C.body(svg, body, o);
    const tilt = at(pose);
    drawHead(svg, tilt, C, o, x);
    add(root, body, add(el('g', { class: 'rig-head' }), tilt));
    if (!photo && x.hold !== 'none') add(root, add(el('g', { class: 'rig-prop' }), C.left(svg, o)), drawHeld(svg, C, o, x.hold === 'slip'));
    return add(svg, root);
  };
  return { render, zoom: (zone, svg, g, o) => (ZOOM[zone] || zoomEyes)(svg, g, C, o) };
}

/* ---------- Shared craft for hair, mouths and cloth ---------- */
/** Hair sheet: outline card, then strands [d, width, tone] kept inside it. */
export function mane(svg, g, H, d, strands = [], tone = 'base', sh = { x: 3, y: 10, o: 0.28 }) {
  add(g, card(d, H[tone], sh));
  const c = inside(svg, d);
  for (const [p, w, t = 'light'] of strands) add(c, t[0] === '!' ? fill(p, H[t.slice(1)]) : line(p, H[t], w));
  return add(g, c);
}
/** Closed mouth: upper lip, lower lip, the line between them, and creases. */
export function lips(m, S, { up, low, cut, marks, a = '#9A4A4C', b = '#C27A72', w = 6 }) {
  if (up) add(m, fill(up, a));
  if (low) add(m, fill(low, b));
  add(m, line(cut, '#431D24', w));
  if (marks) add(m, line(marks, S.deep, 4.5));
}
/** Glasses: thin frame, clear lenses with two cut glints outside the pupils. */
export function glasses(g, { c = '#22252F', hi = '#6E7686', w = 74, h = 58, r = 26, y = 494, dx = 88, t = 8, round = false }) {
  for (const s of [-1, 1]) {
    const cx = 480 + s * dx;
    const f = (k, col, tw, ty = 0) => (round ? el('ellipse', { cx, cy: y + ty, rx: w - k, ry: h - k, fill: 'none', stroke: col, 'stroke-width': tw }) : el('rect', { x: cx - w + k, y: y - h + k + ty, width: (w - k) * 2, height: (h - k) * 2, rx: r, fill: 'none', stroke: col, 'stroke-width': tw }));
    add(g, f(0, NIGHT, t, 7)); g.lastChild.setAttribute('opacity', 0.22);
    add(g, f(0, c, t), f(-1.5, hi, 2), line(`M${cx - w * 0.72} ${y + h * 0.5}L${cx - w * 0.5} ${y + h * 0.74}M${cx + w * 0.62} ${y - h * 0.62}l${w * 0.12} ${h * 0.2}`, '#FFFDF4', 4, { opacity: 0.8 }));
    add(g, line(`M${480 + s * (dx + w)} ${y - h * 0.3}L${480 + s * 168} ${y - h * 0.42}`, c, t));
  }
  const b = dx - w;
  add(g, line(`M${480 - b} ${y - 8}Q480 ${y - 26} ${480 + b} ${y - 8}`, c, t), line(`M${480 - b} ${y - 11}Q480 ${y - 29} ${480 + b} ${y - 11}`, hi, 2));
}
/** Hair for the ear close-up, tucked behind the ear so ear and neck stay bare. */
export function sideHair(kind, extra) {
  const end = { short: 'M0 0H146V96C124 134 96 142 74 134L0 122Z', bob: 'M0 0H146V96C120 140 108 176 82 196C56 208 24 206 0 192Z', long: 'M0 0H146V96C112 146 102 190 92 250H0Z', up: 'M0 0H146V84C128 118 112 122 96 118L0 74Z' }[kind];
  const flow = { short: 'M20 0Q34 70 22 124M46 0Q62 70 52 130M74 0Q88 66 80 132M100 0Q108 50 104 126', bob: 'M20 0Q30 100 18 198M46 0Q60 100 44 204M74 0Q86 90 70 200M100 0Q110 70 96 170', long: 'M18 0Q34 120 14 246M44 0Q62 120 40 246M72 0Q88 110 64 246M98 0Q110 80 86 230', up: 'M0 58Q60 62 128 100M0 38Q64 40 124 80M0 18Q60 20 116 54M22 0Q70 8 112 34' }[kind];
  return {
    behind: (g, H) => add(g, card(end, H.base, { x: 5, y: 7, o: 0.3 }), line(flow, H.dark, 6), line(flow, H.light, 3, { transform: 'translate(-7 2)' })),
    hair: (g, H, svg) => { const d = kind === 'up' ? 'M96 0H242Q236 22 214 26Q186 6 164 24Q140 -4 116 14Q104 26 102 48Q84 26 96 0Z' : 'M88 0H244L226 34Q196 10 166 24Q140 -4 116 14Q100 32 106 62L98 92Q76 44 88 0Z'; add(g, card(d, H.base, { x: 2, y: 6, o: 0.28 })); add(g, inside(svg, d, line('M112 0Q96 28 100 70M150 0Q128 2 108 20M196 -4Q176 0 160 16M226 -2Q212 8 200 18', H.light, 3.5), line('M130 -4Q104 10 96 48M212 -4Q192 6 180 14', H.dark, 5))); if (extra) extra(g, H, svg); },
  };
}
export const COLLAR = {
  hood: (g, K) => add(g, card('M0 206Q50 190 78 206Q150 244 232 206Q270 190 320 206V260H0Z', K.shade, { x: 0, y: -4 }), fill('M0 222Q50 206 72 218Q152 262 240 218Q276 206 320 222V260H0Z', K.base), stitch('M0 230Q50 216 70 228Q152 270 242 228Q276 216 320 230', K.edge, 2), line('M120 238v12M190 238v12', CREAM, 5)),
  shirt: (g, K) => add(g, card('M0 226Q60 206 76 204L150 246L232 204Q270 212 320 226V260H0Z', K.base, { x: 0, y: -3 }), card('M70 200L52 230L112 254L146 246Z', K.light, { x: 2, y: 4 }), card('M236 200L262 230L192 254L154 246Z', K.light, { x: 2, y: 4 }), stitch('M64 226L110 244M250 226L196 244', K.shade, 2)),
  vee: (g, K, S) => add(g, card('M0 220Q60 206 76 206L152 270L236 206Q270 210 320 220V260H0Z', K.base, { x: 0, y: -3 }), line('M74 206L152 270L238 206', K.light, 9), line('M66 210L146 276M246 210L160 276', K.shade, 3)),
};
/** Character sheets are built on first use, after every module has loaded. */
export function once(make) {
  let v;
  return new Proxy({}, { get: (_, k) => (v ??= make())[k], has: (_, k) => k in (v ??= make()) });
}
/** Tufts with a wide, buried root and a curved tip. Draw them behind the hair. [x0, y0, x1, y1, width, bend, tone] */
export function tufts(g, H, list) {
  for (const [x0, y0, x1, y1, w, b = 0, t = 'base'] of list) {
    const [dx, dy] = [x1 - x0, y1 - y0]; const n = Math.hypot(dx, dy) || 1; const [px, py] = [-dy / n, dx / n];
    const p = (q, k) => `${(x0 + dx * q + px * k).toFixed(1)} ${(y0 + dy * q + py * k).toFixed(1)}`;
    const d = `M${p(0, w)}Q${p(0.55, w * 0.62 + b)} ${x1} ${y1}Q${p(0.5, -w * 0.3 + b)} ${p(0, -w)}Z`;
    add(g, fill(d, NIGHT, { opacity: 0.24, transform: 'translate(5 9)' }), fill(d, H[t]), line(`M${p(0.1, w * 0.3)}Q${p(0.5, w * 0.36 + b * 0.8)} ${p(0.8, w * 0.12 + b * 0.35)}`, t === 'dark' ? H.base : H.light, 5));
  }
  return g;
}
