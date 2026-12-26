/**
 * Tape #02 Convenience Store Ghosts — V5 "Tape #01 monsterKit.js Master-Craft" Edition.
 * Built directly with Tape #01's high-resolution procedural Paper-Cut engine (src/ui/monsterKit.js):
 *   - 960x1157 Stacked Billboard planes ([rear, body, front]) matching 390x470 store aspect ratio 1:1
 *   - 780x1000 full-bleed Jumpscares (preserveAspectRatio="xMidYMid slice") for both 'entry' and 'lethal'
 *   - Real anatomically shaded tooth()/teeth(), multi-jointed hand()/digit() with nails, wet eye()/stare(),
 *     tapered limb() hair strands, seeded torn() 3-layer paper cavities, and inside() cardstock shading.
 *   - Zero blur, zero <filter>, zero gradients — 100% Tape #01 sharpness + 4 mobile optimizations.
 *
 * Exports (100% compatible with stageRenderer.js & ghostDirector.js):
 *   TAPE2_GHOST_IDS, renderTape2GhostPlanes(id, opts), renderTape2GhostSVG(id, opts), renderTape2JumpscareSVG(id, opts)
 */
import './svgRig.js';
import {
  el, add, fill, line, oval, shade,
  NIGHT, PIT, GUM, at, inside, flesh, rng,
  smooth, limb, hand, teeth, maw, eye, stare, torn, pack
} from './monsterKit.js';

export const TAPE2_GHOST_IDS = Object.freeze([
  'freezer_voice',
  'no_chime',
  'wet_bill',
  'prev_shift'
]);

let _pal = null;
function PAL() {
  if (_pal) return _pal;
  _pal = {
    FROST: flesh('#B2C8D0'),
    PALE: flesh('#CFD7C9'),
    DROWN: flesh('#9BB5AC'),
    CLERK: flesh('#DDD5C4'),
    COAT_DARK: flesh('#1E3845'),
    UNIFORM: flesh('#205746'),
    IRIS_POOL: ['#5B7F8C', '#7B9465', '#A8752F', '#6A4A34', '#8B8FA3', '#526B7A'],
    SKIN_POOL: ['#DDAA82', '#EBC4A6', '#B08568', '#C99A78', '#9CB2AA', '#C2A3B4'].map(flesh)
  };
  return _pal;
}

function mkPlane(cls, drawFn, vb = '0 0 960 1157') {
  if (typeof document === 'undefined') {
    return `<svg class="t2-svg ${cls}" viewBox="${vb}" aria-hidden="true"></svg>`;
  }
  const svg = el('svg', { class: `t2-svg ${cls}`, viewBox: vb, 'aria-hidden': 'true' });
  drawFn(svg);
  return svg.outerHTML;
}

/** Seeded wet/frozen tapered hair strands using monsterKit.limb(). */
function hairStrands(g, ptsList, toneFn) {
  ptsList.forEach(([pts, ws], i) => {
    add(g, fill(limb(pts, ws), toneFn(i)));
  });
}

/* ============================================================================
 * 1. FREEZER_VOICE (ผีตู้แช่ — ศพแช่แข็งแนบกระจกตู้เครื่องดื่ม)
 *    Clipped cleanly to the cooler glass opening (x=39, y=231, w=315, h=561 in 960x1157).
 * ============================================================================ */
const COOLER_CLIP = 'M40 232H354V792H40Z';

