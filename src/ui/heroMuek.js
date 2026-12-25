/**
 * หมึก (204): the painter who does not sleep. Hand-drawn like heroNamwan.js, same frame (960 x 1240),
 * same layer classes and options. No filter, blur or gradient.
 * His own shadow leans the wrong way. It does so for the real one and the copy alike, so it is never a clue.
 */
import { el, add, fill, line, oval, CREAM } from './svgRig.js';
import { card, clip } from './heroNamwan.js';

const NIGHT = '#0B1222';
const SKIN = { base: '#DDAE86', light: '#EDC8A2', shade: '#BE8866', deep: '#93594A', tired: '#7D5665' };
const HAIR = { base: '#34313F', dark: '#23212D', deep: '#17151F', light: '#50506A', sheen: '#6D708A' };
const TEE = { base: '#73848C', shade: '#5A6A75', deep: '#465562', light: '#8C9CA1' };
const APRON = { base: '#DCCDAA', shade: '#BFAE8B', deep: '#998868' };
const BAG = { base: '#2B2E3E', dark: '#1B1D2A', light: '#4C5268', glint: '#8D96AC' };
const PAINT = { red: '#C8463C', redDark: '#8F2F34', teal: '#4D8E9C', ochre: '#D9B24C' };

const FACE = 'M306 400C300 262 370 190 480 190C590 190 660 262 654 400C658 456 656 500 645 544C634 590 596 612 582 652C574 676 566 692 550 708C528 728 506 734 480 734C454 734 432 728 410 708C394 692 386 676 378 652C364 612 326 590 315 544C304 500 302 456 306 400Z';
const BACK = 'M292 478Q262 470 246 440Q262 438 270 424Q232 414 206 372Q238 378 252 364Q222 336 222 296Q244 312 262 300Q250 262 274 222Q284 244 304 238Q312 176 366 148Q364 172 382 178Q408 122 476 112Q468 134 484 142Q530 108 592 128Q574 142 584 158Q640 160 676 206Q654 206 652 222Q704 252 712 312Q692 298 682 312Q718 352 728 408Q704 392 692 404Q700 440 684 480Z';
const TORSO = 'M404 846C348 838 296 742 232 768C160 806 146 990 148 1260H812C814 990 800 806 728 768C664 742 612 838 556 846Z';
const APRON_D = 'M366 984Q480 1004 594 984L612 1090C650 1130 664 1190 668 1260H292C296 1190 310 1130 348 1090Z';

/** A lock of hair: root point, tip point, width, sideways bend. */
const lock = (x0, y0, x1, y1, w, bend = 0) => {
  const mx = (x0 + x1) / 2 + bend;
  const my = (y0 + y1) / 2;
  return `M${x0} ${y0 - w * 0.4}C${x0 - w} ${y0 + (my - y0) * 0.5} ${mx - w * 0.9} ${my} ${x1} ${y1}C${mx + w * 0.9} ${my} ${x0 + w} ${y0 + (my - y0) * 0.5} ${x0} ${y0 - w * 0.4}Z`;
};

function drawBody(svg, g, o) {
  add(g, card(TORSO, TEE.base, { x: 8, y: 12 }));
  const inside = el('g', { 'clip-path': clip(svg, TORSO) });
  add(inside, fill('M330 800H640L668 880C620 944 552 972 480 972C408 972 344 944 300 884Z', TEE.shade));
  add(inside, fill('M716 740C660 880 676 1060 648 1260H822V740Z', TEE.shade), fill('M782 740C724 900 744 1100 726 1260H822V740Z', TEE.deep));
  add(inside, fill('M268 900C250 980 262 1060 300 1130C284 1050 280 970 292 904Z', TEE.deep, { opacity: 0.6 }), fill('M676 900C684 980 676 1050 650 1120C666 1050 662 970 652 910Z', TEE.deep, { opacity: 0.7 }));
  add(g, inside);
  // Neck pushed forward, tendons, stretched crew neck.
  add(g, fill('M420 660H540V812C542 836 566 846 586 852C560 900 520 916 480 916C440 916 400 900 374 852C394 846 418 836 420 812Z', SKIN.base));
  add(g, fill('M420 690H540V796C512 822 448 816 420 776Z', SKIN.deep, { opacity: 0.72 }), fill('M540 794V812C542 836 566 846 586 852C566 890 540 906 508 914C530 880 528 832 540 794Z', SKIN.shade));
  add(g, line('M448 822Q452 856 470 886M518 826Q514 858 500 886', SKIN.shade, 6), line('M400 866Q432 862 458 890M560 866Q528 862 502 890', SKIN.deep, 4, { opacity: 0.7 }));
  if (o.neck === 'seam') add(g, line('M420 806Q480 846 541 802', SKIN.deep, 5), line('M421 812Q480 852 541 808', SKIN.light, 3));
  if (o.neck === 'plaster') add(g, card('M476 792L536 772L545 802L485 824Z', '#EBD3AE', { x: 2, y: 4 }));
  add(g, line('M372 846C398 904 436 928 482 928C528 928 566 902 588 846', NIGHT, 22, { opacity: 0.2, transform: 'translate(0 9)' }), line('M372 846C398 904 436 928 482 928C528 928 566 902 588 846', TEE.light, 21), line('M380 862C406 916 440 938 482 938C524 938 560 914 582 860', TEE.deep, 3, { 'stroke-dasharray': '3 7', 'stroke-linecap': 'butt' }));
  // Apron: neck straps, bib, dried paint.
  add(g, card('M352 836L376 836L402 992L374 990Z', APRON.shade, { x: 4, y: 6 }), card('M610 836L586 836L560 992L588 990Z', APRON.deep, { x: 4, y: 6 }), card(APRON_D, APRON.base, { x: 6, y: 12 }));
  const a = el('g', { 'clip-path': clip(svg, APRON_D) });
  add(a, fill('M570 970L560 1090C590 1140 594 1200 590 1260H690V970Z', APRON.shade), fill('M350 1090C410 1112 540 1112 612 1090L616 1104C540 1128 410 1128 344 1104Z', APRON.shade));
  add(a, fill('M398 1040C404 1016 446 1020 456 1034C470 1030 484 1046 470 1058C462 1078 442 1066 430 1072C408 1076 392 1058 398 1040Z', PAINT.red), fill('M432 1066h13v44q-6 12 -13 0Z', PAINT.red), fill('M408 1038Q420 1024 442 1032Q424 1034 414 1044Z', '#E2786A'));
  add(a, fill('M506 1026C520 1010 548 1018 548 1036C552 1052 526 1062 514 1052C500 1050 498 1036 506 1026Z', PAINT.teal), oval(494, 1074, 9, 7, PAINT.teal), oval(524, 1080, 5, 5, PAINT.ochre), line('M384 1012L416 1006M380 1024L400 1020', PAINT.ochre, 7), oval(480, 1016, 5, 4, PAINT.red), oval(556, 1076, 6, 5, PAINT.red));
  add(g, a, line('M372 996Q480 1014 588 996', APRON.deep, 3, { 'stroke-dasharray': '9 7', 'stroke-linecap': 'butt' }));
  for (const [x, y] of [[388, 992], [574, 992]]) add(g, oval(x + 1, y + 3, 9, 9, NIGHT, { opacity: 0.25 }), oval(x, y, 9, 9, '#A9853F'), oval(x - 2, y - 2, 4, 4, '#E8CB7C'));
}

