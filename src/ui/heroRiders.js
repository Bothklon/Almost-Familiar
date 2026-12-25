/** Delivery riders, hand drawn: 01 Kong, 02 Dech, 03 Earn. */
import { add, fill, line, oval, card, at, inside, stitch, TONES, cloth, hairTone, NOSE, person, once, neck, locks, tufts, mane, lips, sideHair, COLLAR, leftHand, CREAM, NIGHT, INKY } from './heroKit.js';

const plaster = (t, k = 1) => at(`${t} scale(${k})`, card('M-40 -15Q-46 -15 -46 0Q-46 15 -40 15H40Q46 15 46 0Q46 -15 40 -15Z', '#E9C79C', { x: 2, y: 5, edge: '#B98F63' }), fill('M-14 -14H14V14H-14Z', '#F8E6C8'), oval(-30, -5, 2, 2, '#A87C50'), oval(-30, 5, 2, 2, '#A87C50'), oval(30, -5, 2, 2, '#A87C50'), oval(30, 5, 2, 2, '#A87C50'));

/* ================= 01 Kong: live from the bag, traffic is flowing ================= */
let kongC;
const kong = () => {
  const S = TONES[3]; const H = hairTone('#4a3328'); const K = cloth('#5f8f8b'); const V = cloth('#E0793F'); const G = '#E9E4B4';
  const TORSO = 'M86 1210C90 1030 120 936 246 896L390 858H570L714 896C840 936 870 1030 874 1210Z';
  return {
    S, H, K, torso: TORSO, neckW: 68,
    pose: 'translate(480 740) rotate(-4) translate(-480 -700)',
    lean: 'translate(484 748) rotate(5) scale(1.09) translate(-480 -700)',
    face: 'M298 360C300 250 384 206 480 206C576 206 660 250 662 360L668 520C672 640 600 738 480 738C360 738 288 640 292 520Z',
    back: 'M480 170C330 170 258 260 266 400L250 600Q262 640 300 636L400 660H560L660 636Q698 640 710 600L694 400C702 260 630 170 480 170Z',
    backHair: (svg, g) => { add(g, line('M284 470L272 600M676 470L688 600', H.base, 16)); tufts(g, H, [[290, 590, 222, 622, 24, 10], [670, 590, 740, 620, 24, -10]]); },
    ear: [-24, 14, 0.98],
    eye: { w: 52, h: 46, b: 32, r: 26, dx: 88, y: 500, lid: 0.02, low: 0.25, oy: 6, iy: 8, bag: 0.3, c: ['#3F4E6B', '#6D86AE', '#A9BEDB'], L: { gx: 9 }, R: { gx: 9 }, angry: { lid: 0.16, slope: -8, L: { gx: -4 }, R: { gx: -4 } } },
    brow: { L: [386, 424, -12], R: [576, 416, 14], La: [394, 432, 12], Ra: [568, 432, -12], d: 'M-58 6C-46 -22 8 -28 56 -8L56 10C12 -6 -26 -2 -58 6Z', hi: 'M-36 -8Q-4 -18 38 -8' },
    nose: (g, s, x, y = 584, k = 1) => NOSE.button(g, s, x, y, k * 1.3),
    grin: { y: 650, w: 94, h: 60, sag: 20, lip: '#A34F50', lip2: '#CF857B' },
    mouth: (m, s, mood, svg) => {
      if (mood === 'annoyed') return lips(m, s, { up: 'M430 654Q460 632 480 642Q500 632 530 654Q480 648 430 654Z', low: 'M442 658Q480 680 518 658Z', cut: 'M424 660Q480 640 536 660', marks: 'M410 654v18M550 654v18' });
      if (mood === 'drop') return lips(m, s, { up: 'M436 650Q480 636 524 650Z', low: 'M446 652Q480 670 514 652Z', cut: 'M428 652H532' });
      // The anchor voice: one corner always on air.
      const d = 'M398 634Q486 652 576 612C578 668 540 704 482 702C434 700 402 676 398 634Z';
      add(m, fill(d, '#35171F', { stroke: '#A34F50', 'stroke-width': 13, 'stroke-linejoin': 'round' }));
      return add(m, inside(svg, d, fill('M380 610H596V640Q486 680 380 658Z', '#F1E6CB'), line('M428 634V664M456 636V667M484 636V667M512 630V662M540 622V654', '#B3A17F', 2.6), fill('M430 712Q490 664 552 706Z', '#C76D66')), line('M380 622q-10 12 -2 28M594 598q10 10 6 28', s.deep, 5));
    },
    mark: (g, s) => add(g, oval(350, 596, 34, 20, '#E39A8C', { opacity: 0.6 }), oval(612, 592, 34, 20, '#D08778', { opacity: 0.55 }), line('M336 590l8 10M350 588l8 10M364 588l8 10M598 584l8 10M612 582l8 10M626 582l8 10', s.deep, 3, { opacity: 0.45 })),
    hair: (svg, g) => {
      mane(svg, g, H, 'M288 470C268 330 330 210 480 206C630 210 692 330 672 470L646 446C650 410 642 384 624 366C560 392 520 384 488 356C450 392 390 396 338 368C320 386 312 410 314 446Z', [['M480 300C440 350 390 370 330 372M494 300C530 350 580 366 636 366M330 330C310 370 304 410 304 460M632 330C652 370 656 410 656 460', 7, 'deep'], ['M462 310C430 346 384 356 340 356M514 310C540 344 590 354 626 350', 8]]);
    },
    wear: (svg, g) => {
      // Helmet with its own junction. It obeys nobody.
      const j = at('translate(480 120) scale(0.7) translate(-480 -112)'); g.append(j);
      add(j, card('M462 58H498V130H462Z', '#4A5160', { x: 3, y: 5 }), card('M434 -56Q434 -70 448 -70H512Q526 -70 526 -56V82Q526 96 512 96H448Q434 96 434 82Z', '#2F3542', { x: 6, y: 9, edge: '#6E7686' }));
      for (const [y, c, l] of [[-36, '#C8463C', '#EE8F7C'], [13, '#E8BC4B', '#FCE7A3'], [62, '#5E9B6B', '#A9D3A5']]) add(j, oval(480, y, 19, 19, c), line(`M468 ${y - 6}q4 -8 12 -8`, l, 5), line(`M458 ${y - 14}Q480 ${y - 32} 502 ${y - 14}`, '#171B24', 6));
      const D = 'M272 352C262 206 344 112 480 112C616 112 698 206 688 352L684 372Q480 318 276 372Z';
      add(g, card(D, V.base, { x: 5, y: 13, edge: V.light }), inside(svg, D, fill('M610 100C690 180 690 300 662 400H740V100Z', V.shade), fill('M440 100H520V360H440Z', G), fill('M500 100H520V360H500Z', '#C9C290'), line('M440 112V350M520 112V350', V.deep, 3), line('M308 262Q328 180 392 146', '#F6B58C', 9), line('M270 330Q480 280 690 330', V.deep, 5)));
      add(g, card('M268 356Q480 300 692 356Q700 380 688 392Q480 338 272 392Q260 380 268 356Z', '#2F3542', { x: 3, y: 9, edge: '#6E7686' }), oval(306, 364, 8, 8, '#AEB7BF'), oval(654, 364, 8, 8, '#AEB7BF'));
    },
    body: (svg, g, o) => {
      add(g, card(TORSO, K.base, { x: 10, y: 14, o: 0.34, edge: K.light }), inside(svg, TORSO, fill('M710 890C830 940 862 1040 876 1220H738C734 1090 728 980 710 890Z', K.shade), line('M184 1000Q204 1100 186 1210M776 1000Q758 1100 774 1210', K.deep, 6)));
      add(g, neck(S, o, 68), line('M406 872Q480 944 558 866', K.deep, 16), line('M404 868Q480 936 560 862', K.light, 11));
      const L = 'M390 856L290 884C270 980 262 1090 262 1210H472V960C440 940 408 900 390 856Z'; const R = 'M570 856L670 884C690 980 698 1090 698 1210H488V960C520 940 552 900 570 856Z';
      add(g, card(L, V.base, { x: 5, y: 8, edge: V.light }), card(R, V.shade, { x: 5, y: 8, edge: V.base }));
      add(g, inside(svg, L, fill('M320 860H368V1220H320Z', G), fill('M240 1080H480V1130H240Z', G), line('M326 860V1080M362 860V1080M250 1086H480M250 1124H480', '#C4BD8A', 3)), inside(svg, R, fill('M592 860H640V1220H592Z', '#D6D09E'), fill('M480 1080H720V1130H480Z', '#D6D09E'), line('M598 860V1080M634 860V1080M480 1086H710M480 1124H710', '#AEA877', 3)));
      add(g, line('M480 960V1210', V.deep, 7), line('M480 966V1210', '#F1D6AE', 3, { 'stroke-dasharray': '6 5' }));
      // Two-way radio. The other end is a noodle shop.
      const w = at('translate(616 1010) rotate(4)');
      add(w, line('M-18 -60V-116', '#2F3542', 12), oval(-18, -118, 8, 8, '#4A5160'), card('M-34 -62H34V74H-34Z', '#2F3542', { x: 5, y: 8, edge: '#6E7686' }), fill('M-22 -48H22V-22H-22Z', '#A9C49B'), line('M-14 -35l8 -6l8 8l12 -8', '#3F5B45', 3.5), line('M-20 0H20M-20 14H20M-20 28H20M-20 42H20', '#6E7686', 5), oval(24, 60, 4, 4, '#C8463C'));
      add(g, w);
    },
    left: (svg, o) => {
      const g = at('translate(180 1016)');
      // Lunch bag with a dual carriageway.
      add(g, line('M-44 -230C-44 -292 24 -292 24 -230', '#8C6440', 10));
      const b = at('translate(-10 -110) rotate(-5)');
      const B = 'M-112 -128L-90 -114L-68 -128L-46 -114L-24 -128L-2 -114L20 -128L42 -114L64 -128L86 -114L106 -128L112 128H-112Z';
      add(b, card(B, '#D3AE7B', { x: 9, y: 13, edge: '#F0D3A4' }), inside(svg, B, fill('M66 -140H130V140H56Z', '#B08B5A'), fill('M-130 100C-40 90 -84 14 -10 0C64 -14 6 -80 120 -92V-26C70 -20 100 50 26 66C-30 78 20 130 -20 140H-130Z', '#4A5160'), line('M-122 122C-20 106 -58 44 8 32C76 20 40 -50 122 -58', '#F4ECD8', 6, { 'stroke-dasharray': '16 12' })));
      const car = (t, c) => at(t, card('M-24 6V-6Q-24 -10 -16 -11L-9 -23H10L18 -11Q26 -10 26 -4V6Z', c, { x: 2, y: 4 }), fill('M-10 -12L-5 -19H1V-12ZM5 -12V-19H8L13 -12Z', '#DCE9E4'), oval(-12, 7, 6, 6, INKY), oval(14, 7, 6, 6, INKY));
      add(b, car('translate(-64 88) rotate(-12)', '#C8463C'), car('translate(-24 24) rotate(-40)', '#E8BC4B'), car('translate(68 -58) rotate(-10)', '#5C9BA0'));
      add(b, at('translate(-58 -62)', card('M-32 -32H32V32H-32Z', '#3F7F6B', { x: 3, y: 5, edge: '#A9D3A5' }), line('M-12 20V-2Q-12 -12 0 -12H14M4 -22L15 -12L4 -2', '#FFF9EA', 6)));
      add(g, b, line('M-66 -262q-14 -18 0 -34t0 -34M96 -260q-14 -18 0 -34t0 -30', '#DCE4E2', 6, { opacity: 0.8 }));
      return add(g, leftHand(kongC, o, 40, 30, 6));
    },
    zoomEye: [498, 0.76],
    zTeeth: { kind: 'smile', lip: '#A34F50', lip2: '#CF857B', up: [[24, 40], [26, 44], [28, 48], [34, 52], [34, 52], [28, 48], [26, 44], [24, 40]], nose: 1.2, skin: (g) => add(g, oval(18, 60, 26, 18, '#E39A8C', { opacity: 0.5 })) },
    zHand: { wide: 1.14, len: [64, 74, 69, 52], fan: 1.1, palm: (g) => add(g, line('M128 140q8 6 16 0M156 138q8 6 16 0M184 140q8 6 16 0', '#C98F72', 4)) }, // throttle calluses
    zEar: { ...sideHair('bob'), over: (g) => add(g, fill('M84 0H262V6Q176 -4 90 14Z', '#2F3542')) },
  };
};

