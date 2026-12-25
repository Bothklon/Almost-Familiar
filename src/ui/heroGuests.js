/** Overnight guests, hand drawn: 01 Fon, 02 Boss, 03 Wai. */
import { add, fill, line, oval, card, at, inside, stitch, TONES, cloth, hairTone, NOSE, person, once, neck, locks, tufts, mane, lips, sideHair, COLLAR, leftHand, CREAM, NIGHT, INKY } from './heroKit.js';

/* ================= 01 Fon: brought a pillow, and a spare case for the pillow ================= */
let fonC;
const fon = () => {
  const S = TONES[2]; const H = hairTone('#6b4a34'); const K = cloth('#c96f5a');
  const TORSO = 'M116 1210C118 1050 152 966 274 920L400 872H560L686 920C808 966 842 1050 844 1210Z';
  const sheep = (x, y, k = 1, t = 0) => at(`translate(${x} ${y}) rotate(${t}) scale(${k})`, line('M-9 10v12M8 10v12', '#7A3E35', 4), oval(-12, 0, 11, 10, '#F6E7D2'), oval(0, -7, 13, 10, '#F6E7D2'), oval(12, 0, 11, 10, '#F6E7D2'), oval(0, 5, 15, 9, '#F6E7D2'), oval(21, -5, 7, 9, '#7A3E35'));
  return {
    S, H, K, torso: TORSO, neckW: 60,
    pose: 'translate(472 750) rotate(-13) translate(-480 -700)',
    lean: 'translate(486 748) rotate(3) scale(1.05) translate(-480 -700)',
    face: 'M322 330C330 244 398 206 480 206C562 206 630 244 638 330L660 508C672 640 592 730 480 732C368 730 288 640 300 508Z',
    back: 'M476 168C340 164 262 250 264 390C262 480 250 560 240 632Q320 664 380 640H580Q680 676 756 630C800 540 780 420 720 380C730 250 620 170 476 168Z',
    backHair: (svg, g) => { add(g, line('M286 420Q286 540 268 628M700 420Q742 500 724 626M730 440Q770 520 752 610', H.base, 15)); tufts(g, H, [[726, 430, 806, 372, 26, -14], [760, 520, 838, 498, 24, -10, 'dark'], [748, 596, 816, 634, 24, 10]]); },
    ear: [-14, 10, 0.98],
    eye: { w: 58, h: 42, b: 34, r: 28, dx: 88, y: 500, lid: 0.36, slope: 9, low: 0.15, oy: 14, iy: 2, hy: 8, lash: 2, bag: 0.9, c: ['#5A4A2C', '#8E7440', '#C6A562'], L: { lid: 0.46, hy: 13 }, angry: { lid: 0.1, slope: 2, L: { lid: 0.34, hy: 9 }, R: { lid: 0.02, hy: 0 } } },
    brow: { L: [388, 428, -16], R: [574, 418, 18], La: [392, 432, 8], Ra: [572, 396, 6], d: 'M-50 8C-34 -12 10 -20 50 -8L52 8C14 -4 -22 0 -50 8Z', hi: 'M-28 -4Q2 -13 36 -6' },
    nose: (g, s, x, y = 588, k = 1) => NOSE.button(g, s, x, y, k * 1.16),
    grin: { y: 652, w: 78, h: 48, sag: 12, lip: '#8A4542', lip2: '#B56B5C' },
    mouth: (m, s, mood, svg) => {
      const a = '#8A4542'; const b = '#B56B5C';
      if (mood === 'annoyed') return lips(m, s, { up: 'M440 660Q464 646 480 652Q500 644 526 652Q500 662 480 660Q458 664 440 660Z', low: 'M448 664Q482 684 516 658Z', cut: 'M432 664Q470 660 494 656T532 652', marks: 'M424 652q-6 8 -2 20', a, b });
      if (mood === 'drop') return lips(m, s, { up: 'M440 652Q480 638 520 652Z', low: 'M450 654Q480 672 510 654Z', cut: 'M430 654H530', a, b });
      const d = 'M418 632Q480 652 542 632C538 672 512 692 480 692C448 692 422 672 418 632Z';
      return add(m, fill(d, '#35171F', { stroke: a, 'stroke-width': 11, 'stroke-linejoin': 'round' }), inside(svg, d, fill('M410 620H550V648Q480 666 410 648Z', '#F1E6CB'), line('M450 634V656M480 636V660M510 634V656', '#B3A17F', 2.4), fill('M440 700Q484 664 526 696Z', '#B9635A')), line('M404 622q-8 9 -3 22M556 622q8 9 3 22', s.deep, 5));
    },
    mark: (g, s) => add(g, oval(350, 598, 34, 19, '#A85F4A', { opacity: 0.5 }), oval(610, 598, 34, 19, '#9A5442', { opacity: 0.5 }), line('M326 622C350 616 372 628 380 650M322 640C342 636 356 644 364 660M334 660q12 0 18 10', s.deep, 4, { opacity: 0.55 })), // pillow seam, slept on tonight
    hair: (svg, g) => {
      // Slept-on side is flat; the other side never got the message.
      const L = 'M452 182C350 180 286 246 288 360L292 470L322 448C326 398 336 356 366 326C404 292 440 276 470 236Z';
      const R = 'M446 186C560 144 706 210 712 340C730 380 722 430 676 474L640 446C652 398 624 346 584 326C540 306 486 290 456 240Z';
      mane(svg, g, H, L, [['M448 200C370 210 316 270 306 450M456 224C396 250 340 290 324 400', 7, 'deep'], ['M440 194C356 200 304 262 300 400M448 230C400 256 356 290 338 340', 8], ['M392 210Q344 232 322 282', 5, 'sheen']]);
      mane(svg, g, H, R, [['M640 180C740 260 740 400 660 490H780V180Z', 0, '!dark'], ['M456 196C560 190 660 260 682 440M462 226C530 270 610 280 656 380', 7, 'deep'], ['M470 180C580 172 680 240 700 380M466 210C540 250 620 260 660 340M478 256C530 290 580 296 616 326', 8], ['M560 190Q620 206 656 256', 5, 'sheen']]);
      locks(g, H, [[470, 230, 410, 356, 26, -16], [500, 250, 556, 372, 26, 18, 'dark'], [650, 230, 724, 172, 20, -12]]);
      // Feather, evidence of a good night.
      const f = at('translate(618 256) rotate(34)');
      add(f, card('M0 44C-26 22 -28 -30 4 -66C30 -34 28 20 0 44Z', '#FBF4E4', { x: 3, y: 6 }), fill('M4 -66C30 -34 28 20 0 44L3 -10Z', '#DDD2BB'), line('M4 -58Q-2 0 -2 62', '#B9AB8E', 4), line('M-16 -14L2 -4M-18 6L0 14M20 -18L4 -6M19 4L2 14', '#B9AB8E', 3));
      add(g, f);
    },
    body: (svg, g, o) => {
      add(g, card(TORSO, K.base, { x: 10, y: 14, o: 0.34, edge: K.light }));
      const c = inside(svg, TORSO, fill('M694 906C810 950 830 1060 846 1220H724C720 1100 712 990 694 906Z', K.shade));
      [[330, 990, 1, -6], [262, 1090, 1, 8], [388, 1104, 1, 4], [592, 982, 1, 6], [330, 1186, 1, -8], [726, 1080, 1, 10]].forEach((q) => c.append(sheep(...q)));
      add(g, c, line('M222 1020Q240 1110 224 1210M738 1020Q722 1110 740 1210', K.deep, 6), neck(S, o, 60));
      add(g, line('M480 960V1210', K.deep, 6), oval(500, 1010, 10, 10, '#F6E7D2'), oval(500, 1090, 10, 10, '#F6E7D2'), oval(500, 1170, 10, 10, '#F6E7D2'), line('M497 1010h6M497 1090h6M497 1170h6', K.deep, 3));
      add(g, card('M406 856L322 898L372 992L480 964Q430 920 406 856Z', K.light, { x: 5, y: 9 }), card('M554 856L638 898L588 992L480 964Q530 920 554 856Z', K.base, { x: 5, y: 9 }), line('M330 902L376 984L472 958M630 902L584 984L488 958', '#F6E7D2', 5));
      // Spare pillowcase, folded, just in case the case.
      add(g, card('M552 1040Q552 1026 566 1026H654Q668 1026 668 1040V1100H552Z', '#A9C7C9', { x: 3, y: 6, edge: '#D8EAEA' }), line('M556 1046H664M556 1064H664', '#7FA3A6', 5), oval(590, 1036, 4, 4, '#FFF9EA'), oval(630, 1036, 4, 4, '#FFF9EA'), card('M540 1084H680L676 1186Q610 1200 546 1186Z', K.light, { x: 4, y: 7 }), line('M544 1096H676', '#F6E7D2', 5));
    },
    left: (svg, o) => {
      const g = at('translate(180 1016)');
      const b = at('translate(-10 -156) rotate(-9)');
      const P = 'M-142 -138Q-124 -144 -112 -128Q0 -156 110 -130Q124 -146 142 -136Q138 -118 128 -108Q152 0 128 112Q140 128 138 142Q120 146 108 132Q0 158 -110 134Q-124 148 -142 140Q-138 122 -128 112Q-150 0 -130 -108Q-142 -122 -142 -138Z';
      add(b, card(P, '#F3E8D0', { x: 10, y: 14, edge: '#FFF9EA' }), inside(svg, P, fill('M78 -160C104 -60 104 70 70 160H170V-160Z', '#D6C7A8'), line('M-112 -98l34 22M108 -98l-30 20M-112 104l36 -22M106 104l-32 -22', '#C9B993', 6), line('M-106 -116Q0 -140 106 -118M-106 120Q0 144 104 120', '#C9B993', 4, { 'stroke-dasharray': '10 8' })));
      // Hand-painted eyes, so it can keep watch. It has dozed off too.
      for (const s of [-1, 1]) add(b, at(`translate(${s * 52 - 4} -10)`, oval(0, 0, 36, 26, '#FFFDF4'), inside(svg, 'M-36 0A36 26 0 0 0 36 0Z', oval(2, 4, 17, 18, '#4D8E9C'), oval(2, 4, 8, 9, INKY)), fill('M-39 2A39 29 0 0 1 39 2Q0 12 -39 2Z', '#C96F5A'), line('M-39 2Q0 12 39 2', '#4A2B26', 6), line(`M${-28} 10l-6 10M0 32l0 10M28 10l8 10`, '#4A2B26', 4)));
      add(b, line('M-26 54Q-4 72 20 54', '#C8463C', 7), fill('M20 58C14 70 15 80 22 82C31 82 29 70 20 58Z', '#8FBAC6'));
      add(g, b);
      return add(g, leftHand(fonC, o, 38, 32, 8));
    },
    zoomEye: [502, 0.76],
    zTeeth: { kind: 'smile', lip: '#8A4542', lip2: '#B56B5C', up: [[23, 34], [26, 40], [27, 45], [31, 48], [31, 48], [27, 45], [26, 40], [23, 34]] },
    zHand: { wide: 1.08, len: [68, 78, 73, 56], fan: 1.2, lines: 'M112 158C140 162 154 184 146 212M116 156Q150 178 194 176M132 142Q160 158 210 148' },
    zEar: { ...sideHair('bob'), cheek: (g, s) => add(g, line('M280 50Q256 62 244 88M296 66Q276 74 268 92', s.deep, 3.5, { opacity: 0.6 })) },
  };
};

