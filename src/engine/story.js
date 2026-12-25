// เนื้อเรื่องหลัก: สมุดหอประจำคืน ข้อความจากพี่ทศกับป้าแต๋ว โน้ตของคนในป้อม และคนหน้าเหมือนเราในคืนสุดท้าย
import { GUEST_TYPE, INSPECT_ZONES, MODE, REACTION, EVENT, ZONE_STATE } from '../core/constants.js';

export const nightStory = (state, story) =>
  (state.mode === MODE.CAMPAIGN && story?.nights.find((n) => n.night === state.night)) || null;

/** คืนที่ต้องเขียนโน้ตของตัวเองก่อนเริ่มกะ */
export const notePending = (state, story) => Boolean(nightStory(state, story)?.choice && !state.guardNote);

/** เซฟที่ข้ามคืนเลือกมาแล้ว ถือว่าปล่อยช่องว่างไว้ (ตัวเลือกสุดท้าย) */
export const chosenNote = (state, story) =>
  story?.choice.options.find((o) => o.id === state.guardNote) ?? story?.choice.options.at(-1) ?? null;

/** ภาพสำรองระหว่างรอภาพวาดคนในป้อม ใส่ choice.double.svgLayers ใน story เพื่อแทนที่ */
const GUARD_LAYERS = {
  baseFace: 'face_oval_01', hair: 'hair_short_01', eyes: 'eyes_round_01', mouth: 'mouth_smile_01',
  outfit: 'outfit_guard_01', accessory: 'acc_none', palette: { skin: 1, hair: '#2b2430', top: '#4d6278' }
};
const DOUBLE_ANOMALY = { eyes: 'anom_dead_eyes' };

/** คนสุดท้ายของคืน 15: หน้าเหมือนคนในป้อม ไม่มีเอกสาร จับได้จากโน้ตที่ผู้เล่นเขียนเอง */
export function guardDouble(state, data) {
  const { story, anomalies, nightConfig } = data;
  const { double } = story.choice;
  const note = chosenNote(state, story);
  const physicalZones = Object.fromEntries(INSPECT_ZONES.map((zone) => {
    const rule = anomalies.anomalies.find((a) => a.id === DOUBLE_ANOMALY[zone]);
    return [zone, {
      state: rule ? ZONE_STATE.ANOMALY : ZONE_STATE.NORMAL, ruleId: rule?.id ?? null, inspected: false,
      line: double.annoyed, svgOverride: rule?.svgOverride ?? null
    }];
  }));
  return {
    queueId: `n${state.night}_double`, guestType: GUEST_TYPE.RESIDENT, claimedRoom: null, residentRefId: null,
    personId: 'guard_double', displayName: '', svgLayers: structuredClone(double.svgLayers ?? GUARD_LAYERS),
    anomalyOverrides: Object.assign({}, ...Object.values(physicalZones).map((z) => z.svgOverride ?? {})),
    isMimic: true, isGuardDouble: true, isDoubleKnock: false,
    documents: { idCard: null, keycard: null, orderSlip: null },
    dialogueBudget: 1, dialogueUsed: 0,
    dialogueNodes: [{ id: 'q_note', prompt: note.doubleAsk, reply: note.doubleReply, isAnomalous: true, asked: false }],
    lineContradiction: null, contradictionFired: false, hostNotice: null, physicalZones,
    toleranceCostApplied: 0, hiddenWarnings: 0, annoyed: false, audioCut: false,
    horrorProfile: {
      audioCutoffOnEnter: true, audioCutoffOnInspect: true, uncannyDelayMs: nightConfig.timing.mimicDelayMs[1], counterReactionChance: 0
    },
    greeting: double.greeting, log: []
  };
}

export const doubleDenied = (story) => ({
  type: EVENT.COUNTER_REACTION, kind: REACTION.TALK_BACK_CREEPY, text: story.choice.double.denied
});

/** ตอนจบที่รอด: คนที่ยังเป็นตัวเองอยู่ได้เฉลยความลับกับชีวิตหลังจากนั้น */
export function survivors(state, roster, story, roommates) {
  const lost = (room) => ['BREACHED', 'SILENCED'].includes(state.rooms[room].status);
  const safe = roster.residents.filter((r) => r.initialStatus !== 'VACANT' && !lost(r.room));
  const pairs = roommates ? state.pairRooms.filter((room) => !lost(room)) : [];
  return [
    ...[...safe, ...roster.riders, ...roster.overnightGuests].map((p) => ({ name: p.displayName, room: p.room ?? null, ...story?.arcs?.[p.id] })),
    ...pairs.map((room) => ({ name: roommates.pairs[room].title, room, ...roommates.pairs[room] }))
  ].filter((p) => p.epilogue);
}

/** ความจริงของหอ รอบที่มีห้องคู่ใช้ประโยคที่ป้าแต๋วแหกกฎแทน */
export const loreLines = (state, story, roommates) => story.lore.map((line, i) =>
  (state.pairRooms.length && roommates?.loreReplace?.index === i ? roommates.loreReplace.text : line));

export function validateStory(story, roster, campaignNights) {
  if (!story) return [];
  const errors = [];
  const need = (cond, msg) => { if (!cond) errors.push(`story: ${msg}`); };
  const str = (v) => typeof v === 'string' && v.length > 0;
  const nights = story.nights ?? [];
  for (let n = 1; n <= campaignNights; n += 1) {
    const night = nights.find((x) => x.night === n);
    need(night && str(night.title) && str(night.page) && str(night.morning), `คืน ${n} ต้องมี title, page, morning`);
    need((night?.messages ?? []).every((m) => str(m.from) && str(m.text)), `คืน ${n}: messages ต้องมี from และ text`);
  }
  const options = story.choice?.options ?? [];
  need(options.length > 0, 'choice.options ต้องมีอย่างน้อย 1 ตัวเลือก');
  for (const o of options) {
    need(/^[a-z_]{1,20}$/.test(o.id ?? ''), `choice.${o.id}: id ใช้ a-z กับ _ เท่านั้น`);
    for (const k of ['label', 'react', 'night13', 'doubleAsk', 'doubleReply']) need(str(o[k]), `choice.${o.id}.${k}: ข้อความว่าง`);
  }
  for (const k of ['greeting', 'annoyed', 'denied']) need(str(story.choice?.double?.[k]), `choice.double.${k}: ข้อความว่าง`);
  const ids = new Set([...roster.residents, ...roster.riders, ...roster.overnightGuests].map((p) => p.id));
  for (const [id, arc] of Object.entries(story.arcs ?? {})) {
    need(ids.has(id), `arcs.${id}: ไม่พบคนนี้`);
    for (const act of arc.acts ?? []) {
      need(Number.isInteger(act.from) && act.to >= act.from, `arcs.${id}: ช่วงคืนไม่ถูกต้อง`);
      need(str(act.talk) && str(act.mimicTalk), `arcs.${id}: talk และ mimicTalk ต้องมีคู่กัน`);
    }
  }
  return errors;
}
