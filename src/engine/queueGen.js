import { GUEST_TYPE, INSPECT_ZONES, ROOM_STATUS, ZONE_STATE } from '../core/constants.js';
import { deepClone, hasMovedOut } from '../core/state.js';
import { residentsOf, roomsWithStatus } from './dormSim.js';
import { makeHorrorProfile } from './horrorDirector.js';
import { chooseLine, isOpen, speak, speakAs } from './lines.js';

const { RESIDENT, RIDER, OVERNIGHT_GUEST } = GUEST_TYPE;

export const unlockedAnomalies = (night, anomalies) => anomalies.anomalies.filter((a) => a.unlockNight <= night);

// ---------- เอกสารปลอม ----------
function tamperDigits(value, count, rng) {
  const chars = [...value];
  const spots = rng.shuffle(chars.map((c, i) => (/\d/.test(c) ? i : -1)).filter((i) => i >= 0)).slice(0, count);
  for (const i of spots) chars[i] = String((Number(chars[i]) + rng.int(1, 9)) % 10);
  return chars.join('');
}

function tamperCode(value, subtlety, rng) {
  const last = value.slice(-1);
  if (subtlety > 0 && /[A-Z]/.test(last)) {
    return value.slice(0, -1) + rng.pick([...'ABCDEFGH'].filter((c) => c !== last));
  }
  return tamperDigits(value, 2, rng);
}

/** เปลี่ยนรูปบนบัตร: ภาพวาดเฉพาะตัว (hero) ใช้รูปของคนอื่น ภาพประกอบเปลี่ยน 1 ชิ้น คืน null เมื่อเปลี่ยนให้เห็นไม่ได้ */
function tamperPhoto(layers, subtlety, roster, rng, guestType) {
  if (layers.hero) {
    // คืนท้าย ๆ รูปคนละคนชัดเกินไป ลูกบ้านจึงเปลี่ยนเลขบัตรแทน (แขกค้างคืนไม่มีเลขให้เทียบ)
    if (subtlety >= 2 && guestType === RESIDENT) return null;
    const people = guestType === RESIDENT ? roster.residents : roster.overnightGuests;
    const others = people.map((p) => p.svgLayers).filter((l) => l.hero && l.hero !== layers.hero);
    return others.length ? deepClone(rng.pick(others)) : null;
  }
  const key = subtlety >= 2 ? 'eyes' : 'hair';
  const options = [...new Set(roster.residents.map((r) => r.svgLayers[key]))].filter((v) => v && v !== layers[key]);
  return options.length ? { ...deepClone(layers), [key]: rng.pick(options) } : null;
}

const otherName = (people, self, key, rng) => rng.pick(people.filter((p) => p.id !== self.id).map((p) => p[key]));

const TAMPERABLE = {
  [RESIDENT]: ['idCard.idCardNumber', 'idCard.photo', 'keycard.keycardCode'],
  [RIDER]: ['orderSlip.customerName', 'orderSlip.riderName', 'orderSlip.room'],
  [OVERNIGHT_GUEST]: ['idCard.fullName', 'idCard.photo']
};

export function makeDocuments({ guestType, person, resident, tamper = [], subtlety = 0, roster, rng }) {
  const doc = (fields) => ({ present: true, tamperedFields: [], fields });
  const documents = {
    idCard: { ...doc({ fullName: person.fullName, idCardNumber: person.idCardNumber }), photoLayers: deepClone(person.svgLayers) },
    keycard: guestType === RESIDENT ? doc({ keycardCode: resident.keycardCode, room: resident.room }) : null,
    orderSlip: guestType === RIDER
      ? doc({
        orderNo: `#${rng.int(1000, 9999)}`, riderName: person.fullName, customerName: resident.displayName,
        room: resident.room, item: rng.pick(roster.orderItems)
      })
      : null
  };
  const elsewhere = roster.residents.filter((r) => r.room !== resident.room); // ชื่อหรือห้องของรูมเมตจะดูสมเหตุสมผลเกินไป
  const fake = {
    'idCard.idCardNumber': () => tamperDigits(person.idCardNumber, [4, 2, 1][subtlety] ?? 1, rng),
    'idCard.fullName': () => otherName(roster.overnightGuests, person, 'fullName', rng),
    'keycard.keycardCode': () => tamperCode(resident.keycardCode, subtlety, rng),
    'orderSlip.customerName': () => otherName(elsewhere, resident, 'displayName', rng),
    'orderSlip.riderName': () => otherName(roster.riders, person, 'fullName', rng),
    'orderSlip.room': () => otherName(elsewhere, resident, 'room', rng)
  };
  for (const path of tamper) {
    const [name, field] = path.split('.');
    if (field === 'photo') {
      const photo = tamperPhoto(person.svgLayers, subtlety, roster, rng, guestType);
      if (photo) {
        documents.idCard.photoLayers = photo;
        documents.idCard.tamperedFields.push('photo');
      } else {
        documents.idCard.fields.idCardNumber = fake['idCard.idCardNumber']();
        documents.idCard.tamperedFields.push('idCardNumber');
      }
    } else {
      documents[name].fields[field] = fake[path]();
      documents[name].tamperedFields.push(field);
    }
  }
  return documents;
}