function drawEar(g, flip, o) {
  const e = el('g', flip ? { transform: 'translate(960 0) scale(-1 1)' } : {});
  add(e, card('M318 446C288 420 254 440 258 490C262 536 286 572 322 562Z', SKIN.base, { x: 0, y: 5, o: 0.24 }));
  const fold = el('g', flip && o.ear === 'mirrored' ? { transform: 'translate(574 0) scale(-1 1)' } : {});
  add(fold, fill('M308 468C288 452 272 472 276 498C280 526 292 542 308 542C296 522 294 494 308 468Z', SKIN.shade), line('M304 460C282 448 266 470 271 502', SKIN.deep, 4.5));
  add(e, fold);
  if (!flip && o.ear === 'piercing') add(e, oval(292, 557, 6, 6, '#E2B04A'));
  add(g, e);
}

function drawEye(svg, g, s, o, x) {
  const cx = 480 + s * 86;
  const cy = 488 + (s > 0 ? -2 : 3);
  const tired = o.eyes === 'tired';
  const away = x.mood === 'annoyed';
  const eye = el('g', { class: `rig-eye rig-eye-${s < 0 ? 'l' : 'r'}`, transform: `translate(${cx} ${cy})` });
  const face = el('g', s > 0 ? { transform: 'scale(-1 1)' } : {});
  const WHITE = 'M-54 12C-46 -24 -24 -42 6 -42C36 -41 50 -18 53 14C40 36 20 43 -6 42C-30 41 -46 32 -54 12Z';
  // Two nights without sleep: three stepped sheets under the eye.
  add(face, fill('M-68 2C-60 -44 -20 -62 14 -58C48 -54 64 -24 62 20C52 78 14 92 -14 88C-46 82 -68 48 -68 2Z', SKIN.shade, { opacity: 0.75 }));
  add(face, fill('M-60 16C-44 48 30 54 58 18C52 68 18 78 -10 75C-40 71 -58 48 -60 16Z', SKIN.tired, { opacity: 0.62 }));
  add(face, fill('M-54 22C-36 52 28 56 54 24C44 58 14 64 -8 62C-32 60 -48 44 -54 22Z', '#5E4055', { opacity: 0.6 }), line('M-40 72C-20 86 14 88 34 74', SKIN.deep, 3.5, { opacity: 0.7 }));
  add(face, fill(WHITE, tired ? '#F2C9BC' : '#F8F0DF'));
  add(eye, face);
  const inner = el('g', { 'clip-path': clip(svg, s < 0 ? WHITE : 'M54 12C46 -24 24 -42 -6 -42C-36 -41 -50 -18 -53 14C-40 36 -20 43 6 42C30 41 46 32 54 12Z') });
  if (tired) add(inner, line('M-52 12L-38 9L-31 14M-46 26L-34 22M-28 38L-23 30M52 12L39 8L32 13M46 26L35 22M27 38L22 31', '#BC3F49', 3.2));
  const look = away ? { x: -1, y: -0.5 } : x.lookAt;
  const lx = Math.max(-1, Math.min(1, look?.x || 0)) * 15;
  const ly = Math.max(-1, Math.min(1, look?.y || 0)) * 7;
  const iris = el('g', { class: 'rig-iris', transform: `translate(${lx - s * 3} ${ly + 5})` });
  add(iris, oval(0, 0, 29, 31, '#20202A'), oval(0, 1, 24.5, 26.5, '#5A6266'), fill('M-23 6C-18 30 18 30 23 6C16 16 -16 16 -23 6Z', '#8B9489'), fill('M-15 18C-8 27 8 27 15 18C8 22 -8 22 -15 18Z', '#B9B796'));
  add(iris, line('M-20 -3l7 1M20 -3l-7 1M-17 12l6 -3M17 12l-6 -3', '#3D4549', 2.4), oval(0, 0, 11, 12.5, '#100F18'));
  // Same booth lamp as everybody, seen as a bare window.
  if (o.eyeHighlight !== 'none') add(iris, add(el('g', { class: 'rig-highlight' }), fill('M3 -7L19 -9L21 7L5 8Z', '#FFFEF8'), line('M11.500 -8L13 7.500', '#5A6266', 2)), oval(-10, 14, 4.5, 3.5, '#FFF3DF'));
  add(inner, iris);
  // Heavy lids, never level. They only lift when he looks past you.
  const y = away ? (s < 0 ? -28 : -34) : (s < 0 ? -3 : -27);
  const e = s * 4;
  add(inner, fill(`M-60 -60H60V${y + 14 - e}Q0 ${y - 6} -60 ${y + 14 + e}Z`, NIGHT, { opacity: 0.3 }), fill(`M-60 -60H60V${y + 6 - e}Q0 ${y - 14} -60 ${y + 6 + e}Z`, '#A87460'), line('M-44 -24Q0 -44 44 -24', SKIN.deep, 3.5, { opacity: away ? 0 : 0.8 }));
  add(eye, inner);
  const lash = el('g', { 'clip-path': clip(svg, 'M-72 -70H72V60H-72Z') });
  add(lash, line(`M-52 ${y + 8 + e}Q0 ${y - 13} 52 ${y + 8 - e}`, '#1B1620', 8), line(s < 0 ? `M-51 ${y + 8 + e}l-13 7M-42 ${y + 4 + e}l-13 2` : `M51 ${y + 8 - e}l13 7M42 ${y + 4 - e}l13 2`, '#1B1620', 4.5));
  add(eye, lash);
  const lid = el('g', { class: `rig-lid rig-lid-${s < 0 ? 'l' : 'r'}`, opacity: x.blink ? 1 : 0 });
  add(lid, oval(0, 0, 60, 47, '#A87460'), line('M-50 14Q0 38 50 14', '#1B1620', 8), line(s < 0 ? 'M-46 17l-12 9' : 'M46 17l12 9', '#1B1620', 4.5));
  add(eye, lid);
  add(g, eye);
  // Brows nobody combed: thick, inner ends up, one lower than the other.
  const brow = el('g', { transform: `translate(${cx} ${(s < 0 ? 416 : 402) - (away ? 8 : 0)}) scale(${-s} 1) rotate(5)` });
  add(brow, fill('M-62 17Q-48 0 -30 -4L-26 1Q-10 -12 10 -13L14 -8Q32 -16 50 -5L46 9C16 5 -18 8 -62 17Z', HAIR.dark), line('M-34 4L-20 -1M-2 1L14 -4', HAIR.light, 3));
  add(g, brow);
}

