/**
 * Five things that never tried to look human (art only).
 *   renderMonster(id, { mood })  at the window, same 960 x 1240 frame as the cast. mood 'annoyed' = about to go
 *   renderJumpscare(id)          full screen, 780 x 1688, moved by .scare-* rules in css/horror-fx.css
 */
import { el, add, fill, line, oval, shade, NIGHT, PIT, GUM, at, inside, flesh, rng, smooth, limb, digit, hand, teeth, maw, eye, stare, torn, pack } from './monsterKit.js';

const BONE = flesh('#CFC7AE');
const DROWN = flesh('#A9BBB0');
const BRUISE = flesh('#A993AC');
const TAN = flesh('#DDAA82');
const SKINS = ['#DDAA82', '#EBC4A6', '#A8714F', '#C99A78', '#8E9F97', '#B99BAE'].map(flesh);
const IRIS = ['#5B7F8C', '#7B9465', '#A8752F', '#6A4A34', '#8B8FA3', '#C29A3C'];

/* ================= grin: the smile that did not stop at the face ================= */
function grinHead(svg, g, wild) {
  const S = BONE;
  const HEAD = 'M480 70C646 70 716 226 706 420C700 640 610 820 480 826C350 820 260 640 254 420C244 226 314 70 480 70Z';
  add(g, fill(HEAD, NIGHT, { opacity: 0.4, transform: 'translate(18 26)' }), fill(HEAD, S.base));
  add(g, inside(svg, HEAD, fill('M600 60C690 200 690 520 560 840H760V60Z', S.shade), fill('M300 300C300 180 360 110 440 92C370 150 340 220 336 320Z', S.light), line('M392 120C400 160 380 180 396 214M560 96C548 134 572 150 560 190M470 84L476 128L462 150', S.deep, 4), line('M340 230Q480 176 622 232M352 204Q480 152 606 204M372 178Q480 134 588 180', S.shade, 7)));
  const gap = wild ? 300 : 158;
  const top = (u) => 548 - 262 * u * u;
  const bot = (u) => 548 + gap - (262 + gap) * u * u;
  const pts = (f, k = 1, dy = 0) => Array.from({ length: 13 }, (_, i) => { const u = (-1 + i / 6) * (k > 1 ? 1 : 0.96); return [480 + u * 312 * k, f(u) + dy]; });
  const lip = smooth([...pts(top, 1.05, -26), ...pts(bot, 1.05, 30).reverse()], true);
  const gums = smooth([...pts(top, 1, -8), ...pts(bot, 1, 10).reverse()], true);
  const hole = smooth([...pts(top, 0.96, 16), ...pts(bot, 0.96, -14).reverse()], true);
  // Cheeks that had to stretch past the skull.
  for (const s of [-1, 1]) for (const [k, w] of [[0, 9], [30, 6], [56, 4]]) add(g, line(`M${480 + s * (196 - k)} ${256 + k * 0.5}Q${480 + s * (206 - k)} ${330 + k * 0.3} ${480 + s * (186 - k)} ${400 + k * 0.5}`, S.shade, w));
  add(g, fill(lip, NIGHT, { opacity: 0.35, transform: 'translate(6 14)' }), fill(lip, S.shade), fill(gums, GUM), fill(hole, PIT));
  const w = 41;
  const size = (t) => { const u = Math.abs(t * 2 - 1); return [w * (1 - u * 0.52), (wild ? 104 : 82) * (1 - u * 0.68)]; };
  const T = (f, dir) => (t) => { const u = (t * 2 - 1) * 0.965; const sl = (f(u + 0.01) - f(u - 0.01)) / (0.02 * 312); return [480 + u * 312, f(u), Math.atan(sl) * 180 / Math.PI * 0.8 + (dir > 0 ? 0 : 180)]; };
  add(g, teeth(el('g', { class: 'mon-jaw' }), T(bot, -1), 21, size, 23), teeth(el('g'), T(top, 1), 22, size, 11));
  add(g, stare(404, 328, wild ? 58 : 50, S, { pin: wild ? 0.07 : 0.11 }), stare(562, 318, wild ? 70 : 60, S, { pin: wild ? 0.06 : 0.09 }));
}
function grin(svg, g, wild) {
  const S = BONE;
  const BODY = 'M168 1290C160 1110 214 984 388 936L416 760H544L572 936C746 984 800 1110 792 1290Z';
  add(g, fill(BODY, NIGHT, { opacity: 0.4, transform: 'translate(16 22)' }), fill(BODY, S.shade), fill('M190 1290C186 1120 236 1010 396 962L424 800H480V1290Z', S.base));
  add(g, line('M262 1016Q380 990 456 1050M698 1016Q580 990 504 1050', S.deep, 13), line('M264 1006Q380 978 452 1034', S.light, 6), line('M480 1060V1290', S.deep, 8));
  for (const [i, y] of [[0, 1096], [1, 1142], [2, 1190]]) add(g, line(`M${452} ${y}Q${360 - i * 6} ${y - 34} 262 ${y + 34}M508 ${y}Q${600 + i * 6} ${y - 34} 698 ${y + 34}`, S.deep, 9, { opacity: 0.75 }));
  const head = el('g', { class: 'rig-head' });
  if (wild) add(head, at('rotate(-9 480 800)')); 
  grinHead(svg, wild ? head.lastChild : head, wild);
  add(g, head);
  // A friendly wave. Seven fingers.
  const seven = [[-92, -20, -46, 236], [-70, -48, -30, 290], [-40, -70, -16, 330], [-6, -78, -3, 350], [28, -76, 9, 338], [60, -58, 22, 306], [88, -28, 38, 250]];
  add(g, fill('M770 1290C806 1190 800 1100 792 1010L886 1010C914 1110 904 1210 884 1290Z', NIGHT, { opacity: 0.35, transform: 'translate(8 12)' }), fill('M770 1290C806 1190 800 1100 792 1010L886 1010C914 1110 904 1210 884 1290Z', S.base), fill('M850 1010H886C914 1110 904 1210 884 1290H850C866 1200 866 1100 850 1010Z', S.shade), hand(S, { x: 838, y: 926, rot: 4, s: 0.74, fingers: seven, thumb: false, w: 19, seed: 31 }));
}
function grinScare(svg, g) {
  const S = BONE;
  const up = el('g', { class: 'scare-up' });
  const low = el('g', { class: 'scare-low' });
  add(g, fill('M-900 -1200H1700V2900H-900Z', PIT));
  const throat = el('g', { class: 'scare-mid' });
  add(throat, oval(390, 960, 470, 690, GUM), oval(390, 964, 420, 630, shade(GUM, 0.72)), maw(390, 970, 330, 480, 30, 92, { seed: 13, pit: shade(GUM, 0.5) }), maw(390, 985, 226, 330, 24, 66, { seed: 17, pit: shade(GUM, 0.3) }));
  add(g, throat);
  const inner = at('translate(218 712) scale(.36)');
  grinHead(svg, inner, false);
  add(g, add(el('g', { class: 'scare-core' }), inner));
  // Upper half of the head, tipped back.
  const UP = 'M-60 -80H840V560C800 420 610 330 390 330C170 330 -20 420 -60 560Z';
  add(up, fill(UP, NIGHT, { opacity: 0.5, transform: 'translate(0 34)' }), fill(UP, S.base), fill('M560 -80H840V560C806 440 700 372 590 346C640 220 620 60 560 -80Z', S.shade), line('M60 60Q390 -50 720 60M90 24Q390 -80 690 24M-40 470C30 370 150 300 250 288M820 470C750 370 640 300 540 288', S.deep, 10, { opacity: 0.75 }), line('M330 -40C350 40 310 70 340 130M470 -40C450 20 490 60 468 112', S.deep, 6));
  add(up, fill('M-60 560C-20 420 170 330 390 330S800 420 840 560V612C790 470 610 384 390 384S-10 470 -60 612Z', GUM));
  teeth(up, (t) => { const u = t * 2 - 1; return [390 + u * 440, 366 + 190 * u * u, -u * 34]; }, 13, () => [76, 196], 41, 1.2);
  add(up, stare(206, 178, 92, S, { pin: 0.05, look: [0.2, 0.5] }), stare(566, 160, 116, S, { pin: 0.045, look: [-0.2, 0.5] }));
  const LOW = 'M-60 1760V1330C0 1470 180 1560 390 1560S780 1470 840 1330V1760Z';
  add(low, fill('M-60 1330C0 1470 180 1560 390 1560S780 1470 840 1330V1272C780 1420 610 1500 390 1500S0 1420 -60 1272Z', GUM));
  teeth(low, (t) => { const u = t * 2 - 1; return [390 + u * 440, 1524 - 190 * u * u, 180 + u * 34]; }, 13, () => [74, 176], 57, 1.2);
  add(low, fill(LOW, S.base), fill('M500 1552C660 1530 800 1450 840 1330V1760H560Z', S.shade), line('M40 1470Q200 1610 390 1618T740 1470', S.deep, 9, { opacity: 0.7 }));
  add(g, up, low);
}

