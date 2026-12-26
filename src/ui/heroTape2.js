/**
 * Tape #02 Convenience Store Cast — V2 "3 AM Eccentric / Bold Paper-Cut" Edition.
 * 8 distinct, vivid, weird 3 AM convenience-store regulars (960 x 1240, Namwan-grade).
 * - No held props or ID cards by default (items go on the store counter tray instead).
 * - Full anomalyOverrides, false positives, and 4-zone inspect zoom close-ups supported.
 * - Zero filters, zero blurs, zero gradients — strict opaque layered Paper-Cut craft.
 */
import {
  add, fill, line, oval, card, at, inside, stitch,
  TONES, cloth, hairTone, NOSE, person, once, neck,
  locks, tufts, mane, lips, glasses, sideHair, COLLAR,
  CREAM, NIGHT, INKY, el
} from './heroKit.js';

const BASE_TORSO = 'M104 1210C110 1044 144 950 256 908L402 860H558L704 908C816 950 850 1044 856 1210Z';
const WIDE_TORSO = 'M72 1210C80 1038 120 940 242 898L394 854H566L718 898C840 940 880 1038 888 1210Z';
const SLOUCH_TORSO = 'M116 1210C122 1054 156 968 264 926L406 876H554L696 926C804 968 838 1054 844 1210Z';

/** Wrap heroKit.person so Tape #02 customers never hold props/ID cards unless explicitly forced. */
const t2Person = (make) => once(() => {
  const p = person(make());
  return {
    render: (o, x = {}) => p.render(o, { ...x, hold: x.hold ?? 'none' }),
    zoom: p.zoom
  };
});

const NO_LEFT = () => el('g');

/* ============================================================================
 * 1. PIM (พิมพ์ — พยาบาลเวรดึก 36 ชม. สติหลุดคาเฟอีน)
 *    Crooked nurse cap, pens & bobby pins stabbed into messy bun,
 *    asymmetrical wide caffeinated eyes, band-aid on nose, lopsided scrub coat.
 * ============================================================================ */
const pim = () => {
  const S = TONES[3];
  const H = hairTone('#351e27');
  const K = cloth('#2ea3a1'); // Vivid hospital teal
  const W = cloth('#f7f1e3'); // Lab coat cream-white
  const RED = cloth('#d63e45');
  return {
    S, H, K, torso: BASE_TORSO, neckW: 46,
    pose: 'translate(480 734) rotate(-5) translate(-480 -700)',
    lean: 'translate(480 742) rotate(-10) scale(1.05) translate(-480 -700)',
    // Gaunt, hollowed-cheek oval face
    face: 'M312 384C312 248 378 188 480 188C582 188 648 248 648 384C646 476 632 544 606 606C574 676 522 728 480 730C438 728 386 676 354 606C328 544 314 476 312 384Z',
    back: 'M480 104C344 104 274 202 280 390L316 516H644L680 390C686 202 616 104 480 104Z',
    backHair: (svg, g) => {
      // Messy high nurse bun bursting with loose stray wisps
      add(g, card('M384 96C378 24 576 22 574 96C582 152 540 180 480 180C420 180 378 152 384 96Z', H.dark, { x: 6, y: 9 }));
      add(g, fill('M404 92C412 44 548 44 556 92C540 128 420 128 404 92Z', H.base));
      tufts(g, H, [
        [406, 90, 326, 46, 22, 16, 'dark'],
        [554, 88, 634, 42, 24, -18, 'base'],
        [490, 44, 526, -14, 18, 12, 'dark']
      ]);
      // Two pens + plastic syringe-pen stabbed sideways through the bun
      add(g,
        line('M332 72L626 112', '#d63e45', 14),
        line('M332 72L626 112', '#ff8b8e', 4),
        fill('M618 102L644 114L616 122Z', '#222733'),
        line('M352 126L612 50', '#2b5876', 12),
        fill('M606 42L632 44L614 60Z', CREAM)
      );
      // Crooked vintage white nurse cap with bold red cross, tilted 14 deg
      const cap = at('translate(510 58) rotate(14)');
      add(cap,
        card('M-94 34L-72 -44Q0 -64 72 -44L94 34Q0 16 -94 34Z', W.base, { x: 5, y: 8, edge: W.shade }),
        fill('M-84 18Q0 2 84 18L90 32Q0 16 -90 32Z', RED.base),
        fill('M-10 -34H10V6H-10Z', RED.base),
        fill('M-30 -14H30V-4H-30Z', RED.base)
      );
      add(g, cap);
    },
    ear: [-4, 12, 0.92],
    // Asymmetrical caffeinated wide-eyed stare! Left eye wider than right, tiny pupils!
    eye: {
      w: 58, h: 48, b: 36, r: 28, dx: 88, y: 496, gx: 0, lid: 0.02, lash: 2, oy: 4, iy: 8, bag: 1.0,
      pupil: 8, c: ['#3b1f24', '#7a3d42', '#cc7a72'],
      L: { h: 52, b: 38, lid: 0.01, gy: -3 },
      R: { h: 40, b: 34, lid: 0.14, gy: 2 },
      angry: { lid: 0.24, slope: -8 }
    },
    // Wild uneven stressed brows
    brow: {
      L: [392, 392, -16], R: [568, 412, 8],
      La: [396, 418, 16], Ra: [564, 422, -16],
      d: 'M-52 6C-30 -14 12 -18 50 -6L52 6C14 -2 -22 0 -52 6Z',
      hi: 'M-30 -4Q-2 -11 34 -4'
    },
    nose: (g, s, x, y = 564, k = 1) => NOSE.snub(g, s, x, y, k * 0.88),
    // Tense, strained twitching smile
    mouth: (m, s, mood) => lips(m, s, mood === 'annoyed'
      ? { up: 'M430 650Q480 634 530 650Z', low: 'M444 654Q480 672 516 654Z', cut: 'M422 652Q480 640 538 652', a: '#a84250', b: '#d4747e' }
      : { up: 'M418 640Q460 636 480 642Q504 634 544 636Q480 658 418 640Z', low: 'M436 648Q480 672 526 646Z', cut: 'M410 644Q480 662 552 630', marks: 'M402 636Q396 648 406 658M556 620Q564 632 554 644', a: '#a84250', b: '#d4747e' }),
    grin: { y: 636, w: 78, h: 52, sag: 22, lip: '#a84250', lip2: '#d4747e' },
    mark: (g, s) => add(g,
      // Heavy purple-bruise sleep-deprived eyebags
      fill('M336 534Q392 566 446 538Q392 586 336 534Z', '#6e4766', { opacity: 0.62 }),
      fill('M514 538Q568 566 624 534Q568 586 514 538Z', '#6e4766', { opacity: 0.62 }),
      // Hollow cheek lines + pen ink smudge on temple
      line('M344 596Q358 634 382 656M616 596Q602 634 578 656', s.deep, 3.5, { opacity: 0.45 }),
      oval(596, 424, 14, 7, '#27426b', { opacity: 0.68, transform: 'rotate(-18 596 424)' }),
      // Band-aid across nose bridge
      card('M444 530L516 520L520 544L448 554Z', '#f0cfa0', { x: 2, y: 4, edge: '#c49664' }),
      fill('M468 527L494 523L497 546L471 550Z', '#fae5c3')
    ),
    hair: (svg, g) => {
      mane(svg, g, H, 'M288 462C270 300 316 140 480 136C644 140 690 300 672 462L644 438C642 368 620 322 582 300C526 336 446 350 374 324C338 346 320 386 318 438Z', [
        ['M582 146C668 210 684 342 656 462H712V146Z', 0, '!dark'],
        ['M534 218C478 286 410 316 334 328M508 180C448 228 388 264 326 296', 7, 'deep'],
        ['M522 204C468 264 406 296 346 306M548 214C586 260 620 296 648 336', 8],
        ['M418 184Q466 168 522 182', 5, 'sheen']
      ]);
      // Visible scalp part + messy loose side bangs + 3 bobby pins clipped in
      add(g, line('M536 298Q526 226 544 156', S.shade, 4.5), line('M534 296Q524 226 542 156', S.light, 2));
      locks(g, H, [
        [314, 376, 286, 616, 26, 20, 'dark'],
        [646, 376, 676, 612, 26, -18],
        [446, 290, 418, 422, 16, -14, 'dark'],
        [520, 294, 540, 404, 14, 12]
      ]);
      // Crossed red & yellow hairpins
      add(g,
        line('M334 328L382 310', '#f0b83a', 8),
        line('M338 308L380 336', RED.base, 8)
      );
    },
    body: (svg, g, o) => {
      // White doctor/nurse lab coat over vivid teal scrubs
      add(g, card(BASE_TORSO, W.base, { x: 10, y: 14, o: 0.34, edge: W.shade }));
      add(g, inside(svg, BASE_TORSO,
        fill('M656 886C782 950 848 1054 856 1210H704C700 1080 690 980 656 886Z', W.shade),
        // Inner teal scrubs V-neck
        fill('M366 860H594L572 1210H388Z', K.base),
        fill('M406 860L480 996L554 860Z', S.base)
      ));
      add(g, neck(S, o, 46));
      // Lopsided coat lapels (one folded crooked!)
      add(g,
        card('M378 854L304 912L388 1126L412 1086Z', W.light, { x: 5, y: 9 }),
        card('M582 854L658 926L564 1144L546 1094Z', W.base, { x: 5, y: 9 }),
        line('M402 864L480 996L558 864', K.light, 12)
      );
      // Overstuffed breast pocket (penlight, red marker, medical tape, thermometer)
      add(g,
        fill('M586 984H602V1060H586Z', RED.base),
        fill('M608 972H622V1060H608Z', '#f0b83a'),
        fill('M628 994H640V1060H628Z', '#2d3748'),
        card('M574 1038H672V1148H574Z', W.light, { x: 4, y: 6, edge: W.shade }),
        stitch('M582 1048H664V1138H582Z', '#9aa6b2'),
        // Crooked red lanyard + tilted staff ID badge
        line('M426 866L466 1068L534 866', RED.base, 11),
        at('translate(468 1110) rotate(-11)',
          card('M-40 -48H40V52H-40Z', '#ffffff', { x: 3, y: 6, edge: '#9aa6b2' }),
          fill('M-40 -48H40V-26H-40Z', K.base),
          fill('M-28 -14H4V22H-28Z', '#f0c8b0'),
          line('M12 -10H32M12 4H30M12 18H26', '#4a5568', 4)
        ),
        // Chunky stethoscope looped over neck
        line('M388 864C348 960 344 1066 376 1144M572 864C610 960 612 1066 578 1138', '#1e2733', 16),
        line('M388 864C348 960 344 1066 376 1144', '#4e6073', 4.5),
        oval(376, 1152, 26, 26, '#8fa0ad'), oval(376, 1152, 15, 15, '#e8f0f2')
      );
    },
    left: NO_LEFT,
    zTeeth: { kind: 'crooked', lip: '#a84250', lip2: '#d4747e' },
    zEar: { ...sideHair('up'), jaw: 'soft', collar: COLLAR.vee }
  };
};