function drawMouth(g, o, x) {
  const m = el('g', { class: 'rig-mouth' });
  if (o.teeth || x.talking || x.mood === 'smile') {
    const w = o.teeth === 'uniform' ? 82 : 68;
    const [l, r] = [484 - w, 484 + w];
    const inside = `M${l + 8} 636C450 630 520 622 ${r - 8} 618C${r - 14} 654 520 672 482 672C444 672 ${l + 14} 660 ${l + 8} 636Z`;
    add(m, fill(`M${l} 634C${l + 40} 622 456 616 474 614Q484 620 496 612C520 610 ${r - 30} 612 ${r} 612C${r - 6} 662 524 684 482 684C440 684 ${l + 8} 668 ${l} 634Z`, '#94504E'), fill(inside, '#3E1C29'));
    add(m, fill(`M${l + 9} 636C450 630 520 622 ${r - 9} 618L${r - 15} 640C522 650 446 656 ${l + 18} 654Z`, o.teeth === 'white' ? '#FFFFFF' : '#EFE1BF'));
    const n = o.teeth === 'uniform' ? 13 : 6;
    const step = (w * 2 - 30) / n;
    add(m, line(Array.from({ length: n - 1 }, (_, i) => { const q = l + 15 + step * (i + 1); const y = 634 - (q - l) * 0.1; return `M${q} ${y}V${y + 18}`; }).join(''), '#B9A47C', 2.2));
    add(m, line(`M${l - 9} 630Q${l - 5} 638 ${l + 4} 638M${r + 7} 604Q${r + 6} 612 ${r - 3} 615`, SKIN.deep, 4.5));
  } else if (x.mood === 'drop') {
    add(m, line('M430 638Q482 632 536 638', '#6E3438', 6), line('M456 658Q482 664 508 658', SKIN.shade, 6));
  } else {
    // Lips he has been biting: thin, crooked, one corner left behind.
    add(m, fill('M446 640C470 646 506 642 526 634C516 662 462 668 446 640Z', '#B8736A'), fill('M422 640C446 628 462 624 474 623Q484 629 494 621C512 619 530 621 550 626C520 640 456 648 422 640Z', '#94504E'));
    add(m, line('M418 643C452 646 508 640 553 624', '#54252F', 5.5), line('M410 636Q412 646 422 648M557 614Q560 622 554 630', SKIN.deep, 4.5), line('M460 680Q482 687 506 678', SKIN.shade, 6));
  }
  add(g, m);
}

function drawBrushInHair(g) {
  const b = el('g', { transform: 'translate(612 232) rotate(-31)' });
  add(b, card('M-40 -7L92 -9V9L-40 7Z', '#C98B4A', { x: 3, y: 9 }), fill('M-40 1L92 2V9L-40 7Z', '#96602F'), card('M88 -12H122V12H88Z', '#AEB9BF', { x: 3, y: 9 }), fill('M88 3H122V12H88Z', '#7F8C96'), line('M98 -12V12M112 -12V12', '#7F8C96', 2.6));
  add(b, card('M122 -13C146 -20 162 -14 190 2C164 16 144 20 122 13Z', PAINT.red, { x: 3, y: 9 }), fill('M122 4C146 10 164 10 190 2C164 16 144 20 122 13Z', PAINT.redDark), line('M128 -7Q148 -11 166 -4', '#E2786A', 4));
  add(g, b);
}

