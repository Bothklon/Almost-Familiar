import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

import {
  TAPE2_ENTITY,
  TAPE2_ACTION,
  PENALTY_TIER,
  validateRuleSet,
  selectDailyRules,
  evaluateDecision
} from '../src/tape2/ruleEngine.js';

import {
  getTape2TutorialStep,
  isTape2TutorialSoftFail
} from '../src/tape2/tutorial.js';

import {
  GHOST_PHASE,
  GHOST_SPOT,
  planTape2Ghost,
  createGhostEncounter,
  advanceGhostPhase,
  tickGhostPanic,
  triggerMidActionAmbush,
  startGhostHold,
  tickGhostHold,
  releaseGhostHold,
  askGhostQuestion,
  resolveGhostAction
} from '../src/tape2/ghostDirector.js';

import {
  TAPE2_STORAGE_KEY,
  TAPE2_MAX_SHIFTS,
  TAPE2_SHIFT_TABLE,
  getTape2ShiftConfig,
  createTape2State,
  sanitizeTape2State,
  saveTape2State,
  loadTape2State
} from '../src/tape2/state.js';

import {
  computeVisibleLayers,
  buildLayeredBillboardStack,
  createStaticLayerCache,
  createStageDirtyTracker
} from '../src/tape2/stageRenderer.js';

import {
  getPosGlitchFlash,
  formatStoreClock,
  getCctvRealTimeOverlay,
  recordTape2DeathMemory,
  getFourthWallDeathTaunt,
  triggerTape2Haptic,
  createTape2WalkController
} from '../src/tape2/horrorTricks.js';

import {
  TAPE2_NATIVE_CAST,
  buildTape2CastPool,
  pickShiftCustomers
} from '../src/tape2/castPool.js';

import { createTape2Runner, TAPE2_ENDING } from '../src/tape2/shiftRunner.js';

const SAMPLE_RULES = [
  {
    id: 'no_chime_avoid_gaze',
    title: 'ไม่มีเสียงติ๊งหน่อง ให้คิดเงินแต่ห้ามสบตา',
    priority: 10,
    condition: { noDoorChime: true },
    requiredAction: TAPE2_ACTION.AVOID_GAZE,
    realCustomerComplains: true,
    conflictsWith: ['no_chime_refuse']
  },
  {
    id: 'no_chime_refuse',
    title: 'ไม่มีเสียงติ๊งหน่อง ให้ปฏิเสธการขาย',
    priority: 10,
    condition: { noDoorChime: true },
    requiredAction: TAPE2_ACTION.REFUSE,
    conflictsWith: ['no_chime_avoid_gaze']
  },
  {
    id: 'late_ice_refuse',
    title: 'หลังตี 3 ห้ามขายน้ำแข็ง',
    priority: 20,
    condition: { timeSlotGte: 3, itemTags: ['ice'] },
    requiredAction: TAPE2_ACTION.REFUSE,
    realCustomerComplains: true,
    conflictsWith: []
  }
];

test('validateRuleSet flags conflicting daily rules and selectDailyRules avoids conflicts', () => {
  const bad = validateRuleSet([SAMPLE_RULES[0], SAMPLE_RULES[1]]);
  assert.equal(bad.valid, false);
  assert.equal(bad.conflicts.length, 1);

  const picked = selectDailyRules(SAMPLE_RULES, 3, 'shift-2-seed');
  const check = validateRuleSet(picked);
  assert.equal(check.valid, true);
  assert.equal(picked.length, 2);
});