/* ================= eyes: a raincoat full of other people's ================= */
function eyeball(svg, [x, y, r], i, open, tx, ty) {
  const q = rng(i * 97 + 11);
  const k = Math.max(-1, Math.min(1, (tx - x) / 420)) * 0.8;
  const v = Math.max(-1, Math.min(1, (ty - y) / 420)) * 0.8;
  return eye(svg, x, y, r, { S: SKINS[Math.floor(q() * 6)], iris: IRIS[Math.floor(q() * 6)], open, look: [k, v], rot: Math.round((q() - 0.5) * 70), seed: i + 2, lash: i % 3 === 0, pupil: 0.13 + q() * 0.14, size: 0.42 + q() * 0.2 });
}
function eyes(svg, g, wild) {
  const C = flesh('#C6973B');
  const COAT = 'M110 1290C116 1090 170 950 330 880H630C790 950 844 1090 850 1290Z';
  const HOOD = 'M480 34C690 34 800 220 786 470C778 660 716 810 650 900Q480 980 310 900C244 810 182 660 174 470C160 220 270 34 480 34Z';
  const FACE = 'M480 150C630 150 706 290 698 480C690 660 620 800 480 838C340 800 270 660 262 480C254 290 330 150 480 150Z';
  add(g, fill(COAT, NIGHT, { opacity: 0.4, transform: 'translate(16 20)' }), fill(COAT, C.base), fill('M610 890C790 950 844 1090 850 1290H640C660 1130 650 990 610 890Z', C.shade), line('M480 960V1290', C.deep, 8), line('M250 1010Q230 1140 240 1290M716 1010Q734 1140 724 1290', C.deep, 6, { opacity: 0.7 }), line('M150 1200Q190 1040 300 940', C.light, 8));
  const head = el('g', { class: 'rig-head' });
  add(head, fill(HOOD, NIGHT, { opacity: 0.42, transform: 'translate(18 24)' }), fill(HOOD, C.base), inside(svg, HOOD, fill('M600 20C760 200 760 640 600 960H840V20Z', C.shade), line('M250 300C270 190 340 100 440 72', C.light, 14), line('M480 34C470 80 476 110 480 150M300 130L350 210M660 130L612 206M200 560L268 548M762 560L694 548', C.deep, 6, { opacity: 0.75 })), fill(FACE, C.deep, { transform: 'translate(0 -10) ' }), fill(FACE, '#1A1420'));
  const inHood = (x, y, r) => ((x - 480) / (226 - r * 0.62)) ** 2 + ((y - 488) / (352 - r * 0.62)) ** 2 < 1;
  const list = pack(77, 420, [240, 120, 480, 740], [96, 72, 56, 42, 31, 23], inHood);
  list.forEach((c, i) => add(head, eyeball(svg, c, i, wild ? 1.12 : i % 5 === 2 ? 0 : i % 5 === 4 ? 0.45 : 0.9, 480, 560)));
  add(g, head);
  // Even the buttons look.
  [[480, 1010, 26], [480, 1096, 26], [480, 1182, 26]].forEach((c, i) => add(g, eye(svg, ...c, { S: C, iris: IRIS[i + 1], open: wild || i !== 1 ? 1 : 0.4, veins: 0 })));
  for (const s of [-1, 1]) add(g, at(s < 0 ? '' : 'translate(960 0) scale(-1 1)', fill('M206 1290C190 1200 196 1130 236 1080L352 1100C366 1170 356 1230 340 1290Z', C.shade), hand(SKINS[s < 0 ? 0 : 4], { x: 296, y: 1040, rot: 10, s: 0.52, w: 24, seed: 12 }), fill('M200 1290C196 1220 202 1160 214 1106L350 1126C362 1180 354 1240 340 1290Z', C.base), fill('M214 1100L352 1122L348 1154L208 1132Z', C.light), line('M250 1160Q240 1220 246 1290M306 1170Q306 1230 298 1290', C.deep, 6, { opacity: 0.6 }), eye(svg, 296, 1046, 38, { S: SKINS[s < 0 ? 0 : 4], iris: IRIS[s < 0 ? 0 : 2], open: 1, seed: 8 })));
}
function eyesScare(svg, g) {
  add(g, fill('M-900 -1200H1700V2900H-900Z', '#1A1420'));
  const [cx, cy, R] = [390, 840, 330];
  const list = pack(131, 500, [-60, -60, 900, 1810], [128, 96, 70, 50, 36, 25], (x, y, r) => Math.hypot(x - cx, y - cy) > R + r * 1.05);
  const rings = [0, 1, 2].map((i) => el('g', { class: `scare-ring scare-ring-${i}` }));
  list.forEach((c, i) => add(rings[i % 3], eyeball(svg, c, i + 40, 1.12, cx, cy)));
  add(g, ...rings);
  const S = flesh('#B98567');
  const big = el('g', { class: 'scare-core' });
  add(big, oval(cx + 14, cy + 28, R + 34, R + 28, NIGHT, { opacity: 0.5 }), oval(cx, cy, R + 26, R + 18, S.shade), oval(cx - 8, cy - 12, R + 10, R + 2, S.base), line('M90 640Q390 430 690 640M110 1050Q390 1240 680 1040M130 1090Q390 1290 650 1080', S.deep, 11, { opacity: 0.6 }));
  const d = `M66 846C130 480 640 470 716 838C640 1190 140 1196 66 846Z`;
  const q = rng(5);
  const n = inside(svg, d, fill(d, '#F0EAD5'), fill('M560 480C660 640 660 1040 540 1200H760V480Z', '#CFC5A6'));
  for (let i = 0; i < 22; i++) { const a = q() * 6.28; const [c, s] = [Math.cos(a), Math.sin(a)]; add(n, line(`M${cx + c * 340} ${cy + s * 300}L${cx + c * 270 + s * 24} ${cy + s * 236 - c * 24}L${cx + c * 236} ${cy + s * 206}M${cx + c * 270 + s * 24} ${cy + s * 236 - c * 24}L${cx + c * 230 + s * 50} ${cy + s * 200 - c * 50}`, '#A9767C', 6)); }
  add(n, oval(cx, cy, 214, 214, PIT), oval(cx, cy, 200, 200, '#6F8C5C'));
  for (let i = 0; i < 40; i++) { const a = (i / 40) * 6.283; add(n, line(`M${cx + Math.cos(a) * 192} ${cy + Math.sin(a) * 192}L${cx + Math.cos(a + 0.05) * (150 + (i % 3) * 12)} ${cy + Math.sin(a + 0.05) * (150 + (i % 3) * 12)}`, i % 2 ? '#A9B96F' : '#3F5638', 8)); }
  add(big, n, add(el('g', { class: 'scare-bite' }), maw(cx, cy, 136, 136, 17, 70, { seed: 19 })), fill('M196 640L268 622L278 690L206 706Z', '#FFFEF8'), line(d.slice(0, d.indexOf('C640 1190')), PIT, 22), line('M66 846C140 1196 640 1190 716 838', S.deep, 14));
  add(g, big);
}

