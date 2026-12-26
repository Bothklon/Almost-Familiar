import { createPrng } from '../core/prng.js';

/**
 * ตัวละครใหม่ 8 ตัวของเทป #02 (ตรงรหัส hero ใน src/ui/heroTape2.js)
 */
export const TAPE2_NATIVE_CAST = Object.freeze([
  Object.freeze({ id: 't2_pim', hero: 'hero_t2_pim', displayName: 'พิมพ์', role: 'พยาบาลเวรดึก', source: 'tape2_native', defaultItems: ['cold_drink', 'rice_box'] }),
  Object.freeze({ id: 't2_somchai', hero: 'hero_t2_somchai', displayName: 'ลุงสมชาย', role: 'แท็กซี่กะดึกสายมู', source: 'tape2_native', defaultItems: ['ice_cup', 'cold_drink'] }),
  Object.freeze({ id: 't2_fah', hero: 'hero_t2_fah', displayName: 'ฟ้า', role: 'นศ. ปั่นธีสิสโต้รุ่ง', source: 'tape2_native', defaultItems: ['cold_drink', 'rice_box'] }),
  Object.freeze({ id: 't2_ball', hero: 'hero_t2_ball', displayName: 'บอล', role: 'ช่างซ่อมมอเตอร์ไซค์', source: 'tape2_native', defaultItems: ['cold_drink', 'no_barcode_pack'] }),
  Object.freeze({ id: 't2_mint', hero: 'hero_t2_mint', displayName: 'มิ้นต์', role: 'สาวออฟฟิศเลิก OT', source: 'tape2_native', defaultItems: ['rice_box', 'cold_drink'] }),
  Object.freeze({ id: 't2_jek', hero: 'hero_t2_jek', displayName: 'ป้าแจ๋ว', role: 'แม่ค้าตลาดเช้า', source: 'tape2_native', defaultItems: ['ice_cup', 'cold_drink'] }),
  Object.freeze({ id: 't2_game', hero: 'hero_t2_game', displayName: 'เกม', role: 'เกมเมอร์กะดึก', source: 'tape2_native', defaultItems: ['no_barcode_pack', 'cold_drink'] }),
  Object.freeze({ id: 't2_prang', hero: 'hero_t2_prang', displayName: 'ปราง', role: 'หญิงชุดกันฝนเหลือง', source: 'tape2_native', tags: ['yellow_raincoat'], defaultItems: ['cold_drink'] })
]);

/**
 * รวมตัวละครใหม่ 8 ตัวของเทป #02 เข้ากับตัวละครจากเทป #01 (data/roster_th.json)
 * เพื่อให้ลูกหอ/ไรเดอร์/แขกจากหอในซอยแวะมาซื้อของในร้านสะดวกซื้อปากซอยได้จริง
 */
export function buildTape2CastPool(tape1Roster = null) {
  const pool = TAPE2_NATIVE_CAST.map((c) => ({
    ...c,
    svgLayers: { hero: c.hero },
    tags: Array.isArray(c.tags) ? [...c.tags] : []
  }));

  if (!tape1Roster || typeof tape1Roster !== 'object') return pool;

  const cameoGroups = [
    ...(Array.isArray(tape1Roster.residents) ? tape1Roster.residents : []),
    ...(Array.isArray(tape1Roster.riders) ? tape1Roster.riders : []),
    ...(Array.isArray(tape1Roster.guests) ? tape1Roster.guests : [])
  ];

  for (const ch of cameoGroups) {
    if (!ch?.id || !ch?.displayName) continue;
    pool.push({
      id: `cameo_${ch.id}`,
      tape1Id: ch.id,
      displayName: ch.displayName,
      role: ch.room ? `ลูกหอห้อง ${ch.room} (ซอยข้างๆ)` : 'คนคุ้นหน้าจากในซอย',
      source: 'tape1_cameo',
      room: ch.room || null,
      svgLayers: ch.svgLayers || null,
      falsePositiveTraits: Array.isArray(ch.falsePositiveTraits) ? ch.falsePositiveTraits : [],
      tags: ['dorm_cameo'],
      defaultItems: ['rice_box', 'cold_drink']
    });
  }

  return pool;
}

/**
 * สุ่มคิวลูกค้าประจำกะ โดยผสมตัวละครใหม่เทป #02 + แขกรับเชิญจากเทป #01 ไม่ซ้ำหน้าในกะเดียว
 */
export function pickShiftCustomers(castPool, count, seed, options = {}) {
  const pool = Array.isArray(castPool) ? castPool : [];
  const total = Math.max(0, Math.trunc(Number(count) || 0));
  if (total === 0 || pool.length === 0) return [];

  const rng = createPrng(`t2cast:${seed}`);
  const natives = rng.shuffle(pool.filter((c) => c.source === 'tape2_native'));
  const cameos = rng.shuffle(pool.filter((c) => c.source === 'tape1_cameo'));

  const cameoRatio = Number.isFinite(options.cameoRatio) ? Math.max(0, Math.min(0.6, options.cameoRatio)) : 0.35;
  const targetCameos = cameos.length > 0 ? Math.min(cameos.length, Math.round(total * cameoRatio)) : 0;
  const targetNatives = Math.min(natives.length, total - targetCameos);

  const picked = [
    ...natives.slice(0, targetNatives),
    ...cameos.slice(0, targetCameos)
  ];

  // เติมให้ครบจำนวนถ้าฝั่งใดฝั่งหนึ่งน้อยกว่าเป้า
  const usedIds = new Set(picked.map((c) => c.id));
  for (const extra of rng.shuffle(pool)) {
    if (picked.length >= total) break;
    if (!usedIds.has(extra.id)) {
      picked.push(extra);
      usedIds.add(extra.id);
    }
  }

  return rng.shuffle(picked);
}
