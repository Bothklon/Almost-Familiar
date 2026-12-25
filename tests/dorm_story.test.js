import test from 'node:test';
import assert from 'node:assert/strict';
import { ROOM_IDS } from '../src/core/constants.js';
import { deepClone, hasMovedOut, sanitizeState, validateData } from '../src/core/state.js';
import { byteLength, serializeState } from '../src/core/storage.js';
import { compareDocuments } from '../src/engine/inspector.js';
import { survivors, validateStory } from '../src/engine/story.js';
import { atNight, campaign, createSession, has, loadData, loadThai, perfect, playNight, playUntilEnding } from './helpers.mjs';

const thai = loadThai();
const { roster, story } = thai;
const byId = new Map(roster.residents.map((r) => [r.id, r]));
const cast = (s) => ROOM_IDS.map((room) => s.state.cast[room]);
const last = (s) => s.state.queue.at(-1);
/** ไปยืนหน้าคนสุดท้ายของคืน 15 */
function meetDouble(note) {
  const s = atNight(15, 3, thai);
  s.state.guardNote = note;
  s.do('BEGIN_SHIFT');
  while (!s.visitor.isGuardDouble) { s.do(perfect(s.visitor)); s.do('NEXT_VISITOR'); }
  return s;
}

test('22 คน: ลูกบ้าน 16 คน ห้องละ 2 ไรเดอร์ 3 แขก 3 และข้อมูลไทยผ่านการตรวจ', () => {
  for (const data of [thai, loadData()]) {
    assert.deepEqual(validateData(data), []);
    const { residents, riders, overnightGuests } = data.roster;
    assert.deepEqual([residents.length, riders.length, overnightGuests.length], [16, 3, 3]);
    for (const room of ROOM_IDS) assert.equal(residents.filter((r) => r.room === room).length, 2);
  }
  assert.deepEqual(validateStory(story, roster, 15), []);
  const everyone = [...roster.residents, ...roster.riders, ...roster.overnightGuests];
  assert.equal(new Set(everyone.map((p) => p.svgLayers.hero)).size, 22);
});

const livingIds = (s) => s.machine.dataFor(s.state).roster.residents.filter((r) => !hasMovedOut(r)).map((r) => r.id);

test('รอบใหม่สุ่มคนแยกทีละห้อง คงเดิมตลอดรอบ และ seed เดิมได้ชุดเดิม', () => {
  const s = campaign(4, thai);
  const sets = new Set();
  const seen = new Set();
  for (let seed = 1; seed <= 300; seed += 1) {
    s.do('START_NIGHT_ONE', { seed });
    cast(s).forEach((id, i) => { assert.equal(byId.get(id).room, ROOM_IDS[i]); seen.add(id); });
    sets.add(cast(s).join());
  }
  assert.equal(seen.size, 16);
  assert.ok(sets.size > 100, `ได้แค่ ${sets.size} ชุด`);
  const before = [cast(s), s.state.pairRooms];
  playUntilEnding(s, perfect);
  assert.deepEqual([cast(s), s.state.pairRooms], before);
  s.do('START_NIGHT_ONE', { seed: 300 });
  assert.deepEqual([cast(s), s.state.pairRooms], before);
});

test('คืน 0 ได้คนตามบทแม้เล่นรอบที่สอง และอยู่ต่อถึงคืน 1', () => {
  const s = campaign(1, thai);
  for (let i = 0; i < 2; i += 1) {
    s.do('START_NEW_GAME', { seed: i + 1 });
    for (const q of thai.night0.queues) assert.equal(s.state.cast[byId.get(q.residentRefId).room], q.residentRefId);
    const before = cast(s);
    for (const d of ['ADMIT', 'ADMIT', 'DENY']) { s.do(d); s.do('NEXT_VISITOR'); }
    for (let t = 0; t < 2000 && s.state.phase !== 'NIGHT_BRIEFING'; t += 1) { s.do('TICK', { ms: 100 }); if (t === 200) s.do('DENY'); }
    assert.equal(s.state.night, 1);
    assert.deepEqual(cast(s), before);
  }
});

