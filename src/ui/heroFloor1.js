/** Floor 1, hand drawn: 101 Toey, 102 Mook, 103 Mok, 104 Bua. See heroKit.js for the shared workshop. */
import { add, fill, line, oval, card, at, inside, stitch, TONES, cloth, hairTone, NOSE, person, once, neck, locks, tufts, mane, lips, glasses, sideHair, COLLAR, leftHand, CREAM, NIGHT, INKY, el } from './heroKit.js';

/* ================= 101 Toey: loves the house model more than sleep ================= */
const toey = () => {
  const S = TONES[0]; const H = hairTone('#2b2430'); const K = cloth('#c96f5a');
  const W = cloth('#F0E3C8'); const TEAL = cloth('#5f8f8b');
  const TORSO = 'M96 1210C104 1050 130 950 236 904L404 856H556L724 904C830 950 856 1050 864 1210Z';
  return {
    S, H, K, torso: TORSO, neckW: 52,
    pose: 'translate(480 734) rotate(-4) translate(-484 -700)',
    lean: 'translate(480 740) rotate(-9) scale(1.03) translate(-490 -700)',
    face: 'M326 330C330 232 392 190 480 190C568 190 632 232 634 330L636 500C632 610 566 752 484 762C398 756 330 620 324 500Z',
    back: 'M300 470C262 330 290 170 420 134C540 104 668 160 676 300C680 380 672 440 656 480L480 520Z',
    backHair: (svg, g) => tufts(g, H, [[330, 250, 240, 190, 44, 26, 'dark'], [370, 200, 296, 96, 50, 30], [450, 160, 420, 52, 40, 26, 'dark'], [500, 160, 566, 44, 56, -34], [606, 200, 700, 120, 46, -26, 'dark'], [650, 270, 720, 236, 34, -18]]),
    ear: [4, 6, 0.94],
    side: 0,
    eye: { w: 50, h: 40, b: 33, r: 27, dx: 80, y: 496, gx: -13, gy: 8, lid: 0.16, slope: 5, oy: 9, iy: 6, bag: 0.9, c: ['#5B3B2B', '#8C5A38', '#C08A50'], angry: { gx: -4, gy: 0, lid: 0.3, slope: -5 } },
    brow: { L: [398, 424, -8], R: [562, 418, 10], La: [402, 436, 14], Ra: [558, 436, -14], d: 'M-52 6C-34 -12 12 -20 50 -10L52 4C14 -4 -24 0 -52 6Z', hi: 'M-30 -4Q0 -12 36 -7' },
    nose: (g, s, x, y = 566, k = 1) => NOSE.long(g, s, x, y, k * 0.86),
    mouth: (m, s, mood) => (mood === 'annoyed'
      ? lips(m, s, { up: 'M438 650Q462 634 482 640Q504 634 526 652Q482 646 438 650Z', low: 'M448 654Q482 650 518 656Q484 672 448 654Z', cut: 'M432 654Q480 640 534 656', marks: 'M424 644q-6 10 0 20M542 646q6 10 0 20' })
      : lips(m, s, { up: 'M430 646Q460 636 480 642Q504 634 536 638Q490 658 430 646Z', low: 'M440 652Q488 662 528 646Q506 682 476 678Q452 674 440 652Z', cut: mood === 'drop' ? 'M430 652H536' : 'M426 642Q480 666 542 632', marks: 'M418 632q-6 8 -2 16M548 620q10 8 6 18M462 696Q480 702 500 694' })),
    grin: { y: 640, w: 64, h: 52, sag: 20 },
    mark: (g, s) => { // Bags from the submission, and a pencil line where he leaned on the drawing.
      add(g, line('M372 548Q404 566 436 550M526 550Q560 566 590 546', s.deep, 4, { opacity: 0.55 }), line('M372 560Q402 578 428 566M536 566Q560 578 584 560', s.deep, 3, { opacity: 0.35 }));
      add(g, line('M560 610l34 -12M564 622l34 -12M568 634l20 -7', '#6C7076', 4));
    },
    hair: (svg, g) => {
      mane(svg, g, H, 'M302 452C282 310 306 190 404 152C512 112 634 150 660 270C672 330 668 398 654 452L632 440C634 396 626 356 606 330C560 346 520 338 486 312C452 344 396 362 346 352C332 380 328 412 328 446Z', [['M600 150C670 220 672 340 650 460H700V150Z', 0, '!dark'], ['M470 300C420 344 370 356 330 356M480 280C420 320 360 330 318 330M470 240C410 260 350 280 306 330', 6, 'deep'], ['M462 262C410 290 356 300 318 310M446 212C392 224 344 250 316 296', 7], ['M520 290C560 318 600 322 640 312M530 240C580 250 620 270 650 306M530 196C580 200 624 224 646 262', 7], ['M420 190Q380 200 348 230M560 180Q596 186 618 208', 4, 'sheen']]);
      locks(g, H, [[470, 236, 420, 420, 46, -16], [508, 230, 512, 388, 36, 12, 'dark'], [396, 250, 344, 404, 38, -10, 'dark'], [580, 250, 616, 400, 36, 12]]);
      // The pencil he has been looking for since Tuesday.
      const p = at('translate(566 214) rotate(-24)');
      add(p, card('M-120 -10H92V10H-120Z', '#E0B545', { x: 4, y: 8 }), fill('M-120 2H92V10H-120Z', '#B98A2C'), line('M-118 -4H90', '#F6DB8A', 3), fill('M92 -10L126 0L92 10Z', '#F1D6AE'), fill('M114 -4L126 0L114 4Z', INKY), fill('M-146 -10H-128V10H-146Z', '#D98A86'), fill('M-130 -11H-118V11H-130Z', '#AEB7BF'));
      add(g, p);
      locks(g, H, [[520, 176, 470, 262, 34, -10], [604, 170, 640, 252, 34, 14]]);
    },
    body: (svg, g, o) => {
      add(g, card(TORSO, K.base, { x: 10, y: 14, o: 0.34, edge: K.light }));
      const c = inside(svg, TORSO, fill('M650 880C770 940 850 1050 860 1220H706C700 1080 690 980 650 880Z', K.shade), fill('M352 860L300 1220H640L604 860Z', W.base), fill('M560 860L590 1220H660L610 860Z', W.shade), fill('M352 1090Q470 1140 640 1080V1100Q470 1160 352 1112Z', W.shade, { opacity: 0.8 }));
      add(g, c, neck(S, o, 52));
      // Shirt half on, one side of the collar folded in.
      add(g, line('M410 872Q480 948 556 868', W.deep, 14), line('M408 866Q480 940 558 862', W.light, 10));
      add(g, card('M404 850L352 872L318 1210H262L282 900Z', K.light, { x: 6, y: 6, o: 0.26 }), card('M556 850L616 880L650 1210H708L690 900Z', K.shade, { x: 6, y: 6, o: 0.26 }));
      add(g, card('M400 842L348 868L336 966L418 912Z', K.light, { x: 4, y: 8 }), stitch('M392 862L356 880L348 944L402 908', K.edge), card('M560 846L592 852L628 900L582 906Z', K.base, { x: 4, y: 8 }));
      for (const y of [1000, 1090]) add(g, oval(296, y, 9, 9, CREAM), line(`M292 ${y}h8`, K.deep, 3));
      add(g, line('M178 1010Q196 1100 180 1210M776 1010Q764 1100 782 1210', K.deep, 5));
      add(g, line('M640 1000Q700 1020 742 996', K.deep, 4), stitch('M640 1010Q700 1030 742 1006', K.edge));
    },
    left: (svg, o) => {
      const g = at('translate(196 1010)');
      // The baby. A studio model, tucked in.
      const h = at('translate(0 -96) rotate(-7)');
      add(h, card('M-104 -72H96V96H-104Z', '#F3E9D2', { x: 9, y: 12, edge: '#C9BD9E' }), fill('M34 -72H96V96H34Z', '#D8C9A6'), card('M-126 -70L-52 -164H62L118 -70Z', '#D9C39A', { x: 5, y: 9, edge: '#A88D5F' }), fill('M62 -164L118 -70H34L14 -164Z', '#B99F72'));
      add(h, line('M-104 -88H20M-86 -110H16M-68 -132H14', '#A88D5F', 4), fill('M-86 -46H-38V4H-86ZM-14 -46H20V4H-14Z', '#5C7884'), line('M-62 -46V4M-86 -21H-38M3 -46V4', '#F3E9D2', 5), fill('M50 -40H82V0H50Z', '#4A6470'));
      add(h, line('M-70 24q8 9 16 0M-8 24q8 9 16 0', '#6B5236', 5), line('M-40 38q10 9 20 0', '#6B5236', 5)); // It sleeps. Windows are eyes only to Toey.
      add(h, card('M20 -196H44V-140H20Z', '#C9B184', { x: 3, y: 5 }));
      add(g, h);
      const b = at('translate(0 0)');
      add(b, card('M-140 -88C-90 -50 -30 -36 30 -44C70 -50 104 -72 122 -98C150 -20 136 70 96 124C30 160 -90 150 -126 100C-160 40 -160 -30 -140 -88Z', TEAL.base, { x: 8, y: 12, edge: TEAL.light }), fill('M122 -98C150 -20 136 70 96 124C70 138 44 144 20 146C70 90 104 0 122 -98Z', TEAL.shade), fill('M-140 -88C-90 -50 -30 -36 30 -44C70 -50 104 -72 122 -98L126 -70C100 -40 70 -26 30 -20C-30 -12 -100 -28 -146 -62Z', TEAL.light));
      add(b, line('M-128 -10Q-40 40 50 20M-120 50Q-50 90 20 76', TEAL.deep, 5, { opacity: 0.7 }), stitch('M-132 -58C-90 -26 -30 -14 30 -26C68 -32 100 -48 122 -74', CREAM));
      for (const [x, y] of [[-96, 12], [-54, 60], [-22, 4], [-100, 84]]) add(b, fill(`M${x} ${y - 12}l12 10v14h-24v-14Z`, CREAM, { opacity: 0.85 }));
      return add(g, b, leftHand(toeyC, o, 44, 60, 16));
    },
    zEye: null,
    zoomEye: [496, 0.8],
    zTeeth: { kind: 'smile', up: [[21, 34], [23, 38, 2], [25, 42], [31, 47], [30, 46, -2], [25, 43], [23, 37], [21, 34]], nose: 1 },
    zHand: { wide: 0.86, len: [84, 98, 90, 68], fan: 1.1, finger: (s, i, n, b) => { if (i === 0) add(s, line(`M${-b + 2} ${-n * 0.5}h${b * 2 - 4}`, '#F4ECD8', 13), line(`M${-b + 2} ${-n * 0.5 + 6}h${b * 2 - 4}`, '#D5C8A4', 2)); } }, // tape from the cutting mat
    zEar: { ...sideHair('short'), jaw: 'long', thin: 10, collar: COLLAR.shirt },
    hand: (g) => add(g, line('M24 -8Q36 -10 46 -6', CREAM, 16), line('M24 0Q36 -2 46 2', '#D5C8A4', 2.4)),
  };
};
let toeyC;