/* ================= neck: it came round to see you the short way ================= */
function neckLimb(g, p, ws, S) {
  add(g, fill(limb(p, ws), NIGHT, { opacity: 0.4, transform: 'translate(16 20)' }), fill(limb(p, ws), S.base), fill(limb(p, ws, 0.3, 1), S.shade), fill(limb(p, ws, -0.78, -0.5), S.light));
  for (let i = 0; i < p.length - 1; i++) for (const t of [0.2, 0.6]) {
    const [a, b] = [p[i], p[i + 1]];
    const n = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const [ux, uy] = [(b[0] - a[0]) / n, (b[1] - a[1]) / n];
    const [x, y, w] = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, ws[i] * 0.86];
    add(g, line(`M${x + uy * w} ${y - ux * w}Q${x + ux * 26} ${y + uy * 26} ${x - uy * w} ${y + ux * w}`, S.deep, 6, { opacity: 0.55 }));
  }
}
/** Upright in its own space, centre of the face at 0,0. Hair goes to -y because it is hung upside down. */
function hungHead(svg, g, open, hairLen, seed = 61) {
  const S = DROWN;
  const q = rng(seed);
  const strands = (n, x0, x1, len, tone, w) => { for (let i = 0; i < n; i++) { const x = x0 + ((x1 - x0) * (i + 0.5)) / n; const k = len * (0.7 + q() * 0.42); const b = (q() - 0.5) * 60; add(g, fill(limb([[x * 0.82, -190 + Math.abs(x) * 0.3], [x, -250], [x * 1.04 + b * 0.5, -230 - k * 0.5], [x * 1.02 + b, -230 - k]], [w, w * 1.1, w * 0.7, 2]), tone(i))); } };
  strands(13, -230, 230, hairLen, (i) => (i % 2 ? '#11131C' : '#1B1E2B'), 30);
  const FACE = 'M0 -236C130 -236 196 -140 188 -10C180 120 130 236 0 262C-130 236 -180 120 -188 -10C-196 -140 -130 -236 0 -236Z';
  const jaw = open ? 170 : 0;
  const JAW = `M-176 40C-170 ${150 + jaw} -110 ${256 + jaw} 0 ${268 + jaw}C110 ${256 + jaw} 170 ${150 + jaw} 176 40Z`;
  for (const s of [-1, 1]) add(g, oval(s * 190, 10, 30, 54, S.shade), oval(s * 192, 10, 16, 36, S.deep));
  add(g, fill(JAW, S.base), fill(FACE, S.base), inside(svg, FACE, fill('M80 -250C150 -100 150 120 60 280H220V-250Z', S.shade), fill('M-170 -60C-160 -150 -110 -200 -50 -214C-100 -150 -120 -90 -122 -20Z', S.light)), fill(`M96 60C120 ${160 + jaw * 0.6} 80 ${240 + jaw} 20 ${267 + jaw}C120 ${250 + jaw} 170 ${150 + jaw} 176 40Z`, S.shade));
  add(g, line('M-150 70C-120 110 -112 150 -118 190M150 70C122 110 114 150 118 190M-104 84Q-70 100 -60 84M104 84Q70 100 60 84', S.deep, 6, { opacity: 0.7 }), fill('M-9 40L-18 78Q0 92 18 78L9 40Z', S.shade), oval(-9, 80, 6, 5, PIT), oval(9, 80, 6, 5, PIT));
  // Eyes: two holes, somebody small standing at the bottom of each.
  for (const s of [-1, 1]) add(g, oval(s * 86, -16, open ? 72 : 64, open ? 84 : 66, S.shade), oval(s * 86, -14, open ? 60 : 52, open ? 72 : 52, S.deep), oval(s * 86, -12, open ? 52 : 45, open ? 64 : 44, PIT), add(el('g', { class: 'mon-pin' }), oval(s * 82, -6, 9, 9, '#F6F0DC')), line(`M${s * 60} ${open ? 74 : 60}Q${s * 86} ${open ? 88 : 74} ${s * 116} ${open ? 66 : 52}`, S.deep, 5, { opacity: 0.7 }));
  if (open) {
    const M = 'M0 104C64 104 92 170 88 260C84 360 46 408 0 410C-46 408 -84 360 -88 260C-92 170 -64 104 0 104Z';
    add(g, fill(M, S.deep), at('translate(0 18) scale(.86 .93)', fill(M, GUM), at('translate(0 12) scale(.84 .92)', fill(M, PIT))));
    teeth(g, (t) => { const u = t * 2 - 1; return [u * 62, 132 + 34 * u * u, -u * 26]; }, 7, () => [21, 50], 71);
    teeth(g, (t) => { const u = t * 2 - 1; return [u * 56, 390 - 36 * u * u, 180 + u * 26]; }, 6, () => [21, 42], 73);
  } else add(g, line('M-46 172Q0 146 46 172', PIT, 9), line('M-28 158V174M-10 152V170M10 152V170M28 158V174', S.deep, 5), line('M-64 178Q-50 180 -46 172M64 178Q50 180 46 172', S.deep, 6));
  strands(6, -150, 150, hairLen * 0.92, (i) => (i % 2 ? '#1B1E2B' : '#242838'), 19);
  const CAP = 'M-187 -52C-176 -130 -120 -172 -58 -170Q-20 -168 6 -146Q40 -172 80 -168C134 -160 178 -122 187 -52C208 -170 140 -276 0 -276C-140 -276 -208 -170 -187 -52Z';
  add(g, fill(CAP, NIGHT, { opacity: 0.4, transform: 'translate(-4 -12)' }), fill(CAP, '#1B1E2B'), line('M-150 -130Q-160 -200 -140 -262M-100 -160Q-110 -220 -92 -290M-44 -166Q-50 -230 -34 -300M44 -164Q52 -230 40 -300M96 -160Q112 -220 98 -290M148 -126Q164 -190 146 -256', '#11131C', 6), line('M-124 -150C-140 -250 -120 -330 -130 -420M72 -168C96 -260 88 -330 104 -430M6 -146C14 -250 4 -360 14 -440', '#4B5368', 6));
}
function neck(svg, g, wild) {
  const S = DROWN;
  const D = flesh('#C3BFAE');
  const DRESS = 'M200 1290C196 1130 236 1000 372 948Q480 996 588 948C724 1000 764 1130 760 1290Z';
  const front = [[600, -420], [626, -180], [612, 0], [590, wild ? 230 : 110]];
  neckLimb(g, [[480, 990], [478, 880], [418, 740], [318, 560], [262, 340], [286, 100], [372, -160], [420, -420]], [70, 58, 52, 50, 50, 50, 52, 54], S);
  add(g, fill(DRESS, NIGHT, { opacity: 0.4, transform: 'translate(16 20)' }), fill(DRESS, D.base), fill('M588 948C724 1000 764 1130 760 1290H590C612 1160 614 1040 588 948Z', D.shade), line('M372 948Q480 996 588 948', D.deep, 9), line('M330 1000Q318 1130 330 1290M420 1000V1290M520 1010Q530 1150 520 1290M628 1000Q650 1130 640 1290', D.shade, 9), line('M250 1070Q230 1160 236 1290', D.light, 9));
  // It stood in water up to here.
  add(g, fill('M204 1210L260 1192L330 1212L410 1190L500 1214L590 1192L680 1212L760 1196V1290H200Z', shade('#7E8C80', 0.95)));
  neckLimb(g, front, [54, 52, 50, 48], S);
  const h = el('g', { class: 'rig-head' });
  const inner = at(`translate(590 ${wild ? 510 : 340}) rotate(${wild ? 186 : 176}) scale(${wild ? 1.12 : 1})`);
  hungHead(svg, inner, wild, 470);
  add(g, add(h, inner));
}
function neckScare(svg, g) {
  const S = DROWN;
  add(g, fill('M-900 -1200H1700V2900H-900Z', '#0F1626'), fill('M-60 300L840 120V1500L-60 1640Z', '#16203A'));
  const back = el('g', { class: 'scare-back' });
  neckLimb(back, [[860, 1700], [560, 1560], [180, 1420], [40, 1100], [170, 760], [560, 620], [760, 380], [660, 60], [420, -200]], [120, 116, 110, 104, 104, 104, 108, 114, 120], S);
  add(g, back);
  const f = el('g', { class: 'scare-core' });
  neckLimb(f, [[390, -500], [400, -240], [392, -60], [390, 60]], [130, 124, 118, 110], S);
  const inner = at('translate(390 960) rotate(180) scale(2.06)');
  hungHead(svg, inner, true, 420, 67);
  add(g, add(f, inner));
  add(g, add(el('g', { class: 'scare-low' }), hand(S, { x: 60, y: 1650, rot: 16, s: 1.42, w: 24, pads: true, seed: 81 }), hand(S, { x: 730, y: 1680, rot: -14, s: 1.42, flip: -1, w: 24, pads: true, seed: 83 })));
}