test('คนที่ย้ายออกแล้วมาเคาะ = ตัวปลอมเสมอ และสมุดทะเบียนจับได้', () => {
  let seen = 0;
  for (let night = 1; night <= 15; night += 1) for (let seed = 1; seed <= 20; seed += 1) {
    const s = atNight(night, seed, thai);
    const living = livingIds(s);
    s.state.guardNote = 'blank';
    s.do('BEGIN_SHIFT');
    const now = s.machine.dataFor(s.state).roster;
    for (const v of s.state.queue.filter((x) => x.guestType === 'RESIDENT' && !x.isGuardDouble)) {
      if (living.includes(v.personId)) continue;
      seen += 1;
      assert.ok(v.isMimic);
      assert.ok(compareDocuments(v, s.state, now).some((i) => i.field === 'MOVED_OUT'));
    }
  }
  assert.ok(seen > 20, `${seen}`);
});

test('ข้อมูลไทย: ตัวปลอมทุกตัวมีจุดจับผิดที่ผู้เล่นหาเจอ คนจริงเอกสารตรงเสมอ', () => {
  for (let night = 1; night <= 20; night += 1) for (let seed = 1; seed <= 25; seed += 1) {
    const s = atNight(night, seed, thai);
    s.state.guardNote = 'blank';
    s.do('BEGIN_SHIFT');
    const now = s.machine.dataFor(s.state).roster;
    for (const v of s.state.queue) {
      const zones = Object.values(v.physicalZones);
      if (v.isMimic) assert.ok(zones.some((z) => z.state === 'ANOMALY'), v.queueId);
      else assert.deepEqual(compareDocuments(v, s.state, now).filter((i) => i.doc !== 'registry'), [], v.queueId);
      if (v.isMimic && !v.isGuardDouble) {
        assert.ok(compareDocuments(v, s.state, now).length || v.lineContradiction || v.dialogueNodes.some((n) => n.isAnomalous), v.queueId);
      }
    }
  }
});

test('บทพูดไม่ซ้ำจนกว่าจะหมดคลัง', () => {
  const s = campaign(7, thai);
  const heard = {};
  playUntilEnding(s, perfect, { onVisitor: (v, x) => {
    for (const { id } of v.dialogueNodes.slice(0, 2)) x.do('ASK', { questionId: id });
    for (const n of x.visitor.dialogueNodes.filter((d) => d.asked && d.lineKey)) {
      const pool = byId.get(v.personId)?.quirkProfile.repliesByQuestion?.[n.id]?.[n.isAnomalous ? 'mimic' : 'normal'];
      const list = (heard[n.lineKey] ??= []);
      if (pool && list.length < pool.length) assert.ok(!list.includes(n.lineIndex), n.lineKey);
      list.push(n.lineIndex);
    }
  } });
  assert.ok(Object.values(heard).some((l) => l.length > 1));
});

test('คำถามเรื่องส่วนตัว: ฟังจากตัวจริงแล้วหายไปจนถึงช่วงถัดไป ตัวปลอมก็มีปุ่มเดียวกัน', () => {
  const kinds = { true: 0, false: 0 };
  for (let seed = 1; seed <= 40; seed += 1) {
    const s = atNight(1, seed, thai);
    s.do('BEGIN_SHIFT');
    for (const v of s.state.queue) { assert.ok(v.dialogueNodes.some((n) => n.id === 'q_story')); kinds[v.isMimic] += 1; }
    const i = s.state.queue.findIndex((v) => !v.isMimic);
    s.state.queueIndex = i;
    const { personId } = s.visitor;
    const act = story.arcs[personId].acts[0];
    assert.ok(has(s.do('ASK', { questionId: 'q_story' }), 'DIALOGUE_REPLY'));
    assert.equal(s.visitor.dialogueNodes.find((n) => n.id === 'q_story').reply, act.talk);
    const again = (night) => {
      const t = createSession({ data: thai, state: { ...deepClone(s.state), phase: 'NIGHT_BRIEFING', night } });
      t.do('BEGIN_SHIFT');
      return t.state.queue.find((v) => v.personId === personId)?.dialogueNodes.some((n) => n.id === 'q_story');
    };
    assert.notEqual(again(2), true);
    assert.notEqual(again(6), false);
  }
  assert.ok(kinds.true && kinds.false);
});

