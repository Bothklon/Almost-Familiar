import { createPrng } from '../core/prng.js';
import { TAPE2_ACTION } from './ruleEngine.js';
import { getTape2ShiftConfig } from './state.js';

export const GHOST_PHASE = Object.freeze({
  IDLE: 'IDLE',
  SHOCK_AMBUSH: 'SHOCK_AMBUSH',
  OMEN: 'OMEN',
  APPROACH: 'APPROACH',
  CONFRONT: 'CONFRONT',
  RESOLVED: 'RESOLVED',
  JUMPSCARE_BREACH: 'JUMPSCARE_BREACH'
});

export const GHOST_SPOT = Object.freeze({
  WINDOW: 'WINDOW',
  FRIDGE: 'FRIDGE',
  SHELF: 'SHELF',
  COUNTER: 'COUNTER'
});

/**
 * วางแผนจังหวะโผล่ของตัวผีประจำกะ (ไม่โผล่คิวแรก, จำกัดไม่เกิน 1 ครั้งต่อกะ, วนตัวไม่ซ้ำก่อน)
 */
export function planTape2Ghost(state, config) {
  const ids = config?.ghostIds;
  if (!Array.isArray(ids) || ids.length === 0) return null;
  const shiftCfg = getTape2ShiftConfig(state.shift);
  const fromShift = Number.isFinite(config.fromShift) ? config.fromShift : 1;
  const queueLength = Number.isFinite(config.queueLength) ? config.queueLength : shiftCfg.queues;
  if (state.shift < fromShift || queueLength < 2) return null;

  const met = Array.isArray(state.ghostsMet) ? state.ghostsMet : [];
  const firstByShift = Number.isFinite(config.firstByShift) ? config.firstByShift : 2;
  const baseChance = Number.isFinite(config.chance) ? config.chance : shiftCfg.ghostChance;
  const chance = met.length ? baseChance : 1 / Math.max(1, firstByShift - state.shift + 1);

  const rng = createPrng(`t2ghost:${state.shift}:${state.rng}`);
  if (!rng.chance(chance)) return null;

  const fresh = ids.filter((id) => !met.includes(id));
  const others = ids.filter((id) => id !== met.at(-1));
  const ghostId = rng.pick(fresh.length ? fresh : others.length ? others : ids);
  const feintChance = Number.isFinite(config.silentFeintChance) ? config.silentFeintChance : shiftCfg.silentFeintChance;
  return {
    queueIndex: rng.int(1, queueLength - 1),
    ghostId,
    jumpFirst: !rng.chance(feintChance),
    reactionWindowMs: shiftCfg.reactionWindowMs
  };
}

/**
 * สร้างสถานะเผชิญหน้าผี
 * ค่าเริ่มต้น jumpFirst = true: เปิดด้วย SHOCK_AMBUSH (จั๊มสแกร์ก่อนให้ตกใจ) -> CONFRONT (ตั้งสติรับมือใต้เวลาจำกัด)
 * และยังรองรับ jumpFirst = false (OMEN -> APPROACH -> CONFRONT) สำหรับสลับจังหวะหลอกไม่ให้เดาทางได้
 */
