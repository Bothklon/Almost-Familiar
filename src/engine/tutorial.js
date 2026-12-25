import { DECISION, EVENT, FEATURE, GUEST_TYPE, INSPECT_ZONES, PHASE, ZONE_STATE } from '../core/constants.js';
import { deepClone } from '../core/state.js';
import { pushChat } from './dormSim.js';
import { buildScriptedVisitor } from './queueGen.js';

export const TWIST_STAGE = Object.freeze({
  FAREWELL: 'FAREWELL', SPEAKING: 'SPEAKING', DECIDE: 'DECIDE', RESETTING: 'RESETTING', BLINDS: 'BLINDS'
});

// ---------- คิว 1-3 ----------
export function createTutorial(state, data, rng) {
  const script = data.night0;
  state.queue = script.queues.map((entry, i) => buildScriptedVisitor(entry, i, state, data, rng));
  state.queueIndex = 0;
  state.nightTolerance = script.tolerance;
  state.nightToleranceMax = script.tolerance;
  state.tutorial = { unlocked: [], guideIndex: 0, spotlight: true, mentorVisible: true, twist: null };
}

export const isUnlocked = (state, feature) => !state.tutorial || !feature || state.tutorial.unlocked.includes(feature);

/** ขั้นสอนปัจจุบัน {target, text} หรือ null เมื่อไม่มีอะไรต้องชี้ */
export function currentGuide(state, data) {
  const t = state.tutorial;
  if (!t || !t.spotlight || t.twist || state.phase === PHASE.DECISION_RESOLVE) return null;
  return data.night0.queues[state.queueIndex]?.guide[t.guideIndex] ?? null;
}

export function onTutorialVisitorEnter(state, events, data) {
  const entry = data.night0.queues[state.queueIndex];
  const t = state.tutorial;
  t.guideIndex = 0;
  t.unlocked = [...new Set([...t.unlocked, ...entry.unlock])];
  events.push({ type: EVENT.TUTORIAL_UNLOCK, features: [...entry.unlock] });
  events.push({ type: EVENT.MENTOR_LINE, text: entry.mentorIntro });
  if (entry.confirmChat) {
    const v = state.queue[state.queueIndex];
    pushChat(state, events, { room: v.claimedRoom, from: v.displayName, text: entry.confirmChat, kind: 'SCRIPT' });
  }
}

/** ขยับกรอบชี้เมื่อผู้เล่นทำขั้นใดขั้นหนึ่งสำเร็จ (ข้ามขั้นได้ ไม่บล็อก) */
export function advanceGuide(state, actionType, data) {
  const t = state.tutorial;
  if (!t || t.twist) return;
  const guide = data.night0.queues[state.queueIndex]?.guide ?? [];
  const done = guide.findIndex((g, i) => i >= t.guideIndex && g.doneOn === actionType);
  if (done >= 0) t.guideIndex = done + 1;
}

/** Soft-Fail: คืน true เมื่อกดผิดปุ่มในคิว 1-3 (ไม่มีโทษ ให้ตัดสินใจใหม่) */
export function brakeWrongDecision(state, decision, events, data) {
  const visitor = state.queue[state.queueIndex];
  if (decision === (visitor.isMimic ? DECISION.DENY : DECISION.ADMIT)) return false;
  events.push({ type: EVENT.TUTORIAL_BRAKE, text: data.night0.queues[state.queueIndex].wrongDecisionLine });
  return true;
}

// ---------- คิว 4: Twist A ----------
function mentorMimic(data) {
  const { mentor, twist } = data.night0;
  const zones = Object.fromEntries(INSPECT_ZONES.map((zone) => {
    const z = twist.physicalZones[zone] ?? { state: ZONE_STATE.NORMAL, ruleId: null };
    const svgOverride = data.anomalies.anomalies.find((a) => a.id === z.ruleId)?.svgOverride ?? null;
    return [zone, { ...z, inspected: false, line: twist.mimicInspectLine, svgOverride }];
  }));
  const questions = data.roster.dialogueQuestions[GUEST_TYPE.RESIDENT].slice(0, twist.mimicReplies.length);
  return {
    queueId: 'n0_q4', guestType: GUEST_TYPE.RESIDENT, claimedRoom: null, residentRefId: null, personId: mentor.id,
    displayName: mentor.displayName, svgLayers: deepClone(mentor.svgLayers),
    anomalyOverrides: Object.assign({}, ...Object.values(zones).map((z) => z.svgOverride ?? {})),
    isMimic: true, isMentorMimic: true, isDoubleKnock: false,
    documents: { idCard: null, keycard: null, orderSlip: null },
    dialogueBudget: data.nightConfig.rules.dialogueBudget, dialogueUsed: 0,
    dialogueNodes: questions.map((q, i) => ({ id: q.id, prompt: q.prompt, reply: twist.mimicReplies[i], isAnomalous: true, asked: false })),
    lineContradiction: null, contradictionFired: false, hostNotice: null, physicalZones: zones,
    toleranceCostApplied: 0, hiddenWarnings: 0, annoyed: false, audioCut: true,
    horrorProfile: {
      audioCutoffOnEnter: true, audioCutoffOnInspect: true,
      uncannyDelayMs: data.nightConfig.timing.mimicDelayMs[1], counterReactionChance: 0
    },
    greeting: twist.mimicLine, log: []
  };
}

