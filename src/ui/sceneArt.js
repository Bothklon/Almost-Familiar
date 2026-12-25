/**
 * Paper-cut scenery, blinds, icons and camera overlay (art only, no game rules).
 * Found-footage idea: a glitch is never digital, it is a sheet of paper slipping out of place.
 */
import { el, add, fill, line, oval, sheet, shade, INK, CREAM } from './svgRig.js';

const NIGHT = '#0B1222';
const FONT = '"Noto Sans Thai","Leelawadee UI",Thonburi,sans-serif';
const box = (x, y, w, h) => `M${x} ${y}h${w}v${h}h${-w}Z`;
const text = (x, y, str, size, color, attrs = {}) => el('text', { x, y, 'font-size': size, fill: color, 'font-family': FONT, 'font-weight': 700, ...attrs }, str);

/** The way in: an open door on the right edge. Everyone who is let in leaves that way. */
function dormDoor() {
  const g = el('g', { class: 'scene-door' });
  add(g, sheet('M306 116H400V330L306 306Z', '#46596A', { depth: 2, edge: 2 }));
  add(g, fill('M320 146H400V326L320 304Z', '#D3B064'), fill('M320 146H332V307.500L320 304Z', '#A9843F'));
  // Stairs going up, one flat tread each.
  for (let i = 0; i < 5; i++) add(g, fill(`M${336 + i * 7} ${296 - i * 17}H400V${313 - i * 17}H${336 + i * 7}Z`, i % 2 ? '#8A6A3A' : '#74572F'));
  add(g, sheet('M269 114H336V137H269Z', '#2F6B55', { depth: 1, edge: 1.5 }), text(294, 130, 'เข้าหอ', 13, CREAM, { 'text-anchor': 'middle' }), line('M317 126H329M324.500 122L329 126L324.500 130', CREAM, 2.4));
  add(g, fill('M306 306L400 330V352L286 318Z', '#E2C27A', { opacity: 0.25 }));
  return g;
}

function backLayers(opts) {
  const g = el('g', { class: 'scene-back' });
  add(g, el('rect', { width: 390, height: 420, fill: '#1A2943' }));
  // Far soi: shophouses, one lit window.
  add(g, sheet('M0 96L46 90V70H92V104L128 98V420H0Z', '#22344F', { depth: 0, rim: 0.12 }), sheet('M252 112L286 106V62H338V84L390 78V420H252Z', '#22344F', { depth: 0, rim: 0.12 }));
  for (const [x, y, lit] of [[16, 116], [40, 116], [16, 148], [40, 148, 1], [298, 84], [318, 84], [298, 114], [346, 112], [368, 112], [346, 142]]) add(g, fill(box(x, y, 13, 18), lit ? '#C9A760' : '#17253C'));
  // Concrete power pole and its tangle of cables.
  add(g, sheet('M66 40H76L79 330H63Z', '#4A5768', { depth: 1, rim: 0.2 }), sheet('M44 58H100V65H44Z', '#4A5768', { depth: 1, rim: 0.2 }));
  add(g, line('M0 74Q40 84 72 62Q180 122 390 60M0 84Q38 98 72 68Q190 142 390 76M72 72Q200 158 390 92', NIGHT, 2.2));
  add(g, line('M60 76q-16 20 6 26q22 2 14 -20', NIGHT, 2));
  // Road and gate.
  add(g, sheet('M0 268L390 256V420H0Z', '#2C3C50', { depth: 0, rim: 0.15 }), fill('M118 268L264 263L330 420H54Z', '#8FA895', { opacity: 0.2 }));
  add(g, fill('M150 300l70 -2l-6 8l-58 1ZM96 346l84 -3l-10 10l-66 2Z', '#B9CDB4', { opacity: 0.22 }));
  // The beam hangs behind the gate layer, so people under the gate are not washed out.
  const beams = el('g', { class: 'scene-lamp' });
  for (const [d, o] of [['M92 60H298L388 420H2Z', 0.07], ['M116 60H274L340 420H50Z', 0.08], ['M140 60H250L292 420H98Z', 0.09]]) add(beams, fill(d, '#DCEBC8', { opacity: o, class: 'scene-beam' }));
  add(g, beams);
  const gate = el('g', { class: 'scene-gate' });
  add(gate, sheet('M0 166H112V174H0ZM0 262H112V271H0Z', '#5C6F74', { depth: 1, rim: 0.25 }));
  for (let x = 6; x < 112; x += 17) add(gate, sheet(box(x, 156, 6, 122), '#5C6F74', { depth: 1, rim: 0.25 }));
  add(gate, sheet('M274 166H390V174H274ZM274 262H390V271H274Z', '#5C6F74', { depth: 1, rim: 0.25 }));
  for (let x = 278; x < 390; x += 17) add(gate, sheet(box(x, 156, 6, 122), '#5C6F74', { depth: 1, rim: 0.25 }));
  if (opts.shadowFigure) {
    // Someone past the gate. Same height every time, never closer.
    add(g, fill('M322 268L324 206Q318 196 322 184Q332 172 342 184Q346 196 340 206L344 268Z', NIGHT, { class: 'scene-figure', opacity: 0.9 }));
  }
  add(g, gate);
  if (!opts.shadowFigure) add(g, dormDoor());
  add(g, sheet('M104 138H122V292H104Z', '#7C7F78', { depth: 2, edge: 2 }), sheet('M264 138H282V288H264Z', '#7C7F78', { depth: 2, edge: 2 }));
  // Fluorescent tube with a stepped, flat paper beam.
  const lamp = el('g', { class: 'scene-lamp' });
  add(lamp, line('M136 0V44M254 0V44', NIGHT, 3), sheet('M112 42H278L270 56H120Z', '#6C7A78', { depth: 2 }), sheet('M122 55H268V64H122Z', '#EDF5D8', { depth: 0, rim: 0.8, cls: 'scene-tube' }));
  add(lamp, fill('M122 55H132V64H122ZM258 55H268V64H258Z', '#8E9A7E'));
  add(g, lamp);
  // Moth, drawn once and moved by CSS.
  add(g, el('g', { class: 'scene-moth' }));
  add(g.lastChild, fill('M300 94l-11 -6l2 11ZM300 94l11 -7l-1 12Z', '#C9BE9C'), line('M300 90v9', '#5F573F', 2.4));
  if (opts.rain) {
    const rain = el('g', { class: 'scene-rain' });
    for (let i = 0; i < 26; i++) { const x = (i * 61) % 400; const y = (i * 97) % 400; add(rain, line(`M${x} ${y}l-4 17`, '#AFC4CB', 1.4, { opacity: 0.4 })); }
    add(g, rain);
  }
  return g;
}