function drawFreezerFace(svg, g, wild = false) {
  const S = PAL().FROST;
  const HEAD = 'M196 276C270 276 312 342 308 438C304 532 264 608 196 618C128 608 88 532 84 438C80 342 122 276 196 276Z';
  add(g,
    fill(HEAD, NIGHT, { opacity: 0.44, transform: 'translate(10 14)' }),
    fill(HEAD, S.base),
    inside(svg, HEAD,
      fill('M246 270C302 332 308 486 238 624H336V270Z', S.shade),
      fill('M102 386C106 332 138 296 184 288C144 320 124 358 120 412Z', S.light),
      oval(122, 466, 30, 18, '#7A6E99', { opacity: 0.42 }),
      oval(270, 466, 30, 18, '#7A6E99', { opacity: 0.42 }),
      line('M112 486Q126 534 148 566M280 486Q266 534 244 566', S.deep, 5, { opacity: 0.55 }),
      line('M138 336Q196 316 254 336M148 318Q196 300 244 318', S.shade, 4.5, { opacity: 0.65 })
    )
  );
  // Pressed flat nose
  add(g,
    fill('M186 436L176 474Q196 488 216 474L206 436Z', S.shade),
    oval(184, 474, 6.5, 5, PIT),
    oval(208, 474, 6.5, 5, PIT)
  );
  // Left eye: wet bloodshot wide eye (monsterKit.eye); Right eye: frost-rimmed pitch-black hollow socket
  add(g,
    eye(svg, 146, 420, 34, { S, iris: '#465D75', pupil: 0.16, size: 0.46, open: 1.08, veins: 5, seed: 19, lash: true }),
    oval(248, 420, 40, 36, S.shade),
    oval(248, 420, 33, 30, PIT),
    line('M216 418Q248 386 280 418', '#D9F2F7', 4.5),
    add(el('g', { class: 't2-pin' }), oval(248, 422, 7.5, 7.5, '#ECFCFF')),
    fill('M248 452C258 474 254 496 248 506C242 496 238 474 248 452Z', '#D9F2F7', { opacity: 0.82 })
  );
  // Frostbitten plum-blue mouth + individually shaded curved teeth (monsterKit.teeth)
  const gap = wild ? 86 : 62;
  const topY = (u) => 514 + 14 * u * u;
  const botY = (u) => 514 + gap - 18 * u * u;
  const lipPts = (f, dy) => Array.from({ length: 9 }, (_, i) => {
    const u = -1 + i / 4;
    return [196 + u * 66, f(u) + dy];
  });
  const lip = smooth([...lipPts(topY, -12), ...lipPts(botY, 12).reverse()], true);
  const hole = smooth([...lipPts(topY, 6), ...lipPts(botY, -6).reverse()], true);
  add(g, fill(lip, '#473D61'), fill(hole, PIT));
  const T = (f, dir) => (t) => {
    const u = (t * 2 - 1) * 0.88;
    return [196 + u * 58, f(u), dir > 0 ? -u * 10 : 180 + u * 10];
  };
  add(g,
    teeth(el('g'), T(topY, 1), 9, () => [14, 24], 31, 0.7),
    teeth(el('g', { class: 't2-jaw' }), T(botY, -1), 8, () => [13, 20], 37, 0.7)
  );
  // Frozen matted hair cap & wet strands plastered to cheeks
  const CAP = 'M82 414C78 308 124 256 196 256C268 256 314 308 310 414C294 358 264 334 228 346C202 318 164 330 124 358C100 374 88 394 82 414Z';
  add(g,
    fill(CAP, NIGHT, { opacity: 0.36, transform: 'translate(5 10)' }),
    fill(CAP, '#161C2B'),
    line('M124 294Q196 274 268 296', '#3A4A68', 5, { opacity: 0.6 })
  );
  hairStrands(g, [
    [[[92, 342], [78, 434], [86, 540], [98, 622]], [14, 15, 11, 3]],
    [[[300, 342], [314, 434], [306, 540], [294, 622]], [14, 15, 11, 3]],
    [[[132, 326], [122, 396], [130, 456]], [9, 7, 2]],
    [[[260, 324], [270, 392], [262, 448]], [8, 6, 2]]
  ], (i) => (i % 2 ? '#111622' : '#1E273B'));
}

function freezerVoicePlanes() {
  const rear = mkPlane('t2-ghost-rear', (svg) => {
    const g = inside(svg, COOLER_CLIP);
    add(g,
      fill(COOLER_CLIP, '#06101B'),
      fill('M32 796C40 676 102 612 196 608C290 612 352 676 360 796Z', '#152536'),
      fill('M62 368C58 258 334 258 330 368C342 500 334 620 318 720H74C58 620 50 500 62 368Z', '#111724')
    );
    add(svg, g);
  });

  const body = mkPlane('t2-ghost-body', (svg) => {
    const { FROST } = PAL();
    const g = inside(svg, COOLER_CLIP);
    const tw = el('g', { class: 't2-twitch' });
    add(tw, fill('M164 590H228V676H164Z', FROST.shade));
    drawFreezerFace(svg, tw, false);
    add(g, tw);
    // Two real multi-jointed frostbitten hands pressed flat against the cooler glass!
    add(g,
      hand(FROST, { x: 102, y: 744, rot: 8, s: 0.42, w: 23, seed: 11, pads: true }),
      hand(FROST, { x: 290, y: 744, rot: -8, s: 0.42, flip: -1, w: 23, seed: 17, pads: true })
    );
    add(svg, g);
  });

  const front = mkPlane('t2-ghost-front', (svg) => {
    add(svg,
      fill('M40 232H354V294C306 270 250 306 196 284C138 262 90 302 40 286Z', '#D9F2F7', { opacity: 0.3 }),
      fill('M40 792H354V732C298 758 248 716 196 742C136 766 90 726 40 744Z', '#D9F2F7', { opacity: 0.24 }),
      oval(196, 540, 74, 52, '#E8F9FC', { opacity: 0.2 }),
      line('M378 456Q408 442 432 428M382 506H446M378 556Q408 570 432 584', '#E4F2D5', 8)
    );
  });

  return [rear, body, front];
}