test('evaluateDecision enforces strict priority: GHOST_PROTOCOL > DAILY_RULE > NORMAL_SERVICE', () => {
  const activeRules = [SAMPLE_RULES[0], SAMPLE_RULES[2]];

  // Ghost overrides daily rule even if noDoorChime & ice match
  const ghostCtx = {
    entityType: TAPE2_ENTITY.GHOST,
    noDoorChime: true,
    timeSlot: 4,
    itemTags: ['ice'],
    ghostProtocolAction: TAPE2_ACTION.HIDE_COUNTER
  };
  const ghostOk = evaluateDecision(ghostCtx, activeRules, TAPE2_ACTION.HIDE_COUNTER);
  assert.equal(ghostOk.ok, true);
  assert.equal(ghostOk.priorityLayer, 'GHOST_PROTOCOL');
  assert.equal(ghostOk.penaltyTier, PENALTY_TIER.NONE);

  const ghostFail = evaluateDecision(ghostCtx, activeRules, TAPE2_ACTION.REFUSE);
  assert.equal(ghostFail.ok, false);
  assert.equal(ghostFail.penaltyTier, PENALTY_TIER.GHOST_LETHAL);

  // Fake violating daily rule -> HARD_BREACH
  const fakeCtx = {
    entityType: TAPE2_ENTITY.FAKE,
    timeSlot: 3,
    itemTags: ['ice']
  };
  const fakeFail = evaluateDecision(fakeCtx, activeRules, TAPE2_ACTION.CHECKOUT);
  assert.equal(fakeFail.ok, false);
  assert.equal(fakeFail.penaltyTier, PENALTY_TIER.HARD_BREACH);

  // Real matching daily rule and player follows rule -> ok=true, soft complaint
  const realRuleCtx = {
    entityType: TAPE2_ENTITY.REAL,
    timeSlot: 3,
    itemTags: ['ice']
  };
  const realFollowed = evaluateDecision(realRuleCtx, activeRules, TAPE2_ACTION.REFUSE);
  assert.equal(realFollowed.ok, true);
  assert.equal(realFollowed.penaltyTier, PENALTY_TIER.SOFT_COMPLAINT);

  // Normal real customer -> CHECKOUT
  const normalCtx = { entityType: TAPE2_ENTITY.REAL, timeSlot: 1, itemTags: ['snack'] };
  const normalOk = evaluateDecision(normalCtx, activeRules, TAPE2_ACTION.CHECKOUT);
  assert.equal(normalOk.ok, true);
  assert.equal(normalOk.priorityLayer, 'NORMAL_SERVICE');
  assert.equal(normalOk.penaltyTier, PENALTY_TIER.NONE);
});

test('ghostDirector defaults to jump-first SHOCK_AMBUSH -> CONFRONT with input guard and panic timeout', () => {
  const ambush = createGhostEncounter({
    id: 'no_chime',
    name: 'ลูกค้าไร้เสียงติ๊งหน่อง',
    spot: GHOST_SPOT.COUNTER,
    protocolAction: TAPE2_ACTION.HIDE_COUNTER,
    inputGuardMs: 400,
    reactionWindowMs: 4000
  });

  // Starts immediately with opening jumpscare
  assert.equal(ambush.phase, GHOST_PHASE.SHOCK_AMBUSH);
  assert.equal(ambush.fxCue, 'opening_jumpscare_strobe');
  assert.equal(ambush.sfxCue, 'ghost_ambush_open');

  // Accidental tap during first 400ms flash is ignored (prevents unfair buffered taps)
  const guarded = resolveGhostAction(ambush, TAPE2_ACTION.CHECKOUT, { elapsedMs: 120 });
  assert.equal(guarded.ignored, true);
  assert.equal(ambush.phase, GHOST_PHASE.SHOCK_AMBUSH);

  // Transitions into high-pressure CONFRONT phase
  const confront = advanceGhostPhase(ambush);
  assert.equal(confront.phase, GHOST_PHASE.CONFRONT);

  // Panic countdown expires -> JUMPSCARE_BREACH
  const mid = tickGhostPanic(ambush, 2000);
  assert.equal(mid.expired, false);
  assert.equal(mid.remainingMs, 2000);

  const expired = tickGhostPanic(ambush, 2000);
  assert.equal(expired.expired, true);
  assert.equal(ambush.phase, GHOST_PHASE.JUMPSCARE_BREACH);
  assert.equal(expired.fxCue, 'jumpscare_camera_crack');
});

