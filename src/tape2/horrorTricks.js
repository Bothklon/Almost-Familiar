import { createPrng } from '../core/prng.js';

const POS_GLITCH_WORDS = Object.freeze([
  'อยู่ข้างหลัง',
  'อย่าหัน',
  'อย่ากด',
  'อย่าเงยหน้า',
  'ประตูไม่ได้เปิด'
]);

const HAPTIC_PATTERNS = Object.freeze({
  ambush_shock: [70, 35, 110],
  heartbeat_slow: [35, 160, 25],
  heartbeat_fast: [30, 80, 30, 80, 45],
  breach_lethal: [140, 40, 180]
});

/**
 * Unreliable UI: สุ่มข้อความหลอนกระพริบแวบเดียว (350ms) บนจอ POS ในคืน 4–7
 */
export function getPosGlitchFlash(shift, seed = 'pos') {
  const s = Number(shift) || 1;
  if (s < 4) return null;
  const rng = createPrng(`t2pos:${s}:${seed}`);
  const chance = s >= 6 ? 0.55 : 0.30;
  if (!rng.chance(chance)) return null;
  return {
    text: rng.pick(POS_GLITCH_WORDS),
    durationMs: 350
  };
}

/**
 * นาฬิการ้านสะดวกซื้อ (01:00 -> 05:00) + ลูกเล่นหลอนคืนท้ายๆ และดึงเวลาจริงช่วงตี 0-5 บนเครื่องผู้เล่น
 */
export function formatStoreClock(shift, queueIndex, totalQueues, options = {}) {
  const s = Math.max(1, Math.trunc(Number(shift) || 1));
  const total = Math.max(1, Math.trunc(Number(totalQueues) || 5));
  const q = Math.max(0, Math.min(total, Math.trunc(Number(queueIndex) || 0)));

  // คืน 7 คิวท้ายๆ: นาฬิกาค้าง 04:59 ไม่ยอมข้ามตี 5
  if (s >= 7 && q >= total - 1) {
    return { display: '04:59', glitched: true, stuck: true };
  }

  // เวลาพื้นฐานเดินตามคิว 01:00 -> 04:55
  const totalMinutes = 60 + Math.round((q / total) * 235);
  let adjMinutes = totalMinutes;
  let glitched = false;

  // คืน 4–6 มีโอกาสนาฬิกาเดินถอยหลัง 1 นาทีให้ระแวง
  if (s >= 4 && options.glitchBackwards) {
    adjMinutes = Math.max(60, totalMinutes - 1);
    glitched = true;
  }

  const hh = String(Math.floor(adjMinutes / 60) % 24).padStart(2, '0');
  const mm = String(adjMinutes % 60).padStart(2, '0');
  return { display: `${hh}:${mm}`, glitched, stuck: false };
}

/**
 * Fourth-Wall Real Clock: ถ้าผู้เล่นเปิดเกมช่วง 00:00–05:00 เวลาจริง ดึงเวลาจริงของเครื่องขึ้นมุมกล้อง CCTV
 */
export function getCctvRealTimeOverlay(now = new Date()) {
  const d = now instanceof Date ? now : new Date();
  const h = d.getHours();
  if (h >= 0 && h < 5) {
    const hh = String(h).padStart(2, '0');
    const mm = String(d.getMinutes()).padStart(2, '0');
    return {
      usesRealClock: true,
      timestamp: `${hh}:${mm}`,
      note: 'LIVE CAM-02'
    };
  }
  return {
    usesRealClock: false,
    timestamp: null,
    note: 'REC CAM-02'
  };
}

/**
 * Fourth-Wall Cross-Run Memory: จำว่าผู้เล่นเพิ่งตายเพราะผีตัวไหน / ปุ่มอะไร เพื่อแอบทักในรอบถัดไป
 */
