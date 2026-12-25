import test from 'node:test';
import assert from 'node:assert/strict';
import { createPrng } from '../src/core/prng.js';
import { ROOM_IDS } from '../src/core/constants.js';
import { adjacencyMap, breachRoom, isCollapsed, roomChatFields, rotateAway, runMorningTick } from '../src/engine/dormSim.js';
import { atNight, campaign, loadData, perfect, playNight } from './helpers.mjs';

const tick = (state, seed, data) => runMorningTick(state, createPrng(seed), data);
const withRules = (contagion) => { const d = loadData(); Object.assign(d.nightConfig.rules.contagion, contagion); return d; };

function decideOn(night, match, decision) {
  for (let seed = 1; seed < 400; seed += 1) {
    const s = atNight(night, seed);
    s.do('BEGIN_SHIFT');
    const v = s.state.queue.find(match);
    if (!v) continue;
    s.state.queue = [v];
    s.state.queueIndex = 0;
    s.do(decision);
    return { s, room: v.claimedRoom };
  }
  throw new Error('ไม่พบแขก');
}

test('ผัง 8 ห้องและห้องติดกันถูกต้องและสมมาตร', () => {
  assert.equal(ROOM_IDS.length, 8);
  assert.deepEqual(adjacencyMap['202'], { horizontal: ['201'], vertical: ['102', '302'] });
  assert.deepEqual(adjacencyMap['401'], { horizontal: ['402'], vertical: ['301'] });
  for (const id of ROOM_IDS) for (const k of ['horizontal', 'vertical']) {
    for (const n of adjacencyMap[id][k]) assert.ok(adjacencyMap[n][k].includes(id));
  }
});

test('เริ่มเกม: มีคนอยู่ครบทุกห้อง', () => {
  const { rooms } = campaign(1).state;
  assert.ok(ROOM_IDS.every((id) => rooms[id].status === 'SAFE'));
});

test('ปล่อยลูกบ้านปลอมหรือเพื่อนปลอม → BREACHED ทันที', () => {
  for (const [night, type] of [[1, 'RESIDENT'], [8, 'OVERNIGHT_GUEST']]) {
    const { s, room } = decideOn(night, (v) => v.isMimic && v.guestType === type, 'ADMIT');
    assert.equal(s.state.rooms[room].status, 'BREACHED');
    assert.equal(s.state.rooms[room].breachNight, night);
  }
});

test('ปล่อยไรเดอร์ปลอม → BREACHED ตอน Morning Tick', () => {
  const { s, room } = decideOn(4, (v) => v.isMimic && v.guestType === 'RIDER', 'ADMIT');
  assert.notEqual(s.state.rooms[room].status, 'BREACHED');
  s.do('NEXT_VISITOR');
  assert.equal(s.state.phase, 'MORNING_REPORT');
  assert.equal(s.state.rooms[room].status, 'BREACHED');
  assert.equal(s.state.pendingBreaches.length, 0);
});

test('ไล่คนจริงทุกประเภท +1 ใบเตือน ไล่ตัวปลอมไม่เสีย', () => {
  for (const [night, type] of [[1, 'RESIDENT'], [4, 'RIDER'], [8, 'OVERNIGHT_GUEST']]) {
    const real = decideOn(night, (v) => !v.isMimic && v.guestType === type, 'DENY').s.state;
    assert.equal(real.ownerWarnings, 1);
    const fake = decideOn(night, (v) => v.isMimic && v.guestType === type, 'DENY').s.state;
    assert.equal(fake.ownerWarnings, 0);
    assert.ok(Object.values(fake.rooms).every((r) => r.status !== 'BREACHED'));
  }
});

test('ห้อง AWAY กลับมาเมื่อครบกำหนด', () => {
  const data = loadData();
  const { state } = campaign(1);
  Object.assign(state, { night: 3 });
  Object.assign(state.rooms['101'], { status: 'AWAY', registryStatus: 'AWAY', awayUntilNight: 4 });
  Object.assign(state.rooms['102'], { status: 'AWAY', registryStatus: 'AWAY', awayUntilNight: 5 });
  tick(state, 1, data);
  assert.equal(state.rooms['101'].status, 'SAFE');
  assert.equal(state.rooms['101'].registryStatus, 'SAFE');
  assert.equal(state.rooms['102'].status, 'AWAY');
});

test('AWAY หมุนเวียนตั้งแต่คืน 3 และไม่เกินโควตา', () => {
  let total = 0;
  for (let seed = 1; seed <= 40; seed += 1) {
    const s = atNight(3, seed);
    rotateAway(s.state, s.machine.nightConfigFor(1), createPrng(seed));
    assert.equal(ROOM_IDS.filter((id) => s.state.rooms[id].status === 'AWAY').length, 0);
    rotateAway(s.state, s.machine.nightConfigFor(3), createPrng(seed));
    const away = ROOM_IDS.filter((id) => s.state.rooms[id].status === 'AWAY');
    assert.ok(away.length <= 1 && away.every((id) => s.state.rooms[id].awayUntilNight > 3));
    total += away.length;
  }
  assert.ok(total > 0);
});

