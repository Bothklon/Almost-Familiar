import test from 'node:test';
import assert from 'node:assert/strict';
import { compareDocuments } from '../src/engine/inspector.js';
import { visibleWarnings } from '../src/engine/gameMachine.js';
import { atNight, has, loadData } from './helpers.mjs';

/** หาแขกตามเงื่อนไขจากหลาย seed แล้ววางเป็นคิวปัจจุบัน */
function find(night, match, data) {
  for (let seed = 1; seed < 400; seed += 1) {
    const s = atNight(night, seed, data);
    s.do('BEGIN_SHIFT');
    const i = s.state.queue.findIndex(match);
    if (i >= 0) { s.state.queueIndex = i; return s; }
  }
  throw new Error('ไม่พบแขกตามเงื่อนไข');
}
const eachVisitor = (nights, fn) => {
  for (const night of nights) for (let seed = 1; seed <= 60; seed += 1) {
    const s = atNight(night, seed);
    s.do('BEGIN_SHIFT');
    for (const v of s.state.queue) fn(v, s);
  }
};

test('ชั้น 1: คนจริงเอกสารตรงเสมอ และทุกจุดที่ปลอมมองเห็นได้จากการเทียบ', () => {
  let tampered = 0;
  eachVisitor([1, 4, 8, 13, 20], (v, s) => {
    const issues = compareDocuments(v, s.state, s.machine.dataFor(s.state).roster).filter((i) => i.doc !== 'registry').map((i) => `${i.doc}.${i.field}`);
    const marked = ['idCard', 'keycard', 'orderSlip'].flatMap((d) => (v.documents[d]?.tamperedFields ?? []).map((f) => `${d}.${f}`));
    assert.deepEqual([...issues].sort(), [...marked].sort(), v.queueId);
    if (!v.isMimic) assert.equal(marked.length, 0);
    tampered += marked.length;
  });
  assert.ok(tampered > 50);
});

test('ตัวปลอมมีพิรุธชั้น 1-2 อย่างน้อย 1 อย่าง และชั้น 3 อย่างน้อย 1 จุดเสมอ', () => {
  eachVisitor([1, 4, 8, 13, 20], (v, s) => {
    const zones = Object.values(v.physicalZones);
    if (!v.isMimic) {
      assert.ok(zones.every((z) => z.state !== 'ANOMALY'));
      assert.equal(v.lineContradiction, null);
      return;
    }
    assert.ok(zones.some((z) => z.state === 'ANOMALY'));
    const clue = compareDocuments(v, s.state, s.machine.dataFor(s.state).roster).length > 0
      || v.dialogueNodes.some((n) => n.isAnomalous) || v.lineContradiction;
    assert.ok(clue, v.queueId);
  });
});

test('ทุกคืนมีคนจริงที่มี False Positive อย่างน้อย 1 คน', () => {
  for (const night of [1, 2, 4, 8, 13, 20]) for (let seed = 1; seed <= 60; seed += 1) {
    const s = atNight(night, seed);
    s.do('BEGIN_SHIFT');
    assert.ok(s.state.queue.some((v) => !v.isMimic && Object.values(v.physicalZones).some((z) => z.state === 'FALSE_POSITIVE')), `คืน ${night} seed ${seed}`);
  }
});

test('ชั้น 2: ถามได้ไม่เกินโควตาและถามซ้ำข้อเดิมไม่ได้', () => {
  const s = find(1, (v) => !v.isMimic);
  assert.ok(has(s.do('ASK', { questionId: 'q_where' }), 'DIALOGUE_REPLY'));
  assert.ok(has(s.do('ASK', { questionId: 'q_where' }), 'ACTION_REJECTED', { reason: 'ALREADY_ASKED' }));
  s.do('ASK', { questionId: 'q_room' });
  assert.ok(has(s.do('ASK', { questionId: 'q_habit' }), 'ACTION_REJECTED', { reason: 'NO_QUESTIONS_LEFT' }));
  assert.equal(s.visitor.dialogueUsed, 2);
});

test('ชั้น 2: คำตอบผิดปกติดึงจากชุดสุภาพเกินเหตุ', () => {
  const s = find(1, (v) => v.isMimic && v.dialogueNodes.some((n) => n.isAnomalous));
  const node = s.visitor.dialogueNodes.find((n) => n.isAnomalous);
  assert.match(node.reply, /TOO_POLITE/);
});

test('ไลน์ขัดแย้งยิงตอนถามข้อแรก ครั้งเดียว และเพิ่ม Unread', () => {
  const s = find(8, (v) => v.lineContradiction?.triggerOn === 'ON_DIALOGUE_1');
  const [a, b] = s.visitor.dialogueNodes;
  const count = () => s.state.chat.filter((m) => m.kind === 'CONTRADICTION' && m.room === s.visitor.claimedRoom && !m.read).length;
  const before = count();
  assert.ok(has(s.do('ASK', { questionId: a.id }), 'LINE_TYPING'));
  s.do('ASK', { questionId: b.id });
  assert.equal(count(), before + 1);
  s.do('OPEN_LINE');
  assert.ok(s.state.chat.every((m) => m.read));
});

