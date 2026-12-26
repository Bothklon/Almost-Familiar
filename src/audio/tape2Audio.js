// โมดูลเสียงสังเคราะห์สำหรับเทป #02 (ร้านสะดวกซื้อกะดึก — Rules Horror & Jump-First)
// Web Audio API ล้วน ไม่มี dependency ภายนอก ไม่มีไฟล์เสียง
// รองรับกฎเบราว์เซอร์มือถือ (unlock หลังแตะจอครั้งแรก + จำสถานะปิด/เปิดเสียงใน localStorage)
// คุมระดับเสียงผ่าน Limiter และจูนย่าน 150–260Hz ให้ชัดบนลำโพงมือถือโดยไม่แสบหู

const AMBIENT_LEVEL = 0.095;
const MASTER_LEVEL = 0.85;
const DEFAULT_MUTE_KEY = 'af_muted';

export const TAPE2_MOODS = Object.freeze([
  'store_shift',
  'ghost_presence',
  'duck_hold',
  'morning',
  'title'
]);

const MOOD_SET = new Set(TAPE2_MOODS);

/** อ่าน/เขียนสถานะ mute อย่างปลอดภัยทั้งบนเบราว์เซอร์และ Node test */
function readSavedMute(key, fallback) {
  try {
    const raw = globalThis.localStorage?.getItem(key);
    if (raw === '1' || raw === 'true') return true;
    if (raw === '0' || raw === 'false') return false;
  } catch {
    // โหมดส่วนตัวหรือไม่มี localStorage
  }
  return Boolean(fallback);
}

function writeSavedMute(key, value) {
  try {
    globalThis.localStorage?.setItem(key, value ? '1' : '0');
  } catch {
    // ข้ามได้หากเบราว์เซอร์บล็อก storage
  }
}

/** สร้าง pink noise วนซ้ำ (สูตร Paul Kellet) */
function createPinkNoiseBuffer(ctx, seconds = 3) {
  const length = Math.floor(ctx.sampleRate * seconds);
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const out = buffer.getChannelData(0);
  let b0 = 0;
  let b1 = 0;
  let b2 = 0;
  for (let i = 0; i < length; i += 1) {
    const white = Math.random() * 2 - 1;
    b0 = 0.99765 * b0 + white * 0.099046;
    b1 = 0.963 * b1 + white * 0.2965164;
    b2 = 0.57 * b2 + white * 1.0526913;
    out[i] = (b0 + b1 + b2 + white * 0.1848) * 0.16;
  }
  return buffer;
}

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