/* ============================================================================
 * 2. SOMCHAI (ลุงสมชาย — ลุงแท็กซี่สายมูตี 3)
 *    Loud Thai plaid pha-khao-ma over shoulder, thick 5-amulet Buddhist chain,
 *    aviator glasses slipping down nose, paranoid squinting eyes, red yant cloth.
 * ============================================================================ */
const somchai = () => {
  const S = TONES[2];
  const H = hairTone('#2f333d');
  const K = cloth('#2b7d8c'); // Deep vibrant Thai taxi cyan-blue
  const GOLD = '#e0a938';
  const RED = '#c93832';
  return {
    S, H, K, torso: WIDE_TORSO, neckW: 68,
    pose: 'translate(480 734) rotate(3) translate(-480 -700)',
    lean: 'translate(480 742) rotate(7) scale(1.05) translate(-480 -700)',
    // Broad weathered square jaw with heavy cheekbones
    face: 'M294 358C296 244 370 186 480 186C590 186 664 244 666 358L676 516C672 624 624 726 554 744L480 752L406 744C336 726 288 624 284 516Z',
    back: 'M286 430C270 256 336 132 480 128C624 132 690 256 674 430Z',
    backHair: (svg, g) => tufts(g, H, [
      [446, 148, 412, 68, 22, 18, 'dark'],
      [496, 146, 536, 74, 20, -14, 'base']
    ]),
    ear: [10, 14, 1.08],
    // Suspicious paranoid squint looking sideways
    eye: {
      w: 52, h: 32, b: 28, r: 24, dx: 88, y: 492, gx: -9, lid: 0.34, slope: 6, lash: 0, bag: 1.0,
      c: ['#302018', '#63422e', '#9e704a'],
      L: { lid: 0.42, slope: 8 },
      R: { lid: 0.22, slope: -2 },
      angry: { lid: 0.48, slope: -8 }
    },
    brow: {
      L: [392, 414, 6], R: [568, 396, -14],
      La: [394, 428, 16], Ra: [566, 424, -16],
      d: 'M-62 10C-38 -16 14 -20 60 -6L62 12C18 4 -28 6 -62 10Z',
      hi: 'M-40 -2Q0 -12 42 -3', c: '#262930', cl: '#b5bcc7'
    },
    nose: (g, s, x, y = 568, k = 1) => NOSE.broad(g, s, x, y, k * 1.02),
    mouth: (m, s, mood) => lips(m, s, mood === 'annoyed'
      ? { up: 'M420 656Q480 638 540 656Z', low: 'M436 660Q480 676 524 660Z', cut: 'M412 658Q480 642 548 658', a: '#733c36', b: '#9c5d52' }
      : { up: 'M422 650Q480 644 538 642Q480 660 422 650Z', low: 'M436 656Q480 680 524 652Z', cut: 'M414 654Q480 662 548 638', a: '#733c36', b: '#9c5d52' }),
    grin: { y: 644, w: 80, h: 52, sag: 16, lip: '#733c36', lip2: '#9c5d52' },
    mark: (g, s) => add(g,
      // Deep forehead worry creases + nasolabial folds + mole
      line('M366 322Q480 302 594 322M382 346Q480 330 578 346M404 368Q480 356 556 368', s.deep, 4, { opacity: 0.55 }),
      line('M360 586Q380 638 408 670M600 586Q580 638 552 670', s.deep, 4.5, { opacity: 0.55 }),
      oval(586, 608, 7, 7, '#3b241c'),
      // Thick salt-and-pepper handlebar mustache
      card('M406 630Q444 606 480 618Q516 606 554 630L548 646Q514 632 480 638Q446 632 412 646Z', '#2b2e36', { x: 2, y: 4 }),
      line('M428 628L438 638M456 622L460 634M504 622L500 634M532 628L522 638', '#b8c0cc', 3.5)
    ),
    hair: (svg, g) => {
      mane(svg, g, H, 'M292 424C280 264 330 140 480 136C630 140 680 264 668 424L644 414C638 332 612 272 562 250C498 240 426 248 378 274C338 296 318 346 316 414Z', [
        ['M318 340L358 256M370 246L450 182M466 176L566 198M584 218L644 312', 9, 'light'],
        ['M304 374Q316 326 338 302M656 374Q644 326 622 302', 11, 'sheen'],
        ['M584 150C660 208 678 310 662 422H706V150Z', 0, '!dark']
      ]);
      // Silver sideburns
      add(g, fill('M302 420H322V486L306 498Z', '#8a919e'), fill('M658 420H638V486L654 498Z', '#8a919e'));
    },
    // Gold aviator glasses sliding down the nose (y: 514!)
    wear: (svg, g) => {
      glasses(g, { c: '#c4902c', hi: '#fae08c', w: 74, h: 52, r: 22, y: 514, dx: 90, t: 7 });
      // Double aviator top bar
      add(g, line('M392 462H568', '#c4902c', 6), line('M396 460H564', '#fae08c', 2));
    },
    body: (svg, g, o) => {
      add(g, card(WIDE_TORSO, K.base, { x: 10, y: 14, o: 0.34, edge: K.light }));
      add(g, inside(svg, WIDE_TORSO,
        fill('M660 882C792 946 864 1050 888 1210H712C708 1076 696 976 660 882Z', K.shade),
        // Open deep V showing white undershirt
        fill('M414 854H546L514 1060H446Z', '#efe9da'),
        fill('M434 854H526L504 970H456Z', S.base)
      ));
      add(g, neck(S, o, 68));
      // Open taxi shirt collar
      add(g,
        card('M400 842L334 892L414 1002L464 958Z', K.light, { x: 4, y: 8 }),
        card('M560 842L626 892L546 1002L496 958Z', K.base, { x: 4, y: 8 }),
        line('M480 1054V1210', K.deep, 5)
      );
      // Heavy Thai Buddhist 5-amulet necklace (พระเครื่องเต็มคอ!)
      add(g, line('M406 868Q480 1066 554 868', '#3d281a', 14), line('M406 868Q480 1066 554 868', GOLD, 5, { 'stroke-dasharray': '10 12' }));
      for (const [ax, ay, ar] of [[426, 956, 15], [450, 996, 17], [480, 1020, 22], [510, 996, 17], [534, 956, 15]]) {
        add(g,
          card(`M${ax - ar} ${ay}Q${ax} ${ay - ar * 1.4} ${ax + ar} ${ay}L${ax + ar * 0.85} ${ay + ar * 1.1}H${ax - ar * 0.85}Z`, GOLD, { x: 2, y: 4 }),
          fill(`M${ax - ar * 0.6} ${ay + 2}Q${ax} ${ay - ar * 0.9} ${ax + ar * 0.6} ${ay + 2}L${ax + ar * 0.5} ${ay + ar * 0.8}H${ax - ar * 0.5}Z`, '#593622')
        );
      }
      // Breast pocket stuffed with red yant cloth + herbal inhaler (ยาดม) + red pen
      add(g,
        card('M570 966L616 954L628 1030H566Z', RED, { x: 2, y: 4 }),
        line('M580 982L614 976M584 996L612 992', GOLD, 3.5),
        fill('M628 972H648V1034H628Z', '#2f8f5b'), // Green Yadom inhaler tube!
        fill('M628 972H648V988H628Z', '#f5f0e1'),
        card('M556 1022H668V1134H556Z', K.light, { x: 4, y: 6 }),
        stitch('M566 1032H658V1124H566Z', K.edge)
      );
      // Bold Thai plaid Pha-Khao-Ma (ผ้าขาวม้าลายตารางแดง-เหลือง-เขียว) draped over left shoulder!
      const pkm = 'M216 902L364 854L394 1210H234Z';
      add(g, card(pkm, RED, { x: 8, y: 10, edge: '#8f221e' }));
      add(g, inside(svg, pkm,
        line('M258 860L272 1210M306 854L322 1210M350 854L368 1210', '#e6b83c', 18),
        line('M284 860L298 1210M330 854L346 1210', '#236b48', 12),
        line('M210 940H400M210 1006H400M210 1072H400M210 1138H400', '#e6b83c', 16),
        line('M210 972H400M210 1038H400M210 1104H400M210 1170H400', '#1c2b36', 10)
      ));
    },
    left: NO_LEFT,
    zTeeth: { kind: 'stiff', lip: '#733c36', lip2: '#9c5d52' },
    zEar: { ...sideHair('short'), jaw: 'long', collar: COLLAR.shirt }
  };
};