/* ============================================================================
 * 2. NO_CHIME (ไร้เสียงติ๊งหน่อง — ชายร่างสูงคอบิด 13° ยิ้มฉีก + นิ้วข้อเกินเกาะเคาน์เตอร์)
 *    Full Tape #01 grinHead + stare + teeth + 6-fingered extra-jointed hand() craft!
 * ============================================================================ */
function drawNoChimeHead(svg, g, wild = false) {
  const S = PAL().PALE;
  // Back hair + crisp ears
  add(g,
    fill('M272 346C260 132 350 64 480 64C610 64 700 132 688 346Z', '#151A26'),
    oval(286, 396, 30, 56, S.base), oval(284, 396, 15, 36, S.shade),
    oval(674, 396, 30, 56, S.shade), oval(676, 396, 15, 36, S.deep)
  );
  const HEAD = 'M480 104C608 104 676 184 670 356C666 508 606 654 480 676C354 654 294 508 290 356C284 184 352 104 480 104Z';
  add(g,
    fill(HEAD, NIGHT, { opacity: 0.42, transform: 'translate(14 20)' }),
    fill(HEAD, S.base),
    inside(svg, HEAD,
      fill('M574 96C664 210 666 476 544 686H716V96Z', S.shade),
      fill('M318 296C322 198 370 136 442 120C384 168 358 232 354 322Z', S.light),
      line('M366 220Q480 184 594 220M382 194Q480 164 578 194', S.shade, 7, { opacity: 0.7 }),
      line('M326 444Q346 518 386 566M634 444Q614 518 574 566', S.deep, 6, { opacity: 0.55 })
    )
  );
  // Neat side-parted hair with cast shadow on forehead
  const HAIR = 'M274 334C264 148 346 72 480 72C614 72 696 148 686 334C662 254 622 204 568 186C504 228 408 234 332 204C302 236 284 282 274 334Z';
  add(g,
    fill(HAIR, NIGHT, { opacity: 0.36, transform: 'translate(8 14)' }),
    fill(HAIR, '#1B2130'),
    line('M364 136Q480 106 592 142', '#3A4661', 8, { opacity: 0.6 })
  );
  // Raised arched brows + Tape #01 lidless stare() eyes with pinpoint pupils
  add(g,
    line('M338 286Q394 248 446 280', '#1B2130', 11),
    line('M514 280Q566 242 622 276', '#1B2130', 11),
    stare(396, 350, wild ? 54 : 46, S, { pin: wild ? 0.08 : 0.11, look: [0.08, 0.12] }),
    stare(566, 342, wild ? 58 : 50, S, { pin: wild ? 0.07 : 0.1, look: [-0.08, 0.12] })
  );
  // Sharp curved nose
  add(g,
    fill('M470 364L456 438Q480 456 504 438L490 364Z', S.shade),
    line('M476 364L470 434', S.light, 5, { opacity: 0.75 }),
    oval(468, 438, 7.5, 5.5, PIT),
    oval(494, 438, 7.5, 5.5, PIT)
  );
  // Stretched-too-wide frozen smile + 15 upper / 14 lower shaded curved human teeth!
  const gap = wild ? 168 : 114;
  const topY = (u) => 514 - 46 * u * u;
  const botY = (u) => 514 + gap - (46 + gap * 0.42) * u * u;
  const pts = (f, k = 1, dy = 0) => Array.from({ length: 11 }, (_, i) => {
    const u = (-1 + i / 5) * k;
    return [480 + u * 164, f(u) + dy];
  });
  const lip = smooth([...pts(topY, 1.04, -18), ...pts(botY, 1.04, 20).reverse()], true);
  const gums = smooth([...pts(topY, 1, -5), ...pts(botY, 1, 6).reverse()], true);
  const hole = smooth([...pts(topY, 0.94, 14), ...pts(botY, 0.94, -12).reverse()], true);
  add(g,
    fill(lip, NIGHT, { opacity: 0.34, transform: 'translate(5 10)' }),
    fill(lip, S.shade),
    fill(gums, GUM),
    fill(hole, PIT)
  );
  const size = (t) => { const u = Math.abs(t * 2 - 1); return [24 * (1 - u * 0.34), (wild ? 54 : 42) * (1 - u * 0.42)]; };
  const T = (f, dir) => (t) => {
    const u = (t * 2 - 1) * 0.92;
    const sl = (f(u + 0.01) - f(u - 0.01)) / (0.02 * 164);
    return [480 + u * 164, f(u), Math.atan(sl) * 180 / Math.PI * 0.75 + (dir > 0 ? 0 : 180)];
  };
  add(g,
    teeth(el('g', { class: 't2-jaw' }), T(botY, -1), 14, size, 23, 0.8),
    teeth(el('g'), T(topY, 1), 15, size, 11, 0.8)
  );
}

