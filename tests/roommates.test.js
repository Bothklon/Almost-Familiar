import test from 'node:test';
import assert from 'node:assert/strict';
import { deepClone, hasMovedOut, sanitizeState, validateData } from '../src/core/state.js';
import { isOpen } from '../src/engine/lines.js';
import { roommateOf, validateRoommates } from '../src/engine/roommate.js';
import { compareDocuments } from '../src/engine/inspector.js';
import { loreLines, survivors, validateStory } from '../src/engine/story.js';
import { atNight, campaign, createSession, has, loadThai, perfect, playNight, playUntilEnding } from './helpers.mjs';

/** บททดสอบที่บอกชนิดคำตอบตรง ๆ */
const KINDS = ['out', 'home', 'mistaken', 'unsure', 'mimic'];
const thai = loadThai();
thai.roommates.noReply = ['noReply'];
for (const r of thai.roster.residents) Object.assign(r.quirkProfile.roommate, Object.fromEntries(KINDS.map((k) => [k, [k]])));
const now = (s) => s.machine.dataFor(s.state).roster;
const living = (s, room) => now(s).residents.filter((r) => r.room === room && !hasMovedOut(r));
const mateNow = (s) => roommateOf(s.state, s.visitor, now(s));
const tune = (pairs) => { const d = deepClone(thai); Object.assign(d.nightConfig.rules.pairs, pairs); return d; };
const honest = tune({ unsureChance: 0, wrongChance: 0, guessChance: 0 });

function ask(s) {
  const events = s.do('ASK_ROOMMATE');
  assert.ok(!has(events, 'ACTION_REJECTED'));
  return s.state.chat.at(-1);
}

/** เดินทุกคิวของคืน เรียก fn เฉพาะคิวที่มีรูมเมตให้ถาม คืนจำนวนที่ถาม */
function eachPairVisitor(data, night, seeds, fn) {
  let asked = 0;
  for (let seed = 1; seed <= seeds; seed += 1) {
    const s = atNight(night, seed, data);
    s.state.guardNote = 'blank';
    playNight(s, perfect, () => { if (mateNow(s)) { asked += 1; fn(s); } });
  }
  return asked;
}

test('คืน 1-5 ห้องละคน คืน 6 ได้รูมเมต 2 ห้อง รวม 10 คน และป้าแต๋วบอก', () => {
  for (let seed = 1; seed <= 10; seed += 1) {
    const s = campaign(seed, thai);
    assert.equal(s.state.pairRooms.length, 2);
    for (let night = 1; night <= 7; night += 1) {
      const people = now(s).residents.filter((r) => !hasMovedOut(r));
      assert.equal(people.length, night < 6 ? 8 : 10, `คืน ${night}`);
      for (const room of s.state.pairRooms) assert.equal(living(s, room).length, night < 6 ? 1 : 2);
      assert.equal(s.state.chat.filter((m) => m.from === 'ป้าแต๋ว' && thai.roommates.nights.some((n) => n.text === m.text)).length, [5, 6].includes(night) ? 1 : 0);
      playNight(s, perfect);
      s.do('NEXT_NIGHT');
    }
  }
});

test('ห้องคู่สุ่มทั่วทุกห้อง และ rooms: 0 ปิดระบบได้', () => {
  const s = campaign(1, thai);
  const rooms = new Set();
  for (let seed = 1; seed <= 80; seed += 1) { s.do('START_NIGHT_ONE', { seed }); s.state.pairRooms.forEach((r) => rooms.add(r)); }
  assert.equal(rooms.size, 8);
  const off = atNight(9, 1, tune({ rooms: 0 }));
  assert.equal(now(off).residents.filter((r) => !hasMovedOut(r)).length, 8);
});

test('บท "คนเก่า" เงียบเฉพาะห้องคู่ตั้งแต่อยู่ด้วยกัน', () => {
  for (const night of [5, 7]) {
    const s = atNight(night, 2, thai);
    for (const r of now(s).residents.filter((p) => !hasMovedOut(p))) {
      const line = r.quirkProfile.chatLines.find((l) => l.former);
      assert.ok(line, r.id);
      assert.equal(isOpen(line, night), !(night >= 6 && s.state.pairRooms.includes(r.room)), r.id);
    }
  }
});

test('รูมเมตตัวจริงที่ไม่พลาด: คนจริงยังไม่กลับ ตัวปลอมโดนบอกว่าเจ้าตัวอยู่ในห้อง', () => {
  const seen = { out: 0, home: 0, '(noReply)': 0 };
  const count = eachPairVisitor(honest, 12, 150, (s) => {
    const v = s.visitor;
    const mate = mateNow(s);
    const { text: kind, from, room } = ask(s);
    const { displayName } = now(s).residents.find((r) => r.id === v.residentRefId);
    seen[kind] += 1;
    assert.equal(from, mate.displayName);
    assert.equal(room, v.claimedRoom);
    assert.notEqual(displayName, mate.displayName);
    assert.ok(s.state.chat.at(-2).text.startsWith(displayName));
    if (kind === 'home') assert.ok(v.isMimic, 'บอกว่าอยู่ในห้องแล้ว ต้องเป็นตัวปลอม');
    if (kind === 'out' && v.isMimic) assert.ok(v.isDoubleKnock, 'ตัวจริงอยู่ข้างนอกได้เฉพาะคืนที่มาสองคน');
  });
  assert.ok(count > 100 && Object.values(seen).every((n) => n > 0), JSON.stringify(seen));
});

