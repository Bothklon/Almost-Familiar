import test from 'node:test';
import assert from 'node:assert/strict';
import { currentGuide } from '../src/engine/tutorial.js';
import { createSession, has, toTwist } from './helpers.mjs';

const start = () => { const s = createSession(); s.do('START_NEW_GAME', { seed: 5 }); return s; };

test('Progressive Unlock: แต่ละคิวเปิดเครื่องมือตามลำดับ', () => {
  const s = start();
  assert.deepEqual(s.state.tutorial.unlocked, ['DOCS', 'REGISTRY', 'ADMIT']);
  for (const [type, payload] of [['ASK', { questionId: 'q_where' }], ['OPEN_LINE'], ['OPEN_INSPECT'], ['DENY']]) {
    assert.ok(has(s.do(type, payload), 'ACTION_REJECTED', { reason: 'LOCKED_FEATURE' }), type);
  }
  assert.ok(has(s.do('OPEN_DOC', { doc: 'idCard' }), 'DOC_OPENED'));
  s.do('ADMIT'); s.do('NEXT_VISITOR');
  assert.ok(['TALK', 'LINE'].every((f) => s.state.tutorial.unlocked.includes(f)));
  assert.ok(!s.state.tutorial.unlocked.includes('INSPECT'));
  assert.ok(has(s.do('ASK', { questionId: 'q_where' }), 'DIALOGUE_REPLY'));
  s.do('ADMIT'); s.do('NEXT_VISITOR');
  assert.ok(['INSPECT', 'TOLERANCE', 'DENY'].every((f) => s.state.tutorial.unlocked.includes(f)));
});

test('Spotlight เดินตามการกระทำและไม่บล็อกการข้ามขั้น', () => {
  const s = start();
  const target = () => currentGuide(s.state, s.data)?.target;
  assert.equal(target(), 'idcard');
  s.do('OPEN_DOC', { doc: 'idCard' });
  assert.equal(target(), 'book');
  s.do('ADMIT');
  assert.equal(s.state.phase, 'DECISION_RESOLVE');
  assert.equal(target(), undefined);
});

test('Soft-Fail: กดผิดในคิว 1-3 ไม่มีใบเตือน ไม่มีห้องเสีย และได้ตัดสินใจใหม่', () => {
  const s = start();
  s.do('ADMIT'); s.do('NEXT_VISITOR'); s.do('ADMIT'); s.do('NEXT_VISITOR');
  for (let i = 0; i < 8; i += 1) assert.ok(has(s.do('ADMIT'), 'TUTORIAL_BRAKE'));
  assert.equal(s.state.phase, 'QUEUE_ACTIVE');
  assert.equal(s.state.queueIndex, 2);
  assert.equal(s.state.ownerWarnings, 0);
  assert.ok(Object.values(s.state.rooms).every((r) => ['SAFE', 'VACANT'].includes(r.status)));
});

test('คิว 2 ตรวจคนจริงไม่ได้ (ยังไม่ปลดล็อก) และคิว 3 ตรวจเจอพิรุธแล้วเสียงดับ', () => {
  const s = start();
  s.do('ADMIT'); s.do('NEXT_VISITOR');
  assert.equal(s.visitor.isMimic, false);
  assert.equal(s.visitor.physicalZones.ears_neck.state, 'FALSE_POSITIVE');
  s.do('ADMIT'); s.do('NEXT_VISITOR');
  const ev = s.do('INSPECT_ZONE', { zone: 'eyes' });
  assert.ok(has(ev, 'AUDIO_CUTOFF', { reason: 'INSPECT' }));
  assert.equal(s.state.nightTolerance, 2);
  assert.equal(s.state.ownerWarnings, 0);
});

test('Twist A: จังหวะเวลา 3500ms → เสียงดับ + เคาะกระจก → LINE 2 ข้อความห่าง 1500ms', () => {
  const s = toTwist();
  assert.equal(currentGuide(s.state, s.data), null);
  assert.equal(s.visitor, null);
  assert.ok(has(s.do('TICK', { ms: 2000 }), 'MENTOR_LEFT'));
  assert.ok(!has(s.do('TICK', { ms: 1499 }), 'AUDIO_CUTOFF'));
  const ev = s.do('TICK', { ms: 1 });
  assert.ok(ev.findIndex((e) => e.type === 'AUDIO_CUTOFF') < ev.findIndex((e) => e.name === 'knock_glass'));
  assert.ok(has(ev, 'VISITOR_ENTERED'));
  const { speechMs } = s.data.night0.twist;
  assert.ok(has(s.do('TICK', { ms: speechMs }), 'LINE_MESSAGE'));
  assert.ok(!has(s.do('TICK', { ms: 1499 }), 'LINE_MESSAGE'));
  assert.ok(has(s.do('TICK', { ms: 1 }), 'LINE_MESSAGE'));
  assert.equal(s.state.chat.filter((m) => m.kind === 'TWIST').length, 2);
});

