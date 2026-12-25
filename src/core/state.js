import {
  SCHEMA_VERSION, ROOM_IDS, ROOM_STATUS, INSPECT_ZONES, PHASE, MODE, ENDING, GUEST_TYPE
} from './constants.js';
import { normalizeSeed } from './prng.js';

export function deepClone(value) {
  if (Array.isArray(value)) return value.map(deepClone);
  if (value && typeof value === 'object') {
    const out = {};
    for (const key of Object.keys(value)) out[key] = deepClone(value[key]);
    return out;
  }
  return value;
}

/** initialStatus เป็นของคน: VACANT แปลว่าย้ายออกไปแล้ว */
export const hasMovedOut = (person) => person?.initialStatus === ROOM_STATUS.VACANT;

// roster.residents คือผู้เช่าทั้งหมด (ห้องละกี่คนก็ได้) ส่วน state.cast คือคนที่อยู่ตั้งแต่ต้นรอบ {เลขห้อง: id}
const tenantsOf = (roster, room) => (roster?.residents ?? []).filter((r) => r.room === room);

/** สุ่มคนของรอบใหม่แยกทีละห้อง pinned คือคนที่ต้องอยู่รอบนี้แน่ ๆ */
export function nextCast(roster, rng, pinned = []) {
  return Object.fromEntries(ROOM_IDS.map((room) => {
    const people = tenantsOf(roster, room);
    const here = people.filter((r) => !hasMovedOut(r));
    const ids = (here.length ? here : people).map((r) => r.id);
    return [room, ids.find((id) => pinned.includes(id)) ?? rng.pick(ids) ?? null];
  }));
}

/** ต้องมีสองคนที่มีบทห้องคู่ครบ */
const canPair = (roster, room) => tenantsOf(roster, room).filter((r) => !hasMovedOut(r) && r.quirkProfile.roommate).length > 1;

/** ห้องคู่ของรอบนี้ รูมเมตย้ายเข้าคืน rules.pairs.fromNight */
export const nextPairs = (roster, rng, count = 0) =>
  rng.shuffle(ROOM_IDS.filter((room) => canPair(roster, room))).slice(0, count).sort();

/** ห้องที่อยู่กันสองคนแล้วในคืนนี้ */
export const activePairs = (state, rules) => (state.night >= (rules.pairs?.fromNight ?? Infinity) ? state.pairRooms : []);

/** roster ของคืนนี้: ห้องละคน ยกเว้นห้องใน pairs ที่ได้รูมเมต คนที่เหลือคือคนที่ย้ายออกไปแล้ว */
export function castRoster(roster, cast = {}, pairs = []) {
  const living = new Set(ROOM_IDS.flatMap((room) => {
    const people = tenantsOf(roster, room);
    const first = people.find((r) => r.id === cast[room]) ?? people[0];
    const mate = pairs.includes(room) && people.find((r) => r !== first && !hasMovedOut(r));
    return [first?.id, mate?.id];
  }));
  // อยู่ด้วยกันแล้ว บทที่เรียกอีกคนว่า "คนเก่า" เงียบ บทห้องคู่เปิดแทน (คงตำแหน่งในคลังไว้ เพราะเซฟจำเป็นลำดับ)
  const line = (l) => (l.former ? { ...l, toNight: -1 } : l.paired ? { text: l.text, paired: true } : l);
  const together = (r) => ({
    ...r, quirkProfile: { ...r.quirkProfile, paired: true, ...(r.quirkProfile.chatLines && { chatLines: r.quirkProfile.chatLines.map(line) }) }
  });
  return {
    ...roster,
    residents: roster.residents.map((r) => {
      if (!living.has(r.id)) return { ...r, initialStatus: ROOM_STATUS.VACANT };
      return pairs.includes(r.room) ? together(r) : r;
    })
  };
}