function frontLayers(opts) {
  const g = el('g', { class: 'scene-front' });
  // Window cut out of three stacked boards.
  add(g, sheet('M-20 -20H410V440H-20ZM16 14V352H374V14Z', '#2B3C55', { depth: 3, rule: 'evenodd', rim: 0.3 }));
  add(g, sheet('M-20 -20H410V440H-20ZM9 7V359H381V7Z', '#1D2B42', { depth: 1, rule: 'evenodd', rim: 0.3 }));
  add(g, fill('M40 14H72L22 164V68ZM88 14H98L22 242V212Z', '#E6F0DA', { opacity: 0.08 }));
  // Counter and document slot.
  add(g, sheet('M0 350L390 346V420H0Z', '#A97B50', { depth: 3, rim: 0.4 }), fill('M0 350L390 346V356L0 360Z', '#C79A68'), line('M12 380Q120 372 240 382T384 376M30 402Q150 394 370 404', '#8A603B', 1.6, { opacity: 0.6 }));
  add(g, sheet('M112 362H278V374H112Z', NIGHT, { depth: 0, rim: 0.2 }));
  // Taped note, bottom left of the glass.
  const note = el('g', { transform: 'rotate(-4 58 318)' });
  add(note, sheet('M24 296L92 294L94 338L25 340Z', CREAM, { depth: 1 }), sheet('M46 288L70 287L71 300L47 301Z', '#D8BE83', { depth: 0 }));
  add(note, text(59, 316, 'โปรด', 12, INK, { 'text-anchor': 'middle' }), text(59, 331, 'แสดงบัตร', 12, '#8B2626', { 'text-anchor': 'middle' }));
  if (!opts.hideNote) add(g, note);
  return g;
}

/** layer: 'back' (behind the visitor), 'front' (window frame), or 'all'. */
export function renderBoothScene(options = {}) {
  const layer = options.layer || 'all';
  const svg = el('svg', { viewBox: '0 0 390 420', class: `scene scene-${layer}`, preserveAspectRatio: layer === 'front' ? 'none' : 'xMidYMid slice', 'aria-hidden': 'true' });
  if (layer !== 'front') add(svg, backLayers(options));
  if (layer !== 'back') add(svg, frontLayers(options));
  return svg;
}

export function renderBlinds() {
  const svg = el('svg', { viewBox: '0 0 390 420', class: 'blinds', preserveAspectRatio: 'none', 'aria-hidden': 'true' });
  for (let i = 13; i >= 0; i--) {
    const y = i * 29;
    const skew = [0, 1.5, -1, 0.5][i % 4];
    add(svg, sheet(`M0 ${y + skew}L390 ${y - skew}V${y + 31}H0Z`, i % 2 ? '#CFC4A6' : '#D9CFB4', { depth: 1, edge: 2, rim: 0.6 }));
  }
  add(svg, line('M64 0V408M326 0V408', '#8D8265', 3), sheet('M0 402H390V418H0Z', '#A99C7B', { depth: 2, edge: 2 }));
  return svg;
}

/** Camera furniture. Update the clock through .cam-time textContent. */
export function renderFootageOverlay({ camera = 'กล้อง 1', time = '01:00', date = '' } = {}) {
  const svg = el('svg', { viewBox: '0 0 390 420', class: 'footage', preserveAspectRatio: 'none', 'aria-hidden': 'true' });
  // Stepped cut-paper vignette.
  for (const [i, o] of [[0, 0.2], [14, 0.12], [30, 0.08]]) add(svg, fill(`M0 0H390V420H0ZM${i} ${60 + i}Q${i} ${i} ${60 + i} ${i}H${330 - i}Q${390 - i} ${i} ${390 - i} ${60 + i}V${360 - i}Q${390 - i} ${420 - i} ${330 - i} ${420 - i}H${60 + i}Q${i} ${420 - i} ${i} ${360 - i}Z`, NIGHT, { opacity: o, 'fill-rule': 'evenodd' }));
  // Dark label strips keep the camera text readable over the pale blinds.
  add(svg, fill('M33 32L89 31L94 73L34 74ZM300 31L355 32L354 55L299 54Z', NIGHT, { opacity: 0.6 }));
  add(svg, line('M28 46V28H50M340 28H362V46M28 318V336H50M340 336H362V318', CREAM, 2.4, { opacity: 0.75 }));
  add(svg, el('circle', { class: 'cam-rec', cx: 42, cy: 43, r: 5, fill: '#B23A30' }), text(53, 48, 'REC', 14, CREAM), text(348, 48, time, 14, CREAM, { class: 'cam-time', 'text-anchor': 'end' }));
  add(svg, text(38, 68, camera, 14, CREAM, { opacity: 0.85 }), text(348, 74, date, 14, CREAM, { class: 'cam-date', 'text-anchor': 'end', opacity: 0.85 }));
  // Tracking error: torn strips that CSS slides sideways.
  const strips = el('g', { class: 'cam-strips' });
  add(strips, fill('M-20 214L410 211V217L300 219L180 216L-20 220Z', '#C9D8C2', { opacity: 0.32 }), fill('M-20 224L410 222V225L-20 227Z', '#B23A30', { opacity: 0.4 }), fill('M-20 206L410 204V206L-20 209Z', '#4A8C95', { opacity: 0.45 }));
  return add(svg, strips);
}

const ROOMS = [4, 3, 2, 1].map((f) => [1, 2].map((n) => `${f}0${n}`));

