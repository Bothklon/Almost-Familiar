import { ROOM_IDS, ROOM_STATUS, EVENT } from '../core/constants.js';
import { hasMovedOut } from '../core/state.js';
import { speak, speakAs } from './lines.js';

// ---------- ผังห้อง ----------
export const adjacencyMap = Object.freeze(Object.fromEntries(ROOM_IDS.map((id) => {
  const floor = Number(id[0]);
  const slot = Number(id[2]);
  const exists = (r) => ROOM_IDS.includes(r);
  return [id, {
    horizontal: [`${floor}0${slot - 1}`, `${floor}0${slot + 1}`].filter(exists),
    vertical: [`${floor - 1}0${slot}`, `${floor + 1}0${slot}`].filter(exists)
  }];
})));

export const isCompromised = (room) => room.status === ROOM_STATUS.BREACHED || room.status === ROOM_STATUS.SILENCED;
export const compromisedCount = (rooms) => ROOM_IDS.filter((id) => isCompromised(rooms[id])).length;
export const roomsWithStatus = (rooms, ...statuses) => ROOM_IDS.filter((id) => statuses.includes(rooms[id].status));

/** หอล่มเมื่อห้องเสียรวมถึงเพดาน (ชั้นละ 2 ห้อง จึงไม่นับทั้งชั้นแยก ไม่อย่างนั้นพลาดครั้งเดียวก็ลามจนล่มได้) */
export const isCollapsed = (rooms, rules) => compromisedCount(rooms) >= rules.compromisedLimit;

export function breachRoom(state, roomId) {
  const room = state.rooms[roomId];
  if (!room || isCompromised(room)) return false;
  room.status = ROOM_STATUS.BREACHED;
  room.breachNight = state.night;
  // คง awayUntilNight ไว้: สมุดทะเบียนต้องหมดเวลาตามปกติ ไม่อย่างนั้นจะเฉลยว่าห้องโดนเจาะ
  return true;
}

function silenceRoom(state, roomId) {
  const room = state.rooms[roomId];
  room.status = ROOM_STATUS.SILENCED;
  room.silencedNight = state.night;
  room.chatCompromised = true;
}

/** เริ่มคืนใหม่: สุ่มห้อง SAFE ให้เป็น AWAY ตามโควตาของคืน */
export function rotateAway(state, nightCfg, rng) {
  const { max, chance, nights } = nightCfg.away;
  let slots = max - roomsWithStatus(state.rooms, ROOM_STATUS.AWAY).length;
  for (const id of rng.shuffle(roomsWithStatus(state.rooms, ROOM_STATUS.SAFE))) {
    if (slots <= 0) break;
    slots -= 1;
    if (!rng.chance(chance)) continue;
    const room = state.rooms[id];
    room.status = ROOM_STATUS.AWAY;
    room.registryStatus = ROOM_STATUS.AWAY;
    room.awayUntilNight = state.night + rng.int(nights[0], nights[1]);
  }
}

// ---------- แชตไลน์กลุ่ม ----------
export const fillText = (template, vars = {}) =>
  String(template ?? '').replace(/\{(\w+)\}/g, (all, key) => (key in vars ? String(vars[key]) : all));

const CHAT_LIMIT = 80;

export function makeMessage(state, fields) {
  state.chatSeq += 1;
  return {
    id: state.chatSeq, night: state.night, time: state.clock, room: null, from: '', text: '',
    kind: 'AMBIENT', style: 'NORMAL', read: false, ...fields
  };
}

export function pushChat(state, events, fields) {
  const message = makeMessage(state, { read: state.lineOpen, ...fields });
  state.chat.push(message);
  if (state.chat.length > CHAT_LIMIT) state.chat = state.chat.slice(-CHAT_LIMIT);
  events.push({ type: EVENT.LINE_MESSAGE, message });
  if (!state.lineOpen) events.push({ type: EVENT.SFX, name: 'line_ping' });
  return message;
}

export const personById = (roster, id) => roster.residents.find((r) => r.id === id);
/** คนที่อยู่ห้องนี้ตอนนี้ ห้องว่างทั้งห้องคืนรายชื่อคนเก่าแทน */
export function residentsOf(roster, roomId) {
  const all = roster.residents.filter((r) => r.room === roomId);
  const living = all.filter((r) => !hasMovedOut(r));
  return living.length ? living : all;
}

/** ข้อความทั่วไปจากห้องหนึ่ง: ห้องที่โดนยึดจะเปลี่ยนเป็นสุภาพเป๊ะผิดธรรมชาติ */
export function roomChatFields(state, roomId, rng, data, { allowCompromised = true } = {}) {
  const resident = rng.pick(residentsOf(data.roster, roomId));
  const { texts } = data.roster;
  if (state.rooms[roomId].chatCompromised && allowCompromised) {
    return {
      room: roomId, from: resident.displayName, style: 'TOO_POLITE',
      text: speakAs(state, rng, resident, 'compromisedChat', 'texts:compromisedChat', texts.compromisedChat)
    };
  }
  const style = resident.quirkProfile.chatStyle;
  const own = resident.quirkProfile.chatLines;
  const text = own ? speak(state, rng, `${resident.id}:chatLines`, own)
    : speak(state, rng, `texts:ambientChat:${style}`, texts.ambientChat[style] ?? texts.ambientChat.CHAOTIC_THAI);
  return { room: roomId, from: resident.displayName, text, style };
}