/* ============================================================================
 * 3. FAH (ฟ้า — นศ. ปั่นธีสิสตี 3 โรลม้วนผม + มาสก์หน้า + ผ้าห่มคลุมไหล่)
 *    4 giant neon-pink & lime hair rollers, green clay mask smudges + star pimple patches,
 *    crooked thick glasses, brain-fried uneven eyes, plaid blanket draped over PJs.
 * ============================================================================ */
const fah = () => {
  const S = TONES[0];
  const H = hairTone('#4a1f28');
  const K = cloth('#5e4c7a'); // Sleepy plum oversized tee
  const BLK = cloth('#d96b38'); // Bold burnt-orange plaid blanket
  const PINK = '#e84a86';
  const LIME = '#9cc93b';
  return {
    S, H, K, torso: BASE_TORSO, neckW: 48, sleeve: { sleeve: 'rib' },
    pose: 'translate(480 738) rotate(6) translate(-480 -700)',
    lean: 'translate(480 744) rotate(11) scale(1.05) translate(-480 -700)',
    // Soft chubby round cheeks contrasting with hollow exhausted eyes
    face: 'M288 408C286 258 368 190 480 190C592 190 674 258 672 408C674 510 652 596 604 654C562 702 518 722 480 722C442 722 398 702 356 654C308 596 286 510 288 408Z',
    back: 'M228 450C208 212 318 100 480 98C642 100 752 212 732 450C758 584 776 704 748 846H212C184 704 202 584 228 450Z',
    backHair: (svg, g) => {
      // Wild messy bedhead waves bursting out
      tufts(g, H, [
        [258, 360, 174, 304, 34, 24, 'dark'],
        [702, 360, 788, 294, 36, -24, 'dark'],
        [240, 560, 166, 620, 32, -20, 'base'],
        [720, 560, 796, 616, 32, 20, 'base']
      ]);
      add(g, line('M254 460Q234 640 248 820M286 480Q274 650 288 820M706 460Q726 640 712 820M674 480Q686 650 672 820', H.base, 11));
    },
    ear: [-8, 14, 0.92],
    // Brain-fried mismatched eyes: one droopy half-shut, one wide staring
    eye: {
      w: 56, h: 46, b: 36, r: 30, dx: 92, y: 498, gx: -4, gy: 4, lid: 0.24, lash: 2, oy: 5, iy: 8, bag: 1.0,
      c: ['#472422', '#8a4a3a', '#d18d5c'],
      L: { lid: 0.36, slope: 8, gx: -6 },
      R: { lid: 0.08, slope: -2, gx: 3 },
      angry: { lid: 0.32, slope: -8 }
    },
    brow: {
      L: [388, 412, 8], R: [572, 396, -12],
      La: [394, 424, 14], Ra: [566, 420, -14],
      d: 'M-50 6C-28 -12 8 -16 48 -6L50 6C12 -2 -20 0 -50 6Z',
      hi: 'M-28 -3Q-2 -10 32 -4'
    },
    nose: (g, s, x, y = 564, k = 1) => NOSE.button(g, s, x, y, k * 0.9),
    // Dazed open-ish mouth / vacant half-smile
    mouth: (m, s, mood) => lips(m, s, mood === 'annoyed'
      ? { up: 'M434 650Q480 634 526 650Z', low: 'M446 654Q480 670 514 654Z', cut: 'M428 652Q480 642 532 652', a: '#c45260', b: '#e68c90' }
      : { up: 'M436 638Q480 630 524 638Q480 656 436 638Z', low: 'M444 652Q480 682 516 652Z', cut: 'M432 646Q480 666 528 646', a: '#c45260', b: '#e68c90' }),
    grin: { y: 634, w: 74, h: 56, sag: 20, lip: '#c45260', lip2: '#e68c90' },
    mark: (g) => add(g,
      // Dark exhausted circles under eyes
      fill('M334 536Q388 568 444 542Q388 588 334 536Z', '#5e405e', { opacity: 0.58 }),
      fill('M516 542Q572 568 626 536Q572 588 516 542Z', '#5e405e', { opacity: 0.58 }),
      // Green clay face-mask patches slapped messily on cheeks!
      fill('M318 566C346 552 384 568 386 604C382 630 342 638 320 618C308 602 308 578 318 566Z', '#78b896', { opacity: 0.88 }),
      fill('M578 562C608 556 642 574 640 610C632 634 592 638 574 614C566 596 566 572 578 562Z', '#78b896', { opacity: 0.88 }),
      // Bright yellow & pink star pimple patches on cheek/chin!
      fill('M366 632L372 644L385 646L375 654L378 667L366 660L354 667L357 654L347 646L360 644Z', '#f7d147'),
      fill('M596 636L601 645L611 647L603 653L605 663L596 658L587 663L589 653L581 647L591 645Z', PINK)
    ),
    hair: (svg, g) => {
      mane(svg, g, H, 'M274 470C252 292 310 128 480 124C650 128 708 292 686 470L654 446C650 378 634 334 602 314C552 344 480 356 408 344C350 334 316 374 308 446Z', [
        ['M596 138C686 210 702 350 670 470H726V138Z', 0, '!dark'],
        ['M442 220C402 288 356 324 304 344M492 214C542 282 596 316 654 334', 7, 'deep'],
        ['M452 204C414 266 370 302 324 318M494 200C544 260 594 294 642 314', 8],
        ['M390 184Q442 164 510 176', 5, 'sheen']
      ]);
      locks(g, H, [
        [296, 430, 266, 754, 34, 22],
        [664, 430, 694, 754, 34, -22, 'dark']
      ]);
      // 4 GIANT HAIR ROLLERS clipped into bangs & crown (neon pink + lime green)!
      const roller = (cx, cy, rot, col, stripe) => {
        const r = at(`translate(${cx} ${cy}) rotate(${rot})`);
        add(r,
          card('M-54 -28H54Q64 -28 64 0Q64 28 54 28H-54Q-64 28 -64 0Q-64 -28 -54 -28Z', col, { x: 4, y: 7, edge: shadeCol(col) }),
          line('M-40 -26V26M-20 -26V26M0 -26V26M20 -26V26M40 -26V26', stripe, 4),
          fill('M-58 -8H58V8H-58Z', H.dark, { opacity: 0.45 })
        );
        return r;
      };
      add(g,
        roller(480, 252, -4, PINK, '#ff9ec2'),
        roller(344, 214, -28, LIME, '#d9f291'),
        roller(614, 218, 26, LIME, '#d9f291'),
        roller(480, 146, 5, '#f5b83d', '#fae19b')
      );
    },
    // Slightly crooked thick nerd glasses
    wear: (svg, g) => {
      const gl = at('translate(480 498) rotate(-4) translate(-480 -498)');
      glasses(gl, { c: '#232030', hi: '#7a7294', w: 76, h: 56, r: 16, y: 498, dx: 92, t: 10 });
      add(g, gl);
    },
    body: (svg, g, o) => {
      // Oversized plum sleep shirt + burnt-orange plaid blanket wrapped around shoulders!
      add(g, card(BASE_TORSO, K.base, { x: 10, y: 14, o: 0.34, edge: K.light }));
      add(g, inside(svg, BASE_TORSO,
        fill('M650 886C780 950 848 1054 856 1210H704C700 1080 688 980 650 886Z', K.shade),
        // Cute sleepy cat graphic on pajama tee
        oval(480, 1086, 56, 48, '#f5ecd8'),
        fill('M434 1056L446 1018L470 1044Z', '#f5ecd8'),
        fill('M526 1056L514 1018L490 1044Z', '#f5ecd8'),
        line('M454 1080H470M490 1080H506M474 1094Q480 1102 486 1094', '#33283d', 5)
      ));
      add(g, neck(S, o, 48));
      // Stretched-out sagging pajama collar
      add(g, line('M394 868Q480 950 566 868', K.light, 14));
      // Plaid blanket cape wrapped over both shoulders!
      const Lcape = 'M256 908L396 856L378 1210H104C110 1044 144 950 256 908Z';
      const Rcape = 'M704 908L564 856L582 1210H856C850 1044 816 950 704 908Z';
      for (const cape of [Lcape, Rcape]) {
        add(g, card(cape, BLK.base, { x: 6, y: 10, edge: BLK.shade }));
        add(g, inside(svg, cape,
          line('M120 960H840M120 1040H840M120 1120H840', '#f4ecd8', 16),
          line('M120 996H840M120 1076H840M120 1156H840', '#2b3e54', 12),
          line('M180 860V1210M260 860V1210M340 860V1210M620 860V1210M700 860V1210M780 860V1210', '#2b3e54', 14)
        ));
      }
      // Blanket clip / safety pin holding it together at chest
      add(g, card('M378 966H582V996H378Z', '#2b3e54', { x: 3, y: 6 }), oval(480, 981, 16, 16, '#f7d147'));
    },
    left: NO_LEFT,
    zTeeth: { kind: 'smile', lip: '#c45260', lip2: '#e68c90' },
    zEar: { ...sideHair('long'), jaw: 'soft', collar: COLLAR.vee }
  };
};

