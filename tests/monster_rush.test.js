import test from 'node:test';
import assert from 'node:assert/strict';
import { atNight, campaign, has, loadThai, perfect } from './helpers.mjs';
import { createStorage } from '../src/core/storage.js';
import { planRush } from '../src/engine/monsterRush.js';

const RULES = loadThai().nightConfig.rules;

/** เล่นหนึ่งคืน คืนรายการอีเวนต์ของแต่ละครั้งที่คิวขยับ */
function playNight(s) {
  const steps = [s.do('BEGIN_SHIFT')];
  while (s.state.phase !== 'MORNING_REPORT') { s.do(perfect(s.visitor)); steps.push(s.do('NEXT_VISITOR')); }
  return steps;
}
const rushes = (steps) => steps.flat().filter((e) => e.type === 'MONSTER_RUSH');

test('ตัวไม่ปลอม: คืน 1 ไม่มา และเจอตัวแรกแน่ภายในคืนที่กำหนด', () => {
  const first = {};
  for (let seed = 1; seed <= 60; seed += 1) {
    const s = campaign(seed);
    let met = null;
    for (let night = 1; night <= RULES.monsterRush.firstByNight; night += 1) {
      const seen = rushes(playNight(s));
      assert.ok(seen.length <= 1);
      if (seen.length && !met) met = night;
      s.do('NEXT_NIGHT');
    }
    assert.ok(met >= 2 && met <= 4, `seed ${seed}: ${met}`);
    first[met] = (first[met] ?? 0) + 1;
  }
  assert.equal(Object.keys(first).length, 3, 'คืนแรกที่เจอต้องเดาไม่ได้');
});

test('ตัวไม่ปลอม: พุ่งก่อนแขกคิวถัดไปเข้า ไม่กินคิว ไม่กระทบผลของคืน', () => {
  for (let seed = 1; seed <= 20; seed += 1) {
    const s = atNight(4, seed);
    s.state.monstersMet = [];
    const steps = playNight(s);
    const [step] = steps.filter((ev) => has(ev, 'MONSTER_RUSH'));
    assert.notEqual(step, steps[0], 'ไม่มาเป็นคนแรกของคืน');
    const order = step.map((e) => e.type);
    assert.ok(order.indexOf('MONSTER_RUSH') < order.indexOf('VISITOR_ENTERED'));
    const { admitted, denied, deniedReal } = s.state.nightStats;
    assert.equal(admitted + denied, steps.length - 1);
    assert.equal(deniedReal, 0);
    assert.equal(s.state.ownerWarnings, 0);
  }
});

test('ตัวไม่ปลอม: ไม่ซ้ำตัวจนกว่าจะเจอครบ และรอบใหม่เริ่มนับใหม่', () => {
  const state = { night: 9, rng: 5, queue: [1, 2, 3], monstersMet: ['grin', 'eyes', 'neck', 'hands'] };
  for (let rng = 1; rng < 200; rng += 1) {
    const plan = planRush({ ...state, rng }, RULES);
    if (plan) assert.equal(plan.monster, 'rip');
  }
  const s = campaign(3);
  s.state.monstersMet = ['grin'];
  s.state.phase = 'TITLE';
  s.do('START_NIGHT_ONE', { seed: 4 });
  assert.deepEqual(s.state.monstersMet, []);
});

test('ตัวไม่ปลอม: คืนสุดท้ายของเรื่องไม่มาแย่งฉากคนในป้อม', () => {
  for (let seed = 1; seed <= 20; seed += 1) {
    const s = atNight(15, seed, loadThai());
    s.do('BEGIN_SHIFT');
    assert.equal(s.state.rush, null);
  }
});

test('ตัวไม่ปลอม: เซฟจำตัวที่เจอแล้ว และเซฟเก่าโหลดได้', () => {
  let json = null;
  const store = createStorage({ setItem: (_, v) => { json = v; }, getItem: () => json, removeItem() {} }, loadThai().roster);
  const s = atNight(5, 2, loadThai());
  s.state.monstersMet = ['rip'];
  store.save(s.state);
  assert.deepEqual(store.load().monstersMet, ['rip']);
  const old = JSON.parse(json);
  delete old.monstersMet;
  delete old.rush;
  json = JSON.stringify(old);
  assert.deepEqual(store.load().monstersMet, []);
  assert.equal(store.load().rush, null);
});