function drawHead(svg, g, o, x) {
  drawEar(g, false, o);
  drawEar(g, true, o);
  add(g, card(FACE, SKIN.base, { x: 4, y: 13, o: 0.32 }));
  const f = el('g', { 'clip-path': clip(svg, FACE) });
  add(f, fill('M622 190C648 340 652 470 592 584C560 650 520 696 466 730H690V190Z', SKIN.shade, { opacity: 0.6 }), fill('M650 330C652 480 636 580 576 658C552 692 530 710 504 730H690V330Z', SKIN.deep, { opacity: 0.36 }));
  // Hollow cheeks.
  add(f, fill('M318 556C346 578 376 598 392 640C398 662 402 684 410 704L340 660Z', SKIN.shade, { opacity: 0.8 }), fill('M642 556C616 578 588 598 574 640C568 662 562 684 552 704L624 660Z', SKIN.deep, { opacity: 0.42 }));
  add(f, fill('M290 190H670V420L632 392L604 440L566 388L520 446L486 396L446 452L408 392L366 444L332 398L290 430Z', SKIN.deep, { opacity: 0.44 }));
  add(g, f);
  // Paint he forgot on his cheek, in the wrong place for a tear.
  add(g, fill('M344 580C356 570 384 572 392 582C384 592 358 598 346 592Z', PAINT.teal), line('M352 602Q366 606 380 600', PAINT.teal, 5), line('M352 580Q364 575 378 578', '#83B5BD', 3));
  // Long nose, slightly off centre.
  add(g, fill('M472 476C466 518 458 548 462 566L480 566C480 540 480 506 484 476Z', SKIN.light), fill('M486 500C492 532 510 556 508 572C500 588 470 590 452 574C474 576 490 566 486 500Z', SKIN.deep, { opacity: 0.82 }), oval(470, 565, 8, 5.500, '#F8DDBB'));
  add(g, line('M452 470q-3 -14 2 -26M508 466q4 -12 0 -24', SKIN.deep, 3.500, { opacity: 0.7 }));
  const eyes = el('g', { class: 'rig-eyes' });
  drawEye(svg, eyes, -1, o, x);
  drawEye(svg, eyes, 1, o, x);
  add(g, eyes);
  drawMouth(g, o, x);

  drawBrushInHair(g);
  // Hair: one torn cap, then locks that each go their own way.
  const CAP = 'M290 452C262 300 310 150 480 142C650 150 698 300 670 452C662 412 654 380 640 340Q560 366 480 336Q400 366 320 340C306 380 298 412 290 452Z';
  add(g, card(CAP, HAIR.base, { x: 0, y: 8, o: 0.2 }));
  const hc = el('g', { 'clip-path': clip(svg, CAP) });
  add(hc, fill('M600 130C664 220 676 340 660 470H720V130Z', HAIR.dark), fill('M282 330C280 230 330 170 410 146C344 200 322 260 318 340Z', HAIR.light));
  add(g, hc);
  const L = [
    [336, 200, 262, 356, 40, -26, HAIR.base], [620, 200, 706, 344, 42, 26, HAIR.dark], [360, 176, 278, 270, 34, -26, HAIR.base], [604, 176, 690, 252, 34, 24, HAIR.dark],
    [330, 230, 312, 470, 34, -14, HAIR.dark], [634, 230, 652, 462, 34, 14, HAIR.deep],
    [596, 190, 634, 424, 44, 20, HAIR.dark], [376, 186, 330, 420, 44, -16, HAIR.base], [560, 176, 604, 372, 46, 20, HAIR.base], [410, 172, 372, 410, 46, -10, HAIR.dark],
    [528, 166, 566, 436, 44, 20, '#3E3B4C'], [446, 166, 424, 372, 46, -12, HAIR.base], [484, 160, 462, 462, 42, 40, '#3E3B4C'], [428, 160, 352, 356, 34, -18, '#3E3B4C'], [506, 164, 524, 366, 30, 26, HAIR.base],
  ];
  // Loose tufts on the crown.
  for (const [a, b, c, d, w, q, color] of [[440, 178, 384, 104, 40, 18, HAIR.base], [500, 170, 540, 92, 40, -20, HAIR.base], [560, 184, 626, 132, 36, -10, HAIR.dark], [380, 194, 306, 152, 36, 10, HAIR.base], [470, 172, 462, 82, 32, 16, '#3E3B4C']]) add(g, fill(lock(a, b, c, d, w, q), color));
  for (const [a, b, c, d, w, q, color] of L) add(g, fill(lock(a, b, c, d, w, q), NIGHT, { opacity: 0.26, transform: 'translate(4 9)' }), fill(lock(a, b, c, d, w, q), color));
  for (const [a, b, c, d, w, q] of [[372, 226, 346, 334, 9, -12], [418, 210, 396, 330, 10, -8], [490, 204, 484, 350, 10, 18], [542, 206, 562, 336, 10, 14], [588, 220, 610, 318, 8, 12], [322, 252, 290, 326, 7, -8]]) add(g, fill(lock(a, b, c, d, w, q), HAIR.light));
  add(g, line('M448 214Q440 250 446 288M520 214Q534 252 532 292', HAIR.sheen, 4));
}

/** Thin, bony closed hand. Origin is where the thumb pinches. */
function drawGrip(o, arm = true) {
  const g = el('g', { class: 'rig-hand' });
  const edge = SKIN.deep;
  if (arm) add(g, card('M-24 84C-30 130 -36 190 -40 270H54C54 200 52 140 58 80Z', SKIN.base, { x: 5, y: 6 }), fill('M26 92C30 150 30 200 28 270H54C54 200 52 140 58 80Z', SKIN.shade));
  add(g, card('M-42 14C-50 50 -44 92 -22 110C6 122 46 118 62 96C76 70 74 24 58 0C28 -16 -18 -12 -42 14Z', SKIN.base, { x: 5, y: 8 }));
  [[-2, 76], [24, 84], [50, 80], [74, 66]].forEach(([y, len], i) => {
    const d = `M${64 - len} ${y}Q${68 - len / 2} ${y - 6} ${66 - i * 3} ${y + 2}`;
    add(g, line(d, edge, 27, { transform: 'translate(0 4)' }), line(d, i > 1 ? '#CF9C76' : SKIN.base, 25), line(`M${72 - len} ${y - 7}Q${68 - len / 2} ${y - 11} 50 ${y - 7}`, SKIN.light, 3.500, { opacity: 0.8 }));
    if (o.hand === 'extraJoint') add(g, line(`M${84 - len} ${y - 8}v15M${104 - len} ${y - 9}v16M${124 - len} ${y - 9}v16`, edge, 3.400));
  });
  if (o.hand === 'paint') add(g, fill('M-4 -10C16 -20 50 -12 58 4C52 20 34 14 22 22C6 24 -10 8 -4 -10Z', PAINT.red), oval(38, 52, 17, 8, PAINT.red), oval(4, 76, 9, 6, PAINT.ochre), oval(48, 80, 9, 5, PAINT.teal));
  if (o.hand === 'soil') add(g, oval(18, 74, 26, 9, '#5C3E2C', { opacity: 0.88 }), oval(40, 24, 15, 6, '#5C3E2C', { opacity: 0.85 }), oval(-6, 2, 8, 5, '#5C3E2C', { opacity: 0.85 }));
  const thumb = 'M-48 62C-60 34 -56 -8 -42 -46C-33 -62 -10 -58 -10 -36C-11 -8 -12 22 -16 48C-22 72 -42 76 -48 62Z';
  add(g, fill(thumb, NIGHT, { opacity: 0.26, transform: 'translate(6 6)' }), fill(thumb, SKIN.base), fill('M-16 -50C-8 -44 -10 -22 -10 -14C-12 10 -14 34 -16 48C-20 60 -27 66 -34 67C-22 40 -20 -14 -16 -50Z', SKIN.shade));
  add(g, fill('M-39 -38C-34 -52 -20 -50 -19 -36L-22 -18C-28 -12 -36 -14 -39 -20Z', '#E6B79B'), line('M-36 -42Q-29 -48 -22 -40', '#4F5A66', 4), line('M-44 4Q-33 10 -22 4', edge, 3));
  return g;
}

