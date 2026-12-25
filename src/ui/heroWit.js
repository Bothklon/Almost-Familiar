/**
 * วิทย์ (403): wears a suit every night and carries proof that he is human. Hand-drawn like heroNamwan.js,
 * same frame (960 x 1240), same layer classes and options. No filter, blur or gradient.
 * Small irises, sweat, raised brow and the childhood photo are his normal look, never a clue.
 */
import { el, add, fill, line, oval, CREAM } from './svgRig.js';
import { card, clip } from './heroNamwan.js';

const NIGHT = '#0B1222';
const SKIN = { base: '#CE9869', light: '#E3B688', shade: '#AC764E', deep: '#7D4938' };
const HAIR = { base: '#2C2B34', dark: '#1D1C25', deep: '#131219', light: '#4A4B5E', sheen: '#74788F' };
const SUIT = { base: '#36466A', shade: '#29365A', deep: '#1D2746', light: '#4C5F86', edge: '#6B7EA3' };
const SHIRT = { base: '#F6F0E1', shade: '#CDD0D2', deep: '#98A1AE' };
const TIE = { base: '#9C3F46', shade: '#742D39', light: '#C1656A' };
const BRASS = { base: '#C99A3F', light: '#EBCB7C', deep: '#8A6428' };
const PAINT = { red: '#C8463C', teal: '#4D8E9C', ochre: '#D9B24C' };
const SOIL = '#553726';
const INKY = '#17141D';

const FACE = 'M310 400C308 270 370 196 480 196C590 196 652 270 650 400L648 556C647 606 640 640 616 670L570 716C556 729 540 734 522 734H438C420 734 404 729 390 716L344 670C320 640 313 606 312 556Z';
const BACK = 'M296 452C270 260 346 138 492 134C634 138 694 262 664 452Z';
const TORSO = 'M412 836C364 858 270 852 208 878C160 900 146 990 140 1260H820C814 990 800 900 752 878C690 852 596 858 548 836Z';
const SWEEP = 'M384 262C380 178 440 122 536 126C650 132 704 236 672 452L648 440C652 384 642 338 620 304C560 322 452 314 384 262Z';
const SIDE = 'M384 262C352 286 334 322 326 366L314 446L290 440C262 304 306 170 420 138C392 172 380 216 384 262Z';

function drawBody(svg, g, o) {
  add(g, card(TORSO, SUIT.base, { x: 8, y: 12 }));
  const t = el('g', { 'clip-path': clip(svg, TORSO) });
  add(t, fill('M700 840C672 960 690 1100 668 1260H830V840Z', SUIT.shade), fill('M772 860C744 980 756 1120 740 1260H830V860Z', SUIT.deep));
  add(t, fill('M150 1000C166 930 188 896 246 874C214 930 202 1010 198 1120C184 1080 170 1040 150 1000Z', SUIT.light), line('M262 900C246 980 250 1080 262 1190M694 900C706 980 704 1060 696 1130', SUIT.deep, 5));
  add(t, fill('M300 1120C340 1150 380 1160 420 1156C376 1176 330 1170 296 1150Z', SUIT.shade));
  add(g, t);
  // Neck, squeezed by a collar one size too small.
  add(g, fill('M404 660H556V850L480 900L404 850Z', SKIN.base), fill('M404 700H556V778C520 806 440 804 404 766Z', SKIN.deep, { opacity: 0.68 }), fill('M528 780L556 776V850L500 888C518 856 526 820 528 780Z', SKIN.shade));
  add(g, fill('M470 796L490 794L496 822Q482 832 468 824Z', SKIN.light, { opacity: 0.7 }), line('M466 826Q482 836 498 824', SKIN.deep, 4, { opacity: 0.7 }));
  if (o.neck === 'seam') add(g, line('M405 802Q480 838 555 798', SKIN.deep, 5), line('M406 808Q480 844 555 804', SKIN.light, 3));
  if (o.neck === 'plaster') add(g, card('M494 796L548 780L556 808L502 824Z', '#EBD3AE', { x: 2, y: 4 }));
  // Shirt front.
  add(g, fill('M396 846L480 880L564 846L584 930L486 1190H474L376 930Z', SHIRT.base), fill('M500 880L564 846L584 930L486 1190L494 1020Z', SHIRT.shade), line('M392 960L424 1044M400 930L440 1040', SHIRT.shade, 6));
  // Tie, knotted hard.
  const TIE_D = 'M462 916H502L530 1120L484 1210L434 1120Z';
  add(g, card(TIE_D, TIE.base, { x: 7, y: 8 }));
  const st = el('g', { 'clip-path': clip(svg, TIE_D) });
  add(st, fill('M490 910H510L540 1120L484 1220L496 1100Z', TIE.shade));
  for (let y = 960; y < 1240; y += 46) add(st, line(`M420 ${y + 34}L548 ${y - 34}`, TIE.light, 7));
  add(g, st);
  add(g, card('M446 862Q480 874 516 862L506 922Q482 932 460 922Z', TIE.base, { x: 4, y: 7 }), fill('M492 868L516 862L506 922L486 928Z', TIE.shade), line('M466 878Q470 896 474 912', TIE.light, 5));
  add(g, card('M444 1064H520V1078H444Z', BRASS.base, { x: 3, y: 5 }), line('M449 1067H506', BRASS.light, 3));
  // Collar wings.
  add(g, card('M402 812L394 846L424 934L468 870L404 838Z', SHIRT.base, { x: 4, y: 8 }), card('M558 812L566 846L540 934L494 870L556 838Z', '#E3E1D8', { x: 4, y: 8 }), line('M408 858L428 916L454 878M552 858L537 916L508 878', SHIRT.deep, 2.6, { 'stroke-dasharray': '7 6', 'stroke-linecap': 'butt' }));
  // Lapels: notched, stitched, buttoned shut.
  add(g, card('M396 838L346 872L306 1000L364 1006L338 1042L470 1216L480 1194L398 960L380 880Z', SUIT.light, { x: 6, y: 10 }), card('M564 838L614 872L654 1000L596 1006L622 1042L490 1216L480 1194L562 960L580 880Z', SUIT.base, { x: 6, y: 10, edge: SUIT.light }));
  add(g, fill('M396 838L380 880L398 960L480 1194L474 1208L382 966L362 880Z', SUIT.base), fill('M564 838L580 880L562 960L480 1194L488 1206L582 966L600 880Z', SUIT.shade));
  add(g, line('M348 886L318 992L372 998M352 1046L462 1190', SUIT.edge, 2.8, { 'stroke-dasharray': '8 7', 'stroke-linecap': 'butt' }), line('M612 886L642 992L588 998M608 1046L498 1190', SUIT.edge, 2.8, { 'stroke-dasharray': '8 7', 'stroke-linecap': 'butt' }), line('M481 1206V1260', SUIT.deep, 5));
  // Three keys, one for each lock on his door.
  const keys = el('g', { transform: 'translate(-6 -64)' });
  add(g, keys);
  add(keys, card('M590 1096L692 1084L695 1110L593 1122Z', SUIT.shade, { x: 3, y: 5, edge: SUIT.edge }));
  add(keys, line('M640 1096V1132', BRASS.deep, 6), oval(640, 1144, 17, 17, BRASS.base), oval(640, 1144, 10, 10, SUIT.shade));
  for (const [turn, len, tone] of [[26, 62, BRASS.deep], [-4, 70, BRASS.base], [-32, 58, '#AEB7BF']]) {
    const k = el('g', { transform: `translate(640 1156) rotate(${turn})` });
    add(k, card(`M-13 0Q-15 -10 0 -10Q15 -10 13 0L11 18H5V${len}H-5V18H-11Z`, tone, { x: 3, y: 5 }), fill(`M5 ${len - 22}h9v7h-9ZM5 ${len - 9}h12v7h-12Z`, tone), oval(0, 0, 4, 4, SUIT.deep));
    add(keys, k);
  }
}