/** Full-screen CAM_00 lens overlay for the Title screen (stepped paper vignette, scanlines, REC 00:55). */
export function renderTitleCameraOverlay({ camera = 'CAM_00', time = '00:55' } = {}) {
  const svg = el('svg', { viewBox: '0 0 390 780', class: 'title-footage', preserveAspectRatio: 'none', 'aria-hidden': 'true' });
  // Stepped paper-cut corner vignette (no blur)
  for (const [i, o] of [[0, 0.24], [14, 0.14], [28, 0.07]]) {
    add(svg, fill(`M0 0H390V780H0ZM${i} ${68 + i}Q${i} ${i} ${68 + i} ${i}H${322 - i}Q${390 - i} ${i} ${390 - i} ${68 + i}V${712 - i}Q${390 - i} ${780 - i} ${322 - i} ${780 - i}H${68 + i}Q${i} ${780 - i} ${i} ${712 - i}Z`, NIGHT, { opacity: o, 'fill-rule': 'evenodd' }));
  }
  // Subtle horizontal scanlines (lightweight single path)
  const scanD = Array.from({ length: 65 }, (_, k) => `M0 ${k * 12}H390`).join('');
  add(svg, line(scanD, NIGHT, 1.2, { opacity: 0.14 }));
  // Viewfinder corner brackets
  add(svg, line('M18 40V18H40M350 18H372V40M18 740V762H40M350 762H372V740', CREAM, 2, { opacity: 0.45 }));
  // Top-left REC + CAM_00 badge
  add(svg, fill('M24 22H164V48H24Z', NIGHT, { opacity: 0.55 }));
  add(svg, el('circle', { class: 'cam-rec', cx: 36, cy: 35, r: 4.5, fill: '#C84337' }));
  add(svg, text(47, 40, `REC  ${time}`, 13, CREAM, { class: 'cam-time', 'letter-spacing': '0.5' }));
  add(svg, text(26, 65, camera, 12, '#B8C8D4', { opacity: 0.8, 'letter-spacing': '1.2' }));
  // VHS tracking tear strip (animated by CSS on play transition or glitch)
  const strips = el('g', { class: 'cam-strips' });
  add(strips,
    fill('M-20 340L410 337V344L290 346L170 342L-20 347Z', '#C9D8C2', { opacity: 0.3 }),
    fill('M-20 351L410 349V353L-20 355Z', '#B23A30', { opacity: 0.36 }),
    fill('M-20 331L410 329V332L-20 335Z', '#4A8C95', { opacity: 0.4 })
  );
  return add(svg, strips);
}

/** Dorm front for the title and ending screens (4 floors x 2 rooms = 8 rooms). rooms: {101:'SAFE', ...}. */
export function renderDormFacade({ rooms = {}, time = 'night', watcher = null, tall = true } = {}) {
  const dawn = time === 'dawn';
  const svg = el('svg', {
    viewBox: tall ? '0 0 390 660' : '0 0 390 520',
    class: `facade is-${time}`,
    preserveAspectRatio: tall ? 'xMidYMax slice' : 'xMidYMid slice',
    role: 'img',
    'aria-label': 'หอพักสี่ชั้น แปดห้อง'
  });
  const H = tall ? 660 : 520;
  const dy = tall ? 96 : 0; // vertical shift so tall poster leaves clean night sky for title

  // Deep night / dawn sky + moon + subtle paper-cut clouds
  add(svg, el('rect', { x: -400, y: -400, width: 1200, height: 1500, fill: dawn ? '#B9A9A0' : '#0E192D' }));
  add(svg, fill(`M-100 ${dy + 90}H490V${H + 100}H-100Z`, dawn ? '#A79994' : '#14233C', { opacity: 0.7 }));
  add(svg, el('circle', { cx: 326, cy: dy + 42, r: 22, fill: dawn ? '#E8C58E' : '#CFD5BC', opacity: dawn ? 0.9 : 0.82 }));
  add(svg, fill(`M-20 ${dy + 78}Q60 ${dy + 64} 135 ${dy + 80}L120 ${dy + 94}H-20Z`, dawn ? '#C9B9AF' : '#1B2D4B', { opacity: 0.55 }));

  // Flanking dark shophouse silhouettes (narrow alley framing makes the 2-room dorm feel tall & claustrophobic)
  add(svg, sheet(`M-40 ${dy + 190}H48V${dy + 162}H84V${H + 60}H-40ZM306 ${dy + 172}H348V${dy + 204}H430V${H + 60}H306Z`, dawn ? '#8C8990' : '#182740', { depth: 0, rim: 0.1 }));
  // Power lines cutting across the alley
  add(svg, line(`M-10 ${dy + 178}Q90 ${dy + 206} 112 ${dy + 174}M278 ${dy + 168}Q335 ${dy + 196} 400 ${dy + 170}`, NIGHT, 2, { opacity: 0.75 }));
  add(svg, line(`M-10 ${dy + 192}Q85 ${dy + 224} 112 ${dy + 188}M278 ${dy + 184}Q340 ${dy + 212} 400 ${dy + 186}`, NIGHT, 1.6, { opacity: 0.55 }));

  // Narrow tall 4-story building body (x: 96..294, width 198)
  add(svg, sheet(`M96 ${dy + 72}H294V${dy + 492}H96Z`, dawn ? '#B8B5A2' : '#4E6068', { depth: 3, edge: 3 }));
  // Right-side building shadow plane
  add(svg, fill(`M268 ${dy + 72}H294V${dy + 492}H268Z`, NIGHT, { opacity: 0.22 }));
  // Roof slab + water tank + TV antenna
  add(svg, sheet(`M84 ${dy + 58}H306V${dy + 76}H84Z`, dawn ? '#8A5A50' : '#683D42', { depth: 2, edge: 2 }));
  add(svg, sheet(`M116 ${dy + 32}H162V${dy + 58}H116Z`, dawn ? '#8B9A9E' : '#5F717A', { depth: 1, rim: 0.25 }));
  add(svg, line(`M256 ${dy + 58}V${dy + 22}M244 ${dy + 31}H268M248 ${dy + 40}H264`, NIGHT, 2.6));
  // Vertical drainpipe along left edge
  add(svg, line(`M103 ${dy + 76}V${dy + 480}`, NIGHT, 4, { opacity: 0.35 }));

  // 4 floors x 2 rooms (8 rooms total: 401-402 down to 101-102)
  ROOMS.forEach((row, r) => {
    const y = dy + 94 + r * 82;
    row.forEach((id, c) => {
      const x = 114 + c * 92; // 114 and 206, each 70px wide
      const st = rooms[id] || (id === '402' && Object.keys(rooms).length === 0 ? 'VACANT' : 'SAFE');
      const isBreached = st === 'BREACHED';
      const isSilenced = st === 'SILENCED';
      const isVacant = st === 'VACANT';
      const lit = !isVacant && !isSilenced && !isBreached && ((r * 2 + c) % 3 !== 1 || Object.keys(rooms).length > 0);
      const pane = isBreached ? '#BFD4AE' : lit ? '#D7B362' : '#18263C';
      const cls = `facade-room${isBreached ? ' is-breached' : ''}${lit ? ' is-lit' : ''}${isVacant ? ' is-vacant' : ''}${isSilenced ? ' is-silenced' : ''}`;
      const rg = el('g', { class: cls, 'data-room': id });

      // Window recess + frame + glass pane
      add(rg, sheet(box(x, y, 70, 50), dawn ? '#8E8B7B' : '#354552', { depth: 1 }));
      add(rg, fill(box(x + 5, y + 5, 60, 40), pane, { class: 'facade-pane' }));
      if (lit) {
        // Warm curtains
        add(rg, fill(`M${x + 5} ${y + 5}h17l-5 40h-12ZM${x + 65} ${y + 5}h-13l4 40h9Z`, '#854B55', { class: 'facade-curtain' }));
        add(rg, fill(box(x + 22, y + 5, 26, 8), '#F0D38A', { opacity: 0.32 }));
      }
      if (isBreached || watcher === id) {
        // Watcher silhouette standing still behind the glass
        add(rg, fill(`M${x + 23} ${y + 45}v-10q4 -6 9 -7q-5 -14 5 -16q10 2 6 16q6 1 9 7v10Z`, NIGHT, { class: 'facade-watcher' }));
      }
      if (isSilenced) {
        add(rg, line(`M${x + 10} ${y + 10}l50 30M${x + 60} ${y + 10}l-50 30`, '#6E7C80', 4.5));
      }
      // Mullion + balcony railing + sill
      add(rg, line(`M${x + 35} ${y + 5}v40`, dawn ? '#8E8B7B' : '#354552', 3));
      add(rg, sheet(box(x - 4, y + 52, 78, 6), dawn ? '#7C7969' : '#738282', { depth: 1 }));
      add(svg, rg);
    });
    // Floor ledge shadow line
    add(svg, line(`M98 ${y + 68}H292`, NIGHT, 2, { opacity: 0.28 }));
  });

  // Guard booth in front: warm fluorescent cone on the ground
  const boothG = el('g', { class: 'facade-booth' });
  add(boothG, fill(`M136 ${dy + 448}H254L312 ${dy + 532}H78Z`, '#DCEBC8', { opacity: 0.16, class: 'facade-booth-lamp' }));
  add(boothG, sheet(`M146 ${dy + 422}H244V${dy + 502}H146Z`, '#8A6747', { depth: 3, edge: 2 }));
  add(boothG, sheet(`M134 ${dy + 410}H256V${dy + 426}H134Z`, '#A8352C', { depth: 2, edge: 2 }));
  add(boothG, sheet(`M158 ${dy + 436}H232V${dy + 470}H158Z`, '#EDF5D8', { depth: 0, cls: 'facade-booth-lamp' }));
  // Guard silhouette inside booth
  add(boothG, fill(`M184 ${dy + 470}V${dy + 459}Q187 ${dy + 453} 191 ${dy + 452}Q187 ${dy + 441} 195 ${dy + 440}Q203 ${dy + 441} 199 ${dy + 452}Q203 ${dy + 453} 206 ${dy + 459}V${dy + 470}Z`, INK));
  // Optional 1-frame monster-eye flash inside booth window (hidden by default; shown via .is-eye-flash)
  const flash = el('g', { class: 'facade-eye-flash', opacity: 0 });
  add(flash, fill(box(158, dy + 436, 74, 34), '#090E1A'));
  add(flash, oval(181, dy + 453, 8, 5, '#F4ECD8'), oval(209, dy + 453, 8, 5, '#F4ECD8'));
  add(flash, oval(181, dy + 453, 2.5, 2.5, '#090E1A'), oval(209, dy + 453, 2.5, 2.5, '#090E1A'));
  add(boothG, flash);
  add(svg, boothG);

  // Dark street ground extending cleanly to bottom
  add(svg, sheet(`M-400 ${dy + 502}L790 ${dy + 492}V1500H-400Z`, dawn ? '#6F7479' : '#1B273A', { depth: 0 }));
  return svg;
}