function noChimePlanes() {
  const rear = mkPlane('t2-ghost-rear', (svg) => {
    const BODY = 'M58 1080C72 778 188 656 480 636C772 656 888 778 902 1080Z';
    add(svg,
      fill(BODY, NIGHT, { opacity: 0.45, transform: 'translate(14 18)' }),
      fill(BODY, '#18212E'),
      fill('M680 662C826 724 888 854 902 1080H720C720 906 710 768 680 662Z', '#0E141E'),
      fill('M352 644L480 832L608 644Z', '#DAE0D4'),
      fill('M324 656L438 836L480 780L376 638Z', '#263345'),
      fill('M636 656L522 836L480 780L584 638Z', '#1E2938')
    );
  });

  const body = mkPlane('t2-ghost-body', (svg) => {
    const { PALE } = PAL();
    const tw = el('g', { class: 't2-twitch' });
    // Elongated taut neck with tendons
    add(tw,
      fill('M414 510H546L566 734C566 762 394 762 394 734Z', PALE.shade),
      line('M444 548Q436 640 426 720M480 554V728M516 548Q524 640 534 720', PALE.light, 11, { opacity: 0.55 }),
      line('M460 562Q456 644 450 714M500 562Q504 644 510 714', PALE.deep, 5, { opacity: 0.65 })
    );
    const headG = at('rotate(12 480 420)');
    drawNoChimeHead(svg, headG, false);
    add(tw, headG);
    add(svg, tw);
  });

  const front = mkPlane('t2-ghost-front', (svg) => {
    const { PALE } = PAL();
    const six = [
      [-86, -24, -34, 240], [-56, -54, -18, 300], [-20, -72, -6, 336],
      [18, -74, 5, 344], [54, -56, 17, 306], [84, -26, 30, 248]
    ];
    add(svg,
      fill('M0 0H960V1157H0ZM42 42V884H918V42Z', NIGHT, { 'fill-rule': 'evenodd', opacity: 0.44 }),
      // Two 6-fingered extra-jointed hands (joints: 5!) gripping the convenience store counter edge!
      hand(PALE, { x: 224, y: 928, rot: 4, s: 0.68, fingers: six, thumb: false, w: 20, seed: 41, joints: 5 }),
      hand(PALE, { x: 736, y: 928, rot: -4, s: 0.68, flip: -1, fingers: six, thumb: false, w: 20, seed: 47, joints: 5 })
    );
  });

  return [rear, body, front];
}

/* ============================================================================
 * 3. WET_BILL (แบงก์เปียก — ร่างจมน้ำในชุดกันฝนดำ ตาขุ่นขาว มือเหี่ยวยื่นแบงก์หยดน้ำ)
 *    Uses monsterKit.inside() raincoat folds, limb() wet hair, wet eye(), teeth(), & real hand()!
 * ============================================================================ */
function drawWetBillFace(svg, g, wild = false) {
  const S = PAL().DROWN;
  const FACE = 'M480 202C582 202 646 276 642 400C638 524 584 614 480 628C376 614 322 524 318 400C314 276 378 202 480 202Z';
  add(g,
    fill(FACE, NIGHT, { opacity: 0.46, transform: 'translate(10 16)' }),
    fill(FACE, S.base),
    inside(svg, FACE,
      fill('M312 346C326 232 390 202 480 202C570 202 634 232 648 346C586 286 374 286 312 346Z', S.deep, { opacity: 0.64 }),
      fill('M574 218C636 288 642 476 544 632H682V218Z', S.shade, { opacity: 0.72 }),
      line('M352 406Q372 476 360 544M608 406Q588 476 600 544', S.deep, 6, { opacity: 0.52 })
    )
  );
  // Milky drowned eyes with crimson veins (monsterKit.eye)
  add(g,
    eye(svg, 404, 392, 48, { S, iris: '#A6C2BA', pupil: 0.14, size: 0.42, open: 0.96, veins: 6, seed: 53, tone: '#E0EFE9' }),
    eye(svg, 556, 392, 48, { S, iris: '#A6C2BA', pupil: 0.14, size: 0.42, open: 0.96, veins: 6, seed: 59, tone: '#E0EFE9' })
  );
  // Drowned nose + parted blue-black lips + teeth
  add(g,
    fill('M470 426L460 472Q480 486 500 472L490 426Z', S.shade),
    oval(469, 472, 6, 4.5, PIT), oval(491, 472, 6, 4.5, PIT)
  );
  const gap = wild ? 94 : 54;
  const topY = (u) => 518 + 12 * u * u;
  const botY = (u) => 518 + gap - 14 * u * u;
  const pts = (f, dy) => Array.from({ length: 9 }, (_, i) => {
    const u = -1 + i / 4;
    return [480 + u * 86, f(u) + dy];
  });
  add(g,
    fill(smooth([...pts(topY, -12), ...pts(botY, 12).reverse()], true), '#2D394C'),
    fill(smooth([...pts(topY, 6), ...pts(botY, -6).reverse()], true), PIT)
  );
  const T = (f, dir) => (t) => { const u = (t * 2 - 1) * 0.86; return [480 + u * 74, f(u), dir > 0 ? -u * 8 : 180 + u * 8]; };
  add(g,
    teeth(el('g'), T(topY, 1), 8, () => [18, 24], 61, 0.7),
    teeth(el('g', { class: 't2-jaw' }), T(botY, -1), 7, () => [17, 18], 67, 0.7)
  );
  // Tapered wet black hair clumps plastered over forehead & cheeks (monsterKit.limb)
  const q = rng(83);
  for (let i = 0; i < 8; i++) {
    const x = 338 + i * 40;
    const len = 180 + (i === 0 || i === 7 ? 190 : q() * 90);
    const bend = (q() - 0.5) * 28;
    add(g, fill(limb([[x, 206], [x + bend * 0.4, 206 + len * 0.45], [x + bend, 206 + len]], [18, 13, 3]), i % 2 ? '#0E141D' : '#18212E'));
  }
}

