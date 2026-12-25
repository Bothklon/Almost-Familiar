/** Floor 3, hand drawn: 301 Oat, 303 Ton, 304 Ice. */
import { add, fill, line, oval, card, at, inside, stitch, TONES, cloth, hairTone, NOSE, person, once, neck, locks, tufts, mane, lips, sideHair, COLLAR, leftHand, CREAM, NIGHT, INKY, el } from './heroKit.js';

/* ================= 301 Oat: buries time capsules, forgets where ================= */
let oatC;
const oat = () => {
  const S = TONES[2]; const H = hairTone('#35405a'); const K = cloth('#5f8f8b'); const VEST = cloth('#B98B4E');
  const TORSO = 'M100 1210C104 1020 132 930 258 898L394 860H566L702 898C828 930 856 1020 860 1210Z';
  return {
    S, H, K, torso: TORSO, neckW: 72,
    pose: 'translate(486 740) rotate(-5) translate(-480 -696)',
    lean: 'translate(480 746) rotate(6) scale(1.09) translate(-480 -696)',
    face: 'M302 320C306 236 380 200 480 200C580 200 654 236 658 320L664 560C668 640 618 700 560 726Q480 742 400 726C342 700 292 640 296 560Z',
    back: 'M480 138C320 132 240 220 250 380C252 540 226 660 176 800C216 850 330 850 400 812H560C630 850 744 850 784 800C734 660 708 540 710 380C720 220 640 132 480 138Z',
    backHair: (svg, g) => { add(g, line('M262 480Q258 660 206 806M296 560Q300 720 256 826M698 480Q702 660 754 806M664 560Q660 720 704 826', H.base, 16), line('M254 540Q244 680 196 776M706 540Q716 680 764 776M314 640Q316 750 290 822', H.light, 6)); tufts(g, H, [[210, 700, 146, 758, 26, 12], [750, 700, 818, 752, 26, -12]]); },
    ear: [-20, 10, 0.98],
    eye: { w: 52, h: 42, b: 32, r: 28, dx: 86, y: 490, gx: 5, gy: -8, lid: 0.04, low: 0.4, oy: 6, iy: 8, bag: 0.3, c: ['#59402C', '#8C6A42', '#BF9A5C'], angry: { gx: -10, gy: -12, low: 0, L: { lid: 0.32 } } },
    brow: { L: [386, 406, -10], R: [574, 396, 12], La: [390, 420, 10], Ra: [572, 382, -4], d: 'M-58 8C-40 -18 14 -24 56 -4L56 14C16 0 -24 4 -56 16Z', hi: 'M-36 -5Q-4 -14 38 -4' },
    nose: (g, s, x, y = 568, k = 1) => NOSE.broad(g, s, x, y, k),
    grin: { y: 634, w: 90, h: 62, sag: 24, lip: '#8F4A44', lip2: '#B9705E' },
    mouth: (m, s, mood, svg) => {
      if (mood === 'annoyed') return lips(m, s, { up: 'M430 650Q470 632 530 644Q484 654 430 650Z', low: 'M446 654Q484 674 520 650Z', cut: 'M422 656Q466 636 500 648T542 640', marks: 'M412 646v18', a: '#8F4A44', b: '#B9705E' });
      if (mood === 'drop') return lips(m, s, { up: 'M432 648Q480 632 528 648Z', low: 'M444 650Q480 672 516 650Z', cut: 'M426 650H534', a: '#8F4A44', b: '#B9705E' });
      const d = 'M392 616Q484 650 572 606C570 660 536 692 484 694C432 694 396 662 392 616Z';
      add(m, fill(d, '#35171F', { stroke: '#8F4A44', 'stroke-width': 15, 'stroke-linejoin': 'round' }));
      return add(m, inside(svg, d, fill('M380 596H590V636Q480 670 380 640Z', '#F3E7C8'), line('M418 610V656M446 616V656M512 612V654M540 604V648', '#B7A276', 2.6), fill('M474 610H488V664H474Z', '#35171F'), fill('M430 700Q488 654 548 696Z', '#C76D66')), line('M372 602q-10 12 -4 28M592 590q10 12 4 28', s.deep, 5)); // the gap is original
    },
    mark: (g, s) => add(g, line('M340 580Q330 628 350 664M620 576Q632 624 612 662', s.deep, 5, { opacity: 0.55 }), oval(352, 566, 26, 13, '#B0684C', { opacity: 0.5 }), oval(610, 562, 26, 13, '#9A5A42', { opacity: 0.5 }), line('M330 546l12 5M336 534l10 6M626 540l-12 5', s.deep, 3, { opacity: 0.6 })),
    hair: (svg, g) => {
      const L = 'M430 168C330 170 272 250 280 380C282 420 280 440 278 470L312 456C322 400 336 356 366 326C410 300 432 250 434 206Z';
      const R = 'M424 170C540 128 680 200 682 370C682 410 684 440 684 470L650 456C642 396 630 356 604 332C530 326 460 280 430 208Z';
      mane(svg, g, H, L, [['M428 190C372 240 320 310 300 460M420 178C346 220 300 300 288 430', 7, 'deep'], ['M428 206C390 250 340 310 318 420M404 184C336 226 304 300 296 380', 8], ['M370 200Q330 226 314 270', 5, 'sheen']]);
      mane(svg, g, H, R, [['M640 220C700 310 700 410 680 480H750V200Z', 0, '!dark'], ['M436 200C500 270 590 290 640 360M446 180C530 230 620 250 662 420', 7, 'deep'], ['M440 190C510 250 600 270 650 380M470 172C560 190 640 250 668 360M452 226C500 276 560 306 612 318', 8], ['M520 172Q590 186 630 226', 5, 'sheen']]);
      // Bandana that used to be a map.
    },
    wear: (svg, g) => {
      const d = 'M278 366C300 288 372 252 480 252C588 252 660 288 682 366L676 398C650 326 580 298 480 298C380 298 310 326 284 398Z';
      add(g, card(d, '#D9704E', { x: 3, y: 9, edge: '#F0A07E' }), inside(svg, d, fill('M600 240L690 300V410H640Z', '#A9523A'), line('M330 330q14 -14 22 0t22 -2M440 278q14 -10 24 2t26 -4M560 292q14 -8 22 6t24 4', '#FFE9CF', 4), line('M392 294l14 14m0 -14l-14 14M520 268l12 12m0 -12l-12 12M632 330l12 12m0 -12l-12 12', '#FFF3DC', 5)));
    },
    body: (svg, g, o) => {
      add(g, card(TORSO, K.base, { x: 10, y: 14, o: 0.34, edge: K.light }), inside(svg, TORSO, fill('M690 880C810 930 850 1020 862 1220H716C712 1080 710 960 690 880Z', K.shade), line('M200 1000Q218 1100 200 1210M758 1000Q744 1100 762 1210', K.deep, 6)));
      add(g, neck(S, o, 72), line('M402 874Q480 948 560 870', K.deep, 16), line('M400 870Q480 940 562 866', K.light, 11));
      add(g, card('M388 864L330 882C300 980 290 1100 292 1210H436C430 1100 420 960 388 864Z', VEST.base, { x: 6, y: 9, edge: VEST.light }), card('M572 864L630 882C660 980 670 1100 668 1210H524C530 1100 540 960 572 864Z', VEST.shade, { x: 6, y: 9 }), stitch('M382 884C410 970 420 1100 424 1210M578 884C550 970 540 1100 536 1210', VEST.edge));
      for (const [x, w, c] of [[308, 108, VEST.light], [546, 108, VEST.base]]) add(g, card(`M${x} 1094H${x + w}V1210H${x}Z`, c, { x: 3, y: 6 }), card(`M${x - 4} 1080H${x + w + 4}V1118L${x + w / 2} 1130L${x - 4} 1118Z`, c, { x: 2, y: 5, edge: VEST.edge }), oval(x + w / 2, 1112, 6, 6, '#E2B04A'));
      // Reminder card pinned to himself: a hole, an arrow, a question mark.
      const n = at('translate(604 1000) rotate(6)');
      add(n, card('M-46 -44H46V44H-46Z', '#F4E08E', { x: 4, y: 7 }), line('M-30 24Q-14 8 2 24', '#6B5236', 7), line('M-14 -28V2M-24 -8L-14 4L-4 -8', '#C8463C', 6), line('M16 -20Q18 -34 28 -30Q38 -22 26 -10V-2', '#4A5160', 6), oval(26, 10, 4, 4, '#4A5160'), oval(0, -40, 7, 7, '#C8463C'));
      add(g, n);
    },
    left: (svg, o) => {
      const g = at('translate(180 1016)');
      // Capsule tin, taped, dated, already lost twice.
      const t = at('translate(-8 -120) rotate(-6)');
      const B = 'M-92 -94H88V104Q-2 128 -92 104Z';
      add(t, card(B, '#A9B9B4', { x: 9, y: 12, edge: '#DDE8E2' }), inside(svg, B, fill('M44 -100H100V130H30Z', '#7E928D'), fill('M-100 -30H100V52H-100Z', '#D9704E'), fill('M42 -30H100V52H36Z', '#A9523A'), line('M-70 -90V110', '#E9F1EC', 8)), card('M-104 -124H100V-86Q-2 -66 -104 -86Z', '#C3D0CB', { x: 5, y: 8, edge: '#EEF5F0' }), fill('M50 -124H100V-86Q74 -80 46 -78Z', '#93A6A0'));
      add(t, oval(-14, 12, 34, 34, '#FFF3DC'), line('M-14 -10V14L4 24', '#4A5160', 7), line('M-14 -20v5M-14 44v-5M-46 12h5M18 12h-5', '#4A5160', 4));
      add(t, fill('M-60 -142L-34 -146L-22 -60L-48 -56Z', '#E7D3A0', { opacity: 0.95 }), fill('M22 -148L48 -144L40 -58L14 -62Z', '#E7D3A0', { opacity: 0.95 }));
      // The map says X. So do the other four maps.
      const m = at('translate(-36 -286) rotate(-9)');
      add(m, card('M-92 -58L-44 -70L6 -56L56 -70L104 -56V62L56 48L6 62L-44 48L-92 60Z', '#F2E3BE', { x: 6, y: 9, edge: '#CDB77F' }), fill('M-44 -70L6 -56V62L-44 48ZM56 -70L104 -56V62L56 48Z', '#DCC795'), line('M-74 32Q-50 -10 -20 14T36 -6', '#6B5236', 5, { 'stroke-dasharray': '10 9' }), line('M48 -30l26 26M74 -30l-26 26M-70 -36l14 14M-56 -36l-14 14M-14 -34l14 14M0 -34l-14 14M22 26l14 14M36 26l-14 14', '#C8463C', 6));
      return add(g, m, t, leftHand(oatC, o, 42, 30, 8));
    },
    hand: (g, flip) => { if (flip) return; add(g, line('M30 -9Q38 -12 46 -6', '#C8463C', 7), line('M38 -8C34 -30 56 -28 42 -10C60 -20 64 2 42 -8', '#C8463C', 4)); }, // string so he remembers. Remembers what?
    zoomEye: [490, 0.75],
    zTeeth: { kind: 'smile', lip: '#8F4A44', lip2: '#B9705E', up: [[22, 36], [24, 40], [27, 46], [32, 52, 1], [9, 0], [32, 52, -1], [27, 45], [24, 40], [22, 36]].filter((t) => t[1]), over: (c, o) => { if (!o.teeth) add(c, fill('M155 86h7l-1 56h-5Z', '#35171F')); }, tone: ['#F1E2BA', '#E4D09E', '#BCA36B'] },
    zHand: { wide: 1.12, len: [66, 76, 71, 54], fan: 1, finger: (s, i, n, b) => { if (i === 0) add(s, line(`M${-b} ${-n * 0.46}Q0 ${-n * 0.46 + 4} ${b} ${-n * 0.46}`, '#C8463C', 5), line(`M0 ${-n * 0.44}q-16 -14 -14 2q6 6 14 -2q14 -16 16 0q-4 8 -16 0l-6 14m6 -14l8 13`, '#C8463C', 3)); }, palm: (g, s) => add(g, oval(132, 144, 6, 4, s.light), oval(158, 142, 6, 4, s.light), oval(184, 144, 6, 4, s.light)) },
    zEar: { ...sideHair('long'), jaw: 'square', over: (g) => add(g, line('M130 -2Q170 10 246 -4', '#D9704E', 16)) },
  };
};