/** Black bag, held up by its neck. Something round presses from inside; it stays still. */
function drawBag(o) {
  const g = el('g', { class: 'rig-prop', transform: 'translate(176 896)' });
  const tube = el('g', { transform: 'translate(-26 -40) rotate(-15)' });
  add(tube, card('M-23 30L-27 -92H27L23 30Z', CREAM, { x: 5, y: 8 }), fill('M9 -92H27L23 30H9Z', '#CFC3A8'), fill('M-25 -66H25.500L24 -14H-24Z', PAINT.red), fill('M9 -66H25.500L24 -14H9Z', PAINT.redDark), card('M-29 -104H29V-90H-29Z', '#BFC7C9', { x: 3, y: 4 }), line('M-20 -97H20', '#8996A0', 3));
  // The label is a colour dot, not a brand or a number.
  add(tube, oval(-5, -40, 11, 11, CREAM), oval(-5, -40, 6, 6, PAINT.red));
  const brush = el('g', { transform: 'translate(34 -30) rotate(13)' });
  add(brush, card('M-6 40L-7 -90H7L6 40Z', '#C98B4A', { x: 5, y: 8 }), fill('M1 40V-90H7L6 40Z', '#96602F'), fill('M-9 -118H9V-88H-9Z', '#AEB9BF'), fill('M2 -118H9V-88H2Z', '#7F8C96'), card('M-10 -118C-15 -140 -8 -158 2 -176C12 -156 15 -138 10 -118Z', PAINT.teal, { x: 4, y: 7 }), fill('M2 -176C12 -156 15 -138 10 -118H3C8 -140 6 -158 2 -176Z', '#326876'));
  add(g, brush, tube);
  add(g, card('M-26 20L-74 -44L-44 -42L-32 -72L-10 -46L10 -76L26 -46L62 -58L30 20Z', BAG.base, { x: 5, y: 8 }), line('M-20 10L-44 -30M-4 10L-8 -36M14 10L24 -34', BAG.light, 4));
  const d = 'M-24 50C-58 96 -104 132 -114 208C-122 280 -112 340 -98 390H112C126 344 128 300 124 262C150 246 150 204 118 194C106 140 62 100 30 50Z';
  add(g, card(d, BAG.base, { x: 8, y: 12, o: 0.34 }));
  add(g, fill('M30 50C62 100 106 140 118 194C150 204 150 246 124 262C128 300 126 344 112 390H52C74 300 76 180 30 50Z', BAG.dark));
  add(g, fill('M-20 60C-48 110 -84 150 -92 214C-74 176 -44 138 -14 110Z', BAG.light), fill('M-94 246C-96 290 -90 340 -82 380H-66C-78 336 -84 290 -94 246Z', BAG.light), fill('M4 70C16 130 14 190 -6 246C36 206 40 130 12 66Z', BAG.light, { opacity: 0.7 }));
  add(g, line('M-82 196C-74 172 -54 152 -38 138M104 206Q126 210 124 232', BAG.glint, 5), line('M-12 66C-28 120 -46 160 -50 210M22 66C48 120 66 150 74 190M78 244Q98 268 122 262M-30 280Q-10 300 24 296', BAG.dark, 4.500));
  add(g, add(el('g', { transform: 'translate(2 -2) rotate(4) scale(-1 1)' }), drawGrip(o, false)));
  return g;
}

function drawHeld(o, slip) {
  const g = el('g', { class: 'rig-held' });
  const c = el('g', { transform: 'translate(786 1010) rotate(9)' });
  if (slip) {
    add(c, card('M-84 -200H60V20L48 8L36 20L24 8L12 20L0 8L-12 20L-24 8L-36 20L-48 8L-60 20L-72 8L-84 20Z', '#FFF9EA', { x: 7, y: 10 }), line('M-62 -166H36M-62 -136H20M-62 -106H36M-62 -76H4M-62 -46H28', '#7C8078', 6));
  } else {
    add(c, card('M-118 -136Q-118 -146 -108 -146H96Q106 -146 106 -136V-10Q106 0 96 0H-108Q-118 0 -118 -10Z', '#C6D8CB', { x: 7, y: 11, edge: '#8FA79A' }), fill('M-118 -136Q-118 -146 -108 -146H96Q106 -146 106 -136V-116H-118Z', '#5F8584'));
    add(c, fill('M-102 -104H-38V-22H-102Z', '#8FA9B0'), fill('M-94 -22C-92 -42 -48 -42 -46 -22Z', TEE.base), oval(-70, -62, 13, 17, SKIN.base), fill('M-88 -62L-92 -74L-84 -78L-86 -90L-76 -88L-70 -98L-62 -88L-52 -90L-54 -78L-48 -72L-54 -60L-58 -72L-66 -66L-70 -74L-78 -66L-82 -72Z', HAIR.base), line('M-78 -60h5M-67 -60h5M-74 -51l8 -1', '#3A2A30', 2.4));
    add(c, line('M-22 -94H84M-22 -74H60M-22 -54H76', '#54706B', 6), el('rect', { x: 52, y: -44, width: 34, height: 26, rx: 4, fill: '#D9B24C' }), line('M-104 -131H-30', CREAM, 5), line('M-114 -138H98', '#FFF8EB', 2.4, { opacity: 0.6 }));
    add(c, fill('M84 -8Q94 -18 106 -14V-10Q106 0 96 0H86Z', PAINT.ochre));
  }
  return add(g, c, add(el('g', { transform: 'translate(800 1030) rotate(3)' }), drawGrip(o)));
}

