import { SAVE_KEY, SAVE_MAX_BYTES } from './constants.js';
import { deepClone, sanitizeState } from './state.js';

const utf8 = new TextEncoder();
export const byteLength = (str) => utf8.encode(str).length;

/** ตัดของที่ไม่ต้องเก็บ แล้วลดประวัติแชตทีละขั้นจนไม่เกินเพดาน */
export function serializeState(state, maxBytes = SAVE_MAX_BYTES) {
  const s = deepClone(state);
  s.queue = [];
  s.tutorial = null;
  s.nightLog = [];
  s.lastDecision = null;
  s.chat = (s.chat ?? []).filter((m) => m.night >= s.night - 1);
  const steps = [
    () => {},
    () => { s.chat = s.chat.slice(-20); },
    () => { s.chat = []; },
    () => { if (s.morning) s.morning.messages = s.morning.messages.slice(0, 10); },
    () => { if (s.morning) s.morning.messages = []; }
  ];
  for (const step of steps) {
    step();
    const json = JSON.stringify(s);
    if (byteLength(json) <= maxBytes) return json;
  }
  return null;
}

/**
 * ตัวเก็บเซฟ รับ backend แบบ getItem/setItem/removeItem จากภายนอก
 * ถ้า backend ใช้ไม่ได้ จะเก็บไว้ในหน่วยความจำแทน เกมเล่นต่อได้แต่เซฟหายเมื่อปิดหน้า
 */
export function createStorage(backend, roster, key = SAVE_KEY) {
  let memory = null;
  return {
    save(state) {
      const json = serializeState(state);
      if (json === null) return { ok: false, reason: 'TOO_LARGE' };
      memory = json;
      try {
        backend.setItem(key, json);
        return { ok: true, bytes: byteLength(json) };
      } catch {
        return { ok: false, reason: 'UNAVAILABLE' };
      }
    },
    load() {
      let json = null;
      try { json = backend.getItem(key); } catch { json = null; }
      json = json ?? memory;
      if (typeof json !== 'string') return sanitizeState(null, roster);
      try { return sanitizeState(JSON.parse(json), roster); } catch { return sanitizeState(null, roster); }
    },
    clear() {
      memory = null;
      try { backend.removeItem(key); return true; } catch { return false; }
    }
  };
}