/* ================= 102 Mook: always on air, nobody is watching ================= */
let mookC;
const mook = () => {
  const S = TONES[3]; const H = hairTone('#4a3328'); const K = cloth('#5f8f8b');
  const HOT = cloth('#D9614F'); const SUN = '#E8BC4B';
  const TORSO = 'M104 1210C108 1040 146 950 260 912L400 866H560L700 912C814 950 852 1040 856 1210Z';
  return {
    S, H, K, torso: TORSO, neckW: 56, sleeve: { sleeve: 'rib' },
    pose: 'translate(480 736) rotate(4) translate(-476 -702)',
    lean: 'translate(480 744) rotate(8) scale(1.08) translate(-478 -700)',
    face: 'M312 380C316 250 384 196 480 196C576 196 644 250 648 380C660 440 662 520 640 590C612 678 554 730 480 730C406 730 348 678 320 590C298 520 300 440 312 380Z',
    back: 'M480 118C330 112 246 206 250 380C250 500 232 590 214 664C270 712 350 712 390 690H570C610 712 690 712 746 664C728 590 710 500 710 380C714 206 630 112 480 118Z',
    backHair: (svg, g) => add(g, line('M266 420Q268 560 244 668M290 440Q296 580 278 690M694 420Q692 560 716 668M670 440Q664 580 682 690', H.base, 11), line('M256 470Q256 580 236 650M704 470Q704 580 724 650', H.light, 5)),
    ear: [-10, 14, 0.9],
    eye: { w: 58, h: 47, b: 34, r: 32, dx: 90, y: 496, gx: 2, lid: 0.03, lash: 2, oy: 4, iy: 8, bag: 0, c: ['#6E4330', '#B0764A', '#E2B06A'], pupil: 8, angry: { lid: 0.2, slope: -8 } },
    brow: { L: [386, 398, -9], R: [574, 392, 9], La: [392, 424, 14], Ra: [568, 410, -8], d: 'M-46 6C-30 -14 6 -20 44 -4L46 8C12 -4 -20 0 -46 6Z', hi: 'M-28 -3Q-2 -12 30 -3' },
    nose: (g, s, x, y = 566, k = 1) => NOSE.button(g, s, x, y, k * 0.86),
    grin: { y: 628, w: 88, h: 68, sag: 30, lip: '#C1474F', lip2: '#E08078' },
    mouth: (m, s, mood, svg) => (mood === 'annoyed'
      ? lips(m, s, { up: 'M430 648Q460 630 482 638Q506 630 532 648Q482 652 430 648Z', low: 'M440 652Q482 658 522 652Q482 676 440 652Z', cut: 'M424 652Q452 640 480 650T538 644', marks: 'M416 640q-8 10 0 22M546 632q8 10 0 22', a: '#C1474F', b: '#E08078' })
      : mood === 'drop' ? lips(m, s, { up: 'M438 650Q480 636 524 650Z', low: 'M446 652Q480 672 516 652Z', cut: 'M432 652Q480 646 530 652', a: '#C1474F', b: '#E08078' }) : mookSmile(svg, m, s)),
    mark: (g, s) => add(g, oval(350, 584, 32, 19, '#E9A79A', { opacity: 0.65 }), oval(610, 584, 32, 19, '#D98F86', { opacity: 0.6 }), line('M338 590l10 -12M352 592l10 -12M598 590l10 -12M612 592l10 -12', '#C9776E', 3.5, { opacity: 0.8 })),
    hair: (svg, g) => {
      mane(svg, g, H, 'M300 470C268 330 296 176 440 146C600 120 700 210 672 390L660 470L636 440C640 390 632 350 612 320C566 328 540 300 520 262C470 326 392 356 342 352C332 380 328 420 322 448Z', [['M620 160C700 230 700 380 654 480H730V160Z', 0, '!dark'], ['M516 250C466 312 400 340 330 344M510 214C450 270 380 300 316 312M500 180C430 210 360 240 310 300', 6, 'deep'], ['M508 232C454 290 392 318 330 326M486 186C420 204 366 236 324 280', 8], ['M530 246C556 296 600 312 646 316M540 206C580 240 620 262 658 300M544 172C590 186 630 212 656 252', 8], ['M462 180Q410 192 372 222M570 176Q610 192 634 220', 4.5, 'sheen']]);
      add(g, line('M516 262Q508 204 530 150', S.shade, 5), line('M513 260Q505 204 527 150', S.light, 2.2));
      // Two giant clips, both still on their sale cards.
      for (const [x, y, t] of [[636, 330, 62], [644, 372, 70]]) add(g, at(`translate(${x} ${y}) rotate(${t})`, card('M-34 -9Q-34 -13 -28 -13H30Q38 0 30 11H-28Q-34 11 -34 6Z', x === 636 ? HOT.base : SUN, { x: 3, y: 5 }), line('M-24 -6H24', '#FFF3DC', 4)));
    },
    wear: (svg, g) => glasses(g, { c: '#B4504A', hi: '#E99A88', w: 78, h: 64, round: true, y: 498, dx: 91, t: 8 }),
    body: (svg, g, o) => {
      add(g, card('M286 906C300 830 370 806 480 806C590 806 660 830 674 906L600 960H360Z', K.deep, { x: 6, y: 10 }));
      add(g, card(TORSO, K.base, { x: 10, y: 14, o: 0.34, edge: K.light }), inside(svg, TORSO, fill('M664 890C800 960 852 1060 860 1220H716C712 1090 700 980 664 890Z', K.shade), line('M196 1000Q214 1100 196 1210M758 1000Q744 1100 762 1210', K.deep, 6)));
      add(g, neck(S, o, 56));
      const hood = 'M414 858C340 868 290 890 282 930C330 990 420 1020 480 1066C540 1020 630 990 678 930C670 890 620 868 546 858C540 920 512 950 480 962C448 950 420 920 414 858Z';
      add(g, card(hood, K.light, { x: 5, y: 10 }), inside(svg, hood, fill('M546 850C540 920 512 950 480 962V1070L700 940V850Z', K.base)), stitch('M418 878C426 926 450 960 480 976C510 960 534 926 542 878', K.edge));
      add(g, line('M420 1000Q412 1050 424 1112', CREAM, 9), line('M540 1000Q552 1040 546 1076', CREAM, 9), fill('M417 1108h14l-2 22h-10Z', '#C9BD9E'));
      // She is on sale too: the tag is tied to her own drawstring.
      const t = at('translate(548 1074) rotate(-9)');
      add(t, card('M-46 26L-14 0H16L46 26V128H-46Z', '#FFF3D6', { x: 6, y: 9, edge: '#CDBF9F' }), oval(0, 20, 7, 7, K.deep), line('M-26 48H26M-26 62H12', '#A79C80', 6), line('M-34 64L32 42', HOT.base, 5), fill('M-32 80H32V112H-32Z', HOT.base), line('M-20 96H-4M8 96H20', '#FFF3D6', 7));
      add(g, t);
      const st = Array.from({ length: 24 }, (_, i) => { const r = i % 2 ? 38 : 50; const a = (i * Math.PI) / 12; return `${i ? 'L' : 'M'}${(r * Math.cos(a)).toFixed(1)} ${(r * Math.sin(a)).toFixed(1)}`; }).join('') + 'Z';
      add(g, at('translate(338 1092) rotate(-12)', card(st, HOT.base, { x: 4, y: 7 }), line('M-18 18L18 -18', '#FFF3D6', 7), oval(-15, -12, 8, 8, '#FFF3D6'), oval(15, 13, 8, 8, '#FFF3D6'), oval(-15, -12, 3.5, 3.5, HOT.base), oval(15, 13, 3.5, 3.5, HOT.base)));
    },
    left: (svg, o) => {
      const g = at('translate(178 1016)');
      add(g, line('M10 40L-6 -160', NIGHT, 20, { opacity: 0.25, transform: 'translate(8 8)' }), line('M10 130L-6 -170', '#3A4150', 20), line('M4 130L-11 -170', '#7B8496', 5), line('M-1 -110l18 -1M-4 -150l18 -1', '#20242E', 6));
      const p = at('translate(-12 -270) rotate(-10)');
      add(p, card('M-86 -128Q-86 -146 -68 -146H66Q84 -146 84 -128V120Q84 138 66 138H-68Q-86 138 -86 120Z', '#E9A79A', { x: 9, y: 12, edge: '#F7CDBF' }), fill('M50 -146H66Q84 -146 84 -128V120Q84 138 66 138H50Z', '#CF8478'), card('M-72 -132H-4V-58H-72Z', '#3A4150', { x: 2, y: 4 }));
      for (const [x, y] of [[-54, -112], [-24, -112], [-54, -78]]) add(p, oval(x, y, 12, 12, '#161A24'), oval(x - 3, y - 3, 4, 4, '#8FB8C0'));
      add(p, oval(-24, -78, 6, 6, HOT.base));
      // Viewer count, handwritten: one, and that is her own other phone.
      add(p, card('M-54 -26H60V86H-54Z', '#FFF9EA', { x: 4, y: 6 }), line('M-34 26Q3 -14 40 26Q3 60 -34 26Z', K.deep, 6), oval(3, 24, 10, 10, K.deep), line('M-26 72H34', '#A79C80', 6), fill('M-20 -38H24V-18H-20Z', '#D9C48C', { opacity: 0.9 }));
      add(p, card('M-98 40Q-98 30 -88 30H-74V66H-88Q-98 66 -98 56ZM98 40Q98 30 88 30H74V66H88Q98 66 98 56Z', '#3A4150', { x: 3, y: 5 }));
      return add(g, p, leftHand(mookC, o, 2, 10, 4));
    },
    zoomEye: [498, 0.75],
    zTeeth: { kind: 'smile', lip: '#C1474F', lip2: '#E08078', up: [[23, 38], [25, 42], [27, 46], [34, 51], [34, 51], [27, 46], [25, 42], [23, 38]], nose: 1.1 },
    zHand: { wide: 0.96, len: [66, 76, 70, 54], fan: 1.3, cuff: 'rib', finger: (s, i, n, b) => add(s, i === 1 ? line(`M${-b} ${-n * 0.24}h${b * 2}`, SUN, 7) : el('g')) },
    zEar: { ...sideHair('bob'), collar: COLLAR.hood, cheek: (g) => add(g, oval(250, 62, 24, 15, '#E9A79A', { opacity: 0.7 })), over: (g) => add(g, line('M168 30L320 14', '#B4504A', 7), line('M168 27L320 11', '#E99A88', 2)) },
  };
};
function mookSmile(svg, m, S) { // A smile with a call to action.
  const d = 'M394 608Q480 654 566 604C570 650 536 696 482 698C426 698 392 654 394 608Z';
  add(m, fill('M382 600Q480 648 578 596C584 656 542 708 482 710C420 710 376 660 382 600Z', '#C1474F'), fill(d, '#35171F'));
  add(m, inside(svg, d, fill('M380 590H580V636Q480 668 380 640Z', '#F6ECD4'), line('M420 610V650M448 610V656M480 610V660M512 610V656M540 610V650', '#C5B48F', 2.2), fill('M420 700Q480 654 548 700Z', '#D77870')), line('M372 590q-10 10 -4 24M588 586q10 10 4 24', S.deep, 5));
}