/* ============================================================================
 * 4. BALL (บอล — ช่างซ่อมแว้นอาร์ทจัด)
 *    Punk spiky hair with bleached flame-orange tips, mechanic goggles on forehead,
 *    heavy black oil smears, X-shaped cheek bandage, neck tattoo, high-vis work jacket.
 * ============================================================================ */
const ball = () => {
  const S = TONES[1];
  const H = hairTone('#1d2029');
  const K = cloth('#1f3b5c'); // Deep cobalt mechanic jacket
  const HI = '#e8d838'; // High-vis neon yellow stripe
  const RED = cloth('#c93430');
  return {
    S, H, K, torso: BASE_TORSO, neckW: 64,
    pose: 'translate(480 734) rotate(-5) translate(-480 -700)',
    lean: 'translate(480 742) rotate(-9) scale(1.06) translate(-480 -700)',
    // Sharp angular narrow jaw & pointed chin
    face: 'M314 348C316 238 384 186 480 186C576 186 644 238 646 348L650 500C644 606 592 738 480 758C368 738 316 606 310 500Z',
    back: 'M292 424C272 256 326 124 480 118C634 124 688 256 668 424Z',
    backHair: (svg, g) => {
      // Wild punk spikes with flame-orange dyed tips!
      tufts(g, H, [
        [330, 214, 240, 114, 42, 26, 'dark'],
        [412, 148, 368, 34, 44, 20, 'base'],
        [490, 140, 526, 22, 46, -16, 'dark'],
        [572, 160, 666, 62, 44, -24, 'base'],
        [626, 226, 718, 152, 38, -20, 'dark']
      ]);
      // Flame-orange frosted tips
      add(g,
        fill('M368 34L394 84L362 96Z', '#e8762c'),
        fill('M526 22L544 76L504 82Z', '#e8762c'),
        fill('M666 62L632 108L606 86Z', '#e8762c')
      );
    },
    ear: [8, 8, 1.02],
    // Intense side-glancing street glare
    eye: {
      w: 54, h: 36, b: 30, r: 26, dx: 84, y: 494, gx: 8, lid: 0.24, slope: -7, lash: 0, bag: 0.75,
      c: ['#332018', '#6b442a', '#b87c44'],
      angry: { lid: 0.4, slope: -14 }
    },
    brow: {
      L: [396, 412, -16], R: [564, 412, 16],
      La: [398, 428, 22], Ra: [562, 428, -22],
      d: 'M-58 6C-34 -16 14 -20 56 -6L58 10C16 2 -26 4 -58 6Z',
      hi: 'M-34 -3Q0 -10 36 -4'
    },
    nose: (g, s, x, y = 564, k = 1) => NOSE.hook(g, s, x, y, k * 0.94),
    // Cocky asymmetrical smirk
    mouth: (m, s, mood) => lips(m, s, mood === 'annoyed'
      ? { up: 'M426 654Q480 636 534 654Z', low: 'M440 658Q480 674 520 658Z', cut: 'M420 656Q480 642 540 656', a: '#8a4640', b: '#b36b60' }
      : { up: 'M422 652Q480 644 544 630Q480 660 422 652Z', low: 'M436 656Q484 680 532 642Z', cut: 'M416 652Q490 666 554 624', marks: 'M556 614Q566 626 558 638', a: '#8a4640', b: '#b36b60' }),
    grin: { y: 642, w: 78, h: 52, sag: 20, lip: '#8a4640', lip2: '#b36b60' },
    mark: (g) => add(g,
      // Heavy engine-oil smudges across cheek & jaw
      fill('M544 584L618 564L626 584L552 602Z', '#1f232b', { opacity: 0.85 }),
      fill('M560 606L608 594L612 608L566 618Z', '#1f232b', { opacity: 0.72 }),
      fill('M344 548L374 540L378 552L348 558Z', '#1f232b', { opacity: 0.65 }),
      // Crossed X plaster on left cheekbone!
      card('M334 592L388 570L396 588L342 610Z', '#f0cfa0', { x: 2, y: 4 }),
      card('M346 566L386 608L372 620L332 578Z', '#fae5c3', { x: 2, y: 4 }),
      // Twin silver hoop earrings on left ear
      el('circle', { cx: 280, cy: 556, r: 12, fill: 'none', stroke: '#d9e2ec', 'stroke-width': 5 }),
      el('circle', { cx: 274, cy: 530, r: 9, fill: 'none', stroke: '#d9e2ec', 'stroke-width': 4 })
    ),
    hair: (svg, g) => {
      mane(svg, g, H, 'M300 420C284 264 334 134 480 128C626 134 676 264 660 420L636 400C630 330 604 282 556 264C504 288 438 296 380 274C344 294 324 340 322 400Z', [
        ['M588 140C664 208 674 320 656 420H702V140Z', 0, '!dark'],
        ['M480 264L428 182M506 260L552 178M434 274L368 212', 8, 'light'],
        ['M446 184Q486 168 536 182', 4.5, 'sheen']
      ]);
      locks(g, H, [[444, 210, 400, 356, 36, -16], [506, 206, 540, 344, 34, 14, 'dark']]);
    },
    // Chunky brass-and-amber mechanic goggles strapped across forehead!
    wear: (svg, g) => {
      const gg = at('translate(480 302) rotate(-3) translate(-480 -302)');
      add(gg,
        card('M298 282H662V324H298Z', '#222630', { x: 3, y: 6 }),
        // Left & right goggle cups
        card('M328 258H466V348H328Z', '#525b69', { x: 4, y: 7, edge: '#2a3038' }),
        card('M494 258H632V348H494Z', '#525b69', { x: 4, y: 7, edge: '#2a3038' }),
        fill('M344 272H450V334H344Z', '#e89c31'),
        fill('M510 272H616V334H510Z', '#e89c31'),
        line('M358 322L404 280M524 322L570 280', '#fff7d6', 8, { opacity: 0.78 }),
        fill('M462 292H498V316H462Z', '#c9973a')
      );
      add(g, gg);
    },
    body: (svg, g, o) => {
      add(g, card(BASE_TORSO, K.base, { x: 10, y: 14, o: 0.34, edge: K.light }));
      add(g, inside(svg, BASE_TORSO,
        fill('M650 886C780 950 848 1054 856 1210H704C700 1080 688 980 650 886Z', K.shade),
        fill('M418 866H542V1210H418Z', '#1e242e'),
        // High-vis yellow & silver safety stripes across jacket chest & sleeves!
        fill('M110 1060H418V1108H110Z', HI),
        fill('M542 1060H850V1108H542Z', HI),
        fill('M110 1076H418V1092H110Z', '#dce6ed'),
        fill('M542 1076H850V1092H542Z', '#dce6ed')
      ));
      add(g, neck(S, o, 64));
      // Bold tribal-flame ink tattoo peeking up the neck!
      add(g, line('M434 816Q448 846 436 876M448 830Q460 854 452 878M522 820Q510 848 524 876', '#21344a', 6, { opacity: 0.78 }));
      // Bold crimson paisley bandana + silver wrench poking out of chest pocket
      add(g,
        card('M386 848Q480 888 574 848L560 924L480 996L400 924Z', RED.base, { x: 4, y: 8 }),
        line('M416 888Q480 916 544 888', CREAM, 5, { 'stroke-dasharray': '10 10' }),
        oval(480, 944, 14, 14, CREAM),
        line('M480 996V1210', '#c4cfd9', 7),
        // Silver wrench handle peeking from pocket
        card('M578 960L600 960L594 1034H580Z', '#aeb9c4', { x: 2, y: 4 }),
        oval(589, 956, 18, 14, '#aeb9c4'), oval(589, 952, 8, 8, K.base),
        card('M558 1020H656V1120H558Z', K.light, { x: 3, y: 6 }),
        stitch('M566 1030H648V1110H566Z', HI)
      );
    },
    left: NO_LEFT,
    zTeeth: { kind: 'crooked', lip: '#8a4640', lip2: '#b36b60' },
    zEar: { ...sideHair('short'), jaw: 'long', collar: COLLAR.shirt }
  };
};

