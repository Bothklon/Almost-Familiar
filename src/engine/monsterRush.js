import { createPrng } from '../core/prng.js';
import { EVENT } from '../core/constants.js';

/**
 * ตัวไม่ปลอม: พุ่งใส่ระหว่างเดินมา ก่อนปุ่มตัดสินใจจะเปิด ไม่กินคิว ไม่มีผลกับห้องหรือใบเตือน
 * ใช้ตัวสุ่มแยก ลำดับสุ่มของคิวและเนื้อเรื่องจึงไม่ขยับ
 */
export function planRush(state, rules) {
  const cfg = rules.monsterRush;
  if (!cfg?.ids?.length || state.night < cfg.fromNight || state.queue.length < 2) return null;
  // ยังไม่เคยเจอ: เฉลี่ยโอกาสเท่ากันทุกคืนจนถึง firstByNight ซึ่งเจอแน่ หลังจากนั้นนาน ๆ มาที
  const met = state.monstersMet;
  const chance = met.length ? cfg.chance : 1 / Math.max(1, cfg.firstByNight - state.night + 1);
  const rng = createPrng(`rush:${state.night}:${state.rng}`);
  if (!rng.chance(chance)) return null;
  const fresh = cfg.ids.filter((id) => !met.includes(id));
  const others = cfg.ids.filter((id) => id !== met.at(-1));
  return { index: rng.int(1, state.queue.length - 1), monster: rng.pick(fresh.length ? fresh : others.length ? others : cfg.ids) };
}

/** เรียกก่อนแขกคิวถัดไปเข้าเฟรม UI เล่นฉากนี้ให้จบก่อนอีเวนต์ที่ตามมา */
export function runRush(state, events) {
  if (state.rush?.index !== state.queueIndex) return;
  const { monster } = state.rush;
  state.rush = null;
  state.monstersMet = [...state.monstersMet, monster].slice(-20);
  events.push({ type: EVENT.MONSTER_RUSH, monster });
}