/* ================= hands: where the face should be ================= */
function handsM(svg, g, wild) {
  const S = BRUISE;
  const D = flesh('#3D4A63');
  const COAT = 'M140 1290C146 1110 196 970 372 916L480 990L588 916C764 970 814 1110 820 1290Z';
  add(g, fill(COAT, NIGHT, { opacity: 0.4, transform: 'translate(16 20)' }));
  const head = el('g', { class: 'rig-head' });
  const spread = wild ? 1.5 : 1;
  // Fingers instead of hair.
  [[-58, 560], [58, 560], [-40, 610], [40, 610], [-22, 640], [22, 640], [0, 660]].forEach(([a, len], i) => {
    const t = (a * spread * Math.PI) / 180;
    const p = Array.from({ length: 5 }, (_, k) => [480 + Math.sin(t * (0.62 + k * 0.1)) * len * (k / 4), 640 - Math.cos(t * (0.62 + k * 0.1)) * len * (k / 4)]);
    digit(head, p, 38, i % 2 ? S : flesh('#927E9C'), { lit: a > 0 ? 1 : -1 });
  });
  add(head, oval(480, 500, 176, 260, PIT));
  // Whoever is behind them is looking.
  if (wild) { add(head, maw(480, 610, 92, 104, 14, 40, { seed: 29 }), eye(svg, 420, 420, 56, { S: BRUISE, iris: '#C29A3C', pupil: 0.1, size: 0.44 }), eye(svg, 548, 410, 60, { S: BRUISE, iris: '#C29A3C', pupil: 0.1, size: 0.44 })); }
  else add(head, eye(svg, 484, 452, 70, { S: BRUISE, iris: '#C29A3C', pupil: 0.1, size: 0.46 }));
  // Two forearms rise out of the collar and close over it.
  for (const s of [-1, 1]) {
    const m = at(s < 0 ? '' : 'translate(960 0) scale(-1 1)');
    const o = wild ? -76 : 0;
    add(m, fill('M404 1000C396 900 372 820 336 730L430 690C470 780 486 900 490 1000Z', NIGHT, { opacity: 0.35, transform: 'translate(8 10)' }), fill('M404 1000C396 900 372 820 336 730L430 690C470 780 486 900 490 1000Z', s < 0 ? S.base : S.shade), line('M416 970C410 880 396 820 372 750', S.light, 9));
    const base = [[312, 560, -12], [344, 520, -5], [380, 510, 2], [414, 540, 8]];
    base.forEach(([x, y, a], i) => {
      const len = [330, 392, 400, 300][i];
      const t = ((a + (wild ? -30 : 0)) * Math.PI) / 180;
      const p = [[x + o * 0.4, y + 60]];
      for (let k = 1; k <= 4; k++) p.push([p[0][0] + Math.sin(t + (wild ? 0 : k * 0.035 * (i < 2 ? 2 : 0.4))) * len * (k / 4), p[0][1] - Math.cos(t) * len * (k / 4)]);
      digit(m, p, 27, S, { lit: s });
    });
    digit(m, [[330 + o * 0.5, 720], [286 + o, 650], [268 + o, 560], [290 + o, 470]], 27, S);
    const PALM = `M${340 + o * 0.2} 772C${276 + o * 0.6} 700 ${278 + o * 0.6} 610 ${304 + o * 0.5} 560C${350 + o * 0.4} 530 ${420 + o * 0.4} 540 ${452 + o * 0.4} 580C${470 + o * 0.4} 650 452 720 430 760Z`;
    add(m, fill(`M336 700L330 780Q380 800 440 770L436 700Z`, s < 0 ? S.base : S.shade), fill(PALM, s < 0 ? S.base : S.shade), line(`M${320 + o * 0.4} 600L${336 + o * 0.3} 720M${362 + o * 0.4} 580L364 730M${406 + o * 0.4} 584L390 734`, S.deep, 6, { opacity: 0.5 }), line(`M${300 + o * 0.5} 640Q${304 + o * 0.5} 716 340 752`, S.light, 8));
    add(head, m);
  }
  add(g, head);
  add(g, fill(COAT, D.base), fill('M588 916C764 970 814 1110 820 1290H610C650 1160 640 1030 588 916Z', D.shade), fill('M372 916L480 990L400 1130L320 940Z', D.light), fill('M588 916L480 990L560 1130L640 940Z', D.base), line('M372 916L480 990L588 916M480 990V1290M320 940L400 1130L480 1000M640 940L560 1130L480 1000', D.deep, 7));
  // More of them, from inside the coat.
  digit(g, [[470, 1130], [420, 1100], [374, 1110], [348, 1160]], 20, S);
  digit(g, [[470, 1180], [416, 1160], [372, 1176], [352, 1226]], 20, S);
  digit(g, [[484, 1090], [546, 1054], [600, 1064], [622, 1112]], 20, S, { lit: -1 });
  add(g, fill('M456 1040L480 990L508 1040V1290H456Z', NIGHT, { opacity: 0.35, transform: 'translate(-7 6)' }), fill('M456 1040L480 990L508 1040V1290H456Z', D.base), line('M456 1044V1290M508 1044V1290', D.deep, 5), oval(482, 1120, 12, 12, '#C29A3C'), oval(482, 1210, 12, 12, '#C29A3C'));
}
function handsScare(svg, g) {
  const S = BRUISE;
  add(g, fill('M-900 -1200H1700V2900H-900Z', '#120E1A'));
  const [cx, cy] = [390, 850];
  const petals = (n, off, r0, r1, w, T, cls, seed) => {
    const q = rng(seed);
    const p = el('g', { class: cls });
    for (let i = 0; i < n; i++) {
      const a = off + (i / n) * Math.PI * 2;
      const len = r1 * (0.88 + q() * 0.22) * (1 + 0.34 * Math.abs(Math.sin(a)));
      const b = (q() - 0.5) * 0.5;
      const pts = Array.from({ length: 6 }, (_, k) => { const t = k / 5; const rr = r0 + (len - r0) * t; const aa = a + b * t * t + Math.sin(k * 2.1 + i) * 0.045; return [cx + Math.cos(aa) * rr, cy + Math.sin(aa) * rr * 1.05]; });
      digit(p, pts, w, T, { taper: 0.74, lit: Math.cos(a) > 0 ? 1 : -1 });
    }
    return p;
  };
  add(g, petals(16, 0.1, 150, 760, 50, flesh('#5F5270'), 'scare-ring scare-ring-0', 3), petals(13, 0.3, 150, 640, 52, flesh('#84719A'), 'scare-ring scare-ring-1', 5), petals(10, 0.05, 130, 520, 56, S, 'scare-ring scare-ring-2', 8));
  const c = el('g', { class: 'scare-core' });
  const P = torn(cx, cy, 262, 286, 26, 0.05, 6);
  add(c, fill(P, NIGHT, { opacity: 0.5, transform: 'translate(10 22)' }), fill(P, S.base), inside(svg, P, fill('M500 520C620 700 620 1020 480 1180H700V520Z', S.shade), line('M150 760Q260 640 390 640T640 760M160 960Q260 1090 390 1096T630 960M230 640Q180 850 240 1050M560 650Q610 850 540 1060', S.deep, 10, { opacity: 0.7 })), add(el('g', { class: 'scare-bite' }), maw(cx, cy, 186, 206, 19, 86, { seed: 37 }), eye(svg, cx, cy + 6, 84, { S: flesh('#6A5878'), iris: '#C29A3C', pupil: 0.09, size: 0.46, open: 1.1, veins: 12 })));
  add(g, c);
  add(g, add(el('g', { class: 'scare-low' }), hand(S, { x: 90, y: 1600, rot: 12, s: 1.3, w: 28, pads: true, seed: 91 }), hand(S, { x: 700, y: 1610, rot: -10, s: 1.3, flip: -1, w: 28, pads: true, seed: 95 })));
}

