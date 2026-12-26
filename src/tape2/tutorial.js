/**
 * Tape #02 Interactive Tutorial (Shift 1 Guided Onboarding + Soft-Fail)
 * รองรับดึงข้อความจาก data/tape2_dialogue_th.json (ฟิลด์ `tutorial`) พร้อมข้อความสำรองภาษาไทยในตัว
 */

export const TAPE2_TUTORIAL_DEFAULTS = Object.freeze({
  badge: '🎓 คู่มือฝึกงาน (ผจก.หนุ่ย)',
  skipLabel: 'ข้ามบทสอน',
  briefing: 'อ่านโพสต์อิทสีเหลืองกับแชต LINE ด้านล่างให้ครบก่อนเริ่มกะ คืนแรกผมอยู่ช่วยสอนให้ทีละขั้นครับ',
  scan: 'ขั้นที่ 1: แตะของบนถาด หรือกดปุ่ม "🔫 ยิงบาร์โค้ด" เพื่อเช็กราคาและดูว่ามีบาร์โค้ดไหม',
  qa: 'ขั้นที่ 2: ลองกดถามลูกค้า 1 คำถาม (อุ่นไหม / รับถุงไหม / จ่ายยังไง) เพื่อฟังอาการแปลกๆ',
  checkout: 'ขั้นที่ 3: ถ้าไม่มีอะไรขัดกฎและราคาปกติ กด "✓ คิดเงินปกติ" ได้เลยครับ',
  rules: 'ขั้นที่ 4: ลองกดเปิด "📌 โพสต์อิทกฎ" ดูทวนได้ตลอดเวลา — ถ้าของไม่มีบาร์โค้ดให้กด "0.- ไร้บาร์โค้ด"',
  decide: 'อ่านกฎครบแล้วตัดสินใจบริการลูกค้าคนนี้ได้เลย (คืนฝึกงานกดพลาดคิวแรกๆ ยังไม่โดนคอมเพลนครับ)',
  ghostTap: '⚠️ เหตุผิดปกติมาแล้ว! รีบกดปุ่มที่ตรงกับกฎโพสต์อิทก่อนแถบแดงหมดเวลา',
  ghostHold: '⚠️ เหตุผิดปกติมาแล้ว! ปุ่มนี้ต้อง "กดค้างไว้" ห้ามปล่อยนิ้วจนกว่าแถบเขียวจะเต็ม (ระวังเสียงเงียบหลอก)',
  softFailHint: 'ผจก.หนุ่ย: ยังไม่ใช่ปุ่มนี้ครับ ลองอ่านกฎแล้วกดใหม่อีกที (คิวฝึกงานยังไม่หักคอมเพลน)'
});

function formatStepLine(step, useHold = false) {
  if (!step || typeof step !== 'object') return null;
  const label = (useHold && step.holdBadge) ? step.holdBadge : step.badge;
  const line = step.managerLine;
  if (label && line) return `${label} — "${line}"`;
  return label || line || null;
}

export function getTutorialCopy(dialogueData) {
  const fromSteps = {};
  if (Array.isArray(dialogueData?.tutorialSteps)) {
    const byId = Object.fromEntries(
      dialogueData.tutorialSteps
        .filter((s) => s && typeof s.id === 'string')
        .map((s) => [s.id, s])
    );
    const rulesText = formatStepLine(byId.t2_tut_rules);
    const scanText = formatStepLine(byId.t2_tut_scan);
    const qaText = formatStepLine(byId.t2_tut_qa);
    const checkoutText = formatStepLine(byId.t2_tut_checkout);
    const ghostTapText = formatStepLine(byId.t2_tut_ghost, false);
    const ghostHoldText = formatStepLine(byId.t2_tut_ghost, true);
    if (rulesText) fromSteps.rules = rulesText;
    if (scanText) fromSteps.scan = scanText;
    if (qaText) fromSteps.qa = qaText;
    if (checkoutText) fromSteps.checkout = checkoutText;
    if (ghostTapText) fromSteps.ghostTap = ghostTapText;
    if (ghostHoldText) fromSteps.ghostHold = ghostHoldText;
  }
  const custom = dialogueData?.tutorial && typeof dialogueData.tutorial === 'object'
    ? dialogueData.tutorial
    : {};
  return { ...TAPE2_TUTORIAL_DEFAULTS, ...fromSteps, ...custom };
}

/**
 * ตรวจว่าคิวปัจจุบันอยู่ในช่วง Soft-Fail ของบทสอนหรือไม่
 * (คืนที่ 1 คิว 1–2 ที่ยังไม่จบ/ยังไม่ข้ามบทสอน)
 */
export function isTape2TutorialSoftFail({ state, phase } = {}) {
  if (!state || state.tutorialDone) return false;
  return state.shift === 1 && phase === 'QUEUE' && state.queueIndex <= 1;
}

/**
 * คืนขั้นตอนบทสอนปัจจุบันสำหรับแสดงแถบแนะนำและไฮไลต์ปุ่มเป้าหมาย
 */
export function getTape2TutorialStep({
  state,
  phase,
  customer = null,
  ghost = null,
  qaAsked = false,
  rulesOpened = false,
  dialogueData = null
} = {}) {
  if (!state || state.tutorialDone || state.shift !== 1) return null;
  if (phase === 'ENDING' || phase === 'SHIFT_CLEAR') return null;

  const copy = getTutorialCopy(dialogueData);

  if (phase === 'BRIEFING') {
    return {
      id: 'BRIEFING',
      badge: copy.badge,
      text: copy.briefing,
      highlight: 'start-shift'
    };
  }

  if (phase === 'GHOST' && ghost) {
    return {
      id: 'GHOST_SURVIVE',
      badge: copy.badge,
      text: ghost.requiresHold ? copy.ghostHold : copy.ghostTap,
      highlight: ghost.protocolAction ? `ghost-act:${ghost.protocolAction}` : null
    };
  }

  if (phase === 'QUEUE') {
    if (state.queueIndex === 0) {
      if (!customer?.scanned) {
        return {
          id: 'SCAN',
          badge: copy.badge,
          text: copy.scan,
          highlight: 'scan-tray'
        };
      }
      if (!qaAsked) {
        return {
          id: 'QA',
          badge: copy.badge,
          text: copy.qa,
          highlight: 'qa'
        };
      }
      return {
        id: 'CHECKOUT',
        badge: copy.badge,
        text: copy.checkout,
        highlight: 'act:CHECKOUT'
      };
    }

    if (state.queueIndex === 1) {
      if (!rulesOpened) {
        return {
          id: 'RULES',
          badge: copy.badge,
          text: copy.rules,
          highlight: 'modal:rules'
        };
      }
      return {
        id: 'DECIDE',
        badge: copy.badge,
        text: copy.decide,
        highlight: null
      };
    }
  }

  return null;
}
