import test from 'node:test';
import assert from 'node:assert/strict';
import { atNight, campaign, has, perfect, playNight, playUntilEnding } from './helpers.mjs';

test('ENDING_PERFECT: ตัดสินถูกทุกคิวครบ 15 คืน และปลดล็อก Endless', () => {
  for (const seed of [1, 2, 3, 4, 5]) {
    const s = campaign(seed);
    assert.ok(has(s.do('START_ENDLESS'), 'ACTION_REJECTED'));
    const nights = [];
    assert.equal(playUntilEnding(s, (v, x) => { nights.push(x.state.night); return perfect(v); }), 'ENDING_PERFECT');
    assert.equal(new Set(nights).size, 15);
    assert.equal(s.state.campaignCleared, true);
  }
});

test('ENDING_PARANOID: ไม่มีตัวปลอมหลุดแต่ใบเตือน 3+', () => {
  const s = campaign(2);
  let wrong = 0;
  assert.equal(playUntilEnding(s, (v) => (!v.isMimic && wrong < 3 ? (wrong += 1, 'DENY') : perfect(v))), 'ENDING_PARANOID');
});

test('ENDING_SURVIVED: มีตัวปลอมหลุดบางส่วน และกรณีใบเตือน = 2', () => {
  const s = campaign(3);
  let slipped = 0;
  assert.equal(playUntilEnding(s, (v, x) => (v.isMimic && x.state.night === 15 && !slipped ? (slipped += 1, 'ADMIT') : perfect(v))), 'ENDING_SURVIVED');
  const two = campaign(4);
  let wrong = 0;
  assert.equal(playUntilEnding(two, (v) => (!v.isMimic && wrong < 2 ? (wrong += 1, 'DENY') : perfect(v))), 'ENDING_SURVIVED');
});

test('BAD_END_FIRED: ไล่ทุกคน', () => {
  const s = campaign(5);
  assert.equal(playUntilEnding(s, () => 'DENY'), 'BAD_END_FIRED');
  assert.equal(s.state.campaignCleared, false);
  assert.ok(s.state.ownerWarnings >= 5);
});

test('BAD_END_COLLAPSE: ปล่อยทุกคน', () => {
  assert.equal(playUntilEnding(campaign(6), () => 'ADMIT'), 'BAD_END_COLLAPSE');
});

test('จบแล้วกลับไตเติล เก็บความคืบหน้า และเริ่ม Endless ที่คืน 16 ได้', () => {
  const s = campaign(1);
  playUntilEnding(s, perfect);
  s.do('GO_TITLE');
  assert.equal(s.state.phase, 'TITLE');
  assert.deepEqual(s.state.endingsSeen, ['ENDING_PERFECT']);
  s.do('START_ENDLESS', { seed: 8 });
  assert.equal(s.state.night, 16);
  assert.equal(s.state.mode, 'ENDLESS');
  for (let i = 0; i < 20; i += 1) { playNight(s, perfect); s.do('NEXT_NIGHT'); }
  assert.equal(s.state.night, 36);
  assert.equal(s.state.bestEndlessNight, 35);
  assert.equal(playUntilEnding(s, () => 'DENY'), 'BAD_END_FIRED');
  assert.ok(s.state.bestEndlessNight >= 35 && s.state.bestEndlessNight <= s.state.night);
});

test('จำนวนคิวตรงตาราง และ Endless ตามสูตร min(10, 6 + floor((n-15)/3))', () => {
  const { machine } = campaign(1);
  const counts = Array.from({ length: 15 }, (_, i) => machine.nightConfigFor(i + 1).queueCount);
  assert.deepEqual(counts, [4, 4, 5, 5, 5, 6, 6, 6, 6, 6, 7, 7, 7, 8, 8]);
  for (let n = 16; n < 80; n += 1) {
    const cfg = machine.nightConfigFor(n);
    assert.equal(cfg.queueCount, Math.min(10, 6 + Math.floor((n - 15) / 3)));
    assert.ok(cfg.mimicRate <= 0.6 && cfg.doubleKnockChance <= 0.85);
    assert.ok(cfg.mimicRange[1] < cfg.queueCount);
  }
});

test('RIDER มาคืน 3+, OVERNIGHT_GUEST คืน 6+, Double Knock คืน 11+ เท่านั้น', () => {
  let doubles = 0;
  let mimicFirst = 0;
  for (let night = 1; night <= 18; night += 1) for (let seed = 1; seed <= 25; seed += 1) {
    const s = atNight(night, seed);
    s.do('BEGIN_SHIFT');
    const q = s.state.queue;
    const label = `คืน ${night} seed ${seed}`;
    assert.equal(q.some((v) => v.guestType === 'RIDER'), night >= 3, label);
    assert.equal(q.some((v) => v.guestType === 'OVERNIGHT_GUEST'), night >= 6, label);
    assert.ok(q.some((v) => v.isMimic) && q.some((v) => !v.isMimic), label);
    const pair = q.filter((v) => v.isDoubleKnock);
    if (night < 11) assert.equal(pair.length, 0, label);
    if (pair.length) {
      assert.equal(pair.length, 2, label);
      assert.equal(pair[0].claimedRoom, pair[1].claimedRoom);
      assert.notEqual(pair[0].isMimic, pair[1].isMimic);
      doubles += 1;
      mimicFirst += Number(pair[0].isMimic);
    }
    const others = q.filter((v) => !v.isDoubleKnock && v.guestType === 'RESIDENT').map((v) => v.personId);
    assert.equal(new Set(others).size, others.length, `${label}: ลูกบ้านคนเดิมมาซ้ำโดยไม่ใช่ Double Knock`);
  }
  assert.ok(doubles > 40);
  assert.ok(mimicFirst > 5 && mimicFirst < doubles - 5);
});

test('อาการชั้น 3 ไม่โผล่ก่อนคืนที่ปลดล็อก', () => {
  for (let night = 1; night <= 12; night += 1) for (let seed = 1; seed <= 25; seed += 1) {
    const s = atNight(night, seed);
    const open = new Set(s.machine.anomaliesFor(night).map((a) => a.id));
    s.do('BEGIN_SHIFT');
    for (const v of s.state.queue) for (const z of Object.values(v.physicalZones)) {
      if (z.state === 'ANOMALY') assert.ok(open.has(z.ruleId), `คืน ${night}: ${z.ruleId}`);
    }
  }
});

test('ผู้เล่นมั่วๆ 200 รอบไม่ทำให้เกมค้างหรือค่าพัง', () => {
  for (let seed = 1; seed <= 200; seed += 1) {
    const s = campaign(seed);
    let n = seed;
    const ending = playUntilEnding(s, () => ((n = (n * 1103515245 + 12345) >>> 0) % 5 < 2 ? 'DENY' : 'ADMIT'), {
      onVisitor(v, x) { if (v.queueId.endsWith('2')) { x.do('INSPECT_ZONE', { zone: 'eyes' }); x.do('CLOSE_INSPECT'); } }
    });
    assert.ok(ending, `seed ${seed}`);
    assert.ok(Number.isFinite(s.state.ownerWarnings) && Number.isFinite(s.state.nightTolerance));
  }
});