test('ห้อง BREACHED สร้างเบาะแสจากห้อง SAFE ข้างเคียง', () => {
  const data = loadData();
  for (let seed = 1; seed <= 30; seed += 1) {
    const { state } = campaign(seed);
    breachRoom(state, '202');
    const hint = tick(state, seed, data).messages.find((m) => m.kind === 'CREEPY_HINT');
    assert.ok(['201', '102', '302'].includes(hint.room));
  }
});

test('ลุกลามเป็น SILENCED หลังโดนเจาะครบ 2 คืนเท่านั้น', () => {
  const data = withRules({ chance: 1 });
  for (const [night, expected] of [[3, 0], [4, 0], [5, 1], [6, 1]]) {
    const { state } = campaign(1);
    state.night = 3;
    breachRoom(state, '202');
    state.night = night;
    assert.equal(tick(state, 9, data).silencedRooms.length, expected, `คืน ${night}`);
  }
});

test('ลุกลามได้ทั้งห้องตัวเองและห้องข้างเคียง', () => {
  const run = (selfWeight) => {
    const { state } = campaign(1);
    breachRoom(state, '202');
    state.night = 5;
    return { state, out: tick(state, 4, withRules({ chance: 1, selfWeight })) };
  };
  const self = run(1);
  assert.deepEqual(self.out.silencedRooms, ['202']);
  const near = run(0);
  assert.ok(['201', '102', '302'].includes(near.out.silencedRooms[0]));
  assert.equal(near.state.rooms['202'].status, 'BREACHED');
  assert.ok(near.out.messages.some((m) => m.kind === 'SILENCED_NOTICE'));
});

test('ห้องที่โดนยึดติดธงและเปลี่ยนโทนแชตเป็นสุภาพเกินเหตุ', () => {
  const data = loadData();
  const { state } = campaign(1);
  const rng = createPrng(1);
  assert.notEqual(roomChatFields(state, '202', rng, data).style, 'TOO_POLITE');
  breachRoom(state, '202');
  assert.equal(state.rooms['202'].chatCompromised, false, 'มีผลคืนถัดไป');
  tick(state, 1, data);
  assert.equal(state.rooms['202'].chatCompromised, true);
  assert.equal(roomChatFields(state, '202', rng, data).style, 'TOO_POLITE');
});

test('ข้อความซ้ำประโยคเดิมช่วงตี 3 จากห้องที่โดนยึด (คืน 6+)', () => {
  const s = atNight(7, 2);
  Object.assign(s.state.rooms['202'], { status: 'BREACHED', breachNight: 6, chatCompromised: true });
  s.do('BEGIN_SHIFT');
  while (s.state.phase === 'QUEUE_ACTIVE') { s.do(s.visitor.isMimic ? 'DENY' : 'ADMIT'); s.do('NEXT_VISITOR'); }
  const repeat = s.state.chat.filter((m) => m.kind === 'REPEAT');
  assert.equal(repeat.length, 2);
  assert.equal(repeat[0].text, repeat[1].text);
  assert.ok(repeat[0].time >= '03:00');
});

test('หอล่ม: เสียรวม 4 ห้องเท่านั้น เสียทั้งชั้น (2 ห้อง) ยังเล่นต่อได้', () => {
  const { rules } = loadData().nightConfig;
  const { state } = campaign(1);
  for (const id of ['201', '202', '301']) breachRoom(state, id);
  assert.equal(isCollapsed(state.rooms, rules), false);
  breachRoom(state, '402');
  assert.equal(isCollapsed(state.rooms, rules), true);
});

test('สมุดทะเบียนไม่เฉลยห้องที่โดนเจาะ', () => {
  const { state } = campaign(1);
  breachRoom(state, '202');
  assert.equal(state.rooms['202'].registryStatus, 'SAFE');
});

test('ห้องที่ไม่อยู่แล้วโดนเจาะ: สมุดทะเบียนยังหมดเวลาตามปกติ ไม่เฉลยว่าห้องเสีย', () => {
  const data = loadData();
  const s = campaign(5).state;
  s.night = 4;
  Object.assign(s.rooms['302'], { status: 'AWAY', registryStatus: 'AWAY', awayUntilNight: 5 });
  breachRoom(s, '302');
  assert.equal(s.rooms['302'].awayUntilNight, 5);
  runMorningTick(s, createPrng(5), data);
  assert.equal(s.rooms['302'].status, 'BREACHED');
  assert.equal(s.rooms['302'].registryStatus, 'SAFE');
});

test('carryUnjustifiedAcrossNights: false ล้างยอดตรวจพร่ำเพรื่อเมื่อขึ้นคืนใหม่ (ค่าเริ่มต้นนับต่อ)', () => {
  for (const carry of [true, false]) {
    const data = loadData();
    data.nightConfig.rules.carryUnjustifiedAcrossNights = carry;
    const s = campaign(5, data);
    playNight(s, perfect);
    s.state.unjustifiedChecks = 1;
    s.do('NEXT_NIGHT');
    assert.equal(s.state.night, 2);
    assert.equal(s.state.unjustifiedChecks, carry ? 1 : 0);
  }
});
