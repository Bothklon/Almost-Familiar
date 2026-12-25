// ลูปม้วนเทป VHS: Intro (สอดเทป) <-> Outro (จอแตก/กล้องตก/แช่เงียบ 0.8 วิ/วางเทป)
import { ENDING, ROOM_IDS } from '../core/constants.js';
import { h } from './dom.js';
import { renderCameraCrackOverlay, renderDormFacade, renderIcon, renderTapeDeskScene } from './sceneArt.js';

const LOOP_KEY = 'almost-familiar:tape-loop';

export const isBadEnding = (ending) => ending === ENDING.FIRED || ending === ENDING.COLLAPSE;

export function loadTapeMeta(storage) {
  const fallback = { loopCount: 1, lastEnding: null, badEnd: false };
  try {
    const raw = JSON.parse(storage?.getItem(LOOP_KEY) || 'null');
    if (!raw || typeof raw !== 'object') return fallback;
    const count = Number(raw.loopCount);
    return {
      loopCount: Number.isFinite(count) && count >= 1 && count <= 999 ? Math.floor(count) : 1,
      lastEnding: typeof raw.lastEnding === 'string' ? raw.lastEnding : null,
      badEnd: raw.badEnd === true
    };
  } catch {
    return fallback;
  }
}

export function recordTapeEnding(storage, ending) {
  const prev = loadTapeMeta(storage);
  const next = {
    loopCount: Math.min(999, prev.loopCount + 1),
    lastEnding: typeof ending === 'string' ? ending : prev.lastEnding,
    badEnd: isBadEnding(ending)
  };
  try { storage?.setItem(LOOP_KEY, JSON.stringify(next)); } catch { /* ใช้ค่าในหน่วยความจำรอบนี้ */ }
  return next;
}

const padTag = (n) => `#${String(Math.max(1, Math.min(999, n))).padStart(2, '0')}`;

export function tapeDeskOptions(meta, mode = 'intro') {
  const tag = padTag(meta.loopCount);
  const hasEnded = Boolean(meta.lastEnding);
  const bad = meta.badEnd;
  const isOutro = mode === 'outro';
  const stickyNote = !hasEnded
    ? 'ดูให้จบก่อนเข้ากะ — ป้าแต๋ว'
    : bad
      ? 'ของกะเมื่อคืน ดูดีๆ หน้ามันคุ้นมาก'
      : 'จบกะปลอดภัยแล้ว เก็บไว้ดูรอบหน้า';
  return {
    label: 'CAM_00 · กะดึก',
    loopTag: tag,
    tapeCount: hasEnded ? (bad ? `ม้วนที่ ${meta.loopCount} · มีรอยยับ/ร้าว` : `ม้วนที่ ${meta.loopCount} · เก็บเข้าแฟ้ม`) : '',
    stickyNote,
    cracked: hasEnded && bad,
    creased: hasEnded,
    handVisible: true,
    // Intro เป็นมือคนปกติเสมอ ส่วน Outro จบพังสลับเป็นมือ Paper-Break
    handBreak: isOutro && bad,
    osd: isOutro ? '■ EJECTED · LOOP' : '▶ STANDBY · 00:55'
  };
}

/** หน้าเปิดเกมจังหวะแรก: โต๊ะป้อมยาม + ตลับเทป รอแตะใส่เทป (ปลดล็อกเสียงมือถือทันที) */
export function tapeIntroScreen({ state, meta, inserting, toggleMute, openTitleTape }) {
  const stage = h('div', { class: `tape-intro-stage tape-scene${inserting ? ' is-inserting' : ''}` },
    renderTapeDeskScene(tapeDeskOptions(meta, 'intro')));
  return h('div', {
    class: 'title-screen tape-intro-screen',
    onclick: (e) => { if (!e.target.closest('button')) openTitleTape(); }
  },
    stage,
    h('header', { class: 'title-topbar' },
      h('div', { class: 'title-rec' },
        h('span', { class: 'rec-dot', 'aria-hidden': 'true' }),
        h('span', {}, `VCR · ${padTag(meta.loopCount)} · 00:55`)),
      h('div', { class: 'title-icons' },
        h('button', {
          class: 'title-icon-btn', type: 'button',
          'aria-label': state.muted ? 'เปิดเสียง' : 'ปิดเสียง',
          onclick: toggleMute
        }, renderIcon(state.muted ? 'mute' : 'sound')))),
    !inserting && h('button', {
      class: 'title-tap-prompt tape-intro-btn', type: 'button', 'data-sfx': 'custom',
      onclick: openTitleTape
    }, '[ แตะเพื่อใส่เทปเข้าเครื่อง ]'));
}