function drawEar(g, flip, o) {
  const e = el('g', flip ? { transform: 'translate(960 0) scale(-1 1)' } : {});
  add(e, card('M322 442C296 416 256 424 256 474C256 526 284 578 324 570Z', SKIN.base, { x: 0, y: 5, o: 0.24 }));
  const fold = el('g', flip && o.ear === 'mirrored' ? { transform: 'translate(574 0) scale(-1 1)' } : {});
  add(fold, fill('M310 462C286 444 270 466 276 496C280 528 292 548 310 546C298 524 296 494 310 462Z', SKIN.shade), line('M306 450C280 436 264 462 270 504', SKIN.deep, 4.5));
  add(e, fold);
  if (!flip && o.ear === 'piercing') add(e, oval(292, 562, 6, 6, '#E2B04A'));
  add(g, e);
}

function drawEye(svg, g, s, o, x) {
  const cx = 480 + s * 88;
  const cy = 492;
  const tired = o.eyes === 'tired';
  const close = x.mood === 'annoyed';
  const eye = el('g', { class: `rig-eye rig-eye-${s < 0 ? 'l' : 'r'}`, transform: `translate(${cx} ${cy})` });
  const W = s < 0 ? 'M-56 6C-44 -22 -18 -40 8 -39C34 -37 48 -14 55 12C38 32 14 39 -10 37C-34 35 -48 22 -56 6Z' : 'M56 6C44 -22 18 -40 -8 -39C-34 -37 -48 -14 -55 12C-38 32 -14 39 10 37C34 35 48 22 56 6Z';
  add(eye, oval(0, 4, 66, 52, SKIN.shade, { opacity: 0.55 }), line('M-42 52Q0 66 42 50', SKIN.deep, 3.5, { opacity: 0.55 }));
  add(eye, fill(W, tired ? '#F2C9BC' : '#FBF5E7'));
  const inner = el('g', { 'clip-path': clip(svg, W) });
  if (tired) add(inner, line('M-54 8L-39 7L-31 13M-46 24L-33 20M-26 36L-21 27M54 8L40 7L32 12M46 24L34 20M26 36L21 28', '#BC3F49', 3.2));
  const lx = Math.max(-1, Math.min(1, x.lookAt?.x || 0)) * 17;
  const ly = Math.max(-1, Math.min(1, x.lookAt?.y || 0)) * 7;
  // Irises too small for the whites: he has not blinked at you yet.
  const iris = el('g', { class: 'rig-iris', transform: `translate(${lx - s * 4} ${ly})` });
  add(iris, oval(0, 0, 23, 24, INKY), oval(0, 0.5, 19.5, 20.5, '#6B4630'), fill('M-18 5C-14 25 14 25 18 5C12 13 -12 13 -18 5Z', '#A06C3F'), fill('M-11 14C-6 21 6 21 11 14C6 17 -6 17 -11 14Z', '#D09A56'), line('M-16 -3l5 1M16 -3l-5 1', '#3F271C', 2.4), oval(0, 0, 8.5, 9.5, '#0D0B11'));
  if (o.eyeHighlight !== 'none') add(iris, add(el('g', { class: 'rig-highlight' }), fill('M1 -13L16 -14.500L17.500 -1L2.500 0Z', '#FFFEF8'), line('M9 -14L10.500 -0.500M1.500 -7L17 -8', '#5B4436', 1.8)), oval(-8, 10, 3.8, 3, '#FFF3DF'));
  add(inner, iris);
  const squint = close && s < 0;
  const y = squint ? -10 : -32;
  add(inner, fill(`M-64 -60H64V${y + 14}Q0 ${y - 4} -64 ${y + 14}Z`, NIGHT, { opacity: 0.28 }), fill(`M-64 -60H64V${y + 6}Q0 ${y - 12} -64 ${y + 6}Z`, '#965F43'));
  if (squint) add(inner, fill('M-64 60H64V22Q0 8 -64 24Z', '#965F43'), line('M-54 23Q0 9 54 21', SKIN.deep, 4));
  add(eye, inner);
  add(eye, line(squint ? 'M-55 -1Q0 -18 54 2' : s < 0 ? 'M-57 6C-44 -22 -18 -40 8 -39C34 -37 48 -14 55 12' : 'M57 6C44 -22 18 -40 -8 -39C-34 -37 -48 -14 -55 12', INKY, 8), line(s < 0 ? 'M-55 6l-13 -2M-47 -10l-11 -6' : 'M55 6l13 -2M47 -10l11 -6', INKY, 5));
  if (!squint) add(eye, line(s < 0 ? 'M-46 -40Q-10 -62 40 -44' : 'M46 -44Q10 -66 -40 -46', SKIN.deep, 3.5, { opacity: 0.75 }));
  const lid = el('g', { class: `rig-lid rig-lid-${s < 0 ? 'l' : 'r'}`, opacity: x.blink ? 1 : 0 });
  add(lid, oval(0, 0, 60, 45, '#965F43'), line('M-52 12Q0 34 52 12', INKY, 8), line(s < 0 ? 'M-48 16l-12 7' : 'M48 16l12 7', INKY, 5));
  add(eye, lid);
  add(g, eye);
  // One brow presses down, the other asks for your papers.
  const brow = s < 0 ? (close ? 'translate(392 442) rotate(13)' : 'translate(392 428) rotate(10)') : `translate(570 ${close ? 398 : 408}) rotate(-6)`;
  const b = el('g', { transform: brow });
  add(b, fill(s < 0 ? 'M-66 -2L-44 -17L56 -13L62 10L-34 4Z' : 'M-62 12L-56 -11L26 -20L66 10L28 1Z', HAIR.dark), line(s < 0 ? 'M-38 -9L38 -6' : 'M-42 -4L22 -11', HAIR.light, 3.5));
  add(g, b);
}