/* ============================================================================
 * 5. MINT (มิ้นต์ — สาวออฟฟิศ OT คลั่งความเป๊ะจนหลอน)
 *    Razor-sharp dark-violet bob with 1 rebellious springy ahoge strand,
 *    sharp crimson cat-eye glasses, unnervingly wide rigid smile, power-shoulder
 *    burgundy blazer, polka-dot bow tie, Bluetooth earpiece, sticker-bombed ID badge.
 * ============================================================================ */
const mint = () => {
  const S = TONES[0];
  const H = hairTone('#261829'); // Razor dark plum-black
  const K = cloth('#9c243b'); // Punchy crimson-wine power blazer
  const W = cloth('#faf5ea');
  return {
    S, H, K, torso: BASE_TORSO, neckW: 46,
    pose: 'translate(480 734) translate(-480 -700)', // Eerily rigid upright posture
    lean: 'translate(480 740) rotate(-4) scale(1.05) translate(-480 -700)',
    // Sharp V-chin angular face
    face: 'M304 374C306 244 378 190 480 190C582 190 654 244 656 374C654 476 634 558 588 632C550 694 512 732 480 734C448 732 410 694 372 632C326 558 306 476 304 374Z',
    back: 'M252 426C240 214 334 108 480 108C626 108 720 214 708 426L722 684L526 704H434L238 684Z',
    backHair: (svg, g) => add(g,
      line('M272 460L262 676M688 460L698 676', H.base, 10),
      // Single frantic springy ahoge hair sticking straight up from stress!
      line('M494 128C480 62 544 34 554 78C560 102 522 104 516 86', H.dark, 9)
    ),
    ear: [-6, 12, 0.9],
    // Hyper-alert manic wide-eyed gaze + twitching brow
    eye: {
      w: 56, h: 42, b: 34, r: 28, dx: 88, y: 496, gx: 0, lid: 0.04, lash: 2, oy: 2, iy: 9, bag: 0.95,
      pupil: 8.5, c: ['#2e1924', '#6b3648', '#b8687c'],
      angry: { lid: 0.28, slope: -10 }
    },
    brow: {
      L: [392, 404, -10], R: [568, 392, 18], // Right brow twitching high!
      La: [396, 424, 16], Ra: [564, 424, -16],
      d: 'M-56 6C-30 -12 14 -16 54 -4L56 6C16 -2 -24 0 -56 6Z',
      hi: 'M-32 -3Q0 -10 36 -3'
    },
    nose: (g, s, x, y = 564, k = 1) => NOSE.long(g, s, x, y, k * 0.8),
    // Overly-wide rigid customer-service smile + bold crimson lipstick
    mouth: (m, s, mood) => lips(m, s, mood === 'annoyed'
      ? { up: 'M428 650Q480 634 532 650Z', low: 'M442 654Q480 668 518 654Z', cut: 'M422 652H538', a: '#9e1c34', b: '#cc3b52' }
      : { up: 'M404 634Q460 632 480 640Q500 632 556 634Q480 662 404 634Z', low: 'M424 646Q480 676 536 646Z', cut: 'M394 628Q480 668 566 628', marks: 'M386 618Q380 634 390 646M574 618Q580 634 570 646', a: '#9e1c34', b: '#cc3b52' }),
    grin: { y: 634, w: 84, h: 50, sag: 24, lip: '#9e1c34', lip2: '#cc3b52' },
    mark: (g, s) => add(g,
      // Beauty mole under left eye + tiny lipstick smudge at corner + stress vein
      oval(376, 566, 5, 5, '#2b1822'),
      oval(562, 636, 9, 4, '#cc3b52', { opacity: 0.72, transform: 'rotate(-16 562 636)' }),
      line('M370 546Q402 560 432 548M528 548Q558 560 590 546', s.deep, 3.8, { opacity: 0.65 }),
      // Bluetooth earpiece clipped to right ear!
      card('M652 486L680 480L686 522L658 526Z', '#222833', { x: 2, y: 4 }),
      oval(670, 498, 4.5, 4.5, '#3be8c4')
    ),
    hair: (svg, g) => {
      mane(svg, g, H, 'M272 472C256 290 314 126 480 122C646 126 704 290 688 472L656 452C654 362 628 306 582 276C522 314 438 340 352 344C326 374 312 412 306 452Z', [
        ['M588 136C678 204 698 344 670 472H724V136Z', 0, '!dark'],
        ['M574 266C510 312 434 334 344 338M560 224C494 268 424 294 340 310', 7, 'deep'],
        ['M568 244C506 290 434 314 352 324', 8],
        ['M424 174Q492 160 564 182', 5, 'sheen']
      ]);
      add(g, line('M580 274Q574 208 588 144', S.shade, 4.5), line('M578 272Q572 208 586 144', S.light, 2));
    },
    // Sharp crimson cat-eye frames!
    wear: (svg, g) => {
      const c = '#b81d38';
      const hi = '#ff7088';
      for (const s of [-1, 1]) {
        const cx = 480 + s * 88;
        const d = s < 0
          ? `M${cx - 82} 458Q${cx} 446 ${cx + 68} 472Q${cx + 66} 546 ${cx - 8} 546Q${cx - 72} 544 ${cx - 82} 458Z`
          : `M${cx + 82} 458Q${cx} 446 ${cx - 68} 472Q${cx - 66} 546 ${cx + 8} 546Q${cx + 72} 544 ${cx + 82} 458Z`;
        add(g, line(d, NIGHT, 10, { opacity: 0.2, transform: 'translate(0 6)' }), line(d, c, 9), line(d, hi, 2.2, { transform: 'translate(0 -2)' }));
        add(g, line(`M${cx + s * 50} 476l${s * 14} 16`, '#fffdf4', 4.5, { opacity: 0.8 }));
      }
      add(g, line('M460 478Q480 468 500 478', c, 8));
    },
    body: (svg, g, o) => {
      add(g, card(BASE_TORSO, K.base, { x: 10, y: 14, o: 0.34, edge: K.light }));
      add(g, inside(svg, BASE_TORSO,
        fill('M650 886C780 950 848 1054 856 1210H704C700 1080 688 980 650 886Z', K.shade),
        fill('M406 860H554L526 1210H434Z', W.base)
      ));
      add(g, neck(S, o, 46));
      // Sharp power-blazer lapels + gold lapel pin + polka-dot neck bow!
      add(g,
        card('M404 852L322 908L432 1094L452 1046Z', K.light, { x: 5, y: 9 }),
        card('M556 852L638 908L528 1094L508 1046Z', K.base, { x: 5, y: 9 }),
        // Gold geometric lapel brooch
        card('M574 958L594 940L614 958L594 976Z', '#f0c048', { x: 2, y: 4 }),
        // Black polka-dot ribbon bow at collar
        card('M480 926L418 896L426 958Z', '#1f2330', { x: 2, y: 5 }),
        card('M480 926L542 896L534 958Z', '#1f2330', { x: 2, y: 5 }),
        card('M464 908H496V944H464Z', '#2d3345', { x: 2, y: 4 }),
        oval(438, 922, 5, 5, CREAM), oval(522, 922, 5, 5, CREAM),
        // Lanyard + corporate ID card covered in colorful OT/parking stickers
        line('M428 866L480 1056L532 866', '#1f2330', 11),
        card('M438 1054H522V1162H438Z', '#f4f7f9', { x: 4, y: 7, edge: '#96a8b5' }),
        fill('M438 1054H522V1076H438Z', '#9c243b'),
        fill('M450 1086H482V1122H450Z', '#a9bdb5'),
        oval(506, 1138, 12, 12, '#f5c23b'),
        oval(454, 1146, 10, 10, '#36b599')
      );
    },
    left: NO_LEFT,
    zTeeth: { kind: 'stiff', lip: '#9e1c34', lip2: '#cc3b52' },
    zEar: { ...sideHair('bob'), jaw: 'soft', collar: COLLAR.vee }
  };
};

