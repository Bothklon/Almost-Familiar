// เสียงสังเคราะห์ทั้งหมดด้วย Web Audio API ไม่มีไฟล์เสียง
// โทนเสียง: บรรยากาศกะดึกนุ่มเบา (dynamic headroom สูง) เพื่อดันจังหวะจั๊มสแกร์ให้สะดุ้งเต็มแรง
const AMBIENT_LEVEL = 0.095;
const MASTER_LEVEL = 0.85;

/** pink noise วนซ้ำ (สูตร Paul Kellet) */
function pinkBuffer(ctx, seconds = 3) {
  const buffer = ctx.createBuffer(1, Math.floor(ctx.sampleRate * seconds), ctx.sampleRate);
  const out = buffer.getChannelData(0);
  let b0 = 0; let b1 = 0; let b2 = 0;
  for (let i = 0; i < out.length; i += 1) {
    const white = Math.random() * 2 - 1;
    b0 = 0.99765 * b0 + white * 0.099046;
    b1 = 0.963 * b1 + white * 0.2965164;
    b2 = 0.57 * b2 + white * 1.0526913;
    out[i] = (b0 + b1 + b2 + white * 0.1848) * 0.16;
  }
  return buffer;
}

export function createSynthAudio({ muted = false } = {}) {
  const Ctx = globalThis.AudioContext ?? globalThis.webkitAudioContext;
  let ctx = null;
  let master = null;
  let ambient = null;
  let noise = null;
  let isMuted = muted;
  let isCut = false;

  function ramp(param, value, seconds) {
    const now = ctx.currentTime;
    param.cancelScheduledValues(now);
    param.setValueAtTime(param.value, now);
    param.linearRampToValueAtTime(value, now + Math.max(0.005, seconds));
  }

  function startAmbient() {
    // บรรยากาศตีสองแบบอ่อนนุ่ม: ฮัมไฟนีออน 50/100Hz โทนอุ่น + ลมพัดลมหายใจช้าๆ
    const low = ctx.createBiquadFilter();
    low.type = 'lowpass';
    low.frequency.value = 210;
    low.connect(ambient);
    for (const [freq, type, level] of [[50, 'sawtooth', 0.24], [100, 'triangle', 0.28]]) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.value = freq;
      gain.gain.value = level;
      osc.connect(gain).connect(low);
      osc.start();
    }
    const fan = ctx.createBufferSource();
    const fanTone = ctx.createBiquadFilter();
    const fanGain = ctx.createGain();
    fan.buffer = noise;
    fan.loop = true;
    fanTone.type = 'lowpass';
    fanTone.frequency.value = 650;
    fanGain.gain.value = 0.48;
    // LFO ช้ามาก (0.11Hz) ให้เสียงลมกลางคืนขยับเบาๆ ไม่แบนแข็ง
    const drift = ctx.createOscillator();
    const driftDepth = ctx.createGain();
    drift.type = 'sine';
    drift.frequency.value = 0.11;
    driftDepth.gain.value = 130;
    drift.connect(driftDepth).connect(fanTone.frequency);
    drift.start();
    fan.connect(fanTone).connect(fanGain).connect(ambient);
    fan.start();
  }

  function build() {
    ctx = new Ctx();
    noise = pinkBuffer(ctx);
    const limiter = ctx.createDynamicsCompressor();
    limiter.threshold.value = -4;
    limiter.knee.value = 6;
    limiter.ratio.value = 10;
    limiter.attack.value = 0.002;
    limiter.release.value = 0.15;
    master = ctx.createGain();
    master.gain.value = isMuted ? 0 : MASTER_LEVEL;
    master.connect(limiter).connect(ctx.destination);
    ambient = ctx.createGain();
    ambient.gain.setValueAtTime(0.0001, ctx.currentTime);
    ambient.connect(master);
    startAmbient();
    if (!isCut) ramp(ambient.gain, AMBIENT_LEVEL, 0.85);
  }

  function envelope(at, peak, attack, decay) {
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, at);
    gain.gain.exponentialRampToValueAtTime(peak, at + attack);
    gain.gain.exponentialRampToValueAtTime(0.0001, at + attack + decay);
    gain.connect(master);
    return gain;
  }
  function tone(at, { from, to = from, type = 'sine', peak = 0.3, attack = 0.004, decay = 0.2 }) {
    const osc = ctx.createOscillator();
    osc.type = type;
    osc.frequency.setValueAtTime(from, at);
    osc.frequency.exponentialRampToValueAtTime(to, at + attack + decay);
    osc.connect(envelope(at, peak, attack, decay));
    osc.start(at);
    osc.stop(at + attack + decay + 0.05);
  }
  function hiss(at, { freq, type = 'bandpass', q = 1, peak = 0.4, attack = 0.003, decay = 0.1 }) {
    const src = ctx.createBufferSource();
    const filter = ctx.createBiquadFilter();
    src.buffer = noise;
    filter.type = type;
    filter.frequency.value = freq;
    filter.Q.value = q;
    src.connect(filter).connect(envelope(at, peak, attack, decay));
    src.start(at, Math.random() * 2);
    src.stop(at + attack + decay + 0.05);
  }

  const sfx = {
    knockGlass(at) {
      for (const d of [0, 0.24, 0.48]) {
        tone(at + d, { from: 1120, to: 700, type: 'triangle', peak: 0.36, decay: 0.09 });
        tone(at + d, { from: 205, to: 118, peak: 0.44, decay: 0.12 });
      }
    },
    glassBang(at) {
      // จังหวะทุบกระจก (คืน 0 Twist A) — หนักแน่นและสะดุ้งชัด
      tone(at, { from: 138, to: 38, peak: 1.15, attack: 0.002, decay: 0.52 });
      hiss(at, { freq: 1450, q: 0.48, peak: 1.1, attack: 0.002, decay: 0.3 });
      for (const f of [860, 1310, 1970]) tone(at, { from: f, to: f * 0.95, type: 'triangle', peak: 0.2, decay: 0.72 });
    },
    monsterLunge(at) {
      // จั๊มสแกร์จัดเต็ม 4 เลเยอร์ (คุมผ่าน limiter ไม่แตกพร่า):
      // 1. Sub-bass slam กระแทกอก
      tone(at, { from: 145, to: 34, type: 'sine', peak: 1.35, attack: 0.002, decay: 0.58 });
      tone(at, { from: 112, to: 40, type: 'triangle', peak: 0.95, attack: 0.002, decay: 0.46 });
      // 2. คอร์ดเพี้ยนสยองขวัญ (tritone + minor 2nd) ผ่าน lowpass กวาดลง
      const stingFilter = ctx.createBiquadFilter();
      stingFilter.type = 'lowpass';
      stingFilter.Q.value = 3.2;
      stingFilter.frequency.setValueAtTime(2800, at);
      stingFilter.frequency.exponentialRampToValueAtTime(880, at + 0.72);
      const stingBus = envelope(at, 0.85, 0.004, 0.76);
      stingFilter.connect(stingBus);
      for (const [from, to] of [[311, 294], [440, 418], [466, 444], [622, 588]]) {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(from, at);
        osc.frequency.exponentialRampToValueAtTime(to, at + 0.75);
        g.gain.value = 0.28;
        osc.connect(g).connect(stingFilter);
        osc.start(at);
        osc.stop(at + 0.82);
      }
      // 3. แรงกระแทกกระจก + สแตติกแตกเต็มหน้าจอ
      hiss(at, { freq: 1650, q: 0.45, peak: 1.25, attack: 0.002, decay: 0.34 });
      hiss(at + 0.04, { freq: 2900, q: 0.9, peak: 0.7, attack: 0.002, decay: 0.22 });
      // 4. เสียงโลหะก้องหลอนค้างเข้าจอดำ
      for (const f of [910, 1385, 2040]) {
        tone(at + 0.015, { from: f, to: f * 0.94, type: 'triangle', peak: 0.18, attack: 0.006, decay: 0.95 });
      }
    },
    shutterClose(at) {
      for (let i = 0; i < 9; i += 1) hiss(at + i * 0.042, { freq: 2200 - i * 120, q: 2, peak: 0.36, decay: 0.035 });
      tone(at + 0.39, { from: 150, to: 60, peak: 0.52, decay: 0.16 });
    },
    doorUnlock(at) {
      hiss(at, { freq: 3000, q: 4, peak: 0.42, decay: 0.03 });
      tone(at, { from: 118, type: 'sawtooth', peak: 0.12, attack: 0.02, decay: 0.38 });
      hiss(at + 0.42, { freq: 1700, q: 3, peak: 0.55, decay: 0.06 });
      tone(at + 0.42, { from: 190, to: 80, peak: 0.38, decay: 0.14 });
    },
    linePing(at) {
      tone(at, { from: 1175, peak: 0.14, decay: 0.14 });
      tone(at + 0.1, { from: 1568, peak: 0.16, decay: 0.3 });
    },
    paperFlip(at) {
      hiss(at, { freq: 3400, q: 0.8, peak: 0.28, attack: 0.04, decay: 0.09 });
      hiss(at + 0.1, { freq: 2100, q: 0.8, peak: 0.22, attack: 0.02, decay: 0.07 });
    },
    footsteps(at) {
      for (let i = 0; i < 4; i += 1) {
        tone(at + i * 0.46, { from: 95, to: 48, peak: 0.42, decay: 0.12 });
        hiss(at + i * 0.46 + 0.02, { freq: 520, peak: 0.24, decay: 0.07 });
      }
    },
    uiClick(at) {
      hiss(at, { freq: 2500, q: 2, peak: 0.18, decay: 0.025 });
    },
    vhsTapeClick(at) {
      // คลิกปุ่มเครื่องเล่นเทป VHS + เสียงเส้น Tracking รูดผ่านเบาๆ ~250ms
      hiss(at, { freq: 2100, q: 2.4, peak: 0.32, attack: 0.002, decay: 0.022 });
      tone(at, { from: 155, to: 68, type: 'triangle', peak: 0.42, attack: 0.003, decay: 0.065 });
      hiss(at + 0.042, { freq: 1450, q: 3, peak: 0.24, attack: 0.002, decay: 0.028 });
      const src = ctx.createBufferSource();
      const filter = ctx.createBiquadFilter();
      src.buffer = noise;
      filter.type = 'bandpass';
      filter.Q.value = 1.6;
      filter.frequency.setValueAtTime(900, at + 0.055);
      filter.frequency.exponentialRampToValueAtTime(2200, at + 0.15);
      filter.frequency.exponentialRampToValueAtTime(1100, at + 0.245);
      src.connect(filter).connect(envelope(at + 0.055, 0.22, 0.02, 0.17));
      src.start(at + 0.055, Math.random() * 2);
      src.stop(at + 0.29);
    },
    neonFlicker(at) {
      // ไฟนีออนป้อมยามกระพริบเบาๆ โทนอุ่นไม่แสบหู
      for (const d of [0, 0.09]) {
        tone(at + d, { from: 100, to: 96, type: 'triangle', peak: 0.14, attack: 0.004, decay: 0.055 });
        hiss(at + d, { freq: 1200, q: 1.8, peak: 0.12, attack: 0.003, decay: 0.045 });
      }
    },
    tapeGlitchTick(at) {
      // สแตติกเทปกระตุกสั้น 75ms สำหรับจังหวะเงาตา 1 เฟรม (ไม่ทำดังเป็นจั๊มสแกร์)
      hiss(at, { freq: 1750, q: 2.2, peak: 0.24, attack: 0.002, decay: 0.065 });
      tone(at, { from: 72, to: 52, type: 'sine', peak: 0.18, attack: 0.004, decay: 0.07 });
    },
    lockedClick(at) {
      // เสียงสลักติดทึบๆ สำหรับปุ่มโหมดที่ยังล็อกอยู่
      tone(at, { from: 190, to: 115, type: 'triangle', peak: 0.22, attack: 0.002, decay: 0.035 });
      tone(at + 0.055, { from: 165, to: 95, type: 'triangle', peak: 0.18, attack: 0.002, decay: 0.04 });
    },
    tapeInsert(at) {
      // Intro: สอดตลับเทปเข้าช่อง + ฝาปิด + มอเตอร์ดูดเทป + สลักล็อก (~0.75 วิ)
      hiss(at, { freq: 1200, q: 1.2, peak: 0.18, attack: 0.03, decay: 0.12 });
      tone(at, { from: 175, to: 92, type: 'triangle', peak: 0.28, attack: 0.003, decay: 0.06 });
      hiss(at + 0.16, { freq: 1950, q: 2.5, peak: 0.3, attack: 0.002, decay: 0.025 });
      tone(at + 0.16, { from: 140, to: 70, type: 'triangle', peak: 0.34, attack: 0.003, decay: 0.07 });
      tone(at + 0.24, { from: 108, to: 165, type: 'triangle', peak: 0.12, attack: 0.05, decay: 0.36 });
      hiss(at + 0.24, { freq: 780, q: 2.5, peak: 0.14, attack: 0.04, decay: 0.34 });
      hiss(at + 0.66, { freq: 2300, q: 3, peak: 0.24, attack: 0.002, decay: 0.02 });
      tone(at + 0.66, { from: 125, to: 65, type: 'triangle', peak: 0.26, attack: 0.002, decay: 0.05 });
    },
    cameraDropBreak(at) {
      // Outro ฉากจบร้าย: จอร้าว + กล้องตกกระแทกพื้น + สแตติกแตก (~0.65 วิ)
      hiss(at, { freq: 3200, q: 1.4, peak: 0.75, attack: 0.002, decay: 0.09 });
      tone(at, { from: 1820, to: 1560, type: 'triangle', peak: 0.22, attack: 0.002, decay: 0.14 });
      tone(at + 0.015, { from: 2650, to: 2210, type: 'triangle', peak: 0.18, attack: 0.002, decay: 0.12 });
      tone(at + 0.08, { from: 128, to: 36, type: 'sine', peak: 1.05, attack: 0.002, decay: 0.32 });
      tone(at + 0.08, { from: 210, to: 78, type: 'triangle', peak: 0.65, attack: 0.002, decay: 0.16 });
      hiss(at + 0.1, { freq: 1450, q: 0.6, peak: 0.85, attack: 0.004, decay: 0.34 });
      tone(at + 0.26, { from: 165, to: 88, type: 'triangle', peak: 0.32, attack: 0.002, decay: 0.08 });
      hiss(at + 0.26, { freq: 1900, q: 2, peak: 0.26, attack: 0.002, decay: 0.05 });
    },
    tapeSlowStop(at) {
      // Outro: เทปสปีดตกวืดดับ + กดปุ่ม STOP ตัดเงียบ (~0.55 วิ)
      tone(at, { from: 185, to: 42, type: 'triangle', peak: 0.24, attack: 0.015, decay: 0.4 });
      tone(at, { from: 94, to: 28, type: 'sine', peak: 0.22, attack: 0.015, decay: 0.4 });
      const src = ctx.createBufferSource();
      const filter = ctx.createBiquadFilter();
      src.buffer = noise;
      filter.type = 'bandpass';
      filter.Q.value = 1.8;
      filter.frequency.setValueAtTime(1400, at);
      filter.frequency.exponentialRampToValueAtTime(380, at + 0.38);
      src.connect(filter).connect(envelope(at, 0.18, 0.02, 0.36));
      src.start(at, Math.random() * 2);
      src.stop(at + 0.44);
      hiss(at + 0.45, { freq: 2400, q: 3, peak: 0.34, attack: 0.002, decay: 0.022 });
      tone(at + 0.45, { from: 145, to: 62, type: 'triangle', peak: 0.4, attack: 0.002, decay: 0.065 });
    },
    tapeEjectPlace(at) {
      // Outro → ลูปกลับ Intro: ดีดตลับเทปออก + วางลงโต๊ะไม้ (~0.80 วิ)
      hiss(at, { freq: 1900, q: 2.8, peak: 0.24, attack: 0.002, decay: 0.025 });
      tone(at, { from: 155, to: 82, type: 'triangle', peak: 0.26, attack: 0.003, decay: 0.06 });
      tone(at + 0.07, { from: 150, to: 95, type: 'triangle', peak: 0.1, attack: 0.02, decay: 0.24 });
      hiss(at + 0.07, { freq: 820, q: 2.2, peak: 0.11, attack: 0.02, decay: 0.22 });
      tone(at + 0.52, { from: 175, to: 92, type: 'triangle', peak: 0.3, attack: 0.002, decay: 0.065 });
      hiss(at + 0.52, { freq: 1650, q: 2.2, peak: 0.2, attack: 0.002, decay: 0.028 });
      tone(at + 0.62, { from: 215, to: 130, type: 'triangle', peak: 0.16, attack: 0.002, decay: 0.045 });
      hiss(at + 0.62, { freq: 2100, q: 2.5, peak: 0.14, attack: 0.002, decay: 0.02 });
    }
  };

  return {
    /** ต้องเรียกจากการแตะจริงของผู้เล่น (ข้อบังคับของเบราว์เซอร์มือถือ) */
    unlock() {
      if (!Ctx) return;
      try {
        if (!ctx) build();
        if (ctx.state !== 'running') ctx.resume().catch(() => {});
      } catch {
        ctx = null; // เครื่องไม่มีเสียง เกมยังเล่นต่อได้
      }
    },
    play(name, delayMs = 0) {
      if (!ctx || !Object.hasOwn(sfx, name)) return false;
      const trigger = () => {
        if (ctx && ctx.state === 'running') sfx[name](ctx.currentTime + 0.01 + delayMs / 1000);
      };
      if (ctx.state === 'running') { trigger(); return true; }
      if (ctx.state === 'suspended') {
        ctx.resume().then(trigger).catch(() => {});
        return true;
      }
      return false;
    },
    cutoff(rampSec = 0.05) {
      isCut = true;
      if (ctx) ramp(ambient.gain, 0, rampSec);
    },
    restore(fadeMs = 1800) {
      isCut = false;
      if (ctx) ramp(ambient.gain, AMBIENT_LEVEL, fadeMs / 1000);
    },
    setMuted(value) {
      isMuted = value;
      if (ctx) ramp(master.gain, value ? 0 : MASTER_LEVEL, 0.05);
    },
    names: Object.keys(sfx),
    /** ใช้ตรวจสอบเท่านั้น */
    debug: () => ({ state: ctx?.state ?? 'none', ambient: ambient?.gain.value ?? null, master: master?.gain.value ?? null })
  };
}