function drawMouth(g, o, x) {
  const m = el('g', { class: 'rig-mouth' });
  if (o.teeth || x.talking || x.mood === 'smile') {
    // Not a smile: teeth shown because you asked to see them.
    const w = o.teeth === 'uniform' ? 84 : 70;
    const [l, r] = [480 - w, 480 + w];
    add(m, fill(`M${l} 628Q${l + 4} 616 ${l + 22} 616H${r - 22}Q${r - 4} 616 ${r} 628L${r - 6} 666Q${r - 12} 680 ${r - 30} 680H${l + 30}Q${l + 12} 680 ${l + 6} 666Z`, '#8A4A45'), fill(`M${l + 10} 630Q${l + 12} 625 ${l + 24} 625H${r - 24}Q${r - 12} 625 ${r - 10} 630L${r - 15} 664Q${r - 20} 671 ${r - 32} 671H${l + 32}Q${l + 20} 671 ${l + 15} 664Z`, '#35171F'));
    add(m, fill(`M${l + 13} 627H${r - 13}L${r - 16} 648H${l + 16}ZM${l + 18} 652H${r - 18}L${r - 23} 667H${l + 23}Z`, o.teeth === 'white' ? '#FFFFFF' : '#EFE3C6'));
    const n = o.teeth === 'uniform' ? 14 : 7;
    const step = (w * 2 - 32) / n;
    add(m, line(Array.from({ length: n - 1 }, (_, i) => `M${l + 16 + step * (i + 1)} 629V647M${l + 16 + step * (i + 1)} 653V665`).join(''), '#AE9C7B', 2.2));
    add(m, line(`M${l - 12} 616Q${l - 16} 640 ${l - 6} 662M${r + 12} 616Q${r + 16} 640 ${r + 6} 662`, SKIN.deep, 4.5));
  } else {
    const d = x.mood === 'drop' ? 'M424 646Q480 636 536 646' : 'M414 640C432 634 446 644 464 640S500 632 516 638S538 646 548 638';
    add(m, fill('M424 640Q452 626 474 630Q482 634 490 629Q516 626 540 638Q510 632 482 640Q452 646 424 640Z', '#8A4A45'), fill('M440 646Q482 640 526 645Q506 662 480 662Q456 662 440 646Z', '#B0705F'));
    add(m, line(d, '#431D24', 6), line('M406 630Q402 642 410 652M556 628Q562 640 553 650', SKIN.deep, 4.5), line('M448 682Q482 674 514 682', SKIN.shade, 6));
  }
  add(g, m);
}

const strand = (d, w, c) => line(d, c, w);

function drawHead(svg, g, o, x) {
  drawEar(g, false, o);
  drawEar(g, true, o);
  add(g, card(FACE, SKIN.base, { x: 4, y: 13, o: 0.32 }));
  const f = el('g', { 'clip-path': clip(svg, FACE) });
  add(f, fill('M612 190C640 340 640 480 614 580C592 652 546 694 480 734H700V190Z', SKIN.shade, { opacity: 0.6 }), fill('M648 330C646 500 640 590 596 660C570 698 548 716 524 734H700V330Z', SKIN.deep, { opacity: 0.36 }));
  add(f, fill('M300 560C326 580 344 612 352 676L300 650Z', SKIN.shade, { opacity: 0.6 }), fill('M300 190H670V400L646 372C640 350 634 334 620 318C560 338 452 330 388 280C358 300 342 330 334 372L300 420Z', SKIN.deep, { opacity: 0.4 }));
  add(f, line('M404 372Q440 362 470 370M500 362Q536 350 572 356M420 394Q446 388 466 393', SKIN.deep, 3.5, { opacity: 0.55 }), line('M468 454Q474 438 468 420M492 450Q488 434 496 418', SKIN.deep, 4.5, { opacity: 0.8 }));
  add(f, fill('M356 646L392 700L440 716L388 712Z', SKIN.light, { opacity: 0.6 }));
  add(g, f);
  // Straight, heavy nose.
  add(g, fill('M466 470L456 560L468 578H486L484 470Z', SKIN.light), fill('M488 480L496 540L520 572Q518 590 498 588Q478 598 460 588Q444 588 442 574Q466 582 490 574Z', SKIN.deep, { opacity: 0.8 }), oval(472, 572, 9, 6, '#F1CDA2'));
  add(g, line('M414 588Q398 602 396 622M544 586Q562 600 564 620', SKIN.deep, 4, { opacity: 0.6 }));
  const eyes = el('g', { class: 'rig-eyes' });
  drawEye(svg, eyes, -1, o, x);
  drawEye(svg, eyes, 1, o, x);
  add(g, eyes);
  drawMouth(g, o, x);
  // Sweat, cut from pale paper.
  for (const [sx, sy, k] of [[338, 396, 1], [630, 560, 0.85], [616, 384, 0.7]]) {
    const d = el('g', { transform: `translate(${sx} ${sy}) scale(${k})` });
    add(d, card('M0 -20C10 -4 14 4 12 13C9 25 -9 25 -12 13C-14 4 -10 -4 0 -20Z', '#BFDCDD', { x: 2, y: 4 }), fill('M0 -20C10 -4 14 4 12 13C10 21 4 23 -1 22C8 12 6 -4 0 -20Z', '#8FB8C0'), line('M-6 6Q-7 12 -3 15', '#F7FFFF', 3));
    add(g, d);
  }
  drawHair(svg, g);
}