test('ไลน์ขัดแย้งแบบ ON_ENTER ยิงทันทีที่เข้าเฟรม', () => {
  for (let seed = 1; seed < 400; seed += 1) {
    const s = atNight(1, seed);
    s.do('BEGIN_SHIFT');
    if (s.visitor.lineContradiction?.triggerOn !== 'ON_ENTER') continue;
    assert.ok(s.state.chat.some((m) => m.kind === 'CONTRADICTION' && m.room === s.visitor.claimedRoom));
    return;
  }
  assert.fail('ไม่พบกรณีทดสอบ');
});

test('ชั้น 3: จุดละ 1 แต้ม จุดเดิมไม่เสียเพิ่ม', () => {
  const s = find(1, (v) => v.isMimic);
  const start = s.state.nightTolerance;
  s.do('INSPECT_ZONE', { zone: 'eyes' });
  s.do('INSPECT_ZONE', { zone: 'eyes' });
  assert.equal(s.state.nightTolerance, start - 1);
  s.do('INSPECT_ZONE', { zone: 'hands' });
  assert.equal(s.state.nightTolerance, start - 2);
  assert.ok(has(s.do('INSPECT_ZONE', { zone: 'nose' }), 'ACTION_REJECTED'));
});

test('ชั้น 3: ตรวจตัวปลอมครบทุกจุดไม่มีใบเตือน แม้เกจหมด', () => {
  const s = find(1, (v) => v.isMimic);
  s.state.nightTolerance = 0;
  for (const zone of ['eyes', 'teeth', 'hands', 'ears_neck']) s.do('INSPECT_ZONE', { zone });
  assert.equal(s.state.ownerWarnings, 0);
  assert.equal(s.state.unjustifiedChecks, 0);
});

test('ชั้น 3: แต้มความเกรงใจยังเหลือ ตรวจคนจริงไม่โดนใบเตือน (โดนเมื่อแต้มหมดแล้วฝืนตรวจ)', () => {
  const s = find(1, (v) => !v.isMimic);
  s.state.nightTolerance = 3;
  const seen = ['eyes', 'teeth', 'hands', 'ears_neck'].map((zone) => { s.do('INSPECT_ZONE', { zone }); return s.state.ownerWarnings; });
  assert.deepEqual(seen, [0, 0, 0, 1]);
  assert.equal(s.state.unjustifiedChecks, 4);
});

test('ชั้น 3: ความเกรงใจหมดแล้วฝืนตรวจคนจริง +1 ใบเตือนทันที', () => {
  const s = find(1, (v) => !v.isMimic);
  s.state.nightTolerance = 0;
  s.do('INSPECT_ZONE', { zone: 'eyes' });
  assert.equal(s.state.ownerWarnings, 1);
  s.do('INSPECT_ZONE', { zone: 'teeth' });
  assert.equal(s.state.ownerWarnings, 2, 'เงื่อนไขซ้อนกันนับแค่ 1');
});

test('ใบเตือนจากการตรวจไม่โชว์ก่อนตัดสินใจ เพื่อไม่เฉลยว่าเป็นคนจริง', () => {
  const s = find(1, (v) => !v.isMimic);
  s.state.nightTolerance = 0;
  s.do('INSPECT_ZONE', { zone: 'eyes' });
  assert.equal(visibleWarnings(s.state), 0);
  s.do('CLOSE_INSPECT');
  assert.ok(has(s.do('ADMIT'), 'OWNER_WARNING', { deferReveal: false }));
  assert.equal(visibleWarnings(s.state), 1);
});

test('ตรวจคนจริงแล้วเช้ามีคนบ่น', () => {
  const data = loadData();
  data.nightConfig.rules.complaintChance = 1;
  const s = find(1, (v) => !v.isMimic, data);
  s.state.queue = [s.visitor];
  s.state.queueIndex = 0;
  s.do('INSPECT_ZONE', { zone: 'eyes' });
  s.do('INSPECT_ZONE', { zone: 'hands' });
  s.do('CLOSE_INSPECT'); s.do('ADMIT'); s.do('NEXT_VISITOR');
  assert.ok(s.state.morning.messages.some((m) => m.kind === 'COMPLAINT'));
});

test('ตัดสินใจระหว่างซูมไม่ได้ ต้องออกจากโหมดซูมก่อน', () => {
  const s = find(1, () => true);
  s.do('OPEN_INSPECT');
  assert.ok(has(s.do('ADMIT'), 'ACTION_REJECTED', { reason: 'WRONG_PHASE' }));
  s.do('CLOSE_INSPECT');
  assert.ok(has(s.do('ADMIT'), 'DECISION_RESOLVED'));
});
