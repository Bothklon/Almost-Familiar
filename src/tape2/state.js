import { normalizeSeed } from '../core/prng.js';

export const TAPE2_STORAGE_KEY = 'af_tape2_save_v1';
export const TAPE2_SAVE_VERSION = 1;
export const TAPE2_MAX_SHIFTS = 7;

export const TAPE2_SHIFT_TABLE = Object.freeze([
  Object.freeze({ shift: 1, queues: 4, dailyRules: 1, ghostChance: 0.45, reactionWindowMs: 6800, silentFeintChance: 0.0, isClimax: false }),
  Object.freeze({ shift: 2, queues: 5, dailyRules: 2, ghostChance: 0.70, reactionWindowMs: 6500, silentFeintChance: 0.15, isClimax: false }),
  Object.freeze({ shift: 3, queues: 5, dailyRules: 2, ghostChance: 0.65, reactionWindowMs: 5500, silentFeintChance: 0.25, isClimax: false }),
  Object.freeze({ shift: 4, queues: 6, dailyRules: 3, ghostChance: 0.70, reactionWindowMs: 5500, silentFeintChance: 0.25, isClimax: false }),
  Object.freeze({ shift: 5, queues: 6, dailyRules: 3, ghostChance: 0.75, reactionWindowMs: 4800, silentFeintChance: 0.30, isClimax: false }),
  Object.freeze({ shift: 6, queues: 7, dailyRules: 3, ghostChance: 0.85, reactionWindowMs: 4500, silentFeintChance: 0.30, isClimax: false }),
  Object.freeze({ shift: 7, queues: 7, dailyRules: 4, ghostChance: 1.00, reactionWindowMs: 4200, silentFeintChance: 0.25, isClimax: true })
]);

export function getTape2ShiftConfig(shift) {
  const idx = Math.max(0, Math.min(TAPE2_SHIFT_TABLE.length - 1, (Math.trunc(Number(shift)) || 1) - 1));
  return TAPE2_SHIFT_TABLE[idx];
}

export function createTape2State(seed = Date.now()) {
  return {
    version: TAPE2_SAVE_VERSION,
    tapeId: 'tape2',
    rng: normalizeSeed(seed),
    shift: 1,
    maxShifts: TAPE2_MAX_SHIFTS,
    queueIndex: 0,
    complaints: 0,
    maxComplaints: 5,
    breaches: 0,
    maxBreaches: 2,
    activeRuleIds: [],
    ghostsMet: [],
    shiftLog: [],
    endingsUnlocked: [],
    completedRuns: 0,
    tutorialDone: false,
    lastDeath: null,
    ended: null
  };
}

function safeLastDeath(raw) {
  if (!raw || typeof raw !== 'object') return null;
  if (typeof raw.ghostId !== 'string' || !raw.ghostId) return null;
  return {
    ghostId: raw.ghostId.slice(0, 40),
    wrongAction: typeof raw.wrongAction === 'string' ? raw.wrongAction.slice(0, 40) : null,
    shift: safeInt(raw.shift, 1, 1)
  };
}

function safeInt(val, fallback, min = 0) {
  const n = Number(val);
  if (!Number.isFinite(n)) return fallback;
  return Math.max(min, Math.trunc(n));
}

function safeStringArray(val, limit = 50) {
  if (!Array.isArray(val)) return [];
  return val.filter((x) => typeof x === 'string' && x.length > 0).slice(-limit);
}

/**
 * ล้างและซ่อมเซฟเทป 2 กันค่า NaN หรือโครงสร้างเก่าพัง (แยกขาดจากเซฟเทป 1)
 */
export function sanitizeTape2State(raw) {
  const base = createTape2State(1);
  if (!raw || typeof raw !== 'object') return base;

  const shift = safeInt(raw.shift, base.shift, 1);
  const completedRuns = safeInt(raw.completedRuns, 0, 0);
  const tutorialDone = typeof raw.tutorialDone === 'boolean'
    ? raw.tutorialDone
    : (shift > 1 || completedRuns > 0);

  return {
    version: TAPE2_SAVE_VERSION,
    tapeId: 'tape2',
    rng: normalizeSeed(raw.rng ?? base.rng),
    shift,
    maxShifts: safeInt(raw.maxShifts, base.maxShifts, 1),
    queueIndex: safeInt(raw.queueIndex, 0, 0),
    complaints: safeInt(raw.complaints, 0, 0),
    maxComplaints: safeInt(raw.maxComplaints, base.maxComplaints, 1),
    breaches: safeInt(raw.breaches, 0, 0),
    maxBreaches: safeInt(raw.maxBreaches, base.maxBreaches, 1),
    activeRuleIds: safeStringArray(raw.activeRuleIds, 12),
    ghostsMet: safeStringArray(raw.ghostsMet, 30),
    shiftLog: Array.isArray(raw.shiftLog) ? raw.shiftLog.slice(-40) : [],
    endingsUnlocked: [...new Set(safeStringArray(raw.endingsUnlocked, 10))],
    completedRuns,
    tutorialDone,
    lastDeath: safeLastDeath(raw.lastDeath),
    ended: typeof raw.ended === 'string' ? raw.ended : null
  };
}

export function saveTape2State(state, storage = globalThis.localStorage) {
  if (!storage || typeof storage.setItem !== 'function') return false;
  try {
    const clean = sanitizeTape2State(state);
    storage.setItem(TAPE2_STORAGE_KEY, JSON.stringify(clean));
    return true;
  } catch {
    return false;
  }
}

export function loadTape2State(storage = globalThis.localStorage) {
  if (!storage || typeof storage.getItem !== 'function') return null;
  try {
    const raw = storage.getItem(TAPE2_STORAGE_KEY);
    if (!raw) return null;
    return sanitizeTape2State(JSON.parse(raw));
  } catch {
    return null;
  }
}