export function createRooms(roster) {
  const rooms = {};
  for (const id of ROOM_IDS) {
    const people = (roster?.residents ?? []).filter((r) => r.room === id);
    const status = people.length && people.every(hasMovedOut) ? ROOM_STATUS.VACANT : ROOM_STATUS.SAFE;
    rooms[id] = {
      id, status, registryStatus: status, awayUntilNight: null, breachNight: null, silencedNight: null, chatCompromised: false
    };
  }
  return rooms;
}

export const createNightStats = () => ({
  admitted: 0, denied: 0, deniedReal: 0, mimicsBlocked: 0, mimicsAdmitted: 0, checks: 0
});

/** ส่วนของ state ที่เริ่มใหม่ทุกครั้งที่เริ่มรอบเล่น */
export function createRunState(roster, seed = 1, cast = {}, pairRooms = []) {
  return {
    cast: { ...cast },
    pairRooms: [...pairRooms],
    guardNote: null, // โน้ตที่ผู้เล่นเขียนให้ตัวเอง
    phase: PHASE.TITLE,
    resumePhase: null,
    mode: MODE.CAMPAIGN,
    night: 0,
    rng: normalizeSeed(seed),
    ownerWarnings: 0,
    unjustifiedChecks: 0,
    rooms: createRooms(roster && castRoster(roster, cast)),
    pendingBreaches: [],
    rush: null, // ตัวไม่ปลอมของคืนนี้ { index: พุ่งก่อนคิวไหน, monster }
    monstersMet: [], // ตัวที่เจอแล้วในรอบนี้
    nightTolerance: 0,
    nightToleranceMax: 0,
    queue: [],
    queueIndex: 0,
    clock: '00:55',
    activeZone: null,
    lineOpen: false,
    lastDecision: null,
    nightLog: [],
    nightStats: createNightStats(),
    chat: [],
    chatSeq: 0,
    repeatChatSent: false,
    gaslight: { clockFrozen: false, photoShiftFloor: null, registryViews: {} },
    morning: null,
    tutorial: null,
    ending: null
  };
}

export function createInitialState(roster, seed = 1) {
  return {
    schemaVersion: SCHEMA_VERSION,
    tutorialDone: false,
    campaignCleared: false,
    bestEndlessNight: 0,
    endingsSeen: [],
    spoken: {}, // บทที่ได้ยินแล้ว เก็บข้ามรอบเพื่อให้รอบใหม่ได้ยินประโยคใหม่
    muted: false,
    ...createRunState(roster, seed)
  };
}

const isObj = (v) => Boolean(v) && typeof v === 'object' && !Array.isArray(v);
const int = (v, fallback, min = 0, max = 1e9) =>
  (typeof v === 'number' && Number.isFinite(v) ? Math.min(max, Math.max(min, Math.trunc(v))) : fallback);
const oneOf = (v, list, fallback) => (list.includes(v) ? v : fallback);
const text = (v, max = 400) => (typeof v === 'string' ? v.slice(0, max) : '');
const nightOrNull = (v) => (typeof v === 'number' && Number.isFinite(v) ? Math.max(0, Math.trunc(v)) : null);

export function sanitizeMessage(raw) {
  if (!isObj(raw) || typeof raw.text !== 'string') return null;
  return {
    id: int(raw.id, 0),
    night: int(raw.night, 0),
    time: text(raw.time, 8),
    room: ROOM_IDS.includes(raw.room) ? raw.room : null,
    from: text(raw.from, 120),
    text: text(raw.text),
    kind: text(raw.kind, 40) || 'AMBIENT',
    style: text(raw.style, 40) || 'NORMAL',
    read: raw.read === true
  };
}

/**
 * คืน state ที่ใช้ได้เสมอ ไม่ว่า raw จะพัง ขาดฟิลด์ หรือมาจากเซฟเก่า
 * คิวกลางกะไม่ถูกกู้คืน: กลับไปต้นคืนนั้น (NIGHT_BRIEFING) และคืน 0 เริ่มเทรนใหม่
 */