/* ============================================================================
 * 6. JEK (ป้าแจ๋ว — ตัวแม่ตลาดสดตี 3 พลังล้น)
 *    Giant red polka-dot headscarf tied in big bow on top, bright tanaka powder
 *    cheeks, bold painted high-arched brows, big gold hoop earrings, floral
 *    mustard blouse + teal apron with banknotes & pink towel tucked in!
 * ============================================================================ */
const jek = () => {
  const S = TONES[1];
  const H = hairTone('#42454f');
  const K = cloth('#e6a82e'); // Vibrant marigold-mustard floral blouse
  const APR = cloth('#1f6b63'); // Deep vibrant emerald-teal market apron
  const RED = cloth('#d63638');
  return {
    S, H, K, torso: WIDE_TORSO, neckW: 62,
    pose: 'translate(480 734) rotate(2) translate(-480 -700)',
    lean: 'translate(480 742) rotate(6) scale(1.05) translate(-480 -700)',
    // Wide jolly round cheeks + double chin hint
    face: 'M286 392C286 250 366 190 480 190C594 190 674 250 674 392C680 498 660 594 608 660C568 712 520 738 480 738C440 738 392 712 352 660C300 594 280 498 286 392Z',
    back: 'M268 424C250 226 334 114 480 112C626 114 710 226 692 424Z',
    backHair: (svg, g) => {
      // Big high grey-streaked bun + GIANT red polka-dot headscarf bow!
      add(g, card('M396 86C394 28 566 28 564 86C570 136 534 162 480 162C426 162 390 136 396 86Z', H.dark, { x: 6, y: 9 }));
      // Left & right giant bow loops sticking up boldly
      add(g,
        card('M480 128C406 46 312 64 334 146C352 194 434 174 480 144Z', RED.base, { x: 5, y: 8 }),
        card('M480 128C554 46 648 64 626 146C608 194 526 174 480 144Z', RED.base, { x: 5, y: 8 }),
        oval(380, 114, 11, 11, CREAM), oval(416, 134, 9, 9, CREAM),
        oval(580, 114, 11, 11, CREAM), oval(544, 134, 9, 9, CREAM),
        card('M454 112H506V156H454Z', RED.shade, { x: 2, y: 4 })
      );
    },
    ear: [-2, 14, 1.0],
    // Expressive gossipy squinting-happy eyes
    eye: {
      w: 52, h: 34, b: 28, r: 24, dx: 90, y: 496, gx: 4, lid: 0.22, slope: 6, lash: 2, low: 0.35, bag: 0.9,
      c: ['#36221a', '#6b4530', '#ad7952'],
      angry: { lid: 0.4, slope: -8 }
    },
    // Dramatic high-arched drawn-on eyebrows (one quirked higher!)
    brow: {
      L: [390, 404, -14], R: [570, 392, 20],
      La: [394, 424, 14], Ra: [566, 424, -14],
      d: 'M-52 10C-26 -18 16 -22 50 -2L48 6C14 -8 -24 -4 -52 10Z',
      hi: 'M-26 -4Q2 -14 34 -4', c: '#292226', cl: '#70636a'
    },
    nose: (g, s, x, y = 566, k = 1) => NOSE.broad(g, s, x, y, k * 0.94),
    // Big theatrical gossipy grin
    mouth: (m, s, mood) => lips(m, s, mood === 'annoyed'
      ? { up: 'M424 654Q480 636 536 654Z', low: 'M438 658Q480 674 522 658Z', cut: 'M418 656Q480 644 542 656', a: '#b83c48', b: '#e06c74' }
      : { up: 'M414 640Q480 630 546 640Q480 660 414 640Z', low: 'M428 650Q480 682 532 650Z', cut: 'M404 636Q480 674 556 636', marks: 'M396 626Q388 642 400 656M564 626Q572 642 560 656', a: '#b83c48', b: '#e06c74' }),
    grin: { y: 636, w: 82, h: 56, sag: 24, lip: '#b83c48', lip2: '#e06c74' },
    mark: (g, s) => add(g,
      // Iconic pale-yellow Tanaka powder circles slapped onto both cheeks!
      oval(350, 584, 38, 28, '#f5e7b5', { opacity: 0.78 }),
      oval(610, 584, 38, 28, '#f5e7b5', { opacity: 0.78 }),
      line('M358 594Q378 638 406 666M602 594Q582 638 554 666', s.deep, 4, { opacity: 0.48 }),
      // Big chunky gold hoop earrings!
      el('circle', { cx: 282, cy: 584, r: 22, fill: 'none', stroke: '#e8b63a', 'stroke-width': 8 }),
      el('circle', { cx: 678, cy: 584, r: 22, fill: 'none', stroke: '#e8b63a', 'stroke-width': 8 })
    ),
    hair: (svg, g) => {
      mane(svg, g, H, 'M280 442C260 280 318 134 480 130C642 134 700 280 680 442L650 424C646 352 614 296 564 274C508 262 452 262 396 274C346 296 314 352 310 424Z', [
        ['M588 144C668 204 688 320 664 442H714V144Z', 0, '!dark'],
        ['M334 320Q388 260 476 244M626 320Q572 260 484 244', 8, 'light'],
        ['M360 236Q424 196 476 196M600 236Q536 196 484 196', 7, 'sheen']
      ]);
      // Wide red polka-dot headband wrapping across top of hair!
      const hb = 'M284 316C312 184 388 134 480 132C572 134 648 184 676 316L642 332C616 226 556 184 480 182C404 184 344 226 318 332Z';
      add(g, card(hb, RED.base, { x: 3, y: 6 }));
      add(g, inside(svg, hb,
        oval(346, 234, 11, 11, CREAM), oval(414, 174, 11, 11, CREAM),
        oval(480, 158, 12, 12, CREAM), oval(546, 174, 11, 11, CREAM),
        oval(614, 234, 11, 11, CREAM)
      ));
    },
    body: (svg, g, o) => {
      // Floral mustard market blouse
      add(g, card(WIDE_TORSO, K.base, { x: 10, y: 14, o: 0.34, edge: K.light }));
      add(g, inside(svg, WIDE_TORSO,
        fill('M660 882C792 946 864 1050 888 1210H712C708 1076 696 976 660 882Z', K.shade),
        // Bold cut-paper flowers printed on sleeves!
        oval(224, 1020, 26, 26, '#e04f3e'), oval(224, 1020, 10, 10, '#fff4cc'),
        oval(176, 1126, 22, 22, '#2b8a6e'), oval(176, 1126, 9, 9, '#fff4cc'),
        oval(742, 1018, 26, 26, '#e04f3e'), oval(742, 1018, 10, 10, '#fff4cc'),
        oval(786, 1124, 22, 22, '#2b8a6e'), oval(786, 1124, 9, 9, '#fff4cc')
      ));
      add(g, neck(S, o, 62));
      // Thick gold necklace
      add(g, line('M406 880Q480 946 554 880', '#e8b63a', 12));
      // Deep emerald market apron with red trim + banknotes peeking from front pocket + pink towel!
      add(g,
        card('M334 970H626L656 1210H304Z', APR.base, { x: 6, y: 10, edge: APR.light }),
        line('M366 870L360 974M594 870L600 974', APR.light, 18),
        line('M334 976H626', RED.base, 12),
        // Banknotes (20 THB green & 100 THB red) poking out of apron pocket!
        card('M422 1002L472 990L482 1064H426Z', '#5ca864', { x: 2, y: 4 }),
        card('M474 996L530 988L534 1064H478Z', '#d95757', { x: 2, y: 4 }),
        card('M394 1048H566V1166H394Z', APR.light, { x: 4, y: 6 }),
        stitch('M404 1058H556V1156H404Z', CREAM),
        // Bright pink hand towel slung over right apron strap!
        card('M578 960L636 968L652 1140L588 1134Z', '#e8769d', { x: 4, y: 7, edge: '#bd4e76' }),
        line('M594 1106H646M596 1120H648', CREAM, 5)
      );
    },
    left: NO_LEFT,
    zTeeth: { kind: 'round', lip: '#b83c48', lip2: '#e06c74' },
    zEar: { ...sideHair('up'), jaw: 'soft', collar: COLLAR.shirt }
  };
};

