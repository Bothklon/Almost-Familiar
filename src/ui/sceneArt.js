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

const ROOMS = [4, 3, 2, 1].map((f) => [1, 2, 3, 4].map((n) => `${f}0${n}`));

/** Dorm front for the title and ending screens. rooms: {101:'SAFE', ...}. Do not show live hidden states during play. */
export function renderDormFacade({ rooms = {}, time = 'night', watcher = null, tall = true } = {}) {
  const dawn = time === 'dawn';
  const svg = el('svg', { viewBox: tall ? '40 10 310 496' : '0 0 390 520', class: `facade is-${time}`, preserveAspectRatio: tall ? 'xMidYMax meet' : 'xMidYMid slice', role: 'img', 'aria-label': 'หอพักสี่ชั้น' });
  add(svg, el('rect', { x: -900, y: -900, width: 2200, height: 2400, fill: dawn ? '#B9A9A0' : '#16243D' }), el('circle', { cx: 296, cy: 42, r: 25, fill: dawn ? '#E8C58E' : '#CDD2B8' }));
  add(svg, sheet('M-900 230H-120V196H-40V178H50V140H96V520H-900ZM300 160H346V194H430V240H520V214H1300V520H300Z', dawn ? '#8F8B90' : '#20324E', { depth: 0, rim: 0.12 }));
  add(svg, sheet('M58 78H332V488H58Z', dawn ? '#B8B5A2' : '#54676D', { depth: 3, edge: 3 }), sheet('M46 66H344V84H46Z', dawn ? '#8A5A50' : '#6B3F43', { depth: 2, edge: 2 }));
  add(svg, sheet('M92 40H136V66H92Z', '#6E8187', { depth: 1 }), line('M262 66V34M252 42H272M255 50H269', NIGHT, 3));
  ROOMS.forEach((row, r) => {
    const y = 100 + r * 84;
    row.forEach((id, c) => {
      const x = 74 + c * 63;
      const st = rooms[id] || (id === '404' ? 'VACANT' : 'SAFE');
      const lit = st === 'SAFE' && (r * 4 + c) % 3 !== 1;
      const pane = st === 'BREACHED' ? '#C4D3B2' : lit ? '#D3B064' : '#1B2A42';
      add(svg, sheet(box(x, y, 50, 46), dawn ? '#8E8B7B' : '#3B4B58', { depth: 1 }), fill(box(x + 5, y + 5, 40, 36), pane));
      if (lit) add(svg, fill(`M${x + 5} ${y + 5}h13l-4 36h-9ZM${x + 45} ${y + 5}h-9l3 36h6Z`, '#8B4F58'));
      if (st === 'BREACHED' || watcher === id) add(svg, fill(`M${x + 14} ${y + 41}v-8q3 -5 7 -6q-4 -13 4 -15q9 2 5 15q5 1 8 6v8Z`, NIGHT));
      if (st === 'SILENCED') add(svg, line(`M${x + 9} ${y + 10}l32 26M${x + 41} ${y + 10}l-32 26`, '#6E7C80', 5));
      add(svg, line(`M${x + 25} ${y + 5}v36`, dawn ? '#8E8B7B' : '#3B4B58', 3));
      add(svg, sheet(box(x - 4, y + 48, 58, 6), dawn ? '#7C7969' : '#7D8B88', { depth: 1 }));
    });
    add(svg, line(`M62 ${y + 66}H328`, NIGHT, 2, { opacity: 0.25 }));
  });
  // Guard booth in front: the only warm-white light on the ground.
  add(svg, fill('M136 446H254L306 520H84Z', '#DCEBC8', { opacity: 0.18 }));
  add(svg, sheet('M146 424H244V500H146Z', '#8E6A48', { depth: 3, edge: 2 }), sheet('M136 412H254V428H136Z', '#B23A30', { depth: 2, edge: 2 }), sheet('M158 438H232V470H158Z', '#EDF5D8', { depth: 0 }));
  add(svg, fill('M184 470V459Q187 453 191 452Q187 441 195 440Q203 441 199 452Q203 453 206 459V470Z', INK));
  add(svg, sheet('M-900 502L1300 490V1500H-900Z', dawn ? '#6F7479' : '#2C3C50', { depth: 0 }));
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
};

export function renderIcon(name) {
  const svg = el('svg', { viewBox: '0 0 40 40', class: `icon icon-${name}`, 'aria-hidden': 'true' });
  const g = el('g');
  (ICONS[name] || ICONS.notice)(g);
  return add(svg, g);
}

export { shade };