test('ghostDirector still supports slow-burn mix-up (jumpFirst: false) OMEN -> APPROACH -> CONFRONT', () => {
  const enc = createGhostEncounter({
    id: 'ghost_umbrella',
    name: 'คนถือร่มกลับหัว',
    spot: GHOST_SPOT.WINDOW,
    jumpFirst: false,
    protocolAction: TAPE2_ACTION.HIDE_COUNTER,
    maxWrongSteps: 1,
    questions: [
      { id: 'q1', q: 'มาซื้ออะไรครับ', a: 'มารอคนปิดไฟ...', provokes: false },
      { id: 'q2', q: 'ทำไมไม่มีเงา', a: '...', provokes: true }
    ]
  });

  assert.equal(enc.phase, GHOST_PHASE.OMEN);
  const s1 = advanceGhostPhase(enc);
  assert.equal(s1.phase, GHOST_PHASE.APPROACH);
  const s2 = advanceGhostPhase(enc);
  assert.equal(s2.phase, GHOST_PHASE.CONFRONT);

  const safeQ = askGhostQuestion(enc, 'q1');
  assert.equal(safeQ.provoked, false);
  assert.equal(enc.phase, GHOST_PHASE.CONFRONT);

  const survived = resolveGhostAction(enc, TAPE2_ACTION.HIDE_COUNTER);
  assert.equal(survived.survived, true);
  assert.equal(enc.phase, GHOST_PHASE.RESOLVED);

  // Wrong action triggers JUMPSCARE_BREACH
  const enc2 = createGhostEncounter({
    id: 'ghost_fridge',
    protocolAction: TAPE2_ACTION.CUT_LIGHTS,
    instantLethal: true
  });
  const failed = resolveGhostAction(enc2, TAPE2_ACTION.CHECKOUT, { elapsedMs: 500 });
  assert.equal(failed.survived, false);
  assert.equal(enc2.phase, GHOST_PHASE.JUMPSCARE_BREACH);
  assert.equal(failed.fxCue, 'jumpscare_camera_crack');
});

test('planTape2Ghost never spawns on queue index 0 and cycles unseen ghosts', () => {
  const state = createTape2State(42);
  state.shift = 2;
  const plan = planTape2Ghost(state, {
    ghostIds: ['g1', 'g2', 'g3'],
    fromShift: 1,
    firstByShift: 2,
    queueLength: 5,
    chance: 1
  });
  assert.ok(plan);
  assert.ok(plan.queueIndex >= 1 && plan.queueIndex <= 4);
  assert.ok(['g1', 'g2', 'g3'].includes(plan.ghostId));
});

test('Tape 2 state sanitizes NaN/corrupted saves and isolates storage key', () => {
  const clean = sanitizeTape2State({
    shift: Number.NaN,
    complaints: -5,
    breaches: 'bad',
    rng: 'seed-str',
    endingsUnlocked: ['END_A', 'END_A', 123]
  });
  assert.equal(clean.shift, 1);
  assert.equal(clean.complaints, 0);
  assert.equal(clean.breaches, 0);
  assert.deepEqual(clean.endingsUnlocked, ['END_A']);

  const mem = new Map();
  const mockStorage = {
    getItem: (k) => (mem.has(k) ? mem.get(k) : null),
    setItem: (k, v) => mem.set(k, String(v))
  };
  assert.equal(saveTape2State(clean, mockStorage), true);
  assert.equal(mem.has(TAPE2_STORAGE_KEY), true);
  const loaded = loadTape2State(mockStorage);
  assert.equal(loaded.shift, 1);
  assert.deepEqual(loaded.endingsUnlocked, ['END_A']);
});

