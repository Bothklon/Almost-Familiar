/** Floor 4, hand drawn: 401 Benz, 402 Jean, 404 May. */
import { add, fill, line, oval, card, at, inside, stitch, TONES, cloth, hairTone, NOSE, person, once, neck, locks, tufts, mane, lips, sideHair, COLLAR, leftHand, mini, CREAM, NIGHT, INKY, el } from './heroKit.js';

/* ================= 401 Benz: right building, probably ================= */
let benzC;
const benz = () => {
  const S = TONES[3]; const H = hairTone('#6b4a34'); const K = cloth('#8a9a5b');
  const TORSO = 'M112 1210C116 1050 146 956 268 916L400 868H560L696 916C816 956 844 1050 848 1210Z';
  return {
    S, H, K, torso: TORSO, neckW: 56,
    pose: 'translate(484 736) rotate(6) translate(-480 -700)',
    lean: 'translate(480 742) rotate(-6) scale(1.05) translate(-480 -700)',
    face: 'M314 330C316 230 392 190 480 190C568 190 644 230 646 330C650 420 642 496 628 560C608 660 552 746 480 746C408 746 352 660 332 560C318 496 310 420 314 330Z',
    back: 'M300 470C262 320 320 160 480 156C640 160 698 320 660 470L620 540H340Z',
    // Two cowlicks. They disagree about the way home.
    backHair: (svg, g) => tufts(g, H, [[430, 190, 300, 96, 44, 34], [540, 186, 678, 108, 42, -34, 'dark'], [330, 300, 250, 300, 34, 16, 'dark']]),
    ear: [2, 14, 1.06],
    eye: { w: 54, h: 46, b: 36, r: 25, dx: 84, y: 494, oy: 4, iy: 6, lid: 0.02, bag: 0.4, c: ['#4E6240', '#7C935A', '#B5C07C'], L: { gx: -13, gy: -5 }, R: { gx: 13, gy: 7, w: 50, h: 40 }, angry: { L: { gx: 12, lid: 0.2, slope: 6 }, R: { gx: -12, lid: 0.06 } } },
    brow: { L: [388, 390, -20], R: [572, 408, 24], La: [390, 402, -14], Ra: [570, 386, 20], d: 'M-50 8C-34 -12 10 -22 48 -8L50 6C14 -4 -22 2 -50 8Z', hi: 'M-28 -4Q0 -14 34 -7' },
    nose: (g, s, x, y = 578, k = 1) => NOSE.snub(g, s, x, y, k * 1.02),
    grin: { y: 652, w: 60, h: 46, sag: 6, lip: '#A8565C', lip2: '#D08A82' },
    mouth: (m, s, mood, svg) => {
      if (mood === 'annoyed') return lips(m, s, { up: 'M438 660Q462 640 480 648Q500 636 526 650Q484 656 438 660Z', low: 'M448 662Q484 676 518 654Q484 662 448 662Z', cut: 'M428 666Q452 646 478 656T536 644', a: '#A8565C', b: '#D08A82' });
      const d = 'M430 648Q456 630 480 640Q508 628 532 652Q520 688 486 690Q444 690 430 648Z';
      add(m, fill(d, '#35171F', { stroke: '#A8565C', 'stroke-width': 11, 'stroke-linejoin': 'round' }), inside(svg, d, fill('M430 676Q484 658 532 680V700H430Z', '#C76D66')));
      return add(m, card('M456 644H480V664Q468 672 456 664ZM482 644H506V666Q494 672 482 664Z', '#F4E9CD', { x: 1, y: 2 }), line('M418 640q-7 8 -2 18M544 642q8 8 4 18', s.deep, 4.5)); // teeth on the lip: about to say the wrong floor
    },
    mark: (g, s) => add(g, oval(366, 590, 26, 15, '#E3A79B', { opacity: 0.55 }), oval(596, 590, 24, 15, '#D08D80', { opacity: 0.5 }), line('M462 424q10 -10 22 0M456 408q14 -12 32 0', s.deep, 4, { opacity: 0.55 }), fill('M616 420C630 444 634 458 624 466C612 472 602 460 606 446Z', '#BFDDE2'), line('M614 448q-2 10 6 12', '#FFFFFF', 3)),
    hair: (svg, g) => {
      mane(svg, g, H, 'M298 474C262 326 300 176 440 156C584 134 698 214 668 384C668 420 664 446 660 474L636 450C638 396 626 352 598 324C566 350 526 340 500 304C470 348 402 356 366 322C338 352 326 400 322 450Z', [['M620 180C690 270 690 390 654 480H730V180Z', 0, '!dark'], ['M476 214C440 280 400 320 350 322M486 214C520 270 560 310 612 322M470 190C400 220 340 270 316 380M496 188C570 210 630 270 646 380', 7, 'deep'], ['M464 212C430 264 390 296 350 304M500 212C530 260 574 290 610 300M452 176C390 200 330 250 312 340M520 176C590 196 640 250 652 340', 8], ['M400 192Q354 216 332 258', 5, 'sheen']]);
      add(g, line('M480 206C466 202 462 188 474 182C492 176 506 192 498 208C490 222 464 224 452 210', H.deep, 6)); // a whorl, spinning like the compass
    },
    body: (svg, g, o) => {
      add(g, card(TORSO, K.base, { x: 10, y: 14, o: 0.34, edge: K.light }), inside(svg, TORSO, fill('M690 900C800 940 838 1050 850 1220H724C718 1090 714 980 690 900Z', K.shade), line('M210 1010Q226 1110 210 1210M750 1010Q734 1110 752 1210', K.deep, 6), fill('M100 1130H860V1166H100Z', '#EFE6CC', { opacity: 0.9 }), fill('M720 1130H860V1166H724Z', '#CDC3A2')));
      add(g, neck(S, o, 56));
      // Buttoned one hole off, the way the rest of the day went.
      add(g, card('M446 930L520 912V1160L446 1178Z', K.light, { x: 4, y: 7, edge: K.edge }), stitch('M456 940V1164M510 926V1152', K.shade));
      for (const y of [968, 1034, 1100]) add(g, oval(484, y + 4, 12, 12, NIGHT, { opacity: 0.3 }), oval(482, y, 12, 12, '#F4ECD8'), oval(478, y, 2, 2, K.deep), oval(486, y, 2, 2, K.deep));
      add(g, line('M470 1150h22', K.deep, 5));
      add(g, card('M408 852L350 888L372 984L484 930L430 906Z', K.light, { x: 5, y: 9, edge: K.edge }), card('M552 852L616 872L602 950L490 906L536 888Z', K.shade, { x: 5, y: 9, edge: K.light }), oval(566, 916, 10, 10, '#F4ECD8'));
      // Name badge. Pinned confidently, upside down.
      const b = at('translate(616 1066) rotate(172)');
      const win = 'M-46 -40H0V22H-46Z';
      add(b, card('M-58 -54H58V54H-58Z', '#FFF9EA', { x: -5, y: -8, edge: '#CDBF9F' }), fill('M-58 -54H58V-42H-58Z', '#5C7884'), fill(win, '#A9BDB5'), mini(svg, benzC, -23, -6, 0.1, win), line('M12 -22H44M12 -4H36M12 14H44', '#54706B', 6));
      add(g, b, line('M614 1126V1140', '#AEB7BF', 9));
    },
    left: (svg, o) => {
      const g = at('translate(182 1016)');
      // The map is upside down. Benz turned the neighbourhood instead.
      const m = at('translate(-8 -88) rotate(-5)');
      add(m, card('M-134 -112L-66 -132L4 -110L72 -130L140 -108V104L72 86L4 108L-66 88L-134 108Z', '#F2E8CB', { x: 9, y: 13, edge: '#CDB77F' }), fill('M-66 -132L4 -110V108L-66 88ZM72 -130L140 -108V104L72 86Z', '#DED0A8'));
      add(m, line('M-134 -30L-66 -48L4 -26L72 -44L140 -24M-20 -116V100M96 -122V92', '#FFFDF2', 15), line('M-134 -30L-66 -48L4 -26L72 -44L140 -24', '#C2B284', 2.4, { 'stroke-dasharray': '10 8' }));
      const house = (x, y, c) => at(`translate(${x} ${y}) rotate(180)`, fill('M8 -30H16V-10H8Z', '#6B5236'), card('M-18 -8H18V22H-18Z', '#FFF9EA', { x: -3, y: -4 }), card('M-27 -6L0 -32L27 -6Z', c, { x: -2, y: -3 }), fill('M-6 4H7V22H-6Z', '#4A5160'));
      add(m, house(-96, 34, '#7FA58F'), house(-56, 38, '#C98B63'), house(40, 34, '#7C93B4'), house(122, 26, '#C98B63'), house(48, -80, '#7FA58F'));
      add(m, line('M-104 72C-40 60 -60 -10 -14 -6C40 -2 40 60 4 52C-40 44 0 -30 60 -20C110 -10 80 66 124 62', '#C8463C', 6, { 'stroke-dasharray': '13 9' }), line('M-116 62l22 22M-94 62l-22 22', '#C8463C', 7));
      add(m, at('translate(-94 -74) rotate(180)', oval(0, 0, 24, 24, '#FFF9EA'), fill('M-9 4L0 -20L9 4Z', '#C8463C'), fill('M-9 -2L0 20L9 -2Z', '#4A5160')));
      // Key, bent by somebody else's lock.
      const k = at('translate(84 -204) rotate(196)');
      add(k, card('M-9 14C-10 40 6 48 0 72C-4 90 10 98 6 112H-14C-12 98 -22 88 -18 70C-14 50 -28 42 -27 14Z', '#C99B3F', { x: 4, y: 7 }), line('M-4 92h20M0 74h14', '#C99B3F', 10), oval(-14, -12, 34, 32, '#D9B24C'), oval(-14, -16, 13, 12, '#34465F'), line('M-40 -22Q-32 -40 -10 -40', '#F3DD93', 5));
      return add(g, k, m, leftHand(benzC, o, 40, 34, 6));
    },
    zoomEye: [490, 0.78],
    zTeeth: { kind: 'crooked', lip: '#A8565C', lip2: '#D08A82', up: [[22, 34], [25, 40, 2], [27, 44], [36, 56], [36, 54], [25, 40, -2], [24, 38], [22, 34]], nose: 1.05 },
    zHand: { wide: 0.98, len: [70, 80, 75, 58], fan: 1.3, lines: 'M112 158C140 162 154 184 146 212M116 154L158 164L150 176L190 168M130 142Q160 154 212 144' }, // even the life line takes a detour
    zEar: { ...sideHair('short'), collar: COLLAR.shirt },
  };
};

