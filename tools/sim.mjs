#!/usr/bin/env node
// สคริปต์จำลองสมดุลเกม 15 คืน (Monte-Carlo Balance Simulator)
// รัน: node tools/sim.mjs [--runs=300]
import { readFileSync } from 'node:fs';
import { createGameMachine, currentVisitor } from '../src/engine/gameMachine.js';
import { compareDocuments } from '../src/engine/inspector.js';
import { assembleData } from '../src/core/content.js';
import { deepClone } from '../src/core/state.js';

const read = (name) => JSON.parse(readFileSync(new URL(`../data/${name}`, import.meta.url), 'utf8'));
const baseData = assembleData({
  roster: read('roster_th.json'),
  anomalies: read('anomalies.json'),
  nightConfig: read('night_config.json'),
  night0: read('night0_script_th.json'),
  story: read('story_th.json'),
  starLines: read('star_lines_th.json'),
  roommates: read('roommates_th.json'),
  heroArt: read('hero_art.json')
});

const runsArg = process.argv.find((a) => a.startsWith('--runs='));
const RUNS = Math.max(20, Math.min(2000, Number(runsArg?.split('=')[1]) || 300));

function makeRng(seed) {
  let x = (seed >>> 0) || 1;
  return () => {
    x = (Math.imul(x, 1664525) + 1013904223) >>> 0;
    return x / 4294967296;
  };
}

function createRunner(seed) {
  const data = deepClone(baseData);
  const machine = createGameMachine(data);
  let state = machine.initialState(seed);
  state.tutorialDone = true;
  const dispatch = (type, payload = {}) => {
    const res = machine.reduce(state, { type, ...payload });
    state = res.state;
    return res.events;
  };
  dispatch('START_NIGHT_ONE', { seed });
  return {
    machine,
    data,
    get state() { return state; },
    get visitor() { return currentVisitor(state); },
    dispatch
  };
}

function safeDocIssues(v, state, roster) {
  if (!v?.claimedRoom || !state.rooms[v.claimedRoom]) {
    return [{ doc: 'registry', field: 'UNKNOWN_ROOM' }];
  }
  return compareDocuments(v, state, roster);
}

// 4 สไตล์ผู้เล่นจำลอง
const STRATEGIES = {
  careful(r, rng) {
    const v = r.visitor;
    if (v.isSelf || v.isMonster) return 'DENY';
    const roster = r.machine.dataFor(r.state).roster;
    const docIssues = safeDocIssues(v, r.state, roster);
    let hasSuspicion = docIssues.length > 0;
    let dialogueTell = false;

    // ถามคำถาม 1-2 ข้อ
    for (const node of v.dialogueNodes.slice(0, 2)) {
      r.dispatch('ASK', { questionId: node.id });
      if (node.isAnomalous) { dialogueTell = true; hasSuspicion = true; }
      if (hasSuspicion && docIssues.length > 0) break;
    }
    const lineContradiction = r.state.chat.some(
      (m) => m.kind === 'CONTRADICTION' && m.room === v.claimedRoom && m.night === r.state.night
    );
    if (lineContradiction) hasSuspicion = true;

    // ตรวจร่างกายเฉพาะเมื่อมีเหตุสงสัย (หรือสุ่มเช็ก 8% ถ้าไม่แน่ใจ)
    let sawAnomaly = false;
    if (hasSuspicion || rng() < 0.08) {
      const zones = Object.keys(v.physicalZones);
      const z = zones[Math.floor(rng() * zones.length)];
      r.dispatch('INSPECT_ZONE', { zone: z });
      if (v.physicalZones[z]?.state === 'ANOMALY') sawAnomaly = true;
      r.dispatch('CLOSE_INSPECT');
    }
    return (sawAnomaly || docIssues.length > 0 || dialogueTell || lineContradiction) ? 'DENY' : 'ADMIT';
  },

  paranoid(r, rng) {
    const v = r.visitor;
    if (v.isSelf || v.isMonster) return 'DENY';
    const roster = r.machine.dataFor(r.state).roster;
    const docIssues = safeDocIssues(v, r.state, roster);
    // ตรวจร่างกายทุกคน (ทดสอบโทษ unjustified inspection & complaint)
    let sawAnomaly = false;
    let sawFP = false;
    for (const z of ['eyes', 'hands']) {
      if (!v.physicalZones[z]) continue;
      r.dispatch('INSPECT_ZONE', { zone: z });
      if (v.physicalZones[z].state === 'ANOMALY') sawAnomaly = true;
      if (v.physicalZones[z].state === 'FALSE_POSITIVE') sawFP = true;
      r.dispatch('CLOSE_INSPECT');
      if (sawAnomaly) break;
    }
    // สายระแวงมีโอกาส 25% ไล่คนจริงที่ติด False Positive ออกด้วย
    if (sawAnomaly || docIssues.length > 0) return 'DENY';
    if (sawFP && rng() < 0.25) return 'DENY';
    return 'ADMIT';
  },

  rushed(r, rng) {
    const v = r.visitor;
    if (v.isSelf || v.isMonster) return 'DENY';
    const roster = r.machine.dataFor(r.state).roster;
    const docIssues = safeDocIssues(v, r.state, roster);
    // ถามแค่ 1 ข้อ ไม่ซูมตรวจร่างกายเลย
    if (v.dialogueNodes[0]) r.dispatch('ASK', { questionId: v.dialogueNodes[0].id });
    const dialogueTell = Boolean(v.dialogueNodes[0]?.isAnomalous);
    // มีโอกาส 12% พลาดจุดเอกสารเล็กๆ
    if (docIssues.length > 0 && rng() > 0.12) return 'DENY';
    if (dialogueTell) return 'DENY';
    return 'ADMIT';
  },

  random(_r, rng) {
    return rng() < 0.4 ? 'DENY' : 'ADMIT';
  }
};