export function recordTape2DeathMemory(state, info = {}) {
  if (!state || typeof state !== 'object') return null;
  const record = {
    ghostId: typeof info.ghostId === 'string' ? info.ghostId : 'unknown',
    wrongAction: typeof info.wrongAction === 'string' ? info.wrongAction : null,
    shift: Number.isFinite(info.shift) ? Math.max(1, Math.trunc(info.shift)) : (state.shift || 1)
  };
  state.lastDeath = record;
  return record;
}

export function getFourthWallDeathTaunt(state) {
  const mem = state?.lastDeath;
  if (!mem || !mem.ghostId) return null;
  if (mem.wrongAction) {
    return `เมื่อกี้คุณกดผิดปุ่มตอนคืน ${mem.shift}... คราวนี้อย่าลนอีกนะ`;
  }
  return `เมื่อกี้คุณช้าไปนิดเดียวในคืน ${mem.shift}... มันยังจำหน้าคุณได้`;
}

/**
 * Haptic Feedback (Android / มือถือที่รองรับ navigator.vibrate)
 * ปิดอัตโนมัติเมื่อเปิด reducedMotion หรือปิดเสียง
 */
export function triggerTape2Haptic(cue, options = {}) {
  if (options.reducedMotion || options.muted) {
    return { fired: false, reason: 'disabled' };
  }
  const pattern = HAPTIC_PATTERNS[cue];
  if (!pattern) return { fired: false, reason: 'unknown_cue' };
  const nav = options.navigatorObj ?? globalThis.navigator;
  if (!nav || typeof nav.vibrate !== 'function') {
    return { fired: false, reason: 'unsupported' };
  }
  try {
    nav.vibrate(pattern);
    return { fired: true, pattern };
  } catch {
    return { fired: false, reason: 'error' };
  }
}

/**
 * แอนิเมชันเดินเข้า/เดินออกแบบเทป #01 (Constant-Scale L->R ~1.5s, Tap-to-Skip, Reduced-Motion 3-Frame CCTV Cuts)
 */
export function createTape2WalkController(options = {}) {
  const durationMs = Number.isFinite(options.durationMs) ? Math.max(300, options.durationMs) : 1500;
  const reducedMotion = Boolean(options.reducedMotion);

  const state = {
    active: false,
    direction: 'in', // 'in' (L->center) | 'out' (center->R)
    elapsedMs: 0,
    durationMs,
    reducedMotion,
    skipped: false
  };

  function computeTransform() {
    const rawT = Math.max(0, Math.min(1, state.elapsedMs / state.durationMs));
    // โหมด reduced-motion: ตัดเป็น 3 เฟรมกล้อง CCTV แบบเทป 1 (0 -> 0.5 -> 1)
    const t = state.reducedMotion ? (rawT < 0.33 ? 0 : rawT < 0.66 ? 0.5 : 1) : rawT;
    const xPct = state.direction === 'in'
      ? Number((-110 + 110 * t).toFixed(2))
      : Number((110 * t).toFixed(2));
    // เดินแกว่งขึ้นลงเบาๆ แบบ constant-scale (ไม่ยืด-หดตัวละคร)
    const bobPx = state.reducedMotion || t >= 1 ? 0 : Number((Math.abs(Math.sin(t * Math.PI * 4)) * -6).toFixed(2));
    return {
      progress: t,
      xPct,
      bobPx,
      scale: 1,
      transform: `translate3d(${xPct}%, ${bobPx}px, 0px) scale(1)`,
      done: rawT >= 1
    };
  }

  return {
    start(direction = 'in') {
      state.active = true;
      state.direction = direction === 'out' ? 'out' : 'in';
      state.elapsedMs = 0;
      state.skipped = false;
      return computeTransform();
    },
    tick(deltaMs) {
      if (!state.active) return computeTransform();
      state.elapsedMs = Math.min(state.durationMs, state.elapsedMs + Math.max(0, Number(deltaMs) || 0));
      const frame = computeTransform();
      if (frame.done) state.active = false;
      return frame;
    },
    skip() {
      state.elapsedMs = state.durationMs;
      state.active = false;
      state.skipped = true;
      return computeTransform();
    },
    isActive() {
      return state.active;
    }
  };
}
