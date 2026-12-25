/**
 * น้ำหวาน (302): a hand-drawn figure, not assembled from the shared parts.
 * Drawn at 4x rig units (960 x 1240), same layer classes and same options as renderPortraitSVG.
 * Paper rules as everywhere: opaque sheets and hard shadows, no filter, blur or gradient.
 */
import { el, add, fill, line, oval, INK, CREAM } from './svgRig.js';

const NIGHT = '#0B1222';
const SKIN = { base: '#EFC3A0', light: '#F8D7BA', shade: '#D79C7B', deep: '#B4705A', blush: '#E08F7F' };
const HAIR = { base: '#553036', dark: '#3A2029', deep: '#29161F', light: '#744447', sheen: '#A86C62' };
const CLOTH = { base: '#FBF5E8', shade: '#D9D8D3', deep: '#AFB6BD', fold: '#C4C8CA' };
const RED = { base: '#C94F48', dark: '#8F2F34', light: '#E07A68' };
let serial = 0;

/** Card with a cut edge and a hard shadow. */
export function card(d, color, { x = 5, y = 9, o = 0.28, edge = null, rim = 0 } = {}) {
  const g = el('g');
  if (o) add(g, fill(d, NIGHT, { opacity: o, transform: `translate(${x} ${y})` }));
  if (edge) add(g, fill(d, edge, { transform: 'translate(0 5)' }));
  add(g, fill(d, color));
  if (rim) add(g, line(d, '#FFF8EB', 2.4, { opacity: rim }));
  return g;
}

const FACE = 'M284 410C278 262 362 184 480 184C598 184 682 262 676 410C678 496 668 566 616 632C574 684 520 716 480 716C440 716 386 684 344 632C292 566 282 496 284 410Z';
const BACK = 'M248 440C222 214 330 100 480 98C634 98 738 214 712 440C716 560 764 664 760 800C758 884 732 950 700 1000L660 960L620 1010H340L300 962L258 1002C224 946 202 884 200 800C196 664 244 560 248 440Z';
const CAP = 'M272 462C240 292 296 110 480 106C664 110 720 292 688 462C676 420 660 372 640 330Q560 356 480 330Q400 356 320 330C300 372 284 420 272 462Z';
const BLOUSE = 'M404 838C360 862 302 872 262 900C236 930 236 1010 262 1080L276 1250H684L698 1080C724 1010 724 930 698 900C658 872 600 862 556 838Z';
const SLEEVE = 'M296 884C240 896 204 940 186 1010L166 1092Q220 1134 296 1122L316 1010Z';

export function clip(svg, d) {
  const id = `nw-clip-${(serial += 1)}`;
  add(svg, add(el('clipPath', { id }), el('path', { d })));
  return `url(#${id})`;
}

function drawBody(svg, g, o) {
  // Bare arms behind the sleeves.
  for (const flip of [false, true]) {
    const arm = el('g', flip ? { transform: 'translate(960 0) scale(-1 1)' } : {});
    add(arm, card('M184 1070C176 1140 168 1200 172 1260H290L300 1090Z', SKIN.shade));
    add(g, arm);
  }
  add(g, card(BLOUSE, CLOTH.base, { x: 8, y: 12 }));
  const inside = add(el('g', { 'clip-path': clip(svg, BLOUSE) }),
    // Shadow of the head and hair, then the folds.
    fill('M300 830H680L690 900C640 960 560 984 480 984C400 984 320 960 270 900Z', CLOTH.shade),
    fill('M640 880C616 980 628 1100 600 1250H720V880Z', CLOTH.shade),
    fill('M690 960C666 1040 668 1140 652 1250H730V950Z', CLOTH.deep),
    fill('M282 960C304 1040 300 1120 330 1190C300 1160 278 1120 262 1060Z', CLOTH.fold),
    fill('M420 1040C400 1100 392 1170 396 1250H414C410 1170 414 1110 420 1040Z', CLOTH.fold),
    fill('M556 1020C580 1090 584 1160 576 1250H596C606 1160 592 1080 556 1020Z', CLOTH.deep, { opacity: 0.6 }));
  add(g, inside);
  for (const flip of [false, true]) {
    const s = el('g', flip ? { transform: 'translate(960 0) scale(-1 1)' } : {});
    add(s, card(SLEEVE, flip ? CLOTH.shade : CLOTH.base, { x: flip ? -6 : 6, y: 10 }));
    add(s, fill('M296 890C268 950 262 1040 270 1122L296 1122L316 1010Z', flip ? CLOTH.deep : CLOTH.shade));
    add(s, fill('M236 930C222 980 220 1030 226 1076C234 1030 236 980 252 934Z', flip ? CLOTH.deep : CLOTH.fold, { opacity: 0.75 }));
    add(s, line('M170 1078Q222 1116 298 1106', flip ? '#98A1AA' : CLOTH.deep, 3, { 'stroke-dasharray': '9 7', 'stroke-linecap': 'butt' }));
    add(g, s);
  }
  // Placket, buttons, pocket.
  add(g, fill('M458 930H502V1250H458Z', CLOTH.base), line('M458 940V1250', CLOTH.deep, 3), line('M502 940V1250', CLOTH.fold, 3));
  for (const y of [1002, 1096, 1190]) add(g, oval(482, y + 4, 12, 12, NIGHT, { opacity: 0.25 }), oval(480, y, 12, 12, '#AEB9BF'), oval(478, y - 2, 8, 8, '#DCE4E4'), oval(477, y, 1.8, 1.8, '#6E7C86'), oval(483, y, 1.8, 1.8, '#6E7C86'));

  // Neck, its shadow and collarbones.
  add(g, fill('M428 660H534V800C536 838 566 852 590 866L482 962L370 866C396 852 426 838 428 800Z', SKIN.base));
  add(g, fill('M428 690H534V782C510 808 452 800 428 752Z', SKIN.deep, { opacity: 0.75 }), fill('M534 780V800C536 838 566 852 590 866L520 928C530 880 520 830 534 780Z', SKIN.shade));
  add(g, line('M410 872Q440 868 462 886M552 872Q524 868 504 886', SKIN.deep, 4, { opacity: 0.75 }), line('M452 812Q458 846 470 866', SKIN.shade, 5));
  if (o.neck === 'seam') add(g, line('M428 792Q480 832 534 788', SKIN.deep, 5), line('M429 798Q480 838 534 794', SKIN.light, 3));
  if (o.neck === 'plaster') add(g, card('M478 762L536 744L544 774L486 792Z', '#E9C79C', { x: 2, y: 4 }));
  // Collar: two folded flaps with a stitched edge.
  add(g, card('M398 822L372 850L336 902L420 996L482 946L390 852Z', CLOTH.base, { x: 5, y: 12, o: 0.32 }), fill('M398 822L390 852L482 946L470 956L374 856Z', CLOTH.fold));
  add(g, card('M562 822L588 850L624 902L540 996L478 946L570 852Z', '#EDEAE0', { x: 5, y: 12, o: 0.32 }), fill('M562 822L570 852L478 946L490 956L586 856Z', CLOTH.deep));
  add(g, line('M348 902L420 982L468 944', CLOTH.deep, 2.6, { 'stroke-dasharray': '8 6', 'stroke-linecap': 'butt' }), line('M612 902L540 982L492 944', '#98A1AA', 2.6, { 'stroke-dasharray': '8 6', 'stroke-linecap': 'butt' }));
  // University pin.
  add(g, el('g', { transform: 'translate(-22 16)' }));
  add(g.lastChild, card('M604 1010L622 996L640 1010L634 1036L622 1050L610 1036Z', '#C99A3B', { x: 3, y: 5 }), fill('M612 1012L622 1005L632 1012L628 1031L622 1038L616 1031Z', RED.dark), fill('M604 1010L622 996L626 1000L609 1014Z', '#F0D183'));
}