/* ================= 02 Dech: four jobs left ================= */
let dechC;
const dech = () => {
  const S = TONES[2]; const H = hairTone('#6b4a34'); const K = cloth('#d3a24c'); const STR = cloth('#4A5160');
  const TORSO = 'M78 1210C80 1010 108 922 240 888L384 850H576L720 888C852 922 880 1010 882 1210Z';
  return {
    S, H, K, torso: TORSO, neckW: 78,
    pose: 'translate(480 746) rotate(2) translate(-480 -696)',
    lean: 'translate(480 752) rotate(-3) scale(1.1) translate(-480 -696)',
    face: 'M306 310C312 228 390 196 480 196C570 196 648 228 654 310L664 560C666 610 660 650 636 678L590 726Q480 752 370 726L324 678C300 650 294 610 296 560Z',
    back: 'M480 158C330 154 252 250 262 400C264 540 244 620 212 700Q216 742 262 740L400 760H560L698 740Q744 742 748 700C716 620 696 540 698 400C708 250 630 154 480 158Z',
    backHair: (svg, g) => { add(g, line('M276 480Q276 620 242 716M684 480Q684 620 718 716M306 600Q306 680 290 730M654 600Q654 680 670 730', H.base, 15)); tufts(g, H, [[236, 690, 190, 752, 24, 12], [724, 690, 772, 750, 24, -12]]); },
    ear: [-20, 0, 1.04],
    eye: { w: 56, h: 36, b: 30, r: 25, dx: 86, y: 496, gy: 1, lid: 0.42, slope: 5, low: 0.5, oy: 6, iy: 6, hy: 12, bag: 1, c: ['#4A3426', '#7A5638', '#A97C4C'], angry: { lid: 0.32, slope: -8, hy: 9 }, over: (e, s, X) => add(e, line(`M${X(-40)} 60Q0 74 ${X(38)} 58`, S.deep, 3.5, { opacity: 0.55 })) },
    brow: { L: [386, 432, 2], R: [574, 432, -2], La: [394, 446, 14], Ra: [566, 446, -14], d: 'M-64 2L-54 -18L-10 -20L48 -16L62 -2L56 14L10 8L-40 12Z', hi: 'M-46 -7L44 -5' },
    nose: (g, s, x, y = 580, k = 1) => NOSE.broad(g, s, x, y, k * 1.14),
    grin: { y: 656, w: 74, h: 42, sag: 2, lip: '#884640', lip2: '#AE6A58' },
    mouth: (m, s, mood) => {
      const a = '#884640'; const b = '#AE6A58';
      lips(m, s, mood === 'annoyed' ? { up: 'M424 664Q458 642 480 652Q502 642 536 664Q480 658 424 664Z', low: 'M440 670Q480 690 520 670Z', cut: 'M418 672Q480 648 542 672', marks: 'M404 668q-6 8 -4 18M556 668q6 8 4 18', a, b, w: 7 }
        : { up: 'M426 656Q456 644 480 650Q504 644 534 656Z', low: 'M438 660Q480 678 522 660Z', cut: 'M418 658Q480 654 542 660', marks: 'M446 692Q480 686 514 692', a, b, w: 7 });
      if (mood !== 'drop') add(m, line('M520 662L596 684', '#0B1222', 7, { opacity: 0.25, transform: 'translate(2 6)' }), line('M520 660L598 682', '#E7CF9A', 7)); // toothpick. It has been there since job nine
    },
    mark: (g, s) => add(g, line('M420 372Q480 360 540 372M410 394Q480 380 550 394', s.deep, 4.5, { opacity: 0.55 }), line('M404 590Q372 624 382 676M556 590Q588 624 578 676', s.deep, 5, { opacity: 0.6 }), line('M326 500l-12 -8M324 514l-14 2M634 500l12 -8M636 514l14 2', s.deep, 3.5, { opacity: 0.6 }), line('M480 712V726', s.deep, 5, { opacity: 0.6 })),
    hair: (svg, g) => {
      const L = 'M500 176C360 160 268 236 280 380L282 466L312 448C318 390 322 346 350 316C380 280 430 256 494 232Z';
      const R = 'M480 178C600 150 690 236 680 380L678 466L648 448C644 390 638 346 612 316C580 284 530 260 474 234Z';
      mane(svg, g, H, L, [['M486 196C400 214 330 270 300 440M470 214C390 240 336 290 318 380', 7, 'deep'], ['M470 186C370 200 310 270 292 400M480 216C400 236 344 282 326 340', 8], ['M400 196Q340 222 316 276', 5, 'sheen']]);
      mane(svg, g, H, R, [['M640 190C700 290 696 390 666 480H740V200Z', 0, '!dark'], ['M494 196C570 214 640 280 658 440', 7, 'deep'], ['M500 190C590 204 650 270 668 400M496 216C560 236 612 280 634 340', 8]]);
      locks(g, H, [[500, 206, 454, 330, 18, -12]]);
      // Grey at the temples: one line per year of parking.
      add(g, line('M292 372Q288 410 290 446M302 356Q298 400 300 440M668 372Q672 410 670 446', '#B9AFA2', 4));
    },
    wear: (svg, g) => {
      // Sunglasses parked on top. The sun left hours ago.
      for (const s of [-1, 1]) { const d = `M${480 + s * 14} 226Q${480 + s * 70} 200 ${480 + s * 130} 232L${480 + s * 120} 276Q${480 + s * 70} 302 ${480 + s * 28} 272Z`; add(g, card(d, '#22252F', { x: 4, y: 9, edge: '#6E7686' }), inside(svg, d, fill(`M${480 + s * 70 - 34} 200h22l-30 110h-22Z`, '#4A5568'))); }
      add(g, line('M464 232Q480 220 496 232', '#22252F', 10), line('M352 236Q312 250 296 290M608 236Q648 250 664 290', '#22252F', 9));
    },
    body: (svg, g, o) => {
      add(g, card(TORSO, K.base, { x: 10, y: 14, o: 0.34, edge: K.light }), inside(svg, TORSO, fill('M706 880C846 920 868 1020 884 1220H744C740 1090 730 970 706 880Z', K.shade), line('M184 1000Q204 1100 186 1210M776 1000Q758 1100 774 1210', K.deep, 6)));
      add(g, neck(S, o, 78), line('M480 940V1210', K.deep, 8), line('M480 946V1210', '#DDE4E6', 4, { 'stroke-dasharray': '7 5' }));
      add(g, card('M390 842L336 872L358 962L478 946Z', K.light, { x: 5, y: 9, edge: '#F6D592' }), card('M570 842L624 872L602 962L482 946Z', K.base, { x: 5, y: 9, edge: K.light }), stitch('M352 882L370 948L466 936M608 882L590 948L494 936', K.deep));
      // Bag strap, then the ledger: four slips. It is always four.
      add(g, card('M300 868L346 856L700 1180V1210H650Z', STR.base, { x: 5, y: 9, edge: '#7F8898' }), stitch('M314 874L672 1206M338 866L696 1190', '#A5AEBC', 2.6));
      [[330, 1080, -7], [404, 1124, 4], [566, 980, -4], [640, 1022, 7]].forEach(([x, y, t], i) => {
        const n = at(`translate(${x} ${y}) rotate(${t})`);
        add(n, card('M-32 -52H32V46L22 38L11 46L0 38L-11 46L-22 38L-32 46Z', '#FFF9EA', { x: 4, y: 7, edge: '#CDBF9F' }), line('M-20 -22H20M-20 -8H12M-20 6H16', '#7C8078', 4), line(Array.from({ length: i + 1 }, (_, k) => `M${-14 + k * 9} 18v14`).join(''), '#C8463C', 4), fill('M-14 -62H14V-44H-14Z', '#9FB8B4', { opacity: 0.95 }));
        add(g, n);
      });
    },
    left: (svg, o) => {
      const g = at('translate(180 1016)');
      // Four boxes, one string, no comment.
      const b = at('translate(-8 -4) rotate(-3)');
      [['#C39A68', 0, 0], ['#B8574A', 8, -1], ['#6E9A92', -6, 1], ['#D9B878', 4, -3]].forEach(([c, x, t], i) => {
        const q = cloth(c); const y = -40 - i * 74;
        const w = 112 - i * 9;
        add(b, at(`translate(${x} ${y}) rotate(${t})`, card(`M${-w} -36H${w}V34H${-w}Z`, q.base, { x: 9, y: 11, edge: q.light }), fill(`M${w * 0.55} -36H${w}V34H${w * 0.5}Z`, q.shade), line(`M${-w} -16H${w}`, q.deep, 3), oval(-w * 0.5, 9, 13, 13, '#FFF9EA'), line(`M${-w * 0.5 - 5} 9q5 6 10 0`, q.deep, 3)));
      });
      add(b, line('M-4 -302V0M-10 -304L10 -302', '#F4ECD8', 7), line('M0 -300C-30 -340 -58 -318 -4 -300C44 -334 60 -304 0 -300M-2 -300L-24 -272M0 -300L24 -276', '#F4ECD8', 6));
      return add(g, b, leftHand(dechC, o, 40, 32, 6));
    },
    zoomEye: [500, 0.76],
    zTeeth: { kind: 'stiff', lip: '#884640', lip2: '#AE6A58', up: [[23, 34], [25, 38], [28, 42], [34, 44], [34, 44], [28, 42], [25, 38], [23, 34]], low: [20, 21, 21, 22, 22, 21, 21, 20], tone: ['#EFE0B8', '#E0CC9A', '#B79D68'], nose: 1.15 },
    zHand: { wide: 1.18, len: [66, 76, 72, 54], fan: 0.8, palm: (g) => add(g, line('M128 141q8 6 16 0M156 139q8 6 16 0M184 141q8 6 16 0', '#8A5A42', 4.5)) },
    zEar: { ...sideHair('long'), jaw: 'square', thin: -6, collar: COLLAR.shirt, cheek: (g, s) => add(g, line('M292 24l16 -8M292 34l18 2', s.deep, 3.5)) },
  };
};