/* ================= 02 Boss: just one night, and just one house ================= */
let bossC;
const boss = () => {
  const S = TONES[2]; const H = hairTone('#35405a'); const K = cloth('#5f8f8b');
  const [A, B, D] = [cloth('#D9763F'), cloth('#E6D6AE'), cloth('#B9534A')];
  const TORSO = 'M62 1210C66 1004 96 910 236 876L380 846H580L724 876C864 910 894 1004 898 1210Z';
  return {
    S, H, K, torso: TORSO, neckW: 80,
    pose: 'translate(480 746) rotate(5) translate(-480 -696)',
    lean: 'translate(476 752) rotate(-6) scale(1.07) translate(-480 -696)',
    face: 'M312 320C316 240 392 208 480 208C568 208 644 240 648 320L662 470L652 612Q646 654 610 684L556 728Q520 744 480 736Q440 744 404 728L350 684Q314 654 308 612L298 470Z',
    back: 'M480 170C340 160 256 240 258 370C224 430 270 480 236 540C210 600 250 640 236 700C290 726 340 700 380 720H580C626 700 676 726 726 700C708 640 752 600 726 540C692 480 736 430 702 370C704 240 620 160 480 170Z',
    behind: (svg) => {
      const g = at('translate(0 0)');
      // Right: everything that would not fit in the first taxi.
      add(g, card('M700 640H930V880H700Z', '#A9583F', { x: 9, y: 12, edge: '#D98A63' }), fill('M880 640H930V880H880Z', '#84412F'), line('M732 644V876M860 644V876', '#6B3426', 13), card('M690 500H902V640H690Z', '#D9B24C', { x: 8, y: 10, edge: '#F1D588' }), fill('M860 500H902V640H860Z', '#B08B33'), line('M770 500q0 -24 28 -24t28 24', '#7A5C22', 10), card('M762 540H840V584H762Z', '#FFF9EA', { x: 2, y: 4 }), line('M774 554H826M774 568H806', '#C8463C', 5));
      const m = at('translate(806 418) rotate(-8)');
      add(m, card('M-120 -56H92Q124 -56 124 0Q124 56 92 56H-120Z', '#8FB3C4', { x: 8, y: 10, edge: '#C5DCE5' }), line('M-90 -54V54M-40 -54V54M10 -54V54', '#6F94A6', 5), oval(92, 0, 32, 56, '#DCE8EA'), line('M92 -36C116 -30 116 34 92 34C72 32 72 -16 92 -14C104 -10 102 12 92 12', '#8FB3C4', 6), line('M-66 -57V57M58 -57V57', '#B9534A', 11));
      add(g, m);
      // Left: the standing lamp insisted on standing.
      add(g, line('M150 520V900', '#6B5236', 14), line('M146 520V900', '#A3835A', 4), card('M100 340H200L244 512H56Z', '#E6D6AE', { x: 8, y: 11, edge: '#FFF6DA' }), fill('M176 340H200L244 512H196Z', '#C7B484'), line('M94 366H206M62 490H238', '#B9534A', 7), line('M216 512V566', '#A3835A', 3), oval(216, 572, 7, 7, '#B9534A'));
      add(g, line('M246 560q-4 -22 14 -22t10 20l-8 12M262 570L176 616H330Z', '#C9D3D6', 7), card('M182 616H326L332 800H176Z', A.base, { x: 6, y: 9 }), fill('M238 616H270L254 640Z', A.deep));
      return g;
    },
    backHair: (svg, g) => { add(g, line('M282 400C250 450 296 500 262 560C236 610 276 650 262 700M676 400C712 450 664 500 698 560C722 610 684 650 700 700M306 560C284 610 310 660 300 706M656 560C676 610 650 660 660 706', H.base, 15)); tufts(g, H, [[250, 676, 206, 730, 24, 14], [714, 676, 762, 728, 24, -14]]); },
    ear: [-22, 4, 1.02],
    eye: { w: 50, h: 46, b: 36, r: 27, dx: 90, y: 498, lid: 0.04, low: 0.3, oy: 4, iy: 6, bag: 0.6, c: ['#3E5A3C', '#66875A', '#A5C08A'], L: { gx: 2 }, R: { gx: 2 }, angry: { lid: 0.18, slope: -5, hy: 3 } },
    brow: { L: [384, 424, 0], R: [580, 404, 8], La: [398, 436, 14], Ra: [562, 436, -14], d: 'M-66 6C-56 -14 -20 -30 20 -26Q48 -22 64 -6L58 12C20 -4 -30 -2 -60 16Z', hi: 'M-44 -10Q-4 -22 42 -12' },
    nose: (g, s, x, y = 584, k = 1) => NOSE.long(g, s, x, y - 4, k * 0.96),
    grin: { y: 652, w: 96, h: 56, sag: 14, lip: '#874340', lip2: '#B0665A' },
    mouth: (m, s, mood, svg) => {
      const a = '#874340'; const b = '#B0665A';
      if (mood === 'annoyed') return lips(m, s, { up: 'M420 664Q456 642 480 650Q504 642 540 658Q480 660 420 664Z', low: 'M438 670Q480 690 524 664Z', cut: 'M412 670Q470 660 548 658', marks: 'M400 660q-6 10 0 20M560 648q6 8 2 18', a, b, w: 7 });
      if (mood === 'drop') return lips(m, s, { up: 'M430 654Q480 638 530 654Z', low: 'M444 656Q480 676 516 656Z', cut: 'M420 656H540', a, b, w: 7 });
      // Salesman's grin: "I pack light."
      const d = 'M386 630Q480 654 574 630Q572 676 530 690Q480 700 430 690Q388 676 386 630Z';
      return add(m, fill(d, '#35171F', { stroke: a, 'stroke-width': 13, 'stroke-linejoin': 'round' }), inside(svg, d, fill('M376 610H584V664Q480 690 376 664Z', '#F1E6CB'), line('M412 632V672M434 636V676M457 640V678M480 641V679M503 640V678M526 636V676M548 632V672', '#B3A17F', 2.5), fill('M376 676Q480 706 584 676V710H376Z', '#B9635A')), line('M368 618q-12 12 -4 32M592 618q12 12 4 32', s.deep, 5.5));
    },
    mark: (g, s) => add(g, line('M480 712V728', s.deep, 6, { opacity: 0.7 }), line('M410 394Q480 380 550 390', s.deep, 4, { opacity: 0.4 }), line('M356 604Q340 626 348 652M604 604Q620 626 612 652', s.deep, 4.5, { opacity: 0.5 }), oval(560, 596, 5.5, 5.5, s.deep)),
    hair: (svg, g) => {
      const L = 'M484 186C360 160 270 230 276 370C250 410 284 440 278 484L314 456C318 420 306 400 324 366C340 326 420 300 482 226Z';
      const R = 'M476 186C600 160 690 230 684 370C710 410 676 440 682 484L646 456C642 420 654 400 636 366C620 326 540 300 478 226Z';
      mane(svg, g, H, L, [['M470 200C380 200 300 270 302 380C280 410 304 440 296 470M476 216C420 270 340 290 318 350', 7, 'deep'], ['M462 192C360 190 288 260 290 370M470 206C410 256 336 276 310 336', 8], ['M396 206Q334 230 312 284', 5, 'sheen']]);
      mane(svg, g, H, R, [['M640 190C730 280 716 420 666 500H760V190Z', 0, '!dark'], ['M490 200C580 200 660 270 658 380C680 410 656 440 664 470M484 216C540 270 620 290 642 350', 7, 'deep'], ['M498 192C600 190 672 260 670 370M490 206C550 256 624 276 650 336', 8]]);
      // Half up, held by whatever was in the laundry box.
      tufts(g, H, [[462, 184, 392, 92, 26, -18, 'dark'], [500, 184, 578, 86, 28, 18, 'dark'], [482, 186, 470, 64, 30, 10]]);
      const p = at('translate(484 184) rotate(-14)');
      add(p, card('M-62 -26L58 -16L60 -2L-62 -4Z', '#E2BC7C', { x: 3, y: 6, edge: '#F7DFAF' }), card('M-62 4L60 2L58 16L-62 26Z', '#C99C58', { x: 3, y: 6, edge: '#E2BC7C' }), line('M-12 -24V26M-2 -23V25', '#8A939C', 6), line('M-12 -24V26', '#D7DEE2', 2.4));
      add(g, p);
    },
    body: (svg, g, o) => {
      add(g, card(TORSO, K.base, { x: 10, y: 14, o: 0.34, edge: K.light }), inside(svg, TORSO, fill('M716 870C850 900 884 1000 900 1220H756C750 1080 742 960 716 870Z', K.shade), line('M172 1000Q196 1100 176 1210M788 1000Q764 1100 786 1210', K.deep, 6)));
      add(g, neck(S, o, 80));
      // Twenty shirts are lighter when worn. Four collars fit.
      const col = (q, w, y, t) => { for (const s of [-1, 1]) { const f = (v) => 480 + s * v; add(g, card(`M${f(92)} ${842 + y * 0.2}L${f(112 + w)} ${868 + y * 0.5}L${f(84 + w * 0.8)} ${952 + y}L${f(0)} ${930 + y}Q${f(74)} ${900 + y * 0.5} ${f(92)} ${842 + y * 0.2}Z`, s < 0 ? q.light : q.base, { x: 4, y: 8 }), t ? line(t(f, y, w), q.deep, 5) : line(`M${f(108 + w * 0.8)} ${878 + y * 0.6}L${f(80 + w * 0.7)} ${940 + y}L${f(10)} ${920 + y}`, q.deep, 3, { 'stroke-dasharray': '8 6' })); } };
      col(K, 74, 72); col(D, 50, 48); col(B, 26, 24, (f, y) => `M${f(120)} ${880 + y}L${f(40)} ${930 + y}M${f(106)} ${900 + y}l${f(8) - 480} 26M${f(76)} ${906 + y}l${f(8) - 480} 26`); col(A, 0, 0);
      add(g, line('M480 1006V1210', K.deep, 7), [1050, 1120, 1190].map((y) => add(at(`translate(480 ${y})`), oval(0, 0, 11, 11, '#F4ECD8'), line('M-4 0h8', K.deep, 3))).reduce((a, n) => add(a, n), at('translate(0 0)')));
      // Bag straps, both ways.
      add(g, card('M264 880L306 868L404 1210H350Z', '#6B4A34', { x: 5, y: 8, edge: '#A37A56' }), stitch('M278 884L370 1206M296 878L392 1206', '#D3AE7B'), card('M654 868L696 880L610 1210H556Z', '#D9B24C', { x: 5, y: 8, edge: '#F1D588' }), stitch('M664 878L568 1206M684 884L598 1206', '#8F6F22'));
      add(g, card('M572 1050L642 1068L632 1106L562 1088Z', '#C9D3D6', { x: 3, y: 6 }), fill('M586 1064L628 1075L623 1093L581 1082Z', '#8F6F22'));
    },
    left: (svg, o) => {
      const g = at('translate(180 1016)');
      const b = at('translate(-12 -110) rotate(-5)');
      const F = 'M-104 -76C-104 -136 -66 -160 0 -160C66 -160 104 -136 104 -76L98 104Q96 122 76 122H-76Q-96 122 -98 104Z';
      add(b, line('M80 90C132 100 138 40 118 18C104 0 128 -20 140 -36', '#2F3542', 9), at('translate(142 -48) rotate(24)', card('M-14 -14H14V16H-14Z', '#2F3542', { x: 2, y: 4 }), line('M-7 -16V-28M7 -16V-28', '#C9D3D6', 5)));
      add(b, card(F, '#353B49', { x: 9, y: 13, edge: '#7F8898' }), inside(svg, F, fill('M58 -170C90 -80 90 60 66 130H130V-170Z', '#232833'), line('M-110 -30H110', '#171B24', 7), line('M-110 -24H110', '#596274', 3), line('M-78 -112Q-60 -138 -20 -142', '#7F8898', 7)));
      add(b, oval(-34, -84, 27, 27, '#C9D3D6'), oval(-34, -84, 20, 20, '#4A5160'), line('M-34 -84L-22 -98', '#F4ECD8', 5), line('M-66 -106l-5 -5M-2 -106l5 -5M-34 -118v-7', '#C9D3D6', 4), oval(36, -92, 9, 9, '#C8463C'), oval(33, -95, 3, 3, '#F2A898'), line('M22 -66H54', '#7F8898', 5));
      add(b, card('M-46 0H46V26Q46 40 32 40H-32Q-46 40 -46 26Z', '#4A5160', { x: 4, y: 8, edge: '#8F98A8' }), line('M-30 16H30', '#8F98A8', 4));
      // It has its own boarding pass.
      add(b, at('translate(46 78) rotate(8)', card('M-40 -22H34V22H-40Z', '#FFF9EA', { x: 3, y: 5 }), fill('M-40 -22H34V-10H-40Z', '#D9763F'), line('M-30 2H8M-30 12H-8', '#7C8078', 4), line('M16 -2V16M23 -2V16M29 -2V16', INKY, 3)));
      add(g, b, line('M-60 -292q-14 -16 0 -30t0 -28M0 -300q-14 -16 0 -30t0 -28', '#DCE4E2', 6, { opacity: 0.8 }));
      return add(g, leftHand(bossC, o, 40, 32, 6));
    },
    zoomEye: [500, 0.76],
    zTeeth: { kind: 'stiff', lip: '#874340', lip2: '#B0665A', up: [[25, 42], [27, 46], [29, 48], [34, 52], [34, 52], [29, 48], [27, 46], [25, 42]], low: [21, 22, 22, 23, 23, 22, 22, 21], nose: 1.1, skin: (g, s) => add(g, oval(276, 52, 5, 5, s.deep)) },
    zHand: { wide: 1.16, len: [70, 80, 75, 57], fan: 1, lines: 'M112 158C140 162 154 184 146 212M118 152L190 180M130 142Q160 154 212 144M170 204L186 160' },
    zEar: { ...sideHair('long'), jaw: 'square', thin: -7, collar: (g) => { COLLAR.shirt(g, D); add(g, at('translate(0 14)')); const h = at('translate(16 24) scale(0.9)'); COLLAR.shirt(h, B); add(g, h); const q = at('translate(30 48) scale(0.81)'); COLLAR.shirt(q, A); add(g, q); } },
  };
};

