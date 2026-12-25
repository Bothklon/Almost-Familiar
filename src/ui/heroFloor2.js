/** Floor 2, hand drawn: 201 Keng, 202 Fuse, 203 Bas. */
import { add, fill, line, oval, card, at, inside, stitch, TONES, cloth, hairTone, NOSE, person, once, neck, locks, tufts, mane, lips, glasses, sideHair, COLLAR, leftHand, CREAM, NIGHT, INKY, el } from './heroKit.js';

/* ================= 201 Keng: counts every stair, never says seven ================= */
let kengC;
const keng = () => {
  const S = TONES[1]; const H = hairTone('#7a3b3b'); const K = cloth('#5c7fa8'); const IN = { ...cloth('#E9E3D2'), light: '#F8F3E4' };
  const TORSO = 'M106 1210C110 1040 140 944 262 906L402 860H558L698 906C818 944 850 1040 854 1210Z';
  return {
    S, H, K, torso: TORSO, neckW: 66,
    pose: 'translate(482 738) rotate(3) translate(-480 -700)',
    lean: 'translate(480 744) rotate(-5) scale(1.07) translate(-480 -700)',
    face: 'M298 400C300 260 376 200 480 200C584 200 660 260 662 400C678 470 672 560 640 624C604 690 548 724 480 726C412 724 356 690 320 624C288 560 282 470 298 400Z',
    back: 'M300 460C262 330 330 172 480 170C630 172 698 330 660 460L600 520H360Z',
    backHair: (svg, g) => tufts(g, H, [[330, 300, 232, 262, 44, 16, 'dark'], [350, 230, 254, 158, 50, 20], [410, 190, 352, 76, 50, 18, 'dark'], [490, 180, 482, 48, 52, 12], [566, 196, 622, 84, 50, -10, 'dark'], [622, 244, 716, 170, 48, -18], [640, 310, 738, 278, 40, -14, 'dark']]),
    ear: [-22, 18, 1.04],
    eye: { w: 50, h: 46, b: 40, r: 25, dx: 84, y: 486, gx: 0, gy: 9, lid: 0.04, oy: 2, iy: 4, bag: 0.3, c: ['#54371F', '#8E6233', '#C79A4D'], angry: { gy: 0, L: { lid: 0.3, low: 0.7 }, R: { lid: 0 } } },
    brow: { L: [390, 402, -4], R: [570, 394, 6], La: [394, 424, 12], Ra: [568, 388, -4], d: 'M-46 2L-34 -16L-20 -10L-6 -20L10 -12L26 -18L46 -4L42 10C14 0 -18 2 -44 12Z', hi: 'M-28 -4L26 -6' },
    nose: (g, s, x, y = 564, k = 1) => { NOSE.broad(g, s, x, y, k * 0.8); add(g, line(`M${(x ?? 480) - 22 * k} ${y - 52 * k}l${44 * k} ${-6 * k}`, '#F0DDB8', 15 * k), line(`M${(x ?? 480) - 8 * k} ${y - 54 * k}l${16 * k} ${-2 * k}`, '#D9BE8C', 15 * k)); },
    grin: { y: 636, w: 62, h: 50, sag: 8 },
    mouth: (m, s, mood) => (mood === 'annoyed' ? lips(m, s, { up: 'M436 648Q470 632 526 646Q480 652 436 648Z', low: 'M446 652Q480 672 516 650Z', cut: 'M430 652Q478 638 532 650', marks: 'M422 642v18' })
      : add(m, card('M446 640C446 616 466 612 482 612C502 612 516 620 516 642C516 668 500 680 480 680C460 680 446 666 446 640Z', '#9A4A4C', { x: 0, y: 3, o: 0.15 }), fill('M456 642C456 626 468 622 482 622C498 622 506 630 506 644C506 662 496 668 480 668C466 668 456 660 456 642Z', '#35171F'), fill('M462 628H500V638Q480 642 462 638Z', '#F1E6CB'), fill('M462 664Q480 648 502 662Q492 668 480 668Q468 668 462 664Z', '#C96F6A'), line('M430 630q-8 12 0 24M532 630q8 12 0 24', s.deep, 4.5))), // caught mid-count
    mark: (g, s) => add(g, oval(346, 582, 30, 18, '#D98F6E', { opacity: 0.6 }), oval(614, 582, 30, 18, '#C67E5E', { opacity: 0.55 }), line('M448 446q-8 -14 -2 -28M512 446q8 -14 2 -28', s.deep, 4, { opacity: 0.5 }), line('M434 698Q480 712 526 698', s.shade, 6)),
    hair: (svg, g) => {
      mane(svg, g, H, 'M288 470C262 330 340 178 480 176C620 178 698 330 672 470L646 452C650 400 640 364 620 336L586 356L560 316L520 350L482 306L444 352L404 314L378 356L342 334C318 366 312 400 314 452Z', [['M610 220C690 300 690 410 664 480H730V220Z', 0, '!dark'], ['M480 200V310M420 206Q396 260 404 320M540 206Q566 260 560 322M360 240Q336 280 342 340M604 240Q626 286 620 342', 6, 'deep'], ['M452 200Q432 260 440 330M508 200Q524 260 520 326M392 222Q366 270 374 330M572 222Q592 272 588 330', 8], ['M330 280Q306 330 304 400', 6], ['M430 190Q376 206 344 250', 5, 'sheen']]);
      // Six fingers up on one tuft count; step seven does not exist here either.
    },
    body: (svg, g, o) => {
      add(g, card(TORSO, K.base, { x: 10, y: 14, o: 0.34, edge: K.light }), inside(svg, TORSO, fill('M680 890C800 940 846 1040 856 1220H716C712 1080 706 970 680 890Z', K.shade), line('M196 1000Q214 1100 198 1210M758 1000Q742 1100 760 1210', K.deep, 6)));
      add(g, neck(S, o, 66));
      add(g, fill('M412 866L480 968L548 866L540 910L480 990L420 910Z', IN.light));
      // Railing stripes: one is missing, the button beside it too.
      add(g, card('M436 962H524V1210H436Z', K.light, { x: 4, y: 6 }), stitch('M446 970V1210M514 970V1210', K.deep));
      [990, 1034, 1078, 1122, 1166].forEach((y, i) => (i === 3 ? add(g, line(`M472 ${y - 8}q10 8 2 18M486 ${y - 8}q-10 12 4 20`, '#F1D9A2', 3.5)) : add(g, oval(480, y + 4, 12, 12, NIGHT, { opacity: 0.3 }), oval(480, y, 12, 12, IN.light), line(`M475 ${y}h10`, K.deep, 3))));
      add(g, card('M414 854L356 878L402 982L478 962Z', K.light, { x: 5, y: 9 }), card('M546 854L606 878L558 982L482 962Z', K.base, { x: 5, y: 9, edge: K.light }), stitch('M368 886L410 966L462 954M594 886L550 966L498 954', K.edge));
      // Tally card in the pocket: five, then one, then a careful blank.
      add(g, card('M592 1026H662V1090H592Z', '#FFF9EA', { x: 3, y: 5 }), line('M604 1042v26M613 1042v26M622 1042v26M631 1042v26M600 1066L636 1044M648 1042v26', '#C8463C', 4), card('M572 1070H690V1192L631 1208L572 1192Z', K.light, { x: 4, y: 7 }), stitch('M582 1084H680M582 1084V1184L631 1197L680 1184V1084', K.edge));
      add(g, card('M288 1064L390 1056L392 1096L290 1102Z', K.shade, { x: 2, y: 4 }), line('M306 1082h20M340 1080h32', K.edge, 6));
    },
    left: (svg, o) => {
      const g = at('translate(180 1016)');
      add(g, line('M-6 20Q-40 -60 -34 -96M10 20Q44 -50 34 -96', '#E8785E', 9));
      const b = at('translate(0 -190)');
      add(b, card('M-86 -76L-64 -88L-38 -76L-10 -90L20 -76L48 -88L84 -74L104 92Q0 126 -108 92Z', '#F0B9A2', { x: 8, y: 12, edge: '#FFE0D0' }), fill('M48 -88L84 -74L104 92Q74 102 44 106Q66 0 48 -88Z', '#D9937C'));
      // Noodles, seen through the thin bag.
      add(b, card('M-72 6H72L58 82Q0 98 -58 82Z', '#FFF6E2', { x: 4, y: 6 }), fill('M40 6H72L58 82Q42 88 26 90Z', '#DCCFAF'), card('M-84 -14H84V10H-84Z', '#C8463C', { x: 3, y: 5 }), line('M-76 -7H76', '#E88A7C', 4), line('M-50 -16Q-46 -52 -20 -50Q4 -48 0 -18M-22 -16Q-16 -40 8 -44Q34 -46 32 -16M8 -16Q22 -36 40 -30Q56 -24 54 -14', '#F2D27C', 9), line('M-46 -20Q-40 -48 -20 -46M14 -18Q26 -32 40 -26', '#C99F45', 3.5));
      add(b, line('M36 -20L78 -118M50 -18L98 -112', '#A9773F', 9), line('M34 -20L76 -118M48 -18L96 -112', '#D9A968', 3));
      // Ladder of steps drawn on the cup, with a hop over one.
      add(b, line('M-46 74h16v-13h16v-13h16', '#5C7FA8', 6), line('M4 46q14 -26 28 -10', '#C8463C', 5), line('M32 36h18', '#5C7FA8', 6));
      add(g, b, line('M-88 -262Q-40 -200 -8 -90M86 -258Q40 -200 6 -90', '#E8A48E', 9));
      return add(g, leftHand(kengC, o, 2, 12, 4));
    },
    zoomEye: [488, 0.76],
    zTeeth: { kind: 'round', up: [[22, 32], [24, 36], [27, 40], [36, 52], [35, 50], [26, 40], [24, 36], [22, 32]], nose: 1.1 },
    zHand: { wide: 1.1, len: [64, 74, 69, 52], fan: 1.1, palm: (g) => add(g, line('M160 184v20M168 184v20M176 184v20M184 184v20M156 202L188 186', '#5C6FA8', 3)) }, // stairs, in ballpoint
    zEar: { ...sideHair('short'), ear: 1.05, collar: COLLAR.shirt },
  };
};