function drawHair(svg, g) {
  // Combed flat from a ruler-straight part.
  for (const [d, c] of [['M414 160C420 112 444 92 474 86C456 104 452 130 458 160Z', HAIR.base], ['M450 160C460 118 484 104 510 104C492 116 488 136 492 160Z', HAIR.dark]]) add(g, fill(d, NIGHT, { opacity: 0.25, transform: 'translate(4 8)' }), fill(d, c));
  add(g, card(SIDE, HAIR.dark, { x: 3, y: 8, o: 0.26 }));
  const a = el('g', { 'clip-path': clip(svg, SIDE) });
  add(a, strand('M398 160C330 200 306 300 304 440M392 200C346 240 326 310 318 400', 8, HAIR.base), strand('M372 178C326 214 306 270 302 330', 5, HAIR.light));
  add(g, a, card(SWEEP, HAIR.base, { x: 3, y: 10, o: 0.28 }));
  const b = el('g', { 'clip-path': clip(svg, SWEEP) });
  add(b, fill('M384 262C452 314 560 322 620 304C642 338 652 384 648 440L620 440C620 390 610 350 594 330C530 330 440 320 376 280Z', HAIR.dark), fill('M600 130C672 190 690 300 664 452H720V130Z', HAIR.dark));
  add(b, strand('M386 246C450 290 556 300 632 280M388 226C456 262 566 268 648 330M392 204C470 232 590 232 662 380M404 178C490 190 610 200 676 350', 6, HAIR.deep));
  add(b, strand('M392 238C452 274 540 284 604 272M396 214C466 246 560 246 626 286', 7, HAIR.light), strand('M412 188C480 206 560 208 616 240M440 160C500 162 566 174 612 204', 9, HAIR.light), strand('M430 196C480 210 524 214 560 220M462 158C500 158 530 164 556 172', 4, HAIR.sheen));
  add(g, b, line('M385 260C382 214 396 170 424 140', SKIN.shade, 6), line('M383 258C381 214 394 174 420 144', SKIN.light, 2.5));
  // The strands that got away.
  for (const [d, c] of [['M436 236C486 290 488 358 436 398C456 352 446 296 436 236Z', HAIR.base], ['M464 244C512 292 520 344 494 380C494 340 484 294 464 244Z', HAIR.dark]]) add(g, fill(d, NIGHT, { opacity: 0.25, transform: 'translate(4 8)' }), fill(d, c));
  add(g, line('M459 284Q474 334 454 370', HAIR.light, 4));
}

/** Square, tidy closed hand in a shirt cuff and suit sleeve. Origin is where the thumb pinches. */
function drawGrip(o, flip = false) {
  const g = el('g', { class: 'rig-hand' });
  const edge = SKIN.deep;
  add(g, card('M-44 128L-60 290H78L70 122Z', flip ? SUIT.base : SUIT.shade, { x: 6, y: 6, edge: SUIT.light }), fill('M34 126L40 290H78L70 122Z', SUIT.deep), card('M-40 98L-46 134Q14 150 72 128L66 92Z', SHIRT.base, { x: 3, y: 6 }), fill('M34 100L38 142Q58 138 72 128L66 92Z', SHIRT.shade), oval(-26, 122, 5, 5, BRASS.base));
  add(g, card('M-46 10C-54 48 -48 92 -30 110C4 120 50 116 66 98C80 72 80 22 62 -2C30 -16 -20 -14 -46 10Z', SKIN.base, { x: 5, y: 8 }));
  [[-4, 80], [24, 84], [51, 80], [77, 70]].forEach(([y, len], i) => {
    const d = `M${66 - len} ${y}Q${70 - len / 2} ${y - 4} ${68 - i * 2} ${y + 1}`;
    add(g, line(d, edge, 28, { transform: 'translate(0 4)' }), line(d, i > 1 ? '#BC855A' : SKIN.base, 26), line(`M${74 - len} ${y - 8}Q${70 - len / 2} ${y - 11} 52 ${y - 8}`, SKIN.light, 3.5, { opacity: 0.8 }));
    if (o.hand === 'extraJoint') add(g, line(`M${84 - len} ${y - 8}v15M${104 - len} ${y - 9}v16M${124 - len} ${y - 9}v16`, edge, 3.4));
  });
  if (o.hand === 'paint') add(g, fill('M-4 -12C16 -22 52 -14 60 2C54 18 34 12 22 20C6 22 -10 6 -4 -12Z', PAINT.red), oval(38, 52, 17, 8, PAINT.red), oval(4, 78, 9, 6, PAINT.ochre), oval(48, 80, 9, 5, PAINT.teal));
  if (o.hand === 'soil') add(g, oval(18, 76, 26, 9, SOIL, { opacity: 0.9 }), oval(40, 24, 15, 6, SOIL, { opacity: 0.88 }), oval(-6, 0, 8, 5, SOIL, { opacity: 0.88 }));
  const thumb = 'M-54 60C-66 32 -62 -8 -50 -44C-40 -62 -12 -60 -9 -38C-8 -8 -10 22 -14 48C-20 72 -46 76 -54 60Z';
  add(g, fill(thumb, NIGHT, { opacity: 0.26, transform: 'translate(6 6)' }), fill(thumb, SKIN.base), fill('M-18 -52C-8 -46 -9 -24 -9 -14C-10 10 -12 34 -14 48C-18 60 -26 66 -36 67C-22 40 -22 -14 -18 -52Z', SKIN.shade));
  add(g, fill('M-46 -38C-42 -54 -22 -54 -20 -38L-22 -20Q-32 -13 -44 -20Z', '#DDA98A'), line('M-42 -43Q-32 -51 -23 -42', '#F6E3CC', 4), line('M-50 6Q-36 12 -24 6', edge, 3));
  return g;
}