function wetBillPlanes() {
  const rear = mkPlane('t2-ghost-rear', (svg) => {
    const C = PAL().COAT_DARK;
    const COAT = 'M86 1080C102 740 236 608 480 596C724 608 858 740 874 1080Z';
    const HOOD = 'M480 120C676 120 778 278 762 518C754 606 734 654 700 680H260C226 654 206 606 198 518C182 278 284 120 480 120Z';
    const CAVITY = 'M480 186C626 186 704 316 694 522C690 584 676 626 656 648H304C284 626 270 584 266 522C256 316 334 186 480 186Z';
    add(svg,
      fill(COAT, NIGHT, { opacity: 0.48, transform: 'translate(14 20)' }),
      fill(COAT, C.base),
      inside(svg, COAT,
        fill('M668 620C806 690 858 840 874 1080H688C690 886 686 730 668 620Z', C.shade),
        line('M162 960Q206 760 326 656', C.light, 10, { opacity: 0.5 })
      ),
      fill(HOOD, NIGHT, { opacity: 0.48, transform: 'translate(12 18)' }),
      fill(HOOD, C.base),
      inside(svg, HOOD,
        fill('M600 112C740 270 750 540 626 692H800V112Z', C.shade),
        line('M258 340C284 228 352 162 444 142', C.light, 14, { opacity: 0.55 })
      ),
      fill(CAVITY, PIT)
    );
  });

  const body = mkPlane('t2-ghost-body', (svg) => {
    const { DROWN, COAT_DARK } = PAL();
    const tw = el('g', { class: 't2-twitch' });
    add(tw, fill('M422 574H538V680H422Z', DROWN.shade));
    drawWetBillFace(svg, tw, false);
    add(tw, line('M404 612Q396 712 404 780M556 612Q564 712 556 780', COAT_DARK.light, 9));
    add(svg, tw);
  });

  const front = mkPlane('t2-ghost-front', (svg) => {
    const { DROWN } = PAL();
    // Real waterlogged Paper-Cut hand reaching over the counter with a soggy banknote!
    const BILL = 'M524 726L756 684L784 812L552 854Z';
    add(svg,
      fill(BILL, NIGHT, { opacity: 0.45, transform: 'translate(10 14)' }),
      fill(BILL, '#547D6E'),
      fill('M552 748L728 716L748 790L572 822Z', '#395C50'),
      oval(650, 768, 24, 24, '#243D35'),
      hand(DROWN, { x: 438, y: 816, rot: 74, s: 0.54, w: 24, seed: 71 }),
      // Opaque teardrop water drops
      fill('M600 852C612 878 612 904 600 910C588 904 588 878 600 852Z', '#B4DCD4', { opacity: 0.85 }),
      fill('M708 832C720 860 720 888 708 894C696 888 696 860 708 832Z', '#B4DCD4', { opacity: 0.85 }),
      fill('M480 578C490 604 490 628 480 634C470 628 470 604 480 578Z', '#B4DCD4', { opacity: 0.82 })
    );
  });

  return [rear, body, front];
}

/* ============================================================================
 * 4. PREV_SHIFT (พนักงานกะก่อน — ชุดร้านเดียวกัน + หน้าฉีก torn() 3 ชั้น + ฝูงตา pack() + eye())
 *    True Tape #01 monsterKit.torn() + pack() + eye() + teeth() signature masterpiece!
 * ============================================================================ */