/* ================= 303 Ton: 0 wins, vending machine undefeated ================= */
let tonC;
const ton = () => {
  const S = TONES[0]; const H = hairTone('#1f2a2e'); const K = cloth('#7d6aa0'); const CAN = cloth('#C8463C');
  const TORSO = 'M84 1210C88 1010 120 922 250 890L392 852H568L710 890C840 922 872 1010 876 1210Z';
  return {
    S, H, K, torso: TORSO, neckW: 72, sleeve: { sleeve: 'rib' },
    pose: 'translate(480 744) rotate(-3) translate(-480 -696)',
    lean: 'translate(486 752) rotate(4) scale(1.13) translate(-480 -696)',
    face: 'M306 300C318 226 390 200 480 200C570 200 642 226 654 300L652 540L618 650L548 730H412L342 650L308 540Z',
    back: 'M300 450C274 300 330 176 480 172C630 176 686 300 660 450L600 520H360Z',
    backHair: (svg, g) => tufts(g, H, [[330, 290, 250, 176, 46, 10, 'dark'], [380, 230, 326, 84, 50, 8], [450, 196, 430, 44, 48, 6, 'dark'], [520, 196, 554, 42, 48, -6], [590, 236, 658, 92, 50, -8, 'dark'], [636, 300, 722, 188, 44, -8]]),
    ear: [-6, 4, 1],
    eye: { w: 58, h: 34, b: 28, r: 23, dx: 88, y: 492, gx: -5, lid: 0.26, slope: -12, low: 0.35, oy: -2, iy: 14, hy: 5, bag: 0.8, c: ['#4A3426', '#785234', '#AA7B48'], L: { gx: 7 }, R: { gx: -7 }, angry: { lid: 0.27, slope: -13, low: 0.45, r: 19, hy: 7 } },
    brow: { L: [394, 440, 17], R: [566, 440, -17], La: [398, 452, 21], Ra: [562, 452, -21], d: 'M-66 -6L-50 -22L44 -16L62 0L56 14L-30 8Z', hi: 'M-44 -10L40 -6' },
    nose: (g, s, x, y = 570, k = 1) => NOSE.hook(g, s, x, y, k * 0.9),
    grin: { y: 638, w: 72, h: 46, sag: 0 },
    mouth: (m, s, mood) => (mood === 'annoyed' ? add(m, fill('M414 634Q480 614 546 634L540 672Q480 686 420 672Z', '#9A4A4C'), fill('M424 638Q480 624 536 638L531 664Q480 676 429 664Z', '#F1E6CB'), line('M428 652Q480 656 534 652M450 634V668M472 630V672M494 630V672M516 634V668', '#A9966F', 3), line('M402 630q-8 18 2 40M558 630q8 18 -2 40', s.deep, 5))
      : lips(m, s, { up: 'M424 654Q456 628 480 636Q504 628 540 650Q484 646 424 654Z', low: 'M444 656Q484 648 524 656Q486 676 444 656Z', cut: 'M416 662Q452 638 484 646T548 654', marks: 'M408 656q-10 6 -8 18M556 648q10 8 8 18M446 688Q480 678 516 688' })),
    mark: (g, s) => { add(g, line('M464 462Q474 442 466 420M496 462Q486 442 494 420', s.deep, 5.5, { opacity: 0.8 }), line('M392 604Q376 624 382 648M568 604Q584 624 578 648', s.deep, 4.5, { opacity: 0.6 }));
      // Plaster on the chin. The machine has a corner.
      add(g, at('translate(538 700) rotate(-34)', card('M-34 -12Q-38 -12 -38 0Q-38 12 -34 12H34Q38 12 38 0Q38 -12 34 -12Z', '#E9C79C', { x: 2, y: 4, edge: '#B98F63' }), fill('M-11 -11H11V11H-11Z', '#F8E6C8'))); },
    hair: (svg, g) => {
      mane(svg, g, H, 'M292 466C262 300 330 172 480 168C630 172 698 300 668 466L642 444L634 370L604 330L590 372L552 308L530 366L484 296L440 364L410 306L372 370L354 330L324 372L318 444Z', [['M620 230C690 310 690 410 660 480H730V230Z', 0, '!dark'], ['M480 190L484 300M410 200L410 312M552 200L552 316M350 250L354 336M606 246L604 336', 7, 'deep'], ['M446 200L440 340M516 200L528 340M382 230L374 350M582 226L590 350', 9], ['M334 280L322 350', 6], ['M420 188Q376 204 350 240', 5, 'sheen']]);
    },
    body: (svg, g, o) => {
      add(g, card(TORSO, K.base, { x: 10, y: 14, o: 0.34, edge: K.light }), inside(svg, TORSO, fill('M196 896L330 868L300 1220H60Z', '#EDE4CF'), fill('M630 868L764 896L900 1220H660Z', '#CFC4AB'), line('M330 868L300 1220M630 868L660 1220', K.deep, 8), line('M200 1010Q212 1100 194 1210M760 1010Q748 1100 766 1210', '#A99C7F', 6)));
      add(g, neck(S, o, 72));
      add(g, line('M402 866Q480 940 560 862', K.deep, 30, { transform: 'translate(0 5)' }), line('M400 862Q480 934 562 858', K.light, 26), line('M420 880l10 14M448 898l6 16M480 906v17M512 898l-6 16M540 880l-10 14', K.shade, 5), line('M480 930V1210', K.deep, 8), line('M480 940V1210', '#AEB7BF', 4, { 'stroke-dasharray': '7 5' }), card('M470 1000H490L494 1036H466Z', '#AEB7BF', { x: 2, y: 4 }));
      // Varsity patch: a zero. Below it, every coin that did not come back.
      const p = at('translate(386 1030)');
      add(p, card('M-46 -56H46L54 0L46 56H-46L-54 0Z', '#EDE4CF', { x: 4, y: 7 }), oval(0, 0, 20, 30, 'none', { stroke: CAN.base, 'stroke-width': 13 }), stitch('M-38 -47H38L45 0L38 47H-38L-45 0Z', K.deep, 2.4));
      add(g, p, card('M548 1100L650 1086L654 1104L552 1118Z', K.deep, { x: 2, y: 4 }));
      for (const [x, y] of [[566, 1092], [592, 1084], [620, 1080]]) g.insertBefore(at(`translate(${x} ${y})`, oval(3, 4, 17, 17, NIGHT, { opacity: 0.3 }), oval(0, 0, 17, 17, '#D9B24C'), oval(0, 0, 11, 11, '#F0D58A')), g.lastChild);
    },
    left: (svg, o) => {
      const g = at('translate(180 1016)');
      // Exhibit A: it was dented on arrival. The straw is for dignity.
      const c = at('translate(-2 -112) rotate(-7)');
      const B = 'M-74 -112L70 -112C76 -80 78 -50 60 -34C44 -20 46 -4 64 12C80 30 78 80 70 120H-74C-80 86 -80 60 -66 40C-50 22 -58 0 -72 -14C-82 -40 -80 -80 -74 -112Z';
      add(c, line('M20 -120L44 -214L92 -230', '#F4ECD8', 13), line('M22 -122L46 -212', '#C8463C', 5, { 'stroke-dasharray': '10 12' }));
      add(c, card(B, CAN.base, { x: 9, y: 12, edge: CAN.light }), inside(svg, B, fill('M34 -120H100V130H26Z', CAN.shade), fill('M-90 -6L90 -52V-14L-90 34Z', '#FFF3DC'), fill('M30 -38L90 -52V-14L30 2Z', '#D9CDB2'), line('M60 -34L16 -18L62 10M-68 -12L-28 6L-66 40M14 -18L-6 -30M-28 6L-10 20', CAN.deep, 6), line('M-52 -104V-24M-50 50V112', '#F0A294', 9)));
      add(c, card('M-66 -130H62L72 -108H-76Z', '#C9D3D6', { x: 3, y: 5, edge: '#F0F5F5' }), card('M-76 114H72L62 136H-66Z', '#AEB9BD', { x: 3, y: 5 }), oval(-8, -124, 20, 5, '#6E7A80'));
      add(g, c);
      // Scorecard: machine in stamps, Ton in hope.
      const s = at('translate(-66 -318) rotate(-12)');
      add(s, card('M-66 -58H88V58H-66Z', '#FFF9EA', { x: 6, y: 9, edge: '#CDBF9F' }), card('M-50 -42H-14V36H-50Z', '#5C7884', { x: 2, y: 3 }), fill('M-44 -35H-20V4H-44Z', '#BFD9DD'), line('M-42 18H-22', '#F4ECD8', 5), line('M4 -30v26M14 -30v26M24 -30v26M34 -30v26M0 -8L38 -26M52 -30v26M62 -30v26M72 -30v26', CAN.base, 5), oval(20, 28, 11, 13, 'none', { stroke: '#4A5160', 'stroke-width': 6 }));
      return add(g, s, leftHand(tonC, o, 34, 30, 8));
    },
    zoomEye: [492, 0.77],
    zTeeth: { kind: 'stiff', up: [[22, 38], [24, 44], [27, 47], [33, 46], [33, 46], [27, 47], [24, 44], [22, 38]], low: [19, 20, 20, 22, 22, 20, 20, 19], over: (c, o) => { if (o.teeth !== 'uniform') add(c, fill('M126 150L136 134L146 150Z', '#35171F')); }, nose: 1 },
    zHand: { wide: 1.08, len: [70, 78, 73, 57], fan: 0.7, cuff: 'rib', palm: (g) => add(g, oval(168, 190, 17, 17, 'none', { stroke: '#C98F72', 'stroke-width': 4 }), line('M163 184h10M163 190h10', '#C98F72', 3)) }, // coin pressed in too long
    zEar: { ...sideHair('short'), jaw: 'square' },
  };
};