test('Twist A: ก่อนตัวปลอมมาถึง ปุ่มยังไม่ทำงาน', () => {
  const s = toTwist();
  assert.ok(has(s.do('ADMIT'), 'ACTION_REJECTED'));
  assert.ok(has(s.do('DENY'), 'ACTION_REJECTED'));
});

test('Twist A Case 1: กดเปิดก่อนอ่านแชต → ล็อกปุ่ม สั่น 500ms และบังคับเปิดไลน์', () => {
  for (const wait of [3500, 6100, 7600]) {
    const s = toTwist();
    s.do('TICK', { ms: wait });
    const ev = s.do('ADMIT');
    assert.ok(has(ev, 'DOOR_LOCKED', { shakeMs: 500 }), `wait ${wait}`);
    assert.ok(has(ev, 'FORCE_OPEN_LINE'));
    assert.equal(s.state.chat.filter((m) => m.kind === 'TWIST').length, 2);
    assert.ok(!has(ev, 'SCREEN_BLACK'));
    assert.ok(has(s.do('ADMIT'), 'ACTION_REJECTED', { reason: 'DOOR_LOCKED' }));
    s.do('TICK', { ms: 500 });
    assert.ok(has(s.do('ADMIT'), 'DOOR_LOCKED'), 'ยังไม่อ่านก็ยังล็อก');
  }
});

test('Twist A Case 2: อ่านครบแล้วยังกดเปิด → จอดำ เสียงประตู ฝีเท้า แล้วกลับต้นคิว 4 ซ้ำได้เรื่อยๆ', () => {
  const s = toTwist();
  for (let loop = 0; loop < 3; loop += 1) {
    s.do('TICK', { ms: 8000 });
    s.do('TICK', { ms: 1 });
    s.do('OPEN_LINE');
    assert.equal(s.state.tutorial.twist.messagesRead, true);
    const ev = s.do('ADMIT');
    assert.ok(has(ev, 'SCREEN_BLACK'));
    assert.ok(has(ev, 'SFX', { name: 'door_unlock' }) && has(ev, 'SFX', { name: 'footsteps' }));
    assert.ok(has(s.do('TICK', { ms: 2600 }), 'TWIST_RESET'));
    assert.equal(s.state.tutorial.twist.stage, 'FAREWELL');
    assert.equal(s.state.tutorial.twist.messagesRead, false);
    assert.equal(s.state.chat.filter((m) => m.kind === 'TWIST').length, 0);
    assert.equal(s.state.tutorialDone, false);
    assert.equal(s.state.night, 0);
  }
});

test('Twist A: ไลน์ที่เปิดค้างอยู่ตอนข้อความมาถึง นับว่าอ่านแล้ว', () => {
  const s = toTwist();
  s.do('TICK', { ms: 3500 });
  s.do('OPEN_LINE');
  s.do('TICK', { ms: 4200 });
  assert.equal(s.state.tutorial.twist.messagesRead, true);
});

test('Twist A Case 3: ซูมตรวจได้ทั้งก่อนและหลังอ่านแชต เจอตาไร้จุดแสงและยิ้มค้างเต็มจอ', () => {
  for (const readFirst of [false, true]) {
    const s = toTwist();
    s.do('TICK', { ms: 8000 });
    if (readFirst) { s.do('OPEN_LINE'); s.do('CLOSE_LINE'); }
    for (const [zone, ruleId] of [['eyes', 'anom_dead_eyes'], ['teeth', 'anom_uniform_teeth']]) {
      const hit = s.do('INSPECT_ZONE', { zone }).find((e) => e.type === 'INSPECT_RESULT');
      assert.deepEqual(hit.zoneData, { state: 'ANOMALY', ruleId });
      assert.equal(hit.fullscreen, true);
    }
    assert.equal(s.state.ownerWarnings, 0);
    s.do('CLOSE_INSPECT');
    assert.equal(s.state.phase, 'QUEUE_ACTIVE');
  }
});

test('Twist A Case 4: ปฏิเสธ → มู่ลี่ครึ่งจอ → glass_bang ครั้งเดียว → จอดำ → tutorialDone + คืน 1', () => {
  const s = toTwist();
  s.do('TICK', { ms: 8000 });
  assert.ok(has(s.do('DENY'), 'BLINDS_DOWN', { amount: 0.5 }));
  const events = [];
  for (let i = 0; i < 40 && s.state.night === 0; i += 1) events.push(...s.do('TICK', { ms: 100 }));
  assert.equal(events.filter((e) => e.name === 'glass_bang').length, 1);
  assert.ok(events.findIndex((e) => e.name === 'glass_bang') < events.findIndex((e) => e.type === 'SCREEN_BLACK'));
  assert.ok(has(events, 'NIGHT_TITLE', { night: 1 }));
  assert.equal(s.state.tutorialDone, true);
  assert.equal(s.state.night, 1);
  assert.equal(s.state.phase, 'NIGHT_BRIEFING');
  assert.equal(s.state.tutorial, null);
  assert.equal(s.state.ownerWarnings, 0);
});