// ---------- Morning Tick ----------
/** คนในห้องคู่ที่ไม่ได้โดนสวมรอยเมื่อคืน (ห้องที่อยู่คนเดียวไม่มี) */
function survivingMate(state, roomId, roster, rng) {
  const pair = residentsOf(roster, roomId).filter((r) => r.quirkProfile.paired && r.quirkProfile.roommate);
  const taken = state.queue.find((v) => v.isMimic && v.admitted && v.claimedRoom === roomId)?.personId;
  return rng.pick(pair.filter((r) => r.id !== taken));
}

function pickNeighbour(state, roomId, rng, contagion) {
  const near = adjacencyMap[roomId];
  const safe = (id) => state.rooms[id].status === ROOM_STATUS.SAFE;
  return rng.weighted([
    ...near.horizontal.filter(safe).map((id) => [id, contagion.horizontalWeight]),
    ...near.vertical.filter(safe).map((id) => [id, contagion.verticalWeight])
  ]);
}

/**
 * รันทุกเช้า 06:00 แก้ไข state ที่ส่งเข้ามา (reducer ส่งสำเนามาให้แล้ว)
 * @returns {{messages: object[], silencedRooms: string[]}}
 */
export function runMorningTick(state, prng, data) {
  const { texts } = data.roster;
  const { contagion, complaintChance, complaintChanceJustified } = data.nightConfig.rules;
  const nextNight = state.night + 1;
  const messages = [];
  const silencedRooms = [];
  const say = (fields) => messages.push(makeMessage(state, { read: true, ...fields }));

  // ของฝากจากไรเดอร์ปลอมออกฤทธิ์ตอนเช้า
  for (const { room } of state.pendingBreaches) breachRoom(state, room);
  state.pendingBreaches = [];

  // 1) ห้องที่ครบกำหนดกลับมา
  for (const id of ROOM_IDS) {
    const room = state.rooms[id];
    if (room.registryStatus === ROOM_STATUS.AWAY && (room.awayUntilNight ?? 0) <= nextNight) {
      if (room.status === ROOM_STATUS.AWAY) room.status = ROOM_STATUS.SAFE;
      room.registryStatus = ROOM_STATUS.SAFE;
      room.awayUntilNight = null;
    }
  }

  // คำร้องเรียนจากเหตุการณ์เมื่อคืน
  for (const entry of state.nightLog) {
    const resident = personById(data.roster, entry.personId);
    if (entry.kind === 'DENIED_REAL') {
      say({ room: entry.room, from: resident.displayName, text: speakAs(
        state, prng, entry.guestType === 'RESIDENT' ? resident : null, 'complaintDenied',
        `texts:complaintDenied:${entry.guestType}`, texts.complaintDenied[entry.guestType]
      ), kind: 'COMPLAINT' });
    } else if (entry.kind === 'CHECKED_REAL'
      && prng.chance(entry.justified ? complaintChanceJustified : complaintChance)) {
      say({ room: entry.room, from: resident.displayName, text: speak(state, prng, 'texts:complaintChecked', texts.complaintChecked), kind: 'COMPLAINT' });
    }
  }

  // 2) ห้องที่โดนเจาะ: เบาะแสจากข้างห้อง และการลุกลาม
  for (const id of roomsWithStatus(state.rooms, ROOM_STATUS.BREACHED)) {
    const witness = pickNeighbour(state, id, prng, contagion);
    if (witness) {
      const side = adjacencyMap[id].horizontal.includes(witness) ? 'horizontal' : 'vertical';
      const teller = prng.pick(residentsOf(data.roster, witness));
      // บทเฉพาะตัวพูดถึง "ข้างห้อง" จึงใช้เฉพาะห้องแนวนอน
      const own = side === 'horizontal' ? teller : null;
      const line = speakAs(state, prng, own, 'neighbourHint', `texts:adjacentHint:${side}`, texts.adjacentHint[side]);
      say({
        room: witness, from: teller.displayName, text: fillText(line, { room: witness }), kind: 'CREEPY_HINT'
      });
    }
    // ห้องคู่: คนที่ยังเป็นตัวเองสงสัยได้แค่เช้าแรก หลังจากนั้นทั้งห้องพูดเหมือนกันหมด
    const mate = state.rooms[id].breachNight === state.night && survivingMate(state, id, data.roster, prng);
    if (mate) say({ room: id, from: mate.displayName, text: speak(state, prng, `${mate.id}:roommate:suspicious`, mate.quirkProfile.roommate.suspicious), kind: 'CREEPY_HINT' });
    const nightsSinceBreach = state.night - state.rooms[id].breachNight;
    if (nightsSinceBreach >= contagion.minNights && prng.chance(contagion.chance)) {
      const neighbour = pickNeighbour(state, id, prng, contagion);
      const target = !neighbour || prng.chance(contagion.selfWeight) ? id : neighbour;
      silenceRoom(state, target);
      silencedRooms.push(target);
    }
  }

  // 3) ธงเปลี่ยนสไตล์แชตคืนถัดไป
  for (const id of ROOM_IDS) state.rooms[id].chatCompromised = isCompromised(state.rooms[id]);

  for (const id of silencedRooms) {
    const mate = survivingMate(state, id, data.roster, prng);
    if (mate) say({ room: id, from: mate.displayName, text: prng.pick(mate.quirkProfile.roommate.missing), kind: 'CREEPY_HINT' });
    say({ room: null, from: '', text: fillText(prng.pick(texts.roomSilenced), { room: id }), kind: 'SILENCED_NOTICE' });
  }
  if (messages.length === 0) {
    const safe = roomsWithStatus(state.rooms, ROOM_STATUS.SAFE);
    const id = prng.pick(safe);
    if (id) say({ room: id, from: prng.pick(residentsOf(data.roster, id)).displayName, text: speak(state, prng, 'texts:quietMorning', texts.quietMorning), kind: 'QUIET' });
  }
  return { messages, silencedRooms };
}