// ---------- ชิ้นส่วนของแขก ----------
const STORY_PROMPT = 'ช่วงนี้เป็นไงบ้าง';
const PAIR_QUESTION = 'q_roommate'; // ถามได้เฉพาะคนในห้องคู่

/**
 * คำถามเปิดเรื่องประจำตัว ถามได้จนกว่าจะได้ฟังจากตัวจริงในช่วงคืนนั้น
 * ตัวจริงกับตัวปลอมใช้เงื่อนไขเดียวกัน ปุ่มคำถามจึงไม่เฉลยว่าใครปลอม
 */
function storyQuestion(person, state) {
  const { storyTalk } = person.quirkProfile;
  const at = storyTalk ? storyTalk.normal.findIndex((line) => isOpen(line, state.night)) : -1;
  const key = `${person.id}:q_story`;
  if (at < 0 || state.spoken[key]?.includes(at)) return null;
  return { id: 'q_story', prompt: STORY_PROMPT, key, at, normal: storyTalk.normal[at].text, mimic: storyTalk.mimic[at].text };
}

/** booked: ประโยคที่แขกคนก่อนในคืนเดียวกันจองไว้แล้ว {key: [index]} */
function makeDialogue({ guestType, person, isMimic, anomalous, roster, rng, state, booked, prompts }) {
  const q = person.quirkProfile;
  const story = storyQuestion(person, state);
  const pair = q.paired && { id: PAIR_QUESTION, prompt: prompts.door };
  const nodes = [...roster.dialogueQuestions[guestType], ...[pair, story].filter(Boolean)].map((question, i) => {
    const own = q.repliesByQuestion?.[question.id] ?? {};
    const isAnomalous = Boolean(isMimic && anomalous && rng.chance(0.6));
    return { id: question.id, prompt: question.prompt, index: i, own, isAnomalous, asked: false, reply: '' };
  });
  if (isMimic && anomalous && !nodes.some((n) => n.isAnomalous)) rng.pick(nodes).isAnomalous = true;
  return nodes.map(({ index, own, ...node }) => {
    const kind = node.isAnomalous ? 'mimic' : 'normal';
    if (node.id === story?.id) {
      return { ...node, reply: story[kind], ...(kind === 'normal' && { lineKey: story.key, lineIndex: story.at }) };
    }
    if (!own[kind]) {
      const pool = node.isAnomalous ? q.mimicOverNormalResponses : q.normalResponses;
      return { ...node, reply: pool[index % pool.length] };
    }
    const lineKey = `${person.id}:${node.id}:${kind}`;
    const line = chooseLine(state, rng, lineKey, own[kind], booked[lineKey]);
    booked[lineKey] = [...(booked[lineKey] ?? []), line.index];
    return { ...node, reply: line.text, lineKey, lineIndex: line.index };
  });
}

function makeZones({ person, isMimic, anomalies, zones }) {
  const reactions = person.quirkProfile.inspectionReactions;
  return Object.fromEntries(INSPECT_ZONES.map((zone) => {
    const { state = ZONE_STATE.NORMAL, ruleId = null } = zones[zone] ?? {};
    let line = isMimic ? reactions.mimicUncanny : reactions.realAnnoyed;
    if (!isMimic && state === ZONE_STATE.FALSE_POSITIVE) {
      line = person.falsePositiveTraits?.find((t) => t.traitId === ruleId)?.explanation ?? line;
    }
    const svgOverride = anomalies.anomalies.find((a) => a.id === ruleId)?.svgOverride ?? null;
    return [zone, { state, ruleId, inspected: false, line, svgOverride }];
  }));
}