export function sanitizeState(raw, roster) {
  const base = createInitialState(roster);
  if (!isObj(raw)) return base;
  const s = base;
  s.tutorialDone = raw.tutorialDone === true;
  s.campaignCleared = raw.campaignCleared === true;
  s.muted = raw.muted === true;
  s.bestEndlessNight = int(raw.bestEndlessNight, 0, 0, 100000);
  if (Array.isArray(raw.endingsSeen)) {
    s.endingsSeen = [...new Set(raw.endingsSeen.filter((e) => Object.values(ENDING).includes(e)))];
  }
  if (isObj(raw.spoken)) {
    for (const [key, heard] of Object.entries(raw.spoken).slice(0, 600)) {
      if (key.length > 80 || !Array.isArray(heard)) continue;
      const list = [...new Set(heard.filter((i) => Number.isInteger(i) && i >= 0 && i < 500))];
      if (list.length) s.spoken[key] = list;
    }
  }
  // เซฟเก่าไม่มี cast หรือ id ถูกลบไปแล้ว: castRoster ใช้คนแรกของห้องนั้น
  if (isObj(raw.cast)) {
    for (const room of ROOM_IDS) if (tenantsOf(roster, room).some((r) => r.id === raw.cast[room])) s.cast[room] = raw.cast[room];
    if (roster) s.rooms = createRooms(castRoster(roster, s.cast));
  }
  // เซฟก่อนมีระบบห้องคู่: เล่นต่อแบบห้องละคนจนจบรอบ
  if (Array.isArray(raw.pairRooms)) s.pairRooms = ROOM_IDS.filter((room) => raw.pairRooms.includes(room) && canPair(roster, room));
  if (typeof raw.guardNote === 'string' && /^[a-z_]{1,20}$/.test(raw.guardNote)) s.guardNote = raw.guardNote;
  s.rng = normalizeSeed(raw.rng);
  s.mode = oneOf(raw.mode, Object.values(MODE), MODE.CAMPAIGN);
  s.night = int(raw.night, 0, 0, 100000);
  s.ownerWarnings = int(raw.ownerWarnings, 0, 0, 99);
  s.unjustifiedChecks = int(raw.unjustifiedChecks, 0, 0, 9999);

  if (isObj(raw.rooms)) {
    for (const id of ROOM_IDS) {
      const r = raw.rooms[id];
      if (!isObj(r)) continue;
      const room = s.rooms[id];
      room.status = oneOf(r.status, Object.values(ROOM_STATUS), room.status);
      room.registryStatus = oneOf(
        r.registryStatus, [ROOM_STATUS.SAFE, ROOM_STATUS.VACANT, ROOM_STATUS.AWAY],
        [ROOM_STATUS.VACANT, ROOM_STATUS.AWAY].includes(room.status) ? room.status : room.registryStatus
      );
      room.awayUntilNight = nightOrNull(r.awayUntilNight);
      room.breachNight = nightOrNull(r.breachNight);
      room.silencedNight = nightOrNull(r.silencedNight);
      if (room.status === ROOM_STATUS.AWAY && room.awayUntilNight === null) room.awayUntilNight = s.night;
      if (room.status === ROOM_STATUS.BREACHED && room.breachNight === null) room.breachNight = s.night;
      room.chatCompromised = [ROOM_STATUS.BREACHED, ROOM_STATUS.SILENCED].includes(room.status);
    }
  }
  if (Array.isArray(raw.pendingBreaches)) {
    s.pendingBreaches = raw.pendingBreaches
      .filter((p) => isObj(p) && ROOM_IDS.includes(p.room)).slice(0, ROOM_IDS.length).map((p) => ({ room: p.room }));
  }
  if (Array.isArray(raw.monstersMet)) s.monstersMet = raw.monstersMet.filter((id) => typeof id === 'string').slice(-20).map((id) => id.slice(0, 20));
  if (Array.isArray(raw.chat)) s.chat = raw.chat.slice(-80).map(sanitizeMessage).filter(Boolean);
  s.chatSeq = Math.max(int(raw.chatSeq, 0), ...s.chat.map((m) => m.id), 0);

  const savedPhase = raw.phase === PHASE.TITLE ? raw.resumePhase : raw.phase;
  if (s.mode === MODE.TUTORIAL) {
    s.resumePhase = [PHASE.TITLE, null, undefined].includes(savedPhase) ? null : PHASE.QUEUE_ACTIVE;
    s.night = 0;
  } else if (s.night >= 1) {
    if (savedPhase === PHASE.MORNING_REPORT && isObj(raw.morning)) {
      const m = raw.morning;
      s.morning = {
        night: s.night,
        messages: Array.isArray(m.messages) ? m.messages.slice(0, 60).map(sanitizeMessage).filter(Boolean) : [],
        deniedReal: int(m.deniedReal, 0, 0, 99),
        compromised: int(m.compromised, 0, 0, ROOM_IDS.length),
        silencedRooms: Array.isArray(m.silencedRooms) ? m.silencedRooms.filter((r) => ROOM_IDS.includes(r)) : [],
        ending: oneOf(m.ending, Object.values(ENDING), null)
      };
      s.resumePhase = PHASE.MORNING_REPORT;
      s.clock = '06:00';
    } else if (savedPhase && savedPhase !== PHASE.TITLE && savedPhase !== PHASE.ENDING
      && Object.values(PHASE).includes(savedPhase)) {
      s.resumePhase = PHASE.NIGHT_BRIEFING;
    }
  }
  return s;
}