function drawPrevShiftHead(svg, g, wild = false) {
  const { CLERK: S, SKIN_POOL, IRIS_POOL } = PAL();
  add(g,
    fill('M272 356C260 144 348 80 480 80C612 80 700 144 688 356Z', '#191E2C'),
    oval(286, 404, 28, 52, S.base), oval(674, 404, 28, 52, S.shade)
  );
  const HEAD = 'M480 128C602 128 672 204 666 368C662 508 604 636 480 652C356 636 298 508 294 368C288 204 358 128 480 128Z';
  add(g,
    fill(HEAD, NIGHT, { opacity: 0.44, transform: 'translate(14 20)' }),
    fill(HEAD, S.base),
    inside(svg, HEAD, fill('M580 120C660 226 662 468 548 660H712V120Z', S.shade))
  );
  const HAIR = 'M274 346C264 156 346 86 480 86C614 86 696 156 686 346C660 272 618 226 562 208C498 250 404 252 332 220C304 250 284 294 274 346Z';
  add(g,
    fill(HAIR, NIGHT, { opacity: 0.36, transform: 'translate(8 14)' }),
    fill(HAIR, '#1B2130'),
    line('M364 148Q480 120 594 152', '#3B4661', 8, { opacity: 0.55 })
  );

  // 3-LAYER SEEDED RIPPED PAPER CAVITY (monsterKit.torn)
  const rOuter = wild ? [194, 224] : [168, 186];
  const rMid = wild ? [178, 206] : [152, 168];
  const rInner = wild ? [164, 190] : [138, 154];
  const cy = wild ? 430 : 418;
  const outerD = torn(480, cy, rOuter[0], rOuter[1], 28, 0.09, 41);
  const midD = torn(480, cy, rMid[0], rMid[1], 28, 0.09, 41);
  const innerD = torn(480, cy, rInner[0], rInner[1], 28, 0.09, 41);
  add(g,
    fill(outerD, NIGHT, { opacity: 0.42, transform: 'translate(6 10)' }),
    fill(outerD, '#F6F0DF'),
    fill(midD, '#BCB199'),
    fill(innerD, PIT)
  );

  // Greedy circle-packed wet human eyes (monsterKit.pack + eye!) staring out of the upper tear!
  const inUpperTear = (x, y, r) => ((x - 480) / (rInner[0] - r * 0.85)) ** 2 + ((y - (cy - 44)) / (rInner[1] * 0.58 - r * 0.85)) ** 2 < 1;
  const eyeList = pack(91, 320, [330, cy - 170, 300, 210], [46, 36, 28, 22], inUpperTear);
  eyeList.forEach(([x, y, r], i) => {
    const q = rng(i * 67 + 13);
    add(g, eye(svg, x, y, r, {
      S: SKIN_POOL[i % SKIN_POOL.length],
      iris: IRIS_POOL[i % IRIS_POOL.length],
      open: 1.06,
      look: [((480 - x) / 260) * 0.5, 0.15],
      rot: Math.round((q() - 0.5) * 30),
      seed: i + 17,
      veins: 4,
      pupil: 0.16,
      size: 0.48
    }));
  });

  // Floating shaded human grin inside bottom of the torn paper void!
  const my = cy + (wild ? 96 : 82);
  const topY = (u) => my - 22 * u * u;
  const botY = (u) => my + (wild ? 88 : 66) - 34 * u * u;
  const pts = (f, dy) => Array.from({ length: 9 }, (_, i) => {
    const u = -1 + i / 4;
    return [480 + u * 108, f(u) + dy];
  });
  add(g,
    fill(smooth([...pts(topY, -10), ...pts(botY, 10).reverse()], true), GUM),
    fill(smooth([...pts(topY, 8), ...pts(botY, -8).reverse()], true), PIT)
  );
  const T = (f, dir) => (t) => { const u = (t * 2 - 1) * 0.9; return [480 + u * 98, f(u), dir > 0 ? -u * 12 : 180 + u * 12]; };
  add(g,
    teeth(el('g'), T(topY, 1), 10, () => [20, 30], 73, 0.8),
    teeth(el('g', { class: 't2-jaw' }), T(botY, -1), 9, () => [19, 24], 79, 0.8)
  );
}