/* ================= rip: somebody tore the face off the page ================= */
const LAYERS = ['#C98A63', '#C2573F', '#D9A93F', '#4F8784', '#33456B', '#1C2138'];
/** Torn sheets going down into the page, then what lives there. */
function pitOf(svg, g, cx, cy, rx, ry, seed, wild) {
  LAYERS.forEach((c, i) => {
    const k = 1 - i * 0.105;
    const [a, b] = [torn(cx + i * 3, cy + i * 5, rx * k, ry * k, 34, 0.075, seed + i * 7), torn(cx + i * 3, cy + i * 5, rx * k - 11, ry * k - 11, 34, 0.075, seed + i * 7)];
    add(g, add(el('g', { class: `scare-ring scare-ring-${i % 3}` }), fill(a, '#F1E7CF'), fill(b, NIGHT), fill(torn(cx + i * 3 + 5, cy + i * 5 + 12, rx * k - 13, ry * k - 13, 34, 0.075, seed + i * 7), c)));
  });
  const hole = torn(cx + 18, cy + 32, rx * 0.4, ry * 0.42, 30, 0.08, seed + 60);
  add(g, fill(hole, PIT));
  const [ex, ey] = [rx * 0.17, ry * 0.12];
  for (const s of [-1, 1]) add(g, oval(cx + 16 + s * ex, cy + 20 - ey, rx * 0.115, rx * 0.13, '#F6F0DC', { class: 'mon-eye' }), add(el('g', { class: 'mon-pin' }), oval(cx + 16 + s * ex * 0.92, cy + 24 - ey, rx * 0.028, rx * 0.028, PIT)));
  if (wild) teeth(g, (t) => { const u = t * 2 - 1; return [cx + 18 + u * rx * 0.26, cy + 30 + ry * 0.1 - u * u * ry * 0.05, u * 16]; }, 9, () => [rx * 0.062, ry * 0.16], 3);
  else add(g, line(`M${cx - rx * 0.16} ${cy + ry * 0.18}Q${cx + 18} ${cy + ry * 0.32} ${cx + rx * 0.24} ${cy + ry * 0.17}`, '#F6F0DC', 7));
}
function rip(svg, g, wild) {
  const S = TAN;
  const C = flesh('#5E9490');
  const BODY = 'M170 1290C170 1110 220 990 392 934L418 820H542L568 934C740 990 790 1110 790 1290Z';
  add(g, fill(BODY, NIGHT, { opacity: 0.4, transform: 'translate(16 20)' }), fill('M418 760H542V950Q480 1000 418 950Z', S.shade), fill('M170 1290C170 1110 220 990 396 934Q480 1010 564 934C740 990 790 1110 790 1290Z', C.base), fill('M590 944C740 990 790 1110 790 1290H620C650 1160 640 1030 590 944Z', C.shade), line('M396 934Q480 1010 564 934', C.light, 13), line('M286 1070Q264 1180 270 1290M690 1070Q706 1180 700 1290', C.deep, 6), line('M480 1000V1290', C.deep, 5, { 'stroke-dasharray': '12 12' }));
  // Cut-here marks: this shirt was printed.
  const head = el('g', { class: 'rig-head' });
  const HEAD = 'M480 96C650 96 726 220 718 420C712 640 640 826 480 836C320 826 248 640 242 420C234 220 310 96 480 96Z';
  const HAIR = 'M222 470C190 220 300 40 490 44C680 48 780 220 738 470L706 420C700 330 660 260 600 230C520 250 380 250 330 240C280 290 258 350 254 430Z';
  for (const s of [-1, 1]) add(head, oval(480 + s * 242, 470, 34, 58, S.shade), line(`M${480 + s * 250} 436Q${480 + s * 226} 470 ${480 + s * 246} 504`, S.deep, 7));
  add(head, fill(HEAD, NIGHT, { opacity: 0.42, transform: 'translate(18 24)' }), fill(HEAD, S.base), inside(svg, HEAD, fill('M620 90C700 300 690 620 560 850H740V90Z', S.shade)));
  // What is left of the nice smile, still on the chin.
  add(head, line('M398 792Q480 826 566 784', '#8E4A48', 9), line('M388 782Q392 798 404 800M574 772Q574 790 560 796', S.deep, 5));
  pitOf(svg, head, 480, 470, wild ? 262 : 206, wild ? 350 : 286, 12, wild);
  add(head, fill(HAIR, NIGHT, { opacity: 0.3, transform: 'translate(4 12)' }), fill(HAIR, '#2B2430'), line('M270 330C290 190 370 100 470 84M330 210C400 130 520 100 600 130M690 330C680 250 650 190 610 160', '#5B4B5E', 8));
  // The peeled piece still has its eye. It is smiling too.
  add(head, at(`translate(${wild ? 790 : 742} ${wild ? 250 : 300}) rotate(${wild ? 52 : 34})`, fill('M-92 -96L-40 -112L10 -98L64 -108L92 -40L78 20L96 78L30 104L-30 88L-84 100L-100 30L-86 -30Z', NIGHT, { opacity: 0.4, transform: 'translate(10 16)' }), fill('M-92 -96L-40 -112L10 -98L64 -108L92 -40L78 20L96 78L30 104L-30 88L-84 100L-100 30L-86 -30Z', '#F1E7CF'), fill('M-80 -84L-38 -98L10 -85L56 -94L80 -38L66 20L82 68L30 90L-30 75L-74 86L-88 28L-74 -30Z', S.base), eye(svg, -4, 6, 46, { S, iris: '#6A4A34', open: 0.85, veins: 0, lash: true, size: 0.46 }), line('M-52 -62Q0 -86 50 -60', '#2B2430', 13)));
  // Fingers from inside, holding the page open.
  const F = flesh('#3A3450');
  for (const [x, y, a, b] of [[356, 330, -1, 0], [332, 400, -1, 8], [330, 470, -1, 14], [604, 600, 1, 12], [612, 532, 1, 2]]) digit(head, [[x, y], [x + a * (wild ? 66 : 46), y - 16 + b], [x + a * (wild ? 126 : 92), y - 4 + b], [x + a * (wild ? 164 : 124), y + 34 + b]], 19, F, { lit: a });
  add(g, head);
}
function ripScare(svg, g) {
  // The booth picture itself, torn from behind.
  add(g, fill('M-900 -1200H1700V2900H-900Z', '#22344F'), fill('M-60 -60H840V160H-60Z', '#17253C'), fill('M-60 1360H840V1750H-60Z', '#A97B50'), fill('M-60 1360H840V1392H-60Z', '#C79A68'), fill('M200 96H580L560 134H220Z', '#6C7A78'), fill('M226 132H556V156H226Z', '#EDF5D8'));
  for (let x = -40; x < 840; x += 74) add(g, fill(`M${x} 600h26v500h-26Z`, '#5C6F74'));
  add(g, fill('M-60 660H840V690H-60ZM-60 1010H840V1040H-60Z', '#5C6F74'));
  const hole = el('g', { class: 'scare-core' });
  pitOf(svg, hole, 390, 830, 620, 860, 44, true);
  // Loose corners of the picture.
  for (const [x, y, r, k] of [[96, 250, 24, 1], [700, 300, 130, 0.9], [80, 1390, -40, 0.95], [708, 1400, 200, 1.05]]) add(hole, at(`translate(${x} ${y}) rotate(${r}) scale(${k})`, fill('M-120 -70L-30 -96L60 -80L128 -20L96 40L20 24L-40 66L-104 30Z', NIGHT, { opacity: 0.42, transform: 'translate(12 20)' }), fill('M-120 -70L-30 -96L60 -80L128 -20L96 40L20 24L-40 66L-104 30Z', '#F1E7CF'), fill('M-104 -58L-28 -80L54 -66L108 -16L84 26L20 10L-44 48L-90 20Z', '#2F4666')));
  add(g, hole);
  const F = flesh('#3A3450');
  const l = el('g', { class: 'scare-left' });
  const r = el('g', { class: 'scare-right' });
  [[600, -40], [730, -10], [860, 6], [990, 30]].forEach(([y, b], i) => {
    digit(l, [[196 - (i % 2) * 14, y + 40], [118, y - 30 + b * 0.4], [34, y - 20 + b], [-20, y + 70 + b]], 48, F, { lit: -1 });
    digit(r, [[592 + (i % 2) * 14, y + 90], [670, y + 14 + b * 0.4], [750, y + 24 + b], [806, y + 120 + b]], 48, F);
  });
  add(g, l, r);
}

