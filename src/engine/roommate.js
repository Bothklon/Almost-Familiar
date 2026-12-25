// ห้องคู่: ไลน์ถามรูมเมตว่าคนที่มาเคาะอยู่ห้องหรือยัง พยานคนนี้จำผิดได้ และถ้าห้องโดนสวมรอยแล้วจะชมให้ทุกคน
import { EVENT, GUEST_TYPE, MODE, ROOM_STATUS } from '../core/constants.js';
import { hasMovedOut } from '../core/state.js';
import { fillText, isCompromised, personById, pushChat, residentsOf } from './dormSim.js';
import { speak } from './lines.js';

/**
 * รูมเมตที่ไลน์ถามได้ ใช้เฉพาะสิ่งที่ผู้เล่นรู้อยู่แล้ว (สมุดหอ กับชื่อที่คนหน้าป้อมอ้าง)
 * ปุ่มถามจึงไม่เฉลยว่าใครปลอม หรือห้องไหนโดนสวมรอย
 */
export function roommateOf(state, visitor, roster) {
  if (visitor?.guestType !== GUEST_TYPE.RESIDENT || !visitor.claimedRoom) return null;
  if (state.rooms[visitor.claimedRoom].registryStatus !== ROOM_STATUS.SAFE) return null;
  if (hasMovedOut(personById(roster, visitor.residentRefId))) return null;
  return residentsOf(roster, visitor.claimedRoom).find((r) => r.id !== visitor.residentRefId) ?? null;
}

/** คนที่อยู่ห้องนี้มาตั้งแต่คืนแรก (เซฟที่ cast หายใช้คนแรกของห้อง) */
export const hostOf = (state, roster, room) => personById(roster, state.cast[room]) ?? residentsOf(roster, room)[0];

/** ตัวจริงของคนนี้ยังอยู่ข้างนอกคืนนี้: มีคิวแต่ยังไม่ได้เข้าหอ */
const isOutside = (state, id) => state.queue.some((v) => !v.isMimic && v.personId === id && !v.admitted);

/** ชนิดคำตอบ: noReply = รูมเมตเองก็ยังไม่กลับ, mistaken = เดาว่าอยู่ในห้อง (ถูกบ้างผิดบ้าง) */
function answerKind(state, visitor, mate, rng, { unsureChance, wrongChance, guessChance }) {
  if (isCompromised(state.rooms[visitor.claimedRoom])) return 'mimic';
  if (isOutside(state, mate.id)) return 'noReply';
  if (rng.chance(unsureChance)) return 'unsure';
  const wrong = rng.chance(wrongChance);
  if (isOutside(state, visitor.residentRefId)) return wrong ? 'mistaken' : 'out';
  if (wrong) return 'out';
  return rng.chance(guessChance) ? 'mistaken' : 'home';
}

export function askRoommate(state, visitor, mate, data, rng, events) {
  const { nightConfig: { rules, timing }, roommates } = data;
  const { displayName: name } = personById(data.roster, visitor.residentRefId);
  const kind = answerKind(state, visitor, mate, rng, rules.pairs);
  const text = kind === 'noReply' ? `(${rng.pick(roommates.noReply)})`
    : speak(state, rng, `${mate.id}:roommate:${kind}`, mate.quirkProfile.roommate[kind]);
  visitor.roommateAsked = true;
  pushChat(state, events, { from: 'ป้อมยาม', text: fillText(roommates.prompts.witness, { name }), kind: 'ME', read: true });
  events.push({ type: EVENT.LINE_TYPING, room: mate.room, from: mate.displayName, ms: timing.typingMs });
  pushChat(state, events, { room: mate.room, from: mate.displayName, text, kind: 'ROOMMATE' });
}