function prevShiftPlanes() {
  const rear = mkPlane('t2-ghost-rear', (svg) => {
    const U = PAL().UNIFORM;
    const BODY = 'M112 1080C124 756 250 634 480 622C710 634 836 756 848 1080Z';
    add(svg,
      fill(BODY, NIGHT, { opacity: 0.45, transform: 'translate(14 18)' }),
      fill(BODY, U.base),
      inside(svg, BODY,
        fill('M672 652C792 718 836 848 848 1080H690C690 900 686 762 672 652Z', U.shade),
        fill('M100 798H860V838H100Z', '#CE433B'),
        fill('M100 838H860V858H100Z', '#F5EDD9')
      ),
      fill('M368 626L480 784L592 626Z', '#EBE3CF'),
      fill('M334 642L448 806L480 756L376 620Z', '#B5362E'),
      fill('M626 642L512 806L480 756L584 620Z', '#992B24'),
      // Scratched-out store nametag
      at('rotate(4 630 912)',
        fill('M556 876H704V946H556Z', NIGHT, { opacity: 0.36, transform: 'translate(6 10)' }),
        fill('M556 876H704V946H556Z', '#F5EDD9'),
        line('M574 898L684 926M574 926L684 896M594 912H670', '#1E2436', 8)
      )
    );
  });

  const body = mkPlane('t2-ghost-body', (svg) => {
    const { CLERK } = PAL();
    const tw = el('g', { class: 't2-twitch' });
    add(tw, fill('M418 548H542V664C542 688 418 688 418 664Z', CLERK.shade));
    drawPrevShiftHead(svg, tw, false);
    add(svg, tw);
  });

  const front = mkPlane('t2-ghost-front', (svg) => {
    add(svg,
      fill('M0 416H960V428H0Z', '#D94E45', { opacity: 0.48 }),
      fill('M0 758H960V766H0Z', '#D94E45', { opacity: 0.34 })
    );
  });

  return [rear, body, front];
}

const BUILDERS = {
  freezer_voice: freezerVoicePlanes,
  no_chime: noChimePlanes,
  wet_bill: wetBillPlanes,
  prev_shift: prevShiftPlanes
};

/**
 * Returns 3 Stacked Billboard SVG plane strings: [rearPlane, bodyPlane, frontPlane].
 * Plug directly into stageRenderer.buildLayeredBillboardStack(3, progress).
 */
export function renderTape2GhostPlanes(ghostId, opts = {}) {
  const fn = BUILDERS[ghostId] || BUILDERS.no_chime;
  const planes = fn(opts);
  if (opts.phase === 'OMEN') {
    return [planes[0], planes[1], ''];
  }
  return planes;
}

/**
 * Convenience single-container HTML with 3 stacked billboard layers.
 * Supports opts.backlit (Silhouette Dread mode under cooler backlight).
 */
export function renderTape2GhostSVG(ghostId, opts = {}) {
  const planes = renderTape2GhostPlanes(ghostId, opts);
  const cls = opts.backlit ? ' t2-ghost-backlit' : '';
  return planes
    .map((svg, idx) => (svg ? `<div class="t2-bb-plane t2-bb-${idx}${cls}">${svg}</div>` : ''))
    .join('');
}

/* ============================================================================
 * FULL-SCREEN TAPE #01-GRADE JUMPSCARE ART (780 x 1000, preserveAspectRatio="xMidYMid slice")
 *   variant: 'entry'  (SHOCK_AMBUSH ~0.75s)
 *   variant: 'lethal' (JUMPSCARE_BREACH ~1.4s — extreme macro + shattered lens crack)
 * ============================================================================ */

function drawScareCore(svg, id, isEntry) {
  const { FROST, COAT_DARK, UNIFORM } = PAL();
  const g = el('g', { class: `t2-scare-lunge t2-lunge-${isEntry ? 'entry' : 'lethal'}` });
  const scale = isEntry ? 0.96 : 1.15;
  const wrapG = at(`translate(390 500) scale(${scale}) translate(-390 -500)`);

  if (id === 'freezer_voice') {
    add(svg, fill('M0 0H780V1000H0Z', '#06101B'));
    const f = at('translate(390 480) scale(2.15) translate(-196 -446)');
    drawFreezerFace(svg, f, !isEntry);
    add(wrapG, f,
      hand(FROST, { x: 102, y: 904, rot: 14, s: 0.92, w: 24, seed: 11, pads: true }),
      hand(FROST, { x: 678, y: 904, rot: -14, s: 0.92, flip: -1, w: 24, seed: 17, pads: true })
    );
    add(g, wrapG,
      fill('M0 0H780V104C620 56 500 124 390 86C260 44 140 116 0 92Z', '#D9F2F7', { opacity: 0.28 })
    );
  } else if (id === 'no_chime') {
    add(svg, fill('M0 0H780V1000H0Z', PIT));
    const tilt = isEntry ? 8 : -6;
    const h = at(`translate(390 490) rotate(${tilt}) scale(1.48) translate(-480 -392)`);
    drawNoChimeHead(svg, h, !isEntry);
    add(wrapG, h);
    add(g, wrapG);
  } else if (id === 'wet_bill') {
    add(svg, fill('M0 0H780V1000H0Z', '#060D14'));
    const C = COAT_DARK;
    add(wrapG,
      fill('M-60 1020C-84 260 80 10 390 8C700 10 864 260 840 1020Z', C.base),
      line('M-16 1000C-36 286 112 52 390 48C668 52 816 286 796 1000', C.light, 22),
      fill('M56 980C40 310 148 98 390 94C632 98 740 310 724 980Z', PIT)
    );
    const w = at('translate(390 500) scale(1.62) translate(-480 -418)');
    drawWetBillFace(svg, w, !isEntry);
    add(wrapG, w,
      fill('M226 680C244 720 244 762 226 770C208 762 208 720 226 680Z', '#B4DCD4', { opacity: 0.85 }),
      fill('M556 672C574 712 574 754 556 762C538 754 538 712 556 672Z', '#B4DCD4', { opacity: 0.85 })
    );
    add(g, wrapG);
  } else {
    // prev_shift: extreme macro torn-paper cavity + giant staring eyes & maw
    add(svg, fill('M0 0H780V1000H0Z', PIT));
    const p = at('translate(390 510) scale(1.52) translate(-480 -410)');
    add(p,
      fill('M112 960C124 720 250 634 480 622C710 634 836 720 848 960Z', UNIFORM.base),
      fill('M368 626L480 760L592 626Z', '#EBE3CF'),
      fill('M334 642L448 784L480 740L376 620Z', '#B5362E'),
      fill('M626 642L512 784L480 740L584 620Z', '#992B24')
    );
    drawPrevShiftHead(svg, p, !isEntry);
    add(wrapG, p);
    add(g, wrapG);
  }
  add(svg, g);
}