/* ================= 202 Fuse: sure this is all a hidden-camera show ================= */
let fuseC;
const fuse = () => {
  const S = TONES[0]; const H = hairTone('#1f2a2e'); const K = cloth('#8a9a5b'); const RED = cloth('#C24B43');
  const TORSO = 'M92 1210C98 1010 130 930 258 896L396 858H564L702 896C830 930 862 1010 868 1210Z';
  return {
    S, H, K, torso: TORSO, neckW: 64,
    pose: 'translate(476 736) rotate(5) translate(-476 -700)',
    lean: 'translate(480 744) rotate(-6) scale(1.1) translate(-480 -700)',
    face: 'M312 300C320 226 390 198 480 198C570 198 640 226 648 300L650 560C652 622 612 676 560 736L480 748L400 736C348 676 308 622 310 560Z',
    back: 'M300 450C272 290 330 156 480 150C630 156 688 290 660 450L600 520H360Z',
    ear: [-6, 2, 0.96],
    eye: { w: 56, h: 40, b: 26, r: 26, dx: 88, y: 482, gx: 10, gy: -9, lid: 0.03, low: 0.45, oy: 4, iy: 8, bag: 0.2, c: ['#3E4C5E', '#6B8098', '#A7BCC8'], angry: { low: 0.8, lid: 0.18, gx: 0, gy: 0, slope: -5 } },
    brow: { L: [384, 398, -2], R: [572, 380, 8], La: [388, 410, 10], Ra: [568, 384, 2], d: 'M-60 10L-34 -14L52 -10L58 6L-28 4Z', hi: 'M-28 -5L42 -2' },
    nose: (g, s, x, y = 566, k = 1) => NOSE.long(g, s, x, y, k * 0.96),
    grin: { y: 634, w: 90, h: 62, sag: 26, lip: '#A34C4C', lip2: '#CB8078' },
    mouth: (m, s, mood, svg) => {
      if (mood === 'drop') return lips(m, s, { up: 'M420 648Q480 632 540 648Z', low: 'M434 650Q480 676 526 650Z', cut: 'M416 650H544' });
      // The grin stays on until the crew says cut.
      const d = mood === 'annoyed' ? 'M392 622Q480 640 568 616C566 646 530 672 482 672C432 672 396 650 392 622Z' : 'M386 606Q480 648 574 602C572 652 534 690 482 690C428 690 390 654 386 606Z';
      add(m, fill(d, '#35171F', { stroke: '#A34C4C', 'stroke-width': 16, 'stroke-linejoin': 'round' }));
      return add(m, inside(svg, d, fill('M370 590H590V640Q480 680 370 640Z', '#F8F0DA'), fill('M370 672Q480 690 590 664V700H370Z', '#E9DCBC'), line('M412 600V660M440 606V664M480 610V668M520 606V664M548 600V660', '#C0AE88', 2.4)), line('M364 588q-12 10 -6 26M594 582q12 10 6 26', s.deep, 5));
    },
    mark: (g, s) => add(g, line('M352 576Q336 620 356 660M608 574Q624 618 604 658', s.deep, 5, { opacity: 0.55 }), fill('M462 722Q470 706 480 716Q490 706 498 722', 'none', { stroke: s.shade, 'stroke-width': 6 }), fill('M330 338L372 326L360 352Z', '#FFF3E4', { opacity: 0.6 })),
    hair: (svg, g) => {
      const L = 'M548 164C420 120 292 196 296 350C298 400 300 430 302 474L326 458C326 400 334 360 354 334C430 338 520 300 556 232Z';
      const R = 'M540 164C630 170 680 250 670 370L660 474L636 456C638 400 634 340 612 312C586 300 562 270 552 232Z';
      add(g, tufts(at(''), H, [[520, 180, 470, 104, 34, 20]]));
      mane(svg, g, H, R, [['M640 220C680 300 674 400 656 480H720V200Z', 0, '!dark'], ['M560 190C612 220 640 300 650 440', 7, 'light'], ['M560 220C600 260 624 320 640 420', 6, 'deep']]);
      mane(svg, g, H, L, [['M552 222C500 290 420 324 340 330M550 196C470 260 390 290 318 340M540 172C430 210 350 250 304 360', 7, 'deep'], ['M550 208C484 274 410 304 336 314M536 180C440 226 370 254 316 320', 10], ['M520 162C430 160 350 200 318 270', 9], ['M470 162Q404 170 362 206M430 236Q390 258 356 270', 5, 'sheen']]);
      add(g, line('M552 234Q540 200 546 164', S.light, 3));
    },
    wear: (svg, g) => { glasses(g, { c: '#2B2F36', hi: '#8E97A5', w: 72, h: 50, r: 14, y: 486, dx: 88, t: 11 }); },
    body: (svg, g, o) => {
      add(g, card(TORSO, K.base, { x: 10, y: 14, o: 0.34, edge: K.light }), inside(svg, TORSO, fill('M680 880C810 930 856 1010 870 1220H716C712 1080 710 960 680 880Z', K.shade), fill('M400 862H560L590 1210H370Z', '#F3EAD6'), fill('M530 862H560L590 1210H540Z', '#D6CAB0'), line('M200 1000Q218 1100 200 1210M758 1000Q744 1100 762 1210', K.deep, 6)));
      add(g, neck(S, o, 64));
      add(g, line('M412 872Q480 938 550 868', '#D6CAB0', 13), line('M410 868Q480 930 552 864', '#FFF9EA', 9));
      // Show blazer, bow tie clipped to the collarless shirt, applause pin.
      add(g, card('M398 852L340 880L306 1010L356 1020L328 1050L420 1210H446L404 960Z', K.light, { x: 6, y: 9 }), card('M562 852L622 880L660 1010L608 1020L636 1050L540 1210H514L558 960Z', K.shade, { x: 6, y: 9 }), stitch('M352 892L322 1000L372 1012M610 892L644 1000L592 1012', K.edge));
      add(g, card('M480 944L416 910V984ZM480 944L544 910V984Z', RED.base, { x: 4, y: 7 }), fill('M480 944L544 910V984Z', RED.shade), card('M462 928H498V962H462Z', RED.light, { x: 2, y: 4 }));
      // His own lapel microphone, wire and all, plugged into nothing.
      add(g, line('M618 962C640 1010 610 1080 640 1130S600 1190 624 1210', '#22252F', 6), card('M606 910H630V948Q618 962 606 948Z', '#22252F', { x: 3, y: 5 }), line('M609 920h18M609 929h18M609 938h18', '#6E7686', 3), oval(316, 962, 21, 21, NIGHT, { opacity: 0.3 }), oval(313, 957, 21, 21, '#E0B545'), line('M302 958l8 9l16 -20', '#2B2F36', 6));
    },
    left: (svg, o) => {
      const g = at('translate(178 1016)');
      const m = at('translate(-4 0) rotate(10)');
      add(m, card('M-22 60L-16 -120H34L30 60Z', '#D9C39A', { x: 6, y: 9 }), fill('M14 -120H34L30 60H12Z', '#B99F72'), line('M-14 -84h44M-16 -40h46', '#A88D5F', 4));
      add(m, card('M-52 -158C-56 -214 -26 -246 10 -246C48 -246 74 -214 70 -158Q10 -132 -52 -158Z', '#4A5160', { x: 7, y: 10, edge: '#7B8496' }), inside(svg, 'M-52 -158C-56 -214 -26 -246 10 -246C48 -246 74 -214 70 -158Q10 -132 -52 -158Z', line('M-60 -176L30 -260M-52 -148L62 -254M-24 -138L82 -236M6 -136L86 -208M-60 -226L20 -140M-44 -250L52 -146M-10 -262L80 -164', '#2B2F36', 4)));
      add(m, card('M-66 -166H86V-118H-66Z', RED.base, { x: 5, y: 8 }), line('M-60 -160H78', RED.light, 4));
      // Station logo he drew himself: a smiling eye.
      add(m, line('M-28 -140Q10 -168 48 -140Q10 -116 -28 -140Z', '#FFF9EA', 5), oval(10, -141, 9, 9, '#FFF9EA'));
      add(g, m);
      const cue = at('translate(-60 -290) rotate(-10)');
      add(cue, card('M-74 -62H92V52H-74Z', '#FFF9EA', { x: 6, y: 10, edge: '#CDBF9F' }), fill('M-74 -62H92V-34H-74Z', '#2B2F36'), fill('M-66 -62h22l-14 28h-16v-8ZM-22 -62h24l-14 28h-24ZM24 -62h24l-14 28h-24ZM68 -62h24l-14 28h-24Z', '#FFF9EA'), oval(-24, 8, 7, 9, INKY), oval(30, 8, 7, 9, INKY), line('M-42 24Q4 56 52 22', RED.base, 8));
      g.insertBefore(line('M0 -40L-54 -240', '#A88D5F', 10), g.firstChild);
      return add(g, cue, leftHand(fuseC, o, 6, 14, 6));
    },
    zoomEye: [482, 0.78],
    zTeeth: { kind: 'smile', lip: '#A34C4C', lip2: '#CB8078', up: [[23, 40], [25, 44], [27, 48], [33, 52], [33, 52], [27, 48], [25, 44], [23, 40]], over: (c, o) => { if (o.teeth !== 'uniform') add(c, fill('M196 118l6 -10l6 10l-6 12Z', '#5E8B57')); }, nose: 1.1 }, // herb from the "green room" lunch
    zHand: { wide: 1, len: [76, 86, 80, 62], fan: 0.9 },
    zEar: { ...sideHair('short'), jaw: 'square', collar: COLLAR.shirt, over: (g) => add(g, line('M164 24L320 6', '#2B2F36', 10), line('M164 20L320 2', '#8E97A5', 2)) },
  };
};

