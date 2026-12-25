// Seeded PRNG (mulberry32) สถานะเป็น uint32 ตัวเดียว จึงเซฟและเล่นซ้ำได้เหมือนเดิม
export function normalizeSeed(seed) {
  if (typeof seed === 'string') {
    let h = 2166136261;
    for (let i = 0; i < seed.length; i += 1) h = Math.imul(h ^ seed.charCodeAt(i), 16777619);
    return h >>> 0;
  }
  return Number.isFinite(seed) ? Math.trunc(seed) >>> 0 : 1;
}

export function mulberry32(state) {
  const next = (state + 0x6d2b79f5) >>> 0;
  let t = next;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return { state: next, value: ((t ^ (t >>> 14)) >>> 0) / 4294967296 };
}

/** ผูก PRNG กับ field ใน object (ปกติคือ state.rng) เพื่อให้ลำดับสุ่มติดไปกับเซฟ */
export function bindPrng(holder, key = 'rng') {
  const next = () => {
    const r = mulberry32(normalizeSeed(holder[key]));
    holder[key] = r.state;
    return r.value;
  };
  const rng = {
    next,
    chance: (p) => next() < p,
    int: (min, max) => min + Math.floor(next() * (max - min + 1)),
    pick: (list) => (list && list.length ? list[Math.floor(next() * list.length)] : undefined),
    shuffle(list) {
      const out = [...list];
      for (let i = out.length - 1; i > 0; i -= 1) {
        const j = Math.floor(next() * (i + 1));
        [out[i], out[j]] = [out[j], out[i]];
      }
      return out;
    },
    /** entries: [[value, weight], ...] */
    weighted(entries) {
      const usable = entries.filter(([, w]) => w > 0);
      const total = usable.reduce((sum, [, w]) => sum + w, 0);
      let roll = next() * total;
      for (const [value, w] of usable) {
        roll -= w;
        if (roll < 0) return value;
      }
      return usable.length ? usable[usable.length - 1][0] : undefined;
    }
  };
  return rng;
}

export const createPrng = (seed) => bindPrng({ rng: normalizeSeed(seed) });