/** Long locks that fall in front of the shoulders, behind the ears. */
function drawFrontLocks(g) {
  for (const flip of [false, true]) {
    const s = el('g', flip ? { transform: 'translate(960 0) scale(-1 1)' } : {});
    const lift = flip ? -5 : 5;
    add(s, card('M262 470C226 600 206 720 222 838C232 912 268 958 258 1040C306 1000 332 930 324 852C316 760 296 660 312 560Z', HAIR.dark, { x: lift, y: 12, o: 0.3 }));
    add(s, card('M268 480C240 610 226 720 244 820C258 894 296 930 300 1000C334 940 342 880 330 806C316 730 300 640 312 560Z', HAIR.base, { x: lift, y: 8, o: 0.25 }));
    add(s, fill('M262 560C244 650 240 740 256 814C264 852 280 880 290 912C288 870 280 840 274 806C262 730 262 640 272 570Z', HAIR.light));
    add(s, line('M292 590C288 680 300 760 312 826C318 866 316 900 308 934', HAIR.dark, 5), line('M250 860C258 900 268 930 266 976', HAIR.deep, 4));
    add(g, s);
  }
}

function drawEar(g, flip, o) {
  const mirrored = flip && o.ear === 'mirrored';
  const e = el('g', flip ? { transform: 'translate(960 0) scale(-1 1)' } : {});
  add(e, card('M296 448C268 426 240 448 246 492C250 534 270 566 298 560Z', SKIN.base, { x: 0, y: 5, o: 0.22 }));
  const fold = el('g', mirrored ? { transform: 'translate(542 0) scale(-1 1)' } : {});
  add(fold, fill('M290 468C270 456 258 474 262 498C266 524 276 540 290 540C278 520 276 494 290 468Z', SKIN.shade), line('M286 462C266 452 254 472 258 500', SKIN.deep, 4));
  add(e, fold);
  if (!flip) add(e, oval(276, 556, 5.5, 5.5, o.ear === 'piercing' ? '#E2B04A' : 'none'));
  add(g, e);
}

function drawEye(svg, g, s, o, x) {
  const cx = 480 + s * 98;
  const cy = 502 + (s > 0 ? 2 : 0);
  const tired = o.eyes === 'tired';
  const lean = x.mood === 'annoyed';
  // Outer corner is on the -x side; the right eye mirrors this group, not the light in it.
  const eye = el('g', { class: `rig-eye rig-eye-${s < 0 ? 'l' : 'r'}`, transform: `translate(${cx} ${cy})` });
  const face = el('g', s > 0 ? { transform: 'scale(-1 1)' } : {});
  const WHITE = 'M-56 12C-52 -24 -28 -50 6 -50C36 -49 53 -24 55 14C44 38 22 47 -4 46C-30 45 -48 34 -56 12Z';
  add(face, fill('M-60 20C-40 62 28 66 56 24C40 78 -36 78 -60 20Z', tired ? '#B06C74' : SKIN.shade, { opacity: tired ? 0.75 : 0.55 }));
  add(face, fill('M-48 34C-28 58 24 60 48 32C28 52 -26 50 -48 34Z', SKIN.light));
  add(face, fill(WHITE, tired ? '#F3D6CB' : '#FFFAF0'));
  add(eye, face);
  const inner = el('g', { 'clip-path': clip(svg, s < 0 ? WHITE : 'M56 12C52 -24 28 -50 -6 -50C-36 -49 -53 -24 -55 14C-44 38 -22 47 4 46C30 45 48 34 56 12Z') });
  if (tired) add(inner, line('M-52 14L-38 10M-50 24L-38 22M52 14L40 9M48 26L38 21', '#B8505A', 3));
  const lx = Math.max(-1, Math.min(1, x.lookAt?.x || 0)) * 13;
  const ly = Math.max(-1, Math.min(1, x.lookAt?.y || 0)) * 9;
  const iris = el('g', { class: 'rig-iris', transform: `translate(${lx - s * 2} ${ly})` });
  const r = lean ? 1.1 : 1;
  add(iris, oval(0, -2, 35 * r, 38 * r, '#2E1A1D'), oval(0, 0, 30 * r, 33 * r, '#6B3D30'));
  add(iris, fill('M-28 6C-22 34 22 34 28 6C20 18 -20 18 -28 6Z', '#B4714A'), fill('M-20 20C-10 32 10 32 20 20C10 25 -10 25 -20 20Z', '#DDA066'));
  add(iris, line('M-24 -8l8 3M24 -8l-8 3M-18 -22l6 6M18 -22l-6 6M-22 10l7 -2M22 10l-7 -2', '#8E5740', 2.4));
  add(iris, oval(0, -2, 17 * r, 19.5 * r, '#120D17'));
  // The light in her eye is the guard booth window, with somebody sitting in it.
  if (o.eyeHighlight !== 'none') {
    add(iris, add(el('g', { class: 'rig-highlight' }), fill('M4 -26L25 -29L27 -9L6 -7Z', '#FFFEF8'), fill('M11 -8C11 -14 13 -16 15 -16.500C12 -18 12.500 -23 16 -23C19.500 -23 20 -18 17.500 -16.500C20 -16 21.500 -14 21.500 -9Z', '#3B3F56')), oval(-13, 16, 5, 4, '#FFF3DF'));
  }
  add(inner, iris, fill('M-60 -60H60V-14C40 -36 -30 -40 -60 2Z', NIGHT, { opacity: 0.24 }));
  add(eye, inner);
  const lash = el('g', s > 0 ? { transform: 'scale(-1 1)' } : {});
  // Upper lid: one tapered sheet with three lashes cut into its outer end.
  add(lash, fill('M-58 16C-56 -26 -30 -56 7 -56C40 -55 56 -26 57 17C48 -18 32 -40 5 -42C-24 -43 -44 -22 -50 8L-55 4L-68 0L-55 -7L-68 -19L-47 -23Z', '#1E121B'));
  add(lash, line('M-46 -52C-26 -72 28 -74 50 -44', SKIN.deep, 4), line('M-46 34C-34 44 -20 48 -8 48', '#6B3D3A', 3.2), line('M-42 40l-6 8M-30 46l-4 8', '#4B2A30', 2.8));
  add(eye, lash);
  const lid = el('g', { class: `rig-lid rig-lid-${s < 0 ? 'l' : 'r'}`, opacity: x.blink ? 1 : 0 });
  add(lid, el('ellipse', { cx: 0, cy: -4, rx: 66, ry: 58, fill: SKIN.base }), line('M-54 10Q0 44 54 10', '#1E121B', 9), line(s < 0 ? 'M-46 17l-14 9M-34 24l-9 11' : 'M46 17l14 9M34 24l9 11', '#1E121B', 5));
  add(eye, lid);
  add(g, eye);
  // Soft brows, inner ends lifted a little: eager, not angry.
  const brow = el('g', { transform: `translate(${cx} ${lean ? 398 : 404}) scale(${-s} 1)` });
  add(brow, fill('M-54 12C-30 -10 14 -14 48 -8C52 -6 52 4 46 5C14 0 -22 0 -54 12Z', s > 0 ? HAIR.dark : HAIR.base));
  add(g, brow);
}