export function createGhostEncounter(spec) {
  const s = spec || {};
  const jumpFirst = s.jumpFirst !== false;
  const questions = Array.isArray(s.questions)
    ? s.questions.map((item, idx) => ({
        id: item.id || `gq_${idx}`,
        prompt: item.q || item.prompt || '',
        reply: item.a || item.reply || '',
        provokes: Boolean(item.provokes),
        asked: false
      }))
    : [];

  const protocolAction = s.protocolAction || TAPE2_ACTION.HIDE_COUNTER;
  const requiresHold = typeof s.requiresHold === 'boolean'
    ? s.requiresHold
    : (protocolAction === TAPE2_ACTION.HIDE_COUNTER || protocolAction === TAPE2_ACTION.AVOID_GAZE);
  const holdRequiredMs = requiresHold
    ? (Number.isFinite(s.holdRequiredMs) ? Math.max(1500, s.holdRequiredMs) : 2800)
    : 0;

  return {
    id: s.id || 'ghost_unknown',
    name: s.name || 'แขกนอกเวลา',
    spot: s.spot || GHOST_SPOT.WINDOW,
    jumpFirst,
    phase: jumpFirst ? GHOST_PHASE.SHOCK_AMBUSH : GHOST_PHASE.OMEN,
    tension: jumpFirst ? 85 : 30,
    proximity: jumpFirst ? 3 : 1,
    inputGuardMs: Number.isFinite(s.inputGuardMs) ? Math.max(0, s.inputGuardMs) : 400,
    reactionWindowMs: Number.isFinite(s.reactionWindowMs) ? Math.max(1500, s.reactionWindowMs) : 5500,
    panicElapsedMs: 0,
    requiresHold,
    holdRequiredMs,
    falseCalmAtMs: requiresHold ? Math.round(holdRequiredMs * 0.58) : 0,
    holdActive: false,
    holdElapsedMs: 0,
    falseCalmTriggered: false,
    ambushTriggerSource: null,
    wrongSteps: 0,
    maxWrongSteps: Number.isFinite(s.maxWrongSteps) ? Math.max(1, s.maxWrongSteps) : 1,
    instantLethal: s.instantLethal !== false,
    protocolAction,
    protocolHint: s.protocolHint || '',
    ambushText: s.ambushText || 'ไฟดับวูบ—หน้าซีดพุ่งประชิดกระจกเคาน์เตอร์!',
    omenText: s.omenText || 'ไฟฟลูออเรสเซนต์เหนือเคาน์เตอร์เริ่มกะพริบ เสียงตู้แช่เงียบลงกะทันหัน',
    approachText: s.approachText || 'มีเงาสูงผิดสัดส่วนแนบอยู่ตรงกระจกหน้าร้าน',
    confrontText: s.confrontText || 'มันจ้องอยู่ตรงหน้า... ตั้งสติแล้วกดรับมือให้ถูกก่อนหมดเวลา!',
    resolveText: s.resolveText || 'เสียงติ๊งหน่องดังขึ้นเบาๆ... หน้าร้านว่างเปล่าแล้ว',
    breachText: s.breachText || 'ไฟในร้านดับสนิท เหลือแค่เสียงหายใจชิดหลังคอ',
    fxCue: jumpFirst ? 'opening_jumpscare_strobe' : 'fluorescent_flicker',
    sfxCue: jumpFirst ? 'ghost_ambush_open' : 'fridge_hum_cut',
    questions,
    log: []
  };
}

/**
 * ขยับเฟสความหลอนขึ้นทีละขั้น พร้อมส่งสัญญาณภาพ (fxCue) และเสียง (sfxCue) ให้ฝั่ง Art/Audio
 */
export function advanceGhostPhase(encounter) {
  if (!encounter) return null;
  if (encounter.phase === GHOST_PHASE.SHOCK_AMBUSH) {
    encounter.phase = GHOST_PHASE.CONFRONT;
    encounter.proximity = 3;
    encounter.tension = 80;
    encounter.panicElapsedMs = 0;
    encounter.fxCue = 'blackout_spotlight_confront';
    encounter.sfxCue = 'sub_bass_dread_loop';
  } else if (encounter.phase === GHOST_PHASE.OMEN) {
    encounter.phase = GHOST_PHASE.APPROACH;
    encounter.proximity = Math.min(3, encounter.proximity + 1);
    encounter.tension = Math.min(100, encounter.tension + 30);
    encounter.fxCue = 'pos_glitch_and_grain_max';
    encounter.sfxCue = 'glass_tap_slow';
  } else if (encounter.phase === GHOST_PHASE.APPROACH) {
    encounter.phase = GHOST_PHASE.CONFRONT;
    encounter.proximity = 3;
    encounter.tension = Math.min(100, encounter.tension + 30);
    encounter.panicElapsedMs = 0;
    encounter.fxCue = 'blackout_spotlight_confront';
    encounter.sfxCue = 'sub_bass_dread_loop';
  }
  return {
    phase: encounter.phase,
    proximity: encounter.proximity,
    tension: encounter.tension,
    fxCue: encounter.fxCue,
    sfxCue: encounter.sfxCue
  };
}

/**
 * อัปเดตเวลากดดันหลังโดนจั๊มสแกร์เปิดฉาก ถ้าผู้เล่นช็อกค้างจนหมดเวลา reactionWindowMs จะโดนปิดฉากทันที
 */
export function tickGhostPanic(encounter, deltaMs) {
  if (!encounter || encounter.phase !== GHOST_PHASE.CONFRONT) return null;
  const dt = Number(deltaMs);
  if (!Number.isFinite(dt) || dt <= 0) {
    return {
      expired: false,
      phase: encounter.phase,
      remainingMs: Math.max(0, encounter.reactionWindowMs - encounter.panicElapsedMs)
    };
  }

  encounter.panicElapsedMs += dt;
  const remainingMs = Math.max(0, encounter.reactionWindowMs - encounter.panicElapsedMs);
  if (remainingMs <= 0) {
    encounter.phase = GHOST_PHASE.JUMPSCARE_BREACH;
    encounter.tension = 100;
    encounter.fxCue = 'jumpscare_camera_crack';
    encounter.sfxCue = 'silence_then_shriek';
    return {
      expired: true,
      phase: encounter.phase,
      remainingMs: 0,
      text: encounter.breachText,
      fxCue: encounter.fxCue,
      sfxCue: encounter.sfxCue
    };
  }

  return {
    expired: false,
    phase: encounter.phase,
    remainingMs
  };
}