test('รูมเมตตัวจริงไม่แน่ใจหรือจำผิดได้บ้าง ตามอัตราใน night_config', () => {
  const tally = Object.fromEntries([true, false].map((k) => [k, { out: 0, home: 0, mistaken: 0, unsure: 0, '(noReply)': 0 }]));
  eachPairVisitor(thai, 8, 500, (s) => { tally[s.visitor.isMimic][ask(s).text] += 1; });
  const rate = (t, k) => t[k] / (t.out + t.home + t.mistaken + t.unsure);
  assert.ok(tally.false.home === 0 && rate(tally.false, 'mistaken') > 0.03 && rate(tally.false, 'mistaken') < 0.14, JSON.stringify(tally));
  assert.ok(rate(tally.true, 'out') > 0.03 && rate(tally.true, 'out') < 0.14, JSON.stringify(tally));
  assert.ok(rate(tally.true, 'home') > 0.4 && tally.true.mistaken > tally.false.mistaken / 4, JSON.stringify(tally));
});

test('ห้องโดนสวมรอยแล้ว รูมเมตชมให้ทุกคน และทั้งห้องนับเสีย 1 ห้อง', () => {
  let asked = 0;
  for (let seed = 1; seed <= 200; seed += 1) {
    const s = atNight(12, seed, honest);
    for (const room of s.state.pairRooms) Object.assign(s.state.rooms[room], { status: 'BREACHED', breachNight: 12 });
    playNight(s, perfect, () => { if (mateNow(s)) { asked += 1; assert.equal(ask(s).text, 'mimic'); } });
    assert.equal(s.state.morning.compromised, 2);
  }
  assert.ok(asked > 10);
});

test('ปุ่มถามไม่เฉลย: ขึ้นกับสิ่งที่สมุดหอบอกเท่านั้น และถามได้ครั้งเดียว', () => {
  eachPairVisitor(thai, 9, 40, (s) => {
    const v = s.visitor;
    assert.equal(living(s, v.claimedRoom).length, 2);
    const flipped = createSession({ data: thai, state: deepClone(s.state) });
    flipped.visitor.isMimic = !v.isMimic;
    flipped.state.rooms[v.claimedRoom].status = 'BREACHED';
    assert.equal(mateNow(flipped)?.id, mateNow(s).id);
    ask(s);
    assert.equal(s.state.ownerWarnings, 0);
    assert.ok(has(s.do('ASK_ROOMMATE'), 'ACTION_REJECTED', { reason: 'ALREADY_ASKED' }));
  });
  for (const night of [3, 9]) for (let seed = 1; seed <= 20; seed += 1) {
    const s = atNight(night, seed, thai);
    playNight(s, perfect, () => {
      if (night === 3) assert.equal(mateNow(s), null);
      if (!mateNow(s)) assert.ok(has(s.do('ASK_ROOMMATE'), 'ACTION_REJECTED', { reason: 'NO_ROOMMATE' }));
    });
  }
});

test('ตัวปลอมในห้องคู่ยังจับได้เองโดยไม่ต้องถามรูมเมต', () => {
  const count = eachPairVisitor(thai, 13, 200, (s) => {
    const v = s.visitor;
    if (!v.isMimic) return;
    const early = compareDocuments(v, s.state, now(s)).length > 0 || v.dialogueNodes.some((n) => n.isAnomalous) || Boolean(v.lineContradiction);
    assert.ok(early);
    assert.ok(Object.values(v.physicalZones).some((z) => z.state === 'ANOMALY'));
  });
  assert.ok(count > 100);
});

test('เซฟ: ห้องคู่อยู่ครบ ส่วนเซฟเก่าหรือค่าพังเล่นต่อแบบห้องละคนจนจบ', () => {
  const s = atNight(8, 3, thai);
  const raw = JSON.parse(JSON.stringify(s.state));
  assert.deepEqual(sanitizeState(raw, thai.roster).pairRooms, s.state.pairRooms);
  assert.deepEqual(sanitizeState({ ...raw, pairRooms: ['999', 5, '101', '101'] }, thai.roster).pairRooms, ['101']);
  for (const pairRooms of [undefined, null, 'x', {}]) {
    const old = createSession({ data: thai, state: sanitizeState({ ...raw, pairRooms }, thai.roster) });
    assert.deepEqual(old.state.pairRooms, []);
    assert.deepEqual(old.state.cast, s.state.cast);
    old.do('CONTINUE');
    assert.equal(playUntilEnding(old, perfect), 'ENDING_PERFECT');
  }
});