function drawMouth(g, o, x) {
  const m = el('g', { class: 'rig-mouth' });
  const open = o.teeth || x.talking || x.mood === 'smile' || x.mood === 'annoyed';
  if (open) {
    m.setAttribute('transform', 'translate(0 12)');
    const w = o.teeth === 'uniform' ? 100 : 88;
    const [l, r] = [480 - w, 480 + w];
    add(m, fill(`M${l} 592C${l + 36} 602 452 600 466 596Q480 603 494 596C508 600 ${r - 36} 602 ${r} 592C${r - 16} 648 520 674 480 674C440 674 ${l + 16} 648 ${l} 592Z`, '#B34F57'));
    add(m, fill(`M${l + 12} 602C440 614 520 614 ${r - 12} 602C${r - 28} 644 518 660 480 660C442 660 ${l + 28} 644 ${l + 12} 602Z`, '#4A1F2D'));
    add(m, fill('M440 648C456 634 504 634 520 648C508 657 494 660 480 660C466 660 452 657 440 648Z', '#C8646A'));
    add(m, fill(`M${l + 14} 603C440 614 520 614 ${r - 14} 603L${r - 26} 624C520 638 440 638 ${l + 26} 624Z`, o.teeth === 'white' ? '#FFFFFF' : '#F7ECD6'));
    const gaps = o.teeth === 'uniform' ? Array.from({ length: 15 }, (_, i) => 480 + (i - 7) * 11) : [424, 442, 461, 480, 499, 518, 536];
    add(m, line(gaps.map((q) => `M${q} 612V${o.teeth === 'uniform' ? 632 : 629}`).join(''), '#CDB896', o.teeth === 'uniform' ? 2.2 : 2));
    add(m, line(`M${l - 8} 584Q${l - 4} 594 ${l + 5} 596M${r + 8} 584Q${r + 4} 594 ${r - 5} 596`, SKIN.deep, 4.5));
  } else if (x.mood === 'drop') {
    add(m, fill('M428 616C450 610 466 606 480 611C494 606 510 610 532 616C510 621 450 621 428 616Z', '#A84852'), fill('M440 621C460 625 500 625 520 621C508 638 452 638 440 621Z', '#CB7170'));
  } else {
    // A smile that has been held a little longer than people hold one.
    add(m, fill('M430 636C458 644 502 644 530 636C516 664 444 664 430 636Z', '#D27A74'), fill('M450 648C466 654 486 654 496 649C490 656 460 657 450 648Z', '#F0A797'));
    add(m, fill('M392 612C424 622 452 621 466 616Q480 623 494 616C508 621 536 622 568 612C540 644 420 644 392 612Z', '#BE5A5E'));
    add(m, line('M388 609C424 642 536 642 572 609', '#6E2533', 5.5), line('M377 601Q380 611 392 613M583 601Q580 611 568 613', SKIN.deep, 5));
    add(m, line('M456 680Q480 687 504 679', SKIN.shade, 5));
  }
  add(g, m);
}

