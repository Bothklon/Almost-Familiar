import { createPrng } from '../core/prng.js';

export const TAPE2_ENTITY = Object.freeze({
  REAL: 'REAL',
  FAKE: 'FAKE',
  GHOST: 'GHOST'
});

export const TAPE2_ACTION = Object.freeze({
  CHECKOUT: 'CHECKOUT',
  REFUSE: 'REFUSE',
  AVOID_GAZE: 'AVOID_GAZE',
  HIDE_COUNTER: 'HIDE_COUNTER',
  ZERO_CHECKOUT: 'ZERO_CHECKOUT',
  CUT_LIGHTS: 'CUT_LIGHTS',
  SKIP_MICROWAVE: 'SKIP_MICROWAVE'
});

export const PENALTY_TIER = Object.freeze({
  NONE: 'NONE',
  SOFT_COMPLAINT: 'SOFT_COMPLAINT',
  HARD_BREACH: 'HARD_BREACH',
  GHOST_LETHAL: 'GHOST_LETHAL'
});

/**
 * ตรวจว่าบริบทลูกค้าตรงกับเงื่อนไขของกฎหรือไม่
 * condition รองรับ: timeSlotGte, noDoorChime, itemTags, customerTags, paymentType, requestedAction, entityTypes
 */
export function matchesCondition(condition, ctx) {
  if (!condition || typeof condition !== 'object') return false;
  if (Number.isFinite(condition.timeSlotGte) && !(Number(ctx.timeSlot) >= condition.timeSlotGte)) {
    return false;
  }
  if (typeof condition.noDoorChime === 'boolean' && Boolean(ctx.noDoorChime) !== condition.noDoorChime) {
    return false;
  }
  if (condition.paymentType && ctx.paymentType !== condition.paymentType) {
    return false;
  }
  if (condition.requestedAction && ctx.requestedAction !== condition.requestedAction) {
    return false;
  }
  if (Array.isArray(condition.entityTypes) && condition.entityTypes.length > 0) {
    if (!condition.entityTypes.includes(ctx.entityType)) return false;
  }
  if (Array.isArray(condition.itemTags) && condition.itemTags.length > 0) {
    const items = Array.isArray(ctx.itemTags) ? ctx.itemTags : [];
    if (!condition.itemTags.every((tag) => items.includes(tag))) return false;
  }
  if (Array.isArray(condition.customerTags) && condition.customerTags.length > 0) {
    const tags = Array.isArray(ctx.customerTags) ? ctx.customerTags : [];
    if (!condition.customerTags.every((tag) => tags.includes(tag))) return false;
  }
  return true;
}

/**
 * ตรวจชุดกฎประจำคืนว่ามีกฎซ้ำหรือขัดแย้งกันเอง (Conflict Matrix) หรือไม่
 * คืนค่า { valid: boolean, conflicts: Array<{ a: string, b: string, reason: string }> }
 */
export function validateRuleSet(rules) {
  const conflicts = [];
  if (!Array.isArray(rules)) return { valid: false, conflicts: [{ a: '', b: '', reason: 'rules must be an array' }] };

  const byId = new Map();
  for (const rule of rules) {
    if (!rule?.id) continue;
    if (byId.has(rule.id)) {
      conflicts.push({ a: rule.id, b: rule.id, reason: 'duplicate_id' });
    } else {
      byId.set(rule.id, rule);
    }
  }

  const seenPairs = new Set();
  for (const rule of rules) {
    const list = Array.isArray(rule?.conflictsWith) ? rule.conflictsWith : [];
    for (const otherId of list) {
      if (!byId.has(otherId)) continue;
      const pairKey = [rule.id, otherId].sort().join('::');
      if (seenPairs.has(pairKey)) continue;
      seenPairs.add(pairKey);
      conflicts.push({ a: rule.id, b: otherId, reason: 'explicit_conflict' });
    }
  }

  return { valid: conflicts.length === 0, conflicts };
}

/**
 * สุ่มเลือกชุดกฎประจำคืนแบบการันตีไม่ขัดกันเอง (ใช้ seeded PRNG)
 */
export function selectDailyRules(rulePool, count, seed, pinnedIds = []) {
  const pool = Array.isArray(rulePool) ? rulePool : [];
  const chosen = [];
  const chosenIds = new Set();

  const canAdd = (candidate) => {
    if (!candidate?.id || chosenIds.has(candidate.id)) return false;
    const candidateConflicts = new Set(candidate.conflictsWith || []);
    for (const existing of chosen) {
      if (candidateConflicts.has(existing.id)) return false;
      if (Array.isArray(existing.conflictsWith) && existing.conflictsWith.includes(candidate.id)) return false;
    }
    return true;
  };

  for (const pid of pinnedIds) {
    const found = pool.find((r) => r.id === pid);
    if (found && canAdd(found)) {
      chosen.push(found);
      chosenIds.add(found.id);
    }
  }

  const rng = createPrng(seed);
  const candidates = rng.shuffle(pool.filter((r) => !chosenIds.has(r.id)));
  for (const cand of candidates) {
    if (chosen.length >= count) break;
    if (canAdd(cand)) {
      chosen.push(cand);
      chosenIds.add(cand.id);
    }
  }

  return chosen;
}

