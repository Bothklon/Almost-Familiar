import { createPrng } from '../core/prng.js';
import { TAPE2_ACTION, TAPE2_ENTITY, PENALTY_TIER, evaluateDecision } from './ruleEngine.js';
import {
  GHOST_PHASE,
  GHOST_SPOT,
  planTape2Ghost,
  createGhostEncounter,
  advanceGhostPhase,
  tickGhostPanic,
  startGhostHold,
  tickGhostHold,
  releaseGhostHold,
  resolveGhostAction
} from './ghostDirector.js';
import {
  TAPE2_MAX_SHIFTS,
  getTape2ShiftConfig,
  createTape2State,
  sanitizeTape2State,
  saveTape2State,
  loadTape2State
} from './state.js';
import { buildTape2CastPool, pickShiftCustomers } from './castPool.js';
import { getPosGlitchFlash, formatStoreClock, recordTape2DeathMemory } from './horrorTricks.js';
import { isTape2TutorialSoftFail, getTutorialCopy } from './tutorial.js';

export const TAPE2_ENDING = Object.freeze({
  PERFECT_SHIFT: 'PERFECT_SHIFT',
  PARANOID_CLERK: 'PARANOID_CLERK',
  FIRED_COMPLAINTS: 'FIRED_COMPLAINTS',
  ETERNAL_SHIFT: 'ETERNAL_SHIFT'
});

const SHIFT_RULES_POOL = Object.freeze([
  {
    id: 'late_microwave',
    minShift: 2,
    title: 'หลังตี 3 ห้ามเวฟของ (กด ไม่เวฟ)',
    priority: 25,
    condition: { timeSlotGte: 3, requestedAction: 'MICROWAVE' },
    requiredAction: TAPE2_ACTION.SKIP_MICROWAVE,
    realCustomerComplains: false,
    conflictsWith: []
  },
  {
    id: 'no_barcode_zero',
    minShift: 2,
    title: 'ของไม่มีบาร์โค้ด กด คีย์ 0 บาท',
    priority: 30,
    condition: { itemTags: ['no_barcode_pack'] },
    requiredAction: TAPE2_ACTION.ZERO_CHECKOUT,
    realCustomerComplains: false,
    conflictsWith: []
  },
  {
    id: 'yellow_raincoat_no_gaze',
    minShift: 3,
    title: 'ชุดกันฝนเหลือง ห้ามสบตา (กด ไม่สบตา)',
    priority: 35,
    condition: { customerTags: ['yellow_raincoat'] },
    requiredAction: TAPE2_ACTION.AVOID_GAZE,
    realCustomerComplains: false,
    conflictsWith: []
  },
  {
    id: 'wet_bill_refuse',
    minShift: 3,
    title: 'ยื่นแบงก์เปียก กด ปฏิเสธ / ปิดช่องคิดเงิน',
    priority: 40,
    condition: { itemTags: ['wet_bill'] },
    requiredAction: TAPE2_ACTION.REFUSE,
    realCustomerComplains: false,
    conflictsWith: []
  },
  {
    id: 'ask_name_refuse',
    minShift: 4,
    title: 'ใครถามชื่อ/อยู่คนเดียวไหม กด ปฏิเสธทันที',
    priority: 45,
    condition: { requestedAction: 'ASK_PERSONAL' },
    requiredAction: TAPE2_ACTION.REFUSE,
    realCustomerComplains: false,
    conflictsWith: []
  }
]);

const GHOST_SPOT_BY_ID = Object.freeze({
  freezer_voice: GHOST_SPOT.FRIDGE,
  no_chime: GHOST_SPOT.COUNTER,
  wet_bill: GHOST_SPOT.COUNTER,
  prev_shift: GHOST_SPOT.WINDOW
});

function unlockedGhostIdsForShift(shift) {
  if (shift <= 1) return ['freezer_voice'];
  if (shift === 2) return ['freezer_voice', 'no_chime'];
  if (shift <= 4) return ['freezer_voice', 'no_chime', 'wet_bill'];
  return ['freezer_voice', 'no_chime', 'wet_bill', 'prev_shift'];
}