/**
 * Full-screen Tape #01-grade Jumpscare SVG (780x1000, edge-to-edge slice) with 2 tiers:
 * - variant: 'entry'  (SHOCK_AMBUSH / opening_jumpscare_strobe)
 * - variant: 'lethal' (JUMPSCARE_BREACH / jumpscare_camera_crack)
 */
export function renderTape2JumpscareSVG(ghostId = 'no_chime', opts = {}) {
  const variant = opts?.variant === 'entry' ? 'entry' : 'lethal';
  const isEntry = variant === 'entry';
  const id = BUILDERS[ghostId] ? ghostId : 'no_chime';

  if (typeof document === 'undefined') {
    return `<svg class="t2-scare-svg t2-scare-${variant}" data-ghost="${id}" data-variant="${variant}" viewBox="0 0 780 1000" preserveAspectRatio="xMidYMid slice" aria-hidden="true"></svg>`;
  }

  const svg = el('svg', {
    class: `t2-scare-svg t2-scare-${variant}`,
    'data-ghost': id,
    'data-variant': variant,
    viewBox: '0 0 780 1000',
    preserveAspectRatio: 'xMidYMid slice',
    'aria-hidden': 'true'
  });

  drawScareCore(svg, id, isEntry);

  // Paper-Break Split-Sheet Overlay: normal pale cardstock face rips apart left/right mid-lunge!
  add(svg,
    fill('M0 0H402L364 190L416 370L356 580L408 790L376 1000H0Z', '#DDD5C4', { class: 't2-paper-tear-l' }),
    fill('M780 0H402L364 190L416 370L356 580L408 790L376 1000H780Z', '#C7BFA9', { class: 't2-paper-tear-r' })
  );

  if (isEntry) {
    add(svg,
      fill('M0 182H780V194H0Z', '#E8F0E6', { opacity: 0.48 }),
      fill('M0 742H780V750H0Z', '#D94E45', { opacity: 0.58 }),
      line('M36 36H120M36 36V120M744 36H660M744 36V120M36 964H120M36 964V880M744 964H660M744 964V880', '#E4F2D5', 7, { opacity: 0.72 }),
      el('text', { x: 56, y: 92, fill: '#D94E45', 'font-family': 'monospace', 'font-size': 30, 'font-weight': 700 }, '! CAM-02 SIGNAL SPIKE')
    );
  } else {
    add(svg,
      line('M624 126L390 286L148 360L24 464M624 126L556 472L472 736L390 976M624 126L772 316M624 126L352 58M390 286L252 148M390 286L548 332L768 426M556 472L772 594M148 360L36 252', '#E4F2D5', 7, { opacity: 0.9 }),
      line('M624 126L390 286L148 360M624 126L556 472L472 736', PIT, 3, { opacity: 0.8 }),
      fill('M0 272H780V286H0Z', '#D94E45', { class: 't2-misprint-bar', opacity: 0.62 }),
      fill('M0 780H780V790H0Z', '#5A8F7B', { class: 't2-misprint-bar', opacity: 0.44 }),
      // 2-frame B&W negative shock flash overlay (CSS steps(1), respects reduced-motion)
      fill('M0 0H780V1000H0Z', '#F4F7F2', { class: 't2-scare-neg-flash' })
    );
  }

  return svg.outerHTML;
}