/* ================= 402 Jean: you have been warned ================= */
let jeanC;
const tri = (k = 1) => [card(`M0 ${-46 * k}L${50 * k} ${40 * k}Q${52 * k} ${48 * k} ${42 * k} ${48 * k}H${-42 * k}Q${-52 * k} ${48 * k} ${-50 * k} ${40 * k}Z`, INKY, { x: 4 * k, y: 7 * k }), fill(`M0 ${-32 * k}L${40 * k} ${39 * k}H${-40 * k}Z`, '#EBBE48'), fill(`M${-6 * k} ${-14 * k}H${6 * k}L${4 * k} ${14 * k}H${-4 * k}Z`, INKY), oval(0, 26 * k, 5.5 * k, 5.5 * k, INKY)];
const jean = () => {
  const S = TONES[2]; const H = hairTone('#35405a'); const K = cloth('#b8657f'); const Y = '#EBBE48';
  const TORSO = 'M104 1210C108 1060 134 960 256 912L396 866H564L704 912C826 960 852 1060 856 1210Z';
  const LENS = (s, k = 0) => { const X = (v) => 480 + s * (88 + v); return `M${X(-64 + k)} ${460 + k}L${X(74 - k)} ${436 + k * 1.5}L${X(62 - k)} ${520 - k}Q${X(56 - k)} ${542 - k} ${X(30)} ${542 - k}H${X(-30)}Q${X(-56 + k)} ${542 - k} ${X(-64 + k)} ${514 - k}Z`; };
  return {
    S, H, K, torso: TORSO, neckW: 58, sleeve: { sleeve: 'rib' },
    pose: 'translate(480 738) rotate(-2) translate(-480 -700)',
    lean: 'translate(482 746) rotate(3) scale(1.11) translate(-480 -700)',
    face: 'M308 340C310 240 388 200 480 200C572 200 650 240 652 340L656 520C656 600 626 660 580 700Q532 738 480 738Q428 738 380 700C334 660 304 600 304 520Z',
    back: 'M480 140C300 136 226 250 238 400L222 652Q226 678 254 680L390 684H570L706 680Q734 678 738 652L722 400C734 250 660 136 480 140Z',
    backHair: (svg, g) => add(g, line('M262 420L250 660M290 560L284 672M698 420L710 660M670 560L676 672', H.base, 15), line('M246 460L238 640M714 460L722 640', H.light, 6)),
    ear: [-16, 6, 0.9],
    eye: { w: 50, h: 34, b: 30, r: 24, dx: 88, y: 494, gx: 0, lid: 0.2, slope: -8, low: 0.2, oy: 0, iy: 10, hy: 4, bag: 0.4, c: ['#3C2A2A', '#6E4538', '#A8694A'], angry: { lid: 0.24, slope: -12, low: 0.4, hy: 6 } },
    brow: { L: [390, 420, 12], R: [570, 420, -12], La: [396, 428, 20], Ra: [564, 428, -20], d: 'M-54 -4L-48 -16L50 -10L54 8L-46 8Z', hi: 'M-34 -6L36 -2' },
    nose: (g, s, x, y = 580, k = 1) => NOSE.button(g, s, x, y, k * 0.95),
    grin: { y: 638, w: 70, h: 56, sag: -4, lip: '#8F3F48', lip2: '#B9656A' },
    mouth: (m, s, mood, svg) => {
      if (mood === 'drop') return lips(m, s, { up: 'M440 646Q480 634 520 646Z', low: 'M450 648Q480 664 510 648Z', cut: 'M434 648H526', a: '#8F3F48', b: '#B9656A' });
      const big = mood === 'annoyed' ? 14 : 0;
      const d = `M${422 - big} ${640 - big}Q450 ${612 - big} 480 ${622 - big}Q510 ${612 - big} ${538 + big} ${640 - big}L${524 + big} 684Q480 ${706 + big * 0.4} ${436 - big} 684Z`;
      add(m, fill(d, '#35171F', { stroke: '#8F3F48', 'stroke-width': 13, 'stroke-linejoin': 'round' }));
      return add(m, inside(svg, d, fill(`M400 600H560V${644 - big * 0.6}Q480 ${650 - big * 0.6} 400 ${644 - big * 0.6}Z`, '#F1E6CB'), line(`M446 610V${642 - big * 0.6}M468 610V${645 - big * 0.6}M492 610V${645 - big * 0.6}M514 610V${642 - big * 0.6}`, '#B3A17F', 2.6), fill('M436 700Q480 656 524 700Z', '#C76D66')), line(`M${402 - big} 628q-10 22 2 48M${558 + big} 628q10 22 -2 48`, s.deep, 5)); // all capitals
    },
    mark: (g, s) => add(g, line('M470 440L474 414M490 440L486 414', s.deep, 5, { opacity: 0.75 }), oval(356, 606, 28, 15, '#A85B45', { opacity: 0.4 }), oval(604, 606, 28, 15, '#8E4A38', { opacity: 0.4 })),
    hair: (svg, g) => {
      // Fringe cut with a ruler. The ruler was also warned.
      mane(svg, g, H, 'M280 456C250 300 320 146 480 146C640 146 710 300 680 456L648 448L640 396L596 402L590 380L578 402L500 404L492 378L480 404L402 402L394 382L384 402L320 396L312 448Z', [['M610 150C700 230 700 360 656 480H730V150Z', 0, '!dark'], ['M470 160C400 190 350 260 336 396M474 160C430 220 412 300 408 396M480 160C484 240 484 320 484 376M488 160C540 220 566 300 570 396M494 160C580 190 626 260 636 396', 6, 'deep'], ['M462 162C380 190 326 260 308 420M472 162C414 214 378 300 372 392M478 164C458 230 448 310 446 392M486 164C516 230 530 310 532 392M498 162C600 200 646 280 658 420', 8], ['M388 216Q352 246 336 294M436 226Q420 262 414 302', 6, 'sheen']]);
      add(g, line('M480 150V200', H.deep, 5));
    },
    wear: (svg, g) => {
      for (const s of [-1, 1]) add(g, fill(LENS(s), 'none', { stroke: NIGHT, 'stroke-width': 9, opacity: 0.24, transform: 'translate(2 8)' }), fill(LENS(s), 'none', { stroke: '#C8463C', 'stroke-width': 10, 'stroke-linejoin': 'round' }), fill(LENS(s, -3), 'none', { stroke: '#EE8F7C', 'stroke-width': 2.4, 'stroke-linejoin': 'round' }), line(`M${480 + s * 150} 446L${480 + s * 172} 440`, '#C8463C', 10));
      add(g, line('M456 484Q480 468 504 484', '#C8463C', 10), line('M344 520L358 532M520 520L534 532', '#FFFDF4', 4, { opacity: 0.8 }));
      // One clip. It is also a sign.
      add(g, at('translate(616 326) rotate(16)', ...tri(0.72)));
    },
    body: (svg, g, o) => {
      add(g, card('M270 930C250 840 330 800 480 800C630 800 710 840 690 930Z', K.deep, { x: 6, y: 9 }));
      add(g, card(TORSO, K.base, { x: 10, y: 14, o: 0.34, edge: K.light }), inside(svg, TORSO, fill('M694 900C810 950 844 1060 858 1220H724C718 1090 712 990 694 900Z', K.shade), line('M204 1010Q220 1110 204 1210M756 1010Q740 1110 758 1210', K.deep, 6)));
      add(g, neck(S, o, 58), card('M396 846C340 860 296 890 290 936C350 1000 430 1000 480 978C530 1000 610 1000 670 936C664 890 620 860 564 846C540 912 420 912 396 846Z', K.light, { x: 5, y: 10, edge: K.edge }), line('M402 856C430 922 530 922 558 856', K.shade, 6), stitch('M306 934Q390 984 480 960Q570 984 654 934', K.edge));
      // Caution tape. The perimeter is Jean.
      const T = 'M236 1044L262 990L716 1150L700 1210H640Z';
      const t = inside(svg, T, fill('M200 960H740V1240H200Z', Y));
      for (let i = 0; i < 11; i++) add(t, fill(`M${240 + i * 46} 960h22l-60 270h-22Z`, INKY));
      add(g, card(T, Y, { x: 5, y: 10 }), t, line('M262 990L716 1150', '#FFE394', 4));
      // Sticker: no drying clothes on the rail. The rail is sensitive.
      const n = at('translate(600 1030) rotate(-9)');
      add(n, card('M-46 -46H46V46H-46Z', '#FFF9EA', { x: 4, y: 7, edge: '#CDBF9F' }), fill('M-20 -14L-8 -18Q0 -8 8 -18L20 -14L26 2L14 6V24H-14V6L-26 2Z', '#5C7884'), oval(0, 0, 34, 34, 'none', { stroke: '#C8463C', 'stroke-width': 8 }), line('M-24 -24L24 24', '#C8463C', 8));
      add(g, n);
    },
    left: (svg, o) => {
      const g = at('translate(180 1016)');
      add(g, card('M-14 -190H10V240H-14Z', '#B98B5A', { x: 5, y: 7, edge: '#DDB583' }), line('M4 -190V200', '#8C6440', 6));
      const s = at('translate(-4 -250) rotate(-6)');
      add(s, card('M-16 -136Q0 -154 16 -136L136 76Q146 104 116 106H-116Q-146 104 -136 76Z', INKY, { x: 9, y: 13 }), fill('M-10 -118Q0 -130 10 -118L120 78Q126 90 112 90H-112Q-126 90 -120 78Z', Y), fill('M10 -118L120 78Q126 90 112 90H56Z', '#CF9E34'));
      // The exclamation mark has seen you.
      add(s, fill('M-19 -72Q0 -86 19 -72L11 14Q0 22 -11 14Z', INKY), oval(0, 50, 19, 19, INKY), oval(-1, -46, 13, 10, '#FFFDF4'), oval(3, -45, 5, 6, INKY));
      add(g, s);
      // Second notice, taped on the pole, for people who missed the first.
      const p = at('translate(-2 -98) rotate(4)');
      add(p, card('M-84 -34H84V38H-84Z', '#FFF9EA', { x: 5, y: 8, edge: '#CDBF9F' }), line('M-62 -12H40M-62 8H56', '#C8463C', 9), line('M-62 25H10', '#4A5160', 5), fill('M56 -20H68L65 4H59Z', '#C8463C'), oval(62, 14, 6, 6, '#C8463C'), fill('M-20 -46H20V-26H-20Z', '#E7D3A0', { opacity: 0.95 }));
      return add(g, p, leftHand(jeanC, o, 38, 40, 6));
    },
    zoomEye: [492, 0.76],
    zTeeth: { kind: 'stiff', lip: '#8F3F48', lip2: '#B9656A', up: [[23, 38], [25, 42], [27, 46], [32, 50], [32, 50], [27, 46], [25, 42], [23, 38]], low: [19, 20, 21, 22, 22, 21, 20, 19] },
    zHand: { wide: 1.02, len: [72, 80, 75, 58], fan: 0.6, cuff: 'rib', finger: (s, i, n, b) => { if (i === 2) add(s, fill(`M${-b - 1} ${-n * 0.52}H${b + 1}V${-n * 0.52 + 15}H${-b - 1}Z`, Y), line(`M${-b + 3} ${-n * 0.52 + 14}l8 -13M${-b + 13} ${-n * 0.52 + 14}l8 -13`, INKY, 4)); } },
    zEar: { ...sideHair('bob'), thin: 2, collar: COLLAR.hood, over: (g) => add(g, line('M150 24L250 2', '#C8463C', 9)) },
  };
};

