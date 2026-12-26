/**
 * Layered paper-cut character rig (art only, no game rules).
 * renderPortraitSVG(svgLayers, anomalyOverrides, expressionState) -> <svg>
 * renderInspectZoomSVG(zone, zoneData, baseLayers) -> <svg>
 * Built with createElementNS only: no innerHTML, no <filter>, no blur, no gradients.
 */
import { renderNamwan, zoomNamwan } from './heroNamwan.js';
import { renderMuek, zoomMuek } from './heroMuek.js';
import { renderWit, zoomWit } from './heroWit.js';
import * as F1 from './heroFloor1.js';
import * as F2 from './heroFloor2.js';
import * as F3 from './heroFloor3.js';
import * as F4 from './heroFloor4.js';
import * as RD from './heroRiders.js';
import * as GS from './heroGuests.js';
import * as T2 from './heroTape2.js';
import { monsterHero } from './monsters.js';
import { addLegs } from './walkKit.js';

/** Hand-drawn residents: svgLayers.hero picks one instead of the shared parts. */
const PEOPLE = {
  hero_namwan: { render: renderNamwan, zoom: zoomNamwan }, hero_muek: { render: renderMuek, zoom: zoomMuek }, hero_wit: { render: renderWit, zoom: zoomWit },
  hero_toey: F1.TOEY, hero_mook: F1.MOOK, hero_mok: F1.MOK, hero_bua: F1.BUA,
  hero_keng: F2.KENG, hero_fuse: F2.FUSE, hero_bas: F2.BAS,
  hero_oat: F3.OAT, hero_ton: F3.TON, hero_ice: F3.ICE,
  hero_benz: F4.BENZ, hero_jean: F4.JEAN, hero_may: F4.MAY,
  hero_kong: RD.KONG, hero_dech: RD.DECH, hero_earn: RD.EARN,
  hero_fon: GS.FON, hero_boss: GS.BOSS, hero_wai: GS.WAI,
  hero_t2_pim: T2.T2_PIM, hero_t2_somchai: T2.T2_SOMCHAI, hero_t2_fah: T2.T2_FAH, hero_t2_ball: T2.T2_BALL,
  hero_t2_mint: T2.T2_MINT, hero_t2_jek: T2.T2_JEK, hero_t2_game: T2.T2_GAME, hero_t2_prang: T2.T2_PRANG,
  mon_grin: monsterHero('grin'), mon_eyes: monsterHero('eyes'), mon_neck: monsterHero('neck'), mon_hands: monsterHero('hands'), mon_rip: monsterHero('rip'),
};
const HEROES = Object.fromEntries(Object.entries(PEOPLE).map(([k, v]) => [k, v.render]));
const HERO_ZOOMS = Object.fromEntries(Object.entries(PEOPLE).map(([k, v]) => [k, v.zoom]));

const NS = 'http://www.w3.org/2000/svg';

export const INK = '#1B2136';
export const CREAM = '#F4ECD8';
const SHADOW = '#0B1222';
const RIM = '#FFF8EB';

export const SKINS = Object.freeze([
  ['#F2D3BA', '#D9AC8D'],
  ['#E3B58F', '#C48F69'],
  ['#BE8660', '#966244'],
  ['#F8DFCE', '#E2BBA3'],
]);

/** Rule ids used in data files -> what the rig draws. */
export const RULE_OVERRIDES = Object.freeze({
  anom_dead_eyes: { eyeHighlight: 'none' },
  anom_uniform_teeth: { teeth: 'uniform' },
  anom_extra_joint: { hand: 'extraJoint' },
  anom_neck_seam: { neck: 'seam' },
  anom_mirrored_ear: { ear: 'mirrored' },
  fp_red_tired_eyes: { eyes: 'tired' },
  fp_white_teeth: { teeth: 'white' },
  fp_paint_stain: { hand: 'paint' },
  fp_soil_hands: { hand: 'soil' },
  fp_neck_plaster: { neck: 'plaster' },
  fp_new_piercing: { ear: 'piercing' },
});

export function el(tag, attrs = {}, text) {
  const node = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) if (v !== null && v !== undefined) node.setAttribute(k, String(v));
  if (text !== undefined) node.textContent = String(text);
  return node;
}
export const add = (parent, ...kids) => { for (const k of kids) if (k) parent.appendChild(k); return parent; };
export const fill = (d, color, attrs = {}) => el('path', { d, fill: color, ...attrs });
export const line = (d, color, width = 2, attrs = {}) => el('path', {
  d, fill: 'none', stroke: color, 'stroke-width': width, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', ...attrs,
});
export const oval = (cx, cy, rx, ry, color, attrs = {}) => el('ellipse', { cx, cy, rx, ry, fill: color, ...attrs });