/**
 * First-person paper-cut guard desk + vintage VHS deck + cassette + hand.
 * Shared Match-Cut framing for both Intro (insert tape) and Outro (place tape down to loop).
 */
export function renderTapeDeskScene(opts = {}) {
  const {
    label = 'CAM_00 · กะดึก (ห้ามลบ)',
    loopTag = '',
    stickyNote = '',
    tapeCount = '',
    cracked = false,
    creased = false,
    handVisible = true,
    handBreak = false,
    osd = '',
  } = opts;
  const svg = el('svg', { viewBox: '0 0 390 760', preserveAspectRatio: 'xMidYMid slice', class: `tape-scene-svg${cracked ? ' is-cracked' : ''}${creased ? ' is-creased' : ''}${handBreak ? ' is-hand-break' : ''}`, 'aria-hidden': 'true' });

  // 1. Guard booth night wall + warm desk lamp cone + subtle tiled dado behind desk
  add(svg, el('rect', { width: 390, height: 760, fill: '#0A1221' }));
  add(svg, fill('M0 164H390V264H0Z', '#132036'));
  add(svg, line('M0 164H390M0 214H390', '#1D2F4A', 1.5, { opacity: 0.45 }));
  add(svg, fill('M38 0H352L390 360H0Z', '#DCEBC8', { opacity: 0.055 }));

  // 2. Vintage Guard-Booth CRT Monitor resting on top of the VHS Deck (y=0..146)
  const crt = el('g', { class: 'vhs-crt' });
  add(crt, sheet('M52 -16H338V146H52Z', '#273242', { depth: 3, edge: 2 }));
  add(crt, fill(box(66, -4, 258, 126), '#141C28'));
  // Glowing blue-green CRT glass tube
  add(crt, sheet('M76 4H314V112H76Z', '#172E35', { depth: 0 }));
  for (let y = 8; y < 110; y += 5) add(crt, el('rect', { x: 76, y, width: 238, height: 1.4, fill: '#081216', opacity: 0.34 }));
  // Diagonal glass reflection strip
  add(crt, fill('M92 4H132L86 112H76V78Z', '#C8E6DC', { opacity: 0.07 }));
  // CRT status text (or faint watcher eyes staring out of the dark glass on cracked/loop!)
  if (cracked) {
    add(crt, oval(172, 62, 11, 6, '#DCEBC8', { opacity: 0.22 }), oval(218, 62, 11, 6, '#DCEBC8', { opacity: 0.22 }));
    add(crt, oval(172, 62, 2.5, 2.5, '#070D14', { opacity: 0.85 }), oval(218, 62, 2.5, 2.5, '#070D14', { opacity: 0.85 }));
    add(crt, text(195, 96, 'CH-00 · TAPE EJECTED', 10.5, '#89B8A6', { 'text-anchor': 'middle', opacity: 0.72, 'letter-spacing': 1.2 }));
  } else {
    add(crt, text(195, 62, 'AV-1 · NO TAPE', 12, '#8FD4B4', { 'text-anchor': 'middle', opacity: 0.72, 'letter-spacing': 1.6 }));
    add(crt, text(195, 82, 'CAM_00 STANDBY', 10, '#6CA38D', { 'text-anchor': 'middle', opacity: 0.58, 'letter-spacing': 1.2 }));
  }
  // CRT power LED + speaker grille + green phosphor bounce onto deck top
  add(crt, el('circle', { cx: 306, cy: 132, r: 3.5, fill: '#74C69D' }));
  for (let x = 76; x <= 116; x += 8) add(crt, line(`M${x} 127V137`, '#0E141E', 2.4));
  add(crt, fill('M76 146H314L344 176H46Z', '#74C69D', { opacity: 0.06 }));
  add(svg, crt);

  // 3. Layered Wooden Guard Desk Surface + Lamp Light Pool + Storytelling Props
  add(svg, sheet('M-20 256H410V780H-20Z', '#3A2B22', { depth: 0, rim: 0.16 }));
  add(svg, fill('M-20 256H410V272H-20Z', '#4F3C2F'));
  add(svg, line('M0 326H390M0 448H390M0 594H390M0 712H390', '#231812', 2, { opacity: 0.45 }));
  add(svg, line('M48 272V326M294 326V448M88 448V594M316 594V712', '#231812', 1.4, { opacity: 0.28 }));
  // Warm desk lamp light pool (layered paper ovals, no blur)
  add(svg, oval(195, 455, 210, 170, '#E8C97E', { opacity: 0.065 }), oval(195, 455, 145, 115, '#F2DC9B', { opacity: 0.055 }));

  // Desk props: left stack of old shift tapes + stray dorm keytag (101) + right coffee stain & guard mug rim
  const props = el('g', { class: 'vhs-desk-props' });
  // Stack of old tapes on top-left
  add(props, sheet('M-18 286L96 279L100 309L-18 316Z', '#1C2432', { depth: 2 }), fill('M8 289L82 284L84 301L10 306Z', '#D8CEB4'), text(20, 300, 'กะเก่า', 9, '#5A5042'));
  add(props, sheet('M-20 315L88 311L90 339L-20 343Z', '#252F40', { depth: 2 }), fill('M4 319L74 316L75 332L5 335Z', '#C4BA9F'), text(16, 330, '#00', 9, '#7A2D26'));
  // Dorm brass keytag resting on left desk
  add(props, el('circle', { cx: 34, cy: 406, r: 9, fill: 'none', stroke: '#B89B5E', 'stroke-width': 2.5 }));
  add(props, sheet('M20 416L48 412L54 452L26 456Z', '#2F6B55', { depth: 2 }), text(37, 439, '101', 10, CREAM, { 'text-anchor': 'middle', transform: 'rotate(-8 37 439)' }));
  // Ballpoint pen lying diagonally on right desk
  add(props, line('M338 564L374 636', '#161E2B', 7), line('M339 565L373 634', '#4A6B82', 4.5), fill('M335 557L343 563L337 568Z', '#D8CEB4'));
  // Coffee ring stain + guard's ceramic mug corner on top-right
  add(props, el('circle', { cx: 356, cy: 322, r: 22, fill: 'none', stroke: '#23160E', 'stroke-width': 2.6, opacity: 0.42 }));
  add(props, el('circle', { cx: 382, cy: 294, r: 28, fill: '#9E473E', stroke: '#0B1222', 'stroke-width': 2 }), el('circle', { cx: 382, cy: 294, r: 21, fill: '#2B1B12' }), oval(376, 288, 7, 3, '#7C5842', { opacity: 0.35 }));
  add(svg, props);

  // 4. Vintage VHS Deck with wood-grain side cheeks & tactile details
  const deck = el('g', { class: 'vhs-deck' });
  add(deck, fill('M34 268H364V286H34Z', '#090C14', { opacity: 0.55 }));
  add(deck, sheet('M42 142L348 142L364 176L26 176Z', '#2E394B', { depth: 0, rim: 0.22 }));
  // Wood side cheeks
  add(deck, sheet('M26 176H42V272H26Z', '#5A3D2B', { depth: 1 }), sheet('M348 176H364V272H348Z', '#5A3D2B', { depth: 1 }));
  add(deck, sheet('M40 176H350V272H40Z', '#1A2230', { depth: 3, edge: 2 }));
  add(deck, fill(box(48, 184, 294, 78), '#111722'));
  // Tape slot + recessed cavity + hinged brushed-metal flap
  add(deck, fill(box(58, 195, 194, 38), '#060A11', { class: 'vhs-slot' }));
  add(deck, sheet(box(62, 198, 186, 32), '#293547', { depth: 1, cls: 'vhs-flap' }), line('M68 204H242', '#3F5068', 1.2, { opacity: 0.55 }), text(155, 219, 'VHS · HI-FI STEREO', 10.5, '#9CB0C9', { 'text-anchor': 'middle', 'letter-spacing': 1.3 }));
  // Right panel: glowing LED + phosphor LCD counter + tactile buttons + vent slits
  add(deck, el('circle', { cx: 270, cy: 204, r: 4.5, fill: '#C23B32', class: 'vhs-led' }));
  add(deck, sheet(box(282, 194, 52, 22), '#091513', { depth: 0 }), text(308, 209, '00:55', 11, '#8BD19F', { 'text-anchor': 'middle' }));
  for (let i = 0; i < 3; i++) add(deck, sheet(box(264 + i * 24, 226, 20, 16), '#2E3B4E', { depth: 1 }));
  add(deck, text(274, 238, '◀', 9, CREAM, { 'text-anchor': 'middle' }), text(298, 238, '▶', 9, CREAM, { 'text-anchor': 'middle' }), text(322, 238, '■', 9, '#D9776C', { 'text-anchor': 'middle' }));
  for (let x = 62; x <= 146; x += 10) add(deck, line(`M${x} 244V254`, '#263244', 2.4));
  add(svg, deck);

  // 5. Hero VHS Cassette (Match-Cut resting spot: x=78..312, y=388..528)
  const rig = el('g', { class: 'vhs-tape-rig' });
  const tape = el('g', { class: 'vhs-tape' });
  // Deep paper-theater desk contact shadow
  add(tape, fill('M86 402H320V542H86Z', '#090C14', { opacity: 0.58, class: 'vhs-tape-shadow' }));
  // Cassette molded shell + upper dust flap + corner screw indents
  add(tape, sheet('M78 388H312V528H78Z', '#1D2636', { depth: 3, edge: 2 }));
  add(tape, sheet('M78 388H312V408H78Z', '#2C384D', { depth: 0, rim: 0.28 }));
  add(tape, line('M84 408H306', '#0B101A', 2.2), line('M86 393H304', '#42526B', 1.2, { opacity: 0.45 }));
  for (const [sx, sy] of [[88, 416], [302, 416], [88, 520], [302, 520]]) add(tape, el('circle', { cx: sx, cy: sy, r: 2.3, fill: '#0E141F' }));
  // Left & right transparent reel windows with realistic magnetic tape coils & spoked white hubs
  for (const [cx, coilR] of [[136, 20], [254, 15]]) {
    add(tape, fill(box(cx - 30, 418, 60, 38), '#0A0F18'));
    add(tape, el('circle', { cx, cy: 437, r: coilR, fill: '#221C18', stroke: '#352C26', 'stroke-width': 1.5 }));
    add(tape, el('circle', { cx, cy: 437, r: 9.5, fill: '#ECE4D0' }));
    for (let a = 0; a < 360; a += 60) {
      const rad = (a * Math.PI) / 180;
      add(tape, line(`M${cx + Math.cos(rad) * 3.5} ${437 + Math.sin(rad) * 3.5}L${cx + Math.cos(rad) * 8.5} ${437 + Math.sin(rad) * 8.5}`, '#1A2230', 1.6));
    }
    add(tape, el('circle', { cx, cy: 437, r: 3.4, fill: INK }));
    // Subtle window glass shine
    add(tape, fill(`M${cx - 26} 418h14l-10 38h-4Z`, '#DCEBC8', { opacity: 0.08 }));
  }
  // Center tape bridge window
  add(tape, fill(box(172, 426, 46, 22), '#121926'), line('M176 437H214', '#38465C', 1.4, { opacity: 0.5 }));

  // Center paper sticker label with editable <text> slots & toggleable wear layers
  const sticker = el('g', { class: 'vhs-sticker' });
  add(sticker, sheet('M100 464H290V516H100Z', '#F2E9D3', { depth: 1 }));
  add(sticker, fill('M100 464H112V516H100Z', '#B23A30'));
  add(sticker, line('M120 492H280M120 508H280', '#C9BFA4', 1.2));
  add(sticker, text(122, 486, label, 13, INK, { class: 'vhs-label-title', 'data-tape-slot': 'label' }));
  add(sticker, text(282, 485, loopTag, 12, '#A8352C', { class: 'vhs-label-loop', 'data-tape-slot': 'loop', 'text-anchor': 'end' }));
  add(sticker, text(122, 504, tapeCount || 'หอพักกะดึก · ตี 1 – ตี 5', 11, '#5A5347', { class: 'vhs-label-sub', 'data-tape-slot': 'sub' }));
  // Toggleable paper crease + dog-ear + pen scratch on sticker
  const creaseG = el('g', { class: 'vhs-label-crease', 'data-tape-slot': 'crease' });
  add(creaseG, line('M154 464L168 486L160 516M228 464L214 494L224 516', '#B3A486', 1.5, { opacity: 0.78 }));
  add(creaseG, fill('M276 464H290V478Z', '#C7B896', { opacity: 0.92 }));
  add(creaseG, line('M254 477L284 489', '#7D2620', 1.6, { opacity: 0.72 }));
  add(sticker, creaseG);
  add(tape, sticker);

  // Toggleable cracked cassette casing
  const cr = el('g', { class: 'vhs-tape-crack', 'data-tape-slot': 'crack' });
  add(cr, line('M274 388L258 416L268 438L246 472L254 504L242 528', '#080B12', 2.8));
  add(cr, line('M258 416L294 426M246 472L224 484', '#080B12', 1.7));
  add(cr, line('M275.5 388L259.5 416L269.5 438L247.5 472L255.5 504L243.5 528', '#C8D2DE', 1, { opacity: 0.45 }));
  add(tape, cr);

  // Optional sticky note stuck on top-right corner with masking tape strip
  if (stickyNote) {
    const note = el('g', { class: 'vhs-note', transform: 'rotate(-2.5 268 378)' });
    add(note, sheet('M186 336H354V406L340 420H186Z', '#EBD67D', { depth: 2 }));
    add(note, fill('M340 406H354L340 420Z', '#C7B058'));
    // Translucent masking tape strip holding top of note
    add(note, fill('M244 328H296V343H244Z', '#EDE4CE', { opacity: 0.65, transform: 'rotate(3 270 335)' }));
    const words = stickyNote.split(' ');
    let l1 = '', l2 = '';
    for (const w of words) {
      if ((l1 + ' ' + w).trim().length <= 18) l1 = (l1 + ' ' + w).trim();
      else l2 = (l2 + ' ' + w).trim();
    }
    add(note, text(198, 366, l1, 13.5, '#2A2218'));
    if (l2) add(note, text(198, 388, l2, 13.5, '#2A2218'));
    add(tape, note);
  }
  add(rig, tape);

  // 6. Organic paper-cut hand matching svgRig.js zoomHands (HAND_D / HAND_X) + guard wristwatch + Paper-Break piece
  if (handVisible) {
    const skin = '#E4BC9C';
    const skinShade = shade(skin, 0.85);
    const crease = shade(skin, 0.7);
    const hand = el('g', { class: 'vhs-hand' });
    // Guard uniform cuff (angled paper cut with stitching & button)
    add(hand, sheet('M116 654L270 646L290 780H98Z', '#223349', { depth: 2, edge: 2 }));
    add(hand, line('M120 663L267 655', '#3B506B', 2.8));
    add(hand, line('M124 672L265 664', '#162233', 1.4, { 'stroke-dasharray': '5 4' }));
    add(hand, el('circle', { cx: 244, cy: 678, r: 4.2, fill: '#3B506B', stroke: '#0F1826', 'stroke-width': 1.4 }));

    // Guard digital wristwatch peeking above left cuff
    const watch = el('g', { class: 'vhs-watch' });
    add(watch, sheet('M138 634L232 628L233 644L139 650Z', '#1A2230', { depth: 1 }));
    add(watch, sheet('M148 625L182 623L184 651L150 653Z', '#2B3647', { depth: 2 }));
    add(watch, fill('M153 630L178 629L179 646L154 647Z', '#12221D'));
    add(watch, text(166, 642, '00:55', 7.5, '#8BD19F', { 'text-anchor': 'middle', transform: 'rotate(-3 166 642)' }));

    // Normal 5-finger organic hand gripping lower edge of the VHS cassette
    const palmD = 'M144 656L138 598Q114 584 102 558Q94 542 106 537Q117 534 128 548L142 560L142 516Q143 503 154 503Q165 503 166 516L168 542L173 506Q174 493 185 493Q196 493 197 506L198 542L204 510Q206 498 216 499Q227 501 226 514L223 546L234 522Q239 512 248 516Q257 520 253 533L242 590Q238 614 230 626L232 652Z';
    // Subtle paper misprint shadow behind hand (only visible on Bad End Paper-Break)
    add(hand, fill(palmD, '#4A8C95', { opacity: 0.45, transform: 'translate(-4 -2)', class: 'vhs-hand-break' }));
    add(hand, sheet(palmD, skin, { depth: 3, edge: 3 }));
    // Dimensional shading between fingers & along right palm edge
    add(hand, fill('M220 554L242 590Q238 614 230 626L231 648H202Q218 606 220 554Z', skinShade, { opacity: 0.44 }));
    add(hand, line('M167 518V546M198 514V546M224 522L221 550', skinShade, 2.2, { opacity: 0.65 }));
    // Signature palm & knuckle creases from svgRig.js
    add(hand, line('M146 574Q176 560 226 568M152 594Q174 584 208 590M148 568Q158 594 154 622', crease, 2.4));
    add(hand, line('M147 526h14M178 516h15M208 521h14M236 536l11 3', crease, 2.2));
    // Subtle nails at fingertips
    for (const [nx, ny] of [[154, 509], [185, 499], [215, 505], [244, 522]]) {
      add(hand, oval(nx, ny, 4.6, 3.2, '#F5DEC8', { opacity: 0.7 }));
    }
    add(hand, watch);

    // Toggleable subtle Paper-Break overlay (Bad End): extra-long middle finger (HAND_X) + peeling paper corner at wrist
    const brk = el('g', { class: 'vhs-hand-break', 'data-tape-slot': 'hand-break' });
    // Middle finger extends 1 eerie segment higher onto the cassette label (exact HAND_X silhouette)
    add(brk, sheet('M173 526L172 468Q173 454 185 454Q197 454 198 468L197 526Z', skin, { depth: 2, edge: 2 }));
    add(brk, oval(185, 461, 4.8, 3.2, '#F5DEC8', { opacity: 0.7 }));
    add(brk, line('M177 478h16M177 494h16M177 510h16', crease, 2.2));
    // Peeling paper corner at the right wrist revealing dark hollow void + pale cream paper backing
    add(brk, fill('M206 648L234 646L232 606Z', '#090E1A'));
    add(brk, sheet('M206 648L232 606L202 616Z', '#EDE3CE', { depth: 1 }));
    add(brk, line('M206 648L232 606', '#7C6C54', 1.2));
    add(hand, brk);
    add(rig, hand);
  }
  add(svg, rig);

  // Subtle corner framing + optional VHS OSD
  add(svg, fill('M0 0H390V760H0ZM18 18V742H372V18Z', '#050810', { opacity: 0.42, 'fill-rule': 'evenodd' }));
  if (osd) {
    add(svg, sheet('M22 24H206V52H22Z', '#09101E', { depth: 0 }), text(32, 43, osd, 13, '#DCEBC8', { class: 'vhs-osd-text' }));
  }
  return svg;
}