/* ================= 203 Bas: in a contest to stay awake, against someone he forgot ================= */
let basC;
const bas = () => {
  const S = TONES[3]; const H = hairTone('#4a3328'); const K = cloth('#b8657f'); const TAPE = '#E7D3A0';
  const TORSO = 'M112 1210C116 1050 170 966 290 926L408 872H552L670 926C792 966 844 1050 848 1210Z';
  return {
    S, H, K, torso: TORSO, neckW: 54, sleeve: { sleeve: 'rib' },
    pose: 'translate(480 742) rotate(-2) translate(-480 -696)',
    lean: 'translate(488 748) rotate(5) scale(1.1) translate(-480 -696)',
    face: 'M310 370C312 252 384 202 480 202C576 202 648 252 650 370C656 440 650 510 632 560C614 640 556 716 480 720C404 716 346 640 328 560C310 510 304 440 310 370Z',
    back: 'M302 450C276 300 340 170 480 168C620 170 684 300 658 450L600 520H360Z',
    backHair: (svg, g) => tufts(g, H, [[400, 190, 350, 110, 44, 24, 'dark'], [500, 178, 552, 92, 46, -28], [600, 220, 690, 192, 40, -20, 'dark']]),
    ear: [-8, 6, 1],
    eye: {
      w: 57, h: 52, b: 46, r: 20, dx: 90, y: 486, lid: 0, oy: 0, iy: 0, bag: 1, pupil: 6, c: ['#6A4634', '#9C6C49', '#C99A68'], angry: { r: 16 }, lash: 1,
      over: (e, s, X) => { // Paper tape: eyes stay open by regulation.
        add(e, card(`M${X(-26)} -96L${X(4)} -100L${X(8)} -44L${X(-20)} -42Z`, TAPE, { x: 3, y: 5, edge: '#C9AE72' }), line(`M${X(-20)} -88l${X(20)} -3M${X(-16)} -52l${X(20)} -2`, '#C9AE72', 3));
        add(e, card(`M${X(4)} 50L${X(30)} 44L${X(38)} 88L${X(14)} 94Z`, TAPE, { x: 3, y: 5, edge: '#C9AE72' }));
      },
    },
    brow: { L: [386, 378, -4], R: [574, 374, 4], La: [388, 384, 8], Ra: [572, 382, -8], d: 'M-46 4C-28 -12 8 -16 44 -2L44 9C12 2 -20 4 -44 14Z', hi: 'M-26 -2Q0 -8 28 1' },
    nose: (g, s, x, y = 570, k = 1) => NOSE.snub(g, s, x, y, k * 0.9),
    grin: { y: 638, w: 66, h: 44, sag: 6, lip: '#A65058' },
    mouth: (m, s, mood) => lips(m, s, { up: 'M432 640Q456 630 480 636Q504 630 530 642Q480 650 432 640Z', low: 'M442 648Q480 672 520 648Q500 676 480 676Q460 676 442 648Z', cut: mood === 'annoyed' ? 'M426 650Q440 634 456 646T488 644T516 646T536 640' : 'M424 640Q440 654 456 642T488 646T518 640T538 646', marks: 'M414 630v20M548 634v20', a: '#A65058' }),
    mark: (g, s) => add(g, line('M346 540Q386 576 428 548M532 548Q574 576 614 540', '#A77F92', 7, { opacity: 0.6 }), line('M356 556Q390 586 424 564M536 564Q570 586 604 556', '#A77F92', 4, { opacity: 0.45 }), line('M590 622q18 6 14 26', s.deep, 4, { opacity: 0.5 })),
    hair: (svg, g) => {
      mane(svg, g, H, 'M296 458C270 316 344 174 480 172C616 174 690 316 664 458L640 440C644 384 634 344 606 316C566 306 536 316 508 334C470 300 416 300 376 326C340 340 322 390 320 440Z', [['M612 220C690 300 682 400 656 470H720V220Z', 0, '!dark'], ['M508 330C500 270 460 220 420 200M560 312C556 250 520 210 490 196M440 312C430 270 396 240 366 236M610 320C612 280 590 230 560 210', 6, 'deep'], ['M528 320C522 262 490 220 452 204M474 312C460 262 426 230 392 222M590 312C586 264 560 226 526 206', 9], ['M344 320C324 300 340 260 372 232', 8], ['M400 196Q366 212 346 240M560 188Q596 200 620 232', 4.5, 'sheen']]);
      locks(g, H, [[500, 318, 474, 372, 22, -10], [380, 316, 344, 380, 22, -8, 'dark']]);
    },
    body: (svg, g, o) => {
      add(g, card('M298 924C300 846 380 818 480 818C580 818 660 846 664 924L600 970H360Z', K.deep, { x: 6, y: 10 }));
      add(g, card(TORSO, K.base, { x: 10, y: 14, o: 0.34, edge: K.light }), inside(svg, TORSO, fill('M660 910C780 970 838 1060 850 1220H716C710 1100 700 990 660 910Z', K.shade), line('M214 1020Q232 1110 214 1210M746 1020Q730 1110 748 1210', K.deep, 6)));
      add(g, neck(S, o, 54));
      const h = 'M420 866C350 878 298 900 290 938C340 996 424 1022 480 1060C536 1022 622 996 670 938C662 900 610 878 540 866C532 924 510 952 480 964C450 952 428 924 420 866Z';
      add(g, card(h, K.light, { x: 5, y: 10 }), inside(svg, h, fill('M540 860C532 924 510 952 480 964V1066L700 950V850Z', K.base)), stitch('M424 884C432 930 452 962 480 978C508 962 528 930 536 884', K.edge));
      add(g, line('M424 1004Q414 1050 428 1096M538 1002Q550 1050 536 1104', CREAM, 9));
      // Scoreboard on the chest: his nights are tallied, the other side has no name.
      const b = at('translate(480 1140) rotate(-2)');
      add(b, card('M-100 -48H100V70H-100Z', '#FFF9EA', { x: 5, y: 9, edge: '#CDBF9F' }), line('M0 -36V64', '#A79C80', 5), line('M-84 -22v34M-74 -22v34M-64 -22v34M-54 -22v34M-90 8L-46 -18M-32 -22v34M-22 -22v34', '#C8463C', 5), line('M38 -14Q40 -32 56 -28Q70 -22 56 -6Q50 0 51 10', '#4A5160', 7), oval(51, 24, 4.5, 4.5, '#4A5160'));
      for (const [x, y, r] of [[-96, -46, -40], [96, -46, 40]]) add(b, at(`translate(${x} ${y}) rotate(${r})`, fill('M-24 -9H24V9H-24Z', '#D9C48C', { opacity: 0.95 })));
      add(g, b);
    },
    left: (svg, o) => {
      const g = at('translate(180 1016)');
      const cup = (x, y, r, c, top) => { const q = at(`translate(${x} ${y}) rotate(${r})`); add(q, card('M-62 -96H62L48 44H-48Z', '#F7F0E0', { x: 7, y: 10, edge: '#CDBF9F' }), fill('M34 -96H62L48 44H26Z', '#D9CDB2'), fill('M-57 -48H57L52 6H-52Z', c), fill('M32 -48H57L52 6H27Z', NIGHT, { opacity: 0.18 })); if (top) add(q, card('M-70 -118H70V-92H-70Z', '#4A5160', { x: 4, y: 6 }), fill('M-56 -130H56V-116H-56Z', '#4A5160'), line('M-62 -110H60', '#8E97A5', 4), oval(18, -124, 11, 3.5, '#20242E')); add(q, oval(0, -21, 17, 21, '#FFF9EA'), line('M0 -40Q-9 -21 0 -2', c, 5)); return q; };
      add(g, cup(-4, 26, 2, '#8C5A3C'), cup(6, -84, -5, K.base), cup(-10, -194, 6, '#5F8F8B', true));
      return add(g, leftHand(basC, o, 40, 24, 6));
    },
    zoomEye: [486, 0.75],
    zTeeth: { kind: 'crooked', lip: '#A65058', up: [[21, 32], [23, 38, 3], [25, 42, -3], [32, 50], [31, 45, 2], [25, 42, -2], [23, 36], [21, 32]], tone: ['#EFE0B8', '#E0CC9A', '#B79D68'] }, // coffee, not a clue
    zHand: { wide: 0.94, len: [70, 80, 74, 58], fan: 1.35, cuff: 'rib', palm: (g) => add(g, line('M132 196q14 -10 28 0q14 10 26 0', '#7C6FA0', 3)) },
    zEar: { ...sideHair('short'), collar: COLLAR.hood, cheek: (g) => add(g, card('M262 20L292 14L300 58L272 64Z', TAPE, { x: 3, y: 5, edge: '#C9AE72' })) },
  };
};

kengC = once(keng); fuseC = once(fuse); basC = once(bas);
export const KENG = person(kengC); export const FUSE = person(fuseC); export const BAS = person(basC);