test('stageRenderer applies occlusion culling, static baking cache, dirty rendering, and stacked billboards', () => {
  // 1. Occlusion culling while ducking hides upper layers
  const duckVis = computeVisibleLayers({ isDucking: true, hasCustomer: true, hasGhost: true, ghostProximity: 1 });
  assert.equal(duckVis.backdrop, false);
  assert.equal(duckVis.customer, false);
  assert.equal(duckVis.tray, false);
  assert.equal(duckVis.ghost, false);
  assert.equal(duckVis.fx, true);

  // 2. Static baking cache avoids re-baking same key
  let bakeCount = 0;
  const cache = createStaticLayerCache(2);
  const first = cache.getOrBake('store:normal', () => {
    bakeCount += 1;
    return '<svg>store</svg>';
  });
  const second = cache.getOrBake('store:normal', () => {
    bakeCount += 1;
    return '<svg>store2</svg>';
  });
  assert.equal(first.hit, false);
  assert.equal(second.hit, true);
  assert.equal(bakeCount, 1);

  // 3. Event-driven dirty tracker only marks changed visible layers
  const tracker = createStageDirtyTracker();
  const baseScene = { hasCustomer: true, hasGhost: false, isDucking: false, isBlackout: false };
  const sigs = { backdrop: 's1', lighting: 'l1', customer: 'c1', tray: 't1', pos: 'p1', fx: 'f1' };

  const pass1 = tracker.diff(sigs, baseScene);
  assert.equal(pass1.shouldRenderAny, true);
  assert.ok(pass1.dirtyLayers.includes('backdrop'));
  assert.ok(pass1.culledLayers.includes('ghost'));

  // No state change -> zero dirty layers
  const pass2 = tracker.diff(sigs, baseScene);
  assert.equal(pass2.shouldRenderAny, false);
  assert.deepEqual(pass2.dirtyLayers, []);

  // Only POS price changes -> only pos layer is dirty, backdrop stays untouched
  const pass3 = tracker.diff({ ...sigs, pos: 'p2' }, baseScene);
  assert.equal(pass3.shouldRenderAny, true);
  assert.deepEqual(pass3.dirtyLayers, ['pos']);

  // 4. Stacked layered billboards emit GPU transform/opacity and auto-release willChange at rest
  const midPlanes = buildLayeredBillboardStack(3, 0.5);
  assert.equal(midPlanes.length, 3);
  assert.equal(midPlanes[0].style.willChange, 'transform, opacity');
  assert.ok(midPlanes[2].zIndex > midPlanes[0].zIndex);

  const restPlanes = buildLayeredBillboardStack(3, 1);
  assert.equal(restPlanes[0].style.willChange, 'auto');
});

test('Tape 2 is configured for 7 shifts with progressive queues, rules, and panic reaction windows', () => {
  assert.equal(TAPE2_MAX_SHIFTS, 7);
  assert.equal(TAPE2_SHIFT_TABLE.length, 7);

  const s1 = getTape2ShiftConfig(1);
  const s7 = getTape2ShiftConfig(7);
  assert.equal(s1.shift, 1);
  assert.equal(s7.shift, 7);
  assert.equal(s7.isClimax, true);
  assert.ok(s1.reactionWindowMs > s7.reactionWindowMs);
  assert.ok(s7.queues >= s1.queues);

  const state = createTape2State(99);
  assert.equal(state.maxShifts, 7);
  state.shift = 7;
  const plan = planTape2Ghost(state, { ghostIds: ['freezer_voice', 'no_chime', 'wet_bill', 'prev_shift'] });
  assert.ok(plan);
  assert.equal(plan.reactionWindowMs, s7.reactionWindowMs);
  assert.equal(typeof plan.jumpFirst, 'boolean');
  assert.ok(plan.queueIndex >= 1 && plan.queueIndex < s7.queues);
});

test('ghostDirector supports Hold-to-Survive (false calm + early release breach) and Mid-Action Ambush', () => {
  // 1. Mid-Action Ambush interrupts sticky note close & disables Q&A
  const enc = createGhostEncounter({
    id: 'no_chime',
    protocolAction: TAPE2_ACTION.HIDE_COUNTER,
    holdRequiredMs: 3000,
    questions: [{ id: 'q1', q: 'รับอะไรดี', a: '...', provokes: false }]
  });
  const amb = triggerMidActionAmbush(enc, 'close_sticky_note');
  assert.equal(amb.phase, GHOST_PHASE.SHOCK_AMBUSH);
  assert.equal(amb.triggerSource, 'close_sticky_note');
  assert.equal(askGhostQuestion(enc, 'q1'), null);

  advanceGhostPhase(enc);
  const holdStart = startGhostHold(enc, TAPE2_ACTION.HIDE_COUNTER);
  assert.equal(holdStart.holding, true);

  // Mid-hold triggers false calm bait
  const midHold = tickGhostHold(enc, 1800);
  assert.equal(midHold.completed, false);
  assert.equal(midHold.falseCalmNow, true);

  // Releasing early during false calm -> instant JUMPSCARE_BREACH
  const earlyFail = releaseGhostHold(enc);
  assert.equal(earlyFail.survived, false);
  assert.equal(earlyFail.releasedEarly, true);
  assert.equal(enc.phase, GHOST_PHASE.JUMPSCARE_BREACH);

  // Holding full duration -> RESOLVED
  const enc2 = createGhostEncounter({
    id: 'prev_shift',
    protocolAction: TAPE2_ACTION.AVOID_GAZE,
    holdRequiredMs: 2500
  });
  advanceGhostPhase(enc2);
  startGhostHold(enc2, TAPE2_ACTION.AVOID_GAZE);
  const done = tickGhostHold(enc2, 2600);
  assert.equal(done.completed, true);
  assert.equal(done.survived, true);
  assert.equal(enc2.phase, GHOST_PHASE.RESOLVED);
});