function drawBow(g) {
  const b = el('g', { transform: 'translate(650 196) rotate(24)' });
  add(b, card('M-6 14C-30 50 -36 92 -30 128L-8 108L10 126C6 84 8 48 10 16Z', RED.dark, { x: 5, y: 7 }), card('M4 14C26 40 48 70 74 88L78 58L104 52C74 38 44 20 22 2Z', RED.dark, { x: 5, y: 7 }));
  for (const s of [-1, 1]) {
    const w = el('g', s > 0 ? { transform: 'scale(-1 1)' } : {});
    add(w, card('M-8 -14C-40 -62 -92 -78 -122 -58C-136 -20 -134 26 -114 54C-78 60 -38 40 -8 16Z', s < 0 ? RED.base : '#B8443F', { x: s < 0 ? 5 : -5, y: 9 }));
    add(w, fill('M-114 54C-78 60 -38 40 -8 16L-8 4C-44 18 -86 26 -126 22C-124 36 -120 46 -114 54Z', RED.dark, { opacity: 0.75 }), fill('M-10 -8C-36 -26 -62 -34 -88 -32C-62 -22 -36 -8 -10 0Z', RED.dark), fill('M-116 -54C-92 -68 -62 -58 -40 -42C-66 -50 -92 -52 -116 -40Z', RED.light));
    add(w, line('M-108 -46C-120 -16 -118 18 -104 42', CREAM, 2.6, { 'stroke-dasharray': '8 7', 'stroke-linecap': 'butt', opacity: 0.85 }));
    add(b, w);
  }
  add(b, card('M-20 -20Q0 -30 20 -20Q26 0 20 22Q0 32 -20 22Q-26 0 -20 -20Z', RED.base, { x: 3, y: 6 }), fill('M-20 -20Q0 -30 20 -20L18 -10Q0 -19 -19 -10Z', RED.light), line('M-7 -14Q-10 2 -6 18M8 -14Q10 2 6 18', RED.dark, 3.4));
  add(g, b);
}

function drawHead(svg, g, o, x) {
  drawEar(g, false, o);
  drawEar(g, true, o);
  add(g, card(FACE, SKIN.base, { x: 4, y: 12, o: 0.3 }));
  const f = el('g', { 'clip-path': clip(svg, FACE) });
  // Cut-paper light: cool side on the right, warm cheek on the left.
  add(f, fill('M640 180C660 330 672 470 604 584C566 650 520 690 460 720H700V180Z', SKIN.shade, { opacity: 0.6 }), fill('M664 330C668 480 652 580 588 652C560 684 530 704 500 720H700V330Z', SKIN.deep, { opacity: 0.38 }));
  add(f, fill('M270 180H690V424C664 388 630 372 600 402C566 372 536 380 510 404C480 376 450 380 426 404C396 376 366 376 336 406C312 386 296 398 280 430Z', SKIN.deep, { opacity: 0.42 }));
  add(f, oval(356, 590, 46, 24, SKIN.blush, { opacity: 0.55 }), oval(350, 588, 28, 14, '#D9776C', { opacity: 0.4 }), oval(606, 590, 44, 24, '#C96E66', { opacity: 0.5 }), oval(610, 588, 26, 14, '#B9595A', { opacity: 0.4 }));
  add(f, line('M334 582l-8 14M352 580l-8 14M596 580l-8 14M614 582l-8 14', '#B9595A', 3.6, { opacity: 0.7 }));
  add(g, f);
  // Nose: a lit bridge, a small shadow, no outline.
  add(g, fill('M474 498C468 530 466 550 470 562L482 560C480 540 480 520 482 498Z', SKIN.light), fill('M484 536C492 552 502 562 500 570C492 580 470 580 460 571C474 573 486 566 484 536Z', SKIN.deep, { opacity: 0.8 }), oval(474, 562, 6, 4.4, '#FFE8D2'));
  add(g, oval(600, 640, 4.6, 4.6, '#5B3230'));
  const eyes = el('g', { class: 'rig-eyes' });
  drawEye(svg, eyes, -1, o, x);
  drawEye(svg, eyes, 1, o, x);
  add(g, eyes);
  drawMouth(g, o, x);

  // Hair: the cap, a light band that follows the skull, then each lock as its own strip.
  add(g, card(CAP, HAIR.base, { x: 0, y: 8, o: 0.2 }));
  const hc = el('g', { 'clip-path': clip(svg, CAP) });
  add(hc, fill('M620 100C680 200 690 340 690 470H730V100Z', HAIR.dark), fill('M262 300C262 200 330 130 420 112C340 160 306 230 300 330Z', HAIR.light));
  add(g, hc);
  // Each lock is a leaf from the crown to a point, so no cut root ever shows.
  const leaf = (tx, ty, w) => {
    const k = (tx - 480) / 160;
    const [ax, ay] = [480 + k * 34, 122];
    const c = 480 + k * 172;
    return `M${ax} ${ay}C${c - w * 0.7 - k * 60} 176 ${c - w} 280 ${tx} ${ty}C${c + w} 300 ${c + w * 0.7 - k * 60} 176 ${ax} ${ay}Z`;
  };
  const tips = [[322, 396, 44], [638, 400, 44], [358, 386, 46], [602, 390, 46], [400, 402, 46], [562, 398, 46], [438, 384, 46], [522, 408, 46], [482, 396, 44]];
  const tones = [HAIR.dark, HAIR.dark, HAIR.base, HAIR.base, '#623A3E', HAIR.dark, HAIR.base, '#623A3E', HAIR.base];
  for (const [i, [tx, ty, w]] of tips.entries()) add(g, fill(leaf(tx, ty, w), NIGHT, { opacity: 0.22, transform: 'translate(3 9)' }), fill(leaf(tx, ty, w), tones[i]));
  // Lamp light: one short glint per lock, stepping along the curve of the skull.
  for (const [x0, y0, h, w] of [[322, 262, 58, 17], [356, 238, 66, 20], [398, 220, 66, 22], [440, 212, 74, 23], [482, 208, 64, 22], [522, 212, 70, 20], [560, 222, 52, 16]]) {
    const q = (480 - x0) * 0.16;
    add(g, fill(`M${x0 + q} ${y0 - h * 0.8}Q${x0 + w * 0.7} ${y0} ${x0 - q * 0.6} ${y0 + h * 0.9}Q${x0 - w * 0.25} ${y0} ${x0 + q} ${y0 - h * 0.8}Z`, HAIR.light, { opacity: 0.95 }));
  }
  add(g, line('M424 134C370 168 330 226 314 296M540 134C600 172 640 236 650 306', HAIR.deep, 3.4, { opacity: 0.55 }));
  // Wisps in front of the ears; the ears stay in view.
  for (const flip of [false, true]) {
    const s = el('g', flip ? { transform: 'translate(960 0) scale(-1 1)' } : {});
    add(s, card('M330 210C290 270 276 350 280 430C284 520 296 590 316 652C318 590 308 520 312 450C316 390 330 330 344 290Z', flip ? HAIR.dark : HAIR.base, { x: flip ? -4 : 4, y: 6, o: 0.24 }), line('M304 330C292 410 294 500 308 590', flip ? HAIR.deep : HAIR.light, 4));
    add(g, s);
  }

  // Glasses: thin frame, folded arms, one hard glint.
  const wire = '#7E3A3E';
  for (const s of [-1, 1]) {
    const cx = 480 + s * 98;
    add(g, el('circle', { cx: cx + 3, cy: 516, r: 81, fill: 'none', stroke: NIGHT, 'stroke-width': 7, opacity: 0.22 }), el('circle', { cx, cy: 508, r: 81, fill: '#DCEBE4', 'fill-opacity': 0.1, stroke: wire, 'stroke-width': 10 }), el('circle', { cx: cx - 1, cy: 506, r: 82, fill: 'none', stroke: '#C98274', 'stroke-width': 2.6 }));
    add(g, fill(`M${cx - 62} 470L${cx - 44} 450L${cx - 74} 514L${cx - 76} 498Z`, '#FFFDF7', { opacity: 0.62 }));
    add(g, line(`M${cx + s * 81} 500L${480 + s * 200} 486`, wire, 9));
  }
  add(g, line('M463 498Q480 482 497 498', wire, 10), line('M465 494Q480 480 495 494', '#C98274', 2.6));
  drawBow(g);
}