function simulate(strategyName, runs) {
  const fn = STRATEGIES[strategyName];
  const endings = {
    ENDING_PERFECT: 0,
    ENDING_SURVIVED: 0,
    ENDING_PARANOID: 0,
    BAD_END_FIRED: 0,
    BAD_END_COLLAPSE: 0,
    TIMEOUT: 0
  };
  let totalNights = 0;
  let totalWarnings = 0;
  let totalCompromised = 0;
  let totalUnjustified = 0;
  let monsterRushCount = 0;
  let monsterEligibleNights = 0;
  let contagionEvents = 0;
  let brokenValues = 0;

  for (let i = 1; i <= runs; i += 1) {
    const r = createRunner(i * 31 + strategyName.length);
    const rng = makeRng(i * 997 + 17);
    let ending = null;

    for (let step = 0; step < 20; step += 1) {
      r.dispatch('WRITE_NOTE', { id: 'keys' });
      r.dispatch('BEGIN_SHIFT');
      const eligibleNight = r.state.night >= 2 && r.state.night <= 14;
      if (eligibleNight) monsterEligibleNights += 1;

      let guard = 0;
      while (r.state.phase === 'QUEUE_ACTIVE') {
        if ((guard += 1) > 40) throw new Error(`Queue hang (${strategyName} seed=${i})`);
        const decision = fn(r, rng);
        r.dispatch(decision);
        const nextEv = r.dispatch('NEXT_VISITOR');
        if (eligibleNight && nextEv.some((e) => e.type === 'MONSTER_RUSH')) monsterRushCount += 1;
        if (nextEv.some((e) => e.type === 'CONTAGION' || e.type === 'ROOM_SILENCED')) contagionEvents += 1;
      }

      if (r.state.morning?.silencedRooms?.length) contagionEvents += r.state.morning.silencedRooms.length;
      r.dispatch('NEXT_NIGHT');
      if (r.state.phase === 'ENDING') {
        ending = r.state.ending;
        break;
      }
    }

    if (!Number.isFinite(r.state.ownerWarnings) || !Number.isFinite(r.state.nightTolerance)) brokenValues += 1;
    endings[ending || 'TIMEOUT'] = (endings[ending || 'TIMEOUT'] || 0) + 1;
    totalNights += r.state.night;
    totalWarnings += r.state.ownerWarnings;
    totalCompromised += Object.values(r.state.rooms).filter((rm) => rm.status !== 'SAFE').length;
    totalUnjustified += r.state.unjustifiedInspections ?? 0;
  }

  return {
    strategyName,
    runs,
    endings,
    avgNights: +(totalNights / runs).toFixed(2),
    avgWarnings: +(totalWarnings / runs).toFixed(2),
    avgCompromised: +(totalCompromised / runs).toFixed(2),
    avgUnjustified: +(totalUnjustified / runs).toFixed(2),
    monsterRushPerEligibleNight: monsterEligibleNights ? +((monsterRushCount / monsterEligibleNights) * 100).toFixed(1) : 0,
    avgRushesPerRun: +(monsterRushCount / runs).toFixed(2),
    avgContagionPerRun: +(contagionEvents / runs).toFixed(2),
    brokenValues
  };
}

const pct = (n, total) => `${((n / total) * 100).toFixed(1)}%`;

console.log(`=== Almost-Familiar 15-Night Balance Simulation (${RUNS} runs/strategy) ===\n`);
for (const name of Object.keys(STRATEGIES)) {
  const res = simulate(name, RUNS);
  const e = res.endings;
  console.log(`[${name.toUpperCase()}] avgNight=${res.avgNights} | avgWarn=${res.avgWarnings} | avgLostRooms=${res.avgCompromised} | broken=${res.brokenValues}`);
  console.log(
    `  PERFECT=${pct(e.ENDING_PERFECT, RUNS)} | SURVIVED=${pct(e.ENDING_SURVIVED, RUNS)} | PARANOID=${pct(e.ENDING_PARANOID, RUNS)} | FIRED=${pct(e.BAD_END_FIRED, RUNS)} | COLLAPSE=${pct(e.BAD_END_COLLAPSE, RUNS)}`
  );
  console.log(
    `  monsterRush=${res.monsterRushPerEligibleNight}%/eligible-night (${res.avgRushesPerRun}/run) | contagion/silenced=${res.avgContagionPerRun}/run\n`
  );
}