test('horrorTricks delivers Unreliable UI, Fourth-Wall memory, real clock, haptics, and Tape 1 walk animation', () => {
  // Unreliable UI: Shift 7 last queue freezes clock at 04:59
  const stuck = formatStoreClock(7, 6, 7);
  assert.equal(stuck.display, '04:59');
  assert.equal(stuck.stuck, true);

  // Shift 1 never glitches POS; Shift 6 can glitch
  assert.equal(getPosGlitchFlash(1, 'seed1'), null);
  let sawGlitch = false;
  for (let i = 0; i < 20; i += 1) {
    if (getPosGlitchFlash(6, `s${i}`)) sawGlitch = true;
  }
  assert.equal(sawGlitch, true);

  // Real-time CCTV clock activates between 00:00 and 04:59
  const late = getCctvRealTimeOverlay(new Date('2026-12-26T02:17:00'));
  assert.equal(late.usesRealClock, true);
  assert.equal(late.timestamp, '02:17');
  const day = getCctvRealTimeOverlay(new Date('2026-12-26T14:00:00'));
  assert.equal(day.usesRealClock, false);

  // Fourth-Wall death memory persists through sanitizeTape2State
  const st = createTape2State(7);
  recordTape2DeathMemory(st, { ghostId: 'freezer_voice', wrongAction: TAPE2_ACTION.CHECKOUT, shift: 3 });
  const sanitized = sanitizeTape2State(st);
  assert.equal(sanitized.lastDeath.ghostId, 'freezer_voice');
  assert.ok(getFourthWallDeathTaunt(sanitized).includes('คืน 3'));

  // Haptics respect reducedMotion
  let vibrated = null;
  const mockNav = { vibrate: (p) => { vibrated = p; } };
  const blocked = triggerTape2Haptic('ambush_shock', { reducedMotion: true, navigatorObj: mockNav });
  assert.equal(blocked.fired, false);
  assert.equal(vibrated, null);
  const fired = triggerTape2Haptic('ambush_shock', { reducedMotion: false, navigatorObj: mockNav });
  assert.equal(fired.fired, true);
  assert.ok(Array.isArray(vibrated));

  // Tape #01-style constant-scale L->R walk controller + tap-to-skip + reduced-motion 3-frame cuts
  const walker = createTape2WalkController({ durationMs: 1500, reducedMotion: false });
  const f0 = walker.start('in');
  assert.equal(f0.scale, 1);
  assert.equal(f0.xPct, -110);
  const fMid = walker.tick(750);
  assert.equal(fMid.scale, 1);
  assert.equal(fMid.xPct, -55);
  const fSkip = walker.skip();
  assert.equal(fSkip.done, true);
  assert.equal(fSkip.xPct, 0);

  const rmWalker = createTape2WalkController({ durationMs: 1500, reducedMotion: true });
  rmWalker.start('in');
  assert.equal(rmWalker.tick(600).progress, 0.5);
});

test('castPool merges 8 new Tape 2 cast with Tape 1 roster_th.json cameos without duplicates', () => {
  const rosterPath = path.resolve(process.cwd(), 'data', 'roster_th.json');
  const tape1Roster = JSON.parse(fs.readFileSync(rosterPath, 'utf8'));
  const pool = buildTape2CastPool(tape1Roster);

  assert.equal(TAPE2_NATIVE_CAST.length, 8);
  assert.ok(pool.length > 8);
  assert.ok(pool.some((c) => c.source === 'tape1_cameo' && c.svgLayers));

  const picked = pickShiftCustomers(pool, 6, 'shift-4-seed', { cameoRatio: 0.35 });
  assert.equal(picked.length, 6);
  const uniqueIds = new Set(picked.map((c) => c.id));
  assert.equal(uniqueIds.size, 6);
  assert.ok(picked.some((c) => c.source === 'tape2_native'));
  assert.ok(picked.some((c) => c.source === 'tape1_cameo'));
});