/* ================= 103 Mok: three words at most, shoes off ================= */
let mokC;
const mok = () => {
  const S = TONES[2]; const H = hairTone('#6b4a34'); const K = cloth('#d3a24c');
  const INNER = cloth('#F2E8D2');
  const TORSO = 'M118 1210C120 1030 140 940 264 900L396 862H564L696 900C820 940 840 1030 842 1210Z';
  return {
    S, H, K, torso: TORSO, neckW: 68, sleeve: { sleeve: 'bare' },
    pose: 'translate(0 40)',
    lean: 'translate(480 748) scale(1.12) translate(-480 -696)',
    face: 'M306 310C312 232 380 204 480 204C580 204 648 232 654 310L658 600C656 650 614 700 564 722Q480 742 396 722C346 700 304 650 302 600Z',
    back: 'M480 132C330 130 256 214 262 380C264 540 246 740 200 930C260 1010 360 1000 400 960H560C600 1000 700 1010 760 930C714 740 696 540 698 380C704 214 630 130 480 132Z',
    backHair: (svg, g) => add(g, line('M272 520Q264 740 230 930M300 600Q300 780 270 950M688 520Q696 740 730 930M660 600Q660 780 690 950', H.base, 14), line('M262 620Q252 780 218 900M698 620Q708 780 742 900M318 700Q318 800 304 900', H.light, 6)),
    ear: [-12, 4, 1],
    eye: { w: 60, h: 27, b: 24, r: 25, dx: 92, y: 488, gy: 2, hy: 9, lid: 0.42, slope: 5, low: 0.3, oy: 2, iy: 4, lash: 1, bag: 0.9, c: ['#4F3829', '#7F5B3D', '#AE8455'], angry: { lid: 0.3, low: 0, h: 30 } },
    brow: { L: [386, 432, 0], R: [574, 432, 0], La: [388, 440, 4], Ra: [572, 416, -4], d: 'M-58 -4L56 -10L58 6L-56 8Z', hi: 'M-46 -1L44 -5' },
    nose: (g, s, x, y = 566, k = 1) => NOSE.broad(g, s, x, y, k * 0.92),
    grin: { y: 648, w: 34, h: 32, sag: 2, lip: '#8A4A45', lip2: '#AD6E5E' },
    // A very large face with a very small opening. Words are expensive.
    mouth: (m, s, mood) => lips(m, s, { up: 'M456 652Q470 642 480 647Q490 642 504 652Z', low: 'M460 654Q480 672 500 654Z', cut: mood === 'annoyed' ? 'M450 657Q480 648 510 657' : 'M452 653H508', marks: 'M444 646v14M516 646v14', a: '#8A4A45', b: '#AD6E5E' }),
    mark: (g, s) => add(g, line('M438 700Q480 708 522 700', s.shade, 7)),
    hair: (svg, g) => {
      const L = 'M480 158C360 146 288 220 290 340C290 390 286 420 284 462L318 452C330 380 390 300 480 222Z';
      const R = 'M480 158C600 146 672 220 670 340C670 390 674 420 676 462L642 452C630 380 570 300 480 222Z';
      mane(svg, g, H, L, [['M474 196C380 250 318 330 306 456M470 178C370 214 306 300 294 440', 7, 'dark'], ['M474 210C400 270 336 344 318 440M460 172C370 190 318 250 304 340', 8], ['M424 188Q360 212 330 270', 5, 'sheen']]);
      mane(svg, g, H, R, [['M630 180C690 260 690 400 676 470H740V180Z', 0, '!dark'], ['M486 196C580 250 642 330 654 456M490 178C590 214 654 300 666 440', 7, 'dark'], ['M486 210C560 270 624 344 642 440M500 172C590 190 642 250 656 340', 7]]);
      add(g, line('M480 226V156', S.shade, 6), line('M478 224V156', S.light, 2.5));
    },
    wear: (svg, g) => { // Clinic hair net band pushed up and forgotten.
      add(g, line('M300 330C330 210 400 178 480 178C560 178 630 210 660 330', NIGHT, 22, { opacity: 0.22, transform: 'translate(3 9)' }), line('M298 330C328 206 400 172 480 172C560 172 632 206 662 330', '#A9CFC8', 22), line('M300 322C332 202 400 166 480 166C560 166 628 202 660 322', '#DDF0EA', 4), line('M312 288l14 8M334 244l12 12M368 210l8 14M412 188l4 16M548 188l-4 16M592 210l-8 14M626 244l-12 12M648 288l-14 8', '#7DAAA2', 4));
    },
    body: (svg, g, o) => {
      add(g, card(TORSO, K.base, { x: 10, y: 14, o: 0.34, edge: K.light }), inside(svg, TORSO, fill('M680 890C800 940 840 1040 846 1220H716C712 1080 706 970 680 890Z', K.shade), line('M240 990Q258 1090 244 1210M716 990Q700 1090 718 1210', K.deep, 6)));
      add(g, neck(S, o, 68));
      add(g, fill('M396 868L480 990L564 868L544 910L480 960L416 910Z', INNER.base), card('M392 858L352 878L464 1046H498L610 878L568 858L480 1004Z', K.light, { x: 5, y: 9 }), fill('M568 858L610 878L498 1046L480 1034V1004Z', K.shade), stitch('M366 882L472 1036M596 882L490 1036', K.edge));
      add(g, card('M566 1064H690V1210H566Z', K.light, { x: 4, y: 7 }), fill('M566 1064H690V1082H566Z', K.shade), stitch('M574 1094V1204M682 1094V1204', K.deep));
      // Thermometer and the only three things she says, as three ticks.
      add(g, card('M596 1020H612V1080H596Z', '#F7F3E8', { x: 3, y: 5 }), fill('M596 1020H612V1034H596Z', '#C8463C'), card('M634 1030H650V1080H634Z', '#5F8F8B', { x: 3, y: 5 }));
      const b = at('translate(360 1090) rotate(3)');
      add(b, card('M-62 -34H62V46H-62Z', '#F7F3E8', { x: 5, y: 8, edge: '#C9BD9E' }), fill('M-62 -34H62V-14H-62Z', '#5F8F8B'), line('M-44 8H-20M-6 8H18M32 8H46', '#7C8078', 8), line('M-10 -40h20', '#AEB7BF', 9));
      add(g, b, line('M250 880Q262 960 256 1004M710 880Q700 960 706 1004', H.base, 24), line('M244 880Q254 950 250 990M716 880Q708 950 712 990', H.light, 6));
    },
    left: (svg, o) => {
      const g = at('translate(178 1016)');
      const shoe = (t, c, d, l) => at(t, card('M-64 -14C-70 -56 -52 -96 -38 -100C-20 -104 -8 -84 6 -70C36 -56 82 -50 90 -20L88 6H-62Z', c, { x: 6, y: 10, edge: l }), fill('M-38 -100C-20 -104 -8 -84 6 -70L-6 -52C-26 -58 -40 -76 -38 -100Z', d), fill('M-66 -8H92V14Q92 20 84 20H-58Q-66 20 -66 12Z', '#F4ECD8'), line('M-60 8H86', '#C9BD9E', 4), line('M8 -62l-14 22M26 -54l-12 22M44 -48l-10 20', '#FFF6E0', 6), stitch('M-52 -22Q-20 -14 -6 -40', l));
      // Her shoes are already off. Yours next.
      add(g, line('M-40 20Q-70 -80 -58 -150M-20 20Q20 -80 48 -132', '#F4ECD8', 6), shoe('translate(-54 -120) rotate(-74)', '#5F8F8B', '#335652', '#8FBAB4'), shoe('translate(46 -106) rotate(-108) scale(1 -1)', '#5F8F8B', '#335652', '#8FBAB4'));
      const s = at('translate(-6 -262) rotate(-6)');
      add(s, card('M-84 -58H84V46H-84Z', '#FFF9EA', { x: 6, y: 9, edge: '#CDBF9F' }), fill('M-30 -70H30V-48H-30Z', '#D9C48C', { opacity: 0.9 }), fill('M-46 18C-50 -6 -40 -26 -32 -28C-22 -28 -16 -16 -6 -10C12 -4 32 -4 38 8V20H-46Z', '#4A5160'), line('M-56 30L52 -36', '#C8463C', 9));
      return add(g, s, leftHand(mokC, o, 4, 14, 2));
    },
    zoomEye: [488, 0.76],
    zTeeth: { kind: 'stiff', lip: '#8A4A45', lip2: '#AD6E5E', up: [[22, 34], [24, 38], [27, 42], [35, 44], [35, 44], [27, 42], [24, 38], [22, 34]], tone: ['#F6EED9', '#EADFC2', '#C4B48F'], nose: 1.1 },
    zHand: { wide: 1.08, len: [68, 76, 71, 56], fan: 0.4, cuff: 'none' },
    zEar: { ...sideHair('long'), jaw: 'square', collar: COLLAR.vee, over: (g) => add(g, line('M128 -6Q150 6 190 -4', '#A9CFC8', 14)) },
  };
};