test('Endless มีห้องคู่ตั้งแต่กะแรก และข้อมูลไทยจริงผ่านการตรวจ', () => {
  const s = createSession({ data: thai });
  s.state.campaignCleared = true;
  s.do('START_ENDLESS', { seed: 2 });
  assert.equal(now(s).residents.filter((r) => !hasMovedOut(r)).length, 10);
  assert.ok(s.state.chat.some((m) => m.from === 'ป้าแต๋ว'));
  const real = loadThai();
  assert.deepEqual([...validateData(real), ...validateStory(real.story, real.roster, 15), ...validateRoommates(real.roommates, real.roster)], []);
  assert.ok(validateRoommates({ ...real.roommates, residents: {} }, real.roster).length > 100);
});

const real = loadThai();
const { pairs: scripts, residents: lines } = real.roommates;

test('บทจริง: คำทักคืน 6 และเรื่องของคู่เล่าช่วงละครั้ง เฉพาะห้องคู่', () => {
  for (let seed = 1; seed <= 8; seed += 1) {
    const s = campaign(seed, real);
    const heard = [];
    for (let night = 1; night <= 15; night += 1) {
      if (night === 13) s.do('WRITE_NOTE', { id: 'keys' });
      s.do('WRITE_NOTE', { id: 'keys' });
      playNight(s, perfect);
      heard.push(...s.state.chat.map((m) => m.text));
      if (night < 15) s.do('NEXT_NIGHT');
    }
    for (const [room, { beats }] of Object.entries(scripts)) {
      const told = beats.filter((b) => heard.includes(b.messages[0].text)).length;
      assert.ok(s.state.pairRooms.includes(room) ? told >= 1 : told === 0, `${room}: ${told}`);
    }
    for (const room of s.state.pairRooms) assert.equal(heard.filter((t) => t === lines[s.state.cast[room]].moveIn).length, 1);
    const chat = new Set(Object.values(lines).filter((l) => !s.state.pairRooms.includes(l.room)).flatMap((l) => l.chat));
    assert.ok(!heard.some((t) => chat.has(t)), 'ห้องเดี่ยวต้องไม่พูดถึงรูมเมต');
    const { roster } = s.machine.dataFor(s.state);
    const after = survivors(s.state, roster, real.story, real.roommates).filter((p) => p.title && scripts[p.room]?.title === p.name);
    assert.deepEqual(after.map((p) => p.room), s.state.pairRooms);
    assert.ok(loreLines(s.state, real.story, real.roommates).includes(real.roommates.loreReplace.text));
    assert.deepEqual(loreLines({ pairRooms: [] }, real.story, real.roommates), real.story.lore);
  }
});

test('บทจริง: คำถามหน้าป้อมเรื่องรูมเมตมีเฉพาะห้องคู่ ตอบตามว่าเป็นตัวจริงหรือปลอม', () => {
  const kinds = { normal: 0, mimic: 0 };
  for (const night of [4, 8, 12]) for (let seed = 1; seed <= 60; seed += 1) {
    const s = atNight(night, seed, real);
    playNight(s, perfect, (v) => {
      const node = v.dialogueNodes.find((n) => n.id === 'q_roommate');
      const paired = now(s).residents.find((r) => r.id === v.personId)?.quirkProfile.paired;
      assert.equal(Boolean(node), Boolean(paired));
      if (!node) return;
      assert.equal(node.prompt, real.roommates.prompts.door);
      assert.ok(lines[v.personId][node.isAnomalous ? 'doorMimicTalk' : 'doorTalk'].includes(node.reply));
      assert.ok(v.isMimic || !node.isAnomalous);
      kinds[node.isAnomalous ? 'mimic' : 'normal'] += 1;
    });
  }
  assert.ok(kinds.normal > 20 && kinds.mimic > 10, JSON.stringify(kinds));
});

test('บทจริง: เช้าแรกหลังห้องคู่โดนสวมรอย คนที่เหลือเริ่มสงสัย แล้วเงียบไปเมื่อห้องหาย', () => {
  let suspected = 0;
  let missing = 0;
  for (let seed = 1; seed <= 60; seed += 1) {
    const s = atNight(8, seed, real);
    let taken = null;
    playNight(s, (v) => {
      if (!taken && v.isMimic && v.guestType === 'RESIDENT' && mateNow(s)) { taken = v; return 'ADMIT'; }
      return perfect(v);
    });
    if (!taken) continue;
    suspected += 1;
    const mate = lines[taken.personId].roommate;
    assert.ok(s.state.morning.messages.some((m) => lines[mate].suspicious.includes(m.text)));
    for (let i = 0; i < 4 && s.state.phase === 'MORNING_REPORT'; i += 1) {
      s.do('NEXT_NIGHT');
      if (s.state.phase === 'ENDING') break;
      s.do('WRITE_NOTE', { id: 'keys' });
      playNight(s, perfect);
      const { silencedRooms, messages } = s.state.morning;
      assert.ok(!messages.some((m) => lines[mate].suspicious.includes(m.text)));
      if (silencedRooms.includes(taken.claimedRoom)) {
        missing += 1;
        assert.ok(messages.some((m) => m.room === taken.claimedRoom && [mate, taken.personId].some((id) => lines[id].missing === m.text)));
      }
    }
  }
  assert.ok(suspected > 5 && missing > 0, `${suspected}/${missing}`);
});