test('shiftRunner completes a full 7-night playthrough with real tape2_dialogue_th.json, scan, QA, and ghosts', () => {
  const dialogueData = JSON.parse(fs.readFileSync(path.resolve(process.cwd(), 'data', 'tape2_dialogue_th.json'), 'utf8'));
  const tape1Roster = JSON.parse(fs.readFileSync(path.resolve(process.cwd(), 'data', 'roster_th.json'), 'utf8'));
  const runner = createTape2Runner({ dialogueData, tape1Roster, seed: 2026 });

  let ghostsSurvived = 0;
  let customersServed = 0;

  for (let shift = 1; shift <= 7; shift += 1) {
    let snap = runner.getSnapshot();
    assert.equal(snap.phase, 'BRIEFING');
    assert.equal(snap.state.shift, shift);

    snap = runner.beginQueue();
    let guard = 0;
    while ((snap.phase === 'QUEUE' || snap.phase === 'GHOST') && guard < 40) {
      guard += 1;
      if (snap.phase === 'GHOST') {
        runner.advanceGhost();
        const g = runner.getSnapshot().ghost;
        if (g.requiresHold) {
          runner.handleGhostAction(g.protocolAction, { elapsedMs: 500, isHoldStart: true });
          runner.tickGhost(g.holdRequiredMs + 100);
        } else {
          runner.handleGhostAction(g.protocolAction, { elapsedMs: 500 });
        }
        ghostsSurvived += 1;
        snap = runner.getSnapshot();
        continue;
      }

      const cust = snap.customer;
      const scan = runner.scanTrayItem();
      assert.equal(scan.scanned, true);
      const qa = runner.askCustomerQuestion('q_heat');
      assert.ok(qa && qa.reply.length > 0);

      // เลือกแอ็กชันที่ตรงกับกฎที่แมตช์ (จำลองผู้เล่นที่อ่านโพสต์อิทแม่น)
      let chosen = TAPE2_ACTION.CHECKOUT;
      const evalRes = evaluateDecision(
        {
          entityType: cust.entityType,
          timeSlot: cust.timeSlot,
          itemTags: cust.itemTags,
          customerTags: cust.customerTags,
          requestedAction: cust.requestedAction,
          noDoorChime: cust.noDoorChime
        },
        cust.rules,
        TAPE2_ACTION.CHECKOUT
      );
      chosen = evalRes.expectedAction;

      runner.submitCustomerAction(chosen);
      customersServed += 1;
      snap = runner.getSnapshot();
    }

    if (shift < 7) {
      assert.equal(snap.phase, 'SHIFT_CLEAR');
      runner.nextShift();
    } else {
      assert.equal(snap.phase, 'ENDING');
      assert.ok(
        snap.state.ended === TAPE2_ENDING.PERFECT_SHIFT || snap.state.ended === TAPE2_ENDING.PARANOID_CLERK
      );
    }
  }

  assert.ok(customersServed >= 35);
  assert.ok(ghostsSurvived >= 1);
});