/** The same small, serious face for the photo and the ID card. */
function tinyWit(g, tx, ty, k) {
  const h = el('g', { transform: `translate(${tx} ${ty}) scale(${k})` });
  add(h, fill('M-46 62C-44 34 -24 30 0 30C24 30 44 34 46 62Z', SUIT.base), fill('M-13 28H13L0 58Z', SHIRT.base), fill('M-4 34H4L6 56L0 62L-6 56Z', TIE.base), fill('M-9 18H9V33L0 39L-9 33Z', SKIN.shade));
  add(h, oval(-26, 2, 6, 9, SKIN.shade), oval(26, 2, 6, 9, SKIN.shade), fill('M-25 -14C-25 -34 25 -34 25 -14V10L15 26H-15L-25 10Z', SKIN.base));
  add(h, fill('M-28 0C-34 -30 -18 -44 4 -42C26 -40 34 -24 28 0L23 -12C10 -12 -6 -14 -13 -21C-20 -16 -23 -10 -28 0Z', HAIR.base), line('M-13 -22Q-13 -34 -5 -40', SKIN.light, 1.8));
  add(h, oval(-10, 0, 6.5, 5, '#FBF5E7'), oval(11, 0, 6.5, 5, '#FBF5E7'), oval(-10, 0, 2.6, 2.8, INKY), oval(11, 0, 2.6, 2.8, INKY), line('M-18 -9L-4 -6M5 -9L18 -9', HAIR.dark, 3.4), line('M-8 16Q0 14 9 16', '#431D24', 2.4), line('M1 3V10', SKIN.deep, 2));
  add(g, h);
}

function drawProof(o) {
  const g = el('g', { class: 'rig-prop', transform: 'translate(178 1016)' });
  // Certificate: a person's outline and a tick. No readable text.
  const c = el('g', { transform: 'translate(28 -6) rotate(12)' });
  add(c, card('M-74 -262H84V10H-74Z', '#F4ECD6', { x: 7, y: 9, edge: '#C9BD9E' }), fill('M58 -262L84 -236H58Z', '#C9BD9E'), line('M-52 -236H20M-52 -214H52', '#7C8078', 6));
  add(c, line('M20 -194a18 18 0 1 0 0.100 0M-10 -132Q-10 -152 20 -152Q50 -152 50 -132', '#4D7E7B', 6), line('M44 -174L54 -162L74 -190', PAINT.red, 7));
  add(g, c);
  const p = el('g', { transform: 'translate(-22 0) rotate(-9)' });
  add(p, card('M-82 -188H76V14H-82Z', '#FFF9EA', { x: 7, y: 10, edge: '#CDBF9F' }), fill('M-70 -176H64V-46H-70Z', '#9DB4A8'), fill('M-70 -92H64V-46H-70Z', '#7F9A90'));
  tinyWit(p, -3, -108, 1);
  add(p, line('M-70 -176H64', '#FFFFFF', 3, { opacity: 0.6 }), fill('M-26 -200H24V-178H-26Z', '#D9C48C', { opacity: 0.9 }), line('M-60 -26H-14', '#8A8576', 5));
  add(g, p, add(el('g', { transform: 'translate(2 8) rotate(4) scale(-1 1)' }), drawGrip(o, true)));
  return g;
}

function drawHeld(o, slip) {
  const g = el('g', { class: 'rig-held' });
  const c = el('g', { transform: 'translate(782 1008)' });
  if (slip) {
    add(c, card('M-84 -200H60V20L48 8L36 20L24 8L12 20L0 8L-12 20L-24 8L-36 20L-48 8L-60 20L-72 8L-84 20Z', '#FFF9EA', { x: 7, y: 10 }), line('M-62 -166H36M-62 -136H20M-62 -106H36M-62 -76H4M-62 -46H28', '#7C8078', 6));
  } else {
    // Held dead level.
    add(c, card('M-118 -136Q-118 -146 -108 -146H96Q106 -146 106 -136V-10Q106 0 96 0H-108Q-118 0 -118 -10Z', '#C6D8CB', { x: 7, y: 11, edge: '#8FA79A' }), fill('M-118 -136Q-118 -146 -108 -146H96Q106 -146 106 -136V-116H-118Z', '#5F8584'));
    const win = 'M-104 -106H-36V-20H-104Z';
    add(c, fill(win, '#8FA9B0'));
    tinyWit(c, -70, -56, 0.72);
    add(c, line('M-22 -94H84M-22 -74H60M-22 -54H76', '#54706B', 6), el('rect', { x: 52, y: -44, width: 34, height: 26, rx: 4, fill: '#D9B24C' }), line('M-104 -131H-30', CREAM, 5), line('M-114 -138H98', '#FFF8EB', 2.4, { opacity: 0.6 }));
  }
  return add(g, c, add(el('g', { transform: 'translate(798 1032) rotate(2)' }), drawGrip(o)));
}