export function startTwist(state, events, data) {
  const t = state.tutorial;
  state.phase = PHASE.QUEUE_ACTIVE;
  state.queueIndex = 3;
  state.queue = [...state.queue.slice(0, 3), mentorMimic(data)];
  state.activeZone = null;
  state.lineOpen = false;
  state.lastDecision = null;
  state.nightTolerance = data.night0.tolerance;
  state.chat = state.chat.filter((m) => m.kind !== 'TWIST');
  t.spotlight = false;
  t.mentorVisible = true;
  t.unlocked = Object.values(FEATURE);
  t.twist = { stage: TWIST_STAGE.FAREWELL, elapsedMs: 0, visitorPresent: false, delivered: 0, messagesRead: false, doorLockMs: 0, done: {} };
  events.push({ type: EVENT.AUDIO_RESTORE, fadeMs: data.nightConfig.timing.ambientFadeMs });
  events.push({ type: EVENT.MENTOR_LINE, text: data.night0.twist.farewellLine });
}

function deliver(state, events, data) {
  const { twist: script, mentor } = data.night0;
  const tw = state.tutorial.twist;
  pushChat(state, events, { from: mentor.displayName, text: script.messages[tw.delivered], kind: 'TWIST' });
  tw.delivered += 1;
  if (tw.delivered >= script.messages.length) {
    tw.stage = TWIST_STAGE.DECIDE;
    if (state.lineOpen) tw.messagesRead = true;
  }
}

/** เรียกเมื่อเปิดไลน์กลุ่ม: ข้อความที่ส่งมาแล้วถือว่าอ่าน */
export function onTwistLineRead(state, data) {
  const tw = state.tutorial?.twist;
  if (tw && tw.delivered >= data.night0.twist.messages.length) tw.messagesRead = true;
}

export const twistAcceptsInput = (state) => {
  const tw = state.tutorial?.twist;
  return !tw || tw.stage === TWIST_STAGE.SPEAKING || tw.stage === TWIST_STAGE.DECIDE;
};

export function twistDecision(state, decision, events, data) {
  const { twist: script } = data.night0;
  const tw = state.tutorial.twist;
  if (decision === DECISION.DENY) {
    // Case 4
    Object.assign(tw, { stage: TWIST_STAGE.BLINDS, elapsedMs: 0, done: {} });
    state.lineOpen = false;
    events.push({ type: EVENT.BLINDS_DOWN, amount: 0.5 }, { type: EVENT.SFX, name: 'shutter_close' });
    return;
  }
  if (tw.doorLockMs > 0) {
    events.push({ type: EVENT.ACTION_REJECTED, reason: 'DOOR_LOCKED' });
    return;
  }
  if (!tw.messagesRead) {
    // Case 1: ส่งข้อความที่ค้างให้ครบ แล้วบังคับเปิดไลน์
    while (tw.delivered < script.messages.length) deliver(state, events, data);
    tw.doorLockMs = script.doorShakeMs;
    events.push({ type: EVENT.DOOR_LOCKED, shakeMs: script.doorShakeMs }, { type: EVENT.FORCE_OPEN_LINE });
    return;
  }
  // Case 2
  Object.assign(tw, { stage: TWIST_STAGE.RESETTING, elapsedMs: 0 });
  state.lineOpen = false;
  events.push(
    { type: EVENT.SCREEN_BLACK, ms: script.resetBlackMs },
    { type: EVENT.SFX, name: 'door_unlock' }, { type: EVENT.SFX, name: 'footsteps', delayMs: 700 }
  );
}

/**
 * เดินเวลาฉากหักมุมด้วยนาฬิกาที่ส่งเข้ามา (TICK {ms}) เทสต์จึงข้ามเวลาได้
 * @returns {boolean} true เมื่อจบคืน 0 แล้วให้เข้าคืน 1
 */
export function tickTwist(state, ms, events, data) {
  const tw = state.tutorial?.twist;
  if (!tw) return false;
  const script = data.night0.twist;
  tw.elapsedMs += ms;
  tw.doorLockMs = Math.max(0, tw.doorLockMs - ms);
  const once = (key, atMs, fn) => {
    if (tw.done[key] || tw.elapsedMs < atMs) return;
    tw.done[key] = true;
    fn();
  };

  if (tw.stage === TWIST_STAGE.FAREWELL) {
    once('left', script.mentorLeavesAtMs, () => {
      state.tutorial.mentorVisible = false;
      events.push({ type: EVENT.MENTOR_LEFT });
    });
    once('knock', script.knockAtMs, () => {
      tw.stage = TWIST_STAGE.SPEAKING;
      tw.visitorPresent = true;
      const v = state.queue[3];
      events.push(
        { type: EVENT.AUDIO_CUTOFF, rampSec: data.nightConfig.timing.cutoffRampSec, reason: 'TWIST' },
        { type: EVENT.SFX, name: 'knock_glass' },
        { type: EVENT.VISITOR_ENTERED, queueId: v.queueId, guestType: v.guestType, greeting: v.greeting }
      );
    });
  }
  if (tw.stage === TWIST_STAGE.SPEAKING) {
    const firstAt = script.knockAtMs + script.speechMs;
    if (tw.delivered === 0 && tw.elapsedMs >= firstAt) deliver(state, events, data);
    if (tw.delivered === 1 && tw.elapsedMs >= firstAt + script.messageGapMs) deliver(state, events, data);
  } else if (tw.stage === TWIST_STAGE.RESETTING) {
    if (tw.elapsedMs >= script.resetBlackMs) {
      events.push({ type: EVENT.TWIST_RESET });
      startTwist(state, events, data);
    }
  } else if (tw.stage === TWIST_STAGE.BLINDS) {
    once('bang', script.bangAtMs, () => events.push({ type: EVENT.SFX, name: 'glass_bang' }));
    once('black', script.blackAtMs, () => events.push({ type: EVENT.SCREEN_BLACK, ms: script.nightOneAtMs - script.blackAtMs }));
    if (tw.elapsedMs >= script.nightOneAtMs) return true;
  }
  return false;
}
