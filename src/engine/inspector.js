import { EVENT, FEATURE, GUEST_TYPE, INSPECT_ZONES, ZONE_STATE } from '../core/constants.js';
import { hasMovedOut } from '../core/state.js';
import { personById } from './dormSim.js';
import { onInspect, replyDelay } from './horrorDirector.js';
import { markSpoken } from './lines.js';

// ---------- ชั้น 1: เอกสาร ----------
/**
 * เทียบเฉพาะสิ่งที่ผู้เล่นมองเห็นได้ (เอกสาร vs สมุดทะเบียน vs แขกหน้าป้อม)
 * ไม่ใช้ isMimic หรือ tamperedFields จึงใช้ยืนยันได้ว่าพิรุธทุกอย่างหาเจอจริง
 */
export function compareDocuments(visitor, state, roster) {
  const { idCard, keycard, orderSlip } = visitor.documents;
  const resident = personById(roster, visitor.residentRefId);
  const issues = [];
  const check = (doc, field, same) => { if (!same) issues.push({ doc, field }); };
  const registry = state.rooms[visitor.claimedRoom]?.registryStatus ?? 'UNKNOWN';
  if (registry !== 'SAFE') issues.push({ doc: 'registry', field: registry });
  else if (hasMovedOut(resident)) issues.push({ doc: 'registry', field: 'MOVED_OUT' });
  check('idCard', 'photo', JSON.stringify(idCard.photoLayers) === JSON.stringify(visitor.svgLayers));
  if (visitor.guestType === GUEST_TYPE.RESIDENT) {
    check('idCard', 'fullName', idCard.fields.fullName === resident.fullName);
    check('idCard', 'idCardNumber', idCard.fields.idCardNumber === resident.idCardNumber);
    check('keycard', 'keycardCode', keycard.fields.keycardCode === resident.keycardCode);
  } else if (visitor.guestType === GUEST_TYPE.RIDER) {
    check('orderSlip', 'riderName', orderSlip.fields.riderName === idCard.fields.fullName);
    check('orderSlip', 'customerName', orderSlip.fields.customerName === resident.displayName);
    check('orderSlip', 'room', orderSlip.fields.room === visitor.claimedRoom);
  } else {
    check('idCard', 'fullName', idCard.fields.fullName === visitor.hostNotice.guestName);
  }
  return issues;
}

// ---------- ชั้น 2: พูดคุย ----------
export const questionsLeft = (visitor) => Math.max(0, visitor.dialogueBudget - visitor.dialogueUsed);

export function canAsk(visitor, questionId) {
  const node = visitor.dialogueNodes.find((n) => n.id === questionId);
  if (!node) return 'UNKNOWN_QUESTION';
  if (node.asked) return 'ALREADY_ASKED';
  return questionsLeft(visitor) > 0 ? null : 'NO_QUESTIONS_LEFT';
}

export function askQuestion(state, visitor, questionId, events, data) {
  const node = visitor.dialogueNodes.find((n) => n.id === questionId);
  node.asked = true;
  if (node.lineKey) markSpoken(state, node.lineKey, node.lineIndex);
  visitor.dialogueUsed += 1;
  const delayMs = replyDelay(visitor, events, data.nightConfig);
  visitor.log.push({ prompt: node.prompt, reply: node.reply });
  events.push({ type: EVENT.DIALOGUE_REPLY, questionId, prompt: node.prompt, text: node.reply, delayMs });
}

// ---------- ชั้น 3: ขอตรวจ ----------
/** กฎความเกรงใจ: คืนจำนวนใบเตือนที่เกิดจากการตรวจครั้งนี้ */
function chargeInspection(state, visitor, zone, rules) {
  const outOfTolerance = state.nightTolerance <= 0;
  state.nightTolerance -= 1;
  state.nightStats.checks += 1;
  visitor.toleranceCostApplied += 1;
  if (visitor.isMimic) return 0;

  state.unjustifiedChecks += 1;
  visitor.annoyed = true;
  const justified = visitor.toleranceCostApplied === 1 && visitor.physicalZones[zone].state === ZONE_STATE.FALSE_POSITIVE;
  const entry = state.nightLog.find((e) => e.kind === 'CHECKED_REAL' && e.queueId === visitor.queueId);
  if (entry) entry.justified = false;
  else state.nightLog.push({ kind: 'CHECKED_REAL', queueId: visitor.queueId, room: visitor.claimedRoom, personId: visitor.residentRefId, justified });

  if (state.tutorial) return 0;
  const perWarn = rules.unjustifiedPerWarning ?? 0;
  const reachedLimit = perWarn > 0 && state.unjustifiedChecks % perWarn === 0;
  return outOfTolerance || reachedLimit ? 1 : 0;
}

export function inspectZone(state, visitor, zone, events, rng, data) {
  if (!INSPECT_ZONES.includes(zone)) return false;
  const zoneData = visitor.physicalZones[zone];
  const firstLook = !zoneData.inspected;
  if (firstLook) {
    const warnings = chargeInspection(state, visitor, zone, data.nightConfig.rules);
    if (warnings) {
      state.ownerWarnings += warnings;
      // UI เก็บไว้แจ้งหลังตัดสินใจ ไม่อย่างนั้นใบเตือนจะเฉลยทันทีว่าเป็นคนจริง
      visitor.hiddenWarnings += warnings;
      events.push({ type: EVENT.OWNER_WARNING, reason: 'UNJUSTIFIED_CHECK', total: state.ownerWarnings, deferReveal: true });
    }
    zoneData.inspected = true;
  }
  const delayMs = firstLook ? replyDelay(visitor, events, data.nightConfig) : 0;
  onInspect(visitor, zoneData, firstLook, events, rng, data);
  events.push({
    type: EVENT.INSPECT_RESULT, zone, zoneData: { state: zoneData.state, ruleId: zoneData.ruleId },
    line: zoneData.line, delayMs, firstLook, fullscreen: Boolean(visitor.isMentorMimic)
  });
  return true;
}

export const ACTION_FEATURE = Object.freeze({
  OPEN_DOC: FEATURE.DOCS, OPEN_REGISTRY: FEATURE.REGISTRY, OPEN_BULLETIN: FEATURE.BULLETIN,
  OPEN_LINE: FEATURE.LINE, ASK_ROOMMATE: FEATURE.LINE, ASK: FEATURE.TALK, OPEN_INSPECT: FEATURE.INSPECT, INSPECT_ZONE: FEATURE.INSPECT
});
