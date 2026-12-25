import { EVENT, GASLIGHT, REACTION, ROOM_STATUS, ZONE_STATE } from '../core/constants.js';
import { roomsWithStatus } from './dormSim.js';

/**
 * ทอยทุกลูกเสมอไม่ว่าจริงหรือปลอม เพื่อให้ลำดับสุ่มไม่ขยับเมื่อปรับค่า
 * falseCueChance (night_config.json > rules) ทำให้คนจริงมีสัญญาณหลอกได้ ค่าเริ่มต้น 0
 */
export function makeHorrorProfile({ isMimic, severity, nightCfg, nightConfig, rng }) {
  const { rules, timing } = nightConfig;
  const falseCue = rng.chance(rules.falseCueChance);
  const enterRoll = rng.chance(nightCfg.enterCutoffChance);
  const [min, max] = isMimic || falseCue ? timing.mimicDelayMs : timing.realDelayMs;
  return {
    audioCutoffOnEnter: isMimic ? severity >= rules.highSeverity && enterRoll : falseCue && enterRoll,
    audioCutoffOnInspect: isMimic || falseCue,
    uncannyDelayMs: rng.int(min, max),
    counterReactionChance: isMimic ? nightCfg.counterReactionChance : 0
  };
}

export function cutAudio(visitor, events, nightConfig, reason) {
  if (visitor.audioCut) return;
  visitor.audioCut = true;
  events.push({ type: EVENT.AUDIO_CUTOFF, rampSec: nightConfig.timing.cutoffRampSec, reason });
}

export function restoreAudio(visitor, events, nightConfig) {
  if (!visitor?.audioCut) return;
  visitor.audioCut = false;
  events.push({ type: EVENT.AUDIO_RESTORE, fadeMs: nightConfig.timing.ambientFadeMs });
}

export function onVisitorEnter(visitor, events, nightConfig) {
  if (visitor.horrorProfile.audioCutoffOnEnter) cutAudio(visitor, events, nightConfig, 'ENTER');
}

/** หน่วงเวลาตอบ คืนค่า ms และยิง UNCANNY_DELAY เมื่อช้าผิดปกติ */
export function replyDelay(visitor, events, nightConfig) {
  const delayMs = visitor.horrorProfile.uncannyDelayMs;
  if (delayMs >= nightConfig.timing.mimicDelayMs[0]) {
    events.push({ type: EVENT.UNCANNY_DELAY, delayMs, stareAtCursor: true });
  }
  return delayMs;
}

function react(visitor, events, rng, data, kinds) {
  if (!rng.chance(visitor.horrorProfile.counterReactionChance)) return;
  const kind = rng.pick(kinds);
  events.push({
    type: EVENT.COUNTER_REACTION, kind,
    text: kind === REACTION.TALK_BACK_CREEPY ? rng.pick(data.roster.texts.creepyTalkBack) : null
  });
  if (kind === REACTION.BLIND_GLASS_BANG) events.push({ type: EVENT.SFX, name: 'glass_bang' });
}

export function onInspect(visitor, zoneData, firstLook, events, rng, data) {
  const found = zoneData.state !== ZONE_STATE.NORMAL;
  const suspicious = visitor.isMimic ? zoneData.state === ZONE_STATE.ANOMALY : found;
  if (visitor.horrorProfile.audioCutoffOnInspect && suspicious) cutAudio(visitor, events, data.nightConfig, 'INSPECT');
  if (visitor.isMimic && firstLook && zoneData.state === ZONE_STATE.ANOMALY) {
    react(visitor, events, rng, data, [REACTION.DROP_SMILE, REACTION.TALK_BACK_CREEPY]);
  }
}

export function onDeny(visitor, events, rng, data) {
  if (visitor.isMimic) react(visitor, events, rng, data, [REACTION.BLIND_GLASS_BANG, REACTION.TALK_BACK_CREEPY]);
}

const gaslightOpen = (state, nightConfig) => state.night >= nightConfig.rules.gaslightFromNight;

/** เรียกทุกครั้งที่แขกใหม่เข้าเฟรม */
export function rollGaslighting(state, nightCfg, events, rng, nightConfig) {
  state.gaslight.clockFrozen = false;
  if (!gaslightOpen(state, nightConfig) || !rng.chance(nightCfg.gaslightChance)) return;
  const silenced = roomsWithStatus(state.rooms, ROOM_STATUS.SILENCED);
  const kind = rng.pick([GASLIGHT.CLOCK_FREEZE_0333, ...(silenced.length ? [GASLIGHT.PHANTOM_TYPING] : [])]);
  if (kind === GASLIGHT.CLOCK_FREEZE_0333) {
    state.gaslight.clockFrozen = true;
    events.push({ type: EVENT.UI_GASLIGHTING, kind, silent: true });
  } else {
    events.push({ type: EVENT.UI_GASLIGHTING, kind, silent: true, room: rng.pick(silenced), ms: nightConfig.timing.typingMs });
  }
}

/** เปิดสมุดทะเบียนชั้นเดิมรอบที่ 2: รูปถ่ายอาจหันมามอง */
export function onRegistryView(state, floor, nightCfg, events, rng, nightConfig) {
  const views = (state.gaslight.registryViews[floor] ?? 0) + 1;
  state.gaslight.registryViews[floor] = views;
  state.gaslight.photoShiftFloor = null;
  if (views !== 2 || !gaslightOpen(state, nightConfig) || !rng.chance(nightCfg.gaslightChance)) return;
  state.gaslight.photoShiftFloor = floor;
  events.push({ type: EVENT.UI_GASLIGHTING, kind: GASLIGHT.REGISTRY_PHOTO_SHIFT, silent: true, floor });
}