/* ================= 404 May: moved out, one box behind ================= */
let mayC;
const may = () => {
  const S = TONES[0]; const H = hairTone('#1f2a2e'); const K = cloth('#5f8f8b'); const W = cloth('#EFE5D0'); const BOX = cloth('#C39A68');
  const TORSO = 'M134 1210C138 1060 172 968 296 928L416 874H544L664 928C788 968 822 1060 826 1210Z';
  return {
    S, H, K, torso: TORSO, neckW: 48,
    pose: 'translate(480 736) rotate(5) translate(-480 -700)',
    lean: 'translate(480 742) rotate(-4) scale(1.05) translate(-480 -700)',
    face: 'M324 350C326 246 398 200 480 200C562 200 634 246 636 350L634 500C630 580 590 660 530 716Q480 756 430 716C370 660 330 580 326 500Z',
    back: 'M306 470C262 320 330 172 480 168C630 172 698 320 654 470L600 540H360Z',
    backHair: (svg, g) => {
      add(g, card('M520 176C470 150 470 70 530 48C600 26 670 66 660 126C652 178 590 204 520 176Z', H.base, { x: 6, y: 10 }), line('M534 160C500 130 516 82 560 74C606 68 634 100 620 128C606 152 570 150 566 126', H.deep, 7), line('M524 146C500 110 520 66 566 58M640 90C652 120 632 156 596 168', H.light, 7), line('M546 62Q580 48 612 58', H.sheen, 4));
      tufts(g, H, [[640, 90, 712, 44, 16, 10], [540, 60, 498, 6, 16, 12, 'dark']]);
      // The marker from the last box label, still in the bun.
      add(g, at('translate(570 110) rotate(-32)', card('M-120 -11H74V11H-120Z', '#F4ECD8', { x: 4, y: 7 }), fill('M-120 2H74V11H-120Z', '#CDC1A4'), card('M-150 -13H-92V13H-150Z', '#C8463C', { x: 2, y: 3 }), fill('M74 -7H94V7H74Z', '#4A5160')));
      add(g, line('M560 90C606 84 640 104 620 136', H.base, 22), line('M562 84C604 78 634 96 626 122', H.light, 5));
    },
    ear: [6, 4, 0.92],
    eye: { w: 56, h: 32, b: 25, r: 26, dx: 84, y: 494, gx: 2, gy: 2, lid: 0.2, slope: 2, oy: -4, iy: 8, hy: 5, lash: 2, bag: 0.35, c: ['#3E4E3F', '#6F8560', '#AAB67F'], angry: { gx: -12, lid: 0.28, hy: 7 } },
    brow: { L: [390, 430, -2], R: [570, 424, 6], La: [392, 436, 8], Ra: [566, 412, -4], d: 'M-50 4C-28 -12 14 -14 50 0L48 7C14 -4 -24 -2 -50 4Z', hi: 'M-26 -4Q2 -9 30 -3' },
    nose: (g, s, x, y = 572, k = 1) => NOSE.long(g, s, x, y, k * 0.72),
    grin: { y: 644, w: 58, h: 38, sag: 14, lip: '#A34F58', lip2: '#CB7F7A' },
    mouth: (m, s, mood) => (mood === 'annoyed' ? lips(m, s, { up: 'M440 652Q464 634 480 642Q498 634 520 652Q482 650 440 652Z', low: 'M448 656Q482 676 512 656Z', cut: 'M434 656Q480 648 526 654', a: '#A34F58', b: '#CB7F7A' })
      : lips(m, s, { up: 'M434 648Q464 630 480 638Q498 630 530 644Q484 656 434 648Z', low: 'M446 654Q486 660 520 648Q500 680 478 678Q456 674 446 654Z', cut: mood === 'drop' ? 'M434 650H528' : 'M430 646Q480 662 536 638', marks: 'M542 628q9 7 6 16', a: '#A34F58', b: '#CB7F7A' })),
    mark: (g, s) => add(g, oval(366, 580, 28, 13, '#D9907E', { opacity: 0.4 }), oval(596, 580, 26, 13, '#C67E6C', { opacity: 0.4 }), oval(552, 612, 4, 4, s.deep), line('M356 540l10 5M596 544l12 -5', s.deep, 3, { opacity: 0.5 })),
    hair: (svg, g) => {
      const L = 'M452 176C340 184 290 270 302 400L304 470L328 448C330 390 350 340 396 314C440 288 462 244 464 200Z';
      const R = 'M446 178C570 146 672 230 660 400L656 470L632 448C632 392 616 340 580 312C520 296 470 250 456 204Z';
      mane(svg, g, H, L, [['M456 196C430 260 370 300 326 400M430 188C370 220 320 280 316 380', 7, 'deep'], ['M448 194C410 250 350 290 320 370M410 194C360 224 322 270 312 340', 7], ['M370 218Q334 250 322 292', 4, 'sheen']]);
      mane(svg, g, H, R, [['M610 190C680 270 676 390 650 480H710V190Z', 0, '!dark'], ['M462 198C510 260 580 290 632 390M500 184C570 210 620 270 640 380', 7, 'deep'], ['M476 196C530 250 590 280 640 370M530 186C590 212 630 260 646 340', 7], ['M560 200Q600 222 620 256', 4, 'sheen']]);
      locks(g, H, [[330, 330, 310, 540, 17, 14], [634, 330, 648, 520, 15, -10]]);
    },
    body: (svg, g, o) => {
      add(g, card(TORSO, W.base, { x: 10, y: 14, o: 0.34 }), neck(S, o, 48));
      add(g, line('M424 880Q480 936 538 878', W.shade, 14), line('M422 876Q480 928 540 874', '#FFF9EA', 9));
      add(g, inside(svg, TORSO, line('M440 960Q480 980 520 960M430 1040Q480 1062 530 1040M426 1120Q480 1142 534 1120', W.shade, 5)));
      const L = 'M416 872L296 928C172 968 138 1060 134 1210H420C424 1090 430 980 416 872Z'; const R = 'M544 872L664 928C788 968 822 1060 826 1210H540C536 1090 530 980 544 872Z';
      add(g, card(L, K.base, { x: 6, y: 8, edge: K.light }), card(R, K.base, { x: 6, y: 8, edge: K.light }), inside(svg, R, fill('M676 930C780 980 812 1070 826 1220H706C702 1100 694 1010 676 930Z', K.shade)));
      add(g, card('M414 868L388 878C408 980 400 1100 396 1210H424C430 1090 434 980 414 868Z', K.light, { x: 4, y: 6 }), card('M546 868L572 878C552 980 560 1100 564 1210H536C530 1090 526 980 546 868Z', K.shade, { x: 4, y: 6 }), line('M230 1020Q246 1110 230 1210M730 1020Q714 1110 732 1210', K.deep, 6));
      const knit = []; for (let y = 990; y < 1200; y += 34) for (const x of [270, 304, 338, 610, 644, 678]) knit.push(`M${x} ${y}l9 9l9 -9`);
      add(g, line(knit.join(''), K.deep, 3, { opacity: 0.5 }));
      for (const y of [990, 1080, 1170]) add(g, oval(554, y + 4, 11, 11, NIGHT, { opacity: 0.3 }), oval(552, y, 11, 11, BOX.base), oval(549, y, 2, 2, BOX.deep), oval(555, y, 2, 2, BOX.deep));
      // Empty key ring. She returned every one.
      add(g, line('M640 1030V1056', '#AEB7BF', 7), oval(640, 1094, 38, 38, 'none', { stroke: NIGHT, 'stroke-width': 9, opacity: 0.25, transform: 'translate(4 7)' }), oval(640, 1094, 38, 38, 'none', { stroke: '#C9D3D6', 'stroke-width': 9 }), oval(640, 1094, 31, 31, 'none', { stroke: '#8C989C', 'stroke-width': 3 }), oval(640, 1028, 9, 9, '#C9D3D6'));
    },
    left: (svg, o) => {
      const g = at('translate(184 1016)');
      const b = at('translate(-14 -122) rotate(-3)');
      // What she forgot: one bulb, one frame. The room did not remind her.
      const f = at('translate(48 -164) rotate(14)');
      add(f, card('M-52 -76H50V80H-52Z', '#8C6A48', { x: 5, y: 8, edge: '#B98F63' }), fill('M-38 -62H36V60H-38Z', '#CFE0DA'), fill('M-38 20L-10 -8L8 14L22 0L36 16V60H-38Z', '#7FA58F'), oval(16, -34, 11, 11, '#F0D58A'));
      const u = at('translate(-52 -176) rotate(-12)');
      add(u, card('M-20 34C-20 14 -46 2 -46 -32C-46 -62 -24 -80 0 -80C24 -80 46 -62 46 -32C46 2 20 14 20 34Z', '#F6E9B8', { x: 5, y: 8, edge: '#FFF9E2' }), fill('M14 34C16 10 34 -2 32 -36C30 -62 18 -76 4 -80C28 -80 46 -62 46 -32C46 2 20 14 20 34Z', '#DDCB8C'), line('M-12 30L-16 -18L-4 -6L6 -18L14 -6L16 -18L12 30', '#A87C3C', 4), fill('M-22 34H22V74H-22Z', '#AEB7BF'), line('M-22 46H22M-22 58H22', '#7E8A90', 4), line('M-30 -36Q-28 -56 -12 -62', '#FFFFFF', 6));
      add(b, card('M-120 -100L-90 -140H108L128 -100Z', BOX.deep, { x: 6, y: 9 }), u, f);
      const B = 'M-124 -100H128L118 116H-114Z';
      add(b, card(B, BOX.base, { x: 9, y: 13, edge: BOX.light }), inside(svg, B, fill('M70 -110H140V130H60Z', BOX.shade), fill('M-20 -100H22V-30H-20Z', '#E7D3A0'), line('M-116 -88H122', BOX.shade, 5)), card('M-124 -100L-164 -52L-54 -46L-20 -100Z', BOX.light, { x: 4, y: 9 }), card('M128 -100L160 -58L52 -48L22 -100Z', BOX.base, { x: 4, y: 9, edge: BOX.light }));
      // Label: heart for everyone, cross for the water machine.
      add(b, card('M-92 -26H92V72H-92Z', '#FFF9EA', { x: 3, y: 5, edge: '#CDBF9F' }), fill('M-46 48C-84 20 -76 -8 -58 -8C-50 -8 -46 -2 -46 4C-46 -2 -42 -8 -34 -8C-16 -8 -8 20 -46 48Z', '#C8463C'), card('M20 -14H66V60H20Z', '#5C7884', { x: 2, y: 3 }), fill('M27 -6H59V20H27Z', '#BFD9DD'), line('M36 30v12M50 30v12', '#F4ECD8', 4), line('M10 -18L76 62M76 -18L10 62', '#C8463C', 7));
      return add(g, b, leftHand(mayC, o, 42, 26, 6));
    },
    zoomEye: [490, 0.8],
    zTeeth: { kind: 'smile', lip: '#A34F58', lip2: '#CB7F7A', up: [[21, 34], [23, 38], [25, 42], [31, 48], [31, 48], [25, 42], [23, 38], [21, 34]], nose: 0.95 },
    zHand: { wide: 0.86, len: [76, 88, 82, 62], fan: 0.9, finger: (s, i, n, b) => { if (i === 1) add(s, line(`M${-b} ${-n * 0.2}Q0 ${-n * 0.2 + 5} ${b} ${-n * 0.2}`, '#E9B9A2', 5)); } }, // where the key ring used to sit
    zEar: { ...sideHair('up'), jaw: 'long', thin: 9, collar: (g, K0, S0) => add(g, card('M0 226Q70 206 84 208Q150 240 226 208Q270 208 320 226V260H0Z', W.base, { x: 0, y: -3 }), card('M0 214Q50 204 82 204L118 260H0Z', K0.base, { x: 4, y: 4, edge: K0.light }), card('M320 214Q270 204 230 204L200 260H320Z', K0.shade, { x: -3, y: 4 })) },
  };
};

benzC = once(benz); jeanC = once(jean); mayC = once(may);
export const BENZ = person(benzC); export const JEAN = person(jeanC); export const MAY = person(mayC);