/* ================= 03 Wai: any floor is a campsite ================= */
let waiC;
const wai = () => {
  const S = TONES[1]; const H = hairTone('#7a3b3b'); const K = cloth('#d3a24c'); const P = cloth('#5E7F5A');
  const TORSO = 'M112 1210C116 1044 150 962 280 918L402 870H558L680 918C810 962 844 1044 848 1210Z';
  return {
    S, H, K, torso: TORSO, neckW: 56,
    pose: 'translate(482 748) rotate(4) translate(-480 -700)',
    lean: 'translate(478 756) rotate(-8) scale(1.08) translate(-480 -700)',
    face: 'M306 384C306 268 386 214 480 214C574 214 654 268 654 384L660 500C654 580 616 640 566 696Q526 740 480 740Q434 740 394 696C344 640 306 580 300 500Z',
    back: 'M296 440C276 296 340 196 480 192C620 196 684 296 664 440L620 560H340Z',
    behind: (svg) => {
      const g = at('translate(0 0)');
      // Pack, mat, and one plot of land with a view.
      const B = 'M196 330Q196 236 290 236H670Q764 236 764 330V930H196Z';
      add(g, card('M150 520Q150 498 172 498H214V760H150Z', P.shade, { x: 6, y: 9 }), card('M746 520H790Q816 520 816 546V770H746Z', P.shade, { x: 6, y: 9 }), card('M772 430H806V530H772Z', '#C9D3D6', { x: 4, y: 6 }), card('M768 404H810V434H768Z', '#C8463C', { x: 3, y: 5 }), line('M782 446V520', '#F4F7F7', 5));
      add(g, card(B, P.base, { x: 9, y: 13, edge: P.light }), inside(svg, B, fill('M690 220H780V940H690Z', P.shade), line('M196 420H764', P.deep, 8), line('M262 236V930M698 236V930', P.deep, 14), line('M262 236V930M698 236V930', '#D9B24C', 5)));
      const mat = at('translate(480 206) rotate(-2)');
      add(mat, card('M-330 -42H290Q326 -42 326 0Q326 42 290 42H-330Q-356 42 -356 0Q-356 -42 -330 -42Z', '#6E93B0', { x: 7, y: 11, edge: '#A9C6DA' }), line('M-310 -20H270M-310 2H266M-310 24H270', '#577A96', 5), oval(292, 0, 34, 42, '#DCE8EA'), line('M292 -26C314 -22 314 26 292 26C276 24 276 -10 292 -10C302 -8 300 10 292 10', '#6E93B0', 6), line('M-222 -44V44M190 -44V44', '#4A3328', 15), card('M-236 -10H-208V12H-236Z', '#D9B24C', { x: 2, y: 3 }), card('M176 -10H204V12H176Z', '#D9B24C', { x: 2, y: 3 }));
      add(g, mat);
      const t = at('translate(724 160) rotate(-2)');
      add(t, line('M-92 2L-128 10M88 2L124 10', '#F4ECD8', 4), card('M-92 4L-6 -128L88 4Z', '#E0793F', { x: 6, y: 9, edge: '#F6B58C' }), fill('M-6 -128L88 4H30Z', '#B85B2B'), fill('M-34 4L-8 -86L16 4Z', '#4A2B26'), fill('M-34 4L-8 -86L-22 4Z', '#F6B58C'), line('M-6 -128V-164', '#6B5236', 6), fill('M-4 -164L36 -152L-4 -138Z', '#C8463C'));
      add(g, t);
      return g;
    },
    backHair: (svg, g) => {
      tufts(g, H, [[394, 150, 330, 120, 18, -10], [436, 122, 418, 62, 17, 8, 'dark'], [500, 130, 548, 78, 17, 10]]);
      const D = 'M448 104C508 98 542 136 538 176C534 214 494 230 446 226C400 222 372 198 376 162C380 126 410 108 448 104Z';
      add(g, card(D, H.base, { x: 5, y: 9 }), inside(svg, D, line('M396 190C440 226 520 206 516 164C510 126 440 122 428 154C424 180 466 192 480 170', H.deep, 7), line('M394 150C414 114 480 108 510 132', H.sheen, 6), line('M410 206C450 224 500 214 522 186', H.light, 6)), line('M396 216Q456 240 520 212', '#5C9BA0', 15), line('M400 212Q456 234 516 208', '#A9D3D0', 4));
    },
    ear: [-14, 6, 0.94],
    eye: { w: 58, h: 52, b: 40, r: 30, dx: 90, y: 500, oy: 6, iy: 8, lid: 0, lash: 1, bag: 0.2, c: ['#8A4F22', '#C27C2E', '#F0B95A'], pupil: 8, angry: { lid: 0.13, slope: -9 } },
    brow: { L: [384, 412, -10], R: [578, 404, 14], La: [392, 424, 18], Ra: [568, 424, -18], d: 'M-56 8L-42 -8Q-6 -26 34 -20L58 -6L50 6Q6 -6 -56 8Z', hi: 'M-34 -6Q0 -18 38 -12' },
    nose: (g, s, x, y = 588, k = 1) => NOSE.snub(g, s, x, y, k * 1.25),
    grin: { y: 648, w: 84, h: 62, sag: 20, lip: '#A34B48', lip2: '#CD8272' },
    mouth: (m, s, mood, svg) => {
      const a = '#A34B48';
      if (mood === 'drop') return lips(m, s, { up: 'M436 650Q480 636 524 650Z', low: 'M446 652Q480 670 514 652Z', cut: 'M428 652H532', a, b: '#CD8272' });
      const d = mood === 'annoyed' ? 'M422 672Q430 632 480 630Q530 632 538 672Q520 700 480 700Q440 700 422 672Z' : 'M400 624Q480 646 560 624C566 682 528 716 480 716C432 716 394 682 400 624Z';
      return add(m, fill(d, '#35171F', { stroke: a, 'stroke-width': 12, 'stroke-linejoin': 'round' }), inside(svg, d, ...(mood === 'annoyed' ? [fill('M420 624H540V650Q480 656 420 650Z', '#F1E6CB'), line('M452 632V652M480 630V654M508 632V652', '#B3A17F', 2.5), fill('M420 688Q480 676 540 688V706H420Z', '#E4D7B6')] : [fill('M390 606H570V644Q480 670 390 644Z', '#F1E6CB'), line('M424 626V652M452 632V657M480 634V660M508 632V657M536 626V652', '#B3A17F', 2.5), fill('M428 724Q482 672 534 722Z', '#CF6F68'), line('M481 692V712', '#A34B48', 4)])), line('M384 616q-9 10 -3 24M576 616q9 10 3 24', s.deep, 5));
    },
    mark: (g, s) => {
      // Goggle tan. The rest of the face was outdoors.
      add(g, fill('M304 470C306 426 356 420 400 424Q452 426 480 456Q508 426 560 424C606 420 654 426 656 470C660 534 620 566 562 566Q506 566 480 528Q454 566 398 566C340 566 300 534 304 470Z', s.light));
      add(g, oval(352, 612, 30, 16, '#C96A52', { opacity: 0.5 }), oval(608, 612, 30, 16, '#B95E48', { opacity: 0.5 }));
      for (const [x, y, r] of [[418, 588, 4], [398, 604, 5], [432, 610, 3.6], [410, 624, 3.6], [540, 588, 4], [558, 606, 5], [528, 608, 3.6], [576, 594, 3.6], [470, 560, 3.4], [492, 566, 3]]) add(g, oval(x, y, r, r, s.deep, { opacity: 0.6 }));
    },
    hair: (svg, g) => {
      mane(svg, g, H, 'M296 486C272 330 326 202 480 200C634 202 688 330 664 486L638 454C644 392 628 352 596 330Q540 300 480 304Q420 300 364 330C332 352 316 392 322 454Z', [['M600 190C704 270 700 400 650 500H740V190Z', 0, '!dark'], ['M466 206C390 220 326 290 312 440M478 206C440 230 410 262 398 306M494 206C550 230 566 262 574 306M510 206C590 224 640 290 650 440', 7, 'deep'], ['M452 208C370 220 310 290 300 420M472 210C420 240 380 270 366 318M500 210C540 240 580 270 600 322', 8], ['M388 230Q346 258 328 310', 5, 'sheen']]);
      locks(g, H, [[356, 326, 326, 436, 14, -8], [606, 326, 640, 430, 14, 8], [446, 300, 424, 372, 14, -8]]);
    },
    wear: (svg, g) => {
      add(g, card('M290 330Q480 250 670 330L668 368Q480 288 292 368Z', '#3E4657', { x: 3, y: 8, edge: '#6E7686' }), line('M296 350Q480 270 664 350', '#D9763F', 7, { 'stroke-dasharray': '26 12' }));
      const l = at('translate(490 292) rotate(3)');
      add(l, card('M-58 -36Q-58 -46 -48 -46H48Q58 -46 58 -36V32Q58 42 48 42H-48Q-58 42 -58 32Z', '#2F3542', { x: 4, y: 8, edge: '#7F8898' }), oval(-6, -2, 36, 36, '#C9D3D6'), oval(-6, -2, 29, 29, '#FBEFB8'), fill('M-34 4A29 29 0 0 0 18 14Q-10 22 -34 4Z', '#E8CC6C'), oval(-6, -2, 9, 9, '#FFFDF4'), line('M-22 -12Q-16 -22 -6 -23', '#FFFDF4', 5), oval(44, -26, 6, 6, '#C8463C'));
      add(g, l);
    },
    hand: (g) => add(g, card('M-42 94Q14 126 70 92L74 110Q14 146 -42 112Z', '#C8463C', { x: 2, y: 4 }), line('M-34 104l10 8M-16 110l10 9M2 114l11 7M22 113l10 4M40 108l11 2M56 100l10 1', '#F1D588', 5)),
    body: (svg, g, o) => {
      add(g, card(TORSO, K.base, { x: 10, y: 14, o: 0.34, edge: K.light }), inside(svg, TORSO, fill('M690 906C814 950 834 1060 850 1220H726C722 1100 712 990 690 906Z', K.shade), line('M216 1020Q236 1110 220 1210M744 1020Q726 1110 746 1210', K.deep, 6)));
      add(g, neck(S, o, 56), card('M412 860Q404 920 420 940Q480 972 540 940Q556 920 548 860Q520 922 480 922Q440 922 412 860Z', K.light, { x: 4, y: 8, edge: '#F6D592' }), line('M480 962V1210', K.deep, 8), line('M480 968V1210', '#DDE4E6', 4, { 'stroke-dasharray': '7 5' }));
      for (const s of [-1, 1]) { const f = (v) => 480 + s * v; add(g, card(`M${f(196)} 896L${f(136)} 878Q${f(110)} 1040 ${f(124)} 1210H${f(184)}Q${f(172)} 1040 ${f(196)} 896Z`, s < 0 ? P.base : P.shade, { x: 5, y: 8, edge: P.light }), stitch(`M${f(146)} 890Q${f(122)} 1040 ${f(134)} 1206M${f(184)} 902Q${f(160)} 1040 ${f(174)} 1206`, '#C9D9B4')); }
      add(g, card('M352 1040H608V1066H352Z', '#3E4657', { x: 3, y: 7 }), card('M448 1028H512V1078H448Z', '#D9763F', { x: 3, y: 6, edge: '#F6B58C' }), line('M466 1042V1064M494 1042V1064', '#8A431C', 5));
      add(g, line('M582 1066V1100', '#3E4657', 5), at('translate(582 1122) rotate(12)', card('M-30 -16H22Q34 -16 34 0Q34 20 12 20Q-8 20 -10 2H-30Z', '#C8463C', { x: 3, y: 5, edge: '#EE8F7C' }), oval(12, 2, 8, 8, '#7E2B25'))); // whistle, for lost campers
    },
    left: (svg, o) => {
      const g = at('translate(180 1016)');
      const b = at('translate(-12 -92) rotate(-6)');
      // Enamel mug, marshmallow standing by.
      add(b, line('M30 -96L84 -216', '#8C6440', 9), at('translate(90 -230) rotate(24)', card('M-24 -22Q0 -30 24 -22V22Q0 30 -24 22Z', '#FBF4E4', { x: 4, y: 6 }), fill('M4 -26Q18 -26 24 -22V22Q14 26 4 26Z', '#DDD2BB'), line('M-9 -4v5M7 -4v5M-7 9Q-1 14 6 9', '#6B5236', 4)));
      add(b, line('M-90 -48C-152 -56 -152 52 -88 44', '#2F3542', 26), line('M-90 -48C-152 -56 -152 52 -88 44', '#F3E8D0', 17));
      const M = 'M-96 -96H100L92 88Q92 104 76 104H-72Q-88 104 -88 88Z';
      add(b, card(M, '#F3E8D0', { x: 9, y: 13 }), inside(svg, M, fill('M56 -100H120V120H48Z', '#D3C4A3'), fill('M-100 48H110V110H-100Z', '#5E7F5A'), fill('M50 48H110V110H50Z', '#4A6647'), fill('M-84 48L-56 -10L-28 48Z', '#4A6647'), fill('M-60 48L-38 6L-16 48Z', '#5E7F5A')), card('M-102 -108H106V-88H-102Z', '#3E4657', { x: 0, y: 6, edge: '#7F8898' }));
      add(b, line('M2 64L58 42M4 42L60 64', '#6B4A34', 11), fill('M30 -34C52 -8 66 12 54 34C46 48 16 48 8 34C-2 16 18 4 16 -14C24 -10 28 -8 28 2C34 -10 34 -20 30 -34Z', '#D9763F'), fill('M30 2C42 16 46 26 40 36C34 42 24 42 20 36C16 26 28 18 30 2Z', '#F1C65A'));
      add(b, fill('M-60 -60l4 10l10 1l-8 7l3 10l-9 -6l-9 6l3 -10l-8 -7l10 -1Z', '#D9B24C'));
      add(g, b, line('M-72 -222q-14 -18 0 -34t0 -32M-22 -218q-14 -18 0 -34t0 -32', '#DCE4E2', 6, { opacity: 0.8 }));
      return add(g, leftHand(waiC, o, 40, 34, 6));
    },
    zoomEye: [502, 0.76],
    zTeeth: { kind: 'smile', lip: '#A34B48', lip2: '#CD8272', up: [[23, 36], [26, 44], [27, 44], [33, 52, -1], [32, 50, 1], [27, 44], [25, 46], [23, 36]], nose: 1.2, skin: (g, s) => { for (const [x, y] of [[50, 40], [68, 28], [36, 58], [262, 34], [284, 54], [246, 22]]) add(g, oval(x, y, 4, 4, s.deep, { opacity: 0.6 })); } },
    zHand: { wide: 1, len: [72, 82, 77, 58], fan: 1.5, palm: (g) => add(g, card('M116 206Q160 220 204 204L206 218Q160 236 116 220Z', '#C8463C', { x: 2, y: 3 }), line('M126 214l7 6M142 218l7 5M158 220l8 4M176 217l8 2M192 212l7 1', '#F1D588', 3.5)) },
    zEar: { ...sideHair('up'), thin: 4, cheek: (g, s) => { for (const [x, y] of [[270, 40], [286, 52], [262, 58], [298, 34]]) add(g, oval(x, y, 3.4, 3.4, s.deep, { opacity: 0.6 })); }, over: (g) => add(g, fill('M70 0H260V6Q176 -4 90 16Z', '#3E4657')) },
  };
};

fonC = once(fon); bossC = once(boss); waiC = once(wai);
export const FON = person(fonC); export const BOSS = person(bossC); export const WAI = person(waiC);