/** Darken (<1) or lighten (>1) a #RRGGBB colour. */
export function shade(hex, k) {
  if (!/^#[0-9a-f]{6}$/i.test(hex || '')) return INK;
  return `#${[1, 3, 5].map((i) => Math.max(0, Math.min(255, Math.round(parseInt(hex.slice(i, i + 2), 16) * k))).toString(16).padStart(2, '0')).join('')}`;
}

const CAST = { 0: [], 1: [[2, 3, 0.2]], 2: [[2, 3, 0.26], [5, 7, 0.12]], 3: [[3, 4, 0.3], [7, 9, 0.16], [12, 15, 0.08]] };

/** One sheet of card: hard stepped shadow, cut edge, face, lit rim. */
export function sheet(d, color, { depth = 1, edge = 0, rim = 0.4, rule = null, cls = null } = {}) {
  const g = el('g', { class: cls });
  for (const [x, y, o] of CAST[depth]) add(g, fill(d, SHADOW, { opacity: o, transform: `translate(${x} ${y})`, 'fill-rule': rule }));
  if (edge) add(g, fill(d, shade(color, 0.7), { transform: `translate(0 ${edge})`, 'fill-rule': rule }));
  add(g, fill(d, color, { 'fill-rule': rule }));
  if (rim) add(g, line(d, RIM, 1, { opacity: rim, transform: 'translate(-.4 -.6)' }));
  return g;
}

const HEADS = {
  face_oval_01: 'M70 96Q67 45 117 42Q172 43 171 97L169 130Q164 160 142 174Q121 183 100 174Q76 160 71 130Z',
  face_round_01: 'M62 104Q60 47 118 44Q180 45 178 105L176 130Q170 164 140 174Q120 179 99 174Q68 164 64 130Z',
  face_square_01: 'M68 92Q68 45 119 43Q173 44 172 94L173 138L159 164Q142 176 120 176Q97 176 80 164L67 138Z',
  face_gaunt_01: 'M69 92Q67 46 119 43Q172 44 171 93L169 122Q162 140 154 154L139 172Q120 181 102 172L86 154Q76 140 71 122Z',
  face_heart_01: 'M64 92Q66 44 118 42Q174 44 175 92Q176 128 152 156L130 177Q120 182 110 177L88 156Q65 128 64 92Z',
  face_long_01: 'M73 90Q70 44 119 42Q168 44 167 90L166 138Q162 166 142 181Q121 190 99 181Q79 166 74 138Z',
  face_wide_01: 'M58 104Q58 46 118 44Q182 45 181 104L180 136Q172 168 144 177Q120 182 96 177Q68 168 60 136Z',
};

const HAIR = {
  hair_short_01: {
    front: 'M65 108L61 78L71 52L93 35L121 29L150 35L170 53L180 80L176 108L168 87L159 73L139 81L128 69L107 83L92 73L77 89Z',
    lines: 'M84 56Q100 42 118 42M134 42Q154 48 162 62',
  },
  hair_bob_01: {
    back: 'M57 92Q52 30 120 26Q188 30 184 92L190 158L172 178L70 178L51 158Z',
    front: 'M66 112L63 72Q74 35 119 31Q167 35 178 72L175 112L167 86L152 91L140 85L124 92L108 85L93 91L79 86Z',
    lines: 'M86 62L82 78M104 52L102 76M126 50L127 80M148 56L152 78',
  },
  hair_long_01: {
    back: 'M57 92Q52 28 120 25Q188 28 184 92L196 226L168 246L72 246L45 226Z',
    front: 'M65 132L61 78Q72 33 121 29Q170 33 180 78L176 132L167 96Q142 84 124 52Q104 86 76 97Z',
    lines: 'M122 34L124 50M106 56Q94 74 78 82M140 56Q152 74 168 82',
  },
  hair_bun_01: {
    back: 'M94 34Q86 2 119 0Q153 2 146 34Z',
    front: 'M66 110L63 74Q76 37 120 33Q166 37 178 74L175 110L166 83Q130 80 106 57Q94 80 75 88Z',
    lines: 'M110 42Q134 58 164 70M98 46Q86 58 76 74M104 14Q118 6 134 14',
  },
  hair_spiky_01: {
    front: 'M64 110L54 74L69 72L62 48L83 50L84 26L104 38L118 17L131 37L153 25L156 48L178 45L171 70L186 78L176 110L168 86L150 76L136 84L120 72L104 84L90 75L76 88Z',
    lines: 'M92 46L98 62M120 34L122 56M148 44L142 62',
  },
  hair_parted_01: {
    front: 'M65 114L61 78Q70 36 119 31Q170 34 180 78L176 114L169 88Q152 82 145 50Q124 80 77 92Z',
    lines: 'M145 38L145 50M130 46Q110 68 82 76M154 48Q160 64 170 72',
  },
  hair_messy_01: {
    back: 'M60 98L50 66L64 60L62 38L82 40L92 20L110 30L128 14L142 30L164 24L164 42L186 48L178 66L192 80L182 122L58 124Z',
    front: 'M64 122L58 88L62 62L78 44L98 40L112 28L130 36L150 32L166 50L180 66L182 94L175 122L169 98L158 104L150 84L140 100L128 80L117 102L106 82L94 106L86 86L74 98Z',
    lines: 'M96 48L90 72M118 38L116 66M146 42L152 66M168 64L172 82',
  },
  hair_ribbon_01: {
    back: 'M58 92Q52 28 120 25Q188 28 183 92L190 176L172 208L156 176H84L68 208L50 176Z',
    front: 'M65 126L61 80Q72 34 120 30Q168 34 179 80L175 126L167 98L156 92L142 96L128 90L113 96L98 91L84 97L75 98Z',
    lines: 'M96 48L90 76M120 40L120 70M146 48L151 76',
  },
  hair_curly_01: {
    front: 'M64 112Q50 104 58 90Q46 78 60 68Q54 50 74 48Q76 30 96 34Q106 18 122 28Q140 16 150 32Q170 30 170 48Q188 54 180 70Q194 82 182 94Q188 108 176 114Q168 104 170 92Q158 96 154 84Q142 92 136 80Q124 90 116 80Q106 90 98 80Q88 92 82 84Q76 98 70 94Q72 106 64 112Z',
    lines: 'M78 62Q86 54 92 62M108 44Q116 38 122 46M142 50Q150 44 156 52M100 66Q106 60 112 66M136 66Q142 60 148 66',
  },
  hair_ponytail_01: {
    back: 'M146 38Q200 26 210 80Q218 132 196 176Q180 154 184 122Q178 84 150 66Z',
    front: 'M66 108L63 76Q74 36 120 33Q166 36 178 76L175 108L167 84Q146 78 128 56Q104 78 76 90Z',
    lines: 'M126 40L128 52M104 48Q92 66 78 76M142 44Q156 58 168 68',
  },
  hair_twintails_01: {
    back: 'M70 58Q28 56 28 108Q26 162 44 190Q64 160 62 118ZM170 58Q212 56 212 108Q214 162 196 190Q176 160 178 118Z',
    front: 'M66 110L62 76Q74 35 120 32Q166 35 178 76L175 110L168 92L148 88L122 91L96 88L74 94Z',
    lines: 'M120 36V60M98 44L92 72M144 44L150 72',
  },
  hair_buzz_01: {
    front: 'M66 98L64 78Q74 42 120 39Q166 42 176 78L175 98L167 78L152 70L120 66L88 70L74 78Z',
    lines: 'M92 56l4 -3M108 50l4 -2M126 49l4 1M144 54l4 3M100 62l3 -2M134 60l3 1',
  },
  hair_thinning_01: {
    front: 'M66 112L61 86Q62 70 74 60L80 80L70 96ZM174 112L179 86Q178 70 166 60L160 80L170 96ZM84 60Q112 34 156 54Q118 48 84 60Z',
    lines: 'M88 64Q116 48 150 60M68 76L72 86M172 76L168 86',
  },
  hair_wavy_01: {
    back: 'M58 92Q50 26 120 24Q190 26 184 92Q202 112 190 132Q206 152 192 172Q200 200 174 214L160 192H80L66 214Q40 200 48 172Q34 152 50 132Q38 112 58 92Z',
    front: 'M65 124L61 78Q72 32 122 29Q170 33 180 78L176 124L168 98Q156 90 150 72Q142 60 140 48Q118 84 88 88Q76 92 72 104Z',
    lines: 'M140 34L140 46M118 46Q104 68 80 76M154 50Q158 68 170 76',
  },
  hair_quiff_01: {
    front: 'M68 104L65 80L78 72L74 50L88 28L108 32L124 14L142 26L162 26L164 50L172 72L177 82L174 104L166 82L150 70L132 78L116 66L98 78L82 74L74 84Z',
    lines: 'M92 44L98 62M116 30L118 54M144 36L140 58',
  },
  hair_swept_01: {
    front: 'M64 114L60 74Q72 32 120 30Q172 32 180 78L176 106L168 86Q150 98 112 90Q92 86 82 102L72 94Z',
    lines: 'M158 44Q136 76 92 78M168 58Q152 80 124 84M136 38Q112 62 76 70',
  },
  hair_topknot_01: {
    back: 'M102 40Q96 8 120 6Q146 8 138 40Z',
    front: 'M67 100L64 78Q74 40 120 36Q166 40 177 78L174 100L166 78Q146 62 120 62Q94 62 75 78Z',
    lines: 'M112 40L96 60M120 38V58M128 40L144 60M110 18Q120 12 130 18',
  },
};

/** Raised, rounded shoulders: the painter stands with a hunched back. */
const BODY_HUNCH = 'M34 306Q34 226 66 206Q88 190 104 196L138 196Q156 190 176 206Q206 226 206 306Z';
const BODY = 'M28 306Q32 230 78 212L104 202L138 202L164 212Q208 230 212 306Z';

function normalise(o) {
  const out = {};
  const rules = Array.isArray(o) ? o : [...(o?.ruleIds || []), o?.ruleId].filter(Boolean);
  for (const id of rules) Object.assign(out, RULE_OVERRIDES[id] || {});
  if (o && !Array.isArray(o)) for (const [k, v] of Object.entries(o)) if (k !== 'ruleIds' && k !== 'ruleId') out[k] = v;
  return out;
}

function look(layers = {}) {
  const p = layers?.palette || {};
  return {
    head: HEADS[layers?.baseFace] || HEADS.face_oval_01,
    hair: HAIR[layers?.hair] || HAIR.hair_short_01,
    eyes: layers?.eyes || 'eyes_round_01',
    mouth: layers?.mouth || 'mouth_neutral_01',
    outfit: layers?.outfit || 'outfit_casual_01',
    acc: layers?.accessory || 'acc_none',
    skin: SKINS[p.skin] || SKINS[0],
    hc: p.hair || '#30293A',
    top: p.top || null,
    paint: p.paint || '#4D8E9C',
    hunch: layers?.outfit === 'outfit_painter_01',
    trim: p.trim || '#D9B24C',
    detail: layers?.detail || null,
    prop: layers?.prop || null,
  };
}

function drawOutfit(g, L) {
  const kind = L.outfit.replace('outfit_', '').replace('_01', '');
  const base = L.top || { casual: '#5F8584', hoodie: '#8B4F58', shirt: '#D8CDB4', rider: '#3F7A62', guard: '#7893A8', student: '#FFF9EA', suit: '#2F3A52', painter: '#6E7C80', tank: '#F4ECD8', scrubs: '#5F9A96', raincoat: '#D9B24C' }[kind] || '#5F8584';
  if (kind === 'hoodie' || kind === 'raincoat') add(g, sheet('M66 224Q58 176 104 178L138 178Q184 176 176 224L150 240L92 240Z', shade(base, 0.76), { depth: 2 }));
  add(g, sheet(L.hunch ? BODY_HUNCH : BODY, kind === 'tank' ? L.skin[0] : base, { depth: 3, edge: 2 }));
  add(g, fill('M164 212Q208 230 212 306H168Q174 254 164 212Z', SHADOW, { opacity: 0.16 }));
  // Neck sits on the shirt, under collars and straps.
  add(g, fill('M100 158H141V196Q143 206 153 209Q121 232 88 209Q99 206 100 196Z', L.skin[0]));
  add(g, fill('M100 170H141V184Q121 200 100 184Z', L.skin[1], { opacity: 0.75 }));
  if (kind === 'casual') {
    add(g, line('M88 210Q121 234 153 210', shade(base, 0.72), 7), line('M88 208Q121 232 153 208', shade(base, 1.18), 2));
    add(g, fill('M40 262L206 254L209 270L36 279Z', CREAM, { opacity: 0.75 }), line('M42 268L206 260', shade(base, 0.7), 2));
  } else if (kind === 'hoodie') {
    add(g, sheet('M82 211Q120 254 159 211L166 219Q121 272 74 219Z', shade(base, 1.14)));
    add(g, line('M103 242V276M138 242V268', SHADOW, 5, { opacity: 0.25 }), line('M102 240V274M137 240V266', CREAM, 3.4));
  } else if (kind === 'shirt') {
    add(g, line('M121 234V306', shade(base, 0.72), 2));
    for (const y of [250, 274]) add(g, oval(121, y, 2.6, 2.6, shade(base, 0.55)));
    add(g, sheet('M88 204L121 234L101 252L75 214Z', shade(base, 1.1)), sheet('M153 204L121 234L141 252L167 214Z', shade(base, 1.05)));
    add(g, sheet('M152 258H182V286L167 292L152 286Z', shade(base, 0.92)));
  } else if (kind === 'rider') {
    add(g, sheet('M88 203L121 232L112 246L76 215Z', shade(base, 0.72)), sheet('M153 203L121 232L130 246L166 215Z', shade(base, 0.68)));
    add(g, line('M121 234V306', CREAM, 3), line('M38 266L112 262M130 262L206 266', '#D9B24C', 9), line('M38 266L112 262M130 262L206 266', CREAM, 3));
  } else if (kind === 'student') {
    add(g, line('M121 234V306', shade(base, 0.8), 2));
    for (const y of [254, 278]) add(g, oval(121, y, 2.8, 2.8, '#C9CDD0'));
    add(g, sheet('M88 204L121 234L99 254L73 214Z', base), sheet('M153 204L121 234L143 254L169 214Z', shade(base, 0.97)));
    add(g, sheet('M150 252L156 247L162 252L156 262Z', '#C99A3B'));
  } else if (kind === 'suit') {
    add(g, fill('M86 206L121 236L156 206L142 306H100Z', '#FFF9EA'));
    add(g, sheet('M113 230H130L126 242L133 290L121 302L110 290L116 242Z', '#8B2626'));
    add(g, sheet('M90 202L121 232L108 246L82 214Z', '#FFF9EA'), sheet('M152 202L121 232L134 246L160 214Z', '#EFE5CF'));
    add(g, sheet('M82 206L60 222L70 244L62 250L106 306L112 292Z', shade(base, 1.25)), sheet('M159 206L182 222L171 244L180 250L136 306L130 292Z', shade(base, 1.15)));
  } else if (kind === 'tank') {
    add(g, sheet('M62 306V252Q80 234 84 209L97 206Q121 250 145 206L158 209Q162 234 180 252V306Z', base), line('M97 208Q121 250 145 208', shade(base, 0.76), 3));
  } else if (kind === 'apron') {
    add(g, line('M88 210Q121 232 153 210', shade(base, 0.72), 6), line('M90 240L95 208M152 240L147 208', shade(L.trim, 0.8), 6));
    add(g, sheet('M86 236H156L170 306H72Z', L.trim), sheet('M102 268H140V292H102Z', shade(L.trim, 0.88)));
  } else if (kind === 'pajama') {
    for (const [x, y] of [[48, 242], [66, 226], [84, 220], [102, 236], [140, 236], [158, 220], [176, 226], [194, 242]]) add(g, line(`M${x} ${y}V306`, L.trim, 4));
    add(g, line('M121 232V306', shade(base, 0.7), 2), sheet('M90 203Q92 232 121 234Q104 250 80 226Z', shade(base, 1.08)), sheet('M152 203Q150 232 121 234Q138 250 162 226Z', shade(base, 1.04)));
    for (const y of [254, 280]) add(g, oval(121, y, 4, 4, CREAM));
  } else if (kind === 'scrubs') {
    add(g, fill('M97 204L121 246L145 204Z', L.skin[0]), line('M92 206L121 248L150 206', shade(base, 0.72), 6));
    add(g, sheet('M148 262H184V290H148Z', shade(base, 0.92)), line('M160 256V272', '#C95C50', 4), line('M170 256V272', CREAM, 4));
  } else if (kind === 'jersey') {
    add(g, sheet('M88 205L121 238L154 205L160 212L121 250L82 212Z', L.trim), line('M40 254L66 244M176 244L202 254M37 266L64 256M178 256L205 266', L.trim, 5), line('M106 262H136L118 300', CREAM, 8));
  } else if (kind === 'raincoat') {
    add(g, sheet('M82 211Q120 250 159 211L166 219Q121 266 74 219Z', shade(base, 1.12)), line('M121 246V306', shade(base, 0.7), 3));
    for (const y of [264, 288]) add(g, oval(130, y, 4, 4, shade(base, 0.6)));
    add(g, line('M52 256v8M74 276v8M176 262v8M98 262v7M158 288v7', CREAM, 3));
  } else if (kind === 'floral') {
    for (const [x, y] of [[58, 244], [84, 262], [52, 282], [102, 288], [146, 266], [180, 246], [172, 288], [198, 274]]) {
      for (const [a, b] of [[-5, 0], [5, 0], [0, -5], [0, 5]]) add(g, oval(x + a, y + b, 4.4, 4.4, CREAM));
      add(g, oval(x, y, 3, 3, L.trim));
    }
    add(g, line('M121 234V306', shade(base, 0.72), 2), sheet('M88 204L121 234L101 252L75 214Z', shade(base, 1.12)), sheet('M153 204L121 234L141 252L167 214Z', shade(base, 1.06)));
  } else if (kind === 'overall') {
    add(g, line('M88 210Q121 232 153 210', shade(base, 0.72), 6), line('M90 250L80 214M152 250L162 214', L.trim, 11));
    add(g, sheet('M80 246H162L176 306H66Z', L.trim), sheet('M104 262H138V286H104Z', shade(L.trim, 0.86)), oval(90, 252, 4, 4, '#D9B24C'), oval(152, 252, 4, 4, '#D9B24C'));
  } else if (kind === 'clerk') {
    add(g, line('M40 256L202 256', L.trim, 9), line('M34 272L208 272', CREAM, 7), line('M31 287L211 287', L.trim, 9));
    add(g, sheet('M88 204L121 234L101 250L77 214Z', shade(base, 0.8)), sheet('M153 204L121 234L141 250L165 214Z', shade(base, 0.76)), sheet('M146 236L176 238L175 250L145 248Z', CREAM));
  } else if (kind === 'cardigan') {
    add(g, fill('M88 208Q121 236 154 208L142 306H102Z', L.trim), line('M90 210Q121 236 152 210', shade(L.trim, 0.8), 4));
    add(g, sheet('M84 206L74 212L98 306H108Z', shade(base, 1.14)), sheet('M157 206L167 212L144 306H134Z', shade(base, 1.1)));
    for (const y of [262, 284]) add(g, oval(139, y, 3, 3, shade(base, 0.6)));
  } else if (kind === 'painter') {
    add(g, line('M88 208Q121 240 154 208', shade(base, 0.72), 8), line('M88 206Q121 238 154 206', shade(base, 1.2), 2));
    // Dried paint in three studio colours, so it reads as paint.
    add(g, oval(70, 252, 9, 6, L.paint), oval(82, 264, 4, 3, L.paint), oval(58, 274, 5, 7, '#D9B24C'), oval(98, 284, 7, 4, '#4D8E9C'), oval(112, 262, 3, 4, '#D9B24C'));
  } else if (kind === 'guard') {
    add(g, line('M121 236V306', shade(base, 0.7), 2));
    add(g, sheet('M113 224L130 224L127 236L133 290L121 302L110 290L116 236Z', INK));
    add(g, sheet('M88 204L121 232L103 250L75 214Z', shade(base, 1.12)), sheet('M153 204L121 232L139 250L167 214Z', shade(base, 1.06)));
    add(g, sheet('M42 238L74 222L79 231L47 249Z', INK), sheet('M168 222L200 238L195 249L163 231Z', INK));
    add(g, sheet('M160 256L171 251L182 256V268L171 278L160 268Z', '#C99A3B'));
  }
}

function drawEyes(g, L, o, x) {
  const eyes = el('g', { class: 'rig-eyes' });
  const sleepy = L.eyes === 'eyes_sleepy_01';
  const sharp = L.eyes === 'eyes_sharp_01';
  const hollow = L.eyes === 'eyes_hollow_01';
  const lx = Math.max(-1, Math.min(1, x.lookAt?.x || 0)) * 3.4;
  const ly = Math.max(-1, Math.min(1, x.lookAt?.y || 0)) * 2.4;
  const annoyed = x.mood === 'annoyed';
  for (const side of [-1, 1]) {
    const cx = 120 + side * 25;
    const cy = 120 + (side > 0 ? 0.8 : 0); // hand-cut asymmetry
    const tilt = (sharp ? 9 : sleepy ? -7 : hollow ? -5 : 0) * -side;
    const eye = el('g', { class: `rig-eye rig-eye-${side < 0 ? 'l' : 'r'}`, transform: `rotate(${tilt} ${cx} ${cy})` });
    const white = sharp ? `M${cx - 14} ${cy + 1}Q${cx - 3} ${cy - 11} ${cx + 14} ${cy - 2}Q${cx + 7} ${cy + 9} ${cx - 5} ${cy + 8}Z`
      : `M${cx - 13} ${cy + 1}Q${cx - 11} ${cy - 11} ${cx + 1} ${cy - 11}Q${cx + 13} ${cy - 10} ${cx + 13} ${cy + 1}Q${cx + 9} ${cy + 10} ${cx} ${cy + 10}Q${cx - 10} ${cy + 10} ${cx - 13} ${cy + 1}Z`;
    // Dark circles: two stepped paper rings around the socket.
    if (hollow) add(eye, oval(cx, cy + 3, 19, 17, '#6B5468', { opacity: 0.4 }), oval(cx, cy + 6, 16, 13, '#4A3B52', { opacity: 0.45 }));
    if (L.eyes === 'eyes_lash_01') add(eye, line(`M${cx + side * 12} ${cy - 4}l${side * 6} -4M${cx + side * 9} ${cy - 8}l${side * 5} -5`, INK, 2.2));
    if (o.eyes === 'tired') add(eye, oval(cx, cy + 7, 14, 8, '#A9606A', { opacity: 0.42 }));
    add(eye, fill(white, SHADOW, { opacity: 0.24, transform: 'translate(0 -2)' }), fill(white, o.eyes === 'tired' ? '#F0CFC2' : '#FFF9EA'));
    if (o.eyes === 'tired') add(eye, line(`M${cx - 11} ${cy + 1}l6 2M${cx + 11} ${cy}l-5 3`, '#B8505A', 1.3));
    const iris = el('g', { class: 'rig-iris', transform: `translate(${lx} ${ly})` });
    const small = L.eyes === 'eyes_wide_01' ? 0.74 : 1;
    add(iris, oval(cx, cy, 7.8 * small, 8.2 * small, '#59443F'), oval(cx, cy + 0.4, 5 * small, 5.4 * small, '#171724'));
    if (o.eyeHighlight !== 'none') add(iris, el('circle', { class: 'rig-highlight', cx: cx + 2.8, cy: cy - 3.4, r: 2.7, fill: '#FFFDF7' }), el('circle', { cx: cx - 3, cy: cy + 3.6, r: 1.2, fill: '#FFFDF7' }));
    add(eye, iris);
    if (sleepy) add(eye, fill(`M${cx - 15} ${cy - 13}H${cx + 15}V${cy - 2}Q${cx} ${cy - 5} ${cx - 15} ${cy - 1}Z`, L.skin[0]));
    // Uneven heavy lids: he has not slept for two days.
    const low = cy - (side < 0 ? 5 : 2);
    if (hollow) add(eye, fill(`M${cx - 15} ${cy - 13}H${cx + 15}V${low}Q${cx} ${low - 3} ${cx - 15} ${low}Z`, shade(L.skin[1], 0.86)));
    const lash = hollow ? `M${cx - 14} ${low + 1}Q${cx} ${low - 3} ${cx + 14} ${low + 1}` : sleepy ? `M${cx - 13} ${cy - 1}Q${cx} ${cy - 5} ${cx + 13} ${cy - 1}` : sharp ? `M${cx - 14} ${cy + 1}Q${cx - 3} ${cy - 11} ${cx + 14} ${cy - 2}` : `M${cx - 13} ${cy + 1}Q${cx - 11} ${cy - 11} ${cx + 1} ${cy - 11}Q${cx + 13} ${cy - 10} ${cx + 13} ${cy + 1}`;
    add(eye, line(lash, INK, 2.6));
    const lid = el('g', { class: `rig-lid rig-lid-${side < 0 ? 'l' : 'r'}`, opacity: x.blink ? 1 : 0 });
    add(lid, oval(cx, cy - 0.5, 15, 12.5, L.skin[0]), line(`M${cx - 12} ${cy + 3}Q${cx} ${cy + 8} ${cx + 12} ${cy + 3}`, INK, 2.6));
    add(eye, lid);
    add(eyes, eye);
    const by = cy - 20;
    const tense = L.acc === 'acc_briefcase_01';
    const brow = tense && !annoyed ? `M${cx - side * 12} ${by - 2}Q${cx - side * 2} ${by + 1} ${cx + side * 12} ${by + 7}` : annoyed ? `M${cx - side * 11} ${by + 5}L${cx + side * 12} ${by - 2}` : `M${cx - 12} ${by + (side < 0 ? 2 : 0)}Q${cx} ${by - 4} ${cx + 12} ${by + (side < 0 ? 0 : 2)}`;
    add(eyes, line(brow, shade(L.hc, 1.35), 5), line(brow, shade(L.hc, 0.8), 3));
  }
  add(g, eyes);
}

function drawMouth(g, L, o, x) {
  const m = el('g', { class: 'rig-mouth' });
  const kind = x.mood === 'annoyed' ? 'annoyed' : x.mood === 'drop' ? 'flat' : x.mood === 'smile' ? 'smile' : L.mouth.replace('mouth_', '').replace('_01', '');
  if (kind === 'smile' || o.teeth || x.talking) {
    const wide = o.teeth === 'uniform' ? 24 : 19;
    const d = `M${120 - wide} 147Q120 154 ${120 + wide} 147Q${120 + wide - 4} 165 120 166Q${120 - wide + 4} 165 ${120 - wide} 147Z`;
    add(m, fill(d, '#6F2F3D'));
    add(m, fill(`M${123 - wide} 149Q120 155 ${117 + wide} 149L${114 + wide} 156Q120 160 ${126 - wide} 156Z`, o.teeth === 'white' ? '#FFFFFF' : '#F6EAD0'));
    if (o.teeth === 'uniform') add(m, line(Array.from({ length: 9 }, (_, i) => `M${104 + i * 4} 151v6`).join(''), '#B7A98F', 0.9));
    else add(m, line('M113 153v4M121 153v5M129 153v4', '#CDBB99', 1));
  } else {
    const d = { neutral: 'M108 153Q120 160 133 152', flat: 'M108 155L133 155', sweet: 'M99 148Q120 171 142 147', crooked: 'M106 156Q114 153 122 156L134 153', smirk: 'M107 155Q124 160 137 148', pout: 'M112 157Q120 150 129 156', worry: 'M106 158Q120 148 134 157', tense: 'M106 156L113 152L120 156L127 152L134 155', annoyed: 'M108 158Q119 150 132 155' }[kind] || 'M108 153Q120 160 133 152';
    add(m, line(d, '#8A3F48', 3.2), kind === 'sweet' ? line('M96 146l5 3M145 145l-5 3', '#8A3F48', 2.4) : line('M115 163Q120 165 126 163', L.skin[1], 1.6));
  }
  add(g, m);
}

/** Studio hand v4: oval palm, oval thumb, three short finger lines. */
function drawHand(L, o, cx, cy, rot, scale) {
  const skin = L.skin[0];
  const fold = shade(skin, 0.86);
  const g = el('g', { class: 'rig-hand', transform: `translate(${cx} ${cy}) rotate(${rot}) scale(${scale})` });
  add(g, oval(1, 1.6, 10, 8.6, SHADOW, { opacity: 0.25 }), oval(0, 0, 10, 8.6, skin), fill('M-1 -6Q8 -7.5 10 1Q6 8 -1 8.4Z', fold, { opacity: 0.5 }));
  add(g, oval(-7, -2, 4.6, 7, skin, { transform: 'rotate(-24 -7 -2)' }));
  add(g, line('M-1 -4L5 -4M-1 0L6 0M-1 4L5 4', shade(skin, 0.72), 1.2));
  if (o.hand === 'extraJoint') add(g, line('M1.5 -5.4v2.6M1.5 -1.3v2.6M1.5 2.7v2.6', shade(skin, 0.6), 1));
  if (o.hand === 'paint') add(g, oval(4, -3, 3.2, 2, L.paint), oval(-1, 4, 2, 1.5, '#D9B24C'), L.hunch ? oval(3, -2, 5, 3.4, L.paint) : null, L.hunch ? oval(4, 4.5, 2.6, 1.7, '#4D8E9C') : null);
  if (o.hand === 'soil') add(g, oval(3, 4, 4.4, 2.2, '#6B4A35', { opacity: 0.8 }), oval(5, -3, 2.4, 1.6, '#6B4A35', { opacity: 0.7 }));
  return g;
}

function drawAccessory(g, L) {
  if (L.acc === 'acc_glasses_01') {
    add(g, line('M80 116H86M108 118Q120 113 132 118M158 117H166', INK, 3));
    for (const x of [82, 130]) add(g, el('rect', { x, y: 107, width: 29, height: 25, rx: 9, fill: '#DCE8DC', 'fill-opacity': 0.14, stroke: INK, 'stroke-width': 3 }), line(`M${x + 6} 113l6 -2`, RIM, 1.6, { opacity: 0.8 }));
  } else if (L.acc === 'acc_helmet_01') {
    add(g, sheet('M56 102Q50 20 119 17Q190 20 186 102L172 88Q120 70 70 88Z', '#C95C50', { depth: 2, edge: 2 }));
    add(g, fill('M106 18Q119 15 134 18L139 76Q120 72 101 76Z', CREAM), line('M76 48Q84 34 98 28', RIM, 3, { opacity: 0.6 }));
    add(g, sheet('M64 88Q120 65 178 88L180 98Q120 76 62 98Z', '#33435C'));
  } else if (L.acc === 'acc_ribbon_glasses_01' || L.acc === 'acc_round_glasses_01') {
    for (const x of [80, 130]) add(g, el('rect', { x, y: 105, width: 31, height: 30, rx: 14, fill: '#DCE8DC', 'fill-opacity': 0.14, stroke: '#6B3F43', 'stroke-width': 3 }), line(`M${x + 7} 112l6 -2`, RIM, 1.6, { opacity: 0.8 }));
    add(g, line('M111 118Q120 113 130 118', '#6B3F43', 3));
    if (L.acc === 'acc_ribbon_glasses_01') add(g, sheet('M160 44L140 32Q136 46 142 58ZM160 44L182 34Q188 48 180 60Z', '#C95C50', { edge: 1.5 }), sheet('M155 38L167 38L168 51L154 51Z', '#B23A30'));
  } else if (L.acc === 'acc_sleepmask_01') {
    add(g, sheet('M70 64Q96 56 120 62Q146 56 170 64L168 84Q150 95 137 87Q120 77 104 87Q88 95 72 84Z', L.trim), line('M84 76Q93 82 102 76M138 76Q147 82 156 76', INK, 2.4));
  } else if (L.acc === 'acc_cap_01') {
    add(g, sheet('M64 80Q62 26 120 23Q178 26 176 80Q120 62 64 80Z', L.trim, { depth: 1 }), line('M120 26V62', shade(L.trim, 0.75), 2), sheet('M60 82Q120 56 180 82L186 95Q120 74 54 95Z', shade(L.trim, 0.8), { edge: 2 }));
  } else if (L.acc === 'acc_hardhat_01') {
    add(g, sheet('M62 80Q60 20 120 18Q180 20 178 80Z', '#D9B24C', { edge: 2 }), sheet('M110 17H130L133 74H107Z', '#E8C869'), sheet('M52 80Q120 66 188 80V90Q120 77 52 90Z', '#C99A3B'));
  } else if (L.acc === 'acc_beret_01') {
    add(g, line('M124 22L128 10', shade(L.trim, 0.7), 5), sheet('M56 66Q52 28 112 20Q180 14 192 48Q190 72 152 66Q100 58 56 66Z', L.trim, { edge: 2 }));
  } else if (L.acc === 'acc_bandana_01') {
    add(g, sheet('M174 66L196 58L190 72L198 84L176 78Z', shade(L.trim, 0.8)), sheet('M65 80Q120 52 177 80L176 62Q120 34 67 62Z', L.trim));
    for (const x of [88, 112, 136, 158]) add(g, oval(x, 58 + Math.abs(x - 121) / 7, 2.6, 2.6, CREAM));
  } else if (L.acc === 'acc_flower_01') {
    for (const [a, b] of [[-8, -3], [0, -9], [8, -3], [5, 7], [-5, 7]]) add(g, oval(164 + a, 62 + b, 6.4, 6.4, L.trim));
    add(g, oval(164, 62, 5, 5, CREAM));
  } else if (L.acc === 'acc_clips_01') {
    add(g, line('M82 70L98 62M84 79L100 71', L.trim, 5));
  }
}

/** Small marks that belong to the person. They never cover a clue. */
function drawDetail(g, L) {
  const d = L.detail;
  if (d === 'detail_freckles_01') for (const [x, y] of [[82, 137], [90, 141], [97, 136], [144, 136], [151, 141], [159, 137]]) add(g, oval(x, y, 1.7, 1.7, shade(L.skin[1], 0.8)));
  else if (d === 'detail_mole_01') add(g, oval(143, 146, 2.3, 2.3, '#4B3430'));
  else if (d === 'detail_wrinkles_01') add(g, line('M74 126l-4 -3M74 131l-5 1M166 126l4 -3M166 131l5 1M100 142Q95 149 97 156M140 142Q145 149 143 156', shade(L.skin[1], 0.82), 2));
  else if (d === 'detail_moustache_01') add(g, sheet('M120 144Q108 138 97 149Q110 152 120 148Q131 152 144 148Q132 138 120 144Z', L.hc, { rim: 0.3 }));
  else if (d === 'detail_goatee_01') add(g, sheet('M112 165L129 165L126 175L120 179L114 175Z', L.hc, { rim: 0.3 }));
  else if (d === 'detail_stubble_01') add(g, line('M90 158l2 3M98 164l2 3M108 168l1 3M132 168l-1 3M142 164l-2 3M150 158l-2 3', shade(L.skin[1], 0.62), 1.8));
  else if (d === 'detail_patch_01') add(g, sheet('M145 136L161 133L163 140L147 143Z', '#E9C79C'));
}

/** Things worn over the clothes. */
function drawWorn(g, L) {
  if (L.acc === 'acc_headphones_01') {
    add(g, line('M84 218Q121 268 158 218', INK, 9), line('M84 217Q121 266 158 217', L.trim, 5), sheet('M72 204Q84 196 94 206V226Q84 236 74 228Z', L.trim, { edge: 1.5 }), sheet('M170 204Q158 196 148 206V226Q158 236 168 228Z', L.trim, { edge: 1.5 }));
  } else if (L.acc === 'acc_towel_01') {
    add(g, sheet('M50 226L82 209L96 214L94 292L58 296Z', CREAM, { depth: 2 }), line('M57 278L94 274M57 286L94 282', L.trim, 3));
  } else if (L.acc === 'acc_lanyard_01') {
    add(g, line('M92 210L121 264L150 210', L.trim, 4), sheet('M106 262H136V296H106Z', CREAM), fill('M111 268H121V280H111Z', '#7893A8'), line('M125 270H131M125 277H131M111 287H131', '#7C8078', 2));
  } else if (L.acc === 'acc_backpack_01') {
    add(g, line('M72 218Q64 260 70 306M170 218Q178 260 172 306', shade(L.trim, 0.75), 14), line('M70 218Q62 260 68 306M168 218Q176 260 170 306', L.trim, 9));
  }
}

/** Prop in the left hand: a paper cut-out that says who this is. */
function drawProp(g, L, o) {
  const kind = L.prop && L.prop.replace('prop_', '').replace('_01', '');
  const hand = (x, y, r = 8) => add(g, drawHand(L, o, x, y, r, 1.4));
  if (kind === 'plant') {
    for (const [d, c] of [['M62 262Q32 246 34 212Q64 222 62 262Z', '#4F8066'], ['M62 262Q64 222 96 208Q98 246 62 262Z', '#3F6E58'], ['M62 264Q46 224 64 194Q82 226 62 264Z', '#6A9A76']]) add(g, sheet(d, c));
    add(g, sheet('M38 262H86L80 306H44Z', '#B8694A', { depth: 2 }), sheet('M34 256H90V268H34Z', '#C97C5A')); hand(86, 284);
  } else if (kind === 'model') {
    add(g, sheet('M24 306V244L54 218L84 244V306Z', '#EFE5CF', { depth: 2 }), sheet('M16 248L54 212L92 248L86 254L54 224L22 254Z', '#C95C50'));
    for (const [x, y] of [[34, 254], [58, 254], [34, 276]]) add(g, fill(`M${x} ${y}h14v14h-14z`, '#7893A8'));
    add(g, fill('M58 276h14v30h-14z', '#8E6A48')); hand(90, 284);
  } else if (kind === 'pillow') {
    add(g, sheet('M16 236Q58 226 102 234Q96 268 104 302Q58 308 14 302Q22 268 16 236Z', L.trim, { depth: 2, edge: 2 }), line('M34 250l8 6M66 246l8 6M40 280l8 6M74 278l8 6', CREAM, 3)); hand(98, 270);
  } else if (kind === 'box') {
    add(g, sheet('M12 244H102V306H12Z', '#B98A5A', { depth: 2 }), sheet('M12 244L24 228H92L102 244Z', '#CFA271'), fill('M50 244H64V306H50Z', '#E3C79A'), line('M74 286V272M69 277L74 271L79 277M88 286V272M83 277L88 271L93 277', '#6B4A35', 2.4)); hand(100, 272);
  } else if (kind === 'noodles') {
    add(g, sheet('M42 238H88L81 294H49Z', CREAM, { depth: 2 }), fill('M44 252H86L84 270H46Z', '#C95C50'), sheet('M39 232H91V241H39Z', '#E3C79A'), line('M52 220Q46 212 53 204M66 220Q60 210 67 200M79 220Q73 212 80 204', CREAM, 3, { opacity: 0.7 })); hand(84, 270);
  } else if (kind === 'guitar') {
    add(g, line('M66 214L172 306', SHADOW, 8, { opacity: 0.25 }), line('M64 212L170 304', '#6B4A35', 7), sheet('M20 144L36 138L42 166L28 170Z', '#7A5137'), sheet('M28 166L40 163L64 240L50 244Z', '#4B2A30', { depth: 2 }), line('M18 150h-5M20 158h-5M40 148h5M42 156h5', '#C9CDD0', 4), line('M34 170L56 240', CREAM, 1.4));
  } else if (kind === 'phone') {
    add(g, line('M60 306V262', INK, 6), sheet('M36 204H84V268H36Z', INK, { depth: 2 }), fill('M41 210H79V260H41Z', '#BFD0C2'), oval(60, 230, 9, 10, L.skin[0]), fill('M44 260Q60 236 76 260Z', '#C95C50'), fill('M66 214h10v5h-10z', '#C95C50')); hand(62, 282);
  } else if (kind === 'shovel') {
    add(g, line('M60 306V222', '#6B4A35', 9), line('M58 306V222', '#9A6B45', 4), sheet('M42 224V194Q44 178 60 170Q76 178 78 194V224Z', '#9AA7AC', { depth: 2, edge: 2 }), fill('M42 194Q44 178 60 170Q76 178 78 194L70 200L60 192L50 200Z', '#6B4A35')); hand(62, 270);
  } else if (kind === 'sign') {
    add(g, line('M56 306V256', '#9A6B45', 8), sheet('M10 210L96 202L100 260L14 268Z', '#E8C869', { depth: 2, edge: 2 }), line('M28 222V242', '#B23A30', 7), oval(28.5, 254, 4, 4, '#B23A30'), line('M44 222L86 218M45 235L88 231M46 248L76 245', INK, 4)); hand(58, 284);
  } else if (kind === 'umbrella') {
    add(g, line('M60 178V170', INK, 4), sheet('M60 176L78 268L60 276L42 268Z', L.trim, { depth: 2 }), line('M60 180V272M60 180L50 268M60 180L70 268', shade(L.trim, 0.72), 2), line('M60 276V306', '#6B4A35', 6)); hand(62, 284);
  } else if (kind === 'tent') {
    add(g, sheet('M8 226H98Q108 246 98 268H8Q-2 246 8 226Z', '#5F8060', { depth: 2, edge: 2 }), oval(100, 247, 9, 20, '#7A9C78'), line('M100 237Q106 247 100 256Q95 249 100 244', '#3F5C46', 2), line('M30 226V268M74 226V268', '#C99A3B', 6)); hand(54, 276);
  } else if (kind === 'bear') {
    const c = '#A9774F';
    add(g, oval(42, 226, 10, 10, shade(c, 0.8)), oval(80, 226, 10, 10, shade(c, 0.8)), sheet('M32 306Q26 264 61 262Q96 264 90 306Z', c), sheet('M34 244Q34 218 61 218Q88 218 88 244Q88 268 61 268Q34 268 34 244Z', c), oval(61, 252, 11, 8, '#E3C79A'), oval(61, 248, 4, 3, INK), line('M47 236l7 7M54 236l-7 7', INK, 2.4), oval(72, 240, 4, 4, INK)); hand(88, 284);
  } else if (kind === 'laptop') {
    add(g, sheet('M14 236L96 230L104 292L22 300Z', '#9AA7AC', { depth: 2, edge: 3 }), sheet('M46 254L62 253L64 268L48 269Z', L.trim), sheet('M74 276L90 274L91 284L75 286Z', '#C95C50')); hand(100, 270);
  } else if (kind === 'can') {
    add(g, sheet('M46 232H80V290H46Z', L.trim, { depth: 2 }), fill('M46 250H80V268H46Z', CREAM), sheet('M48 226H78L80 233H46Z', '#C9CDD0'), line('M50 240V284', RIM, 2, { opacity: 0.6 })); hand(78, 274);
  } else if (kind === 'broom') {
    add(g, line('M60 306V216', '#9A6B45', 8), sheet('M46 218L74 218L88 172H34Z', '#D9B24C', { depth: 2 }), line('M44 178L52 212M56 176L58 212M68 176L64 212M80 178L70 212', '#A67C2E', 2), line('M46 216H75', '#C95C50', 6)); hand(62, 270);
  } else if (kind === 'fish') {
    add(g, sheet('M34 244Q28 292 60 298Q92 292 86 244L70 230H50Z', '#A9CDD0', { depth: 2 }), fill('M36 256Q60 250 85 256Q88 290 60 294Q32 290 36 256Z', '#7FB0B8'), sheet('M50 272Q62 260 74 272Q62 284 50 272ZM50 272L40 264V280Z', '#DE8A4A'), oval(67, 270, 1.8, 1.8, INK), line('M50 230H70', '#C95C50', 4)); hand(60, 226);
  } else if (kind === 'books') {
    add(g, sheet('M18 278H98V298H18Z', '#5F8584', { depth: 2 }), sheet('M24 258H94V278H24Z', '#C95C50'), sheet('M20 240H88V258H20Z', '#D9B24C'), line('M30 249H48M34 268H56M30 288H50', CREAM, 3)); hand(94, 276);
  }
}

/** Things worn, hugged or carried in front of the body. */
function drawCarried(g, L, o) {
  drawWorn(g, L);
  drawProp(g, L, o);
  if (L.acc === 'acc_blackbag_01') {
    add(g, sheet('M56 236L64 226L72 236L84 230L80 244Q104 262 100 306H26Q22 262 52 246L44 234Z', '#20222E', { depth: 2, edge: 2, rim: 0.3 }));
    add(g, line('M52 262Q46 280 50 300M70 256L66 276M84 268Q90 284 84 302', '#3B4052', 3), line('M50 246Q66 252 82 245', '#8D8265', 3));
    add(g, drawHand(L, o, 65, 240, 8, 1.35));
  } else if (L.acc === 'acc_briefcase_01') {
    add(g, sheet('M46 262V252Q46 247 51 247H77Q82 247 82 252V262H75V254H53V262Z', '#4B2A30'));
    add(g, sheet('M14 260H138L142 312H10Z', '#7A5137', { depth: 2, edge: 2 }), sheet('M14 260H138L132 280H20Z', '#8E6A48', { depth: 1 }));
    add(g, sheet('M70 274H84V288H70Z', '#C99A3B'));
    // The proof that they are human sticks out of the case.
    add(g, sheet('M26 226L60 220L66 262H32Z', '#FFF9EA'), line('M33 236L54 232M34 244L56 240', '#7C8078', 2), sheet('M64 232L92 236L88 264H60Z', '#D8E4DA'), fill('M68 237L88 240L85 258L65 256Z', '#7893A8'), oval(77, 246, 5, 5.5, L.skin[0]), fill('M71 242Q77 234 84 243Q78 241 71 242Z', L.hc), fill('M68 257Q76 249 84 258Z', '#C95C50'));
    add(g, sheet('M14 260H138L132 280H20Z', '#8E6A48', { depth: 1 }), sheet('M70 274H84V288H70Z', '#C99A3B'), drawHand(L, {}, 116, 282, -4, 1.4));
  }
}

/** The visitor. At the window (not in photos) they also get legs, hidden by the counter until they walk. */
export function renderPortraitSVG(svgLayers, anomalyOverrides = {}, expressionState = {}) {
  const svg = drawPortrait(svgLayers, anomalyOverrides, expressionState);
  return expressionState?.crop === 'photo' ? svg : addLegs(svg, HEROES[svgLayers?.hero] ? svgLayers.hero : null);
}

function drawPortrait(svgLayers, anomalyOverrides, expressionState) {
  const L = look(svgLayers);
  const o = normalise(anomalyOverrides);
  const x = expressionState || {};
  if (HEROES[svgLayers?.hero]) return HEROES[svgLayers.hero](o, x);
  const photo = x.crop === 'photo';
  if (photo) L.prop = null; // nobody brings a broom to an ID photo
  const svg = el('svg', { viewBox: photo ? '36 -6 170 214' : '0 -10 240 310', class: `rig${x.frozen ? ' is-frozen' : ''}${o.blink === 'async' ? ' blink-async' : ''}${photo ? ' is-photo' : ''}`, 'data-mood': x.mood || 'neutral', role: 'img', 'aria-label': 'ผู้มาติดต่อหน้าป้อม' });
  if (photo) add(svg, el('rect', { x: 36, y: -6, width: 170, height: 214, fill: '#A9BDB5' }), fill('M36 150L206 128V208H36Z', '#93AAA3'));
  const g = el('g', { class: 'rig-root' });
  // A whole-figure cast sheet; the UI can offset it separately (.rig-ghost) for the misprint effect.
  const ghost = el('g', { class: 'rig-ghost', fill: SHADOW, opacity: 0.3, transform: 'translate(9 8)' });
  add(ghost, el('path', { d: L.head }), el('path', { d: L.hair.front }), el('path', { d: L.hunch ? BODY_HUNCH : BODY }));
  if (L.hair.back) add(ghost, el('path', { d: L.hair.back }));
  add(g, ghost);
  if (L.hair.back) add(g, add(el('g', L.hunch ? { transform: 'translate(-3 11)' } : {}), sheet(L.hair.back, shade(L.hc, 0.78), { depth: 2, rim: 0.18 })));
  const body = el('g', { class: 'rig-body' });
  drawOutfit(body, L);
  if (o.neck === 'seam') add(body, line('M101 190Q121 203 141 189', shade(L.skin[1], 0.7), 1.7));
  if (o.neck === 'plaster') add(body, fill('M122 186L139 181L141 189L124 195Z', '#E9C79C'));
  if (L.acc === 'acc_bag_01') add(body, line('M68 218L178 306', SHADOW, 11, { opacity: 0.25, transform: 'translate(3 3)' }), line('M68 218L178 306', '#9A6B45', 10), line('M66 215L176 303', '#C79A68', 2));
  drawCarried(body, L, o);
  add(g, body);

  const head = el('g', { class: 'rig-head' });
  for (const s of [-1, 1]) {
    const cx = 120 + s * 53;
    const flip = o.ear === 'mirrored' && s > 0 ? -s : s;
    add(head, oval(cx, 124, 9, 13, L.skin[1]), line(`M${cx + flip * 3} 117Q${cx - flip * 5} 119 ${cx - flip * 1} 130`, shade(L.skin[1], 0.76), 2));
    if (o.ear === 'piercing' && s < 0) add(head, el('circle', { cx: cx - 2, cy: 135, r: 2.6, fill: '#E2B04A' }));
  }
  add(head, sheet(L.head, L.skin[0], { depth: 1, rim: 0.5 }));
  add(head, fill('M156 58Q173 76 171 100L169 130Q163 158 144 172Q160 122 156 58Z', L.skin[1], { opacity: 0.42 }));
  const gaunt = L.head === HEADS.face_gaunt_01;
  if (gaunt) add(head, fill('M76 134Q92 142 95 162L86 154Z', L.skin[1], { opacity: 0.8 }), fill('M165 133Q148 142 146 164L154 154Z', L.skin[1], { opacity: 0.9 }));
  else for (const cx of [84, 156]) add(head, oval(cx, 141, 9, 5, '#C97A6D', { opacity: 0.4 }));
  add(head, fill('M121 126L126 139Q120 143 114 139Z', L.skin[1], { opacity: 0.85 }));
  drawDetail(head, L);
  drawEyes(head, L, o, x);
  drawMouth(head, L, o, x);
  add(head, fill(L.hair.front, SHADOW, { opacity: 0.16, transform: 'translate(2 6)' }), sheet(L.hair.front, L.hc, { depth: 0, rim: 0.25 }));
  add(head, line(L.hair.lines, shade(L.hc, 1.55), 2.4), line(L.hair.lines, RIM, 0.8, { opacity: 0.4 }));
  drawAccessory(head, L);
  // The neck cranes forward under a hunched back.
  add(g, L.hunch ? add(el('g', { transform: 'translate(-3 11)' }), head) : head);

  if (!photo && x.hold !== 'none') {
    const held = el('g', { class: 'rig-held' });
    const slip = x.hold === 'slip';
    add(held, el('g', { transform: 'rotate(-7 186 236)' }));
    add(held.firstChild, sheet(slip ? 'M168 200H202V252L196 247L190 252L184 247L178 252L172 247L168 252Z' : 'M160 212H210V245H160Z', slip ? '#FFF9EA' : '#BFD0C2', { depth: 2, edge: 1.5 }));
    if (slip) add(held.firstChild, line('M174 210H196M174 218H192M174 226H196M174 234H186', '#7C8078', 2));
    else add(held.firstChild, fill('M165 218H179V236H165Z', '#6F8590'), line('M185 221H204M185 228H200M185 235H203', '#54706B', 2));
    add(held, drawHand(L, o, 190, 252, -12, 1.55));
    add(g, held);
  }
  // Overhead fluorescent light leaves the lower half in shade.
  if (!photo) add(g, fill('M20 254Q120 238 222 254V310H20Z', SHADOW, { opacity: 0.14, class: 'rig-shadow-overlay' }));
  return add(svg, g);
}

/* ---------- Close-ups: 320 x 240, one per inspect zone ---------- */

function zoomEyes(g, L, o) {
  add(g, el('rect', { width: 320, height: 240, fill: L.skin[0] }), fill('M150 0H176L186 172Q163 192 138 172Z', L.skin[1], { opacity: 0.45 }));
  add(g, fill('M0 0H320V34L262 26L214 40L166 24L112 41L58 26L0 38Z', SHADOW, { opacity: 0.18, transform: 'translate(0 8)' }), sheet('M0 0H320V34L262 26L214 40L166 24L112 41L58 26L0 38Z', L.hc));
  const tired = o.eyes === 'tired';
  for (const s of [-1, 1]) {
    const cx = 160 + s * 82;
    const white = `M${cx - 58} 130Q${cx - 36} 82 ${cx + 4} 82Q${cx + 44} 86 ${cx + 58} 128Q${cx + 34} 168 ${cx - 2} 168Q${cx - 38} 166 ${cx - 58} 130Z`;
    if (L.eyes === 'eyes_hollow_01') add(g, oval(cx, 132, 74, 62, '#6B5468', { opacity: 0.35 }), oval(cx, 140, 66, 52, '#4A3B52', { opacity: 0.35 }));
    if (tired) add(g, fill(`M${cx - 56} 140Q${cx} 205 ${cx + 56} 138Q${cx + 30} 214 ${cx - 6} 208Q${cx - 44} 202 ${cx - 56} 140Z`, '#9E5B68', { opacity: 0.45 }));
    add(g, fill(white, L.skin[1], { transform: 'translate(0 -8)' }), fill(white, tired ? '#F3D5C8' : '#FFF9EA'), fill(`M${cx - 58} 130Q${cx - 36} 82 ${cx + 4} 82Q${cx + 44} 86 ${cx + 58} 128Q${cx} 84 ${cx - 58} 130Z`, SHADOW, { opacity: 0.2 }));
    if (tired) add(g, line(`M${cx - 52} 130q12 -3 18 4l8 -3M${cx - 45} 142q9 2 14 -4M${cx + 52} 128q-11 0 -15 7l-7 -2M${cx + 42} 143q-8 1 -12 -5`, '#B8434F', 2));
    add(g, oval(cx, 126, 31, 34, '#59443F'), oval(cx, 126, 26, 29, '#7A5B4B'), oval(cx, 126, 15, 17, '#141420'));
    add(g, line(`M${cx - 23} 122l6 1M${cx + 23} 130l-6 -1M${cx - 9} 150l3 -7M${cx + 10} 149l-3 -6`, '#A57F62', 2));
    if (o.eyeHighlight !== 'none') add(g, el('rect', { x: cx + 4, y: 106, width: 15, height: 11, rx: 3, fill: '#FFFDF7', transform: `rotate(-8 ${cx + 11} 111)` }), oval(cx - 11, 142, 4, 3.4, '#FFFDF7'));
    add(g, line(`M${cx - 58} 130Q${cx - 36} 82 ${cx + 4} 82Q${cx + 44} 86 ${cx + 58} 128`, INK, 7));
    const brow = `M${cx - 50} ${62 + (s > 0 ? 3 : 0)}Q${cx} 42 ${cx + 50} ${62 + (s < 0 ? 3 : 0)}`;
    add(g, line(brow, shade(L.hc, 1.35), 13), line(brow, shade(L.hc, 0.8), 8));
  }
}

function zoomTeeth(g, L, o) {
  add(g, el('rect', { width: 320, height: 240, fill: L.skin[0] }), fill('M136 0H184L190 26Q160 42 130 26Z', L.skin[1], { opacity: 0.55 }), fill('M150 38H170L174 62H146Z', L.skin[1], { opacity: 0.35 }));
  const lip = 'M34 118Q92 66 144 74Q160 82 176 74Q230 66 286 118Q236 204 160 206Q84 204 34 118Z';
  const inside = 'M54 119Q102 94 160 98Q218 94 266 119Q222 180 160 182Q98 180 54 119Z';
  add(g, sheet(lip, '#B7646A', { depth: 1 }), fill('M34 118Q84 204 160 206Q236 204 286 118Q230 188 160 190Q90 188 34 118Z', '#8F444F'), fill(inside, '#40202E'));
  add(g, fill('M104 170Q160 142 216 170Q190 182 160 182Q130 182 104 170Z', '#A9525C'));
  if (o.teeth === 'uniform') {
    // Too many, all identical, both rows perfectly aligned.
    for (let i = 0; i < 15; i++) {
      const x = 69 + i * 12.2;
      const lift = Math.pow((i - 7) / 7, 2);
      add(g, el('rect', { x, y: 104 + lift * 8, width: 11.4, height: 27 - lift * 14, rx: 2, fill: '#F4ECD8' }));
      add(g, el('rect', { x, y: 133 + lift * -9, width: 11.4, height: 27 - lift * 14, rx: 2, fill: '#E9DFC6' }));
    }
  } else {
    const c = o.teeth === 'white' ? ['#FFFFFF', '#F3F8F8'] : ['#F2E4C2', '#E6D4AC'];
    add(g, fill('M66 117Q110 97 160 101Q210 97 254 117L244 121Q160 105 76 121Z', '#C9747A'));
    // Ordinary teeth: rounded, mixed widths, a small gap, nothing sharp.
    const W = [15, 17, 19, 23, 23, 18, 18, 15];
    const H = [17, 23, 26, 32, 30, 26, 24, 18];
    let tx = 80;
    const teeth = W.map((w, i) => {
      const y = 103 + Math.pow((tx + w / 2 - 160) / 90, 2) * 9;
      const b = y + H[i];
      const d = `M${tx} ${y}H${tx + w}V${b - 6}Q${tx + w} ${b} ${tx + w - 6} ${b}H${tx + 6}Q${tx} ${b} ${tx} ${b - 6}Z`;
      tx += w + (i === 4 ? 2.6 : 0.8);
      return d;
    });
    teeth.forEach((d, i) => add(g, sheet(d, c[i % 2], { depth: 1, rim: 0.6 })));
    if (o.teeth === 'white') add(g, line('M149 112v14M169 112v12M129 113v9', '#BFDADD', 3));
  }
}

const HAND_D = 'M112 240L108 190Q82 176 66 150Q56 132 68 127Q79 124 90 138L106 152L101 72Q101 58 111 58Q121 58 123 72L129 124L132 48Q133 34 144 34Q155 34 155 48L156 122L166 54Q169 41 179 43Q190 45 188 59L181 128L198 82Q203 71 212 75Q221 79 217 92L202 160Q198 184 190 194L192 240Z';
// Same hand, but the middle finger is one segment longer.
const HAND_X = HAND_D.replace('L132 48Q133 34 144 34Q155 34 155 48L', 'L131 24Q132 9 143 9Q155 9 155 24L');

function zoomHands(g, L, o) {
  const extra = o.hand === 'extraJoint';
  add(g, el('rect', { width: 320, height: 240, fill: '#40536A' }), fill('M0 176L320 150V240H0Z', '#334459'));
  add(g, sheet('M98 214L206 208L214 240H92Z', '#5F8584', { depth: 2 }), sheet(extra ? HAND_X : HAND_D, L.skin[0], { depth: 3, edge: 3 }));
  const crease = shade(L.skin[1], 0.85);
  add(g, fill('M186 130L202 160Q198 184 190 194L191 208H160Q184 170 186 130Z', L.skin[1], { opacity: 0.4 }));
  add(g, line('M112 158Q140 142 190 150M116 178Q138 166 172 174M118 152Q128 176 124 202', crease, 3));
  const joints = 'M105 84l14 -1M106 108l16 -2M171 77l14 2M168 100l14 2M201 98l12 4M194 118l12 4';
  add(g, line(joints, crease, 2.6));
  add(g, line(extra ? 'M136 38h15M135 59h17M134 80h18M134 101h19' : 'M136 65h16M134 92h18', crease, 2.6));
  if (o.hand === 'paint') for (const [cx, cy, rx, ry, c] of [[150, 163, 20, 10, L.paint], [177, 88, 6, 14, L.paint], [112, 128, 8, 11, '#D9B24C'], [134, 190, 9, 5, '#D9B24C']]) add(g, oval(cx, cy, rx, ry, c));
  if (o.hand === 'soil') {
    add(g, fill('M118 174Q138 160 168 172Q180 186 160 196Q130 200 118 174Z', '#6B4A35', { opacity: 0.8 }));
    for (const [cx, cy] of [[111, 64], [144, 41], [179, 50], [211, 82]]) add(g, line(`M${cx - 5} ${cy}q5 -6 10 0`, '#5A3D2C', 4));
    for (const [cx, cy] of [[122, 140], [186, 158], [150, 120], [172, 142]]) add(g, oval(cx, cy, 3.4, 2.4, '#6B4A35'));
  }
}

function zoomEarsNeck(g, L, o) {
  add(g, el('rect', { width: 320, height: 240, fill: '#40536A' }));
  add(g, sheet('M64 240V206L112 190L118 96H238L232 190L292 212V240Z', L.skin[0], { depth: 2 }));
  add(g, fill('M116 128Q170 168 236 142L234 172Q170 196 114 160Z', L.skin[1], { opacity: 0.55 }));
  add(g, line('M206 158Q200 188 178 216', L.skin[1], 5));
  // Jaw and cheek in three-quarter view.
  add(g, sheet('M88 0H320V58Q300 112 236 134Q178 148 138 116Q112 88 104 48Z', L.skin[0], { depth: 1 }));
  add(g, sheet('M0 0H150L142 34L128 24L124 62L110 44L102 82L84 56L70 78L0 60Z', L.hc, { depth: 1, rim: 0.2 }));
  const ear = el('g', o.ear === 'mirrored' ? { transform: 'translate(276 0) scale(-1 1)' } : {});
  // The C of the ear opens toward the face; the mirrored one opens toward the hair.
  add(ear, sheet('M157 34Q142 10 124 22Q108 38 118 62Q122 86 138 95Q152 99 153 82L158 66Z', L.skin[0], { depth: 2, edge: 2 }));
  add(ear, fill('M152 42Q138 26 128 38Q121 52 130 66Q138 78 149 72Z', L.skin[1]), line('M152 37Q137 20 125 34Q117 48 127 68', shade(L.skin[1], 0.72), 4.5), oval(145, 59, 5, 7, shade(L.skin[1], 0.5)), fill('M159 47Q145 51 148 60Q150 68 158 68Z', L.skin[0]));
  add(g, ear);
  if (o.ear === 'piercing') add(g, oval(142, 85, 9, 7, '#C9606A', { opacity: 0.55 }), el('circle', { cx: 142, cy: 84, r: 5, fill: '#E2B04A' }), el('circle', { cx: 140.5, cy: 82.4, r: 1.6, fill: RIM }));
  if (o.neck === 'seam') {
    // The neck is a second sheet that does not quite line up; one corner lifts.
    add(g, fill('M112 186Q172 214 233 184L236 198L292 219V240H64V214L108 199Z', SHADOW, { opacity: 0.3, transform: 'translate(0 -5)' }));
    add(g, sheet('M107 188Q168 216 227 186L232 196L292 214V240H64V208L104 196Z', shade(L.skin[0], 0.965), { depth: 0, rim: 0.9 }));
    add(g, sheet('M206 196L228 185L225 204Z', CREAM, { depth: 1 }));
  } else {
    add(g, line('M116 190Q140 198 152 196', L.skin[1], 3));
  }
  if (o.neck === 'plaster') {
    const p = el('g', { transform: 'rotate(-18 170 186)' });
    add(p, sheet('M140 176Q134 176 134 186Q134 196 140 196H202Q208 196 208 186Q208 176 202 176Z', '#DDB07F', { depth: 1, edge: 1.5 }), fill('M158 177H184V195H158Z', '#EBCB9F'));
    for (const x of [142, 149, 193, 200]) add(p, oval(x, 182, 1.4, 1.4, '#A87C50'), oval(x, 190, 1.4, 1.4, '#A87C50'));
    add(g, p);
  }
}

const ZOOMS = { eyes: zoomEyes, teeth: zoomTeeth, hands: zoomHands, ears_neck: zoomEarsNeck };

export function renderInspectZoomSVG(zone, zoneData = {}, baseLayers = {}) {
  const draw = ZOOMS[zone] || ZOOMS.eyes;
  const L = look(baseLayers);
  const state = zoneData?.state || 'NORMAL';
  const o = state === 'NORMAL' ? {} : normalise({ ruleId: zoneData?.ruleId, ...(zoneData?.svgOverride || {}) });
  // The picture never carries a caption or state name that would give the answer away.
  const svg = el('svg', { viewBox: '0 0 320 240', class: 'rig-zoom', preserveAspectRatio: 'xMidYMid slice', role: 'img', 'aria-label': { eyes: 'ภาพขยายดวงตา', teeth: 'ภาพขยายฟัน', hands: 'ภาพขยายมือ', ears_neck: 'ภาพขยายหูและคอ' }[zone] || 'ภาพขยาย' });
  const g = el('g', { class: 'zoom-art' });
  const heroZoom = HERO_ZOOMS[baseLayers?.hero];
  if (heroZoom) heroZoom(zone, svg, g, o);
  else draw(g, L, o);
  add(svg, g);
  // Torch beam: stacked sheets with a hole, instead of a blurred vignette.
  for (const [r, op] of [[196, 0.55], [172, 0.3], [152, 0.16]]) {
    add(svg, fill(`M-10 -10H330V250H-10ZM${160 - r} 120a${r} ${r * 0.76} 0 1 0 ${r * 2} 0a${r} ${r * 0.76} 0 1 0 ${-r * 2} 0Z`, SHADOW, { opacity: op, 'fill-rule': 'evenodd' }));
  }
  return svg;
}