/** Closed hand, thumb in front. Origin is where the thumb pinches. */
function drawGrip(o) {
  const g = el('g', { class: 'rig-hand' });
  const edge = SKIN.deep;
  add(g, card('M-30 84C-34 130 -40 180 -44 260H62C62 190 62 140 66 80Z', SKIN.base, { x: 5, y: 6 }), fill('M30 92C34 150 36 200 36 260H62C62 190 62 140 66 80Z', SKIN.shade));
  add(g, card('M-46 14C-54 50 -48 92 -24 112C6 126 50 122 68 98C82 70 80 24 62 -2C30 -18 -20 -14 -46 14Z', SKIN.base, { x: 5, y: 8 }));
  const f = [[-2, 74], [27, 80], [55, 76], [80, 62]];
  f.forEach(([y, len], i) => {
    const d = `M${66 - len} ${y}Q${70 - len / 2} ${y - 5} ${66 - i * 3} ${y + 1}`;
    add(g, line(d, edge, 31, { transform: 'translate(0 4)' }), line(d, i > 1 ? '#E8B793' : SKIN.base, 29), line(`M${74 - len} ${y - 8}Q${70 - len / 2} ${y - 12} 50 ${y - 9}`, SKIN.light, 4, { opacity: 0.8 }));
    if (o.hand === 'extraJoint') add(g, line(`M${84 - len} ${y - 8}v16M${104 - len} ${y - 9}v17M${124 - len} ${y - 9}v17`, edge, 3));
  });
  if (o.hand === 'paint') add(g, oval(24, 28, 22, 9, '#4D8E9C'), oval(-6, 54, 9, 6, '#D9B24C'), oval(48, 78, 11, 6, '#4D8E9C'));
  if (o.hand === 'soil') add(g, oval(18, 78, 26, 9, '#6B4A35', { opacity: 0.85 }), oval(40, 28, 14, 6, '#6B4A35', { opacity: 0.8 }), oval(-8, 4, 8, 5, '#6B4A35', { opacity: 0.8 }));
  const thumb = 'M-50 62C-62 34 -58 -6 -44 -40C-34 -58 -8 -54 -8 -32C-8 -6 -10 22 -14 48C-20 72 -42 76 -50 62Z';
  add(g, fill(thumb, NIGHT, { opacity: 0.24, transform: 'translate(6 6)' }), fill(thumb, SKIN.base), fill('M-14 -46C-6 -42 -8 -20 -8 -12C-10 10 -12 34 -14 48C-18 60 -26 66 -34 67C-20 40 -18 -10 -14 -46Z', SKIN.shade));
  add(g, fill('M-41 -34C-36 -48 -20 -46 -19 -32L-22 -14C-28 -8 -38 -10 -41 -16Z', '#D9766F'), fill('M-37 -32C-34 -40 -28 -41 -26 -38L-32 -16C-36 -16 -38 -20 -37 -32Z', '#F0A797'), line('M-46 6Q-34 12 -22 6', edge, 3));
  return g;
}

function drawCoffee(o) {
  const g = el('g', { class: 'rig-prop', transform: 'translate(196 1010)' });
  const stick = (rot, x, color, dark) => {
    const s = el('g', { transform: `translate(${x} 0) rotate(${rot})` });
    const d = 'M-40 40V-186L-32 -194L-24 -186L-16 -194L-8 -186L0 -194L8 -186L16 -194L24 -186L32 -194L40 -186V40Z';
    add(s, card(d, color, { x: 6, y: 8 }), fill('M22 -188L32 -194L40 -186V40H22Z', dark), line('M-38 -170H38', CREAM, 3, { 'stroke-dasharray': '7 5', 'stroke-linecap': 'butt', opacity: 0.8 }));
    add(s, fill('M-40 -142H40V-56H-40Z', CREAM), fill('M22 -142H40V-56H22Z', '#D8CDB4'));
    // Cup mark instead of a brand.
    add(s, fill('M-22 -108H14V-90C14 -74 -22 -74 -22 -90Z', dark), line('M14 -102Q26 -102 24 -92Q22 -86 13 -88', dark, 4.5), line('M-14 -118Q-18 -124 -13 -130M-3 -118Q-7 -124 -2 -130M8 -118Q4 -124 9 -130', color, 3.6), line('M-26 -68H18', color, 4));
    add(s, line('M-34 -160V24', '#FFF8EB', 3, { opacity: 0.45 }));
    return s;
  };
  add(g, stick(-17, -14, '#7A4A35', '#55302A'), stick(5, 14, RED.base, RED.dark));
  // Mirror of the card hand.
  add(g, add(el('g', { transform: 'translate(6 8) rotate(6) scale(-1 1)' }), drawGrip(o)));
  return g;
}

