// เสียงสังเคราะห์ทั้งหมดด้วย Web Audio API ไม่มีไฟล์เสียง
const AMBIENT_LEVEL = 0.16;
const MASTER_LEVEL = 0.8;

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
    // ambientNeonHum: 50/100Hz ผ่าน low-pass + พัดลมจาก pink noise
    const low = ctx.createBiquadFilter();
    low.type = 'lowpass';
    low.frequency.value = 240;
    low.connect(ambient);
    for (const [freq, type, level] of [[50, 'sawtooth', 0.32], [100, 'triangle', 0.4]]) {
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
    fanTone.frequency.value = 850;
    fanGain.gain.value = 0.6;
    fan.connect(fanTone).connect(fanGain).connect(ambient);
    fan.start();
  }

  function build() {
    ctx = new Ctx();
    noise = pinkBuffer(ctx);
    const limiter = ctx.createDynamicsCompressor();
    master = ctx.createGain();
    master.gain.value = isMuted ? 0 : MASTER_LEVEL;
    master.connect(limiter).connect(ctx.destination);
    ambient = ctx.createGain();
    ambient.gain.value = isCut ? 0 : AMBIENT_LEVEL;
    ambient.connect(master);
    startAmbient();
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
        tone(at + d, { from: 1150, to: 720, type: 'triangle', peak: 0.5, decay: 0.09 });
        tone(at + d, { from: 210, to: 120, peak: 0.6, decay: 0.12 });
      }
    },
    glassBang(at) {
      tone(at, { from: 130, to: 42, peak: 1, decay: 0.5 });
      hiss(at, { freq: 1400, q: 0.5, peak: 1, decay: 0.28 });
      for (const f of [860, 1310, 1970]) tone(at, { from: f, to: f * 0.96, type: 'triangle', peak: 0.16, decay: 0.7 });
    },
    shutterClose(at) {
      for (let i = 0; i < 9; i += 1) hiss(at + i * 0.042, { freq: 2300 - i * 130, q: 2, peak: 0.5, decay: 0.035 });
      tone(at + 0.39, { from: 150, to: 60, peak: 0.7, decay: 0.16 });
    },
    doorUnlock(at) {
      hiss(at, { freq: 3200, q: 4, peak: 0.6, decay: 0.03 });
      tone(at, { from: 118, type: 'sawtooth', peak: 0.16, attack: 0.02, decay: 0.38 });
      hiss(at + 0.42, { freq: 1700, q: 3, peak: 0.8, decay: 0.06 });
      tone(at + 0.42, { from: 190, to: 80, peak: 0.5, decay: 0.14 });
    },
    linePing(at) {
      tone(at, { from: 1175, peak: 0.18, decay: 0.14 });
      tone(at + 0.1, { from: 1568, peak: 0.2, decay: 0.3 });
    },
    paperFlip(at) {
      hiss(at, { freq: 3600, q: 0.8, peak: 0.4, attack: 0.04, decay: 0.09 });
      hiss(at + 0.1, { freq: 2200, q: 0.8, peak: 0.3, attack: 0.02, decay: 0.07 });
    },
    footsteps(at) {
      for (let i = 0; i < 4; i += 1) {
        tone(at + i * 0.46, { from: 95, to: 48, peak: 0.6, decay: 0.12 });
        hiss(at + i * 0.46 + 0.02, { freq: 520, peak: 0.35, decay: 0.07 });
      }
    },
    uiClick(at) {
      hiss(at, { freq: 2600, q: 2, peak: 0.25, decay: 0.025 });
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
      if (!ctx || ctx.state !== 'running' || !Object.hasOwn(sfx, name)) return false;
      sfx[name](ctx.currentTime + 0.01 + delayMs / 1000);
      return true;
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