const ALL = { grin: [grin, grinScare], eyes: [eyes, eyesScare], neck: [neck, neckScare], hands: [handsM, handsScare], rip: [rip, ripScare] };
export const MONSTERS = Object.freeze(Object.keys(ALL));
/** Close-up windows [x, y, width] at 4:3, so inspection works on them too. */
const LOOK = {
  grin: { eyes: [225, 190, 400], teeth: [210, 330, 540], hands: [640, 590, 400], ears_neck: [130, 230, 330] },
  eyes: { eyes: [250, 180, 460], teeth: [240, 520, 480], hands: [150, 860, 330], ears_neck: [620, 860, 300] },
  neck: { eyes: [410, 270, 380], teeth: [410, 60, 380], hands: [180, 940, 420], ears_neck: [210, 60, 330] },
  hands: { eyes: [340, 340, 280], teeth: [350, 490, 270], hands: [260, 250, 440], ears_neck: [330, 900, 340] },
  rip: { eyes: [330, 330, 320], teeth: [370, 470, 240], hands: [170, 270, 330], ears_neck: [600, 180, 320] },
};
/** For PEOPLE in svgRig.js. A function, so import order does not matter. */
export function monsterHero(id) {
  return {
    render: (o, x) => renderMonster(id, x),
    zoom: (zone, svg, g) => {
      const [x, y, w] = LOOK[id][zone] || LOOK[id].eyes;
      const box = el('svg', { x: 0, y: 0, width: 320, height: 240, viewBox: `${x} ${y} ${w} ${w * 0.75}` });
      add(box, el('rect', { x, y, width: w, height: w * 0.75, fill: '#34465F' }));
      ALL[id][0](box, box, true);
      add(g, box);
    },
  };
}

export function renderMonster(id, x = {}) {
  const [draw] = ALL[id] || ALL.grin;
  const svg = el('svg', { viewBox: x.crop === 'photo' ? '144 -10 680 856' : '0 -40 960 1240', class: `rig mon mon-${id}${x.mood === 'annoyed' ? ' is-wild' : ''}${x.frozen ? ' is-frozen' : ''}`, 'data-mood': x.mood || 'neutral', role: 'img', 'aria-label': 'สิ่งที่ยืนอยู่หน้าป้อม' });
  const body = el('g', { class: 'rig-body' });
  draw(svg, body, x.mood === 'annoyed');
  return add(svg, body);
}
export function renderJumpscare(id) {
  const [, draw] = ALL[id] || ALL.grin;
  const svg = el('svg', { viewBox: '0 0 780 1688', preserveAspectRatio: 'xMidYMid slice', class: `scare scare-${id}`, role: 'img', 'aria-label': 'มันพุ่งเข้ามา' });
  const g = el('g', { class: 'scare-all' });
  draw(svg, g);
  return add(svg, g);
}