export function renderWit(o, x) {
  const photo = x.crop === 'photo';
  const close = x.mood === 'annoyed' && !photo;
  const svg = el('svg', { viewBox: photo ? '144 -10 680 856' : '0 -40 960 1240', class: `rig rig-wit${x.frozen ? ' is-frozen' : ''}${o.blink === 'async' ? ' blink-async' : ''}${photo ? ' is-photo' : ''}`, 'data-mood': x.mood || 'neutral', role: 'img', 'aria-label': 'ผู้มาติดต่อหน้าป้อม' });
  if (photo) add(svg, el('rect', { x: 144, y: -10, width: 680, height: 856, fill: '#A9BDB5' }), fill('M144 600L824 512V846H144Z', '#93AAA3'));
  const g = el('g', { class: 'rig-root' });
  // Stands to attention. When inspected he leans in and inspects back.
  const pose = close ? 'translate(488 742) rotate(6) scale(1.09) translate(-480 -700)' : 'translate(0 34)';
  const ghost = el('g', { class: 'rig-ghost', fill: NIGHT, opacity: photo ? 0.16 : 0.34, transform: 'translate(34 22)' });
  add(ghost, el('path', { d: TORSO }), add(el('g', { transform: pose }), el('path', { d: BACK }), el('path', { d: FACE })));
  const back = add(el('g', { transform: pose }), card(BACK, HAIR.dark, { x: 7, y: 10 }));
  const body = el('g', { class: 'rig-body' });
  drawBody(svg, body, o);
  const head = el('g', { class: 'rig-head' });
  const tilt = el('g', { transform: pose });
  drawHead(svg, tilt, o, x);
  add(g, ghost, back, body, add(head, tilt));
  if (!photo && x.hold !== 'none') add(g, drawProof(o), drawHeld(o, x.hold === 'slip'));
  return add(svg, g);
}

/* ---------- Close-ups: 320 x 240 ---------- */

const WALL = '#40536A';

function zoomEyes(svg, g, o) {
  const head = el('g', { class: 'is-frozen', transform: 'translate(160 124) scale(0.78) translate(-480 -486)' });
  add(g, el('rect', { width: 320, height: 240, fill: WALL }));
  add(head, fill(BACK, HAIR.dark));
  drawHead(svg, head, o, {});
  add(g, head);
}

function zoomTeeth(svg, g, o) {
  add(g, el('rect', { width: 320, height: 240, fill: SKIN.base }), fill('M262 0C268 90 262 170 206 240H320V0Z', SKIN.shade, { opacity: 0.6 }), fill('M300 0C302 100 296 180 252 240H320V0Z', SKIN.deep, { opacity: 0.35 }));
  add(g, fill('M142 0H164L166 30Q152 38 138 28Z', SKIN.light), fill('M166 0L196 24Q196 42 174 40Q154 50 134 40Q116 40 114 24Q142 36 172 24Z', SKIN.deep, { opacity: 0.8 }), fill('M146 50H170L174 66Q160 73 143 66Z', SKIN.shade, { opacity: 0.6 }));
  add(g, line('M84 34Q46 64 30 112M232 32Q272 62 290 110', SKIN.deep, 5, { opacity: 0.65 }));
  // Lips pulled back into a stiff rectangle: teeth presented as evidence.
  const lip = 'M42 100Q48 80 78 80Q120 76 146 74Q160 82 176 74Q206 76 246 80Q274 80 280 100L272 172Q264 200 232 202H92Q58 200 50 172Z';
  const inside = 'M56 106Q60 94 82 94H240Q262 94 266 106L258 168Q252 186 230 188H94Q70 186 64 168Z';
  add(g, card(lip, '#8A4A45', { x: 0, y: 7, o: 0.22 }), fill('M54 180Q92 194 160 194Q232 194 268 180Q258 202 232 202H92Q62 200 54 180Z', '#B0705F'), fill(inside, '#35171F'));
  const c = el('g', { 'clip-path': clip(svg, inside) });
  add(c, fill('M50 90H270V101Q160 95 50 101Z', '#A85A5A'), fill('M58 192H264V178Q160 186 58 178Z', '#A85A5A'));
  if (o.teeth === 'uniform') {
    // Too many, all the same, both rows closed edge to edge.
    for (let i = 0; i < 18; i++) add(c, el('rect', { x: 58 + i * 11.45, y: 97, width: 10.7, height: 41, rx: 2, fill: '#F1E4C6' }), el('rect', { x: 58 + i * 11.45, y: 139, width: 10.7, height: 42, rx: 2, fill: '#DCCDAA' }));
  } else {
    const tone = o.teeth === 'white' ? ['#FFFFFF', '#EFF7F8', '#BFD9DD'] : ['#F0E2BE', '#E6D3A8', '#BFA678'];
    const tooth = (q, y, w, h, up, i) => {
      const t = el('g');
      const d = up ? `M${q} ${y}H${q + w}V${y + h - 6}Q${q + w} ${y + h} ${q + w - 6} ${y + h}H${q + 6}Q${q} ${y + h} ${q} ${y + h - 6}Z` : `M${q + 5} ${y}H${q + w - 5}Q${q + w} ${y} ${q + w} ${y + 6}V${y + h}H${q}V${y + 6}Q${q} ${y} ${q + 5} ${y}Z`;
      add(t, card(d, tone[i % 2], { x: 1, y: up ? 3 : 1, o: 0.32 }), line(`M${q + w - 2.6} ${y + 6}V${y + h - 7}`, tone[2], 2));
      if (o.teeth === 'white' && up && i > 1 && i < 6) add(t, line(`M${q + 5} ${y + 9}v11`, '#A9D3DA', 3));
      add(c, t);
    };
    // Lower row first, small and crowded; upper row big, one corner chipped from clenching.
    let q = 74;
    [17, 19, 18, 21, 20, 21, 18, 20, 17].forEach((w, i) => { tooth(q, 150 + (i % 3) * 3, w - 1, 36, false, i); q += w; });
    q = 58;
    [22, 24, 26, 32, 33, 26, 24, 21].forEach((w, i) => { tooth(q, 94, w - 1.2, [36, 40, 46, 49, 48, 43, 45, 36][i], true, i); q += w; });
    add(c, fill('M173 143L186 131L195 143Z', '#35171F'));
  }
  add(g, c, line('M34 84Q24 134 40 184M288 84Q298 134 282 184', SKIN.deep, 5), line('M78 87Q116 83 140 81M184 81Q214 83 240 87', '#B0705F', 3), line('M118 224Q160 214 204 224', SKIN.shade, 7));
}

