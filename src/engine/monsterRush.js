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

// ---------- บท Q&A ตัวไม่ปลอมหลังพุ่งใส่กระจก ----------
export function getMonsterQaEntry(monsterId, monsterQaData) {
  return monsterQaData?.monsters?.[monsterId] ?? null;
}

export function createMonsterQaSession(monsterId, monsterQaData) {
  const entry = getMonsterQaEntry(monsterId, monsterQaData);
  if (!entry || !Array.isArray(entry.questions) || entry.questions.length === 0) return null;
  return {
    id: monsterId,
    name: entry.name || monsterId,
    afterLunge: entry.afterLunge || '',
    questions: entry.questions.map((item, i) => ({
      id: `mq_${i}`,
      prompt: item.q,
      reply: item.a,
      asked: false
    })),
    onInspect: entry.onInspect || '',
    onDeny: entry.onDeny || '',
    mentorNote: entry.mentorNote || '',
    inspectedZones: { eyes: false, teeth: false, hands: false, ears_neck: false },
    log: [],
    closing: false
  };
}

export function monsterQuestionsLeft(session) {
  if (!session?.questions) return 0;
  return session.questions.filter((q) => !q.asked).length;
}

export function askMonsterQuestion(session, questionId) {
  if (!session || session.closing) return null;
  const node = session.questions.find((q) => q.id === questionId);
  if (!node || node.asked) return null;
  node.asked = true;
  session.log.push({ prompt: node.prompt, reply: node.reply });
  return { questionId: node.id, prompt: node.prompt, reply: node.reply };
}

export function inspectMonsterZone(session, zone) {
  if (!session || session.closing || !session.inspectedZones || !(zone in session.inspectedZones)) return null;
  session.inspectedZones[zone] = true;
  return { zone, line: session.onInspect };
}