function drawHeld(o, slip) {
  const g = el('g', { class: 'rig-held' });
  const c = el('g', { transform: 'translate(772 1006) rotate(-7)' });
  if (slip) {
    add(c, card('M-84 -200H60V20L48 8L36 20L24 8L12 20L0 8L-12 20L-24 8L-36 20L-48 8L-60 20L-72 8L-84 20Z', '#FFF9EA', { x: 7, y: 10 }), line('M-62 -166H36M-62 -136H20M-62 -106H36M-62 -76H4M-62 -46H28', '#7C8078', 6));
  } else {
    add(c, card('M-118 -136Q-118 -146 -108 -146H96Q106 -146 106 -136V-10Q106 0 96 0H-108Q-118 0 -118 -10Z', '#C6D8CB', { x: 7, y: 11, edge: '#8FA79A' }), fill('M-118 -136Q-118 -146 -108 -146H96Q106 -146 106 -136V-116H-118Z', '#5F8584'));
    add(c, fill('M-102 -104H-38V-22H-102Z', '#8FA9B0'), fill('M-94 -22C-92 -46 -48 -46 -46 -22Z', CREAM), fill('M-88 -66C-90 -98 -50 -98 -52 -66L-50 -44H-90Z', HAIR.dark), oval(-70, -66, 13, 16, SKIN.base), fill('M-85 -70C-82 -88 -58 -88 -55 -70C-66 -78 -76 -78 -85 -70Z', HAIR.base), line('M-77 -65h4M-67 -65h4M-75 -57q5 4 10 0', '#4B2A30', 2.4));
    add(c, line('M-22 -94H84M-22 -74H60M-22 -54H76', '#54706B', 6), el('rect', { x: 52, y: -44, width: 34, height: 26, rx: 4, fill: '#D9B24C' }), line('M-104 -131H-30', CREAM, 5), line('M-114 -138H98', '#FFF8EB', 2.4, { opacity: 0.6 }));
  }
  add(g, c, add(el('g', { transform: 'translate(792 1024) rotate(-6)' }), drawGrip(o)));
  return g;
}

export function renderNamwan(o, x) {
  const photo = x.crop === 'photo';
  const lean = x.mood === 'annoyed' && !photo;
  const svg = el('svg', { viewBox: photo ? '144 -24 680 856' : '0 -40 960 1240', class: `rig rig-namwan${x.frozen ? ' is-frozen' : ''}${o.blink === 'async' ? ' blink-async' : ''}${photo ? ' is-photo' : ''}`, 'data-mood': x.mood || 'neutral', role: 'img', 'aria-label': 'ผู้มาติดต่อหน้าป้อม' });
  if (photo) add(svg, el('rect', { x: 144, y: -24, width: 680, height: 856, fill: '#A9BDB5' }), fill('M144 600L824 512V832H144Z', '#93AAA3'));
  const g = el('g', { class: 'rig-root' });
  // She tilts her head; when somebody inspects her she comes closer to the glass.
  const pose = photo ? 'translate(0 26)' : lean ? 'translate(480 700) rotate(-7) scale(1.13) translate(-480 -662)' : 'translate(0 34) rotate(-4 480 720)';
  const ghost = el('g', { class: 'rig-ghost', fill: NIGHT, opacity: 0.3, transform: 'translate(36 30)' });
  add(ghost, el('path', { d: BLOUSE }), add(el('g', { transform: pose }), el('path', { d: BACK })));
  const back = el('g', { transform: pose });
  add(back, card(BACK, HAIR.dark, { x: 8, y: 12 }), fill('M300 480C280 700 310 900 330 1010H630C650 900 680 700 660 480Z', HAIR.deep), line('M232 640C220 730 222 830 246 930M728 640C742 730 738 830 716 930', HAIR.base, 6));
  const body = el('g', { class: 'rig-body' });
  drawBody(svg, body, o);
  add(g, ghost, back, body);
  const locks = el('g', { transform: pose });
  drawFrontLocks(locks);
  const head = el('g', { class: 'rig-head' });
  const tilt = el('g', { transform: pose });
  drawHead(svg, tilt, o, x);
  add(head, tilt);
  add(g, locks, head);
  if (!photo) {
    if (x.hold !== 'none') add(g, drawCoffee(o), drawHeld(o, x.hold === 'slip'));
  }
  return add(svg, g);
}

/* ---------- Close-ups: 320 x 240, same clues as the shared ones ---------- */

function zoomEyes(svg, g, o) {
  const head = el('g', { class: 'is-frozen', transform: 'translate(160 124) scale(0.7) translate(-480 -500)' });
  add(g, el('rect', { width: 320, height: 240, fill: HAIR.dark }));
  drawHead(svg, head, o, {});
  add(g, head);
}