function assemble({ queueId, guestType, room, resident, person, isMimic, isDoubleKnock = false, documents, dialogueNodes,
  lineContradiction, physicalZones, horrorProfile, greeting, dialogueBudget }) {
  return {
    queueId, guestType, claimedRoom: room, residentRefId: resident?.id ?? null, personId: person.id,
    displayName: person.displayName, svgLayers: deepClone(person.svgLayers),
    anomalyOverrides: Object.assign({}, ...Object.values(physicalZones).map((z) => z.svgOverride ?? {})),
    isMimic, isDoubleKnock, documents, dialogueBudget, dialogueUsed: 0, dialogueNodes,
    lineContradiction, contradictionFired: false,
    hostNotice: guestType === OVERNIGHT_GUEST ? { guestName: person.fullName, room } : null,
    physicalZones, toleranceCostApplied: 0, hiddenWarnings: 0, annoyed: false, audioCut: false,
    horrorProfile, greeting, log: []
  };
}

const LINE_TYPES = {
  [RESIDENT]: ['TYPING_WHILE_HANDS_FULL', 'ALREADY_INSIDE_CHAT', 'WRONG_TONE'],
  [RIDER]: ['ORDER_MISMATCH'],
  [OVERNIGHT_GUEST]: ['ALREADY_INSIDE_CHAT', 'WRONG_TONE']
};

const greet = (state, rng, person, guestType, roster, isMimic = false) => {
  if (isMimic && guestType === RESIDENT && roster.texts.greetings.MIMIC?.length) {
    return speak(state, rng, 'texts:greetings:MIMIC', roster.texts.greetings.MIMIC);
  }
  if (!isMimic && person?.quirkProfile?.strictGreetings && person.quirkProfile.greetings?.length) {
    return speak(state, rng, `${person.id}:greetings`, person.quirkProfile.greetings);
  }
  return speakAs(state, rng, person, 'greetings', `texts:greetings:${guestType}`, roster.texts.greetings[guestType]);
};

/** resident คือเจ้าของชื่อที่ถูกอ้าง: ตัวลูกบ้านเอง ลูกค้าของไรเดอร์ หรือเจ้าของห้องที่แขกมาค้าง */
export function buildVisitor({
  queueId, guestType, resident, person, isMimic, isDoubleKnock, forceFalsePositive, state, nightCfg, data, rng, booked = {}
}) {
  const { roster, anomalies, nightConfig } = data;
  const { room } = resident;
  const available = unlockedAnomalies(nightCfg.night, anomalies);
  const openZones = new Set(available.map((a) => a.zone));

  // อาการชั้น 3: ตัวปลอมมีอย่างน้อย 1 จุดเสมอ คนจริงมีได้เฉพาะ False Positive
  const zones = {};
  let severity = 0;
  if (isMimic) {
    const count = rng.int(nightCfg.physicalAnomalies[0], nightCfg.physicalAnomalies[1]);
    for (const rule of rng.shuffle(available)) {
      if (Object.keys(zones).length >= count) break;
      if (zones[rule.zone]) continue;
      zones[rule.zone] = { state: ZONE_STATE.ANOMALY, ruleId: rule.id };
      severity = Math.max(severity, rule.severity);
    }
  }
  const traits = (person.falsePositiveTraits ?? []).filter((t) => openZones.has(t.zone) && !zones[t.zone]);
  traits.forEach((t, i) => {
    const shown = rng.chance(nightCfg.fpChance) || (forceFalsePositive && i === 0);
    if (shown && !zones[t.zone]) zones[t.zone] = { state: ZONE_STATE.FALSE_POSITIVE, ruleId: t.traitId };
  });

  // พิรุธชั้น 1-2: ตัวปลอมต้องมีอย่างน้อย 1 อย่างเสมอ (อ้างห้องว่าง/ไม่อยู่ นับเป็น 1)
  const listed = state.rooms[room].registryStatus === ROOM_STATUS.SAFE && !hasMovedOut(resident);
  const tells = { doc: false, dialogue: false, line: false };
  if (isMimic) {
    const possible = listed ? ['doc', 'dialogue', 'line'] : ['doc', 'dialogue'];
    for (const kind of possible) tells[kind] = rng.chance(nightCfg.tells[kind]);
    if (listed && !possible.some((k) => tells[k])) tells[rng.pick(possible)] = true;
  }

  const subtlety = nightCfg.tamperSubtlety;
  const tamper = tells.doc
    ? rng.shuffle(TAMPERABLE[guestType]).slice(0, subtlety === 0 ? rng.int(1, 2) : 1)
    : [];
  let lineContradiction = null;
  if (tells.line) {
    const type = rng.pick(LINE_TYPES[guestType]);
    lineContradiction = {
      triggerOn: rng.chance(0.6) ? 'ON_ENTER' : 'ON_DIALOGUE_1', type,
      messageStub: rng.pick(roster.texts.lineContradictions[type])
    };
  }
  return assemble({
    queueId, guestType, room, resident, person, isMimic, isDoubleKnock,
    documents: makeDocuments({ guestType, person, resident, tamper, subtlety, roster, rng }),
    dialogueNodes: makeDialogue({ guestType, person, isMimic, anomalous: tells.dialogue, roster, rng, state, booked, prompts: data.roommates?.prompts }),
    lineContradiction,
    physicalZones: makeZones({ person, isMimic, anomalies, zones }),
    horrorProfile: makeHorrorProfile({ isMimic, severity, nightCfg, nightConfig, rng }),
    greeting: greet(state, rng, person, guestType, roster, isMimic),
    dialogueBudget: nightConfig.rules.dialogueBudget
  });
}