export function createTape2Audio({ muted, storageKey = DEFAULT_MUTE_KEY } = {}) {
  const Ctx = globalThis.AudioContext ?? globalThis.webkitAudioContext;
  let ctx = null;
  let master = null;
  let ambientBus = null;
  let ambientFilter = null;
  let humGain = null;
  let coolerGain = null;
  let airGain = null;
  let airFilter = null;
  let dreadBus = null;
  let tinnitusGain = null;
  let noiseBuffer = null;

  let isMuted = muted !== undefined ? Boolean(muted) : readSavedMute(storageKey, false);
  let isCut = false;
  let currentMood = 'store_shift';
  let panicProgress = 0; // 0..1 เร่งความถี่หัวใจช่วงนับถอยหลัง 4.2–6.8 วิ
  let moodTimer = null;
  let motifStep = 0;

  function ramp(param, value, seconds) {
    if (!ctx || !param) return;
    const now = ctx.currentTime;
    param.cancelScheduledValues(now);
    param.setValueAtTime(param.value, now);
    param.linearRampToValueAtTime(value, now + Math.max(0.005, seconds));
  }

  function clearMoodTimer() {
    if (moodTimer !== null) {
      clearTimeout(moodTimer);
      moodTimer = null;
    }
  }

  /** สร้างปลายทางที่รองรับ Stereo Panning (fallback ตรงเข้า master ถ้าเบราว์เซอร์ไม่รองรับ) */
  function createPanDest(pan = 0) {
    if (!ctx || !master) return null;
    if (typeof ctx.createStereoPanner === 'function' && pan !== 0) {
      const panner = ctx.createStereoPanner();
      panner.pan.value = clamp(pan, -1, 1);
      panner.connect(master);
      return panner;
    }
    return master;
  }

  function createEnvelope(at, peak, attack, decay, dest = master) {
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, at);
    gain.gain.exponentialRampToValueAtTime(Math.max(0.0002, peak), at + Math.max(0.002, attack));
    gain.gain.exponentialRampToValueAtTime(0.0001, at + Math.max(0.002, attack) + Math.max(0.01, decay));
    gain.connect(dest);
    return gain;
  }

  function playTone(at, {
    from,
    to = from,
    type = 'sine',
    peak = 0.3,
    attack = 0.004,
    decay = 0.2,
    pan = 0,
    dest = null
  }) {
    const target = dest || createPanDest(pan);
    const osc = ctx.createOscillator();
    osc.type = type;
    osc.frequency.setValueAtTime(Math.max(20, from), at);
    osc.frequency.exponentialRampToValueAtTime(Math.max(20, to), at + attack + decay);
    osc.connect(createEnvelope(at, peak, attack, decay, target));
    osc.start(at);
    osc.stop(at + attack + decay + 0.06);
  }

  function playNoise(at, {
    freq = 1200,
    freqEnd = null,
    type = 'bandpass',
    q = 1,
    peak = 0.35,
    attack = 0.004,
    decay = 0.14,
    pan = 0,
    dest = null
  }) {
    const target = dest || createPanDest(pan);
    const src = ctx.createBufferSource();
    const filter = ctx.createBiquadFilter();
    src.buffer = noiseBuffer;
    filter.type = type;
    filter.frequency.setValueAtTime(Math.max(40, freq), at);
    if (freqEnd !== null) {
      filter.frequency.exponentialRampToValueAtTime(Math.max(40, freqEnd), at + attack + decay);
    }
    filter.Q.value = q;
    src.connect(filter).connect(createEnvelope(at, peak, attack, decay, target));
    src.start(at, Math.random() * 2);
    src.stop(at + attack + decay + 0.06);
  }

  /** สังเคราะห์เสียงคล้ายกล่องเสียงมนุษย์ผ่าน Formant 3 ย่าน (Uncanny Vocal) */
  function playFormantVoice(at, {
    baseFrom = 145,
    baseTo = 120,
    formants = [460, 1180, 2450],
    formantsEnd = null,
    noiseMix = 0.35,
    peak = 0.28,
    attack = 0.04,
    decay = 0.45,
    pan = 0
  }) {
    const dest = createPanDest(pan);
    const env = createEnvelope(at, peak, attack, decay, dest);
    const total = attack + decay;

    const srcBus = ctx.createGain();
    srcBus.gain.value = 1;

    // เสียงเส้นเสียง (sawtooth กรองนุ่ม)
    const glottal = ctx.createOscillator();
    const glottalGain = ctx.createGain();
    glottal.type = 'sawtooth';
    glottal.frequency.setValueAtTime(baseFrom, at);
    glottal.frequency.exponentialRampToValueAtTime(baseTo, at + total);
    glottalGain.gain.value = 0.55;
    glottal.connect(glottalGain).connect(srcBus);
    glottal.start(at);
    glottal.stop(at + total + 0.06);

    // เสียงลมหายใจผสม
    if (noiseMix > 0) {
      const breath = ctx.createBufferSource();
      const breathGain = ctx.createGain();
      breath.buffer = noiseBuffer;
      breathGain.gain.value = noiseMix;
      breath.connect(breathGain).connect(srcBus);
      breath.start(at, Math.random() * 2);
      breath.stop(at + total + 0.06);
    }

    formants.forEach((f, idx) => {
      const bp = ctx.createBiquadFilter();
      const bandGain = ctx.createGain();
      bp.type = 'bandpass';
      bp.Q.value = idx === 0 ? 5.5 : idx === 1 ? 7.0 : 8.5;
      bp.frequency.setValueAtTime(f, at);
      if (formantsEnd && formantsEnd[idx]) {
        bp.frequency.exponentialRampToValueAtTime(formantsEnd[idx], at + total);
      }
      bandGain.gain.value = idx === 0 ? 0.85 : idx === 1 ? 0.55 : 0.25;
      srcBus.connect(bp).connect(bandGain).connect(env);
    });
  }

  function scheduleMoodPulse() {
    clearMoodTimer();
    if (!ctx || isCut) return;

    if (currentMood === 'ghost_presence') {
      // ชีพจรเร่งจังหวะตาม panicProgress (95 -> 155 BPM) + เสียงหายใจชิดหูเป็นระยะ
      let beatCount = 0;
      const beat = () => {
        if (!ctx || currentMood !== 'ghost_presence' || isCut) return;
        if (ctx.state === 'running' && !isMuted) {
          const at = ctx.currentTime + 0.01;
          const intensity = 0.85 + panicProgress * 0.45;
          // จังหวะตุบ-ตุบ พร้อมย่าน 175Hz สำหรับลำโพงมือถือ
          playTone(at, { from: 68, to: 36, type: 'sine', peak: 0.22 * intensity, attack: 0.01, decay: 0.15 });
          playTone(at, { from: 175, to: 105, type: 'triangle', peak: 0.08 * intensity, attack: 0.008, decay: 0.09 });
          playTone(at + 0.14, { from: 56, to: 33, type: 'sine', peak: 0.14 * intensity, attack: 0.01, decay: 0.12 });

          beatCount += 1;
          if (beatCount % 4 === 0) {
            const side = beatCount % 8 === 0 ? -0.82 : 0.82;
            playNoise(at + 0.06, {
              freq: 820,
              freqEnd: 480,
              type: 'bandpass',
              q: 3.4,
              peak: 0.13 + panicProgress * 0.08,
              attack: 0.05,
              decay: 0.34,
              pan: side
            });
          }
        }
        const bpm = 95 + panicProgress * 60;
        const intervalMs = Math.round(60000 / bpm);
        moodTimer = setTimeout(beat, intervalMs);
      };
      moodTimer = setTimeout(beat, 140);
    } else if (currentMood === 'duck_hold') {
      // ตอนกดค้างก้มหลบใต้เคาน์เตอร์: หัวใจเต้นช้าลึกอู้อี้ + เสียงขยับข้างบน
      const beat = () => {
        if (!ctx || currentMood !== 'duck_hold' || isCut) return;
        if (ctx.state === 'running' && !isMuted) {
          const at = ctx.currentTime + 0.01;
          playTone(at, { from: 58, to: 32, type: 'sine', peak: 0.24, attack: 0.014, decay: 0.18 });
          playTone(at, { from: 160, to: 92, type: 'triangle', peak: 0.065, attack: 0.01, decay: 0.1 });
          playTone(at + 0.2, { from: 49, to: 30, type: 'sine', peak: 0.15, attack: 0.014, decay: 0.16 });
        }
        moodTimer = setTimeout(beat, 820);
      };
      moodTimer = setTimeout(beat, 180);
    } else if (currentMood === 'title') {
      // โน้ตเทปเก่า D minor เหงาๆ เข้าธีมซีรีส์
      const notes = [293.66, 440.0, 349.23, 329.63, 276.4];
      const tick = () => {
        if (!ctx || currentMood !== 'title' || isCut) return;
        if (ctx.state === 'running' && !isMuted) {
          const at = ctx.currentTime + 0.02;
          const freq = notes[motifStep % notes.length];
          motifStep += 1;
          playTone(at, { from: freq, to: freq * 0.995, type: 'sine', peak: 0.045, attack: 0.015, decay: 1.9 });
          playTone(at, { from: freq * 2, to: freq * 1.99, type: 'sine', peak: 0.01, attack: 0.01, decay: 0.7 });
        }
        moodTimer = setTimeout(tick, 4400 + Math.floor(Math.random() * 1800));
      };
      moodTimer = setTimeout(tick, 1200);
    }
  }

  function applyMood(fadeSec = 0.5) {
    if (!ctx || !ambientBus || isCut) return;
    const presets = {
      store_shift: {
        amb: AMBIENT_LEVEL,
        ambLp: 2400,
        hum: 0.85,
        cooler: 0.72,
        air: 0.42,
        airHz: 760,
        dread: 0.0001,
        tinnitus: 0.0001
      },
      ghost_presence: {
        amb: 0.0001,
        ambLp: 420,
        hum: 0.05,
        cooler: 0.0001,
        air: 0.05,
        airHz: 320,
        dread: 0.095,
        tinnitus: 0.016 // ~ -26dB แผ่วพอให้รู้สึกหูอื้อ ไม่บาดหู
      },
      duck_hold: {
        amb: AMBIENT_LEVEL * 0.45,
        ambLp: 260, // อู้อี้เหมือนก้มหลบใต้เคาน์เตอร์
        hum: 0.4,
        cooler: 0.2,
        air: 0.25,
        airHz: 340,
        dread: 0.055,
        tinnitus: 0.006
      },
      morning: {
        amb: AMBIENT_LEVEL * 0.72,
        ambLp: 3200,
        hum: 0.14,
        cooler: 0.35,
        air: 0.5,
        airHz: 1180,
        dread: 0.0001,
        tinnitus: 0.0001
      },
      title: {
        amb: AMBIENT_LEVEL * 0.8,
        ambLp: 1400,
        hum: 0.65,
        cooler: 0.45,
        air: 0.36,
        airHz: 560,
        dread: 0.025,
        tinnitus: 0.0001
      }
    };
    const p = presets[currentMood] ?? presets.store_shift;
    ramp(ambientBus.gain, p.amb, fadeSec);
    ramp(ambientFilter.frequency, p.ambLp, fadeSec);
    ramp(humGain.gain, p.hum, fadeSec);
    ramp(coolerGain.gain, p.cooler, fadeSec);
    ramp(airGain.gain, p.air, fadeSec);
    ramp(airFilter.frequency, p.airHz, fadeSec);
    ramp(dreadBus.gain, p.dread, fadeSec);
    ramp(tinnitusGain.gain, p.tinnitus, fadeSec);
    scheduleMoodPulse();
  }

  function startAmbientLayers() {
    ambientFilter = ctx.createBiquadFilter();
    ambientFilter.type = 'lowpass';
    ambientFilter.frequency.value = 2400;
    ambientFilter.connect(ambientBus);

    // 1. ฮัมไฟฟลูออเรสเซนต์ร้านสะดวกซื้อ (50Hz + 100Hz อุ่นๆ)
    const humLp = ctx.createBiquadFilter();
    humLp.type = 'lowpass';
    humLp.frequency.value = 220;
    humGain = ctx.createGain();
    humGain.gain.value = 0.85;
    humLp.connect(humGain).connect(ambientFilter);
    for (const [freq, type, level] of [[50, 'sawtooth', 0.2], [100, 'triangle', 0.24]]) {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = type;
      osc.frequency.value = freq;
      g.gain.value = level;
      osc.connect(g).connect(humLp);
      osc.start();
    }

    // 2. คอมเพรสเซอร์ตู้แช่เครื่องดื่ม (120Hz อุ่นๆ เสถียร)
    const coolerLp = ctx.createBiquadFilter();
    coolerLp.type = 'lowpass';
    coolerLp.frequency.value = 250;
    coolerGain = ctx.createGain();
    coolerGain.gain.value = 0.72;
    coolerLp.connect(coolerGain).connect(ambientFilter);
    for (const [freq, type, level] of [[120, 'triangle', 0.3], [180, 'sine', 0.14]]) {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = type;
      osc.frequency.value = freq;
      g.gain.value = level;
      osc.connect(g).connect(coolerLp);
      osc.start();
    }

    // 3. ลมแอร์ร้านสะดวกซื้อ + LFO เคลื่อนเบาๆ
    const air = ctx.createBufferSource();
    airFilter = ctx.createBiquadFilter();
    airGain = ctx.createGain();
    air.buffer = noiseBuffer;
    air.loop = true;
    airFilter.type = 'lowpass';
    airFilter.frequency.value = 760;
    airGain.gain.value = 0.42;
    const drift = ctx.createOscillator();
    const driftDepth = ctx.createGain();
    drift.type = 'sine';
    drift.frequency.value = 0.09;
    driftDepth.gain.value = 110;
    drift.connect(driftDepth).connect(airFilter.frequency);
    drift.start();
    air.connect(airFilter).connect(airGain).connect(ambientFilter);
    air.start();

    // 4. โดรนคลื่นเหลื่อม (Binaural Beating 68Hz + 71.5Hz) ตอนผีประชิด
    dreadBus = ctx.createGain();
    dreadBus.gain.setValueAtTime(0.0001, ctx.currentTime);
    const dreadLp = ctx.createBiquadFilter();
    dreadLp.type = 'lowpass';
    dreadLp.frequency.value = 260;
    dreadLp.connect(dreadBus).connect(master);
    for (const [freq, type, level] of [[68, 'sine', 0.62], [71.5, 'sine', 0.58], [142, 'triangle', 0.24]]) {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = type;
      osc.frequency.value = freq;
      g.gain.value = level;
      osc.connect(g).connect(dreadLp);
      osc.start();
    }

    // 5. เสียงวิ้งหูอื้อแผ่วๆ (Tinnitus 3.4kHz) เปิดเฉพาะช่วงช็อกหลังจั๊ม
    tinnitusGain = ctx.createGain();
    tinnitusGain.gain.setValueAtTime(0.0001, ctx.currentTime);
    const tinOsc = ctx.createOscillator();
    tinOsc.type = 'sine';
    tinOsc.frequency.value = 3400;
    tinOsc.connect(tinnitusGain).connect(master);
    tinOsc.start();
  }

  function build() {
    ctx = new Ctx();
    noiseBuffer = createPinkNoiseBuffer(ctx);
    const limiter = ctx.createDynamicsCompressor();
    limiter.threshold.value = -4;
    limiter.knee.value = 6;
    limiter.ratio.value = 10;
    limiter.attack.value = 0.002;
    limiter.release.value = 0.14;

    master = ctx.createGain();
    master.gain.value = isMuted ? 0 : MASTER_LEVEL;
    master.connect(limiter).connect(ctx.destination);

    ambientBus = ctx.createGain();
    ambientBus.gain.setValueAtTime(0.0001, ctx.currentTime);
    ambientBus.connect(master);

    startAmbientLayers();
    if (!isCut) applyMood(0.75);
  }

  const sfx = {
    // --- 1. JUMP-FIRST & GHOST DIRECTOR CUES ---
    ghost_ambush_open(at) {
      // จั๊มเปิดฉาก (SHOCK_AMBUSH): ตัดเสียงร้านดับวูบ 20ms -> กระแทกสั้นคมให้สะดุ้งและลน
      if (ambientBus) ramp(ambientBus.gain, 0.0001, 0.02);
      const hit = at + 0.02;
      // Sub-bass punch + ย่านอุ่น 215Hz สำหรับมือถือ
      playTone(hit, { from: 152, to: 36, type: 'sine', peak: 1.15, attack: 0.002, decay: 0.42 });
      playTone(hit, { from: 218, to: 98, type: 'triangle', peak: 0.56, attack: 0.002, decay: 0.24 });
      // หลอดไฟนีออนช็อต + สแตติกกระชาก
      playNoise(hit, { freq: 1850, freqEnd: 920, q: 0.65, peak: 1.05, attack: 0.002, decay: 0.28 });
      playNoise(hit + 0.035, { freq: 3100, q: 1.2, peak: 0.52, attack: 0.002, decay: 0.16 });
      // เสียงโลหะ/คอร์ดเพี้ยนสั้น (เก็บความโหดสุดไว้ให้ดอกปิดฉาก)
      for (const [from, to] of [[311, 296], [440, 422], [622, 594]]) {
        playTone(hit, { from, to, type: 'sawtooth', peak: 0.18, attack: 0.003, decay: 0.42 });
      }
    },

    sub_bass_dread_loop() {
      // เข้าโหมดบีบประสาท 4.2–6.8 วิ (หูอื้อ + โดรนคลื่นเหลื่อม + หัวใจเร่งสปีด)
      isCut = false;
      currentMood = 'ghost_presence';
      applyMood(0.12);
    },

    silence_then_shriek(at) {
      // จั๊มปิดฉาก (JUMPSCARE_BREACH): เงียบสนิท 140ms -> เทปติดขัด 3 ช็อต + เสียงคำราม Formant + เลนส์ร้าว
      clearMoodTimer();
      if (ambientBus) ramp(ambientBus.gain, 0.0001, 0.015);
      if (dreadBus) ramp(dreadBus.gain, 0.0001, 0.015);
      if (tinnitusGain) ramp(tinnitusGain.gain, 0.0001, 0.015);

      const hit = at + 0.14;
      // 1) Stutter Impact 3 ช็อตไม่สม่ำเสมอใน 180ms (ฟีลเครื่องเทป VHS พัง)
      for (const [offset, scale] of [[0, 1.0], [0.068, 0.78], [0.155, 1.08]]) {
        playTone(hit + offset, { from: 158, to: 32, type: 'sine', peak: 1.25 * scale, attack: 0.002, decay: 0.44 });
        playTone(hit + offset, { from: 235, to: 102, type: 'triangle', peak: 0.6 * scale, attack: 0.002, decay: 0.22 });
        playNoise(hit + offset, { freq: 1750, q: 0.5, peak: 1.1 * scale, attack: 0.002, decay: 0.2 });
      }

      // 2) คอร์ด Tritone + Minor 2nd + โลหะครูดเพี้ยนผ่าน lowpass กวาดลง
      const stingFilter = ctx.createBiquadFilter();
      stingFilter.type = 'lowpass';
      stingFilter.Q.value = 3.5;
      stingFilter.frequency.setValueAtTime(3200, hit);
      stingFilter.frequency.exponentialRampToValueAtTime(760, hit + 0.92);
      const stingEnv = createEnvelope(hit, 0.92, 0.004, 0.96, master);
      stingFilter.connect(stingEnv);
      for (const [from, to] of [[293, 271], [415, 392], [440, 412], [587, 540], [831, 775]]) {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(from, hit);
        osc.frequency.exponentialRampToValueAtTime(to, hit + 0.94);
        g.gain.value = 0.24;
        osc.connect(g).connect(stingFilter);
        osc.start(hit);
        osc.stop(hit + 1.0);
      }

      // 3) เสียงคำราม/กรีดร้องสังเคราะห์แบบ Formant 3 ย่าน
      playFormantVoice(hit + 0.02, {
        baseFrom: 260,
        baseTo: 145,
        formants: [680, 1650, 2950],
        formantsEnd: [420, 1120, 2100],
        noiseMix: 0.55,
        peak: 0.82,
        attack: 0.015,
        decay: 0.78
      });

      // 4) เสียงกระจกเลนส์กล้อง CCTV ร้าว
      playNoise(hit + 0.04, { freq: 3400, q: 1.6, peak: 0.72, attack: 0.002, decay: 0.14 });
      for (const f of [1620, 2340, 3120]) {
        playTone(hit + 0.04, { from: f, to: f * 0.92, type: 'triangle', peak: 0.16, attack: 0.003, decay: 0.52 });
      }
    },

    door_chime_relief(at) {
      // รอดแล้ว: ไฟฟลูออเรสเซนต์สตาร์ทติด + ติ๊งหน่องใสๆ + คืนบรรยากาศร้าน
      panicProgress = 0;
      isCut = false;
      currentMood = 'store_shift';
      applyMood(0.75);
      // ไฟนีออนกระพริบติด
      playTone(at, { from: 100, to: 104, type: 'triangle', peak: 0.14, attack: 0.004, decay: 0.06 });
      playNoise(at, { freq: 1400, q: 2.0, peak: 0.14, attack: 0.003, decay: 0.05 });
      // ติ๊งหน่อง E5 -> C5
      playTone(at + 0.12, { from: 659.25, peak: 0.24, attack: 0.005, decay: 0.28 });
      playTone(at + 0.12, { from: 1318.5, peak: 0.06, attack: 0.005, decay: 0.18 });
      playTone(at + 0.34, { from: 523.25, peak: 0.26, attack: 0.005, decay: 0.42 });
      playTone(at + 0.34, { from: 1046.5, peak: 0.06, attack: 0.005, decay: 0.25 });
    },

    door_chime_false_safe(at, opts = {}) {
      // กับดัก "นึกว่ารอดแล้ว" (คืน 5–7): โน้ตแรกปกติ -> โน้ตสองยานเพี้ยนดับวูบ -> เคาะแรงข้างหู
      const pan = opts.pan ?? 0.85;
      playTone(at, { from: 659.25, peak: 0.24, attack: 0.005, decay: 0.24 });
      playTone(at + 0.24, { from: 523.25, to: 370.0, type: 'triangle', peak: 0.26, attack: 0.01, decay: 0.65 });
      playNoise(at + 0.26, { freq: 1100, freqEnd: 420, q: 1.8, peak: 0.18, attack: 0.02, decay: 0.5 });
      // เงียบครู่เดียวแล้วเคาะกระจกแรง 1 ทีข้างหู
      playTone(at + 0.96, { from: 225, to: 96, type: 'triangle', peak: 0.58, attack: 0.002, decay: 0.14, pan });
      playTone(at + 0.96, { from: 1080, to: 620, type: 'triangle', peak: 0.32, attack: 0.002, decay: 0.09, pan });
    },

    fridge_hum_cut(at) {
      // โหมดสลับจังหวะหลอก (jumpFirst: false): คอมเพรสเซอร์ตู้แช่ตัดดัง "กึ๊ก" แล้วเงียบทั้งร้าน
      playTone(at, { from: 165, to: 62, type: 'triangle', peak: 0.38, attack: 0.002, decay: 0.08 });
      playNoise(at, { freq: 1600, q: 2.4, peak: 0.28, attack: 0.002, decay: 0.04 });
      if (ambientBus) ramp(ambientBus.gain, 0.0001, 0.04);
    },

    glass_tap_slow(at, opts = {}) {
      // เคาะกระจกช้าๆ พานฝั่งซ้าย/ขวา (default ฝั่งตู้แช่ซ้าย -0.75)
      const pan = opts.pan ?? -0.75;
      for (const [d, scale] of [[0, 0.85], [0.42, 1.0], [0.88, 1.15]]) {
        playTone(at + d, { from: 1050, to: 640, type: 'triangle', peak: 0.3 * scale, attack: 0.002, decay: 0.085, pan });
        playTone(at + d, { from: 215, to: 112, type: 'sine', peak: 0.38 * scale, attack: 0.002, decay: 0.11, pan });
      }
    },

    low_thud(at, opts = {}) {
      // เสียงกระแทกทึบเมื่อผีขยับประชิดเคาน์เตอร์
      const pan = opts.pan ?? 0.35;
      playTone(at, { from: 118, to: 38, type: 'sine', peak: 0.65, attack: 0.003, decay: 0.28, pan });
      playTone(at, { from: 210, to: 115, type: 'triangle', peak: 0.34, attack: 0.003, decay: 0.16, pan });
      playNoise(at, { freq: 420, q: 1.0, peak: 0.24, attack: 0.003, decay: 0.12, pan });
    },

    // --- 2. PSYCHOACOUSTIC HORROR & HOLD-TO-SURVIVE ---
    reverse_gasp(at, opts = {}) {
      // เสียงสูดหายใจย้อนกลับ (Uncanny Formant) ~0.35 วิ ใช้ก่อนจั๊มหรือตอนเปิดปิดโพสต์อิท
      const pan = opts.pan ?? 0;
      playFormantVoice(at, {
        baseFrom: 140,
        baseTo: 310,
        formants: [420, 1080, 2200],
        formantsEnd: [760, 1780, 2900],
        noiseMix: 0.72,
        peak: 0.42,
        attack: 0.26,
        decay: 0.07,
        pan
      });
    },

    choked_murmur(at, opts = {}) {
      // เสียงพึมพำ/หอบเบาๆ ในลำคอ แทรกตอนผู้เล่นก้มอ่านโพสต์อิทกฎ
      const pan = opts.pan ?? (Math.random() < 0.5 ? -0.68 : 0.68);
      playFormantVoice(at, {
        baseFrom: 155,
        baseTo: 128,
        formants: [440, 1120, 2350],
        formantsEnd: [380, 960, 2100],
        noiseMix: 0.48,
        peak: 0.22,
        attack: 0.06,
        decay: 0.42,
        pan
      });
      playFormantVoice(at + 0.52, {
        baseFrom: 142,
        baseTo: 116,
        formants: [400, 1050, 2250],
        noiseMix: 0.55,
        peak: 0.18,
        attack: 0.05,
        decay: 0.36,
        pan
      });
    },

    close_breath_pan(at, opts = {}) {
      // ลมหายใจเปียกชิดหูข้างเดียว (-0.9 ซ้าย หรือ +0.9 ขวา)
      const pan = opts.pan ?? 0.9;
      playNoise(at, {
        freq: 920,
        freqEnd: 520,
        type: 'bandpass',
        q: 2.8,
        peak: 0.3,
        attack: 0.12,
        decay: 0.65,
        pan
      });
      playTone(at + 0.05, { from: 190, to: 145, type: 'sine', peak: 0.045, attack: 0.1, decay: 0.55, pan });
    },

    drag_footsteps_pan(at) {
      // ฝีเท้าลากพื้นย้ายจากซ้ายไปขวา (-0.8 -> +0.85) ระหว่างกดค้างก้มหลบใต้เคาน์เตอร์
      const pans = [-0.8, -0.32, 0.26, 0.85];
      pans.forEach((pan, i) => {
        const step = at + i * 0.56;
        playTone(step, { from: 88, to: 42, type: 'sine', peak: 0.46, attack: 0.005, decay: 0.16, pan });
        playTone(step, { from: 185, to: 110, type: 'triangle', peak: 0.22, attack: 0.005, decay: 0.1, pan });
        playNoise(step + 0.03, { freq: 620, freqEnd: 380, q: 1.4, peak: 0.22, attack: 0.02, decay: 0.2, pan });
      });
    },

    glass_scratch_slow(at, opts = {}) {
      // เสียงเล็บ/ของแข็งขูดกระจกช้าๆ (คุมย่าน 1.4–2.1kHz ไม่แหลมแสบหู)
      const pan = opts.pan ?? -0.7;
      playNoise(at, {
        freq: 1420,
        freqEnd: 2120,
        type: 'bandpass',
        q: 4.5,
        peak: 0.34,
        attack: 0.14,
        decay: 1.15,
        pan
      });
      playTone(at + 0.06, { from: 1480, to: 1840, type: 'triangle', peak: 0.05, attack: 0.18, decay: 0.95, pan });
    },

    pos_glitch_beep(at) {
      // จอ POS กระพริบคำหลอน ("อยู่ข้างหลัง") หรือสแกนของผีแล้วรวน
      for (const [d, f] of [[0, 2100], [0.065, 2100], [0.13, 1950]]) {
        playTone(at + d, { from: f, type: 'square', peak: 0.12, attack: 0.002, decay: 0.04 });
      }
      playTone(at + 0.21, { from: 1860, to: 840, type: 'sawtooth', peak: 0.16, attack: 0.004, decay: 0.36 });
      playNoise(at + 0.21, { freq: 1500, q: 2.0, peak: 0.16, attack: 0.003, decay: 0.24 });
    },

    hold_release_fail(at) {
      // ปล่อยนิ้วก่อนครบเวลาตอนกดค้างก้มหลบ: สูดลมหายใจสะดุ้ง + เสียงทุบต่ำ (ต่อเข้า silence_then_shriek ได้)
      playFormantVoice(at, {
        baseFrom: 165,
        baseTo: 295,
        formants: [500, 1280, 2400],
        noiseMix: 0.65,
        peak: 0.45,
        attack: 0.08,
        decay: 0.14
      });
      playTone(at + 0.06, { from: 130, to: 42, type: 'sine', peak: 0.72, attack: 0.003, decay: 0.24 });
    },

    // --- 3. EVERYDAY STORE SFX & TAPE 1 WALK-IN CONTINUITY ---
    store_chime_normal(at) {
      // ติ๊งหน่องร้านสะดวกซื้อปกติ (E5 -> C5) สร้างความคุ้นเคย
      playTone(at, { from: 659.25, peak: 0.22, attack: 0.004, decay: 0.24 });
      playTone(at, { from: 1318.5, peak: 0.05, attack: 0.004, decay: 0.14 });
      playTone(at + 0.2, { from: 523.25, peak: 0.24, attack: 0.004, decay: 0.36 });
      playTone(at + 0.2, { from: 1046.5, peak: 0.05, attack: 0.004, decay: 0.2 });
    },

    store_chime_warp(at) {
      // ติ๊งหน่องเพี้ยนตกคีย์ + เทปยาน (สัญญาณเตือนผี/คืนท้ายๆ)
      playTone(at, { from: 659.25, to: 642, peak: 0.24, attack: 0.006, decay: 0.28 });
      playTone(at + 0.24, { from: 523.25, to: 428, type: 'triangle', peak: 0.28, attack: 0.01, decay: 0.64 });
      playNoise(at + 0.24, { freq: 1200, freqEnd: 520, q: 2.0, peak: 0.16, attack: 0.02, decay: 0.48 });
    },

    barcode_scan(at) {
      // ยิงบาร์โค้ดบน POS 1-Tap สั้นคม
      playTone(at, { from: 2120, peak: 0.2, attack: 0.002, decay: 0.075 });
      playTone(at, { from: 4240, peak: 0.03, attack: 0.002, decay: 0.04 });
    },

    cash_drawer(at) {
      // สปริงลิ้นชักเก็บเงินเด้ง + เหรียญกระทบกันเบาๆ
      playNoise(at, { freq: 1850, q: 1.8, peak: 0.3, attack: 0.003, decay: 0.09 });
      playTone(at, { from: 185, to: 85, type: 'triangle', peak: 0.34, attack: 0.003, decay: 0.11 });
      for (const [d, f] of [[0.09, 2650], [0.14, 3180], [0.2, 2890]]) {
        playTone(at + d, { from: f, to: f * 0.98, type: 'sine', peak: 0.08, attack: 0.002, decay: 0.12 });
      }
    },

    sticky_note_peel(at) {
      // แกะ/พลิกโพสต์อิทกฎ
      playNoise(at, { freq: 3100, freqEnd: 2050, q: 1.0, peak: 0.22, attack: 0.015, decay: 0.11 });
      playTone(at, { from: 220, to: 145, type: 'triangle', peak: 0.07, attack: 0.004, decay: 0.04 });
    },

    line_ping(at) {
      // แจ้งเตือนแชต LINE สาขา (โทนเดียวกับเทป 1)
      playTone(at, { from: 1175, peak: 0.14, decay: 0.14 });
      playTone(at + 0.1, { from: 1568, peak: 0.16, decay: 0.3 });
    },

    footsteps_walk(at) {
      // ฝีเท้าเดินเข้าเคาน์เตอร์ 3 ก้าว (~1.15 วิ) เข้าจังหวะแอนิเมชัน walk-in แบบเทป 1
      for (let i = 0; i < 3; i += 1) {
        const step = at + i * 0.38;
        const scale = 0.72 + i * 0.14;
        playTone(step, { from: 98, to: 50, peak: 0.32 * scale, decay: 0.11 });
        playTone(step, { from: 195, to: 128, type: 'triangle', peak: 0.15 * scale, decay: 0.075 });
        playNoise(step + 0.018, { freq: 560, q: 1.1, peak: 0.18 * scale, decay: 0.065 });
      }
    },

    inspect_click(at) {
      playNoise(at, { freq: 2200, q: 2.6, peak: 0.2, attack: 0.002, decay: 0.025 });
      playTone(at, { from: 320, to: 165, type: 'triangle', peak: 0.15, attack: 0.002, decay: 0.05 });
    },

    ui_click(at) {
      playNoise(at, { freq: 2500, q: 2.0, peak: 0.16, decay: 0.025 });
    }
  };

  function play(name, opts = {}) {
    if (!ctx || !Object.hasOwn(sfx, name)) return false;
    const delayMs = Number.isFinite(opts?.delayMs) ? Math.max(0, opts.delayMs) : 0;
    const trigger = () => {
      if (ctx && ctx.state === 'running') {
        sfx[name](ctx.currentTime + 0.01 + delayMs / 1000, opts);
      }
    };
    if (ctx.state === 'running') {
      trigger();
      return true;
    }
    if (ctx.state === 'suspended') {
      ctx.resume().then(trigger).catch(() => {});
      return true;
    }
    return false;
  }

  return {
    /** เรียกหลังผู้เล่นแตะจอครั้งแรก (กฎเบราว์เซอร์มือถือ) */
    unlock() {
      if (!Ctx) return false;
      try {
        if (!ctx) build();
        if (ctx.state !== 'running') ctx.resume().catch(() => {});
        return true;
      } catch {
        ctx = null;
        return false;
      }
    },
    play,
    /** ส่ง encounter.sfxCue จาก ghostDirector.js เข้ามาเล่นได้ตรงๆ */
    playCue(cueName, opts = {}) {
      if (!cueName || typeof cueName !== 'string') return false;
      return play(cueName, opts);
    },
    /** สลับโหมดบรรยากาศ: 'store_shift' | 'ghost_presence' | 'duck_hold' | 'morning' | 'title' */
    setMood(mode = 'store_shift', fadeSec = 0.5) {
      const next = MOOD_SET.has(mode) ? mode : 'store_shift';
      if (next === currentMood && ctx && !isCut) return currentMood;
      currentMood = next;
      if (ctx && !isCut) applyMood(fadeSec);
      return currentMood;
    },
    getMood: () => currentMood,
    /** อัปเดตระดับความลน 0..1 ช่วงนับถอยหลัง 4.2–6.8 วิ เพื่อเร่งชีพจร (95 -> 155 BPM) */
    setPanicProgress(progress = 0) {
      panicProgress = clamp(Number(progress) || 0, 0, 1);
      if (ctx && currentMood === 'ghost_presence' && !isCut) {
        ramp(tinnitusGain.gain, 0.014 + panicProgress * 0.01, 0.15);
      }
      return panicProgress;
    },
    cutoff(rampSec = 0.04) {
      isCut = true;
      clearMoodTimer();
      if (ctx) {
        ramp(ambientBus.gain, 0.0001, rampSec);
        ramp(dreadBus.gain, 0.0001, rampSec);
        ramp(tinnitusGain.gain, 0.0001, rampSec);
      }
    },
    restore(fadeMs = 1400) {
      isCut = false;
      if (ctx) applyMood(fadeMs / 1000);
    },
    setMuted(value) {
      isMuted = Boolean(value);
      writeSavedMute(storageKey, isMuted);
      if (ctx) ramp(master.gain, isMuted ? 0 : MASTER_LEVEL, 0.05);
      return isMuted;
    },
    toggleMute() {
      return this.setMuted(!isMuted);
    },
    isMuted: () => isMuted,
    names: Object.freeze(Object.keys(sfx)),
    moods: TAPE2_MOODS,
    debug: () => ({
      state: ctx?.state ?? 'none',
      mood: currentMood,
      muted: isMuted,
      panicProgress
    })
  };
}