/** ตรวจ Data Contract คืนรายการข้อผิดพลาด (ว่าง = ผ่าน) ใช้ทั้งในเทสต์และตอนเปิดเกม */
export function validateData({ roster, anomalies, nightConfig, night0 }) {
  const errors = [];
  const need = (cond, msg) => { if (!cond) errors.push(msg); };
  const str = (v) => typeof v === 'string' && v.length > 0;
  const fpZones = new Map((anomalies?.falsePositives ?? []).map((f) => [f.id, f.zone]));
  const rules = anomalies?.anomalies ?? [];
  need(rules.length > 0, 'anomalies: ต้องมีอย่างน้อย 1 อาการ');
  for (const a of rules) {
    need(INSPECT_ZONES.includes(a.zone), `anomalies.${a.id}: zone ไม่ถูกต้อง`);
    need(Number.isInteger(a.unlockNight), `anomalies.${a.id}: unlockNight ต้องเป็นจำนวนเต็ม`);
    for (const id of a.overlappingFalsePositives ?? []) {
      need(fpZones.get(id) === a.zone, `anomalies.${a.id}: ${id} ไม่มีหรืออยู่คนละ zone`);
    }
  }
  const isLine = (l) => str(l) || (isObj(l) && str(l.text));
  const pool = (list, where) => need(Array.isArray(list) && list.length > 0 && list.every(isLine), `${where}: ต้องมีอย่างน้อย 1 ข้อความ และห้ามเป็นข้อความว่าง`);
  const checkPerson = (p, where) => {
    need(str(p.id), `${where}: ไม่มี id`);
    for (const k of ['displayName', 'fullName', 'idCardNumber']) need(str(p[k]), `${where}.${k}: ต้องเป็นข้อความ`);
    const q = p.quirkProfile ?? {};
    for (const k of ['normalResponses', 'mimicOverNormalResponses']) {
      need(Array.isArray(q[k]) && q[k].length > 0 && q[k].every(str), `${where}.quirkProfile.${k}: ต้องมีอย่างน้อย 1 ข้อความ`);
    }
    for (const k of ['chatLines', 'greetings', 'complaintDenied', 'neighbourHint', 'compromisedChat']) {
      if (q[k] !== undefined) pool(q[k], `${where}.quirkProfile.${k}`);
    }
    for (const [kind, lines] of Object.entries(q.roommate ?? {})) pool(lines, `${where}.roommate.${kind}`);
    for (const [id, set] of Object.entries(q.repliesByQuestion ?? {})) {
      for (const k of ['normal', 'mimic']) if (set[k] !== undefined) pool(set[k], `${where}.repliesByQuestion.${id}.${k}`);
    }
    need(str(q.inspectionReactions?.realAnnoyed), `${where}: ไม่มี inspectionReactions.realAnnoyed`);
    need(str(q.inspectionReactions?.mimicUncanny), `${where}: ไม่มี inspectionReactions.mimicUncanny`);
    need(isObj(p.svgLayers) && str(p.svgLayers.baseFace), `${where}: ไม่มี svgLayers.baseFace`);
    for (const t of p.falsePositiveTraits ?? []) {
      need(fpZones.get(t.traitId) === t.zone, `${where}: ${t.traitId} ไม่มีใน anomalies.json หรือ zone ไม่ตรง`);
    }
  };
  const residents = roster?.residents ?? [];
  for (const id of ROOM_IDS) {
    const all = residents.filter((r) => r.room === id);
    need(all.length >= 1, `residents: ห้อง ${id} ต้องมีอย่างน้อย 1 คน`);
  }
  for (const r of residents) {
    checkPerson(r, `residents.${r.id}`);
    need(ROOM_IDS.includes(r.room), `residents.${r.id}: ไม่มีห้อง ${r.room}`);
    need(str(r.keycardCode), `residents.${r.id}.keycardCode: ต้องเป็นข้อความ`);
    need(['SAFE', 'VACANT'].includes(r.initialStatus), `residents.${r.id}.initialStatus: ใช้ SAFE หรือ VACANT`);
    need(str(r.quirkProfile?.registryNote), `residents.${r.id}: ไม่มี registryNote`);
  }
  for (const key of ['riders', 'overnightGuests']) {
    need((roster?.[key]?.length ?? 0) >= 2, `${key}: ต้องมีอย่างน้อย 2 คน (ใช้สลับชื่อในเอกสารปลอม)`);
    for (const p of roster?.[key] ?? []) checkPerson(p, `${key}.${p.id}`);
  }
  const ids = [...residents, ...(roster?.riders ?? []), ...(roster?.overnightGuests ?? [])].map((p) => p.id);
  need(new Set(ids).size === ids.length, 'roster: มี id ซ้ำ');
  for (const type of Object.values(GUEST_TYPE)) {
    need((roster?.dialogueQuestions?.[type]?.length ?? 0) > 0, `dialogueQuestions.${type}: ต้องมีคำถาม`);
  }
  for (const b of nightConfig?.nights ?? []) {
    need(b.queueCounts?.length === b.to - b.from + 1, `night_config ${b.from}-${b.to}: queueCounts ไม่ครบทุกคืน`);
  }
  for (let n = 1; n <= (nightConfig?.rules?.campaignNights ?? 15); n += 1) {
    need((nightConfig?.nights ?? []).some((b) => n >= b.from && n <= b.to), `night_config: ไม่มีค่าของคืน ${n}`);
  }
  need(night0?.queues?.length === 3, 'night0_script: คิวสอนต้องมี 3 คิว (คิว 4 คือ twist)');
  for (const q of night0?.queues ?? []) {
    need(residents.some((r) => r.id === q.residentRefId && !hasMovedOut(r)), `night0_script ${q.stubTag}: ไม่พบ ${q.residentRefId} หรือย้ายออกแล้ว`);
  }
  need(night0?.twist?.messages?.length === 2, 'night0_script.twist: ต้องมี 2 ข้อความ');
  return errors;
}
