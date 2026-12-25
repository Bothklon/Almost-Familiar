import test from 'node:test';
import assert from 'node:assert/strict';
import { atNight, has, loadData, perfect, playNight } from './helpers.mjs';

const tuned = (block, rules = {}) => {
  const d = loadData();
  for (const n of d.nightConfig.nights) Object.assign(n, block);
  Object.assign(d.nightConfig.rules, rules);
  return d;
};
function visitors(night, seeds, data, fn) {
  for (let seed = 1; seed <= seeds; seed += 1) {
    const s = atNight(night, seed, data);
    playNight(s, perfect, (v, x) => fn(v, x));
  }
}

test('AUDIO_CUTOFF ตอนเข้าเฟรม: เฉพาะตัวปลอมระดับสูง และ fade กลับเมื่อจบคิว', () => {
  const data = tuned({ enterCutoffChance: 1 });
  let cut = 0;
  visitors(9, 20, data, (v, s) => {
    const last = s.log.map((e) => e.type).lastIndexOf('VISITOR_ENTERED');
    const fired = s.log.slice(last).some((e) => e.type === 'AUDIO_CUTOFF');
    const severe = Object.values(v.physicalZones).some((z) => z.state === 'ANOMALY'
      && data.anomalies.anomalies.find((a) => a.id === z.ruleId).severity >= 2);
    assert.equal(fired, v.isMimic && severe);
    if (fired) {
      cut += 1;
      const copy = s.machine.reduce(s.state, { type: 'DENY' }).state;
      assert.ok(has(s.machine.reduce(copy, { type: 'NEXT_VISITOR' }).events, 'AUDIO_RESTORE'));
    }
  });
  assert.ok(cut > 10);
});

test('AUDIO_CUTOFF ตอนซูม: ยิงเมื่อเจอพิรุธ ไม่ยิงกับจุดปกติหรือคนจริง', () => {
  const data = tuned({ enterCutoffChance: 0 });
  visitors(9, 20, data, (v, s) => {
    for (const [zone, z] of Object.entries(v.physicalZones)) {
      const { events } = s.machine.reduce(s.state, { type: 'INSPECT_ZONE', zone });
      assert.equal(has(events, 'AUDIO_CUTOFF', { rampSec: 0.05 }), v.isMimic && z.state === 'ANOMALY');
    }
  });
});

test('UNCANNY_DELAY: ตัวปลอม 1200-1800ms พร้อม stareAtCursor, คนจริง 150-300ms', () => {
  visitors(5, 30, undefined, (v, s) => {
    const { events } = s.machine.reduce(s.state, { type: 'ASK', questionId: v.dialogueNodes[0].id });
    const { delayMs } = events.find((e) => e.type === 'DIALOGUE_REPLY');
    const [min, max] = v.isMimic ? [1200, 1800] : [150, 300];
    assert.ok(delayMs >= min && delayMs <= max);
    assert.equal(has(events, 'UNCANNY_DELAY', { stareAtCursor: true }), v.isMimic);
  });
});

test('falseCueChance: ค่าเริ่มต้น 0 และเมื่อเปิดใช้ คนจริงตอบช้าได้บ้าง', () => {
  assert.equal(loadData().nightConfig.rules.falseCueChance, 0);
  let slowReal = 0;
  visitors(5, 20, tuned({}, { falseCueChance: 0.5 }), (v) => { if (!v.isMimic && v.horrorProfile.uncannyDelayMs >= 1200) slowReal += 1; });
  assert.ok(slowReal > 5);
});

test('COUNTER_REACTION: ยิงกับตัวปลอมเท่านั้น ครบทั้ง 3 แบบ', () => {
  const data = tuned({ counterReactionChance: 1 });
  const kinds = new Set();
  visitors(9, 25, data, (v, s) => {
    for (const [zone, z] of Object.entries(v.physicalZones)) {
      const { events } = s.machine.reduce(s.state, { type: 'INSPECT_ZONE', zone });
      assert.equal(has(events, 'COUNTER_REACTION'), v.isMimic && z.state === 'ANOMALY');
      events.filter((e) => e.type === 'COUNTER_REACTION').forEach((e) => kinds.add(e.kind));
    }
    const { events } = s.machine.reduce(s.state, { type: 'DENY' });
    assert.equal(has(events, 'COUNTER_REACTION'), v.isMimic);
    events.filter((e) => e.type === 'COUNTER_REACTION').forEach((e) => kinds.add(e.kind));
  });
  assert.deepEqual([...kinds].sort(), ['BLIND_GLASS_BANG', 'DROP_SMILE', 'TALK_BACK_CREEPY']);
});

test('COUNTER_REACTION: คืน 1-5 ปิด, คืน 6-10 = 25%, คืน 11+ = 35%', () => {
  const { machine } = atNight(1);
  assert.deepEqual([1, 5, 6, 10, 11, 15, 20].map((n) => machine.nightConfigFor(n).counterReactionChance), [0, 0, 0.25, 0.25, 0.35, 0.35, 0.35]);
});

test('UI_GASLIGHTING: ไม่ยิงก่อนคืน 11 แม้ตั้งโอกาส 100%', () => {
  const data = tuned({ gaslightChance: 1 });
  for (let night = 1; night <= 10; night += 1) {
    const s = atNight(night, night, data);
    s.state.rooms['202'].status = 'SILENCED';
    playNight(s, perfect, (_, x) => { x.do('OPEN_REGISTRY', { floor: 2 }); x.do('OPEN_REGISTRY', { floor: 2 }); });
    assert.ok(!has(s.log, 'UI_GASLIGHTING'), `คืน ${night}`);
  }
});

test('UI_GASLIGHTING: คืน 11+ และ Endless ยิงครบ 3 แบบ แบบเงียบ', () => {
  const data = tuned({ gaslightChance: 1 });
  for (const night of [11, 17]) {
    const kinds = new Set();
    for (let seed = 1; seed <= 10; seed += 1) {
      const s = atNight(night, seed, data);
      Object.assign(s.state.rooms['202'], { status: 'SILENCED', chatCompromised: true });
      playNight(s, perfect, (_, x) => {
        x.do('OPEN_REGISTRY', { floor: 2 });
        if (x.state.gaslight.clockFrozen) assert.equal(x.state.clock, '03:33');
        else assert.notEqual(x.state.clock, '03:33');
      });
      for (const e of s.log.filter((x) => x.type === 'UI_GASLIGHTING')) {
        assert.equal(e.silent, true);
        if (e.kind === 'PHANTOM_TYPING') assert.equal(e.room, '202');
        kinds.add(e.kind);
      }
    }
    assert.deepEqual([...kinds].sort(), ['CLOCK_FREEZE_0333', 'PHANTOM_TYPING', 'REGISTRY_PHOTO_SHIFT']);
  }
});

test('REGISTRY_PHOTO_SHIFT: เกิดรอบที่ 2 ของชั้นนั้นเท่านั้น', () => {
  const s = atNight(12, 3, tuned({ gaslightChance: 1 }));
  s.do('BEGIN_SHIFT');
  const shift = (events) => has(events, 'UI_GASLIGHTING', { kind: 'REGISTRY_PHOTO_SHIFT' });
  assert.deepEqual([1, 2, 1, 1].map((floor) => shift(s.do('OPEN_REGISTRY', { floor }))), [false, false, true, false]);
});