/**
 * Mid-Action Ambush: แทรกจั๊มสแกร์ทันทีตอนผู้เล่นกำลังปิดโพสต์อิท / ออกจากหน้าซูม / ยิงบาร์โค้ด
 */
export function triggerMidActionAmbush(encounter, triggerSource = 'close_sticky_note') {
  if (!encounter || encounter.phase === GHOST_PHASE.RESOLVED || encounter.phase === GHOST_PHASE.JUMPSCARE_BREACH) {
    return null;
  }
  encounter.ambushTriggerSource = triggerSource;
  encounter.phase = GHOST_PHASE.SHOCK_AMBUSH;
  encounter.proximity = 3;
  encounter.tension = 90;
  encounter.panicElapsedMs = 0;
  encounter.fxCue = 'opening_jumpscare_strobe';
  encounter.sfxCue = 'ghost_ambush_open';
  return {
    phase: encounter.phase,
    triggerSource,
    fxCue: encounter.fxCue,
    sfxCue: encounter.sfxCue,
    hapticCue: 'ambush_shock'
  };
}

/**
 * Hold-to-Survive: เริ่มกดค้างปุ่มหลบ/นิ่งเงียบ (ต้องกดค้างให้ครบ holdRequiredMs ห้ามปล่อยตอนจังหวะเงียบหลอก)
 */
export function startGhostHold(encounter, action, options = {}) {
  if (!encounter || encounter.phase === GHOST_PHASE.RESOLVED || encounter.phase === GHOST_PHASE.JUMPSCARE_BREACH) {
    return null;
  }
  if (
    encounter.phase === GHOST_PHASE.SHOCK_AMBUSH &&
    Number.isFinite(options?.elapsedMs) &&
    options.elapsedMs < encounter.inputGuardMs
  ) {
    return { ignored: true, reason: 'input_guard', phase: encounter.phase, survived: true };
  }
  if (action !== encounter.protocolAction) {
    return resolveGhostAction(encounter, action, options);
  }
  if (!encounter.requiresHold) {
    return resolveGhostAction(encounter, action, options);
  }
  encounter.holdActive = true;
  encounter.holdElapsedMs = 0;
  encounter.falseCalmTriggered = false;
  encounter.fxCue = 'hold_under_counter';
  encounter.sfxCue = 'duck_breath_hold';
  return {
    holding: true,
    requiredMs: encounter.holdRequiredMs,
    phase: encounter.phase,
    fxCue: encounter.fxCue,
    sfxCue: encounter.sfxCue
  };
}

export function tickGhostHold(encounter, deltaMs) {
  if (!encounter || !encounter.holdActive || encounter.phase === GHOST_PHASE.RESOLVED || encounter.phase === GHOST_PHASE.JUMPSCARE_BREACH) {
    return null;
  }
  const dt = Math.max(0, Number(deltaMs) || 0);
  encounter.holdElapsedMs += dt;
  const progress = Math.min(1, encounter.holdElapsedMs / Math.max(1, encounter.holdRequiredMs));

  let falseCalmNow = false;
  if (!encounter.falseCalmTriggered && encounter.holdElapsedMs >= encounter.falseCalmAtMs && progress < 1) {
    encounter.falseCalmTriggered = true;
    falseCalmNow = true;
    encounter.sfxCue = 'false_safe_silence';
  }

  if (encounter.holdElapsedMs >= encounter.holdRequiredMs) {
    encounter.holdActive = false;
    encounter.phase = GHOST_PHASE.RESOLVED;
    encounter.tension = 0;
    encounter.fxCue = 'fluorescent_restore';
    encounter.sfxCue = 'door_chime_relief';
    return {
      completed: true,
      survived: true,
      progress: 1,
      phase: encounter.phase,
      text: encounter.resolveText,
      fxCue: encounter.fxCue,
      sfxCue: encounter.sfxCue
    };
  }

  return {
    completed: false,
    holding: true,
    progress,
    falseCalmNow,
    remainingMs: Math.max(0, encounter.holdRequiredMs - encounter.holdElapsedMs),
    phase: encounter.phase
  };
}