/**
 * Paper-cut cracked CCTV lens + STOP / END OF TAPE overlay for Outro.
 * Set cracked=false for Good/Survived endings (clean STOP without broken glass).
 */
export function renderCameraCrackOverlay(opts = {}) {
  const { status = '■ STOP · END OF TAPE', sub = 'NO SIGNAL · CAM_00', cracked = true } = opts;
  const svg = el('svg', { viewBox: '0 0 390 760', preserveAspectRatio: 'none', class: 'cam-crack-overlay', 'aria-hidden': 'true' });

  // Scanlines + dim static veil
  for (let y = 0; y < 760; y += 6) add(svg, el('rect', { y, width: 390, height: 1.5, fill: '#060A12', opacity: 0.2 }));

  if (cracked) {
    const cg = el('g', { class: 'cam-crack-lines' });
    // Angular dark glass shards near impact corner (312, 228)
    add(cg, fill('M312 228L390 142V264Z', '#070B14', { opacity: 0.32 }));
    add(cg, fill('M312 228L238 156L354 96Z', '#10192A', { opacity: 0.24 }));
    add(cg, fill('M312 228L284 352L390 318Z', '#0A101D', { opacity: 0.28 }));
    // Primary jagged paper-cut fracture paths
    const cracks = [
      'M312 228L254 186L194 176L122 118L44 86',
      'M312 228L244 264L168 292L92 346L0 388',
      'M312 228L290 316L252 412L216 534L178 680',
      'M312 228L356 164L390 112',
      'M312 228L364 268L390 310',
      'M312 228L268 134L240 0',
      'M244 264L214 334L144 430',
      'M194 176L164 236',
    ];
    for (const d of cracks) {
      add(cg, line(d, '#070B14', 3.4));
      add(cg, line(d, '#ECE5D2', 1.1, { opacity: 0.55 }));
    }
    // Impact core star
    add(cg, oval(312, 228, 7, 7, '#070B14'), oval(312, 228, 3, 3, '#ECE5D2', { opacity: 0.65 }));
    // Horizontal VHS tear strip across the break
    add(cg, fill('M0 222H390V232H0Z', '#DCEBC8', { opacity: 0.14 }));
    add(svg, cg);
  }

  // STOP OSD badge replacing REC
  const osd = el('g', { class: 'cam-stop-osd' });
  add(osd, sheet('M20 26H226V60H20Z', '#080D18', { depth: 0 }));
  add(osd, fill('M30 37H42V49H30Z', '#C23B32'));
  add(osd, text(50, 48, status.replace(/^■\s*/, ''), 13.5, '#F4ECD8'));
  add(osd, text(22, 78, sub, 12, '#A7B9C9'));
  add(svg, osd);
  return svg;
}

