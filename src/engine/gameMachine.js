import { ACTION, DECISION, ENDING, EVENT, FEATURE, FLOORS, GUEST_TYPE, MODE, PHASE } from '../core/constants.js';
import { bindPrng, normalizeSeed } from '../core/prng.js';
import { activePairs, castRoster, createInitialState, createNightStats, createRunState, deepClone, nextCast, nextPairs } from '../core/state.js';
import {
  breachRoom, compromisedCount, fillText, isCollapsed, makeMessage, personById, pushChat, residentsOf, roomChatFields, roomsWithStatus,
  rotateAway, runMorningTick
} from './dormSim.js';
import { recordEndlessNight, resolveNightConfig } from './endless.js';
import { onDeny, onRegistryView, onVisitorEnter, restoreAudio, rollGaslighting } from './horrorDirector.js';
import { ACTION_FEATURE, askQuestion, canAsk, inspectZone } from './inspector.js';
import { speak } from './lines.js';
import { planRush, runRush } from './monsterRush.js';
import { askRoommate, pairBeat, pairNightChat, roommateOf } from './roommate.js';
import { chosenNote, doubleDenied, guardDouble, nightStory, notePending } from './story.js';
import { generateQueue, unlockedAnomalies } from './queueGen.js';
import {
  advanceGuide, brakeWrongDecision, createTutorial, isUnlocked, onTutorialVisitorEnter, onTwistLineRead, startTwist,
  tickTwist, twistAcceptsInput, twistDecision
} from './tutorial.js';

// ---------- ตัวอ่าน state (ใช้ร่วมกับ UI) ----------
export function currentVisitor(state) {
  if (![PHASE.QUEUE_ACTIVE, PHASE.INSPECT_ZOOM, PHASE.DECISION_RESOLVE].includes(state.phase)) return null;
  const twist = state.tutorial?.twist;
  if (twist && !twist.visitorPresent) return null;
  return state.queue[state.queueIndex] ?? null;
}
export const unreadCount = (state) => state.chat.filter((m) => !m.read).length;
/** ใบเตือนที่ผู้เล่นควรเห็นตอนนี้ (ใบที่เพิ่งได้จากการตรวจจะโผล่หลังตัดสินใจ) */
export const visibleWarnings = (state) => state.ownerWarnings - (currentVisitor(state)?.hiddenWarnings ?? 0);

const toClock = (min) => `${String(Math.floor(min / 60)).padStart(2, '0')}:${String(Math.floor(min % 60)).padStart(2, '0')}`;

export function queueMinute(state, nightConfig) {
  const { shiftStartMin, shiftEndMin } = nightConfig.timing;
  return shiftStartMin + ((shiftEndMin - shiftStartMin) * state.queueIndex) / Math.max(1, state.queue.length);
}

// ---------- ฉากจบ ----------
export function evaluateBadEnd(state, rules) {
  if (state.ownerWarnings >= rules.ownerWarningLimit) return ENDING.FIRED;
  return isCollapsed(state.rooms, rules) ? ENDING.COLLAPSE : null;
}

export function evaluateCampaignEnding(state, rules) {
  if (compromisedCount(state.rooms) > 0) return ENDING.SURVIVED;
  if (state.ownerWarnings <= rules.perfectMaxWarnings) return ENDING.PERFECT;
  if (state.ownerWarnings >= rules.paranoidMinWarnings) return ENDING.PARANOID;
  return ENDING.SURVIVED; // ห้องไม่เสียเลยแต่ใบเตือน = 2: สเปกไม่ได้ระบุ
}

const NOTE_TALK_NIGHT = 13; // คืนที่ลูกหอพูดถึงโน้ตของเรา (choice.options[].night13)