/* ================= 03 Earn: sorry, sorry, sorry to the pothole too ================= */
let earnC;
const earn = () => {
  const S = TONES[1]; const H = hairTone('#35405a'); const K = cloth('#7d6aa0'); const V = cloth('#E9A7A0');
  const TORSO = 'M136 1210C140 1070 172 984 296 940L412 884H548L664 940C788 984 820 1070 824 1210Z';
  return {
    S, H, K, torso: TORSO, neckW: 50, sleeve: { sleeve: 'rib' },
    pose: 'translate(476 752) rotate(-9) translate(-480 -700)',
    lean: 'translate(480 756) rotate(10) scale(1.02) translate(-480 -700)',
    face: 'M318 370C320 266 392 214 480 214C568 214 640 266 642 370L638 520C632 640 570 736 480 736C390 736 328 640 322 520Z',
    back: 'M306 440C290 300 340 200 480 196C620 200 670 300 654 440L610 560H350Z',
    // Bun slid out of the helmet on the way down.
    backHair: (svg, g) => {
      tufts(g, H, [[742, 456, 786, 414, 13, -8], [770, 540, 812, 566, 12, 8, 'dark']]);
      const B = 'M646 500C644 444 686 414 730 422C780 432 804 478 792 526C780 574 730 592 690 576C660 564 648 536 646 500Z';
      add(g, card(B, H.light, { x: 6, y: 10 }), inside(svg, B, fill('M690 590C760 584 790 520 780 440H820V600H690Z', H.base), line('M664 548C700 582 764 556 768 506C770 462 716 442 694 474C678 500 704 530 730 516', H.deep, 6), line('M664 486C676 440 730 428 758 450', H.sheen, 6), line('M690 556C720 566 748 546 754 520', H.sheen, 4)), line('M650 462Q636 510 654 556', '#E9A7A0', 17), line('M648 474Q640 510 652 544', '#F9D3CC', 5));
    },
    ear: [0, 12, 0.92],
    eye: { w: 54, h: 44, b: 36, r: 33, dx: 84, y: 506, gy: -3, lid: 0.16, slope: 14, oy: 14, iy: 0, lash: 2, bag: 0.4, c: ['#4B3658', '#7B5A8E', '#B592C4'], angry: { lid: 0.1, gx: 0, gy: 6 }, over: (e, s, X) => add(e, fill(`M${X(-44)} 36C${X(-50)} 46 ${X(-52)} 56 ${X(-44)} 60C${X(-36)} 60 ${X(-36)} 48 ${X(-44)} 36Z`, '#CFE6EA')) },
    brow: { L: [394, 424, -26], R: [566, 424, 26], La: [396, 412, -34], Ra: [564, 412, 34], d: 'M-46 8C-30 -10 12 -18 46 -6L46 8C12 -2 -20 2 -46 8Z', hi: 'M-26 -2Q2 -11 32 -4' },
    nose: (g, s, x, y = 586, k = 1) => NOSE.button(g, s, x, y, k * 0.9),
    grin: { y: 652, w: 70, h: 44, sag: 6, lip: '#A5525A', lip2: '#CF8880' },
    mouth: (m, s, mood, svg) => {
      if (mood === 'annoyed') { const d = 'M440 664Q450 634 480 634Q510 634 520 664Q500 654 480 654Q460 654 440 664Z'; return add(m, fill(d, '#35171F', { stroke: '#A5525A', 'stroke-width': 11, 'stroke-linejoin': 'round' }), inside(svg, d, fill('M440 630H520V644Q480 650 440 644Z', '#F1E6CB')), line('M428 670q-8 -4 -10 -14M532 670q8 -4 10 -14', s.deep, 4.5)); }
      // A smile that is also an apology.
      return lips(m, s, { up: 'M432 650Q462 638 480 644Q498 638 528 650Q500 660 480 652Q456 662 432 650Z', low: 'M448 660Q480 684 512 660Q494 664 480 658Q464 666 448 660Z', cut: 'M422 640Q438 660 458 654T500 654T538 640', marks: 'M414 630q-8 8 -4 18M546 630q8 8 4 18M462 694Q480 688 498 694', a: '#A5525A', b: '#CF8880' });
    },
    mark: (g, s) => { add(g, oval(368, 600, 30, 17, '#D97F6C', { opacity: 0.55 }), oval(600, 600, 28, 17, '#C56E5C', { opacity: 0.5 }), line('M588 590l18 -6M592 602l20 -7M598 613l14 -5', s.deep, 3.5, { opacity: 0.55 }), plaster('translate(368 612) rotate(-18)', 0.84), plaster('translate(368 612) rotate(68)', 0.84)); },
    hair: (svg, g) => {
      mane(svg, g, H, 'M306 480C290 330 340 214 480 212C620 214 670 330 654 480L632 456C636 400 624 370 604 350C570 392 520 396 484 370C446 398 388 390 352 352C334 376 326 410 328 456Z', [['M470 300C440 370 390 370 352 356M494 300C530 372 570 372 606 354M344 340C322 380 318 420 318 466M620 340C640 380 644 420 642 466', 7, 'deep'], ['M450 310C430 350 392 356 360 344M516 310C540 352 576 356 600 340', 7]]);
      locks(g, H, [[470, 340, 442, 440, 20, -12], [344, 380, 326, 548, 17, 12]]);
    },
    wear: (svg, g) => {
      const T = at('rotate(5 480 300)');
      const D = 'M284 352C270 208 350 118 480 118C610 118 690 208 676 352L668 380Q480 330 292 380Z';
      add(T, card(D, V.base, { x: 5, y: 13, edge: '#F9D3CC' }), inside(svg, D, fill('M602 100C680 180 676 300 652 400H730V100Z', '#C98580'), fill('M268 262Q480 200 692 262V292Q480 230 268 292Z', '#FFF6EA'), fill('M620 244L692 262V292L626 274Z', '#D9CDBB'), line('M314 236Q336 178 394 150', '#FBE3DD', 9)));
      add(T, card('M282 356Q480 302 678 356Q684 380 672 392Q480 340 288 392Q276 380 282 356Z', '#5A4C73', { x: 3, y: 9, edge: '#9B8BB8' }));
      // Vents, in case the head overheats from saying sorry.
      for (const [x, y, t] of [[356, 336, -9], [424, 322, -4], [494, 320, 2], [564, 328, 8]]) add(T, at(`translate(${x} ${y}) rotate(${t})`, fill('M-24 -9Q0 -15 24 -9L20 9Q0 4 -20 9Z', '#7A4A55'), line('M-20 10Q0 5 20 10', '#F9D3CC', 3)));
      add(T, oval(302, 366, 7, 7, '#C9BEDD'), oval(660, 366, 7, 7, '#C9BEDD'));
      // Crack report.
      add(T, line('M520 120L506 160L536 184L516 218L540 244M536 184L566 190M506 160L482 168', '#8A4A48', 6), line('M414 236l34 -10M420 248l38 -12M612 316l26 8M606 328l28 8', '#B8716C', 4));
      add(T, plaster('translate(522 176) rotate(-28)', 0.95), plaster('translate(364 214) rotate(-46)', 0.8), plaster('translate(604 224) rotate(52)', 0.7));
      add(T, line('M470 122C468 90 452 78 446 58', '#6B5236', 7), fill('M448 62C420 60 410 40 414 22C440 24 456 40 448 62Z', '#7FA558'), fill('M458 84C482 78 492 60 488 44C464 50 452 64 458 84Z', '#5F8644')); // a bit of hedge. She apologised to it
      add(g, T);
    },
    body: (svg, g, o) => {
      add(g, card(TORSO, K.base, { x: 10, y: 14, o: 0.34, edge: K.light }), inside(svg, TORSO, fill('M676 930C784 982 812 1070 826 1220H706C702 1100 694 1010 676 930Z', K.shade), fill('M120 1096H840V1132H120Z', '#EFE9D4'), fill('M704 1096H840V1132H706Z', '#C9C2AC'), line('M230 1020Q246 1110 230 1210M730 1020Q714 1110 732 1210', K.deep, 6)));
      add(g, neck(S, o, 50), line('M480 950V1210', K.deep, 8), line('M480 956V1210', '#DDE4E6', 4, { 'stroke-dasharray': '7 5' }), card('M470 1040H490L496 1076H464Z', '#C9D3D6', { x: 2, y: 4 }));
      add(g, line('M422 890Q480 962 540 886', K.deep, 28, { transform: 'translate(0 5)' }), line('M420 886Q480 956 542 882', K.light, 24), line('M430 900l10 12M452 920l6 14M480 928v16M508 920l-6 14M530 900l-10 12', K.shade, 4.5));
      add(g, line('M282 1010l40 -10M288 1024l46 -14M296 1038l34 -10', K.light, 5), plaster('translate(350 1056) rotate(-24)', 1), card('M560 1010L640 996L650 1062L572 1078Z', '#9B8BB8', { x: 4, y: 7 }), stitch('M568 1018L634 1006L642 1056L578 1069Z', CREAM));
    },
    left: (svg, o) => {
      const g = at('translate(182 1016)');
      const b = at('translate(-10 -112) rotate(8)');
      // Straw first. The bag says sorry on her behalf.
      add(b, line('M36 -120L58 -204L104 -190', '#C8463C', 13), line('M40 -124L60 -198', '#F4B0A2', 4), card('M-14 -136H72L62 -84H-6Z', '#DCEBEA', { x: 3, y: 5, edge: '#FFFFFF' }));
      const B = 'M-108 -96Q-60 -108 -10 -94Q50 -110 108 -92L116 108Q0 132 -112 112Z';
      add(b, card(B, '#EFE4CC', { x: 9, y: 13, edge: '#FFF9EA' }), inside(svg, B, fill('M60 -120H140V140H52Z', '#CFC2A3'), fill('M-120 70Q-80 40 -50 78T20 74T80 60T130 90V150H-120Z', '#B98B5A'), fill('M54 72Q80 60 130 90V150H50Z', '#946A40'), line('M-92 -70L-70 -40M90 -68L70 -34M-30 -88L-20 -66', '#B7A987', 5)));
      add(b, line('M-54 -34l24 -12M24 -46l24 12', '#4A5160', 7), oval(-38, -14, 7, 9, '#4A5160'), oval(32, -14, 7, 9, '#4A5160'), line('M-24 24Q-2 6 20 24', '#4A5160', 7), fill('M44 0C38 12 38 22 45 24C54 24 52 10 44 0Z', '#8FBAC6'));
      add(b, plaster('translate(-66 14) rotate(-36)', 1), plaster('translate(72 48) rotate(24)', 0.9));
      add(g, b, fill('M-92 32C-100 48 -102 58 -92 62C-82 62 -82 48 -92 32Z', '#B98B5A'), fill('M-64 60C-70 70 -70 78 -64 80C-57 80 -57 70 -64 60Z', '#B98B5A'));
      return add(g, leftHand(earnC, o, 42, 36, 8));
    },
    zoomEye: [506, 0.78],
    zTeeth: { kind: 'round', lip: '#A5525A', lip2: '#CF8880', up: [[21, 32], [24, 38], [26, 42], [33, 50, 1], [33, 50, -1], [26, 42], [24, 38], [21, 32]] },
    zHand: { wide: 0.92, len: [70, 80, 75, 56], fan: 1.4, cuff: 'rib', finger: (s, i, n, b) => { if (i === 3) add(s, fill(`M${-b - 1} ${-n * 0.6}H${b + 1}V${-n * 0.6 + 16}H${-b - 1}Z`, '#E9C79C'), fill(`M${-b * 0.4} ${-n * 0.6}H${b * 0.4}V${-n * 0.6 + 16}H${-b * 0.4}Z`, '#F8E6C8')); } },
    zEar: { ...sideHair('up'), thin: 8, over: (g) => add(g, fill('M84 0H262V6Q176 -4 90 14Z', '#5A4C73')) },
  };
};

kongC = once(kong); dechC = once(dech); earnC = once(earn);
export const KONG = person(kongC); export const DECH = person(dechC); export const EARN = person(earnC);