export function renderMuek(o, x) {
  const photo = x.crop === 'photo';
  const away = x.mood === 'annoyed' && !photo;
  const svg = el('svg', { viewBox: photo ? '144 -10 680 856' : '0 -40 960 1240', class: `rig rig-muek${x.frozen ? ' is-frozen' : ''}${o.blink === 'async' ? ' blink-async' : ''}${photo ? ' is-photo' : ''}`, 'data-mood': x.mood || 'neutral', role: 'img', 'aria-label': 'ผู้มาติดต่อหน้าป้อม' });
  if (photo) add(svg, el('rect', { x: 144, y: -10, width: 680, height: 856, fill: '#A9BDB5' }), fill('M144 600L824 512V846H144Z', '#93AAA3'));
  const g = el('g', { class: 'rig-root' });
  // Head hangs forward between the shoulders; when inspected he looks past you, up at the building.
  const pose = photo ? 'translate(0 24)' : away ? 'translate(-14 88) rotate(-9 480 720)' : 'translate(4 104) rotate(6 480 720)';
  const ghost = el('g', { class: 'rig-ghost', fill: NIGHT, opacity: photo ? 0.16 : 0.42, transform: 'translate(480 1240) skewX(11) scale(1 1.09) translate(-480 -1240)' });
  add(ghost, el('path', { d: TORSO }), add(el('g', { transform: 'translate(0 84)' }), el('path', { d: BACK }), el('path', { d: FACE }), el('path', { d: 'M420 690H540V860H420Z' })));
  const back = el('g', { transform: pose });
  add(back, card(BACK, HAIR.dark, { x: 7, y: 12 }));
  const body = el('g', { class: 'rig-body' });
  drawBody(svg, body, o);
  const head = el('g', { class: 'rig-head' });
  const tilt = el('g', { transform: pose });
  drawHead(svg, tilt, o, x);
  add(g, ghost, back, body, add(head, tilt));
  if (!photo && x.hold !== 'none') add(g, drawBag(o), drawHeld(o, x.hold === 'slip'));
  return add(svg, g);
}

/* ---------- Close-ups: 320 x 240 ---------- */

function zoomEyes(svg, g, o) {
  const head = el('g', { class: 'is-frozen', transform: 'translate(160 126) scale(0.78) translate(-480 -496)' });
  add(g, el('rect', { width: 320, height: 240, fill: '#40536A' }));
  add(head, fill(BACK, HAIR.dark));
  drawHead(svg, head, o, {});
  add(g, head);
}

function zoomTeeth(svg, g, o) {
  add(g, el('rect', { width: 320, height: 240, fill: SKIN.base }), fill('M250 0C262 90 240 176 170 240H320V0Z', SKIN.shade, { opacity: 0.6 }), fill('M294 0C300 100 280 180 226 240H320V0Z', SKIN.deep, { opacity: 0.35 }));
  add(g, fill('M0 30C24 62 40 120 38 178C40 206 52 226 66 240H0Z', SKIN.shade, { opacity: 0.8 }));
  add(g, fill('M12 12C30 0 74 2 84 16C70 32 30 38 14 30Z', PAINT.teal), line('M22 48Q44 54 66 44', PAINT.teal, 7), line('M26 14Q44 7 64 12', '#83B5BD', 4));
  add(g, fill('M146 0H166L162 28Q152 36 142 26Z', SKIN.light), fill('M166 0C174 18 188 26 184 36C172 50 144 50 126 34C152 40 168 28 166 0Z', SKIN.deep, { opacity: 0.82 }), fill('M148 52H168L170 68Q160 74 148 68Z', SKIN.shade, { opacity: 0.6 }));
  // Thin bitten lips, higher on one side.
  const lip = 'M42 112C84 102 120 90 146 86Q160 93 176 83C206 78 244 78 280 82C274 162 226 206 162 208C100 208 52 172 42 112Z';
  const inside = 'M56 116C100 108 130 104 160 103C194 99 232 92 266 92C256 156 214 192 162 194C108 194 68 164 56 116Z';
  add(g, card(lip, '#94504E', { x: 0, y: 7, o: 0.22 }), fill('M78 170C102 196 132 202 162 202C198 200 228 190 252 158C234 198 202 208 162 208C122 208 94 196 78 170Z', '#B8736A'), fill(inside, '#3E1C29'));
  const c = el('g', { 'clip-path': clip(svg, inside) });
  add(c, fill('M98 184C118 158 148 158 162 166C176 156 206 152 228 176C210 206 116 208 98 184Z', '#B25B60'), line('M162 170V190', '#8C4149', 3));
  const slope = (q) => 113 - (q - 56) * 0.105;
  if (o.teeth === 'uniform') {
    // Too many, all the same, both rows closed edge to edge.
    for (let i = 0; i < 17; i++) {
      const q = 62 + i * 11.7;
      const y = slope(q) - 3;
      const h = 27 - Math.pow((i - 8) / 8, 2) * 9;
      add(c, el('rect', { x: q, y, width: 10.9, height: h, rx: 2, fill: '#F1E4C6' }), el('rect', { x: q, y: y + h + 1, width: 10.9, height: h, rx: 2, fill: '#DCCDAA' }));
    }
  } else {
    const tone = o.teeth === 'white' ? ['#FFFFFF', '#EFF7F8', '#BFD9DD'] : ['#EFDDB2', '#E5CF9C', '#C4A974'];
    // Coffee and no sleep: worn, one tooth turned.
    const W = [17, 18, 20, 23, 26, 23, 21, 21, 18, 17];
    const H = [21, 27, 34, 30, 37, 39, 31, 34, 27, 20];
    let q = 56;
    W.forEach((w, i) => {
      const y = slope(q + w / 2) - 6;
      const b = y + H[i];
      const t = el('g', i === 3 ? { transform: `rotate(7 ${q + w / 2} ${y})` } : {});
      add(t, card(`M${q + 1} ${y}H${q + w - 1}L${q + w} ${b - 7}Q${q + w} ${b} ${q + w - 7} ${b}H${q + 6}Q${q} ${b} ${q} ${b - 6}Z`, tone[i % 2], { x: 1, y: 3, o: 0.32 }), line(`M${q + w - 2.4} ${y + 5}V${b - 7}`, tone[2], 2));
      if (o.teeth === 'white' && i > 2 && i < 7) add(t, line(`M${q + 5} ${y + 11}v9`, '#A9D3DA', 3));
      add(c, t);
      q += w + 0.6;
    });
  }
  add(g, c, line('M31 104Q35 117 48 118M289 72Q288 84 276 87', SKIN.deep, 5), line('M72 108Q108 100 134 94M190 86Q220 84 246 84', '#B8736A', 3), line('M108 206l-3 -9M206 200l2 -10', '#6E3438', 3), line('M132 227Q160 234 190 224', SKIN.shade, 6));
}

