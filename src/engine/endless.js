// สูตรความยากของแต่ละคืน (แคมเปญอ่านจากตาราง, Endless คำนวณจากสูตรใน night_config.json)
const capped = (base, step, cap, level) => Math.min(cap, base + step * level);

export function resolveNightConfig(night, nightConfig) {
  const { nights, rules, endless } = nightConfig;
  if (night <= rules.campaignNights) {
    const block = nights.find((b) => night >= b.from && night <= b.to) ?? nights[0];
    return { ...block, night, queueCount: block.queueCounts[night - block.from] ?? block.queueCounts[0] };
  }
  const level = night - rules.campaignNights;
  const last = nights[nights.length - 1];
  const queueCount = Math.min(endless.queueCap, endless.queueBase + Math.floor(level / endless.queueStep));
  const mimicRate = capped(endless.mimicRateBase, endless.mimicRateStep, endless.mimicRateCap, level);
  const mimics = Math.max(1, Math.min(queueCount - 1, Math.round(queueCount * mimicRate)));
  return {
    ...last,
    night,
    queueCount,
    mimicRate,
    mimicRange: [mimics, mimics],
    doubleKnockChance: capped(endless.doubleKnockBase, endless.doubleKnockStep, endless.doubleKnockCap, level)
  };
}

export const endlessLevel = (night, nightConfig) => Math.max(0, night - nightConfig.rules.campaignNights);

/** บันทึกคืนสูงสุดที่ "รอดถึงเช้า" ในโหมด Endless */
export function recordEndlessNight(state) {
  state.bestEndlessNight = Math.max(state.bestEndlessNight, state.night);
}