/** คัทซีนฉากจบ: จอแตก/กล้องตก -> ■ STOP แช่เงียบ 0.8 วิ -> ตัดมาโต๊ะพร้อมมือวางเทป -> การ์ดสรุปฉากจบ */
export function playTapeOutro({ app, state, meta, audio, motionEnabled, onDone }) {
  const bad = isBadEnding(state.ending);
  const rooms = Object.fromEntries(ROOM_IDS.map((id) => [id, state.rooms[id].status]));
  const timers = [];
  let finished = false;

  const overlay = h('div', { class: 'tape-outro-overlay', role: 'dialog', 'aria-label': 'จบม้วนเทป' });
  const skipBtn = h('button', {
    class: 'tape-skip-btn', type: 'button', 'data-sfx': 'custom',
    onclick: finish
  }, 'ข้าม ▸');

  function finish() {
    if (finished) return;
    finished = true;
    timers.forEach(clearTimeout);
    overlay.remove();
    audio.restore();
    onDone?.();
  }

  function schedule(ms, fn) {
    timers.push(setTimeout(() => { if (!finished) fn(); }, ms));
  }

  // เฟส 1: ภาพกล้องหอ + จอแตก/กล้องตก (จบพัง) หรือ เทปหยุด (จบรอด)
  const camWrap = h('div', { class: 'outro-camera' },
    renderDormFacade({ rooms, time: bad ? 'night' : 'dawn' }));
  if (!motionEnabled && bad) camWrap.style.transform = 'rotate(-11deg) translateY(22px)';
  const crackStage = h('div', { class: `tape-outro-stage outro-stage${bad && motionEnabled ? ' is-cracking is-dropping' : ''}` },
    camWrap,
    renderCameraCrackOverlay({
      status: '■ STOP · END OF TAPE',
      sub: bad ? 'NO SIGNAL · CAM_00' : 'END OF SHIFT · CAM_00',
      cracked: bad
    }));
  const silenceVeil = h('div', { class: 'tape-silence-veil' }, '■ STOP');
  overlay.append(crackStage, silenceVeil, skipBtn);
  app.append(overlay);

  audio.cutoff(0.08);
  if (bad) audio.play('cameraDropBreak');
  else audio.play('tapeSlowStop');

  const stopAt = motionEnabled ? 650 : 700;
  const silenceMs = motionEnabled ? 800 : 500;
  const placeMs = motionEnabled ? 1550 : 950;

  // เฟส 2: แช่ความเงียบ 0.8 วิ หลัง ■ STOP
  schedule(stopAt, () => {
    if (bad) audio.play('tapeSlowStop');
    silenceVeil.classList.add('is-on');
  });

  // เฟส 3: ตัดมาโต๊ะป้อมยาม + เสียงวางเทป + มือ (Paper-Break ถ้าจบพัง)
  schedule(stopAt + silenceMs, () => {
    crackStage.remove();
    silenceVeil.classList.remove('is-on');
    const deskStage = h('div', { class: `tape-outro-stage tape-scene${motionEnabled ? ' is-placing' : ''}` },
      renderTapeDeskScene(tapeDeskOptions(meta, 'outro')));
    const caption = h('div', { class: `tape-outro-caption${bad ? ' is-bad' : ''}` },
      bad ? '“บันทึกครบแปดห้องแล้ว เก็บไว้ให้กะหน้าดู”' : '“จบกะปลอดภัยแล้ว ดีดม้วนเทปเก็บไว้บนโต๊ะ”');
    overlay.prepend(deskStage, caption);
    audio.play('tapeEjectPlace');
  });

  // เฟส 4: จบคัทซีน -> แสดงการ์ดสรุปฉากจบ
  schedule(stopAt + silenceMs + placeMs, finish);

  return finish;
}
