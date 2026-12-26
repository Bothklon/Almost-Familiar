/**
 * Tape #02 Convenience Store Paper-Cut SVG Scene Art — V2 "Tape #01 Sheet-Craft Parity" Edition.
 * Built with the exact same multi-depth cardstock sheet() recipe as src/ui/sceneArt.js:
 *   - Hard stepped cast shadows, cut-paper thickness edge, lit top rim (#FFF8EB)
 *   - Zero blur, zero <filter>, zero gradients — 100% crisp mobile Paper-Cut craft
 *   - Compatible with src/tape2/stageRenderer.js STAGE_LAYERS: backdrop | lighting | tray | pos | fx
 */

const FONT = '"Noto Sans Thai","Leelawadee UI",Thonburi,sans-serif';
const NIGHT = '#0B1222';
const INK = '#1B2136';
const CREAM = '#F4ECD8';
const RIM = '#FFF8EB';

const CAST = {
  0: [],
  1: [[2, 3, 0.22]],
  2: [[2, 3, 0.28], [5, 7, 0.14]],
  3: [[3, 4, 0.32], [7, 9, 0.18], [12, 15, 0.09]]
};

function esc(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function shade(hex, k) {
  if (!/^#[0-9a-f]{6}$/i.test(hex || '')) return INK;
  return `#${[1, 3, 5]
    .map((i) => Math.max(0, Math.min(255, Math.round(parseInt(hex.slice(i, i + 2), 16) * k)))
      .toString(16)
      .padStart(2, '0'))
    .join('')}`;
}

const box = (x, y, w, h) => `M${x} ${y}H${x + w}V${y + h}H${x}Z`;

/** Exact Tape #01 sceneArt.js sheet() recipe as pure SVG string (works in Browser & Node). */
function sheet(d, color, { depth = 1, edge = 0, rim = 0.35, rule = '' } = {}) {
  const fr = rule ? ` fill-rule="${rule}"` : '';
  let out = '';
  for (const [x, y, o] of CAST[depth] || CAST[1]) {
    out += `<path d="${d}" fill="${NIGHT}" opacity="${o}" transform="translate(${x} ${y})"${fr}/>`;
  }
  if (edge) {
    out += `<path d="${d}" fill="${shade(color, 0.68)}" transform="translate(0 ${edge})"${fr}/>`;
  }
  out += `<path d="${d}" fill="${color}"${fr}/>`;
  if (rim > 0) {
    out += `<path d="${d}" fill="none" stroke="${RIM}" stroke-width="1.1" opacity="${rim}"${fr}/>`;
  }
  return out;
}

/**
 * 1. STATIC BAKED BACKDROP LAYER (Zero-Rebake via createStaticLayerCache)
 * Key recommendation: `${blackout ? 'dark' : 'lit'}:${coolerLightOn ? 'coolOn' : 'coolOff'}:s${outsideStalker||0}:h${coolerHandprint?1:0}`
 * Supports Peripheral Horror:
 *   - outsideStalker: 0 | 1 | 2 | 3 (dark figure outside storefront glass creeping closer)
 *   - coolerHandprint: boolean (pale frost handprint on cooler glass)
 *   - coolerBacklight: boolean (pitch-black store except eerie green cooler backlight)
 */
export function renderStoreBackdropSVG(opts = {}) {
  const coolerBacklight = Boolean(opts.coolerBacklight);
  const dark = Boolean(opts.blackout) || coolerBacklight;
  const coolOn = coolerBacklight ? true : (opts.coolerLightOn !== false && !dark);
  const stalkerStage = Math.max(0, Math.min(3, Number(opts.outsideStalker) || 0));
  const coolerHandprint = Boolean(opts.coolerHandprint);

  // Cooler drinks: varied bottle/can silhouettes with caps & paper labels
  const bottles = [];
  const palette = ['#3e8a72', '#c85b42', '#d9b24c', '#4c7ca8', '#b8423e', '#6f8c56'];
  for (let row = 0; row < 4; row += 1) {
    const y = 148 + row * 45;
    // Wire shelf with thickness edge & cast shadow
    bottles.push(sheet(box(20, y, 124, 5), coolOn ? '#6d8a94' : '#1e2c34', { depth: 1, edge: 2, rim: coolOn ? 0.35 : 0.08 }));
    for (let b = 0; b < 6; b += 1) {
      const x = 25 + b * 19.5;
      const isCan = (b + row) % 3 === 1;
      const h = isCan ? 21 : 27;
      const col = coolOn ? palette[(b + row * 2) % palette.length] : '#131f28';
      const capCol = coolOn ? CREAM : '#1e2c36';
      if (isCan) {
        bottles.push(
          `<path d="M${x} ${y - h}H${x + 12}V${y}H${x}Z" fill="${col}"/>`,
          `<path d="M${x + 8} ${y - h}H${x + 12}V${y}H${x + 8}Z" fill="${shade(col, 0.72)}"/>`,
          `<rect x="${x + 1}" y="${y - h - 2}" width="10" height="2.5" fill="${coolOn ? '#c4d2d6' : '#1c2933'}"/>`,
          `<rect x="${x + 1.5}" y="${y - 13}" width="9" height="6" fill="${coolOn ? CREAM : '#1d2b36'}" opacity="${coolOn ? '0.88' : '0.4'}"/>`
        );
      } else {
        bottles.push(
          `<path d="M${x + 3.5} ${y - h - 4}H${x + 8.5}V${y - h}L${x + 11.5} ${y - h + 6}V${y}H${x + 0.5}V${y - h + 6}L${x + 3.5} ${y - h}Z" fill="${col}"/>`,
          `<path d="M${x + 7.5} ${y - h}L${x + 11.5} ${y - h + 6}V${y}H${x + 7.5}Z" fill="${shade(col, 0.72)}"/>`,
          `<rect x="${x + 3}" y="${y - h - 6}" width="6" height="3" fill="${capCol}"/>`,
          `<rect x="${x + 1}" y="${y - 15}" width="10" height="8" fill="${coolOn ? CREAM : '#1d2b36'}" opacity="${coolOn ? '0.9' : '0.38'}"/>`,
          `<rect x="${x + 2.5}" y="${y - 12.5}" width="7" height="2.5" fill="${coolOn ? shade(col, 0.6) : '#121b24'}"/>`
        );
      }
    }
  }

  // Right snack & cup-noodle shelves with price tag rails
  const snacks = [];
  const snackCols = ['#c95542', '#d69d3a', '#487d68', '#546b99', '#a64d68'];
  for (let r = 0; r < 4; r += 1) {
    const y = 138 + r * 47;
    snacks.push(sheet(box(304, y, 78, 6), dark ? '#1c2533' : '#58697c', { depth: 1, edge: 2, rim: dark ? 0.08 : 0.35 }));
    // Price tag strip
    if (!dark) {
      snacks.push(
        `<rect x="310" y="${y + 1}" width="16" height="4" fill="#f0d26e"/>`,
        `<rect x="334" y="${y + 1}" width="16" height="4" fill="#f0d26e"/>`,
        `<rect x="358" y="${y + 1}" width="16" height="4" fill="#f0d26e"/>`
      );
    }
    for (let p = 0; p < 3; p += 1) {
      const x = 308 + p * 24;
      const col = dark ? '#141c28' : snackCols[(r * 2 + p) % snackCols.length];
      if (r === 2) {
        // Cup noodles trapezoid
        snacks.push(
          `<path d="M${x + 1} ${y - 22}H${x + 19}L${x + 16} ${y}H${x + 4}Z" fill="${col}"/>`,
          `<path d="M${x + 13} ${y - 22}H${x + 19}L${x + 16} ${y}H${x + 12}Z" fill="${shade(col, 0.72)}"/>`,
          `<rect x="${x}" y="${y - 25}" width="20" height="3.5" fill="${dark ? '#1f2936' : CREAM}"/>`
        );
      } else {
        // Pinched snack bag with center label
        snacks.push(
          `<path d="M${x} ${y - 28}H${x + 20}L${x + 18} ${y - 24}L${x + 20} ${y - 4}L${x + 18} ${y}H${x + 2}L${x} ${y - 4}L${x + 2} ${y - 24}Z" fill="${col}"/>`,
          `<path d="M${x + 12} ${y - 28}H${x + 20}L${x + 18} ${y - 24}L${x + 20} ${y - 4}L${x + 18} ${y}H${x + 12}Z" fill="${shade(col, 0.72)}"/>`,
          `<rect x="${x + 4}" y="${y - 19}" width="12" height="9" rx="1" fill="${dark ? '#1e2836' : CREAM}" opacity="${dark ? '0.4' : '0.9'}"/>`
        );
      }
    }
  }

  // Peripheral Horror 1: Outside Storefront Stalker (0 = none, 1 = far, 2 = mid, 3 = pressed on glass)
  let stalkerSvg = '';
  if (stalkerStage === 1) {
    stalkerSvg = `<g class="t2-stalker-creep" opacity="0.72">
      <path d="M236 292C237 248 246 232 256 230C266 232 275 248 276 292Z" fill="#070B14"/>
      <ellipse cx="256" cy="216" rx="10" ry="13" fill="#070B14"/>
    </g>`;
  } else if (stalkerStage === 2) {
    stalkerSvg = `<g class="t2-stalker-creep" opacity="0.86">
      <path d="M222 292C225 224 238 200 256 196C274 200 287 224 290 292Z" fill="#060911"/>
      <ellipse cx="256" cy="176" rx="15" ry="20" fill="#060911"/>
      <circle cx="251" cy="174" r="1.4" fill="#D9F2F7" opacity="0.62"/>
      <circle cx="261" cy="174" r="1.4" fill="#D9F2F7" opacity="0.62"/>
    </g>`;
  } else if (stalkerStage === 3) {
    stalkerSvg = `<g class="t2-stalker-creep">
      <path d="M204 292C208 198 228 164 256 158C284 164 304 198 308 292Z" fill="#05080F"/>
      <ellipse cx="256" cy="136" rx="22" ry="28" fill="#05080F"/>
      <path d="M240 132Q248 128 253 132M259 132Q264 128 272 132" stroke="#1E2838" stroke-width="1.5" fill="none"/>
      <circle cx="247" cy="135" r="2.2" fill="#ECFCFF" opacity="0.9"/>
      <circle cx="265" cy="135" r="2.2" fill="#ECFCFF" opacity="0.9"/>
      <path d="M246 151Q256 157 266 151" stroke="#DCE6DF" stroke-width="1.4" fill="none" opacity="0.55"/>
    </g>`;
  }

  // Peripheral Horror 2: Pale Frost Handprint on Cooler Glass
  const handprintSvg = coolerHandprint
    ? `<g class="t2-cooler-handprint" opacity="0.46">
        <ellipse cx="92" cy="214" rx="14" ry="18" fill="#D9F2F7"/>
        <path d="M80 202L73 176M86 198L83 168M93 197L93 165M100 199L104 170M106 208L116 190" stroke="#D9F2F7" stroke-width="4.5" stroke-linecap="round"/>
        <path d="M78 228Q84 252 80 274M98 230Q102 250 99 266" stroke="#D9F2F7" stroke-width="2" fill="none" opacity="0.55"/>
      </g>`
    : '';

  return `<svg class="t2-svg" viewBox="0 0 390 470" aria-hidden="true">
    <!-- Interior store wall + subtle vertical wall panel joints -->
    <rect width="390" height="470" fill="${dark ? '#070b14' : '#1b2c44'}"/>
    <path d="M0 54H390V64H0Z" fill="${dark ? '#0f1624' : '#253954'}"/>
    <path d="M148 0V350M296 0V350" stroke="${NIGHT}" stroke-width="2" opacity="0.45"/>

    <!-- Storefront glass looking out into the dorm alley (connected to Tape #01!) -->
    <rect x="152" y="72" width="138" height="222" fill="${dark ? '#04070e' : '#0b1424'}"/>
    <!-- Distant Thai shophouses + one eerie lit window + power lines -->
    <path d="M152 184L178 178V148H216V186L248 180V162H290V294H152Z" fill="${dark ? '#09101c' : '#16253b'}"/>
    <rect x="186" y="160" width="9" height="13" fill="${dark ? '#212936' : '#c9a760'}" opacity="${dark ? '0.5' : '0.85'}"/>
    <rect x="200" y="160" width="9" height="13" fill="#0d1726"/>
    <rect x="256" y="174" width="10" height="14" fill="#0d1726"/>
    <path d="M152 128Q210 156 290 120M152 138Q216 172 290 134" stroke="${NIGHT}" stroke-width="1.8" fill="none"/>
    ${stalkerSvg}
    <!-- Convenience store green/red/cream top fascia banner -->
    ${sheet(box(152, 72, 138, 13), dark ? '#162922' : '#2d6e57', { depth: 1, edge: 1.5, rim: dark ? 0.1 : 0.35 })}
    <rect x="152" y="85" width="138" height="5" fill="${dark ? '#3d1514' : '#b83c35'}"/>
    <rect x="152" y="90" width="138" height="3" fill="${dark ? '#454842' : CREAM}"/>
    <!-- Glass reflection diagonal slashes (exact sceneArt.js style!) -->
    <path d="M166 94H188L154 218V154ZM200 94H208L154 268V244Z" fill="#e6f0da" opacity="${dark ? '0.03' : '0.07'}"/>
    <!-- Aluminum storefront frame & sliding door mullion -->
    ${sheet('M146 66H296V298H146ZM154 74V290H288V74Z', dark ? '#1f2a38' : '#4a5e70', { depth: 2, edge: 2, rim: dark ? 0.12 : 0.35, rule: 'evenodd' })}
    ${sheet(box(218, 74, 6, 216), dark ? '#1b2430' : '#425566', { depth: 1, rim: dark ? 0.1 : 0.3 })}
    <!-- 24-hour red sign with paper depth -->
    ${sheet(box(232, 108, 48, 22), dark ? '#242e2a' : '#b83b35', { depth: 2, edge: 2, rim: dark ? 0.12 : 0.4 })}
    <text x="256" y="123" text-anchor="middle" font-size="11" font-weight="800" fill="${dark ? '#6f7e78' : CREAM}" font-family='${FONT}'>24 ชม.</text>

    <!-- Left: Drink Cooler (3-layer recessed metal cabinet) -->
    ${sheet(box(8, 78, 144, 254), dark ? '#141d29' : '#314559', { depth: 2, edge: 3, rim: dark ? 0.1 : 0.35 })}
    <rect x="16" y="84" width="128" height="10" fill="${coolOn ? '#99c9ba' : '#182429'}"/>
    <rect x="16" y="94" width="128" height="228" fill="${coolOn ? '#132d36' : '#060c12'}"/>
    ${bottles.join('')}
    ${handprintSvg}
    <!-- Cooler glass reflections + vertical metal handle -->
    <path d="M26 94H46L16 206V148ZM56 94H64L16 254V232Z" fill="#e6f7f5" opacity="${coolOn ? '0.08' : '0.03'}"/>
    ${sheet(box(137, 174, 6, 56), dark ? '#3a4652' : '#cfd8dc', { depth: 2, edge: 1.5, rim: 0.45 })}

    <!-- Right: Snack Shelves Cabinet -->
    ${sheet(box(298, 86, 86, 240), dark ? '#111824' : '#26384d', { depth: 2, edge: 2, rim: dark ? 0.1 : 0.3 })}
    ${snacks.join('')}

    <!-- Overhead Fluorescent Fixture suspended from ceiling (exact sceneArt.js style) -->
    <path d="M116 0V20M274 0V20" stroke="${NIGHT}" stroke-width="3"/>
    ${sheet('M92 18H298L290 30H100Z', dark ? '#242e38' : '#5f7072', { depth: 2, edge: 2, rim: dark ? 0.1 : 0.35 })}
    ${sheet(box(102, 29, 186, 8), dark ? '#1b2626' : '#edf5d8', { depth: 0, rim: dark ? 0.1 : 0.75 })}
    <rect x="102" y="29" width="10" height="8" fill="${dark ? '#131b1c' : '#8e9a7e'}"/>
    <rect x="278" y="29" width="10" height="8" fill="${dark ? '#131b1c' : '#8e9a7e'}"/>
  </svg>`;
}

/**
 * 2. LIGHTING LAYER (Stepped opaque paper-cut cones; zero blur/gradient)
 * mode: 'normal' | 'flicker' | 'blackout' | 'cooler_backlight'
 */
export function renderStoreLightingSVG(opts = {}) {
  const mode = opts.mode || 'normal';
  if (mode === 'cooler_backlight') {
    return `<svg class="t2-svg t2-cooler-glow" viewBox="0 0 390 470" aria-hidden="true">
      <path d="M144 92 L390 156 V384 L144 334 Z" fill="#5A8F7B" opacity="0.16"/>
      <path d="M144 128 L334 196 V360 L144 314 Z" fill="#88D498" opacity="0.11"/>
      <path d="M0 0H390V470H0ZM136 86H390V364H136Z" fill="#04070E" fill-rule="evenodd" opacity="0.34"/>
    </svg>`;
  }
  if (mode === 'blackout') {
    return `<svg class="t2-svg" viewBox="0 0 390 470" aria-hidden="true">
      <path d="M46 356 L138 176 H252 L344 356 Z" fill="#88d498" opacity="0.08"/>
      <path d="M92 356 L160 212 H230 L298 356 Z" fill="#88d498" opacity="0.06"/>
    </svg>`;
  }
  const op1 = mode === 'flicker' ? '0.04' : '0.07';
  const op2 = mode === 'flicker' ? '0.05' : '0.08';
  return `<svg class="t2-svg t2-lamp-beam" viewBox="0 0 390 470" aria-hidden="true">
    <path d="M98 37 H292 L386 364 H4 Z" fill="#dcebc8" opacity="${op1}"/>
    <path d="M128 37 H262 L324 364 H66 Z" fill="#dcebc8" opacity="${op2}"/>
  </svg>`;
}

/**
 * 3. COUNTER + ITEM TRAY LAYER (Layered Paper-Cut counter + 5 detailed items)
 * itemId: 'none' | 'rice_box' | 'cold_drink' | 'ice_cup' | 'no_barcode_pack' | 'wet_bill'
 */
export function renderStoreTraySVG(opts = {}) {
  const itemId = opts.itemId || 'none';
  const dark = Boolean(opts.blackout);
  let itemSvg = '';

  if (itemId === 'rice_box') {
    itemSvg =
      sheet('M162 328H230L234 364H158Z', '#c94943', { depth: 2, edge: 2, rim: 0.35 }) +
      `<rect x="168" y="334" width="56" height="19" rx="2" fill="${CREAM}"/>` +
      `<rect x="174" y="339" width="22" height="9" fill="${INK}"/>` +
      `<path d="M202 338H218M202 343H216M202 348H212" stroke="#9e322e" stroke-width="2"/>`;
  } else if (itemId === 'cold_drink') {
    itemSvg =
      sheet('M181 312H211V364H181Z', '#3f8a72', { depth: 2, edge: 2, rim: 0.35 }) +
      sheet('M186 304H206V312H186Z', '#d4dfe3', { depth: 1, rim: 0.5 }) +
      `<rect x="183" y="326" width="26" height="18" fill="${CREAM}"/>` +
      `<rect x="187" y="331" width="14" height="8" fill="${INK}"/>`;
  } else if (itemId === 'ice_cup') {
    itemSvg =
      `<rect x="194" y="296" width="4.5" height="24" fill="#c94943"/>` +
      sheet('M176 318H216L210 364H182Z', '#d9ece7', { depth: 2, edge: 2, rim: 0.45 }) +
      `<path d="M174 316H218V323H174Z" fill="#8cb8ab"/>` +
      `<rect x="185" y="330" width="9" height="9" fill="#ffffff" opacity="0.6" transform="rotate(12 189 334)"/>` +
      `<rect x="198" y="336" width="8" height="8" fill="#ffffff" opacity="0.5" transform="rotate(-14 202 340)"/>`;
  } else if (itemId === 'no_barcode_pack') {
    itemSvg =
      sheet('M158 330L176 320L232 324L236 364H160Z', '#232a36', { depth: 2, edge: 2, rim: 0.25 }) +
      `<path d="M168 335L224 333L220 356L170 358Z" fill="#3a4554"/>` +
      `<path d="M180 339L212 338L208 352L178 350Z" fill="#d8ded6"/>`;
  } else if (itemId === 'wet_bill') {
    itemSvg =
      `<ellipse cx="196" cy="364" rx="46" ry="8" fill="#07101a" opacity="0.74"/>` +
      sheet('M158 346L228 340L234 364L164 368Z', '#6a877d', { depth: 1, edge: 1.5, rim: 0.25 }) +
      `<path d="M166 350L222 345L226 361L170 364Z" fill="#49635b"/>` +
      `<circle cx="196" cy="355" r="7.5" fill="#263834"/>`;
  }

  return `<svg class="t2-svg" viewBox="0 0 390 470" aria-hidden="true">
    <!-- Layered Convenience Store Counter (Tape #01 sceneArt.js depth) -->
    ${sheet('M0 348H390V470H0Z', dark ? '#242c38' : '#4e5d6e', { depth: 3, rim: dark ? 0.12 : 0.4 })}
    <path d="M0 348H390V360H0Z" fill="${dark ? '#5a6673' : '#d2dce0'}"/>
    <path d="M0 360H390V366H0Z" fill="${NIGHT}" opacity="0.34"/>
    <path d="M0 398H390V404H0Z" fill="${dark ? '#172822' : '#2d6e57'}"/>
    <path d="M0 404H390V408H0Z" fill="${dark ? '#381515' : '#b83c35'}"/>
    <!-- Recessed Item Tray -->
    ${sheet('M136 354H258L266 380H128Z', dark ? '#1f2836' : '#2e3b4c', { depth: 2, edge: 2, rim: 0.25 })}
    <path d="M142 358H252L258 375H136Z" fill="${dark ? '#2b3647' : '#405063'}"/>
    ${itemSvg}
  </svg>`;
}

/**
 * 4. POS MONITOR & SCANNER LAYER (Layered Paper-Cut terminal)
 * mode: 'normal' | 'warn' | 'glitch'
 */
export function renderStorePosSVG(opts = {}) {
  const mode = opts.mode || 'normal';
  const priceText = esc(opts.priceText || (mode === 'glitch' ? 'ERR // 0.00' : '45.00 THB'));
  const statusText = esc(opts.statusText || (mode === 'glitch' ? 'ห้ามสแกน' : 'พร้อมคิดเงิน'));
  const screenBg = mode === 'glitch' ? '#260d10' : (mode === 'warn' ? '#2b2010' : '#143027');
  const mainCol = mode === 'glitch' ? '#ff5c52' : (mode === 'warn' ? '#f2df8a' : '#88d498');
  const subCol = mode === 'glitch' ? '#f2df8a' : '#cfe8d5';

  return `<svg class="t2-svg" viewBox="0 0 390 470" aria-hidden="true">
    <!-- POS Monitor housing with Paper-Cut depth & bezel -->
    ${sheet('M12 298H118L112 364H18Z', '#1b2330', { depth: 2, edge: 3, rim: 0.28 })}
    <path d="M20 306H110L105 354H24Z" fill="${screenBg}"/>
    <path d="M22 316H108M22 326H107M22 336H106M22 346H105" stroke="${NIGHT}" stroke-width="1" opacity="0.28"/>
    <text x="65" y="328" text-anchor="middle" font-size="11.5" font-weight="800" fill="${mainCol}" font-family="monospace">${priceText}</text>
    <text x="65" y="345" text-anchor="middle" font-size="10" font-weight="700" fill="${subCol}" font-family='${FONT}'>${statusText}</text>
    <circle cx="101" cy="359" r="2.2" fill="${mode === 'glitch' ? '#ff5c52' : '#7ae394'}"/>
    <!-- Barcode Scanner on right -->
    ${sheet('M310 348L336 326L356 336L334 358Z', '#1b2330', { depth: 2, edge: 2, rim: 0.25 })}
    <rect x="336" y="330" width="12" height="4" fill="#e04f46"/>
  </svg>`;
}

/**
 * 5. FX / CCTV OVERLAY & OCCLUSION DUCKING POV LAYER
 * Up-scaled Ducking POV: shows under-counter slit, neon flicker beam, and 6-fingered ghost hand
 * creeping over the counter edge above the player (pairs with Hold-to-Survive).
 */
export function renderStoreFxSVG(opts = {}) {
  const fxCue = opts.fxCue || '';
  const camLabel = esc(opts.camLabel || 'CAM-02 · COUNTER');
  const isDucking = Boolean(opts.isDucking);
  const duckDanger = opts.duckDanger !== false;

  if (isDucking) {
    const fingers = duckDanger
      ? `<g class="t2-duck-fingers">
          <!-- Shadow of 6 extra-jointed pale fingers groping down over the counter lip -->
          <path d="M124 98L114 166L122 184L130 166L134 98Z M150 98L146 184L154 206L162 182L162 98Z M178 98L178 192L186 218L194 192L192 98Z M206 98L210 190L218 214L226 188L220 98Z M234 98L240 176L248 194L254 174L246 98Z M260 98L270 156L278 170L282 152L272 98Z" fill="${NIGHT}" opacity="0.65" transform="translate(5 8)"/>
          <!-- 6 pale paper-cut fingers with knuckle folds & dark nails -->
          <path d="M124 96L114 164L122 182L130 164L134 96Z" fill="#B8C4B6"/>
          <path d="M150 96L146 182L154 204L162 180L162 96Z" fill="#CFD7C9"/>
          <path d="M178 96L178 190L186 216L194 190L192 96Z" fill="#CFD7C9"/>
          <path d="M206 96L210 188L218 212L226 186L220 96Z" fill="#C4CEBE"/>
          <path d="M234 96L240 174L248 192L254 172L246 96Z" fill="#B8C4B6"/>
          <path d="M260 96L270 154L278 168L282 150L272 96Z" fill="#AEBBAE"/>
          <!-- Extra joint creases + dark fingernails -->
          <path d="M119 132H131M117 156H129M148 134H161M147 162H161M179 136H193M179 166H193M209 136H222M211 164H224M238 134H250M265 128H276" stroke="#6E7B6D" stroke-width="2"/>
          <ellipse cx="122" cy="176" rx="3" ry="5" fill="#2A2F38"/>
          <ellipse cx="154" cy="197" rx="3.5" ry="5.5" fill="#2A2F38"/>
          <ellipse cx="186" cy="209" rx="3.5" ry="6" fill="#2A2F38"/>
          <ellipse cx="218" cy="205" rx="3.5" ry="5.5" fill="#2A2F38"/>
          <ellipse cx="248" cy="186" rx="3" ry="5" fill="#2A2F38"/>
          <ellipse cx="276" cy="163" rx="2.8" ry="4.5" fill="#2A2F38"/>
        </g>`
      : '';
    return `<svg class="t2-svg" viewBox="0 0 390 470" aria-hidden="true">
      <rect width="390" height="470" fill="#05080F"/>
      <!-- Flickering green-white neon slit leaking past the counter overhang -->
      <path class="t2-lamp-beam" d="M24 108H366L390 290H0Z" fill="#9AC4A8" opacity="0.07"/>
      <!-- Under-counter wooden shelf & vertical cables in deep shadow -->
      <path d="M0 326H390V470H0Z" fill="#0C111B"/>
      <path d="M26 116V334M42 116V334M352 116V334" stroke="#182130" stroke-width="3"/>
      <rect x="292" y="294" width="66" height="32" fill="#131B28"/>
      <!-- 6-fingered ghost hand groping down over the edge -->
      ${fingers}
      <!-- Heavy Counter Overhang (top foreground layer) -->
      ${sheet('M0 0H390V102H0Z', '#1D2634', { depth: 3, edge: 5, rim: 0.22 })}
      <path d="M0 102H390V114H0Z" fill="#090D14"/>
      <text x="195" y="388" text-anchor="middle" font-size="14.5" font-weight="800" fill="#F0D26E" font-family='${FONT}'>กดค้างไว้... อย่าเพิ่งเงยหน้า</text>
      <text x="195" y="410" text-anchor="middle" font-size="11" fill="#9FB0C2" font-family='${FONT}'>รอจนกว่าเสียงประตูจะเงียบสนิท</text>
    </svg>`;
  }

  const tear = fxCue.includes('glitch') || fxCue.includes('confront') || fxCue.includes('strobe')
    ? `<rect x="0" y="168" width="390" height="5" fill="#d94e45" opacity="0.52"/><rect x="0" y="306" width="390" height="3" fill="#e4f2d5" opacity="0.34"/>`
    : '';

  return `<svg class="t2-svg" viewBox="0 0 390 470" aria-hidden="true">
    <!-- Tape #01-parity moving VHS tracking strip -->
    <g class="t2-cam-strips" opacity="0.14">
      <rect x="0" y="0" width="390" height="10" fill="#E4F2D5"/>
      <rect x="0" y="16" width="390" height="3" fill="#E4F2D5"/>
    </g>
    <!-- Stepped cut-paper CCTV corner vignette (exact sceneArt.js style) -->
    <path d="M0 0H390V470H0ZM10 42Q10 10 42 10H348Q380 10 380 42V428Q380 460 348 460H42Q10 460 10 428Z" fill="${NIGHT}" fill-rule="evenodd" opacity="0.28"/>
    <path d="M14 34V14H34M356 14H376V34M14 436V456H34M356 456H376V436" stroke="${CREAM}" stroke-width="2" fill="none" opacity="0.65"/>
    <rect x="20" y="18" width="166" height="22" fill="${NIGHT}" opacity="0.62"/>
    <circle class="t2-rec" cx="31" cy="29" r="4.5" fill="#c94338"/>
    <text x="41" y="33" font-size="11.5" font-weight="700" fill="${CREAM}" font-family="monospace">REC · ${camLabel}</text>
    ${tear}
  </svg>`;
}

/**
 * 6. DIEGETIC STICKY NOTE SVG (Manager real yellow note vs Night 4–6 red-ink fake note)
 * variant: 'manager' | 'red_fake'
 */
export function renderStickyNoteSVG(opts = {}) {
  const isFake = opts.variant === 'red_fake';
  const title = esc(opts.title || (isFake ? 'ประกาศเพิ่มเติม' : 'กฎกะดึก (ผจก.หนุ่ย)'));
  const lines = Array.isArray(opts.lines) && opts.lines.length
    ? opts.lines.slice(0, 4)
    : (isFake ? ['กรุณาเปิดประตูให้ผู้ที่มาเยือน', 'และสบตาทุกครั้งครับ'] : ['หลังตี 3 ห้ามเวฟข้าว', 'ไร้บาร์โค้ดคีย์ 0 บาท']);
  const bg = isFake ? '#EAD7D0' : '#F2E08A';
  const ink = isFake ? '#8E1E1B' : '#1E2436';
  const tape = isFake ? '#9B3A36' : '#C9B56B';
  const stain = isFake
    ? `<ellipse cx="196" cy="142" rx="22" ry="16" fill="#7A1D1B" opacity="0.16"/><circle cx="182" cy="134" r="7" fill="#7A1D1B" opacity="0.18"/>`
    : '';

  const textEls = lines.map((l, idx) =>
    `<text x="18" y="${54 + idx * 24}" font-size="12.5" font-weight="${isFake ? 700 : 600}" fill="${ink}" font-family='${FONT}'>• ${esc(l)}</text>`
  ).join('');

  return `<svg class="t2-sticky-svg" viewBox="0 0 240 170" aria-hidden="true">
    ${sheet('M10 14H230L224 162H14Z', bg, { depth: 2, edge: 2, rim: 0.45 })}
    <rect x="86" y="4" width="68" height="16" fill="${tape}" opacity="0.72" transform="rotate(-2 120 12)"/>
    ${stain}
    <text x="18" y="32" font-size="13" font-weight="800" fill="${ink}" font-family='${FONT}'>${title}</text>
    <path d="M16 38H216" stroke="${ink}" stroke-width="1.2" opacity="0.35"/>
    ${textEls}
  </svg>`;
}