function activeRulesForShift(shift) {
  return SHIFT_RULES_POOL.filter((r) => shift >= r.minShift);
}

function getCharDialogue(dialogueData, charId) {
  const chars = dialogueData?.characters || {};
  return chars[charId] || chars.cameoFallback || {
    displayName: 'ลูกค้ากะดึก',
    realGreetings: ['คิดเงินให้หน่อยครับ รีบกลับหอ'],
    fakeGreetings: ['สวัสดีครับพนักงาน กรุณาบริการตามระเบียบด้วยนะครับ'],
    qa: {
      q_heat: { real: ['ไม่ต้องเวฟครับ'], fake: ['อุ่นให้ด้วยนะครับ'] },
      q_bag: { real: ['ไม่เอาถุงครับ'], fake: ['รับถุงครับ'] },
      q_pay: { real: ['สแกนจ่ายครับ'], fake: ['จ่ายเงินสดครับ'] }
    },
    reactions: {
      checkoutOk: 'ขอบใจครับ',
      ruleFollowedRealComplaint: 'กฎเยอะจัง แต่โอเคครับ',
      ruleFollowedOk: 'เข้าใจครับ',
      refusedReal: 'อ้าว ไม่ขายเฉย!',
      refusedFake: '...ไว้เจอกันคืนหน้านะครับ'
    }
  };
}

/**
 * สร้างตัวควบคุมเกมเทป #02 ครบ 7 คืน (ใช้งานได้ทั้งใน Browser UI และ Node test)
 */