function zoomHands(svg, g, o) {
  const extra = o.hand === 'extraJoint';
  add(g, el('rect', { width: 320, height: 240, fill: WALL }), fill('M0 190L320 164V240H0Z', '#334459'));
  // Broad palm, blunt square fingers held together straight: [x, y, turn, length, base half, tip half].
  const F = [[122, 140, -9, 74, 13.5, 11.5], [149, 134, -3, extra ? 120 : 84, 14, 12], [176, 135, 3, 78, 13.5, 11.5], [201, 144, 10, 60, 12, 10]];
  const shape = ([, , , n, a, b]) => `M${-a} 14C${-a} ${-n * 0.3} ${-b - 2} ${-n * 0.4} ${-b} ${-n * 0.6}V${9 - n}Q${-b} ${-n} ${9 - b} ${-n}H${b - 9}Q${b} ${-n} ${b} ${9 - n}V${-n * 0.6}C${b + 2} ${-n * 0.4} ${a} ${-n * 0.3} ${a} 14Z`;
  const palm = 'M107 138C108 126 122 122 134 122H192C208 123 216 132 215 150C214 178 206 194 200 212L202 236H118L118 212C108 192 104 164 107 138Z';
  const thumb = 'M114 200C92 186 74 164 64 138C60 120 80 112 90 126C98 142 108 152 124 160L138 200Z';
  for (const d of [palm, thumb]) add(g, fill(d, NIGHT, { opacity: 0.34, transform: 'translate(8 9)' }));
  F.forEach((f) => add(g, fill(shape(f), NIGHT, { opacity: 0.34, transform: `translate(${f[0] + 8} ${f[1] + 9}) rotate(${f[2]})` })));
  F.forEach((f, i) => {
    const [x, y, turn, n, a, b] = f;
    const s = el('g', { transform: `translate(${x} ${y}) rotate(${turn})` });
    add(s, fill(shape(f), SKIN.deep, { transform: 'translate(1.600 1.500)' }), fill(shape(f), i === 3 ? '#BC855A' : SKIN.base));
    add(s, fill(`M${b * 0.4} ${-n}H${b - 9}Q${b} ${-n} ${b} ${9 - n}V${-n * 0.6}L${a} 14H${a * 0.5}Z`, SKIN.shade, { opacity: 0.6 }), oval(-2, 12 - n, b * 0.55, 6.5, SKIN.light));
    for (const k of extra && i === 1 ? [0.22, 0.48, 0.74] : [0.33, 0.66]) add(s, line(`M${-b + 1} ${-n * k}Q0 ${-n * k + 3} ${b - 1} ${-n * k}M${-b + 4} ${-n * k + 5}H${b - 4}`, SKIN.deep, 2.2));
    if (o.hand === 'soil') add(s, line(`M${-b + 3} ${6 - n}Q0 ${-n - 1} ${b - 3} ${6 - n}`, '#4E3425', 5));
    if (o.hand === 'paint' && i < 3) add(s, fill(`M${-b} ${9 - n}Q${-b} ${-n} ${9 - b} ${-n}H${b - 9}Q${b} ${-n} ${b} ${9 - n}V${17 - n + i * 3}Q2 ${25 - n} ${-b} ${19 - n}Z`, i === 2 ? PAINT.teal : PAINT.red));
    add(g, s);
  });
  add(g, fill(thumb, SKIN.deep, { transform: 'translate(1 2.500)' }), fill(thumb, SKIN.base), fill(palm, SKIN.base), fill('M196 122C209 124 216 132 215 150C214 178 206 194 200 212L202 236H172C178 200 198 170 196 122Z', SKIN.shade, { opacity: 0.6 }));
  add(g, fill('M112 158C134 160 148 176 147 198C144 212 126 214 119 206C110 192 107 172 112 158Z', SKIN.light, { opacity: 0.7 }), oval(75, 134, 5, 8, SKIN.light, { transform: 'rotate(-28 75 134)' }));
  // Straight, deliberate palm lines.
  add(g, line('M112 158C140 162 154 184 146 212M116 154L196 172M130 142Q160 154 212 144', SKIN.deep, 3), line('M88 150l10 -8', SKIN.deep, 2.4));
  if (o.hand === 'paint') add(g, fill('M130 168L192 154L198 163L174 169L196 172L193 181L160 182L180 188L176 195L136 193L146 185L126 182Z', PAINT.red), line('M142 172L178 163', '#E2786A', 3), line('M132 203L160 207', PAINT.ochre, 5), oval(190, 200, 6, 4, PAINT.teal), oval(120, 188, 5, 7, PAINT.teal));
  if (o.hand === 'soil') {
    add(g, fill('M130 182Q150 164 186 176Q195 192 176 204Q140 210 130 182Z', SOIL, { opacity: 0.9 }));
    for (const [cx, cy] of [[120, 172], [202, 164], [152, 150], [186, 208], [82, 146]]) add(g, oval(cx, cy, 4, 3, SOIL));
  }
  add(g, card('M108 212Q160 224 212 210L222 246H100Z', SHIRT.base, { x: 3, y: -4 }), fill('M178 218L212 210L222 246H184Z', SHIRT.shade), line('M112 220Q160 231 212 218', SHIRT.deep, 2, { 'stroke-dasharray': '5 5', 'stroke-linecap': 'butt' }), card('M92 230Q160 244 230 228L236 250H86Z', SUIT.base, { x: 2, y: -3, edge: SUIT.light }));
}