/**
 * ประเมินการตัดสินใจของผู้เล่นต่อ 1 คิว ตามลำดับความสำคัญตายตัว:
 * 1. GHOST_PROTOCOL (ตัวผี -> กฎฉุกเฉินมาก่อนเสมอ)
 * 2. DAILY_RULE (กฎประจำคืน เรียงตาม priority มากไปน้อย)
 * 3. NORMAL_SERVICE (บริการปกติ = CHECKOUT)
 */
export function evaluateDecision(ctx, activeRules, playerAction) {
  const entityType = ctx?.entityType || TAPE2_ENTITY.REAL;

  // 1. ลำดับสูงสุด: ตัวผี (ไม่สนใจกฎซื้อขายปกติ)
  if (entityType === TAPE2_ENTITY.GHOST) {
    const expectedAction = ctx.ghostProtocolAction || TAPE2_ACTION.HIDE_COUNTER;
    const ok = playerAction === expectedAction;
    return {
      ok,
      priorityLayer: 'GHOST_PROTOCOL',
      expectedAction,
      matchedRuleId: ctx.ghostRuleId || 'ghost_protocol',
      matchedRuleTitle: ctx.ghostRuleTitle || 'กฎฉุกเฉินรับมือตัวผี',
      penaltyTier: ok ? PENALTY_TIER.NONE : PENALTY_TIER.GHOST_LETHAL,
      reason: ok ? 'รับมือตามกฎฉุกเฉินได้ทัน' : 'ทำผิดกฎรับมือตัวผี'
    };
  }

  // 2. ลำดับรอง: กฎประจำคืน (เรียง priority สูง -> ต่ำ)
  const sortedRules = [...(Array.isArray(activeRules) ? activeRules : [])]
    .sort((a, b) => (b.priority || 0) - (a.priority || 0));

  const matched = sortedRules.find((rule) => matchesCondition(rule.condition, ctx));

  if (matched) {
    const expectedAction = matched.requiredAction;
    const ok = playerAction === expectedAction;
    if (ok) {
      return {
        ok: true,
        priorityLayer: 'DAILY_RULE',
        expectedAction,
        matchedRuleId: matched.id,
        matchedRuleTitle: matched.title || matched.id,
        // คนจริงที่โดนปฏิบัติตามกฎเคร่งครัด อาจบ่น (soft complaint) แต่ไม่ถือว่าผู้เล่นทำผิดกฎ
        penaltyTier: entityType === TAPE2_ENTITY.REAL && matched.realCustomerComplains
          ? PENALTY_TIER.SOFT_COMPLAINT
          : PENALTY_TIER.NONE,
        reason: entityType === TAPE2_ENTITY.REAL && matched.realCustomerComplains
          ? 'ทำตามกฎถูกต้อง แต่ลูกค้าตัวจริงไม่พอใจ'
          : 'ทำตามกฎประจำคืนถูกต้อง'
      };
    }

    return {
      ok: false,
      priorityLayer: 'DAILY_RULE',
      expectedAction,
      matchedRuleId: matched.id,
      matchedRuleTitle: matched.title || matched.id,
      penaltyTier: entityType === TAPE2_ENTITY.FAKE ? PENALTY_TIER.HARD_BREACH : PENALTY_TIER.SOFT_COMPLAINT,
      reason: entityType === TAPE2_ENTITY.FAKE
        ? `เผลอแหกกฎ "${matched.title || matched.id}" กับตัวปลอม`
        : `ฝ่าฝืนกฎ "${matched.title || matched.id}"`
    };
  }

  // 3. ลำดับพื้นฐาน: บริการปกติ
  const ok = playerAction === TAPE2_ACTION.CHECKOUT;
  return {
    ok,
    priorityLayer: 'NORMAL_SERVICE',
    expectedAction: TAPE2_ACTION.CHECKOUT,
    matchedRuleId: null,
    matchedRuleTitle: 'บริการลูกค้าปกติ',
    penaltyTier: ok ? PENALTY_TIER.NONE : PENALTY_TIER.SOFT_COMPLAINT,
    reason: ok ? 'คิดเงินเรียบร้อย' : 'ปฏิเสธลูกค้าที่ไม่ได้เข้าเงื่อนไขกฎ'
  };
}