/** แขกตามสคริปต์คืน 0 (คิว 1-3) */
export function buildScriptedVisitor(entry, index, state, data, rng) {
  const { roster, anomalies, nightConfig } = data;
  const resident = roster.residents.find((r) => r.id === entry.residentRefId);
  const { isMimic } = entry;
  const [min, max] = isMimic ? nightConfig.timing.mimicDelayMs : nightConfig.timing.realDelayMs;
  return {
    ...assemble({
      queueId: `n0_q${index + 1}`, guestType: entry.guestType, room: resident.room, resident, person: resident, isMimic,
      documents: makeDocuments({ guestType: entry.guestType, person: resident, resident, tamper: entry.docTamper, roster, rng }),
      dialogueNodes: makeDialogue({ guestType: entry.guestType, person: resident, isMimic, anomalous: entry.anomalousDialogue, roster, rng, state, booked: {} }),
      lineContradiction: entry.lineContradiction ? { ...entry.lineContradiction } : null,
      physicalZones: makeZones({ person: resident, isMimic, anomalies, zones: entry.physicalZones }),
      horrorProfile: {
        audioCutoffOnEnter: false, audioCutoffOnInspect: isMimic, uncannyDelayMs: rng.int(min, max), counterReactionChance: 0
      },
      greeting: entry.greeting ?? greet(state, rng, resident, entry.guestType, roster, isMimic),
      dialogueBudget: nightConfig.rules.dialogueBudget
    }),
    stubTag: entry.stubTag
  };
}