function zoomTeeth(svg, g, o) {
  add(g, el('rect', { width: 320, height: 240, fill: SKIN.base }), fill('M262 0C268 90 244 176 176 240H320V0Z', SKIN.shade, { opacity: 0.6 }), fill('M300 0C304 100 284 180 232 240H320V0Z', SKIN.deep, { opacity: 0.35 }));
  add(g, oval(20, 44, 50, 27, SKIN.blush, { opacity: 0.55 }), oval(302, 44, 50, 27, '#C96E66', { opacity: 0.5 }));
  add(g, fill('M148 0H164L162 26Q152 34 144 24Z', SKIN.light), fill('M164 0C172 16 182 24 180 32C170 44 146 44 132 32C152 36 166 26 164 0Z', SKIN.deep, { opacity: 0.8 }));
  add(g, fill('M150 48H168L171 66Q160 72 148 66Z', SKIN.shade, { opacity: 0.55 }));
  const lip = 'M36 90C84 100 122 82 144 78Q160 88 176 78C198 82 236 100 284 90C268 172 222 212 160 212C98 212 52 172 36 90Z';
  const inside = 'M54 100C104 112 128 98 160 100C192 98 216 112 266 100C250 162 212 190 160 190C108 190 70 162 54 100Z';
  add(g, card(lip, '#B34F57', { x: 0, y: 7, o: 0.2 }), fill('M70 164C96 194 126 202 160 202C194 202 224 194 250 164C230 202 200 212 160 212C120 212 90 202 70 164Z', '#D27A74'), fill('M118 202Q160 210 196 200Q160 206 118 202Z', '#F0A797'));
  add(g, fill(inside, '#4A1F2D'));
  const c = el('g', { 'clip-path': clip(svg, inside) });
  add(c, fill('M96 178C116 150 146 152 160 160C174 152 204 150 224 178C206 204 114 204 96 178Z', '#C8646A'), line('M160 164V184', '#A84852', 3));
  const top = (q) => 103 - 3 * Math.cos((q - 160) / 34);
  if (o.teeth === 'uniform') {
    // Too many, all the same, both rows closed edge to edge.
    for (let i = 0; i < 17; i++) {
      const q = 61 + i * 11.7;
      const up = 26 - Math.pow((i - 8) / 8, 2) * 9;
      add(c, el('rect', { x: q, y: 100, width: 10.9, height: up, rx: 2, fill: '#F7ECD6' }), el('rect', { x: q, y: 101 + up, width: 10.9, height: up, rx: 2, fill: '#E6D9BF' }));
    }
  } else {
    const tone = o.teeth === 'white' ? ['#FFFFFF', '#F1F8F8', '#C5DDE0'] : ['#F8ECD0', '#F3E4C2', '#DCC8A0'];
    const W = [16, 18, 20, 21, 25, 24, 21, 20, 18, 16];
    const H = [22, 28, 33, 34, 39, 38, 34, 32, 27, 21];
    let q = 57;
    W.forEach((w, i) => {
      const y = top(q + w / 2) - 4;
      const b = y + H[i];
      const d = `M${q + 1} ${y}Q${q + w / 2} ${y - 4} ${q + w - 1} ${y}L${q + w} ${b - 7}Q${q + w} ${b} ${q + w - 7} ${b}H${q + 6}Q${q} ${b} ${q} ${b - 7}Z`;
      add(c, card(d, tone[i % 2], { x: 1, y: 3, o: 0.3 }), line(`M${q + w - 2.4} ${y + 5}V${b - 7}`, tone[2], 2));
      if (o.teeth === 'white' && i > 2 && i < 7) add(c, line(`M${q + 5} ${y + 6}v10`, '#A9D3DA', 3));
      q += w + 0.6;
    });
  }
  add(g, c, line('M27 82Q31 94 44 95M293 82Q289 94 276 95', SKIN.deep, 5), line('M66 90Q104 95 134 85M186 85Q214 94 244 91', '#D27A74', 3));
  add(g, oval(281, 134, 6, 6, '#5B3230'), line('M134 228Q160 235 188 227', SKIN.shade, 6));
}

function zoomHands(svg, g, o) {
  const extra = o.hand === 'extraJoint';
  add(g, el('rect', { width: 320, height: 240, fill: '#40536A' }), fill('M0 182L320 156V240H0Z', '#334459'));
  // [x, y, turn, length, base half width, tip half width]; the odd one has a fourth segment.
  const F = [[127, 146, -13, 74, 13.500, 10.500], [149, 140, -4, extra ? 118 : 86, 14, 11], [172, 141, 5, 78, 13.500, 10.500], [192, 150, 16, 60, 12, 9.500]];
  const finger = ([, , , n, a, b]) => `M${-a} 14C${-a - 1} ${-n * 0.35} ${-b - 1.500} ${-n * 0.6} ${-b} ${b - n}Q${-b} ${-n} 0 ${-n}Q${b} ${-n} ${b} ${b - n}C${b + 1.500} ${-n * 0.6} ${a + 1} ${-n * 0.35} ${a} 14Z`;
  const palm = 'M113 142C114 130 128 128 140 131H184C198 132 206 140 205 156C205 182 198 196 192 212L196 262H124L125 214C114 194 110 166 113 142Z';
  const thumb = 'M118 196C98 186 82 166 72 144C66 128 82 120 92 132C102 146 112 154 126 160L140 196Z';
  add(g, fill(palm, NIGHT, { opacity: 0.32, transform: 'translate(8 9)' }), fill(thumb, NIGHT, { opacity: 0.32, transform: 'translate(8 9)' }));
  F.forEach((f) => add(g, fill(finger(f), NIGHT, { opacity: 0.32, transform: `translate(${f[0] + 8} ${f[1] + 9}) rotate(${f[2]})` })));
  F.forEach((f, i) => {
    const [x, y, turn, n, a, b] = f;
    const s = el('g', { transform: `translate(${x} ${y}) rotate(${turn})` });
    add(s, fill(finger(f), SKIN.deep, { transform: 'translate(1.600 1.500)' }), fill(finger(f), i === 3 ? '#E8B793' : SKIN.base));
    add(s, fill(`M${b * 0.45} ${3 - n}Q${b} ${2 - n} ${b} ${b - n}C${b + 1.500} ${-n * 0.6} ${a + 1} ${-n * 0.35} ${a} 14H${a * 0.5}C${a * 0.7} ${-n * 0.4} ${b * 0.7} ${-n * 0.6} ${b * 0.45} ${3 - n}Z`, SKIN.shade, { opacity: 0.6 }));
    add(s, oval(-1.500, 13 - n, b * 0.55, 7, SKIN.light));
    const joints = extra && i === 1 ? [0.25, 0.5, 0.74] : [0.34, 0.67];
    for (const k of joints) add(s, line(`M${-a + 4} ${-n * k}Q0 ${-n * k + 3} ${a - 4} ${-n * k}M${-a + 6} ${-n * k + 5}H${a - 7}`, SKIN.deep, 2.200));
    if (o.hand === 'soil') add(s, line(`M${-b + 3} ${9 - n}Q0 ${-n - 1} ${b - 3} ${9 - n}`, '#5A3D2C', 5));
    add(g, s);
  });
  add(g, fill(thumb, SKIN.deep, { transform: 'translate(1 2.500)' }), fill(thumb, SKIN.base), fill(palm, SKIN.base), fill('M190 133C202 136 206 144 205 156C205 182 198 196 192 212L196 262H166C172 216 192 180 190 133Z', SKIN.shade, { opacity: 0.6 }));
  add(g, fill('M116 158C136 160 150 176 150 196C148 212 132 216 122 208C112 196 108 172 116 158Z', SKIN.light, { opacity: 0.75 }), oval(82, 139, 5, 8, SKIN.light, { transform: 'rotate(-32 82 139)' }));
  add(g, line('M118 160C140 164 154 184 146 214M122 158Q152 158 186 178M136 146Q160 162 202 152', SKIN.deep, 3), line('M94 152l10 -9M126 226Q158 232 192 224', SKIN.deep, 2.400));
  if (o.hand === 'paint') for (const [cx, cy, rx, ry, c] of [[164, 176, 23, 11, '#4D8E9C'], [147, 88, 7, 12, '#4D8E9C'], [120, 114, 7, 10, '#D9B24C'], [132, 204, 10, 6, '#D9B24C'], [190, 192, 6, 4, '#4D8E9C']]) add(g, oval(cx, cy, rx, ry, c));
  if (o.hand === 'soil') {
    add(g, fill('M130 182Q150 164 184 176Q194 192 174 204Q138 210 130 182Z', '#6B4A35', { opacity: 0.85 }));
    for (const [cx, cy] of [[124, 170], [196, 164], [150, 152], [180, 214], [88, 148]]) add(g, oval(cx, cy, 4, 3, '#6B4A35'));
  }
}