export function releaseGhostHold(encounter) {
  if (!encounter || !encounter.holdActive) return null;
  encounter.holdActive = false;
  if (encounter.holdElapsedMs >= encounter.holdRequiredMs) {
    return tickGhostHold(encounter, 0);
  }
  // ปล่อยนิ้วก่อนครบเวลา (โดนหลอกให้คิดว่าไปแล้ว) -> จั๊มปิดฉากทันที!
  encounter.phase = GHOST_PHASE.JUMPSCARE_BREACH;
  encounter.tension = 100;
  encounter.fxCue = 'jumpscare_camera_crack';
  encounter.sfxCue = 'silence_then_shriek';
  return {
    survived: false,
    releasedEarly: true,
    phase: encounter.phase,
    text: 'เงยหน้าเร็วเกินไป... มันยังยืนอยู่ตรงขอบเคาน์เตอร์!',
    fxCue: encounter.fxCue,
    sfxCue: encounter.sfxCue,
    hapticCue: 'breach_lethal'
  };
}

/**
 * กดถามคำถามตัวผี (ปิดการใช้งานระหว่าง SHOCK_AMBUSH / CONFRONT แบบ Jump-First เพื่อไม่ให้เสียจังหวะรับมือ)
 */
export function askGhostQuestion(encounter, questionId) {
  if (
    !encounter ||
    encounter.phase === GHOST_PHASE.RESOLVED ||
    encounter.phase === GHOST_PHASE.JUMPSCARE_BREACH ||
    (encounter.jumpFirst && (encounter.phase === GHOST_PHASE.SHOCK_AMBUSH || encounter.phase === GHOST_PHASE.CONFRONT))
  ) {
    return null;
  }
  const node = encounter.questions.find((q) => q.id === questionId);
  if (!node || node.asked) return null;

  node.asked = true;
  encounter.log.push({ prompt: node.prompt, reply: node.reply, provokes: node.provokes });

  if (node.provokes) {
    encounter.tension = Math.min(100, encounter.tension + 35);
    encounter.proximity = Math.min(3, encounter.proximity + 1);
    encounter.wrongSteps += 1;
    if (encounter.tension >= 100 || encounter.wrongSteps >= encounter.maxWrongSteps + 1) {
      encounter.phase = GHOST_PHASE.JUMPSCARE_BREACH;
      encounter.fxCue = 'jumpscare_camera_crack';
      encounter.sfxCue = 'silence_then_shriek';
    }
  }

  return {
    questionId: node.id,
    reply: node.reply,
    provoked: node.provokes,
    phase: encounter.phase,
    tension: encounter.tension,
    proximity: encounter.proximity
  };
}

/**
 * ผู้เล่นกดแอ็กชันรับมือตัวผี
 * รองรับ options.elapsedMs เพื่อกันนิ้วลั่นในช่วงแฟลชจั๊มสแกร์เปิดฉาก (inputGuardMs)
 */
export function resolveGhostAction(encounter, action, options = {}) {
  if (!encounter || encounter.phase === GHOST_PHASE.RESOLVED || encounter.phase === GHOST_PHASE.JUMPSCARE_BREACH) {
    return null;
  }

  if (
    encounter.phase === GHOST_PHASE.SHOCK_AMBUSH &&
    Number.isFinite(options?.elapsedMs) &&
    options.elapsedMs < encounter.inputGuardMs
  ) {
    return {
      ignored: true,
      reason: 'input_guard',
      phase: encounter.phase,
      survived: true
    };
  }

  if (action === encounter.protocolAction) {
    encounter.phase = GHOST_PHASE.RESOLVED;
    encounter.tension = 0;
    encounter.fxCue = 'fluorescent_restore';
    encounter.sfxCue = 'door_chime_relief';
    return {
      survived: true,
      phase: encounter.phase,
      text: encounter.resolveText,
      fxCue: encounter.fxCue,
      sfxCue: encounter.sfxCue
    };
  }

  encounter.wrongSteps += 1;
  encounter.proximity = 3;
  encounter.tension = 100;

  if (encounter.instantLethal || encounter.wrongSteps >= encounter.maxWrongSteps) {
    encounter.phase = GHOST_PHASE.JUMPSCARE_BREACH;
    encounter.fxCue = 'jumpscare_camera_crack';
    encounter.sfxCue = 'silence_then_shriek';
    return {
      survived: false,
      phase: encounter.phase,
      text: encounter.breachText,
      fxCue: encounter.fxCue,
      sfxCue: encounter.sfxCue
    };
  }

  return {
    survived: true,
    warningOnly: true,
    phase: encounter.phase,
    text: 'มันขยับเข้ามาชิดเคาน์เตอร์มากขึ้น!',
    fxCue: 'heavy_flicker',
    sfxCue: 'low_thud'
  };
}
