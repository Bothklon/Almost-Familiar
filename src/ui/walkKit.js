/**
 * Legs for the walk to the window (art only). Drawn under the body in the hero space (960 wide, hem at 1200, soles at 1877 to match the walk path).
 * At the window they sit behind the counter; they show only while the visitor is far away or leaving.
 * They carry no clue: a copy and the real person get the same legs.
 */
import { el, add, fill, line, shade } from './svgRig.js';

const NIGHT = '#0B1222';
const cut = (d, c, edge) => add(el('g'), fill(d, NIGHT, { opacity: 0.32, transform: 'translate(12 10)' }), fill(d, c, { stroke: edge, 'stroke-width': 5, 'stroke-linejoin': 'round' }));

/** kind: long trousers, short, skirt (long), mini. c = cloth, s = shoe, skin = bare leg, sock. */
const LEGS = {
  hero_toey: { c: '#6B5A48', s: '#D8D2C0' }, hero_mook: { kind: 'short', c: '#3C4A66', s: '#D98C86', skin: '#EBC3AC', sock: '#F4ECD8' },
  hero_mok: { kind: 'skirt', c: '#4B5A54', s: '#2B2430' }, hero_bua: { c: '#4A5A78', s: '#6E8A4E' },
  hero_keng: { c: '#3A3F4C', s: '#8B4A34' }, hero_fuse: { c: '#5E7A3E', s: '#2A1F26' },
  hero_bas: { c: '#4C4F5C', s: '#E3DCCB' }, hero_muek: { c: '#353B4A', s: '#5A4636' },
  hero_oat: { kind: 'short', c: '#8A7048', s: '#4F3B2C', skin: '#A86E47' }, hero_namwan: { kind: 'mini', c: '#2C3350', s: '#1D1B26', skin: '#E2AE8C', sock: '#FFF9EA' },
  hero_ton: { c: '#23242E', s: '#A5372F' }, hero_ice: { c: '#5F83B4', s: '#C9B6D8' },
  hero_benz: { kind: 'short', c: '#5A5340', s: '#D9B24C', skin: '#EBC6AE', sock: '#C8463C' }, hero_jean: { c: '#2F3650', s: '#E2B04A' },
  hero_wit: { c: '#26345E', s: '#1A1517' }, hero_may: { kind: 'skirt', c: '#8C5A5E', s: '#3A2A2C', skin: '#EFCBB4' },
  hero_kong: { c: '#2B3140', s: '#D9782E' }, hero_dech: { c: '#5B4A36', s: '#2A211C' }, hero_earn: { c: '#4B3A6B', s: '#E6D9C2' },
  hero_fon: { c: '#C46A58', s: '#EBD8C4' }, hero_boss: { kind: 'short', c: '#37616A', s: '#6B4A34', skin: '#8F5E3E' }, hero_wai: { c: '#6A5638', s: '#4A3524' },
};
const PLAIN = { kind: 'long', c: '#2E3850', s: '#1B1D26', skin: '#D9A987' };

function leg(side, L) {
  const g = el('g', { class: `rig-leg rig-leg-${side < 0 ? 'l' : 'r'}` });
  const cx = 480 + side * 112;
  const bare = L.kind !== 'long';
  const p = (x) => cx + side * x;
  if (bare) {
    add(g, cut(`M${p(-58)} 1080L${p(56)} 1080L${p(42)} 1799L${p(-42)} 1799Z`, L.skin, shade(L.skin, 1.12)), fill(`M${p(20)} 1080L${p(56)} 1080L${p(42)} 1799L${p(14)} 1799Z`, shade(L.skin, 0.8)));
    if (L.sock) add(g, cut(`M${p(-46)} 1709L${p(48)} 1703L${p(43)} 1809L${p(-43)} 1809Z`, L.sock, shade(L.sock, 1.2)));
  }
  // Shoe seen from the front: toe cap, sole, one lace.
  add(g, cut(`M${p(-62)} 1861Q${p(-66)} 1789 ${p(-30)} 1775H${p(34)}Q${p(74)} 1789 ${p(76)} 1861Z`, L.s, shade(L.s, 1.5)), fill(`M${p(-68)} 1851H${p(82)}V1877H${p(-68)}Z`, L.sole || shade(L.s, 0.55)), line(`M${p(-22)} 1805H${p(32)}`, shade(L.s, 2), 7));
  if (L.kind === 'long') {
    add(g, cut(`M${p(-92)} 1080L${p(104)} 1080L${p(78)} 1803L${p(-70)} 1811Z`, L.c, shade(L.c, 1.35)), fill(`M${p(38)} 1080L${p(104)} 1080L${p(78)} 1803L${p(30)} 1806Z`, shade(L.c, 0.74)), line(`M${p(-4)} 1230L${p(2)} 1779`, shade(L.c, 1.3), 5), line(`M${p(-50)} 1500Q${p(0)} 1522 ${p(60)} 1494`, shade(L.c, 0.6), 6));
  } else if (L.kind === 'short') {
    add(g, cut(`M${p(-98)} 1080L${p(116)} 1080L${p(112)} 1464L${p(-88)} 1474Z`, L.c, shade(L.c, 1.35)), fill(`M${p(42)} 1080L${p(116)} 1080L${p(112)} 1464L${p(36)} 1468Z`, shade(L.c, 0.74)), line(`M${p(-86)} 1444L${p(108)} 1434`, shade(L.c, 1.4), 6));
  }
  return g;
}

export function walkLegs(hero) {
  const L = { ...PLAIN, ...(hero?.startsWith('mon_') ? { c: '#20242E', s: '#14161D' } : LEGS[hero]) };
  const g = add(el('g', { class: 'rig-legs' }), leg(-1, L), leg(1, L));
  if (L.kind === 'skirt' || L.kind === 'mini') {
    const y = L.kind === 'skirt' ? 1590 : 1440;
    const w = L.kind === 'skirt' ? 262 : 280;
    add(g, cut(`M262 1080H698L${480 + w} ${y}Q480 ${y + 34} ${480 - w} ${y}Z`, L.c, shade(L.c, 1.35)));
    for (const x of [-150, -56, 40, 134]) add(g, line(`M${480 + x * 0.8} 1200L${480 + x * 1.15} ${y + 8}`, shade(L.c, 0.68), 9));
  }
  return g;
}

/** Put the legs behind everything else. The shared-parts rig is drawn at a quarter of the hero size. */
export function addLegs(svg, hero) {
  const legs = walkLegs(hero);
  const holder = hero ? legs : add(el('g', { transform: 'translate(0 0) scale(.25)' }), legs);
  svg.insertBefore(holder, svg.firstChild);
  return svg;
}