export function createGameMachine(data) {
  const { roster, anomalies, nightConfig } = data;
  const { rules, timing } = nightConfig;
  const { story = null } = data;

  // ข้อมูลที่ engine และ UI ใช้ระหว่างเล่น: ผู้เช่าคนอื่นของแต่ละห้องถูกทำเครื่องหมายว่าย้ายออกแล้ว
  let castKey = null;
  let castData = data;
  function dataFor(state) {
    const pairs = activePairs(state, rules);
    const key = JSON.stringify([state.cast, pairs]);
    if (key !== castKey) {
      castKey = key;
      castData = { ...data, roster: castRoster(roster, state.cast, pairs) };
    }
    return castData;
  }

  /** คนที่ถูกอ้างชื่อ: ตัวลูกบ้าน ลูกค้า หรือเจ้าของห้องที่แขกมาค้าง */
  const claimedName = (visitor) => personById(roster, visitor.residentRefId).displayName;
  const nameIn = (c, room) => c.rng.pick(residentsOf(dataFor(c.s).roster, room)).displayName;

  const setPhase = (c, phase) => {
    c.s.phase = phase;
    c.ev.push({ type: EVENT.PHASE_CHANGED, phase });
  };
  const reject = (reason) => ({ rejected: reason });
  const requestSave = (c) => c.ev.push({ type: EVENT.SAVE_REQUESTED });
  const nightCfg = (s) => resolveNightConfig(Math.max(1, s.night), nightConfig);

  /** ล้างรอบเดิม คงสถิติ โหมดที่ปลดล็อก และบทที่ได้ยินแล้วไว้ */
  function resetRun(c, seed, cast, pairRooms) {
    Object.assign(c.s, createRunState(roster, seed, cast, pairRooms));
    // เรื่องประจำตัวเล่าใหม่ทุกรอบ
    for (const key of Object.keys(c.s.spoken)) if (key.endsWith(':q_story')) delete c.s.spoken[key];
  }

  /** รอบใหม่ = เปลี่ยนยาม ป้าสลับคน */
  function newRun(c, seed, pinned) {
    c.s.rng = normalizeSeed(seed);
    const cast = nextCast(roster, c.rng, pinned);
    const pairRooms = nextPairs(roster, c.rng, rules.pairs?.rooms);
    resetRun(c, c.s.rng, cast, pairRooms);
  }

  /** ข้อความเนื้อเรื่อง: ข้อความแรกมาก่อนเข้ากะ ที่เหลือมากลางกะ */
  function tellStory(c, part) {
    const { s, ev, rng } = c;
    const tale = nightStory(s, story);
    if (!tale) return;
    const say = (fields) => pushChat(s, ev, { kind: 'STORY', read: part === 0 || s.lineOpen, ...fields });
    for (const { from, text } of part === 0 ? tale.messages.slice(0, 1) : tale.messages.slice(1)) say({ from, text });
    if (part === 1) pairBeat(s, ev, dataFor(s), activePairs(s, rules));
    if (part === 1 && s.night === NOTE_TALK_NIGHT) {
      const room = rng.pick(roomsWithStatus(s.rooms, 'SAFE'));
      if (room) say({ room, from: nameIn(c, room), text: chosenNote(s, story).night13 });
    }
  }

  function startTutorial(c) {
    c.s.mode = MODE.TUTORIAL;
    c.s.night = 0;
    createTutorial(c.s, dataFor(c.s), c.rng);
    c.ev.push({ type: EVENT.NIGHT_TITLE, night: 0 });
    requestSave(c);
    enterVisitor(c);
  }

  function startNight(c, night) {
    const { s, ev, rng } = c;
    const cfg = resolveNightConfig(night, nightConfig);
    Object.assign(s, {
      night, clock: '00:55', queue: [], queueIndex: 0, rush: null, nightLog: [], nightStats: createNightStats(), morning: null,
      tutorial: null, activeZone: null, lineOpen: false, lastDecision: null, chat: [], repeatChatSent: false,
      nightTolerance: cfg.tolerance, nightToleranceMax: cfg.tolerance,
      gaslight: { clockFrozen: false, photoShiftFloor: null, registryViews: {} }
    });
    if (!rules.carryUnjustifiedAcrossNights) s.unjustifiedChecks = 0;
    rotateAway(s, cfg, rng);
    const opener = rng.pick(roomsWithStatus(s.rooms, 'SAFE'));
    if (opener) {
      pushChat(s, ev, {
        room: opener, from: nameIn(c, opener), text: speak(s, rng, 'texts:shiftOpen', roster.texts.shiftOpen), read: true
      });
    }
    tellStory(c, 0);
    pairNightChat(s, ev, dataFor(s), rng);
    setPhase(c, PHASE.NIGHT_BRIEFING);
    ev.push({ type: EVENT.NIGHT_TITLE, night });
    requestSave(c);
  }

  function fireContradiction(c, visitor, trigger) {
    const lc = visitor.lineContradiction;
    if (!lc || visitor.contradictionFired || lc.triggerOn !== trigger) return;
    visitor.contradictionFired = true;
    c.ev.push({ type: EVENT.LINE_TYPING, room: visitor.claimedRoom, from: claimedName(visitor), ms: timing.typingMs });
    pushChat(c.s, c.ev, {
      room: visitor.claimedRoom, from: claimedName(visitor),
      text: lc.messageStub, kind: 'CONTRADICTION', style: lc.type
    });
  }

  function ambientChat(c, visitor, cfg) {
    const { s, ev, rng } = c;
    const speakers = roomsWithStatus(s.rooms, 'SAFE', 'BREACHED', 'SILENCED').filter((id) => id !== visitor.claimedRoom);
    const speaker = rng.pick(speakers);
    if (rng.chance(cfg.ambientChatChance) && speaker) {
      const message = roomChatFields(s, speaker, rng, dataFor(s), { allowCompromised: cfg.compromisedChat });
      if (rng.chance(0.5)) ev.push({ type: EVENT.LINE_TYPING, room: speaker, from: message.from, ms: timing.typingMs });
      pushChat(s, ev, message);
    }
    if (!cfg.compromisedChat || s.repeatChatSent || queueMinute(s, nightConfig) < timing.repeatChatMin) return;
    const haunted = rng.pick(speakers.filter((id) => s.rooms[id].chatCompromised));
    if (!haunted) return;
    s.repeatChatSent = true;
    const text = rng.pick(roster.texts.compromisedRepeat);
    const from = nameIn(c, haunted);
    for (let i = 0; i < 2; i += 1) {
      pushChat(s, ev, { room: haunted, from, text, style: 'TOO_POLITE', kind: 'REPEAT' });
    }
  }

  function enterVisitor(c) {
    const { s, ev, rng } = c;
    s.activeZone = null;
    s.lastDecision = null;
    if (!s.tutorial) runRush(s, ev);
    setPhase(c, PHASE.QUEUE_ACTIVE);
    const visitor = s.queue[s.queueIndex];
    const cfg = nightCfg(s);
    if (!s.tutorial) rollGaslighting(s, cfg, ev, rng, nightConfig);
    s.clock = s.gaslight.clockFrozen ? timing.frozenClock : toClock(queueMinute(s, nightConfig));
    ev.push({ type: EVENT.VISITOR_ENTERED, queueId: visitor.queueId, guestType: visitor.guestType, greeting: visitor.greeting });
    onVisitorEnter(visitor, ev, nightConfig);
    if (s.tutorial) onTutorialVisitorEnter(s, ev, data);
    else {
      if (rng.chance(cfg.lightFlickerChance)) ev.push({ type: EVENT.LIGHT_FLICKER });
      if (s.queueIndex === Math.floor(s.queue.length / 2)) tellStory(c, 1);
      ambientChat(c, visitor, cfg);
    }
    if (visitor.hostNotice) {
      pushChat(s, ev, {
        room: visitor.claimedRoom, from: claimedName(visitor),
        text: fillText(speak(s, rng, 'texts:hostNotice', roster.texts.hostNotice), visitor.hostNotice), kind: 'HOST_NOTICE'
      });
    }
    fireContradiction(c, visitor, 'ON_ENTER');
  }

  function resolveDecision(c, decision) {
    const { s, ev, rng } = c;
    const visitor = currentVisitor(s);
    if (decision === DECISION.ADMIT) {
      visitor.admitted = true;
      s.nightStats.admitted += 1;
      if (visitor.isMimic) {
        s.nightStats.mimicsAdmitted += 1;
        if (visitor.isGuardDouble) s.nightStats.replaced = true; // เปิดให้ตัวเอง = มีคนมารับกะแทนเราแล้ว
        else if (visitor.guestType === GUEST_TYPE.RIDER) s.pendingBreaches.push({ room: visitor.claimedRoom });
        else breachRoom(s, visitor.claimedRoom);
      }
      ev.push({ type: EVENT.SFX, name: 'door_unlock' });
    } else {
      s.nightStats.denied += 1;
      ev.push({ type: EVENT.BLINDS_DOWN, amount: 1 }, { type: EVENT.SFX, name: 'shutter_close' });
      if (visitor.isMimic) {
        s.nightStats.mimicsBlocked += 1;
        if (visitor.isGuardDouble) ev.push(doubleDenied(story));
        else onDeny(visitor, ev, rng, data);
      } else {
        s.nightStats.deniedReal += 1;
        s.ownerWarnings += 1;
        s.nightLog.push({ kind: 'DENIED_REAL', queueId: visitor.queueId, room: visitor.claimedRoom, personId: visitor.residentRefId, guestType: visitor.guestType });
        ev.push({ type: EVENT.OWNER_WARNING, reason: 'DENIED_REAL', total: s.ownerWarnings, deferReveal: false });
      }
    }
    if (visitor.hiddenWarnings) {
      visitor.hiddenWarnings = 0;
      ev.push({ type: EVENT.OWNER_WARNING, reason: 'UNJUSTIFIED_CHECK', total: s.ownerWarnings, deferReveal: false });
    }
    s.lastDecision = decision;
    s.lineOpen = false;
    setPhase(c, PHASE.DECISION_RESOLVE);
    ev.push({ type: EVENT.DECISION_RESOLVED, decision, queueId: visitor.queueId });
  }

  function decide(c, decision) {
    const { s, ev } = c;
    if (s.phase !== PHASE.QUEUE_ACTIVE) return reject('WRONG_PHASE');
    if (!currentVisitor(s)) return reject('NO_VISITOR');
    if (s.tutorial?.twist) {
      twistDecision(s, decision, ev, data);
      return null;
    }
    if (s.tutorial) {
      if (!isUnlocked(s, decision === DECISION.ADMIT ? FEATURE.ADMIT : FEATURE.DENY)) return reject('LOCKED_FEATURE');
      if (brakeWrongDecision(s, decision, ev, data)) return null;
      advanceGuide(s, decision, data);
    }
    resolveDecision(c, decision);
    return null;
  }

  function finishNight(c) {
    const { s, ev, rng } = c;
    s.clock = '06:00';
    s.gaslight.clockFrozen = false;
    const { messages, silencedRooms } = runMorningTick(s, rng, dataFor(s));
    let ending = s.nightStats.replaced ? ENDING.FIRED : evaluateBadEnd(s, rules);
    const tale = nightStory(s, story);
    if (tale && !ending) messages.push(makeMessage(s, { read: true, text: tale.morning, kind: 'STORY' }));
    if (!ending && s.mode === MODE.ENDLESS) recordEndlessNight(s);
    if (!ending && s.mode === MODE.CAMPAIGN && s.night >= rules.campaignNights) {
      ending = evaluateCampaignEnding(s, rules);
      s.campaignCleared = true;
    }
    s.morning = {
      night: s.night, messages, silencedRooms, deniedReal: s.nightStats.deniedReal,
      compromised: compromisedCount(s.rooms), ending
    };
    s.queue = [];
    s.queueIndex = 0;
    setPhase(c, PHASE.MORNING_REPORT);
    ev.push({ type: EVENT.MORNING_READY });
    requestSave(c);
  }

  const activeVisitor = (s) => (s.phase === PHASE.QUEUE_ACTIVE || s.phase === PHASE.INSPECT_ZOOM ? currentVisitor(s) : null);

  const handlers = {
    [ACTION.START_NEW_GAME](c, a) {
      newRun(c, a.seed, data.night0.queues.map((q) => q.residentRefId));
      startTutorial(c);
    },
    [ACTION.START_NIGHT_ONE](c, a) {
      if (!c.s.tutorialDone) return reject('TUTORIAL_NOT_DONE');
      newRun(c, a.seed);
      startNight(c, 1);
    },
    [ACTION.START_ENDLESS](c, a) {
      if (!c.s.campaignCleared) return reject('CAMPAIGN_NOT_CLEARED');
      newRun(c, a.seed);
      c.s.mode = MODE.ENDLESS;
      startNight(c, nightConfig.endless.startNight);
    },
    [ACTION.CONTINUE](c) {
      const { s } = c;
      if (s.phase !== PHASE.TITLE || !s.resumePhase) return reject('NOTHING_TO_CONTINUE');
      const phase = s.resumePhase;
      s.resumePhase = null;
      if (s.mode === MODE.TUTORIAL) startTutorial(c);
      else if (phase === PHASE.MORNING_REPORT) setPhase(c, phase);
      else {
        const cfg = nightCfg(s);
        s.nightTolerance = cfg.tolerance;
        s.nightToleranceMax = cfg.tolerance;
        setPhase(c, PHASE.NIGHT_BRIEFING);
        c.ev.push({ type: EVENT.NIGHT_TITLE, night: s.night });
      }
    },
    [ACTION.GO_TITLE](c) {
      if (c.s.phase !== PHASE.ENDING) return reject('WRONG_PHASE');
      resetRun(c, c.s.rng, c.s.cast, c.s.pairRooms);
      setPhase(c, PHASE.TITLE);
      requestSave(c);
    },
    [ACTION.BEGIN_SHIFT](c) {
      const { s } = c;
      if (s.phase !== PHASE.NIGHT_BRIEFING) return reject('WRONG_PHASE');
      if (notePending(s, story)) return reject('NOTE_PENDING');
      s.queue = generateQueue(s, nightCfg(s), dataFor(s), c.rng);
      if (nightStory(s, story)?.finale) s.queue.push(guardDouble(s, data)); // คืนนี้ยกให้คนในป้อม
      else s.rush = planRush(s, rules);
      s.queueIndex = 0;
      enterVisitor(c);
    },
    [ACTION.WRITE_NOTE](c, a) {
      if (c.s.phase !== PHASE.NIGHT_BRIEFING || !notePending(c.s, story)) return reject('WRONG_PHASE');
      if (!story.choice.options.some((o) => o.id === a.id)) return reject('BAD_NOTE');
      c.s.guardNote = a.id;
      requestSave(c);
    },
    [ACTION.OPEN_DOC](c, a) {
      const v = activeVisitor(c.s);
      if (!v?.documents[a.doc]) return reject('NO_DOCUMENT');
      c.ev.push({ type: EVENT.DOC_OPENED, doc: a.doc }, { type: EVENT.SFX, name: 'paper_flip' });
    },
    [ACTION.OPEN_REGISTRY](c, a) {
      const floor = Number(a.floor);
      if (!FLOORS.includes(floor)) return reject('BAD_FLOOR');
      if (!activeVisitor(c.s)) return reject('NO_VISITOR');
      c.ev.push({ type: EVENT.SFX, name: 'paper_flip' });
      if (!c.s.tutorial) onRegistryView(c.s, floor, nightCfg(c.s), c.ev, c.rng, nightConfig);
      else if (!c.s.tutorial.twist && !c.s.tutorial.registryHintShown) {
        const line = data.night0.queues[c.s.queueIndex]?.registryMentorLine;
        if (line) {
          c.s.tutorial.registryHintShown = true;
          c.ev.push({ type: EVENT.MENTOR_LINE, text: line });
        }
      }
    },
    [ACTION.OPEN_BULLETIN](c) {
      c.ev.push({ type: EVENT.SFX, name: 'paper_flip' });
    },
    [ACTION.OPEN_LINE](c) {
      c.s.lineOpen = true;
      for (const m of c.s.chat) m.read = true;
      onTwistLineRead(c.s, data);
    },
    [ACTION.CLOSE_LINE](c) {
      c.s.lineOpen = false;
    },
    [ACTION.ASK](c, a) {
      const v = activeVisitor(c.s);
      if (!v) return reject('NO_VISITOR');
      const problem = canAsk(v, a.questionId);
      if (problem) return reject(problem);
      askQuestion(c.s, v, a.questionId, c.ev, data);
      if (v.dialogueUsed === 1) fireContradiction(c, v, 'ON_DIALOGUE_1');
    },
    [ACTION.ASK_ROOMMATE](c) {
      const v = activeVisitor(c.s);
      if (!v) return reject('NO_VISITOR');
      const now = dataFor(c.s);
      const mate = roommateOf(c.s, v, now.roster);
      if (!mate) return reject('NO_ROOMMATE');
      if (v.roommateAsked) return reject('ALREADY_ASKED');
      askRoommate(c.s, v, mate, now, c.rng, c.ev);
    },
    [ACTION.OPEN_INSPECT](c) {
      if (c.s.phase !== PHASE.QUEUE_ACTIVE || !currentVisitor(c.s)) return reject('NO_VISITOR');
      c.s.activeZone = null;
      setPhase(c, PHASE.INSPECT_ZOOM);
    },
    [ACTION.INSPECT_ZONE](c, a) {
      const v = activeVisitor(c.s);
      if (!v) return reject('NO_VISITOR');
      if (!inspectZone(c.s, v, a.zone, c.ev, c.rng, data)) return reject('BAD_ZONE');
      c.s.activeZone = a.zone;
      if (c.s.phase !== PHASE.INSPECT_ZOOM) setPhase(c, PHASE.INSPECT_ZOOM);
    },
    [ACTION.CLOSE_INSPECT](c) {
      if (c.s.phase !== PHASE.INSPECT_ZOOM) return reject('WRONG_PHASE');
      c.s.activeZone = null;
      setPhase(c, PHASE.QUEUE_ACTIVE);
    },
    [ACTION.ADMIT]: (c) => decide(c, DECISION.ADMIT),
    [ACTION.DENY]: (c) => decide(c, DECISION.DENY),
    [ACTION.NEXT_VISITOR](c) {
      const { s, ev } = c;
      if (s.phase !== PHASE.DECISION_RESOLVE) return reject('WRONG_PHASE');
      restoreAudio(s.queue[s.queueIndex], ev, nightConfig);
      s.queueIndex += 1;
      if (s.queueIndex < s.queue.length) enterVisitor(c);
      else if (s.tutorial) startTwist(s, ev, data);
      else finishNight(c);
    },
    [ACTION.NEXT_NIGHT](c) {
      const { s } = c;
      if (s.phase !== PHASE.MORNING_REPORT) return reject('WRONG_PHASE');
      const ending = s.morning?.ending;
      if (!ending) {
        startNight(c, s.night + 1);
        return null;
      }
      s.ending = ending;
      if (!s.endingsSeen.includes(ending)) s.endingsSeen.push(ending);
      setPhase(c, PHASE.ENDING);
      c.ev.push({ type: EVENT.GAME_ENDED, ending });
      requestSave(c);
      return null;
    },
    [ACTION.TICK](c, a) {
      const { s } = c;
      if (!s.tutorial?.twist || !(a.ms > 0)) return reject('NO_TIMELINE');
      if (tickTwist(s, a.ms, c.ev, data)) {
        const seed = s.rng;
        s.tutorialDone = true;
        resetRun(c, seed, c.s.cast, c.s.pairRooms); // คนที่เพิ่งเจอในคืน 0 ยังอยู่ต่อ
        c.ev.push({ type: EVENT.AUDIO_RESTORE, fadeMs: timing.ambientFadeMs });
        startNight(c, 1);
      }
    },
    [ACTION.SET_MUTED](c, a) {
      c.s.muted = a.muted === true;
    }
  };

  /** Reducer: ไม่แก้ state เดิม คืน state ใหม่กับรายการอีเวนต์ให้ UI/เสียง */
  function reduce(state, action) {
    const denied = (reason) => ({ state, events: [{ type: EVENT.ACTION_REJECTED, action: action?.type, reason }] });
    const handler = Object.hasOwn(handlers, action?.type ?? '') ? handlers[action.type] : null;
    if (!handler) return denied('UNKNOWN_ACTION');
    const feature = ACTION_FEATURE[action.type];
    if (feature && !isUnlocked(state, feature)) return denied('LOCKED_FEATURE');
    if (feature && !twistAcceptsInput(state)) return denied('BUSY');
    if ([ACTION.ADMIT, ACTION.DENY].includes(action.type) && !twistAcceptsInput(state)) return denied('BUSY');

    const s = deepClone(state);
    const c = { s, ev: [], rng: bindPrng(s) };
    const result = handler(c, action);
    if (result?.rejected) return denied(result.rejected);
    if (feature) advanceGuide(s, action.type, data);
    return { state: s, events: c.ev };
  }

  return {
    data,
    reduce,
    dataFor,
    initialState: (seed = 1) => createInitialState(roster, seed),
    nightConfigFor: (night) => resolveNightConfig(night, nightConfig),
    anomaliesFor: (night) => unlockedAnomalies(night, anomalies)
  };
}