// ---------- คิวทั้งคืน ----------
export function generateQueue(state, nightCfg, data, rng) {
  const { roster, anomalies, nightConfig } = data;
  const n = nightCfg.queueCount;
  const mimics = Math.max(1, Math.min(n - 1, rng.int(nightCfg.mimicRange[0], nightCfg.mimicRange[1])));
  const slots = rng.shuffle(Array.from({ length: n }, (_, i) => i < mimics)).map((isMimic) => ({
    isMimic, resident: null, isDoubleKnock: false,
    type: rng.weighted(Object.entries(nightCfg.guestWeights))
  }));
  const used = new Set(); // id ลูกบ้านที่ถูกอ้างชื่อไปแล้วคืนนี้
  const living = (ids) => rng.shuffle(ids.flatMap((id) => residentsOf(roster, id)));

  // Double Knock: จริง 1 ปลอม 1 อ้างเป็นคนเดียวกัน ใครมาก่อนขึ้นกับลำดับที่สับไว้แล้ว
  const wantsDouble = rng.chance(nightCfg.doubleKnockChance);
  if (wantsDouble && nightCfg.night >= nightConfig.rules.doubleKnockFromNight) {
    const resident = rng.pick(living(roomsWithStatus(state.rooms, ROOM_STATUS.SAFE, ROOM_STATUS.BREACHED)
      .filter((id) => state.rooms[id].registryStatus === ROOM_STATUS.SAFE)));
    if (resident) {
      for (const flag of [true, false]) {
        Object.assign(rng.pick(slots.filter((s) => s.isMimic === flag)), { type: RESIDENT, resident, isDoubleKnock: true });
      }
      used.add(resident.id);
    }
  }

  // แขกทุกประเภทที่เปิดใช้คืนนี้ต้องโผล่อย่างน้อย 1 คิว
  for (const type of Object.keys(nightCfg.guestWeights)) {
    if (slots.some((s) => s.type === type)) continue;
    const count = (t) => slots.filter((s) => s.type === t).length;
    const free = slots.filter((s) => !s.isDoubleKnock && (s.type === RESIDENT || count(s.type) > 1));
    if (free.length) rng.pick(free).type = type;
  }

  // กับดัก False Positive อย่างน้อย 1 คนจริงต่อคืน
  const openZones = new Set(unlockedAnomalies(nightCfg.night, anomalies).map((a) => a.zone));
  const hasTrait = (p) => (p.falsePositiveTraits ?? []).some((t) => openZones.has(t.zone));
  const reals = rng.shuffle(slots.filter((s) => !s.isMimic && !s.isDoubleKnock));
  reals.sort((a, b) => Number(b.type === RESIDENT) - Number(a.type === RESIDENT));
  const fpSlots = reals.slice(0, nightCfg.minFalsePositives);

  const safePool = living(roomsWithStatus(state.rooms, ROOM_STATUS.SAFE));
  const trapPool = living(roomsWithStatus(state.rooms, ROOM_STATUS.VACANT, ROOM_STATUS.AWAY));
  // คนที่ย้ายออกไปแล้วแต่ห้องยังมีคนอยู่: ใช้เป็นกับดักเฉพาะตอนมีคนอ้างว่าเป็นเขาเอง
  const formerPool = rng.shuffle(roster.residents.filter((r) => hasMovedOut(r)
    && [ROOM_STATUS.SAFE, ROOM_STATUS.AWAY].includes(state.rooms[r.room].status)));
  const free = (pool) => pool.filter((r) => !used.has(r.id));
  const take = (pool, prefer = () => true) => {
    const left = free(pool);
    const resident = left.find(prefer) ?? left[0] ?? pool[0];
    if (resident) used.add(resident.id);
    return resident;
  };
  for (const slot of fpSlots) {
    slot.forceFp = true;
    if (slot.type === RESIDENT) slot.resident = take(safePool, hasTrait);
  }
  for (const slot of slots) {
    if (slot.resident) continue;
    const traps = rng.shuffle(free(slot.type === RESIDENT ? [...trapPool, ...formerPool] : trapPool));
    const trap = slot.isMimic && rng.chance(nightCfg.trapRoomChance) && traps.length > 0;
    // ลูกบ้านที่เหลือมาครบแล้ว: ให้เป็นไรเดอร์แทน คนเดิมจะได้ไม่เดินเข้าหอสองรอบ
    if (!trap && slot.type === RESIDENT && !free(safePool).length && nightCfg.guestWeights[RIDER]) slot.type = RIDER;
    slot.resident = take(trap ? traps : safePool) ?? take(trapPool);
  }

  const people = { [RIDER]: rng.shuffle(roster.riders), [OVERNIGHT_GUEST]: rng.shuffle(roster.overnightGuests) };
  const personFor = (slot) => {
    if (slot.type === RESIDENT) return slot.resident;
    const list = people[slot.type];
    const at = slot.forceFp ? Math.max(0, list.findIndex(hasTrait)) : 0;
    const [person] = list.splice(at, 1);
    list.push(person);
    return person;
  };
  const booked = {};
  return slots.map((slot, i) => buildVisitor({
    queueId: `n${nightCfg.night}_q${i + 1}`, guestType: slot.type, resident: slot.resident, person: personFor(slot),
    isMimic: slot.isMimic, isDoubleKnock: slot.isDoubleKnock, forceFalsePositive: Boolean(slot.forceFp),
    state, nightCfg, data, rng, booked
  }));
}
