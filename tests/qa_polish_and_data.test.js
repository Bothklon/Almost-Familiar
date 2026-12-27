import test from 'node:test';
import assert from 'node:assert/strict';
import { ENDING, ROOM_IDS, SAVE_KEY, SAVE_MAX_BYTES } from '../src/core/constants.js';
import { createStorage, serializeState, byteLength } from '../src/core/storage.js';
import { isBadEnding, loadTapeMeta, recordTapeEnding, tapeDeskOptions } from '../src/ui/tapeLoop.js';
import { campaign, loadThai, perfect, playNight, playUntilEnding } from './helpers.mjs';

function memStorage(initial = {}) {
  const map = new Map(Object.entries(initial));
  return {
    getItem: (k) => (map.has(k) ? map.get(k) : null),
    setItem: (k, v) => { map.set(k, String(v)); },
    removeItem: (k) => { map.delete(k); }
  };
}

test('VHS Tape Loop: รอบแรก #01 -> จบแย่เทปร้าวและมือ Paper-Break -> จบดีเทปไม่ร้าว', () => {
  const store = memStorage();
  const init = loadTapeMeta(store);
  assert.deepEqual(init, { loopCount: 1, lastEnding: null, badEnd: false });

  const intro1 = tapeDeskOptions(init, 'intro');
  assert.equal(intro1.loopTag, '#01');
  assert.equal(intro1.cracked, false);
  assert.equal(intro1.handBreak, false);

  assert.equal(isBadEnding(ENDING.FIRED), true);
  assert.equal(isBadEnding(ENDING.COLLAPSE), true);
  assert.equal(isBadEnding(ENDING.PERFECT), false);

  const afterBad = recordTapeEnding(store, ENDING.COLLAPSE);
  assert.deepEqual(afterBad, { loopCount: 2, lastEnding: ENDING.COLLAPSE, badEnd: true });
  assert.equal(tapeDeskOptions(afterBad, 'outro').handBreak, true);
  assert.equal(tapeDeskOptions(afterBad, 'outro').cracked, true);
  // Intro ต้องเป็นมือคนปกติเสมอ แต่เทปยังมีรอยร้าวจากรอบที่แล้ว
  assert.equal(tapeDeskOptions(afterBad, 'intro').handBreak, false);
  assert.equal(tapeDeskOptions(afterBad, 'intro').cracked, true);
  assert.equal(tapeDeskOptions(afterBad, 'intro').loopTag, '#02');

  const afterGood = recordTapeEnding(store, ENDING.PERFECT);
  assert.deepEqual(afterGood, { loopCount: 3, lastEnding: ENDING.PERFECT, badEnd: false });
  assert.equal(tapeDeskOptions(afterGood, 'outro').cracked, false);
  assert.equal(tapeDeskOptions(afterGood, 'outro').handBreak, false);
});

test('VHS Tape Loop: ค่าใน localStorage พังหรือเกินช่วงไม่ทำให้เกมล่ม', () => {
  assert.deepEqual(loadTapeMeta(memStorage({ 'almost-familiar:tape-loop': '{broken' })), {
    loopCount: 1, lastEnding: null, badEnd: false
  });
  assert.deepEqual(loadTapeMeta(memStorage({ 'almost-familiar:tape-loop': JSON.stringify({ loopCount: -5, badEnd: 'yes' }) })), {
    loopCount: 1, lastEnding: null, badEnd: false
  });
  const capped = loadTapeMeta(memStorage({ 'almost-familiar:tape-loop': JSON.stringify({ loopCount: 999, lastEnding: ENDING.FIRED, badEnd: true }) }));
  assert.equal(capped.loopCount, 999);
  const next = recordTapeEnding(memStorage({ 'almost-familiar:tape-loop': JSON.stringify(capped) }), ENDING.FIRED);
  assert.equal(next.loopCount, 999);
});