function zoomEarsNeck(svg, g, o) {
  add(g, el('rect', { width: 320, height: 240, fill: WALL }));
  add(g, fill('M0 0H140V100C122 134 96 142 70 132L0 118Z', HAIR.deep));
  const NECK = 'M66 244L78 130L108 80H240L236 244Z';
  add(g, card(NECK, SKIN.base, { x: 6, y: 5 }), fill('M92 104Q160 164 239 130L237 162Q166 186 84 134Z', SKIN.deep, { opacity: 0.62 }), fill('M239 138L236 244H198C214 206 220 178 218 150Z', SKIN.shade));
  add(g, line('M130 160Q142 184 172 212', SKIN.shade, 7), fill('M206 176L226 182L222 200L204 196Z', SKIN.light, { opacity: 0.6 }));
  // Square jaw: a hard corner under the ear.
  const jaw = 'M96 0H330V92L262 134Q246 140 226 138L160 124Q134 116 126 94L112 40Z';
  add(g, card(jaw, SKIN.base, { x: 2, y: 8 }));
  add(g, add(el('g', { 'clip-path': clip(svg, jaw) }), fill('M330 60L254 114L168 104L128 92L140 150H330Z', SKIN.shade, { opacity: 0.6 }), line('M270 0Q290 30 292 66', SKIN.deep, 4, { opacity: 0.6 })));
  const drop = el('g', { transform: 'translate(212 60) scale(0.95)' });
  add(drop, card('M0 -20C10 -4 14 4 12 13C9 25 -9 25 -12 13C-14 4 -10 -4 0 -20Z', '#BFDCDD', { x: 2, y: 4 }), fill('M0 -20C10 -4 14 4 12 13C10 21 4 23 -1 22C8 12 6 -4 0 -20Z', '#8FB8C0'), line('M-6 6Q-7 12 -3 15', '#F7FFFF', 3));
  add(g, drop);
  // Clipped short round the ear, comb marks still in it.
  add(g, card('M0 0H172L168 34L156 26Q132 -2 112 22Q100 48 112 78L104 104Q88 122 62 116L0 104Z', HAIR.base, { x: 3, y: 6, o: 0.28 }), line('M96 0Q80 50 84 108M66 0Q50 50 54 106M34 0Q22 50 24 98', HAIR.deep, 4), line('M82 0Q66 46 68 92M20 0Q10 40 12 76', HAIR.light, 5), line('M50 4Q40 40 40 66', HAIR.sheen, 3));
  const ear = el('g', o.ear === 'mirrored' ? { transform: 'translate(272 0) scale(-1 1)' } : {});
  add(ear, card('M160 28Q140 0 117 14Q98 34 111 66Q118 96 138 104Q156 106 156 84L162 66Z', SKIN.base, { x: 3, y: 6, edge: SKIN.shade }));
  add(ear, fill('M155 40Q138 18 122 32Q113 50 124 70Q136 86 149 77Z', SKIN.shade), line('M155 31Q136 10 119 27Q108 46 121 73', SKIN.deep, 4.5), line('M149 43Q134 36 131 52Q133 64 141 68', SKIN.deep, 3), oval(146, 60, 5, 7, '#4F2C27'), fill('M162 47Q147 51 150 61Q152 69 161 69Z', SKIN.base), line('M113 36Q108 53 118 76', SKIN.light, 3));
  add(g, ear);
  if (o.ear === 'piercing') add(g, oval(142, 92, 10, 8, '#A8434B', { opacity: 0.65 }), oval(142, 91, 5.5, 5.5, '#E2B04A'), oval(140.5, 89.2, 1.7, 1.7, '#FFF8EB'));
  if (o.neck === 'seam') add(g, fill('M80 166Q160 202 238 168L237 180Q160 214 78 178Z', NIGHT, { opacity: 0.35 }), fill('M76 170Q160 208 232 174L238 187Q160 220 74 185Z', SKIN.light), line('M76 170Q160 208 232 174', SKIN.deep, 2.4), card('M206 186L234 172L230 194Z', CREAM, { x: 2, y: 4 }));
  if (o.neck === 'plaster') {
    const p = el('g', { transform: 'translate(-8 -4) rotate(-12 170 184)' });
    add(p, card('M140 173Q133 173 133 184Q133 195 140 195H202Q209 195 209 184Q209 173 202 173Z', '#EBD3AE', { x: 2, y: 4, edge: '#B98F63' }), fill('M158 174H184V194H158Z', '#F8E6C8'));
    for (const q of [142, 149, 193, 200]) add(p, oval(q, 180, 1.5, 1.5, '#A87C50'), oval(q, 188, 1.5, 1.5, '#A87C50'));
    add(g, p);
  }
  // Collar and tie sit below everything you came to look at.
  add(g, card('M50 206Q130 238 206 232L196 260H30Z', SHIRT.base, { x: 2, y: -3 }), card('M252 204L214 230L232 260H290Z', '#E3E1D8', { x: 2, y: -3 }), card('M198 226H226L230 260H190Z', TIE.base, { x: 2, y: 2 }), line('M56 216Q130 246 196 241', SHIRT.deep, 2, { 'stroke-dasharray': '6 5', 'stroke-linecap': 'butt' }), fill('M0 214L48 206L110 260H0ZM320 214L262 206L250 260H320Z', SUIT.base), line('M48 208L104 256M262 208L252 256', SUIT.light, 3));
}

const ZOOM = { eyes: zoomEyes, teeth: zoomTeeth, hands: zoomHands, ears_neck: zoomEarsNeck };

export function zoomWit(zone, svg, g, o) {
  (ZOOM[zone] || zoomEyes)(svg, g, o);
}