const ICONS = {
  idcard: (g) => add(g, sheet('M3 8H37V32H3Z', '#BFD0C2', { edge: 2 }), fill('M7 13H16V26H7Z', '#5F7A80'), line('M20 15H32M20 20H29M20 25H32', '#4C6864', 2)),
  keycard: (g) => add(g, sheet('M9 4H31V36H9Z', '#4A6B7D', { edge: 2 }), fill('M9 10H31V16H9Z', INK), el('circle', { cx: 20, cy: 27, r: 4, fill: '#E2B04A' })),
  slip: (g) => add(g, sheet('M9 3H31V36L27 32L23.5 36L20 32L16.5 36L13 32L9 36Z', '#FFF9EA', { edge: 1 }), line('M13 10H27M13 16H24M13 22H27', '#7C8078', 2)),
  book: (g) => add(g, sheet('M5 6H34V35H5Z', '#6B3F43', { edge: 2 }), fill('M9 9H31V31H9Z', CREAM), line('M13 15H27M13 20H27M13 25H22', '#8D8265', 2), fill('M5 6H9V35H5Z', '#4B2A30')),
  phone: (g) => add(g, sheet('M10 3H30V37H10Z', INK, { edge: 2 }), fill('M12.500 7H27.500V31H12.500Z', '#9DBBA7'), fill('M15 11H23V16H17L15 18ZM25 20H18V25H23L25 27Z', CREAM), el('circle', { cx: 20, cy: 34, r: 1.4, fill: CREAM })),
  notice: (g) => add(g, sheet('M7 6L33 5L34 35L8 36Z', CREAM, { edge: 2 }), sheet('M14 2H27V9H14Z', '#D8BE83', { depth: 0 }), line('M13 16H28M13 22H28M13 28H22', '#8B2626', 2.4)),
  talk: (g) => add(g, sheet('M4 7H36V27H20L12 35V27H4Z', CREAM, { edge: 2 }), oval(13, 17, 2.4, 2.4, INK), oval(20, 17, 2.4, 2.4, INK), oval(27, 17, 2.4, 2.4, INK)),
  inspect: (g) => add(g, line('M24 24L34 34', '#7A5137', 7), sheet('M16 4a12 12 0 1 0 .01 0Z', INK, { edge: 1 }), oval(16, 16, 8.5, 8.5, '#DCEBC8'), oval(16, 16, 5, 3.6, '#FFFDF7'), oval(16, 16, 2.4, 2.8, INK)),
  sound: (g) => add(g, sheet('M5 15H12L21 7V33L12 25H5Z', CREAM), line('M26 14Q30 20 26 26M31 10Q38 20 31 30', CREAM, 3)),
  mute: (g) => add(g, sheet('M5 15H12L21 7V33L12 25H5Z', CREAM), line('M27 15L36 25M36 15L27 25', '#D9776C', 3.4)),
  open: (g) => add(g, sheet('M6 4H30V36H6Z', '#24483C', { depth: 0 }), sheet('M6 4L23 9V40L6 36Z', '#C79A68', { depth: 1 }), el('circle', { cx: 19, cy: 24, r: 2, fill: INK })),
  deny: (g) => { for (let i = 0; i < 5; i++) add(g, sheet(box(4, 4 + i * 6.4, 32, 5.6), i % 2 ? '#CFC4A6' : CREAM, { depth: 1 })); return add(g, line('M31 4V38', '#6B5A44', 2)); },
  settings: (g) => add(g, el('circle', { cx: 20, cy: 20, r: 10, fill: 'none', stroke: CREAM, 'stroke-width': 4.5 }), line('M20 4V9M20 31V36M4 20H9M31 20H36M8.7 8.7L12.2 12.2M27.8 27.8L31.3 31.3M31.3 8.7L27.8 12.2M12.2 27.8L8.7 31.3', CREAM, 4)),
  lock: (g) => add(g, line('M13 18V12A7 7 0 0 1 27 12V18', CREAM, 3.2), sheet('M9 17H31V34H9Z', '#D9B24C', { depth: 1 }), el('circle', { cx: 20, cy: 25, r: 2.6, fill: INK })),
  coffee: (g) => add(g, sheet('M8 15H27V29Q27 34 21 34H14Q8 34 8 29Z', CREAM, { depth: 1 }), line('M27 18Q34 18 34 23Q34 28 27 28', CREAM, 3), line('M13 10Q12 7 14 5M21 10Q20 7 22 5', '#D9B24C', 2.4)),
  play: (g) => add(g, sheet('M11 7L33 20L11 33Z', CREAM, { depth: 1 })),
  eye: (g) => add(g, sheet('M4 20Q20 7 36 20Q20 33 4 20Z', CREAM, { depth: 1 }), oval(20, 20, 6.2, 6.2, '#4C6864'), oval(20, 20, 2.8, 2.8, INK), oval(18.2, 18.2, 1.1, 1.1, '#FFFDF7')),
  eyeOff: (g) => add(g, sheet('M4 20Q20 7 36 20Q20 33 4 20Z', '#CFC4A6', { depth: 1 }), oval(20, 20, 5.4, 5.4, '#5F6C74'), line('M7 33L33 7', '#D9776C', 3.6)),
};

export function renderIcon(name) {
  const svg = el('svg', { viewBox: '0 0 40 40', class: `icon icon-${name}`, 'aria-hidden': 'true' });
  const g = el('g');
  (ICONS[name] || ICONS.notice)(g);
  return add(svg, g);
}

export { shade };