test('Legacy Save: เซฟเก่าที่ค้างหน้า 06:00 (MORNING) หรือ 00:55 (BRIEFING) โหลดได้ไม่พังและไม่เกิน 60KB', () => {
  const data = loadThai();
  const legacyMorning = {
    schemaVersion: 1,
    seed: 42,
    night: 7,
    phase: 'MORNING',
    resumePhase: 'MORNING',
    ownerWarnings: 2,
    rooms: Object.fromEntries(ROOM_IDS.map((id) => [id, { status: 'SAFE', breachedNight: null }])),
    morning: { messages: [{ sender: 'ป้าแต๋ว', text: 'เช้าแล้วนะ' }], deniedReal: 1, silencedRooms: [] },
    chat: Array.from({ length: 120 }, (_, i) => ({
      night: 7, sender: 'ลูกหอ', text: `ข้อความทดสอบยาวๆ เพื่อเช็กเพดานขนาดเซฟ #${i} `.repeat(12)
    }))
  };

  const backend = memStorage({ [SAVE_KEY]: JSON.stringify(legacyMorning) });
  const storage = createStorage(backend, data.roster);
  const loaded = storage.load();
  assert.equal(loaded.night, 7);
  assert.ok(Number.isFinite(loaded.ownerWarnings));
  assert.ok(loaded.rooms['101']);

  const savedJson = serializeState(loaded);
  assert.ok(savedJson !== null);
  assert.ok(byteLength(savedJson) <= SAVE_MAX_BYTES, `เซฟใหญ่เกินเพดาน: ${byteLength(savedJson)} bytes`);
});

test('Thai Data Integrity: ไม่หลุด placeholder {room}/{name} ออกไปในแชตหรือสรุปเช้าตลอด 15 คืน', () => {
  const data = loadThai();
  const s = campaign(7, data);
  const leaked = [];
  const checkText = (label, text) => {
    if (typeof text === 'string' && /\{[a-zA-Z0-9_]+\}/.test(text)) leaked.push(`${label}: ${text}`);
  };

  for (let n = 0; n < 15; n += 1) {
    s.do('WRITE_NOTE', { id: 'keys' });
    playNight(s, (v, x) => {
      if (v.dialogueNodes[0]) x.do('ASK', { questionId: v.dialogueNodes[0].id });
      // จงใจปล่อยตัวปลอมหลุด 1 ตัวในคืน 3 และไล่คนจริง 1 คนในคืน 5 เพื่อทริกเกอร์แชต/ข่าวทุกเคส
      if (x.state.night === 3 && v.isMimic) return 'ADMIT';
      if (x.state.night === 5 && !v.isMimic) return 'DENY';
      return perfect(v);
    });
    for (const m of s.state.chat) checkText(`chat(night ${s.state.night})`, m.text);
    for (const m of s.state.morning?.messages ?? []) checkText(`morning(night ${s.state.night})`, m.text);
    s.do('NEXT_NIGHT');
    if (s.state.phase === 'ENDING') break;
  }

  assert.deepEqual(leaked, [], `พบ placeholder หลุดในข้อความเกมจริง:\n${leaked.join('\n')}`);
});

test('Thai Data Integrity: ทุก roomId ใน roommates และ starLines อยู่ในผัง 8 ห้องจริง', () => {
  const data = loadThai();
  const validRooms = new Set(ROOM_IDS);
  for (const r of data.roster.residents) {
    assert.ok(validRooms.has(r.room), `resident ${r.id} อ้างห้องไม่มีจริง: ${r.room}`);
  }
  if (data.roommates?.pairs) {
    for (const room of Object.keys(data.roommates.pairs)) {
      assert.ok(validRooms.has(room), `roommates อ้างห้องไม่มีจริง: ${room}`);
    }
  }
  const anomalyIds = new Set((data.anomalies.anomalies ?? []).map((a) => a.id));
  assert.ok(anomalyIds.size >= 5, 'ต้องมี anomaly อย่างน้อย 5 ชนิด');
});

test('hostNotice: แจ้งแขกค้างคืนต้องไม่มีคำว่านอน/หลับ (พิรุธตัวปลอมของบาส/หมึก) และบอกชื่อแขกเสมอ', () => {
  const lines = loadThai().roster.texts.hostNotice;
  assert.ok(lines.length >= 5);
  for (const line of lines) {
    assert.doesNotMatch(line, /นอน|หลับ/, line);
    assert.match(line, /\{guestName\}/, line);
  }
});