test('Tape 2 tutorial guides Shift 1 steps, supports soft-fail + skip, and keeps old saves safe', () => {
  // Old save on shift 2 without tutorialDone should automatically skip tutorial
  const oldShift2 = sanitizeTape2State({ shift: 2, complaints: 1 });
  assert.equal(oldShift2.tutorialDone, true);

  const fresh = sanitizeTape2State({ shift: 1 });
  assert.equal(fresh.tutorialDone, false);

  // Guided steps on Shift 1
  const sBrief = getTape2TutorialStep({ state: fresh, phase: 'BRIEFING' });
  assert.equal(sBrief?.id, 'BRIEFING');
  assert.equal(sBrief?.highlight, 'start-shift');

  const sScan = getTape2TutorialStep({ state: fresh, phase: 'QUEUE', customer: { scanned: false } });
  assert.equal(sScan?.id, 'SCAN');
  assert.equal(sScan?.highlight, 'scan-tray');

  const sQa = getTape2TutorialStep({ state: fresh, phase: 'QUEUE', customer: { scanned: true }, qaAsked: false });
  assert.equal(sQa?.id, 'QA');

  const sOut = getTape2TutorialStep({ state: fresh, phase: 'QUEUE', customer: { scanned: true }, qaAsked: true });
  assert.equal(sOut?.id, 'CHECKOUT');

  const sRules = getTape2TutorialStep({
    state: { ...fresh, queueIndex: 1 },
    phase: 'QUEUE',
    customer: { scanned: false },
    rulesOpened: false
  });
  assert.equal(sRules?.id, 'RULES');

  const sGhost = getTape2TutorialStep({
    state: fresh,
    phase: 'GHOST',
    ghost: { requiresHold: true, protocolAction: TAPE2_ACTION.HIDE_COUNTER }
  });
  assert.equal(sGhost?.id, 'GHOST_SURVIVE');
  assert.equal(sGhost?.highlight, `ghost-act:${TAPE2_ACTION.HIDE_COUNTER}`);

  assert.equal(isTape2TutorialSoftFail({ state: fresh, phase: 'QUEUE' }), true);

  // Real runner soft-fail & skipTutorial
  const dialoguePath = path.resolve(process.cwd(), 'data', 'tape2_dialogue_th.json');
  const rosterPath = path.resolve(process.cwd(), 'data', 'roster_th.json');
  const dialogueData = JSON.parse(fs.readFileSync(dialoguePath, 'utf8'));
  const tape1Roster = JSON.parse(fs.readFileSync(rosterPath, 'utf8'));

  const mem = new Map();
  const mockStorage = {
    getItem: (k) => (mem.has(k) ? mem.get(k) : null),
    setItem: (k, v) => mem.set(k, String(v))
  };

  const runner = createTape2Runner({ dialogueData, tape1Roster, storage: mockStorage, seed: 99 });
  runner.beginQueue();
  // Wrong action on Shift 1 Queue 1 -> softFail (no complaint, stays on queueIndex 0)
  const sf = runner.submitCustomerAction(TAPE2_ACTION.REFUSE);
  assert.equal(sf.softFail, true);
  assert.equal(runner.getSnapshot().state.complaints, 0);
  assert.equal(runner.getSnapshot().state.queueIndex, 0);

  // Skip tutorial marks tutorialDone = true
  runner.skipTutorial();
  assert.equal(runner.getSnapshot().state.tutorialDone, true);
  assert.equal(getTape2TutorialStep({ state: runner.getSnapshot().state, phase: 'QUEUE' }), null);
});

test('Tape 2 late_microwave rule does not penalize players with soft complaint when followed correctly', () => {
  const dialoguePath = path.resolve(process.cwd(), 'data', 'tape2_dialogue_th.json');
  const rosterPath = path.resolve(process.cwd(), 'data', 'roster_th.json');
  const dialogueData = JSON.parse(fs.readFileSync(dialoguePath, 'utf8'));
  const tape1Roster = JSON.parse(fs.readFileSync(rosterPath, 'utf8'));

  const savedShift6 = sanitizeTape2State({ shift: 6, complaints: 4, rng: 2026 });
  const mockStorage = {
    getItem: (k) => (k === TAPE2_STORAGE_KEY ? JSON.stringify(savedShift6) : null),
    setItem: () => {}
  };

  const runner = createTape2Runner({ dialogueData, tape1Roster, storage: mockStorage, seed: 2026 });
  runner.beginQueue();
  const snap = runner.getSnapshot();
  assert.equal(snap.state.shift, 6);
  const lateMicrowaveRule = snap.activeRules.find((r) => r.id === 'late_microwave');
  assert.ok(lateMicrowaveRule);
  assert.equal(lateMicrowaveRule.realCustomerComplains, false);

  const evalRes = evaluateDecision(
    {
      entityType: TAPE2_ENTITY.REAL,
      timeSlot: 4,
      itemTags: ['rice_box'],
      customerTags: [],
      requestedAction: 'MICROWAVE',
      noDoorChime: false
    },
    snap.activeRules,
    TAPE2_ACTION.SKIP_MICROWAVE
  );
  assert.equal(evalRes.ok, true);
  assert.equal(evalRes.penaltyTier, PENALTY_TIER.NONE);
});