/* ============================================================================
 * 7. GAME (เกม — เกมเมอร์หลุดโลกตี 3 ผมทูโทน + หูฟังหูแมว + แมสก์คล้องคาง)
 *    Split-dyed hair (neon mint left / charcoal black right), chunky cat-ear
 *    gaming headset ON head, black face mask pulled down under chin, nose strip,
 *    slouched cyberpunk hoodie covered in pixel/skull enamel pins.
 * ============================================================================ */
const game = () => {
  const S = TONES[3];
  const H = hairTone('#232630');
  const MINT = '#42d9a8';
  const MINT_D = '#269977';
  const K = cloth('#262238'); // Deep cyber-indigo hoodie
  const MAG = '#e33b7a'; // Hot magenta accent
  return {
    S, H, K, torso: SLOUCH_TORSO, neckW: 52, sleeve: { sleeve: 'rib' },
    pose: 'translate(480 740) rotate(-6) translate(-480 -700)',
    lean: 'translate(480 748) rotate(-11) scale(1.06) translate(-480 -700)',
    // Skinny elongated slouched face
    face: 'M322 374C324 246 386 190 480 190C574 190 636 246 638 374L636 508C630 616 570 752 480 760C390 752 330 616 324 508Z',
    back: 'M278 442C256 258 316 122 480 118C644 122 704 258 682 442Z',
    backHair: (svg, g) => {
      // Split-dyed messy spikes (left side mint, right side charcoal!)
      tufts(g, { base: MINT, dark: MINT_D, light: '#9ef5d8' }, [
        [308, 252, 220, 198, 42, 26, 'dark'],
        [394, 148, 344, 54, 44, 24, 'base']
      ]);
      tufts(g, H, [
        [534, 144, 602, 50, 46, -28, 'dark'],
        [642, 248, 728, 198, 40, -22, 'base']
      ]);
    },
    ear: [2, 8, 0.94],
    // Deadpan nocturnal half-lidded stare + extreme dark bags
    eye: {
      w: 56, h: 42, b: 34, r: 29, dx: 84, y: 496, gx: -8, gy: 4, lid: 0.34, slope: 6, lash: 1, bag: 1.0,
      c: ['#291e38', '#5b427d', '#9e7cc9'],
      angry: { lid: 0.44, slope: -8 }
    },
    brow: {
      L: [396, 412, -4], R: [564, 416, 10],
      La: [398, 430, 14], Ra: [562, 430, -14],
      d: 'M-54 6C-32 -12 12 -16 52 -6L54 6C14 -2 -22 0 -54 6Z',
      hi: 'M-30 -3Q0 -10 34 -4', c: '#262933', cl: MINT
    },
    nose: (g, s, x, y = 564, k = 1) => NOSE.snub(g, s, x, y, k * 0.88),
    mouth: (m, s, mood) => lips(m, s, mood === 'annoyed'
      ? { up: 'M434 650Q480 638 526 650Z', low: 'M446 654Q480 666 514 654Z', cut: 'M428 652H532', a: '#9e5862', b: '#c48088' }
      : { up: 'M430 644Q480 638 530 644Z', low: 'M442 648Q480 666 518 648Z', cut: 'M424 646Q480 656 536 642', a: '#9e5862', b: '#c48088' }),
    grin: { y: 640, w: 72, h: 48, sag: 18, lip: '#9e5862', lip2: '#c48088' },
    mark: (g) => add(g,
      // Extreme nocturnal dark circles
      fill('M340 538Q396 572 448 544Q396 592 340 538Z', '#4d3b63', { opacity: 0.68 }),
      fill('M512 544Q564 572 620 538Q564 592 512 544Z', '#4d3b63', { opacity: 0.68 }),
      // Black pore-strip / nose plaster across bridge
      card('M446 536Q480 526 514 536L516 554Q480 546 444 554Z', '#222633', { x: 2, y: 4 }),
      // Black surgical face mask pulled down under chin (leaving mouth visible for teeth zoom!)
      line('M324 522L364 696M636 522L596 696', '#222633', 6),
      card('M360 688Q480 714 600 688L584 756Q480 784 376 756Z', '#222633', { x: 3, y: 7, edge: '#11131c' }),
      line('M378 716Q480 738 582 716M384 736Q480 756 576 736', '#3d4459', 3.5)
    ),
    hair: (svg, g) => {
      // Split-dyed hair! Right half charcoal, left half electric neon-mint!
      const hairD = 'M290 456C268 286 318 134 480 128C642 134 692 286 670 456L642 436C638 374 618 332 586 314C538 344 470 356 392 346C346 364 324 398 320 438Z';
      mane(svg, g, H, hairD, [
        ['M588 140C672 206 688 330 664 456H714V140Z', 0, '!dark'],
        ['M506 230C554 294 600 322 652 334', 8, 'light']
      ]);
      // Left-side neon mint split overlay clipped inside hair silhouette
      add(g, inside(svg, hairD,
        fill('M250 110H482V470H250Z', MINT),
        fill('M250 110H332V470H250Z', MINT_D, { opacity: 0.45 }),
        line('M474 230C428 296 378 326 322 340', '#a6fae0', 8),
        line('M388 190Q434 176 476 184', '#d4fff1', 5)
      ));
      locks(g, { base: MINT, dark: MINT_D, light: '#a6fae0' }, [
        [456, 224, 410, 418, 42, -14, 'base'],
        [380, 242, 330, 412, 34, -12, 'dark']
      ]);
      locks(g, H, [
        [504, 222, 528, 404, 36, 12, 'dark'],
        [578, 242, 626, 406, 34, 14, 'base']
      ]);
    },
    // Chunky CAT-EAR GAMING HEADSET worn right on top of the head!
    wear: (svg, g) => {
      // Headband arch
      add(g,
        line('M262 436C256 170 356 96 480 94C604 96 704 170 698 436', NIGHT, 34, { opacity: 0.25, transform: 'translate(5 8)' }),
        line('M262 436C256 170 356 96 480 94C604 96 704 170 698 436', '#212533', 32),
        line('M334 146C396 102 564 102 626 146', MAG, 10)
      );
      // Glowing-style opaque paper-cut CAT EARS on the headband!
      add(g,
        card('M308 176L294 64L402 124Z', '#212533', { x: 4, y: 7 }),
        fill('M322 158L312 92L376 128Z', MAG),
        card('M652 176L666 64L558 124Z', '#212533', { x: 4, y: 7 }),
        fill('M638 158L648 92L584 128Z', MAG)
      );
      // Giant earcups over ears
      add(g,
        card('M232 426Q222 496 244 566L290 554Q284 494 286 434Z', '#212533', { x: 4, y: 7 }),
        fill('M244 452H262V542H244Z', MINT),
        card('M728 426Q738 496 716 566L670 554Q676 494 674 434Z', '#212533', { x: 4, y: 7 }),
        fill('M698 452H716V542H698Z', MAG)
      );
    },
    body: (svg, g, o) => {
      add(g, card(SLOUCH_TORSO, K.base, { x: 10, y: 14, o: 0.34, edge: K.light }));
      add(g, inside(svg, SLOUCH_TORSO,
        fill('M650 896C778 960 838 1060 844 1210H704C700 1086 688 990 650 896Z', K.shade),
        // Bold cyberpunk geometric chest print (mint & magenta stripes + glitch diamond)
        fill('M140 1020H820V1052H140Z', MAG, { opacity: 0.9 }),
        fill('M140 1052H820V1068H140Z', MINT),
        card('M480 1010L538 1084L480 1158L422 1084Z', '#191626', { x: 3, y: 5 }),
        fill('M480 1034L514 1084L480 1134L446 1084Z', MINT)
      ));
      add(g, neck(S, o, 52));
      // Chunky hoodie collar + uneven neon drawstrings + 3 enamel pins
      add(g,
        card('M382 868C328 886 300 918 298 958C348 1010 426 1032 480 1066C534 1032 612 1010 662 958C660 918 632 886 578 868C554 922 520 956 480 966C440 956 406 922 382 868Z', K.light, { x: 5, y: 10 }),
        line('M432 978L422 1148', MINT, 9),
        line('M528 978L546 1086', MAG, 9),
        // Enamel pins on left chest
        oval(596, 1116, 18, 18, '#f5d042'),
        fill('M588 1110H604V1122H588Z', '#1c1f29'),
        card('M630 1102H664V1136H630Z', MAG, { x: 2, y: 4 }),
        oval(647, 1119, 7, 7, CREAM)
      );
    },
    left: NO_LEFT,
    zTeeth: { kind: 'smile', lip: '#9e5862', lip2: '#c48088' },
    zEar: { ...sideHair('short'), jaw: 'long', collar: COLLAR.hood }
  };
};

