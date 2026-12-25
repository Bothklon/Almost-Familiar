// คลังบทพูด: ทุกประโยคต้องถูกใช้ครบก่อนจึงวนซ้ำ และบางประโยคเปิดเฉพาะช่วงคืนได้

/** ประโยคเป็นข้อความล้วน หรือ {text, fromNight, toNight} สำหรับบทที่ผูกกับช่วงของเรื่อง */
export const lineText = (line) => (typeof line === 'string' ? line : line?.text ?? '');
export const isOpen = (line, night) => typeof line === 'string'
  || (night >= (line.fromNight ?? 0) && night <= (line.toNight ?? Infinity));

/** จดว่าผู้เล่นได้ยินประโยคนี้แล้ว ถ้าได้ยินซ้ำแปลว่าหมดคลัง ให้เริ่มนับรอบใหม่ */
export function markSpoken(state, key, index) {
  const heard = state.spoken[key] ?? [];
  state.spoken[key] = heard.includes(index) ? [index] : [...heard, index];
}

/**
 * เลือกประโยคที่ยังไม่เคยได้ยิน บทที่ผูกกับช่วงคืนมาก่อนเพราะพ้นช่วงแล้วจะไม่ได้พูดอีก
 * avoid คือประโยคที่จองไว้แล้วแต่ผู้เล่นยังไม่ได้ยิน
 */
export function chooseLine(state, rng, key, pool, avoid = []) {
  const open = pool.map((_, i) => i).filter((i) => isOpen(pool[i], state.night));
  const all = open.length ? open : pool.map((_, i) => i);
  const heard = state.spoken[key] ?? [];
  const free = all.filter((i) => !avoid.includes(i));
  const fresh = free.filter((i) => !heard.includes(i));
  const story = fresh.filter((i) => typeof pool[i] !== 'string');
  const notLast = free.filter((i) => i !== heard.at(-1));
  const index = rng.pick([open.length ? story : [], fresh, notLast, free, all].find((list) => list.length));
  return { index, text: lineText(pool[index]) };
}

export function speak(state, rng, key, pool) {
  const { index, text } = chooseLine(state, rng, key, pool);
  markSpoken(state, key, index);
  return text;
}

const OWN_LINE_CHANCE = 0.75;

/** บทเฉพาะตัว (quirkProfile[field]) มาก่อนถ้ายังมีประโยคที่ไม่เคยได้ยิน นอกนั้นใช้ชุดกลาง */
export function speakAs(state, rng, person, field, sharedKey, shared) {
  const own = person?.quirkProfile[field] ?? [];
  const key = `${person?.id}:${field}`;
  const heard = state.spoken[key] ?? [];
  const hasNew = own.some((line, i) => isOpen(line, state.night) && !heard.includes(i));
  return rng.chance(OWN_LINE_CHANCE) && hasNew ? speak(state, rng, key, own) : speak(state, rng, sharedKey, shared);
}
