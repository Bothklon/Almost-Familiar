import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { createPrng } from '../src/core/prng.js';
import { sanitizeState, validateData, deepClone } from '../src/core/state.js';
import { byteLength, createStorage, serializeState } from '../src/core/storage.js';
import { ROOM_IDS, SAVE_KEY } from '../src/core/constants.js';
import { atNight, campaign, createSession, loadData, perfect, playNight } from './helpers.mjs';

const { roster } = loadData();
function assertNoBadNumbers(value, path = 'state') {
  assert.notEqual(value, undefined, path);
  if (typeof value === 'number') assert.ok(Number.isFinite(value), `${path} = ${value}`);
  else if (value && typeof value === 'object') for (const [k, v] of Object.entries(value)) assertNoBadNumbers(v, `${path}.${k}`);
}
const memoryBackend = () => {
  const map = new Map();
  return { getItem: (k) => map.get(k) ?? null, setItem: (k, v) => map.set(k, v), removeItem: (k) => map.delete(k), map };
};

test('PRNG: seed เดิมได้ลำดับเดิม และ seed ต่างได้ลำดับต่าง', () => {
  const take = (seed) => { const r = createPrng(seed); return Array.from({ length: 50 }, () => r.next()); };
  assert.deepEqual(take(42), take(42));
  assert.notDeepEqual(take(42), take(43));
  assert.ok(take('abc').every((n) => n >= 0 && n < 1));
});

test('PRNG: int อยู่ในช่วง, shuffle ครบทุกตัว, weighted ไม่เลือกน้ำหนัก 0', () => {
  const r = createPrng(7);
  for (let i = 0; i < 500; i += 1) {
    const n = r.int(2, 5);
    assert.ok(n >= 2 && n <= 5);
    assert.equal(r.weighted([['a', 0], ['b', 1]]), 'b');
  }
  assert.deepEqual(r.shuffle([1, 2, 3, 4]).sort(), [1, 2, 3, 4]);
});

test('เกมทั้งคืนเล่นซ้ำได้ผลเดิมทุกค่าเมื่อ seed เดิม', () => {
  const run = () => { const s = campaign(99); playNight(s, perfect); return { state: s.state, log: s.log }; };
  assert.deepEqual(run(), run());
});

test('reduce ไม่แก้ state เดิม', () => {
  const s = campaign(3);
  const before = deepClone(s.state);
  s.machine.reduce(s.state, { type: 'BEGIN_SHIFT' });
  assert.deepEqual(s.state, before);
});

test('ข้อมูล stub ผ่าน Data Contract และตัวตรวจจับข้อมูลผิดได้', () => {
  assert.deepEqual(validateData(loadData()), []);
  const bad = loadData();
  bad.roster.residents[0].falsePositiveTraits = [{ zone: 'eyes', traitId: 'fp_paint_stain' }];
  bad.roster.residents = bad.roster.residents.filter((r) => r.room !== '402');
  assert.ok(validateData(bad).length >= 2);
});

test('sanitize: เซฟพังหรือฟิลด์ไม่ครบต้องไม่มี NaN/undefined', () => {
  const nasty = [
    null, 'x', 5, [], {}, { night: NaN, ownerWarnings: 'abc', rooms: null, chat: 'no' },
    { night: 4, phase: 'QUEUE_ACTIVE', ownerWarnings: undefined, nightTolerance: NaN, rng: NaN,
      rooms: { 101: { status: 'BREACHED' }, 102: { status: 'HACK' }, 202: { status: 'AWAY', awayUntilNight: NaN }, 999: {} },
      chat: [null, { text: 5 }, { text: 'ok', id: NaN }], pendingBreaches: [{ room: '999' }, null, { room: '201' }] }
  ];
  for (const raw of nasty) {
    const s = sanitizeState(raw, roster);
    assertNoBadNumbers(s);
    assert.deepEqual(Object.keys(s.rooms).sort(), ROOM_IDS);
  }
  const s = sanitizeState(nasty.at(-1), roster);
  assert.equal(s.resumePhase, 'NIGHT_BRIEFING');
  assert.equal(s.rooms[101].breachNight, 4);
  assert.equal(s.rooms[102].status, 'SAFE');
  assert.deepEqual(s.pendingBreaches, [{ room: '201' }]);
});

test('เซฟเก่าที่ฟิลด์ไม่ครบกดเล่นต่อแล้วเล่นจบคืนได้', () => {
  const s = createSession({ state: sanitizeState({ schemaVersion: 1, night: 3, phase: 'NIGHT_BRIEFING', tutorialDone: true }, roster) });
  s.do('CONTINUE');
  assert.equal(s.state.phase, 'NIGHT_BRIEFING');
  playNight(s, perfect);
  assert.equal(s.state.phase, 'MORNING_REPORT');
  assertNoBadNumbers(s.state);
});

test('storage: เซฟตอนเช้าแล้วโหลดกลับมาเล่นต่อได้', () => {
  const store = createStorage(memoryBackend(), roster);
  const s = atNight(5, 12);
  playNight(s, () => 'DENY');
  assert.ok(store.save(s.state).ok);
  const back = createSession({ state: store.load() });
  assert.equal(back.state.phase, 'TITLE');
  back.do('CONTINUE');
  assert.equal(back.state.phase, 'MORNING_REPORT');
  assert.equal(back.state.ownerWarnings, s.state.ownerWarnings);
  assert.deepEqual(back.state.rooms, s.state.rooms);
  assert.deepEqual(back.state.morning, s.state.morning);
  back.do('NEXT_NIGHT');
  assert.ok(['NIGHT_BRIEFING', 'ENDING'].includes(back.state.phase));
});

test('storage: คุมขนาดไม่เกิน 60,000 bytes แม้แชตบวม', () => {
  const s = campaign(1);
  s.state.chat = Array.from({ length: 3000 }, (_, i) => ({ id: i, night: 1, time: '01:00', room: '101', from: 'ก', text: 'ทดสอบ'.repeat(30), kind: 'AMBIENT', style: 'NORMAL', read: true }));
  const json = serializeState(s.state);
  assert.ok(byteLength(json) <= 60000);
  assert.equal(JSON.parse(json).night, 1);
});

test('storage: backend โยน error หรือ JSON พัง เกมไม่ล่ม', () => {
  const boom = () => { throw new Error('blocked'); };
  const store = createStorage({ getItem: boom, setItem: boom, removeItem: boom }, roster);
  const s = campaign(1);
  assert.equal(store.load().phase, 'TITLE');
  assert.equal(store.save(s.state).ok, false);
  assert.equal(store.load().night, 1, 'ใช้สำเนาในหน่วยความจำแทน');
  const b = memoryBackend();
  b.map.set(SAVE_KEY, '{broken');
  assert.equal(createStorage(b, roster).load().phase, 'TITLE');
});

test('src/core และ src/engine ไม่แตะ API ของเบราว์เซอร์และไม่ใช้ Math.random', () => {
  for (const dir of ['core', 'engine']) {
    const url = new URL(`../src/${dir}/`, import.meta.url);
    for (const file of readdirSync(url)) {
      const code = readFileSync(new URL(file, url), 'utf8');
      assert.doesNotMatch(code, /\b(window|document|localStorage|AudioContext|Date|setTimeout)\b|Math\.random/, `${dir}/${file}`);
    }
  }
});