/* ============================================================================
 * 8. PRANG (ปราง — หญิงชุดกันฝนเหลืองสวมฮู้ดจ้องเขม็ง · เชื่อมกฎคืน 3)
 *    Bright yellow raincoat HOOD UP framing her pale eerie face, drenched black
 *    hair strands plastered to cheeks, unblinking huge pale-grey eyes with tiny
 *    pinpoint pupils, unnaturally wide fixed smile, reflective stripes & raindrops.
 * ============================================================================ */
const prang = () => {
  const S = TONES[3];
  const H = hairTone('#171924');
  const K = cloth('#e8b225'); // Stark vivid raincoat yellow
  const HOOD_IN = '#1a2233'; // Deep dark interior of raincoat hood
  return {
    S, H, K, torso: BASE_TORSO, neckW: 46,
    pose: 'translate(480 734) translate(-480 -700)', // Dead-straight 0° doll stare
    lean: 'translate(480 742) scale(1.07) translate(-480 -700)',
    // Pale narrow doll-like face
    face: 'M304 394C302 256 376 192 480 192C584 192 658 256 656 394C654 494 636 572 592 638C556 692 516 724 480 726C444 724 404 692 368 638C324 572 306 494 304 394Z',
    // Giant yellow raincoat hood silhouette framing the entire head!
    back: 'M208 470C196 194 314 78 480 74C646 78 764 194 752 470C758 634 736 774 686 888H274C224 774 202 634 208 470Z',
    backHair: (svg, g) => {
      // Outer bright yellow hood shell + deep dark hood shadow cavity!
      add(g,
        card('M208 470C196 194 314 78 480 74C646 78 764 194 752 470C758 634 736 774 686 888H274C224 774 202 634 208 470Z', K.base, { x: 8, y: 12, edge: K.shade }),
        // Hood rim highlight
        line('M226 446C220 208 326 104 480 100C634 104 740 208 734 446', K.light, 14),
        // Deep dark hood interior behind her head
        fill('M254 468C244 236 338 134 480 130C622 134 716 236 706 468C708 614 684 744 644 856H316C276 744 252 614 254 468Z', HOOD_IN),
        // Drenched straight black hair hanging inside the hood
        fill('M268 468C262 256 346 154 480 150C614 154 698 256 692 468L678 830H282Z', H.dark),
        line('M294 460V810M666 460V810', H.base, 9)
      );
    },
    ear: [-8, 12, 0.88],
    // Unblinking huge eerie pale-grey eyes with tiny pinpoint pupils!
    eye: {
      w: 60, h: 52, b: 40, r: 33, dx: 90, y: 496, gx: 0, lid: 0.01, lash: 2, oy: 4, iy: 8, bag: 0.55,
      pupil: 6.5, c: ['#3a404f', '#737d91', '#b8c4d4'],
      angry: { lid: 0.08, slope: -6 }
    },
    brow: {
      L: [388, 396, -2], R: [572, 396, 2],
      La: [394, 414, 12], Ra: [566, 414, -12],
      d: 'M-52 6C-30 -8 10 -12 50 -2L52 6C12 -2 -22 0 -52 6Z',
      hi: 'M-28 -2Q0 -7 32 -2'
    },
    nose: (g, s, x, y = 564, k = 1) => NOSE.button(g, s, x, y, k * 0.78),
    // Unnaturally wide fixed eerie smile
    mouth: (m, s, mood) => lips(m, s, mood === 'annoyed'
      ? { up: 'M424 646Q480 634 536 646Z', low: 'M438 650Q480 666 522 650Z', cut: 'M418 648H542', a: '#9e4452', b: '#c96f7a' }
      : { up: 'M398 632Q480 628 562 632Q480 658 398 632Z', low: 'M422 646Q480 676 538 646Z', cut: 'M386 624Q480 672 574 624', marks: 'M378 614Q372 630 382 642M582 614Q588 630 578 642', a: '#9e4452', b: '#c96f7a' }),
    grin: { y: 632, w: 88, h: 54, sag: 26, lip: '#9e4452', lip2: '#c96f7a' },
    mark: (g) => add(g,
      // Raindrops glistening on pale cheeks & forehead!
      oval(354, 558, 5, 10, '#d8f0f2', { opacity: 0.9 }),
      oval(364, 594, 4, 8, '#d8f0f2', { opacity: 0.8 }),
      oval(604, 578, 5, 11, '#d8f0f2', { opacity: 0.9 }),
      oval(592, 622, 3.5, 7, '#d8f0f2', { opacity: 0.8 })
    ),
    hair: (svg, g) => {
      // Wet flat hime-cut bangs plastered to forehead + dripping side strands
      mane(svg, g, H, 'M280 462C264 294 318 144 480 140C642 144 696 294 680 462L650 442C648 366 630 326 598 310C544 334 416 334 362 310C330 326 312 366 310 442Z', [
        ['M594 148C680 212 696 344 668 462H722V148Z', 0, '!dark'],
        ['M480 150V326M430 164L412 326M530 164L548 326', 6, 'deep'],
        ['M380 192Q480 172 580 192', 4.5, 'sheen']
      ]);
      add(g, line('M480 318V156', S.shade, 4), line('M478 316V156', S.light, 1.8));
      // Wet clinging cheek strands
      locks(g, H, [
        [292, 424, 276, 780, 30, 8, 'dark'],
        [668, 424, 684, 780, 30, -8, 'dark'],
        [334, 314, 344, 466, 14, 6, 'dark'],
        [626, 314, 616, 466, 14, -6, 'dark']
      ]);
    },
    // Front edge of the raincoat hood + raindrop pearls along the rim!
    wear: (svg, g) => {
      add(g,
        line('M254 468C244 236 338 134 480 130C622 134 716 236 706 468', K.base, 22),
        line('M254 468C244 236 338 134 480 130C622 134 716 236 706 468', K.light, 6),
        oval(246, 360, 5, 11, '#dff5f7'),
        oval(714, 340, 5, 11, '#dff5f7'),
        oval(304, 198, 4.5, 9, '#dff5f7'),
        oval(656, 208, 4.5, 9, '#dff5f7')
      );
    },
    body: (svg, g, o) => {
      // Heavy yellow raincoat poncho with high-vis reflective bands & brass snap buttons
      add(g, card(BASE_TORSO, K.base, { x: 10, y: 14, o: 0.34, edge: K.light }));
      add(g, inside(svg, BASE_TORSO,
        fill('M650 886C780 950 848 1054 856 1210H704C700 1080 688 980 650 886Z', K.shade),
        // Reflective silver safety bands across sleeves/chest
        fill('M108 1094H852V1132H108Z', '#dce7ed'),
        fill('M108 1106H852V1120H108Z', '#ffffff')
      ));
      add(g, neck(S, o, 46));
      // Raised zipped raincoat collar + uneven white hood drawstrings + metal snap buttons
      add(g,
        card('M364 852C314 872 282 910 288 958C346 1006 426 1028 480 1060C534 1028 614 1006 672 958C678 910 646 872 596 852C566 912 526 946 480 956C434 946 394 912 364 852Z', K.light, { x: 5, y: 10 }),
        line('M480 956V1210', K.deep, 7),
        // Uneven white hood cords with plastic toggles
        line('M426 944L418 1140', '#f7f4eb', 9),
        line('M534 944L542 1084', '#f7f4eb', 9),
        oval(418, 1144, 10, 10, '#2a303d'),
        oval(542, 1088, 10, 10, '#2a303d')
      );
      for (const y of [1014, 1084, 1164]) {
        add(g, oval(480, y, 12, 12, '#2d3542'), oval(478, y - 2, 4, 4, '#c4d0dc'));
      }
      // Raindrops dripping down the raincoat
      for (const [x, y] of [[330, 1030], [610, 1020], [372, 1154], [648, 1148], [260, 1064], [700, 1054]]) {
        add(g, oval(x, y, 5, 11, '#e8f7f7', { opacity: 0.85 }));
      }
    },
    left: NO_LEFT,
    zTeeth: { kind: 'smile', lip: '#9e4452', lip2: '#c96f7a' },
    zEar: { ...sideHair('long'), jaw: 'soft', collar: COLLAR.hood }
  };
};

function shadeCol(hex) {
  return hex === '#e84a86' ? '#a62658' : hex === '#9cc93b' ? '#63871c' : '#b57f1b';
}

export const T2_PIM = t2Person(pim);
export const T2_SOMCHAI = t2Person(somchai);
export const T2_FAH = t2Person(fah);
export const T2_BALL = t2Person(ball);
export const T2_MINT = t2Person(mint);
export const T2_JEK = t2Person(jek);
export const T2_GAME = t2Person(game);
export const T2_PRANG = t2Person(prang);