export function createTape2Runner({ dialogueData, tape1Roster = null, storage = null, seed = Date.now() } = {}) {
  const castPool = buildTape2CastPool(tape1Roster);
  let state = (storage && loadTape2State(storage)) || createTape2State(seed);
  state = sanitizeTape2State(state);

  const usedRealGreetings = new Map();
  let currentShiftData = null;
  let queue = [];
  let ghostPlan = null;
  let ghostTriggeredThisShift = false;
  let activeGhost = null;
  let shiftComplaints = 0;
  let shiftBreaches = 0;
  let phase = 'BRIEFING'; // BRIEFING | QUEUE | GHOST | SHIFT_CLEAR | ENDING
  let lastFeedback = null;
  let survivedGhostRecently = false;

  function persist() {
    if (storage) saveTape2State(state, storage);
  }

  function pickNonRepeatingGreeting(charId, list, rng) {
    if (!Array.isArray(list) || list.length === 0) return 'คิดเงินหน่อยครับ';
    const used = usedRealGreetings.get(charId) || new Set();
    const fresh = list.filter((_, idx) => !used.has(idx));
    const pool = fresh.length > 0 ? fresh : list;
    const chosen = rng.pick(pool);
    const chosenIdx = list.indexOf(chosen);
    if (chosenIdx >= 0) {
      used.add(chosenIdx);
      usedRealGreetings.set(charId, used);
    }
    return chosen;
  }

  function buildQueueForShift(shift) {
    const cfg = getTape2ShiftConfig(shift);
    const rules = activeRulesForShift(shift);
    const rng = createPrng(`t2q:${shift}:${state.rng}`);
    const customers = pickShiftCustomers(castPool, cfg.queues, `${shift}:${state.rng}`, { cameoRatio: 0.35 });

    // คืน 3 บังคับให้ปราง (ชุดกันฝนเหลือง) แวะมาอย่างน้อย 1 คิวเพื่อลองกฎชุดเหลือง
    if (shift === 3 && !customers.some((c) => c.id === 't2_prang')) {
      const prang = castPool.find((c) => c.id === 't2_prang');
      if (prang && customers.length > 1) customers[1] = prang;
    }

    return customers.map((ch, idx) => {
      const clock = formatStoreClock(shift, idx, cfg.queues, { glitchBackwards: shift >= 4 && idx === cfg.queues - 2 });
      const timeSlot = Number(clock.display.split(':')[0]) || 1;
      const isFake = idx > 0 && rng.chance(shift <= 2 ? 0.32 : 0.44);
      const entityType = isFake ? TAPE2_ENTITY.FAKE : TAPE2_ENTITY.REAL;
      const dlg = getCharDialogue(dialogueData, ch.id);

      let itemId = rng.pick(ch.defaultItems || ['cold_drink', 'rice_box']);
      let requestedAction = null;
      const itemTags = [];
      const customerTags = Array.isArray(ch.tags) ? [...ch.tags] : [];

      // สุ่มเงื่อนไขเข้ากฎประจำคืนแบบยุติธรรม (ทั้งคนจริงและตัวปลอม)
      if (shift >= 2 && timeSlot >= 3 && itemId === 'rice_box' && rng.chance(isFake ? 0.8 : 0.5)) {
        requestedAction = 'MICROWAVE';
      } else if (shift >= 2 && idx === Math.min(2, cfg.queues - 1) && rng.chance(0.65)) {
        itemId = 'no_barcode_pack';
      } else if (shift >= 3 && isFake && rng.chance(0.28)) {
        itemId = 'wet_bill';
      } else if (shift >= 4 && isFake && rng.chance(0.45)) {
        requestedAction = 'ASK_PERSONAL';
      }

      itemTags.push(itemId);

      // เลือกบททักทาย
      let greeting;
      if (entityType === TAPE2_ENTITY.FAKE) {
        if (survivedGhostRecently && Array.isArray(dialogueData?.horrorTricks?.fourthWallAfterGhost) && rng.chance(0.55)) {
          greeting = rng.pick(dialogueData.horrorTricks.fourthWallAfterGhost);
        } else if (requestedAction === 'ASK_PERSONAL') {
          greeting = rng.pick(dlg.fakeGreetings.filter((t) => /ชื่อ|คนเดียว/.test(t))) || rng.pick(dlg.fakeGreetings);
        } else if (requestedAction === 'MICROWAVE') {
          greeting = rng.pick(dlg.fakeGreetings.filter((t) => /อุ่น|เวฟ/.test(t))) || rng.pick(dlg.fakeGreetings);
        } else {
          greeting = rng.pick(dlg.fakeGreetings);
        }
      } else {
        greeting = pickNonRepeatingGreeting(ch.id, dlg.realGreetings, rng);
        if (requestedAction === 'MICROWAVE' && !/เวฟ|อุ่น/.test(greeting)) {
          greeting = `${greeting} (ช่วยเวฟให้หน่อยนะ)`;
        }
      }

      // ข้อความ POS ตามสินค้า
      const priceMap = {
        rice_box: '45.00',
        cold_drink: '20.00',
        ice_cup: '12.00',
        no_barcode_pack: 'ERR: NO CODE',
        wet_bill: 'WET NOTE !!'
      };

      const posGlitch = getPosGlitchFlash(shift, `${idx}:${state.rng}`);

      return {
        queueIndex: idx,
        character: ch,
        entityType,
        timeSlot,
        clockDisplay: clock.display,
        clockStuck: clock.stuck,
        clockGlitched: clock.glitched,
        itemId,
        itemTags,
        customerTags,
        requestedAction,
        noDoorChime: false,
        greeting,
        scanned: false,
        posPrice: priceMap[itemId] || '25.00',
        posStatus: itemId === 'no_barcode_pack'
          ? 'ไม่มีบาร์โค้ด!'
          : (itemId === 'wet_bill' ? 'ธนบัตรเปียกผิดปกติ!' : (requestedAction === 'MICROWAVE' ? 'ขออุ่นไมโครเวฟ' : 'พร้อมคิดเงิน')),
        posGlitch,
        askedQuestions: new Set(),
        dialogue: dlg,
        rules
      };
    });
  }

  function startShift(shiftNum = state.shift) {
    state.shift = Math.max(1, Math.min(TAPE2_MAX_SHIFTS, Math.trunc(Number(shiftNum) || 1)));
    state.queueIndex = 0;
    state.ended = null;
    shiftComplaints = 0;
    shiftBreaches = 0;
    ghostTriggeredThisShift = false;
    activeGhost = null;
    lastFeedback = null;
    survivedGhostRecently = false;

    const shiftsArr = Array.isArray(dialogueData?.shifts) ? dialogueData.shifts : [];
    currentShiftData = shiftsArr.find((s) => s.shift === state.shift) || shiftsArr[0] || {
      shift: state.shift,
      title: `คืนที่ ${state.shift}`,
      postItReal: ['ปฏิบัติตามกฎร้านอย่างเคร่งครัด'],
      postItFakeRed: [],
      lineChat: []
    };

    const rules = activeRulesForShift(state.shift);
    state.activeRuleIds = rules.map((r) => r.id);
    queue = buildQueueForShift(state.shift);
    ghostPlan = planTape2Ghost(state, {
      ghostIds: unlockedGhostIdsForShift(state.shift),
      fromShift: 1,
      firstByShift: 1,
      queueLength: queue.length
    });
    phase = 'BRIEFING';
    persist();
    return getSnapshot();
  }

  function beginQueue() {
    phase = 'QUEUE';
    return getSnapshot();
  }

  function currentCustomer() {
    return queue[state.queueIndex] || null;
  }

  function scanTrayItem() {
    const cust = currentCustomer();
    if (phase !== 'QUEUE' || !cust) return null;
    cust.scanned = true;
    return {
      scanned: true,
      itemId: cust.itemId,
      posPrice: cust.posPrice,
      posStatus: cust.posStatus,
      posGlitch: cust.posGlitch
    };
  }

  function askCustomerQuestion(qKey) {
    const cust = currentCustomer();
    if (phase !== 'QUEUE' || !cust) return null;
    const qaNode = cust.dialogue?.qa?.[qKey];
    if (!qaNode) return null;
    cust.askedQuestions.add(qKey);
    const list = cust.entityType === TAPE2_ENTITY.FAKE ? qaNode.fake : qaNode.real;
    const rng = createPrng(`t2qa:${state.shift}:${cust.queueIndex}:${qKey}:${state.rng}`);
    const reply = Array.isArray(list) && list.length > 0 ? rng.pick(list) : '...';
    return { qKey, reply };
  }

  function triggerGhostNow() {
    if (!ghostPlan || ghostTriggeredThisShift) return null;
    ghostTriggeredThisShift = true;
    const ghostId = ghostPlan.ghostId;
    const gData = dialogueData?.ghosts?.[ghostId] || {};
    const rng = createPrng(`t2gw:${state.shift}:${ghostId}:${state.rng}`);
    const whisper = Array.isArray(gData.confrontWhispers) && gData.confrontWhispers.length > 0
      ? rng.pick(gData.confrontWhispers)
      : 'อย่าหันมา...';

    const extraTutorialMs = (!state.tutorialDone && state.shift === 1) ? 2500 : 0;
    activeGhost = createGhostEncounter({
      id: ghostId,
      name: gData.name || ghostId,
      spot: GHOST_SPOT_BY_ID[ghostId] || GHOST_SPOT.COUNTER,
      jumpFirst: ghostPlan.jumpFirst,
      reactionWindowMs: ghostPlan.reactionWindowMs + extraTutorialMs,
      protocolAction: gData.counterAction || TAPE2_ACTION.HIDE_COUNTER,
      confrontText: whisper,
      resolveText: gData.survivedLine || 'เสียงติ๊งหน่องดังขึ้น... มันหายไปแล้ว',
      breachText: gData.breachLine || 'ไฟในร้านดับสนิท...'
    });
    if (!state.ghostsMet.includes(ghostId)) {
      state.ghostsMet.push(ghostId);
    }
    phase = 'GHOST';
    persist();
    return activeGhost;
  }

  function maybeTriggerPlannedGhost() {
    if (phase === 'QUEUE' && ghostPlan && !ghostTriggeredThisShift && state.queueIndex === ghostPlan.queueIndex) {
      return triggerGhostNow();
    }
    return null;
  }

  function triggerEnding(endingId) {
    state.ended = endingId;
    if (!state.endingsUnlocked.includes(endingId)) {
      state.endingsUnlocked.push(endingId);
    }
    if (endingId === TAPE2_ENDING.PERFECT_SHIFT || endingId === TAPE2_ENDING.PARANOID_CLERK) {
      state.completedRuns += 1;
    }
    phase = 'ENDING';
    persist();
    return {
      endingId,
      endingData: dialogueData?.endings?.[endingId] || { title: endingId, subtitle: '', body: '' }
    };
  }

  function advanceQueueOrFinishShift() {
    state.queueIndex += 1;
    if (state.queueIndex >= queue.length) {
      if (state.shift === 1 && !state.tutorialDone) {
        state.tutorialDone = true;
      }
      // รางวัลคนเล่นละเอียด: จบคืน 0 พลาด ลดคอมเพลนสะสม 1 แต้ม
      if (shiftComplaints === 0 && shiftBreaches === 0 && state.complaints > 0) {
        state.complaints = Math.max(0, state.complaints - 1);
      }
      if (state.shift >= TAPE2_MAX_SHIFTS) {
        const endId = state.complaints >= 3 ? TAPE2_ENDING.PARANOID_CLERK : TAPE2_ENDING.PERFECT_SHIFT;
        triggerEnding(endId);
        return getSnapshot();
      }
      phase = 'SHIFT_CLEAR';
      persist();
      return getSnapshot();
    }

    phase = 'QUEUE';
    maybeTriggerPlannedGhost();
    persist();
    return getSnapshot();
  }

  function submitCustomerAction(action) {
    const cust = currentCustomer();
    if (phase !== 'QUEUE' || !cust) return null;

    const result = evaluateDecision(
      {
        entityType: cust.entityType,
        timeSlot: cust.timeSlot,
        itemTags: cust.itemTags,
        customerTags: cust.customerTags,
        requestedAction: cust.requestedAction,
        noDoorChime: cust.noDoorChime
      },
      cust.rules,
      action
    );

    if (isTape2TutorialSoftFail({ state, phase }) && !result.ok) {
      const hint = getTutorialCopy(dialogueData).softFailHint;
      lastFeedback = {
        ...result,
        softFail: true,
        reactionText: hint,
        customerName: cust.character.displayName
      };
      return { result, softFail: true, feedback: lastFeedback, snapshot: getSnapshot() };
    }

    const reactions = cust.dialogue?.reactions || {};
    let reactionText = reactions.checkoutOk || 'ขอบใจครับ';

    if (result.penaltyTier === PENALTY_TIER.SOFT_COMPLAINT) {
      state.complaints += 1;
      shiftComplaints += 1;
      reactionText = result.ok
        ? (reactions.ruleFollowedRealComplaint || 'กฎเยอะจัง แต่โอเค')
        : (reactions.refusedReal || 'อ้าว ไม่ขายเฉย!');
    } else if (result.penaltyTier === PENALTY_TIER.HARD_BREACH) {
      state.breaches += 1;
      shiftBreaches += 1;
      reactionText = reactions.refusedFake || '...ขอบคุณที่ช่วยแหกกฎนะครับ';
    } else if (result.priorityLayer === 'DAILY_RULE') {
      reactionText = cust.entityType === TAPE2_ENTITY.FAKE
        ? (reactions.refusedFake || '...น่าเสียดายนะครับ')
        : (reactions.ruleFollowedOk || 'โอเค ตามกฎเลย');
    }

    lastFeedback = {
      ...result,
      reactionText,
      customerName: cust.character.displayName
    };

    if (state.complaints >= state.maxComplaints) {
      triggerEnding(TAPE2_ENDING.FIRED_COMPLAINTS);
      return { result, feedback: lastFeedback, snapshot: getSnapshot() };
    }
    if (state.breaches >= state.maxBreaches) {
      recordTape2DeathMemory(state, { ghostId: 'fake_breach', wrongAction: action, shift: state.shift });
      triggerEnding(TAPE2_ENDING.ETERNAL_SHIFT);
      return { result, feedback: lastFeedback, snapshot: getSnapshot() };
    }

    advanceQueueOrFinishShift();
    return { result, feedback: lastFeedback, snapshot: getSnapshot() };
  }

  function advanceGhost() {
    if (phase !== 'GHOST' || !activeGhost) return null;
    return advanceGhostPhase(activeGhost);
  }

  function tickGhost(deltaMs) {
    if (phase !== 'GHOST' || !activeGhost) return null;
    if (activeGhost.holdActive) {
      const h = tickGhostHold(activeGhost, deltaMs);
      if (h?.completed) {
        survivedGhostRecently = true;
        lastFeedback = { ok: true, reactionText: h.text, customerName: activeGhost.name };
        activeGhost = null;
        phase = 'QUEUE';
        persist();
      }
      return h;
    }
    const t = tickGhostPanic(activeGhost, deltaMs);
    if (t?.expired) {
      recordTape2DeathMemory(state, { ghostId: activeGhost.id, wrongAction: null, shift: state.shift });
      triggerEnding(TAPE2_ENDING.ETERNAL_SHIFT);
    }
    return t;
  }

  function handleGhostAction(action, options = {}) {
    if (phase !== 'GHOST' || !activeGhost) return null;
    if (options.isHoldStart && activeGhost.requiresHold && action === activeGhost.protocolAction) {
      return startGhostHold(activeGhost, action, options);
    }
    const res = resolveGhostAction(activeGhost, action, options);
    if (!res || res.ignored) return res;

    if (res.survived && res.phase === GHOST_PHASE.RESOLVED) {
      survivedGhostRecently = true;
      lastFeedback = { ok: true, reactionText: res.text, customerName: activeGhost.name };
      activeGhost = null;
      phase = 'QUEUE';
      persist();
    } else if (!res.survived) {
      recordTape2DeathMemory(state, { ghostId: activeGhost.id, wrongAction: action, shift: state.shift });
      triggerEnding(TAPE2_ENDING.ETERNAL_SHIFT);
    }
    return res;
  }

  function handleGhostReleaseHold() {
    if (phase !== 'GHOST' || !activeGhost) return null;
    const res = releaseGhostHold(activeGhost);
    if (res && !res.survived) {
      recordTape2DeathMemory(state, { ghostId: activeGhost.id, wrongAction: 'EARLY_RELEASE', shift: state.shift });
      triggerEnding(TAPE2_ENDING.ETERNAL_SHIFT);
    }
    return res;
  }

  function nextShift() {
    return startShift(state.shift + 1);
  }

  function retryCurrentShift() {
    state.breaches = Math.max(0, state.breaches - 1);
    state.complaints = Math.min(state.complaints, state.maxComplaints - 1);
    return startShift(state.shift);
  }

  function skipTutorial() {
    state.tutorialDone = true;
    persist();
    return getSnapshot();
  }

  function resetNewRun(newSeed = Date.now(), { replayTutorial = false } = {}) {
    const prevDeath = state.lastDeath;
    const prevEndings = [...state.endingsUnlocked];
    const prevRuns = state.completedRuns;
    const prevTutorialDone = state.tutorialDone;
    state = createTape2State(newSeed);
    state.lastDeath = prevDeath;
    state.endingsUnlocked = prevEndings;
    state.completedRuns = prevRuns;
    state.tutorialDone = replayTutorial ? false : prevTutorialDone;
    usedRealGreetings.clear();
    return startShift(1);
  }

  function getSnapshot() {
    return {
      phase,
      state: { ...state },
      shiftData: currentShiftData,
      activeRules: activeRulesForShift(state.shift),
      customer: currentCustomer(),
      queueLength: queue.length,
      ghost: activeGhost,
      lastFeedback,
      endingData: state.ended ? (dialogueData?.endings?.[state.ended] || null) : null
    };
  }

  startShift(state.shift);

  return {
    getSnapshot,
    beginQueue,
    scanTrayItem,
    askCustomerQuestion,
    submitCustomerAction,
    advanceGhost,
    tickGhost,
    handleGhostAction,
    handleGhostReleaseHold,
    skipTutorial,
    nextShift,
    retryCurrentShift,
    resetNewRun
  };
}