test('เนื้อเรื่องครบ 15 คืน: ข้อความเปิด ข้อความกลางกะ และบทปิดตอนเช้า', () => {
  const s = campaign(2, thai);
  for (const night of story.nights) {
    assert.equal(s.state.night, night.night);
    s.do('WRITE_NOTE', { id: 'chair' });
    playNight(s, perfect);
    const texts = s.state.chat.map((m) => m.text);
    for (const m of night.messages) assert.ok(texts.includes(m.text), `คืน ${night.night}`);
    if (night.night === 13) assert.ok(texts.includes(story.choice.options.find((o) => o.id === 'chair').night13));
    assert.ok(s.state.morning.messages.some((m) => m.text === night.morning));
    s.do('NEXT_NIGHT');
  }
  assert.equal(s.state.ending, 'ENDING_PERFECT');
  assert.ok(survivors(s.state, s.machine.dataFor(s.state).roster, story).length === 16); // 8 คน + รูมเมต 2 + ไรเดอร์ 3 + แขก 3
});

test('คืน 10 ต้องเขียนโน้ตก่อนเข้ากะ และเซฟจำไว้', () => {
  const s = atNight(10, 1, thai);
  assert.ok(has(s.do('BEGIN_SHIFT'), 'ACTION_REJECTED', { reason: 'NOTE_PENDING' }));
  assert.ok(has(s.do('WRITE_NOTE', { id: 'x' }), 'ACTION_REJECTED', { reason: 'BAD_NOTE' }));
  assert.ok(has(s.do('WRITE_NOTE', { id: 'pole' }), 'SAVE_REQUESTED'));
  assert.ok(has(s.do('WRITE_NOTE', { id: 'keys' }), 'ACTION_REJECTED'));
  const back = sanitizeState(JSON.parse(JSON.stringify(s.state)), roster);
  assert.equal(back.guardNote, 'pole');
  assert.deepEqual(back.cast, s.state.cast);
  s.do('BEGIN_SHIFT');
  assert.equal(s.state.phase, 'QUEUE_ACTIVE');
});

test('คืน 15 คนสุดท้ายหน้าเหมือนเรา: ถามถึงโน้ตที่เขียน ไล่แล้วรอด เปิดให้แล้วถูกแทนที่', () => {
  for (const option of [...story.choice.options, { ...story.choice.options.at(-1), id: null }]) {
    const s = meetDouble(option.id);
    assert.equal(s.visitor, last(s));
    s.do('ASK', { questionId: 'q_note' });
    assert.equal(s.visitor.dialogueNodes[0].reply, option.doubleReply);
    s.do('INSPECT_ZONE', { zone: 'eyes' });
    s.do('CLOSE_INSPECT');
    assert.equal(s.state.ownerWarnings, 0);
    const out = createSession({ data: thai, state: s.state });
    assert.ok(has(out.do('DENY'), 'COUNTER_REACTION', { text: story.choice.double.denied }));
    out.do('NEXT_VISITOR');
    assert.equal(out.state.morning.ending, 'ENDING_PERFECT');
    s.do('ADMIT');
    s.do('NEXT_VISITOR');
    assert.equal(s.state.morning.ending, 'BAD_END_FIRED');
    assert.equal(s.state.campaignCleared, false);
  }
});

test('เซฟเก่า 16 ห้องหรือ id ผิดโหลดได้ และเซฟหลังเล่นหลายรอบไม่เกิน 60,000 bytes', () => {
  const s = campaign(4, thai);
  for (let run = 0; run < 6; run += 1) {
    playUntilEnding(s, perfect, { onVisitor: (v, x) => v.dialogueNodes.slice(0, 2).forEach((n) => x.do('ASK', { questionId: n.id })) });
    s.do('START_NIGHT_ONE', { seed: run + 20 });
  }
  assert.ok(byteLength(serializeState(s.state)) < 60000);
  const old = { ...deepClone(s.state), night: 12, cast: { 101: 'res_102', 102: 'res_102_c', 303: 'res_303' }, guardNote: 5 };
  old.rooms = { ...old.rooms, 303: { status: 'BREACHED' }, 404: { status: 'VACANT' } };
  const fixed = createSession({ data: thai, state: sanitizeState(old, roster) });
  assert.deepEqual(Object.keys(fixed.state.rooms).sort(), ROOM_IDS);
  assert.equal(fixed.state.guardNote, null);
  fixed.do('CONTINUE');
  assert.equal(playUntilEnding(fixed, perfect), 'ENDING_PERFECT');
});