/* ================= 304 Ice: replies from inside the dream ================= */
let iceC;
const ice = () => {
  const S = TONES[3]; const H = hairTone('#2b2430'); const K = cloth('#5c7fa8'); const PJ = { ...cloth('#8FA9C4'), light: '#B7CADC' }; const FISH = ['#6F9AA8', '#3F6675', '#DCE9E4'];
  const TORSO = 'M130 1210C134 1070 170 980 296 936L412 880H548L664 936C790 980 826 1070 830 1210Z';
  const fish = (t) => at(t, fill('M-70 0C-44 -34 20 -36 52 -4L86 -28V28L52 6C20 36 -44 34 -70 0Z', FISH[0]), fill('M-70 0C-44 -34 20 -36 52 -4C20 -12 -40 -10 -70 0Z', FISH[1]), fill('M-60 8C-30 30 20 30 46 10Q0 18 -60 8Z', FISH[2]), line('M-26 -26q8 10 2 16M-6 -29q8 11 2 18M14 -27q8 10 2 17M34 -20q6 8 2 12', '#24414D', 5), oval(-50, -3, 6, 6, '#FFFDF4'), oval(-50, -3, 3, 3, INKY));
  return {
    S, H, K, torso: TORSO, neckW: 50,
    pose: 'translate(476 744) rotate(9) translate(-478 -700)',
    lean: 'translate(480 746) rotate(-7) scale(1.03) translate(-480 -700)',
    face: 'M318 360C322 252 390 204 480 204C570 204 638 252 642 360C646 450 636 540 604 612C576 680 530 734 480 734C430 734 384 680 356 612C324 540 314 450 318 360Z',
    back: 'M296 480C258 320 322 164 480 160C638 164 702 320 664 480L640 560H320Z',
    backHair: (svg, g) => tufts(g, H, [[318, 420, 246, 452, 34, -18, 'dark'], [600, 220, 676, 132, 46, -30], [540, 184, 580, 96, 36, 20, 'dark']]),
    ear: [2, 10, 0.94],
    eye: { w: 58, h: 34, b: 30, r: 30, dx: 86, y: 500, lid: 0.46, slope: 8, oy: 8, iy: 4, gy: -2, hy: 14, bag: 0.9, c: ['#3F5674', '#6C8AAE', '#A9C2D9'], L: { lid: 0.52 }, R: { gx: 7 }, angry: { lid: 0.24, L: { lid: 0.4 } } },
    brow: { L: [388, 436, -4], R: [572, 424, 10], La: [390, 438, 2], Ra: [570, 418, -2], d: 'M-46 5C-26 -8 10 -12 44 -4L44 5C12 -2 -22 2 -46 5Z', hi: 'M-24 -2Q0 -7 28 -3' },
    nose: (g, s, x, y = 574, k = 1) => NOSE.button(g, s, x, y, k * 0.78),
    grin: { y: 644, w: 54, h: 40, sag: 8, lip: '#AE5C62', lip2: '#D28E86' },
    mouth: (m, s, mood) => (mood === 'annoyed' ? lips(m, s, { up: 'M444 652Q464 640 480 646Q498 640 518 652Z', low: 'M452 654Q480 672 510 654Z', cut: 'M438 654H524', a: '#AE5C62', b: '#D28E86' })
      : add(m, fill('M452 648Q462 632 480 638Q498 632 510 648Q514 676 482 678Q450 676 452 648Z', '#AE5C62'), fill('M462 650Q480 642 500 650Q502 666 482 667Q462 666 462 650Z', '#35171F'), fill('M466 649Q480 643 496 649V654H466Z', '#F1E6CB'), line('M440 642q-6 8 0 16M520 642q6 8 0 16', s.deep, 4), fill('M500 668C508 682 512 692 506 698C498 704 492 694 496 684Z', '#CFE3E4'), line('M502 680v8', '#FFFFFF', 3))),
    mark: (g, s) => add(g, line('M586 548Q606 580 594 628M604 540Q628 584 612 634M574 566L612 556M572 592L616 588M566 616L604 618', '#C98C7C', 4.5, { opacity: 0.7 }), oval(372, 590, 26, 15, '#E3A79B', { opacity: 0.55 })), // the pillow signed off on this one
    hair: (svg, g) => {
      const L = 'M400 186C310 220 286 320 300 480L328 462C330 400 344 350 372 322C392 296 402 246 408 214Z';
      const R = 'M394 188C500 134 660 190 670 350C672 400 668 440 660 480L636 460C640 410 632 366 610 340C530 340 430 300 402 216Z';
      mane(svg, g, H, L, [['M400 206C350 260 322 340 316 470', 7, 'deep'], ['M396 200C340 250 314 320 308 430', 8]]);
      mane(svg, g, H, R, [['M620 200C690 300 690 400 656 490H730V200Z', 0, '!dark'], ['M410 214C480 290 580 300 640 380M420 192C510 240 610 260 654 420', 7, 'deep'], ['M412 204C490 266 590 280 648 400M450 180C540 196 620 240 656 350', 8], ['M500 176Q570 184 614 220', 5, 'sheen']]);
    },
    wear: (svg, g) => {
      // The mask is awake so Ice does not have to be.
      const M = 'M326 288C350 250 420 238 480 246C540 238 610 250 634 288C646 330 620 376 566 378C528 380 502 364 480 348C458 364 432 380 394 378C340 376 314 330 326 288Z';
      add(g, line('M326 306Q300 316 294 340M634 306Q660 316 666 340', PJ.shade, 16), card(M, PJ.base, { x: 4, y: 11, edge: PJ.light }), inside(svg, M, fill('M560 230H660V390H540Q600 340 560 230Z', PJ.shade)), stitch('M338 292C360 264 420 252 480 258C540 252 600 264 622 292C632 328 610 364 566 366C530 368 504 352 480 336C456 352 430 368 394 366C350 364 328 328 338 292Z', CREAM));
      for (const s of [-1, 1]) add(g, oval(480 + s * 78, 312, 38, 26, '#FFFDF4'), oval(480 + s * 78 + 6, 314, 17, 18, '#6E9A5B'), oval(480 + s * 78 + 6, 314, 8, 9, INKY), line(`M${480 + s * 78 - 38} 304Q${480 + s * 78} 268 ${480 + s * 78 + 38} 304M${480 + s * 78 - 24} 286l-7 -12M${480 + s * 78} 280v-13M${480 + s * 78 + 24} 286l7 -12`, INKY, 5));
      locks(g, H, [[430, 214, 410, 268, 20, -8]]);
    },
    body: (svg, g, o) => {
      add(g, card(TORSO, K.base, { x: 10, y: 14, o: 0.34, edge: K.light }));
      const c = inside(svg, TORSO, fill('M660 920C780 980 824 1080 834 1220H716C710 1100 700 1010 660 920Z', K.shade));
      for (const [x, y, k] of [[262, 1010, 0.5], [386, 1130, 0.5], [616, 1080, 0.5], [664, 980, 0.45], [276, 1180, 0.45], [560, 1190, 0.45]]) add(c, line(`M${x + 20 * k} ${y - 30 * k}A${34 * k} ${34 * k} 0 1 0 ${x + 34 * k} ${y + 18 * k}A${28 * k} ${28 * k} 0 0 1 ${x + 20 * k} ${y - 30 * k}Z`, PJ.light, 5));
      add(g, c, line('M224 1030Q242 1120 226 1210M738 1030Q722 1120 740 1210', K.deep, 6), neck(S, o, 50));
      add(g, card('M446 952H514V1210H446Z', K.light, { x: 3, y: 5 }));
      for (const y of [1000, 1070, 1140]) add(g, oval(482, y + 4, 11, 11, NIGHT, { opacity: 0.3 }), oval(480, y, 11, 11, '#F4ECD8'));
      add(g, card('M424 868L366 900L396 986L478 954L436 926Z', K.light, { x: 5, y: 9, edge: PJ.light }), card('M536 868L594 900L564 986L482 954L524 926Z', K.base, { x: 5, y: 9, edge: PJ.light }));
      // Small pillow still stuck under the arm, just in case.
      add(g, card('M596 1130C640 1112 700 1110 742 1126C734 1160 736 1190 742 1210H598C604 1180 606 1156 596 1130Z', '#F4ECD8', { x: 4, y: 8 }), line('M620 1146Q668 1132 720 1144', '#CDBF9F', 5));
    },
    left: (svg, o) => {
      const g = at('translate(182 1014)');
      const b = at('translate(-10 -118) rotate(-8)');
      add(b, card('M-96 -146H96V120H-96Z', '#3F4F78', { x: 10, y: 13, edge: '#7386B4' }), card('M-82 -152H104V112H-82Z', '#FFF9EA', { x: 3, y: 4 }), card('M-96 -146H88V120H-96Z', '#536694', { x: 2, y: 3, edge: '#8C9FCB' }), fill('M-96 -146H-66V120H-96Z', '#3F4F78'));
      for (let y = -124; y < 110; y += 34) add(b, oval(-81, y, 5, 5, '#0F1730'), line(`M-81 ${y}Q-112 ${y - 14} -106 ${y + 6}`, '#C9D3D6', 5));
      // Last night's page: a door, and it is a mackerel.
      add(b, card('M-42 -118H68V56H-42Z', '#F2E3BE', { x: 4, y: 6 }), card('M-22 -96H48V56H-22Z', '#8C6A48', { x: 2, y: 4 }), fill('M30 -96H48V56H30Z', '#6B4E34'), oval(-8, -16, 5, 5, '#E2B04A'), fish('translate(16 -46) scale(0.6) rotate(-8)'), line('M-48 80H70M-48 96H36', '#B7CADC', 6));
      add(g, b, line('M70 -240L104 -300', '#D9704E', 11), at('translate(116 -322) rotate(20)', card('M0 -26l8 17l19 2l-14 13l4 19l-17 -9l-17 9l4 -19l-14 -13l19 -2Z', '#E8BC4B', { x: 3, y: 5 })));
      return add(g, leftHand(iceC, o, 36, 34, 8));
    },
    zoomEye: [498, 0.78],
    zTeeth: { kind: 'round', lip: '#AE5C62', lip2: '#D28E86', up: [[20, 32], [23, 36], [25, 40], [31, 45], [31, 45], [25, 40], [23, 36], [20, 32]] },
    zHand: { wide: 0.88, len: [74, 86, 80, 60], fan: 1.4, palm: (g) => add(g, at('translate(164 194) scale(0.3)', line('M-70 0C-44 -34 20 -36 52 -4L86 -28V28L52 6C20 36 -44 34 -70 0Z', '#4F6F96', 9), oval(-46, -4, 7, 7, '#4F6F96'))) },
    zEar: { ...sideHair('short'), thin: 8, collar: COLLAR.shirt, cheek: (g) => add(g, line('M262 34Q280 60 262 92M244 48L290 56M240 72L282 82', '#C98C7C', 4, { opacity: 0.7 })) },
  };
};

oatC = once(oat); tonC = once(ton); iceC = once(ice);
export const OAT = person(oatC); export const TON = person(tonC); export const ICE = person(iceC);