/* ================= 104 Bua: fosters plants named after exes ================= */
let buaC;
const bua = () => {
  const S = TONES[1]; const H = hairTone('#35405a'); const K = cloth('#7d6aa0');
  const LEAF = ['#5E8B57', '#7FAE6B', '#3F6844']; const POT = cloth('#C97B52'); const APR = { ...cloth('#E4D3AC'), light: '#F2E6C8' };
  const leaf = (x, y, r, k = 1, c = 0) => at(`translate(${x} ${y}) rotate(${r}) scale(${k})`, card('M0 0C-34 -22 -36 -70 0 -104C36 -70 34 -22 0 0Z', LEAF[c], { x: 4, y: 7 }), fill('M0 0C36 -22 36 -70 0 -104Z', LEAF[c ? 0 : 2], { opacity: 0.55 }), line('M0 -6V-90M0 -34l-15 -13M0 -34l15 -13M0 -58l-13 -12M0 -58l13 -12', c === 1 ? '#DCEBC4' : '#A9CB93', 3));
  const TORSO = 'M124 1210C126 1050 160 956 286 912L410 864H550L674 912C800 956 834 1050 836 1210Z';
  return {
    S, H, K, torso: TORSO, neckW: 50, sleeve: { sleeve: 'rib' },
    pose: 'translate(478 736) rotate(-8) translate(-478 -702)',
    lean: 'translate(480 740) rotate(3) scale(1.04) translate(-480 -702)',
    face: 'M320 350C326 246 392 200 480 200C568 200 634 246 640 350C652 430 648 520 622 596C594 668 536 740 480 742C424 740 366 668 338 596C312 520 308 430 320 350Z',
    back: 'M300 440C270 300 330 172 480 168C630 172 690 300 660 440L600 560H360Z',
    backHair: (svg, g) => {
      add(g, leaf(396, 128, -58, 1.1), leaf(566, 124, 54, 1.15, 1), leaf(430, 80, -22, 0.95, 1));
      const B = 'M480 34C560 30 604 76 596 126C590 176 540 196 480 196C420 196 368 176 364 126C358 76 402 38 480 34Z';
      mane(svg, g, H, B, [['M600 60C610 150 560 190 480 200H620V60Z', 0, '!dark'], ['M380 120C400 70 520 50 560 100C586 140 520 176 460 160C420 146 440 108 490 112', 9, 'deep'], ['M390 96C420 56 500 46 548 66M400 160C440 184 520 182 560 156', 7], ['M420 66Q460 48 506 52', 4.5, 'sheen']]);
      locks(g, H, [[380, 150, 308, 168, 20, -8]]);
      add(g, card('M392 176Q480 210 568 176L574 200Q480 232 386 200Z', POT.base, { x: 2, y: 6 }));
    },
    ear: [6, 8, 0.92],
    eye: { w: 54, h: 36, b: 28, r: 27, dx: 86, y: 500, gx: -9, gy: 7, lid: 0.3, slope: 9, oy: 12, iy: 4, low: 0.25, bag: 0.6, c: ['#4C5A3C', '#7A8A52', '#A9B874'], angry: { lid: 0.22, slope: -4, gx: 0, gy: 0, low: 0 } },
    brow: { L: [388, 430, -14], R: [572, 430, 14], La: [394, 430, 8], Ra: [566, 430, -8], d: 'M-44 4C-26 -10 10 -14 42 -6L42 4C12 -2 -22 0 -44 4Z', hi: 'M-24 -3Q0 -8 28 -3' },
    nose: (g, s, x, y = 574, k = 1) => NOSE.snub(g, s, x, y, k * 0.95),
    grin: { y: 640, w: 56, h: 40, sag: 16, lip: '#A65055', lip2: '#CB8277' },
    mouth: (m, s, mood) => lips(m, s, mood === 'annoyed' ? { up: 'M446 652Q466 640 482 646Q498 640 516 652Z', low: 'M452 654Q482 672 510 654Z', cut: 'M440 656Q480 646 522 658' } : { up: 'M430 636Q462 640 480 644Q500 640 532 634Q506 658 480 658Q454 658 430 636Z', low: 'M446 652Q480 668 518 650Q502 684 480 684Q458 684 446 652Z', cut: mood === 'drop' ? 'M432 648H532' : 'M424 632Q480 676 540 628', marks: 'M416 624q-6 8 0 18M548 620q8 8 2 18', a: '#A65055', b: '#CB8277' }),
    mark: (g, s) => { for (const [x, y] of [[388, 580], [406, 592], [424, 578], [540, 578], [556, 592], [574, 580]]) add(g, oval(x, y, 4, 3.4, s.deep, { opacity: 0.5 })); },
    hair: (svg, g) => {
      mane(svg, g, H, 'M302 452C284 300 340 182 480 178C620 182 676 300 658 452L640 440C642 390 622 330 560 270Q480 250 400 270C338 330 318 390 320 440Z', [['M610 220C680 300 680 400 654 470H720V220Z', 0, '!dark'], ['M470 184C390 210 330 300 312 440M440 182C366 210 316 290 300 400M490 184C570 210 630 300 648 440M520 182C594 210 644 290 660 400', 6, 'deep'], ['M456 190C390 220 336 300 320 400M504 190C570 220 624 300 640 400M480 184V256', 7], ['M404 220Q360 260 340 316', 5, 'sheen']]);
      locks(g, H, [[404, 262, 336, 420, 26, -18], [552, 262, 618, 400, 24, 18, 'dark'], [430, 256, 446, 344, 18, -10]]);
      // A leaf that chose to live here.
      add(g, leaf(600, 304, 38, 0.72, 1), line('M600 304q-20 6 -34 -4', LEAF[2], 5));
    },
    body: (svg, g, o) => {
      add(g, card(TORSO, K.base, { x: 10, y: 14, o: 0.34, edge: K.light }));
      const knit = []; for (let y = 930; y < 1210; y += 34) knit.push(`M120 ${y}Q480 ${y + 40} 840 ${y}`);
      add(g, inside(svg, TORSO, line(knit.join(''), K.shade, 5), fill('M668 900C790 960 836 1060 840 1220H712C706 1080 700 980 668 900Z', K.deep, { opacity: 0.5 }), line('M222 1010Q240 1100 224 1210M734 1010Q718 1100 736 1210', K.deep, 6)));
      add(g, neck(S, o, 50), line('M416 878Q480 946 546 874', K.deep, 22, { transform: 'translate(0 5)' }), line('M414 874Q480 940 548 870', K.light, 20), line('M424 886l8 10M446 904l6 12M474 914v14M502 906l-4 12M526 892l-8 10', K.shade, 4));
      add(g, line('M372 890L352 1010M590 890L612 1010', APR.shade, 26), line('M368 890L348 1010M586 890L608 1010', APR.base, 20));
      const A = 'M334 1000H628L650 1210H312Z';
      add(g, card(A, APR.base, { x: 6, y: 10, edge: '#FFF8E4' }), inside(svg, A, fill('M560 1000H650V1210H580Z', APR.shade)), stitch('M346 1014H616', '#A8946A'), oval(350, 1012, 9, 9, POT.base), oval(612, 1012, 9, 9, POT.base));
      add(g, card('M386 1070H572L564 1190Q480 1212 394 1190Z', APR.light, { x: 3, y: 7 }), stitch('M394 1084H564', '#A8946A'));
      // Pocket: trowel, seed packets.
      add(g, card('M420 1010L468 1004L474 1078H426Z', '#A9CFC8', { x: 3, y: 5 }), fill('M446 1022c-12 12 -10 24 0 32c10 -8 12 -20 0 -32Z', LEAF[0]), card('M500 1000L540 1006L534 1078H496Z', '#E9B7A2', { x: 3, y: 5 }), oval(518, 1038, 11, 11, '#C8463C'), card('M386 1072H572L570 1092H388Z', APR.light, { x: 0, y: 0, o: 0 }), stitch('M394 1084H564', '#A8946A'));
    },
    left: (svg, o) => {
      const g = at('translate(182 1010)');
      add(g, line('M0 -120Q-10 -200 -30 -250M4 -120Q30 -190 66 -226M-4 -120Q-50 -160 -88 -170', LEAF[2], 9));
      add(g, leaf(-30, -214, -14, 1.15), leaf(-34, -190, -70, 0.9, 1), leaf(66, -210, 34, 1), leaf(34, -170, 82, 0.76, 1), leaf(-80, -164, -62, 0.86), leaf(6, -130, 8, 0.9, 2));
      // Every pot has a heart, a face-up scar and a plaster where someone dropped it.
      const P = 'M-92 -118H92L74 72Q0 92 -74 72Z';
      add(g, card(P, POT.base, { x: 8, y: 12, edge: POT.light }), inside(svg, P, fill('M40 -120H100V90H30Z', POT.shade), line('M-60 -40Q-10 -20 50 -44', POT.deep, 4)), card('M-104 -140H104V-100H-104Z', POT.light, { x: 5, y: 8 }), fill('M52 -140H104V-100H46Z', POT.base), line('M-22 -100l14 26l-12 18l16 26', POT.deep, 5));
      const t = at('translate(-34 -30) rotate(-8)');
      add(t, card('M-44 -34H44V40H-44Z', '#FFF6E0', { x: 4, y: 6 }), fill('M0 26C-34 4 -28 -22 -12 -22C-4 -22 0 -14 0 -10C0 -14 4 -22 12 -22C28 -22 34 4 0 26Z', '#C8463C'), line('M2 -14l-8 14l10 6l-6 16', '#FFF6E0', 4.5));
      return add(g, t, leftHand(buaC, o, 46, 42, 10));
    },
    zoomEye: [500, 0.78],
    zTeeth: { kind: 'smile', lip: '#A65055', lip2: '#CB8277', up: [[21, 34], [23, 38], [25, 42, 3], [31, 48], [30, 47], [25, 42, -4], [23, 37], [21, 34]], over: (c) => add(c, fill('M156 90h5l-1 40h-3Z', '#35171F')) },
    zHand: { wide: 0.92, len: [72, 82, 77, 58], fan: 1.2, cuff: 'rib' },
    zEar: { ...sideHair('up', (g, H) => locks(g, H, [[214, 0, 236, 84, 14, 8]])), thin: 8, collar: (g, K2) => add(g, card('M0 216Q56 196 78 200Q152 240 234 200Q264 196 320 216V260H0Z', K2.light, { x: 0, y: -4 }), line('M92 212l-6 20M114 222l-4 20M138 228l-2 20M162 230v20M188 226l3 20M212 216l5 20M230 208l7 18', K2.shade, 4)) },
    hand: (g, flip) => { if (!flip) add(g, line('M30 -8Q40 -11 50 -5', '#7FAE6B', 9)); }, // a grass ring
  };
};

toeyC = once(toey); mookC = once(mook); mokC = once(mok); buaC = once(bua);
export const TOEY = person(toeyC); export const MOOK = person(mookC); export const MOK = person(mokC); export const BUA = person(buaC);