function zoomEarsNeck(svg, g, o) {
  add(g, el('rect', { width: 320, height: 240, fill: '#40536A' }));
  // Long hair falls behind the neck.
  add(g, fill('M0 0H150V120L112 240H0Z', HAIR.dark), fill('M20 0C10 90 34 170 24 240H52C62 160 44 90 60 0Z', HAIR.base), fill('M78 60C70 130 92 180 78 240H92C104 180 90 130 98 60Z', HAIR.base), line('M8 60C2 130 18 180 10 240M66 80C62 140 74 190 66 240', HAIR.deep, 4));
  const NECK = 'M60 244V214L112 194L118 90H238L232 194L300 218V244Z';
  add(g, card(NECK, SKIN.base, { x: 6, y: 5 }), fill('M116 118Q170 168 238 138L235 176Q172 196 114 156Z', SKIN.deep, { opacity: 0.6 }), fill('M236 150L232 194L300 218V244H196C214 210 222 184 222 160Z', SKIN.shade));
  add(g, line('M202 172Q198 196 180 220', SKIN.shade, 6), line('M116 202Q140 200 154 212', SKIN.deep, 3, { opacity: 0.7 }));
  // Jaw in three-quarter view, with the same warm cheek.
  const jaw = 'M88 0H330V58Q300 114 236 136Q178 150 138 118Q112 90 104 48Z';
  add(g, card(jaw, SKIN.base, { x: 2, y: 8 }));
  add(g, add(el('g', { 'clip-path': clip(svg, jaw) }), fill('M330 30Q290 100 220 122Q176 128 140 100L150 160H330Z', SKIN.shade, { opacity: 0.55 }), oval(262, 34, 44, 24, SKIN.blush, { opacity: 0.55 }), line('M244 28l-8 15M262 28l-8 15M280 28l-8 15', '#B9595A', 3.600, { opacity: 0.6 })));
  add(g, card('M0 0H152L146 32L134 20L126 54L112 38L102 84L92 118L78 92L58 152L34 122L0 178Z', HAIR.base, { x: 3, y: 6, o: 0.25 }), fill('M30 0H52L60 60L46 78Z', HAIR.light), fill('M92 0H108L104 60L98 68Z', HAIR.light), line('M74 0L76 58M124 0L122 40', HAIR.dark, 4));
  // The C of the ear opens toward the face; the mirrored one opens toward the hair.
  const ear = el('g', o.ear === 'mirrored' ? { transform: 'translate(276 0) scale(-1 1)' } : {});
  add(ear, card('M157 34Q142 8 122 20Q104 36 115 62Q120 88 137 97Q153 101 154 82L159 66Z', SKIN.base, { x: 3, y: 6, edge: SKIN.shade }));
  add(ear, fill('M153 42Q138 24 126 36Q118 50 128 67Q137 80 149 73Z', SKIN.shade), line('M153 36Q137 17 123 32Q114 47 125 69', SKIN.deep, 4.500), line('M148 44Q135 38 133 52Q134 62 141 66', SKIN.deep, 3), oval(146, 59, 5, 7, '#7E4A40'), fill('M160 47Q146 51 149 60Q151 68 159 68Z', SKIN.base), line('M118 40Q114 54 122 72', SKIN.light, 3));
  add(g, line('M146 27L320 12', '#7E3A3E', 8), line('M150 24L320 9', '#C98274', 2.400), ear);
  if (o.ear === 'piercing') add(g, oval(142, 87, 10, 8, '#C9606A', { opacity: 0.6 }), oval(142, 86, 5.500, 5.500, '#E2B04A'), oval(140.500, 84.200, 1.700, 1.700, '#FFF8EB'));
  if (o.neck === 'seam') {
    // The neck is a second sheet that does not quite line up; one corner lifts.
    add(g, fill('M106 184Q170 214 236 182L234 194Q172 222 110 196Z', NIGHT, { opacity: 0.35 }), fill('M104 190Q168 220 229 188L233 200Q172 226 108 204Z', SKIN.light), line('M104 190Q168 220 229 188', SKIN.deep, 2.400), card('M204 199L230 186L226 207Z', CREAM, { x: 2, y: 4 }));
  }
  if (o.neck === 'plaster') {
    const p = el('g', { transform: 'rotate(-14 170 184)' });
    add(p, card('M140 173Q133 173 133 184Q133 195 140 195H202Q209 195 209 184Q209 173 202 173Z', '#E9C79C', { x: 2, y: 4, edge: '#C79A6C' }), fill('M158 174H184V194H158Z', '#F6DFBB'));
    for (const q of [142, 149, 193, 200]) add(p, oval(q, 180, 1.500, 1.500, '#A87C50'), oval(q, 188, 1.500, 1.500, '#A87C50'));
    add(g, p);
  }
  add(g, card('M22 244V226L98 206L146 244Z', CLOTH.base, { x: 2, y: -4, o: 0.2 }), card('M320 244V222L248 204L198 244Z', '#EDEAE0', { x: -2, y: -4, o: 0.2 }), line('M40 232L96 216L128 240M308 230L250 214L218 240', CLOTH.deep, 2.400, { 'stroke-dasharray': '7 5', 'stroke-linecap': 'butt' }));
}

const ZOOM = { eyes: zoomEyes, teeth: zoomTeeth, hands: zoomHands, ears_neck: zoomEarsNeck };

export function zoomNamwan(zone, svg, g, o) {
  (ZOOM[zone] || zoomEyes)(svg, g, o);
}