/** ไลน์ป้าแต๋วเรื่องห้องคู่ และคำทักของเจ้าของห้องในคืนแรกที่อยู่ด้วยกัน (ห้องไม่อยู่คืนนั้น ทักตอนกลับมา) */
export function pairNightChat(state, events, { roommates, roster, nightConfig }, rng) {
  if (!roommates || !state.pairRooms.length) return;
  const { fromNight } = nightConfig.rules.pairs;
  const endless = state.mode === MODE.ENDLESS;
  const night = endless && state.night === nightConfig.endless.startNight ? fromNight : state.night;
  for (const { from, text } of roommates.nights.filter((n) => n.night === night)) pushChat(state, events, { from, text, kind: 'STORY', read: true });
  if (night < fromNight) return;
  for (const room of state.pairRooms) {
    const key = `${room}:moveIn:q_story`;
    if (state.spoken[key] || state.rooms[room].status !== ROOM_STATUS.SAFE) continue;
    state.spoken[key] = [0];
    const host = hostOf(state, roster, room);
    pushChat(state, events, { room, from: host.displayName, text: rng.pick(host.quirkProfile.roommate.moveIn), kind: 'STORY', read: true });
  }
}

/** บทคุยกันของคู่ คืนละ 1 คู่ เล่าเฉพาะห้องที่ยังเป็นตัวเองอยู่ (คีย์ลงท้าย q_story จึงเล่าใหม่ทุกรอบ) */
export function pairBeat(state, events, { roommates, roster }, pairs) {
  for (const room of roommates ? pairs : []) {
    const key = `${room}:pair:q_story`;
    const at = roommates.pairs[room].beats.findIndex((b) => state.night >= b.from && state.night <= b.to);
    if (at < 0 || state.rooms[room].status !== ROOM_STATUS.SAFE || state.spoken[key]?.includes(at)) continue;
    state.spoken[key] = [...(state.spoken[key] ?? []), at];
    for (const { from, text } of roommates.pairs[room].beats[at].messages) {
      pushChat(state, events, { room, from: personById(roster, from).displayName, text, kind: 'STORY' });
    }
    return;
  }
}

export function validateRoommates(file, roster) {
  if (!file) return ['roommates: ไม่มีไฟล์บทห้องคู่'];
  const errors = [];
  const need = (cond, msg) => { if (!cond) errors.push(`roommates: ${msg}`); };
  const str = (v) => typeof v === 'string' && v.length > 0;
  const list = (v) => Array.isArray(v) && v.length > 0 && v.every(str);
  need(str(file.prompts?.witness) && str(file.prompts?.door), 'prompts ต้องมี witness และ door');
  need(list(file.noReply) && str(file.registry), 'ต้องมี noReply และ registry');
  need((file.nights ?? []).every((n) => Number.isInteger(n.night) && str(n.from) && str(n.text)), 'nights ต้องมี night, from, text');
  for (const { id, room } of roster.residents) {
    if (roster.residents.filter((r) => r.room === room).length < 2) continue;
    const own = file.residents?.[id] ?? {};
    for (const k of ['away', 'inside', 'mimicWitness', 'doorTalk', 'doorMimicTalk', 'chat', 'suspicious']) need(list(own[k]), `residents.${id}.${k}: ต้องมีอย่างน้อย 1 ข้อความ`);
    for (const k of ['moveIn', 'mistaken', 'unsure', 'missing']) need(str(own[k]), `residents.${id}.${k}: ต้องเป็นข้อความ`);
    const pair = file.pairs?.[room];
    for (const k of ['title', 'secret', 'epilogue']) need(str(pair?.[k]), `pairs.${room}.${k}: ต้องเป็นข้อความ`);
    for (const b of pair?.beats ?? []) {
      need(b.to >= b.from && b.messages?.length && b.messages.every((m) => str(m.text) && roster.residents.some((r) => r.id === m.from && r.room === room)),
        `pairs.${room}.beats: ช่วงคืนหรือคนพูดไม่ถูกต้อง`);
    }
  }
  return errors;
}