function zoomHands(svg, g, o) {
  const extra = o.hand === 'extraJoint';
  add(g, el('rect', { width: 320, height: 240, fill: '#40536A' }), fill('M0 190L320 164V240H0Z', '#334459'));
  // Long thin fingers: [x, y, turn, length, base half width, tip half width].
  const F = [[128, 152, -16, 84, 11.500, 8.500], [148, 145, -5, extra ? 128 : 96, 12, 9], [169, 146, 5, 90, 11.500, 8.500], [187, 155, 18, 70, 10.500, 8]];
  const shape = ([, , , n, a, b]) => `M${-a} 14C${-a} ${-n * 0.24} ${-b - 3} ${-n * 0.3} ${-b - 2.500} ${-n * 0.36}C${-b} ${-n * 0.5} ${-b - 2} ${-n * 0.62} ${-b} ${b - n}Q${-b} ${-n} 0 ${-n}Q${b} ${-n} ${b} ${b - n}C${b + 2} ${-n * 0.62} ${b} ${-n * 0.5} ${b + 2.500} ${-n * 0.36}C${b + 3} ${-n * 0.3} ${a} ${-n * 0.24} ${a} 14Z`;
  const palm = 'M116 148C117 136 130 134 141 137H180C193 138 200 146 199 162C198 188 192 200 187 216L190 262H130L130 218C118 198 113 172 116 148Z';
  const thumb = 'M122 202C102 190 84 168 72 142C67 127 82 119 91 131C102 147 114 158 128 166L142 202Z';
  for (const d of [palm, thumb]) add(g, fill(d, NIGHT, { opacity: 0.34, transform: 'translate(8 9)' }));
  F.forEach((f) => add(g, fill(shape(f), NIGHT, { opacity: 0.34, transform: `translate(${f[0] + 8} ${f[1] + 9}) rotate(${f[2]})` })));
  F.forEach((f, i) => {
    const [x, y, turn, n, a, b] = f;
    const s = el('g', { transform: `translate(${x} ${y}) rotate(${turn})` });
    add(s, fill(shape(f), SKIN.deep, { transform: 'translate(1.600 1.500)' }), fill(shape(f), i === 3 ? '#CF9C76' : SKIN.base));
    add(s, fill(`M${b * 0.4} ${2 - n}Q${b} ${1 - n} ${b} ${b - n}C${b + 2} ${-n * 0.62} ${b} ${-n * 0.5} ${b + 2.500} ${-n * 0.36}L${a} 14H${a * 0.5}Z`, SKIN.shade, { opacity: 0.6 }), oval(-1.500, 11 - n, b * 0.55, 6.500, SKIN.light));
    for (const k of extra && i === 1 ? [0.24, 0.5, 0.75] : [0.35, 0.68]) add(s, line(`M${-b + 1} ${-n * k}Q0 ${-n * k + 3} ${b - 1} ${-n * k}M${-b + 3} ${-n * k + 5}H${b - 3}`, SKIN.deep, 2.200));
    if (o.hand === 'soil') add(s, line(`M${-b + 2} ${8 - n}Q0 ${-n - 1} ${b - 2} ${8 - n}`, '#4E3425', 5));
    if (o.hand === 'paint' && i < 3) add(s, fill(`M${-b} ${b - n}Q${-b} ${-n} 0 ${-n}Q${b} ${-n} ${b} ${b - n}L${b} ${16 - n + i * 3}Q2 ${24 - n} ${-b} ${18 - n}Z`, i === 2 ? PAINT.teal : PAINT.red));
    add(g, s);
  });
  add(g, fill(thumb, SKIN.deep, { transform: 'translate(1 2.500)' }), fill(thumb, SKIN.base), fill(palm, SKIN.base), fill('M184 139C196 142 200 150 199 162C198 188 192 200 187 216L190 262H164C168 220 186 186 184 139Z', SKIN.shade, { opacity: 0.6 }));
  add(g, fill('M120 166C138 168 150 182 149 202C146 216 132 218 126 210C118 198 114 178 120 166Z', SKIN.light, { opacity: 0.75 }), oval(82, 138, 4.500, 7.500, SKIN.light, { transform: 'rotate(-30 82 138)' }));
  add(g, line('M121 166C142 170 154 190 147 218M125 164Q152 164 182 184M138 152Q160 168 197 158', SKIN.deep, 3), line('M94 154l9 -8M131 230Q158 236 187 228', SKIN.deep, 2.400), line('M150 262V240M168 262V238', SKIN.shade, 4));
  if (o.hand === 'paint') {
    // Red, but plainly paint: brush streaks, other colours, a lit wet edge.
    add(g, fill('M134 172L190 160L194 168L172 174L192 176L190 184L160 186L178 191L174 198L138 196L148 188L130 186Z', PAINT.red), line('M144 176L176 168', '#E2786A', 3), line('M134 208L160 212M138 217L156 220', PAINT.ochre, 5), oval(184, 206, 6, 4, PAINT.teal), oval(126, 190, 5, 7, PAINT.teal));
  }
  if (o.hand === 'soil') {
    add(g, fill('M132 186Q150 168 182 180Q190 196 172 208Q140 214 132 186Z', '#5C3E2C', { opacity: 0.88 }));
    for (const [cx, cy] of [[126, 176], [190, 168], [150, 156], [178, 220], [88, 148]]) add(g, oval(cx, cy, 4, 3, '#5C3E2C'));
  }
}

function zoomEarsNeck(svg, g, o) {
  add(g, el('rect', { width: 320, height: 240, fill: '#40536A' }));
  add(g, fill('M0 0H130V96L106 168L92 124L70 150L58 108L30 132L22 88L0 104Z', HAIR.deep));
  const NECK = 'M30 244V226L112 196L120 90H232L228 194L310 226V244Z';
  add(g, card(NECK, SKIN.base, { x: 6, y: 5 }), fill('M118 118Q170 168 232 138L229 176Q172 196 116 156Z', SKIN.deep, { opacity: 0.62 }), fill('M230 150L228 194L310 226V244H196C212 210 218 184 218 160Z', SKIN.shade));
  add(g, line('M200 170Q194 196 176 222M146 176Q148 196 160 218', SKIN.shade, 6), line('M108 206Q136 202 154 216', SKIN.deep, 3, { opacity: 0.7 }));
  // Longer, bonier jaw than the others.
  const jaw = 'M88 0H330V74Q286 122 230 138Q176 146 140 114Q114 84 104 48Z';
  add(g, card(jaw, SKIN.base, { x: 2, y: 8 }));
  add(g, add(el('g', { 'clip-path': clip(svg, jaw) }), fill('M330 44Q286 108 216 124Q174 126 140 98L150 160H330Z', SKIN.shade, { opacity: 0.6 }), fill('M214 0C214 40 232 76 262 100C284 84 300 60 306 0Z', SKIN.shade, { opacity: 0.6 }), fill('M286 8C300 0 330 0 330 14C318 26 296 28 286 20Z', PAINT.teal)));
  add(g, card('M0 0H156L150 40L136 18L130 62L114 34L104 92L88 58L74 118L56 74L34 106L24 62L0 80Z', HAIR.base, { x: 3, y: 6, o: 0.28 }), fill('M30 0H46L54 64L38 40Z', HAIR.light), fill('M84 0H98L102 60L92 40Z', HAIR.light), line('M66 0L74 80M118 0L118 30', HAIR.deep, 4));
  // The C of the ear opens toward the face; the mirrored one opens toward the hair.
  const ear = el('g', o.ear === 'mirrored' ? { transform: 'translate(276 0) scale(-1 1)' } : {});
  add(ear, card('M158 30Q142 4 121 16Q102 34 114 62Q119 90 137 99Q154 103 155 82L160 66Z', SKIN.base, { x: 3, y: 6, edge: SKIN.shade }));
  add(ear, fill('M154 40Q138 22 125 34Q117 49 127 67Q137 81 149 74Z', SKIN.shade), line('M154 33Q137 13 122 29Q112 46 124 70', SKIN.deep, 4.500), line('M148 43Q135 37 133 51Q134 62 141 66', SKIN.deep, 3), oval(146, 59, 5, 7, '#623A35'), fill('M161 47Q147 51 150 60Q152 68 160 68Z', SKIN.base), line('M117 37Q112 52 121 72', SKIN.light, 3));
  add(g, ear);
  if (o.ear === 'piercing') add(g, oval(142, 88, 10, 8, '#B9505A', { opacity: 0.6 }), oval(142, 87, 5.500, 5.500, '#E2B04A'), oval(140.500, 85.200, 1.700, 1.700, '#FFF8EB'));
  if (o.neck === 'seam') {
    // The neck is a second sheet that does not quite line up; one corner lifts.
    add(g, fill('M108 184Q170 214 231 182L229 194Q172 222 112 196Z', NIGHT, { opacity: 0.35 }), fill('M106 190Q168 220 224 188L228 200Q172 226 110 204Z', SKIN.light), line('M106 190Q168 220 224 188', SKIN.deep, 2.400), card('M200 199L226 186L222 207Z', CREAM, { x: 2, y: 4 }));
  }
  if (o.neck === 'plaster') {
    const p = el('g', { transform: 'rotate(-14 170 184)' });
    add(p, card('M140 173Q133 173 133 184Q133 195 140 195H202Q209 195 209 184Q209 173 202 173Z', '#EBD3AE', { x: 2, y: 4, edge: '#B98F63' }), fill('M158 174H184V194H158Z', '#F8E6C8'));
    for (const q of [142, 149, 193, 200]) add(p, oval(q, 180, 1.500, 1.500, '#A87C50'), oval(q, 188, 1.500, 1.500, '#A87C50'));
    add(g, p);
  }
  add(g, line('M20 226Q92 236 118 262M322 226Q250 236 224 262', TEE.light, 24), fill('M0 228L30 236L96 262H0ZM340 228L310 236L246 262H340Z', TEE.base), line('M26 240Q84 248 104 262M314 240Q258 248 238 262', TEE.deep, 2.600, { 'stroke-dasharray': '3 6', 'stroke-linecap': 'butt' }));
}

const ZOOM = { eyes: zoomEyes, teeth: zoomTeeth, hands: zoomHands, ears_neck: zoomEarsNeck };

export function zoomMuek(zone, svg, g, o) {
  (ZOOM[zone] || zoomEyes)(svg, g, o);
}
