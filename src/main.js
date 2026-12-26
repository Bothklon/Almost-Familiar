// Bootstrap: โหลดข้อมูล ต่อ reducer เข้ากับ UI เสียง และเซฟ
import { ACTION, EVENT, GASLIGHT, PHASE, REACTION } from './core/constants.js';
import { assembleData } from './core/content.js';
import { sanitizeState, validateData } from './core/state.js';
import { createStorage } from './core/storage.js';
import {
  createCloudAutoSyncController, decideSaveConflict, fetchCloudSave, isCloudConfigured, loadAuthSession,
  parseCloudSaveCode, requestPasswordReset, signIn, signOut, signUp, uploadCloudSave
} from './cloud/cloudSave.js';
import { createGameMachine, currentVisitor, visibleWarnings } from './engine/gameMachine.js';
import { askMonsterQuestion, createMonsterQaSession, inspectMonsterZone } from './engine/monsterRush.js';
import { residentsOf } from './engine/dormSim.js';
import { validateStory } from './engine/story.js';
import { validateRoommates } from './engine/roommate.js';
import { createSynthAudio } from './audio/synthAudio.js';
import { createBoothView } from './ui/boothView.js';
import { bulletinSheet, createDeskView, lineSheet, registrySheet } from './ui/deskView.js';
import { bigButton, choice, h, iconButton, nightLabel, sheet } from './ui/dom.js';
import { inspectSheet } from './ui/inspectModal.js';
import { ALL_ENDINGS, briefingScreen, ENDING_TITLE, endingScreen, morningScreen, titleScreen } from './ui/morningView.js';
import { cloudSheet, installGuideSheet } from './ui/cloudPwaView.js';
import { endlessLevel } from './engine/endless.js';
import { loadTapeMeta, playTapeOutro, recordTapeEnding } from './ui/tapeLoop.js';
import { renderJumpscare } from './ui/monsters.js';
import { createSpotlight } from './ui/spotlight.js';
import { createTrayView, docSheet, talkSheet } from './ui/trayView.js';
import { WALK_IN_MS } from './ui/walker.js';

const TICK_MS = 100;
const MOTION_KEY = 'almost-familiar:motion';
const NEXT_MS = 1500;
const TAP_GUARD_MS = 300;
// ตัวไม่ปลอม: เดินมาได้ครึ่งทาง > ชะงัก เสียงดับ > พุ่งใส่จอ > จอดำ
const RUSH = { stopMs: 950, leapMs: 1400, blackMs: 2900, endMs: 3700 };
const NEXT_AFTER_REACTION_MS = 2800;
const app = document.getElementById('app');

function detectStandalone() {
  try {
    return window.matchMedia?.('(display-mode: standalone)').matches || window.navigator?.standalone === true;
  } catch { return false; }
}
function detectIos() {
  try {
    const ua = navigator.userAgent || '';
    return /iphone|ipad|ipod/i.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  } catch { return false; }
}
function detectInAppBrowser() {
  try {
    const ua = navigator.userAgent || '';
    if (/Line\//i.test(ua)) return 'LINE';
    if (/FBAN|FBAV/i.test(ua)) return 'Facebook';
    if (/Instagram/i.test(ua)) return 'Instagram';
  } catch {}
  return null;
}
function registerServiceWorker() {
  try {
    if ('serviceWorker' in navigator && /^https?:$/i.test(location.protocol)) {
      navigator.serviceWorker.register('./sw.js', { scope: './' }).catch(() => {});
    }
  } catch {}
}

async function loadData() {
  const file = async (name) => {
    const res = await fetch(new URL(`../data/${name}.json`, import.meta.url));
    if (!res.ok) throw new Error(`โหลด data/${name}.json ไม่ได้ (${res.status})`);
    return res.json();
  };
  const optional = (name) => file(name).catch(() => null);
  const [roster, anomalies, nightConfig, night0, story, starLines, roommates, heroArt, morningFeed, tapeEndless, monsterQa] = await Promise.all([
    ...['roster_th', 'anomalies', 'night_config', 'night0_script_th', 'story_th', 'star_lines_th', 'roommates_th', 'hero_art'].map(file),
    optional('morning_feed_th'),
    optional('tape_endless_th'),
    optional('monster_qa_th')
  ]);
  return assembleData({ roster, anomalies, nightConfig, night0, story, starLines, roommates, heroArt, morningFeed, tapeEndless, monsterQa });
}

function browserStorage() {
  try { return window.localStorage; } catch { return null; } // createStorage จะเก็บในหน่วยความจำแทน
}

function newSeed() {
  const fixed = Number(new URLSearchParams(location.search).get('seed'));
  return fixed > 0 ? fixed : crypto.getRandomValues(new Uint32Array(1))[0];
}

function startGame(data) {
  const machine = createGameMachine(data);
  const storage = createStorage(browserStorage(), data.roster);
  let state = storage.load();
  const audio = createSynthAudio({ muted: state.muted });
  const visitorUi = () => ({
    bubble: null, mentorLine: null, mood: 'neutral', gaze: { x: 0, y: 0 }, talking: false, waiting: false, lens: null, walking: false, leaving: null, doorLocked: false, rush: null, monsterQa: null
  });
  const ui = {
    ...visitorUi(), sheet: null, floor: 1, blinds: 0, typing: null, held: new Set(), confirm: null, toast: null,
    titleOpened: false, titleClean: false, tapeInserting: false, tapeMeta: loadTapeMeta(browserStorage()),
    morningTab: 'summary', morningSeenTabs: new Set(['summary']),
    briefingTab: 'brief', briefingSeenTabs: new Set(['brief']),
    cloud: {
      configured: isCloudConfigured(),
      session: loadAuthSession(browserStorage()),
      busy: false,
      statusMsg: '',
      errorMsg: '',
      conflict: null,
      lastSyncedAt: '',
      emailDraft: ''
    },
    pwa: {
      isStandalone: detectStandalone(),
      isIos: detectIos(),
      inAppBrowser: detectInAppBrowser(),
      canPrompt: false
    }
  };
  const cloudSyncCtrl = createCloudAutoSyncController();
  let deferredInstallPrompt = null;
  let pointer = null;
  let saveWarned = false;
  let scare = null;
  let stopOutro = null;
  let arrive = null; // จบท่าเดินเข้า แล้วทักทาย
  let onMonsterDone = null;
  let decisionGuardUntil = 0;

  registerServiceWorker();
  try {
    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault();
      deferredInstallPrompt = e;
      ui.pwa.canPrompt = true;
      render();
    });
    window.addEventListener('appinstalled', () => {
      deferredInstallPrompt = null;
      ui.pwa.canPrompt = false;
      ui.pwa.isStandalone = true;
      toast('ติดตั้งแอปลงเครื่องเรียบร้อยแล้ว');
      render();
    });
  } catch {}

  async function triggerInstall() {
    if (!deferredInstallPrompt) { openSheet('installGuide'); return; }
    try {
      deferredInstallPrompt.prompt();
      const choiceRes = await deferredInstallPrompt.userChoice;
      deferredInstallPrompt = null;
      ui.pwa.canPrompt = false;
      if (choiceRes?.outcome === 'accepted') toast('กำลังติดตั้งแอปลงเครื่อง...');
      render();
    } catch {
      openSheet('installGuide');
    }
  }

  async function syncCloudAuto(reason = 'night_end', { keepalive = false } = {}) {
    if (!ui.cloud.configured || !ui.cloud.session) return;
    const gate = cloudSyncCtrl.canUpload(reason);
    if (!gate.allowed) return;
    cloudSyncCtrl.beginUpload();
    const res = await uploadCloudSave(state, { storage: browserStorage(), tapeMeta: ui.tapeMeta, keepalive });
    cloudSyncCtrl.finishUpload(res.ok, res.record?.updated_at || '');
    if (res.ok) {
      ui.cloud.lastSyncedAt = cloudSyncCtrl.getLastSyncedAt();
      if (res.session) ui.cloud.session = res.session;
    } else if (res.code === 'SESSION_EXPIRED') {
      ui.cloud.session = null;
      cloudSyncCtrl.disarm();
    }
  }

  async function checkCloudAfterAuth({ silent = false } = {}) {
    if (!ui.cloud.configured || !ui.cloud.session) return;
    ui.cloud.busy = true;
    ui.cloud.errorMsg = '';
    if (!silent) { ui.cloud.statusMsg = 'กำลังตรวจสอบเซฟบนคลาวด์...'; render(); }
    const res = await fetchCloudSave({ storage: browserStorage() });
    ui.cloud.busy = false;
    if (!res.ok) {
      if (res.code === 'SESSION_EXPIRED') {
        ui.cloud.session = null;
        ui.cloud.conflict = null;
        cloudSyncCtrl.disarm();
      }
      if (!silent) { ui.cloud.statusMsg = ''; ui.cloud.errorMsg = res.error; render(); }
      return;
    }
    if (res.session) ui.cloud.session = res.session;
    const decision = decideSaveConflict(state, res.record, ui.tapeMeta);
    if (decision.status === 'cloud_empty') {
      ui.cloud.conflict = null;
      cloudSyncCtrl.arm();
      if (!silent) {
        ui.cloud.statusMsg = 'เชื่อมต่อแล้ว กำลังอัปโหลดเซฟเครื่องนี้ขึ้นคลาวด์...';
        render();
        await cloudActions.uploadManual();
      }
      return;
    }
    ui.cloud.lastSyncedAt = decision.cloudMeta?.updatedAt || ui.cloud.lastSyncedAt;
    const same = decision.localMeta.night === decision.cloudMeta.night
      && decision.localMeta.endingsCount === decision.cloudMeta.endingsCount
      && decision.localMeta.label === decision.cloudMeta.label;
    if (same) {
      ui.cloud.conflict = null;
      cloudSyncCtrl.arm();
      if (!silent) ui.cloud.statusMsg = 'เซฟในเครื่องตรงกับบนคลาวด์แล้ว';
    } else {
      ui.cloud.conflict = { ...decision, record: res.record };
      cloudSyncCtrl.disarm();
      if (!silent) ui.cloud.statusMsg = '';
    }
    render();
  }

  const cloudActions = {
    async signIn(email, password) {
      ui.cloud.busy = true; ui.cloud.errorMsg = ''; ui.cloud.statusMsg = 'กำลังเข้าสู่ระบบ...'; render();
      const res = await signIn(email, password, { storage: browserStorage() });
      ui.cloud.busy = false;
      if (!res.ok) { ui.cloud.statusMsg = ''; ui.cloud.errorMsg = res.error; render(); return; }
      ui.cloud.session = res.session;
      ui.cloud.statusMsg = res.message;
      render();
      await checkCloudAfterAuth();
    },
    async signUp(email, password) {
      ui.cloud.busy = true; ui.cloud.errorMsg = ''; ui.cloud.statusMsg = 'กำลังสมัครบัญชี...'; render();
      const res = await signUp(email, password, { storage: browserStorage() });
      ui.cloud.busy = false;
      if (!res.ok) { ui.cloud.statusMsg = ''; ui.cloud.errorMsg = res.error; render(); return; }
      ui.cloud.session = res.session;
      ui.cloud.statusMsg = res.message;
      render();
      if (res.session) await checkCloudAfterAuth();
    },
    async resetPassword(email) {
      ui.cloud.busy = true; ui.cloud.errorMsg = ''; ui.cloud.statusMsg = 'กำลังส่งลิงก์รีเซ็ตรหัสผ่าน...'; render();
      const res = await requestPasswordReset(email);
      ui.cloud.busy = false;
      ui.cloud.statusMsg = res.ok ? res.message : '';
      ui.cloud.errorMsg = res.ok ? '' : res.error;
      render();
    },
    async uploadManual() {
      const gate = cloudSyncCtrl.canUpload('manual');
      if (!gate.allowed) {
        ui.cloud.errorMsg = `กรุณารออีก ${gate.waitSec} วินาทีก่อนบันทึกซ้ำ`;
        render();
        return;
      }
      ui.cloud.busy = true; ui.cloud.errorMsg = ''; ui.cloud.statusMsg = 'กำลังบันทึกขึ้นคลาวด์...'; render();
      cloudSyncCtrl.beginUpload();
      const res = await uploadCloudSave(state, { storage: browserStorage(), tapeMeta: ui.tapeMeta });
      cloudSyncCtrl.finishUpload(res.ok, res.record?.updated_at || '');
      ui.cloud.busy = false;
      if (!res.ok) {
        if (res.code === 'SESSION_EXPIRED') { ui.cloud.session = null; cloudSyncCtrl.disarm(); }
        ui.cloud.statusMsg = ''; ui.cloud.errorMsg = res.error; render(); return;
      }
      if (res.session) ui.cloud.session = res.session;
      ui.cloud.conflict = null;
      ui.cloud.lastSyncedAt = cloudSyncCtrl.getLastSyncedAt();
      ui.cloud.statusMsg = res.message;
      cloudSyncCtrl.arm();
      toast('บันทึกขึ้นคลาวด์แล้ว');
      render();
    },
    async fetchManual() {
      await checkCloudAfterAuth();
    },
    async useCloud() {
      const rec = ui.cloud.conflict?.record;
      const parsed = parseCloudSaveCode(rec?.save_code);
      if (!parsed) {
        ui.cloud.errorMsg = 'อ่านข้อมูลเซฟจากคลาวด์ไม่ได้';
        render();
        return;
      }
      state = sanitizeState(parsed.rawState, data.roster);
      storage.save(state);
      if (parsed.tapeMeta && typeof parsed.tapeMeta === 'object') {
        try { browserStorage()?.setItem('almost-familiar:tape-meta:v1', JSON.stringify(parsed.tapeMeta)); } catch {}
        ui.tapeMeta = loadTapeMeta(browserStorage());
      }
      ui.cloud.conflict = null;
      ui.cloud.statusMsg = 'โหลดเซฟจากคลาวด์เรียบร้อยแล้ว';
      ui.cloud.errorMsg = '';
      cloudSyncCtrl.arm();
      resetScene();
      toast('โหลดเซฟจากคลาวด์แล้ว');
      render();
    },
    async useLocal() {
      ui.cloud.conflict = null;
      cloudSyncCtrl.arm();
      await cloudActions.uploadManual();
    },
    async signOut() {
      ui.cloud.busy = true; render();
      const res = await signOut({ storage: browserStorage(), session: ui.cloud.session });
      ui.cloud.busy = false;
      ui.cloud.session = null;
      ui.cloud.conflict = null;
      ui.cloud.lastSyncedAt = '';
      ui.cloud.errorMsg = '';
      ui.cloud.statusMsg = res.message;
      cloudSyncCtrl.disarm();
      render();
    }
  };

  if (ui.cloud.session) checkCloudAfterAuth({ silent: true });
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') syncCloudAuto('hide', { keepalive: true });
  });

  function safePlay(name, fallback = null, delayMs = 0) {
    if (audio.play(name, delayMs)) return true;
    return fallback ? audio.play(fallback, delayMs) : false;
  }
  function setMood(mood) {
    audio.setMood?.(mood);
  }
  function syncMood(phase = state.phase) {
    if (phase === PHASE.TITLE) setMood('title');
    else if (phase === PHASE.MORNING_REPORT) setMood('morning');
    else if (phase === PHASE.INSPECT_ZOOM) setMood('inspect');
    else if (phase === PHASE.QUEUE_ACTIVE) setMood(currentVisitor(state)?.isGuardDouble ? 'final' : 'shift');
    else if (phase === PHASE.NIGHT_BRIEFING) setMood('shift');
  }

  // ---------- เวลา: แยกกลุ่มเพื่อยกเลิกได้เมื่อเปลี่ยนฉาก ----------
  const timers = { visitor: new Set(), flow: new Set(), line: new Set(), ambient: new Set() };
  function later(group, ms, fn) {
    const id = setTimeout(() => { timers[group].delete(id); fn(); render(); }, ms);
    timers[group].add(id);
  }
  function clearTimers(...groups) {
    for (const g of groups) { timers[g].forEach(clearTimeout); timers[g].clear(); }
  }

  const fx = (name, on) => app.classList.toggle(name, on);
  function fxOnce(name, ms) {
    fx(name, false);
    void app.offsetWidth;
    fx(name, true);
    setTimeout(() => fx(name, false), ms);
  }
  function toast(text) {
    ui.toast = text;
    clearTimeout(toast.timer);
    toast.timer = setTimeout(() => { ui.toast = null; render(); }, 2200);
  }

  function save(target) {
    const result = storage.save(target);
    if (result.ok) {
      cloudSyncCtrl.markDirty();
      syncCloudAuto('night_end');
      return;
    }
    if (saveWarned) return;
    saveWarned = true;
    toast('บันทึกเกมลงเครื่องนี้ไม่ได้');
  }

  /** ล้างเอฟเฟกต์ของฉากเดิมทั้งหมด */
  function resetScene() {
    clearTimers('visitor', 'flow', 'line');
    Object.assign(ui, visitorUi(), { sheet: null, blinds: 0, typing: null, confirm: null });
    ui.held.clear();
    scare?.remove();
    stopOutro?.();
    stopOutro = null;
    onMonsterDone = null;
    for (const name of ['fx-cutoff', 'fx-glitch', 'fx-shake', 'fx-black', 'fx-rush', 'fx-paper-break', 'fx-paper-lag', 'fx-paper-no-shadow', 'fx-paper-shadow-flip', 'lamp-flicker']) fx(name, false);
    audio.restore();
  }

  function showTyping(room, from, ms) {
    const typing = { room, from };
    ui.typing = typing;
    later('line', ms, () => { if (ui.typing === typing) ui.typing = null; });
  }

  /** ปุ่มตรวจและปุ่มตัดสินใจล็อกตลอดฉาก (ui.walking) จึงไล่มันก่อนไม่ได้ */
  function playRush(monster, then) {
    clearTimers('visitor', 'flow');
    Object.assign(ui, visitorUi(), { sheet: null, blinds: 0, rush: monster, walking: true });
    fx('fx-rush', true);
    later('flow', RUSH.stopMs, () => { ui.mood = 'annoyed'; audio.cutoff(); fx('fx-cutoff', true); });
    later('flow', RUSH.leapMs, () => {
      ui.sheet = null;
      audio.play('monsterLunge');
      scare = renderJumpscare(monster);
      scare.classList.toggle('play-anyway', fullMotion());
      app.append(scare);
    });
    later('flow', RUSH.blackMs, () => { scare.remove(); fx('fx-black', true); });
    later('flow', RUSH.endMs, () => {
      fx('fx-black', false);
      fx('fx-cutoff', false);
      fx('fx-rush', false);
      audio.restore();
      const session = createMonsterQaSession(monster, data.monsterQa);
      if (!session) {
        ui.rush = null;
        then();
        return;
      }
      onMonsterDone = then;
      decisionGuardUntil = performance.now() + TAP_GUARD_MS;
      Object.assign(ui, {
        rush: monster,
        walking: false,
        mood: 'neutral',
        monsterQa: session,
        bubble: session.afterLunge,
        mentorLine: session.mentorNote || null
      });
    });
  }

  const monsterActions = {
    ask(questionId) {
      const res = askMonsterQuestion(ui.monsterQa, questionId);
      if (!res) return false;
      Object.assign(ui, { sheet: null, bubble: '...', waiting: true });
      later('visitor', 450, () => {
        if (!ui.monsterQa || ui.monsterQa.closing) return;
        Object.assign(ui, { bubble: res.reply, waiting: false, talking: true });
        later('visitor', 700, () => { ui.talking = false; });
      });
      return true;
    },
    openInspect() {
      if (!ui.monsterQa || ui.monsterQa.closing || ui.waiting) return false;
      ui.lens = null;
      setMood('inspect');
      openSheet('monsterInspect');
      return true;
    },
    inspectZone(zone) {
      const res = inspectMonsterZone(ui.monsterQa, zone);
      if (!res) return false;
      ui.lens = { zone, zoneData: { state: 'NORMAL', ruleId: null }, line: res.line, fullscreen: false, ready: true };
      ui.bubble = res.line;
      fxOnce('fx-paper-break', 220);
      render();
      return true;
    },
    closeInspect() {
      ui.lens = null;
      ui.sheet = null;
      syncMood(PHASE.QUEUE_ACTIVE);
      render();
    },
    deny() {
      if (performance.now() < decisionGuardUntil) return false;
      if (!ui.monsterQa || ui.monsterQa.closing || ui.waiting) return false;
      clearTimers('visitor');
      ui.monsterQa.closing = true;
      Object.assign(ui, {
        sheet: null,
        lens: null,
        waiting: false,
        talking: false,
        blinds: 1,
        mood: 'annoyed',
        bubble: ui.monsterQa.onDeny,
        leaving: 'AWAY'
      });
      safePlay('blindsDown', 'doorLock');
      render();
      later('flow', 1800, () => {
        const done = onMonsterDone;
        onMonsterDone = null;
        Object.assign(ui, visitorUi(), { blinds: 0 });
        done?.();
      });
      return true;
    }
  };

  // ---------- อีเวนต์จาก engine ----------
  function handleEvents(events) {
    const rushAt = events.findIndex((e) => e.type === EVENT.MONSTER_RUSH);
    if (rushAt >= 0) {
      handleEvents(events.slice(0, rushAt));
      playRush(events[rushAt].monster, () => handleEvents(events.slice(rushAt + 1)));
      return;
    }
    let typingMs = 0; // ข้อความที่ตามหลัง LINE_TYPING ต้องโผล่หลังพิมพ์เสร็จ
    const reacted = events.some((e) => e.type === EVENT.COUNTER_REACTION);
    const on = {
      [EVENT.PHASE_CHANGED]: ({ phase }) => {
        if (phase === PHASE.INSPECT_ZOOM) ui.lens = null;
        if (phase === PHASE.QUEUE_ACTIVE) decisionGuardUntil = performance.now() + TAP_GUARD_MS;
        if (phase === PHASE.MORNING_REPORT) {
          ui.morningTab = 'summary';
          ui.morningSeenTabs = new Set(['summary']);
        }
        if (phase === PHASE.NIGHT_BRIEFING) {
          ui.briefingTab = 'brief';
          ui.briefingSeenTabs = new Set(['brief']);
        }
        if ([PHASE.NIGHT_BRIEFING, PHASE.MORNING_REPORT, PHASE.ENDING, PHASE.TITLE].includes(phase)) resetScene();
        if (phase === PHASE.ENDING) {
          ui.tapeMeta = recordTapeEnding(browserStorage(), state.ending);
          stopOutro = playTapeOutro({
            app, state, meta: ui.tapeMeta, audio, motionEnabled: motionEnabled(),
            onDone: () => { stopOutro = null; }
          });
        }
        syncMood(phase);
      },
      [EVENT.VISITOR_ENTERED]: ({ greeting }) => {
        clearTimers('visitor', 'flow');
        Object.assign(ui, visitorUi(), { sheet: null, blinds: 0 });
        arrive = () => {
          decisionGuardUntil = performance.now() + TAP_GUARD_MS;
          Object.assign(ui, { walking: false, bubble: greeting });
        };
        ui.walking = true;
        later('visitor', WALK_IN_MS, arrive);
        for (const name of ['fx-paper-no-shadow', 'fx-paper-shadow-flip']) fx(name, false);
        if (!state.tutorial) {
          const visitor = currentVisitor(state);
          const silentApproach = Boolean(visitor?.isMimic && state.night >= 6 && Math.random() < 0.35);
          if (!silentApproach) {
            later('visitor', 120, () => { safePlay('footstepsWalk', 'footsteps'); });
            later('visitor', Math.max(220, WALK_IN_MS - 200), () => { safePlay('knockGlass'); });
          }
          if (visitor?.isMimic && state.night >= 5 && Math.random() < 0.22) {
            fx(Math.random() < 0.5 ? 'fx-paper-no-shadow' : 'fx-paper-shadow-flip', true);
          }
        }
        syncMood(PHASE.QUEUE_ACTIVE);
      },
      [EVENT.DIALOGUE_REPLY]: ({ text, delayMs }) => {
        Object.assign(ui, { bubble: '...', waiting: true });
        later('visitor', delayMs, () => {
          Object.assign(ui, { bubble: text, waiting: false, talking: true });
          later('visitor', 700, () => { ui.talking = false; });
        });
      },
      [EVENT.INSPECT_RESULT]: ({ zone, zoneData, line, delayMs, fullscreen }) => {
        ui.lens = { zone, zoneData, line, fullscreen, ready: delayMs === 0 };
        if (delayMs === 0 && zoneData?.state === 'ANOMALY') { fxOnce('fx-paper-break', 260); fxOnce('fx-paper-lag', 340); }
        if (delayMs) {
          later('visitor', delayMs, () => {
            if (ui.lens?.zone === zone) ui.lens.ready = true;
            if (zoneData?.state === 'ANOMALY') { fxOnce('fx-paper-break', 260); fxOnce('fx-paper-lag', 340); }
            ui.bubble = line;
          });
        }
      },
      [EVENT.LINE_TYPING]: ({ room, from, ms }) => { typingMs = ms; showTyping(room, from, ms); },
      [EVENT.LINE_MESSAGE]: ({ message }) => {
        if (!typingMs) return;
        ui.held.add(message.id);
        later('line', typingMs, () => ui.held.delete(message.id));
      },
      [EVENT.SFX]: ({ name, delayMs = 0 }) => {
        const wait = name === 'line_ping' ? typingMs : 0;
        if (name === 'line_ping') typingMs = 0;
        audio.play(name.replace(/_(\w)/g, (_, c) => c.toUpperCase()), delayMs + wait);
      },
      [EVENT.OWNER_WARNING]: ({ deferReveal, reason }) => {
        if (!deferReveal) toast(reason === 'DENIED_REAL' ? 'ไล่คนจริง ใบเตือน +1' : 'ตรวจคนจริงเกินเหตุ ใบเตือน +1');
      },
      [EVENT.DECISION_RESOLVED]: ({ decision }) => {
        clearTimers('visitor');
        Object.assign(ui, { sheet: null, lens: null, waiting: false, mentorLine: null, walking: false });
        // คนที่ยังมีปฏิกิริยาหลังมู่ลี่ปิด ยังไม่เดินไปไหน
        ui.leaving = decision === 'ADMIT' ? 'IN' : reacted ? null : 'AWAY';
        if (!reacted) ui.bubble = null;
        later('flow', reacted ? NEXT_AFTER_REACTION_MS : NEXT_MS, () => dispatch({ type: ACTION.NEXT_VISITOR }));
      },
      [EVENT.AUDIO_CUTOFF]: ({ rampSec }) => { audio.cutoff(rampSec); fx('fx-cutoff', true); },
      [EVENT.AUDIO_RESTORE]: ({ fadeMs }) => { audio.restore(fadeMs); fx('fx-cutoff', false); },
      [EVENT.UNCANNY_DELAY]: ({ stareAtCursor }) => { if (stareAtCursor) ui.gaze = booth.gazeAt(pointer); },
      [EVENT.COUNTER_REACTION]: ({ kind, text }) => {
        if (kind === REACTION.DROP_SMILE) { ui.mood = 'drop'; fxOnce('fx-glitch', 900); fxOnce('fx-paper-break', 260); fxOnce('fx-paper-lag', 340); }
        if (kind === REACTION.TALK_BACK_CREEPY) { ui.bubble = text; talkBackInLens(text); fxOnce('fx-paper-break', 260); fxOnce('fx-paper-lag', 340); }
        if (kind === REACTION.BLIND_GLASS_BANG) { ui.bubble = null; fxOnce('fx-shake', 500); }
      },
      [EVENT.UI_GASLIGHTING]: ({ kind, room, ms }) => {
        if (kind === GASLIGHT.PHANTOM_TYPING) showTyping(room, residentsOf(machine.dataFor(state).roster, room)[0].displayName, ms);
      },
      [EVENT.LIGHT_FLICKER]: () => fxOnce('lamp-flicker', 12000),
      [EVENT.SCREEN_BLACK]: ({ ms }) => {
        ui.sheet = null;
        fx('fx-black', true);
        later('flow', ms, () => fx('fx-black', false));
      },
      [EVENT.BLINDS_DOWN]: ({ amount }) => { ui.blinds = amount; ui.sheet = null; },
      [EVENT.MENTOR_LINE]: ({ text }) => {
        if (state.tutorial?.twist) Object.assign(ui, visitorUi(), { bubble: text, mood: 'smile', blinds: 0, sheet: null });
        else ui.mentorLine = text;
      },
      [EVENT.MENTOR_LEFT]: () => { ui.bubble = null; },
      [EVENT.TUTORIAL_BRAKE]: ({ text }) => { ui.mentorLine = text; fxOnce('fx-shake', 500); },
      [EVENT.DOOR_LOCKED]: ({ shakeMs }) => {
        ui.doorLocked = true;
        later('visitor', shakeMs, () => { ui.doorLocked = false; });
      },
      [EVENT.FORCE_OPEN_LINE]: () => later('visitor', data.night0.twist.doorShakeMs, () => {
        if (dispatch({ type: ACTION.OPEN_LINE })) ui.sheet = 'line';
      }),
      [EVENT.SAVE_REQUESTED]: () => save(state)
    };
    for (const event of events) on[event.type]?.(event);
  }
  /** คำพูดย้อนระหว่างซูมต้องเห็นใต้เลนส์ด้วย เพราะแผ่นตรวจบังบับเบิล */
  function talkBackInLens(text) {
    if (state.phase !== PHASE.INSPECT_ZOOM) return;
    later('visitor', data.nightConfig.timing.mimicDelayMs[1] + 50, () => {
      if (ui.lens) ui.lens.line = text;
      ui.bubble = text;
    });
  }

  function dispatch(action) {
    if ((action?.type === ACTION.ADMIT || action?.type === ACTION.DENY) && performance.now() < decisionGuardUntil) {
      return false;
    }
    const { state: next, events } = machine.reduce(state, action);
    state = next;
    handleEvents(events);
    if (action.type !== ACTION.TICK || events.length) render();
    if (state.tutorial?.twist) startClock();
    return !events.some((e) => e.type === EVENT.ACTION_REJECTED);
  }

  // ---------- นาฬิกาของฉากหักมุมคืน 0 ----------
  let clock = null;
  function startClock() {
    if (clock) return;
    let last = performance.now();
    clock = setInterval(() => {
      if (!state.tutorial?.twist) { clearInterval(clock); clock = null; return; }
      const now = performance.now();
      const ms = Math.min(250, now - last); // สลับแท็บแล้วกลับมา เวลาไม่กระโดด
      last = now;
      dispatch({ type: ACTION.TICK, ms });
    }, TICK_MS);
  }

  // ---------- คำสั่งจากปุ่ม ----------
  function openSheet(name) { ui.sheet = name; render(); }
  function closeSheet() {
    ui.sheet = null;
    ui.confirm = null;
    if (state.lineOpen) dispatch({ type: ACTION.CLOSE_LINE });
    else render();
  }
  function showFloor(floor) {
    if (dispatch({ type: ACTION.OPEN_REGISTRY, floor })) { ui.floor = floor; openSheet('registry'); }
  }
  function toggleMute() {
    dispatch({ type: ACTION.SET_MUTED, muted: !state.muted });
    audio.setMuted(state.muted);
    // กลางกะไม่บันทึก state ปัจจุบัน แก้เฉพาะค่าเสียงในเซฟล่าสุด
    save({ ...storage.load(), muted: state.muted });
  }
  // เครื่องที่ตั้งลดภาพเคลื่อนไหวไว้จะเห็นเป็นภาพนิ่งทีละจังหวะ เปิดแบบเต็มได้จากเมนู
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const fullMotion = () => app.classList.contains('play-anyway');
  const motionEnabled = () => !reducedMotion.matches || fullMotion();
  try { fx('play-anyway', browserStorage()?.getItem(MOTION_KEY) === 'full'); } catch { /* ใช้ค่าตามเครื่อง */ }
  function toggleMotion() {
    fx('play-anyway', !fullMotion());
    try { browserStorage()?.setItem(MOTION_KEY, fullMotion() ? 'full' : 'system'); } catch { /* จำไม่ได้ก็ยังใช้ได้รอบนี้ */ }
    render();
  }
  const motionButton = () => reducedMotion.matches
    && choice(fullMotion() ? 'ภาพเคลื่อนไหว: เต็ม' : 'ภาพเคลื่อนไหว: ลดตามเครื่อง', toggleMotion);
  function toTitle() {
    const fromEnding = state.phase === PHASE.ENDING;
    ui.titleOpened = !fromEnding;
    ui.titleClean = false;
    ui.tapeInserting = false;
    if (fromEnding) { dispatch({ type: ACTION.GO_TITLE }); return; }
    state = storage.load();
    resetScene();
    render();
  }
  function openTitleTape() {
    if (ui.titleOpened) return;
    audio.unlock();
    if (ui.tapeInserting || !motionEnabled()) {
      clearTimers('flow');
      ui.tapeInserting = false;
      ui.titleOpened = true;
      ui.titleClean = false;
      render();
      return;
    }
    ui.tapeInserting = true;
    audio.play('tapeInsert');
    render();
    later('flow', 1150, () => {
      ui.tapeInserting = false;
      playTransition(() => {
        ui.titleOpened = true;
        ui.titleClean = false;
        render();
      });
    });
  }
  function toggleTitleClean() {
    ui.titleClean = !ui.titleClean;
    render();
  }
  function start(type) {
    const go = () => { ui.confirm = null; dispatch({ type, seed: newSeed() }); };
    if (!state.resumePhase) { go(); return; }
    ui.confirm = go;
    openSheet('confirm');
  }
  function showToast(msg) {
    toast(msg);
    render();
  }
  function setMorningTab(tab, newsKind = 'clean') {
    const firstVisit = !ui.morningSeenTabs.has(tab);
    ui.morningTab = tab;
    ui.morningSeenTabs.add(tab);
    safePlay('tabRustle', 'paperFlip');
    if (firstVisit && tab === 'news' && newsKind === 'breach') safePlay('newsDread', null, 90);
    if (firstVisit && tab === 'chat' && (state.morning?.messages?.length ?? 0) > 0) safePlay('linePing', null, 80);
    render();
    screenNode?.querySelector('.m-body')?.scrollTo({ top: 0 });
  }
  function setBriefingTab(tab) {
    const firstVisit = !ui.briefingSeenTabs.has(tab);
    ui.briefingTab = tab;
    ui.briefingSeenTabs.add(tab);
    safePlay('tabRustle', 'paperFlip');
    if (firstVisit && tab === 'chat' && state.chat.length > 0) safePlay('linePing', null, 80);
    render();
    screenNode?.querySelector('.m-body')?.scrollTo({ top: 0 });
  }
  async function copyShare(text) {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
        showToast('คัดลอกสรุปกะแล้ว');
        return;
      }
    } catch { /* fallback ด้านล่าง */ }
    try {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.append(ta);
      ta.select();
      const ok = document.execCommand('copy');
      ta.remove();
      showToast(ok ? 'คัดลอกสรุปกะแล้ว' : 'คัดลอกไม่สำเร็จ');
    } catch {
      showToast('คัดลอกไม่สำเร็จ');
    }
  }
  function playTransition(fn) {
    audio.play('vhsTapeClick');
    if (!motionEnabled()) { fn(); return; }
    const sweep = h('div', { class: 'vhs-sweep', 'aria-hidden': 'true' });
    app.append(sweep);
    later('flow', 250, () => { sweep.remove(); fn(); });
  }
  function scheduleTitleAmbient() {
    clearTimers('ambient');
    if (state.phase !== PHASE.TITLE) return;
    const waitMs = 8000 + Math.floor(Math.random() * 4000);
    const id = setTimeout(() => {
      timers.ambient.delete(id);
      if (state.phase !== PHASE.TITLE || !screenNode) return;
      screenNode.classList.add('is-neon-flicker');
      audio.play('neonFlicker');
      const f1 = setTimeout(() => { timers.ambient.delete(f1); screenNode?.classList.remove('is-neon-flicker'); }, 340);
      timers.ambient.add(f1);
      if (motionEnabled() && Math.random() < 0.1) {
        screenNode.classList.add('is-booth-flash');
        audio.play('tapeGlitchTick');
        const f2 = setTimeout(() => { timers.ambient.delete(f2); screenNode?.classList.remove('is-booth-flash'); }, 80);
        timers.ambient.add(f2);
      }
      scheduleTitleAmbient();
    }, waitMs);
    timers.ambient.add(id);
  }

  let activeTape2 = null;
  async function openTape2() {
    clearTimers('visitor', 'flow', 'line', 'ambient');
    audio.setMood('title');
    try {
      const [{ mountTape2Game }, res] = await Promise.all([
        import('./ui/tape2View.js'),
        fetch(new URL('../data/tape2_dialogue_th.json', import.meta.url))
      ]);
      if (!res.ok) throw new Error(`โหลดข้อมูลเทป #02 ไม่ได้ (${res.status})`);
      const dialogueData = await res.json();
      activeTape2 = mountTape2Game({
        root: app,
        dialogueData,
        tape1Roster: data.roster,
        storage: browserStorage(),
        muted: state.muted,
        onExitToTitle: () => {
          activeTape2 = null;
          app.innerHTML = '';
          screenNode = null;
          render();
        }
      });
    } catch (err) {
      showToast(err?.message || 'เปิดเทป #02 ไม่สำเร็จ');
    }
  }

  // ---------- โครงหน้าจอ ----------
  const ctx = {
    data, machine, dispatch, openSheet, close: closeSheet, showFloor, start, toTitle, toggleMute, motionButton,
    playTransition, showToast, openTitleTape, toggleTitleClean, setMorningTab, setBriefingTab, copyShare, safePlay,
    cloudActions, triggerInstall, monsterActions, openTape2
  };
  const booth = createBoothView(data);
  // แตะฉากเพื่อข้ามท่าเดิน
  booth.node.addEventListener('click', () => {
    if (!ui.walking || ui.rush) return;
    clearTimers('visitor');
    arrive();
    render();
  });
  const tray = createTrayView(ctx);
  const desk = createDeskView({ ...ctx, openRegistry: () => showFloor(ui.floor) });
  const spotlight = createSpotlight(app, data);
  const nightText = h('span');
  const queueText = h('span');
  const warnings = h('span', { class: 'warnings', role: 'img' },
    Array.from({ length: data.nightConfig.rules.ownerWarningLimit }, () => h('i')));
  const mute = iconButton({ cls: 'icon-btn', icon: 'sound', aria: 'ปิดเสียง', onclick: toggleMute });
  const toastNode = h('p', { class: 'toast', role: 'status', hidden: true });
  const topbar = h('header', { class: 'topbar' }, h('div', { class: 'tape-label' }, nightText, queueText, warnings), mute.node,
      h('button', { class: 'icon-btn menu-btn', type: 'button', 'aria-label': 'เมนู', onclick: () => openSheet('menu') }, '≡'));
  const zones = [topbar, booth.node, tray.node, desk.node];
  app.append(...zones, spotlight.node, toastNode);

  const SCREENS = {
    [PHASE.TITLE]: titleScreen, [PHASE.NIGHT_BRIEFING]: briefingScreen, [PHASE.MORNING_REPORT]: morningScreen, [PHASE.ENDING]: endingScreen
  };
  const SHEETS = {
    idCard: (c) => docSheet('idCard', c), keycard: (c) => docSheet('keycard', c), orderSlip: (c) => docSheet('orderSlip', c),
    talk: talkSheet, monsterInspect: inspectSheet, registry: registrySheet, line: lineSheet, bulletin: bulletinSheet,
    menu: () => sheet({ title: 'พักกะ', onClose: closeSheet },
      choice('เล่นต่อ', closeSheet), choice(state.muted ? 'เปิดเสียง' : 'ปิดเสียง', toggleMute), motionButton(),
      choice(ui.cloud.session ? '☁️ เซฟออนไลน์ (เชื่อมต่อแล้ว)' : '☁️ เซฟออนไลน์ (Cloud Save)', () => openSheet('cloud')),
      !ui.pwa.isStandalone && choice('📲 ติดตั้งลงมือถือ', () => (ui.pwa.canPrompt ? triggerInstall() : openSheet('installGuide'))),
      choice('เลี้ยงกาแฟผู้พัฒนา (QR)', () => openSheet('support')),
      choice('กลับหน้าแรก (คืนนี้เริ่มใหม่)', toTitle)),
    settings: () => sheet({ title: 'ตั้งค่า', onClose: closeSheet, cls: 'on-top' },
      choice(state.muted ? 'เสียง: ปิดอยู่' : 'เสียง: เปิดอยู่', toggleMute),
      motionButton(),
      choice(ui.cloud.session ? `☁️ เซฟออนไลน์ (${ui.cloud.session.email || 'เชื่อมต่อแล้ว'})` : '☁️ เซฟออนไลน์ (Cloud Save)', () => openSheet('cloud')),
      choice(ui.pwa.isStandalone ? '✓ ติดตั้งลงมือถือแล้ว' : '📲 ติดตั้งลงมือถือ (เต็มจอ/ออฟไลน์)', () => (ui.pwa.canPrompt ? triggerInstall() : openSheet('installGuide'))),
      choice('ปิด', closeSheet)),
    cloud: () => cloudSheet({ cloud: ui.cloud, close: closeSheet, cloudActions }),
    installGuide: () => installGuideSheet({ pwa: ui.pwa, close: closeSheet, triggerInstall }),
    newGame: () => sheet({ title: 'เริ่มเกมใหม่', onClose: closeSheet, cls: 'on-top' },
      state.resumePhase && h('p', { class: 'support-text' }, `เริ่มใหม่จะทับเซฟ${nightLabel(state, data)} (สถิติและโหมดที่ปลดล็อกแล้วยังอยู่)`),
      bigButton('เริ่มคืน 0 (สอนเล่น)', () => { closeSheet(); playTransition(() => dispatch({ type: ACTION.START_NEW_GAME, seed: newSeed() })); }, { style: 'width:100%;margin-bottom:12px', 'data-sfx': 'custom' }),
      state.tutorialDone && choice('ข้ามไปเริ่มคืน 1', () => { closeSheet(); playTransition(() => dispatch({ type: ACTION.START_NIGHT_ONE, seed: newSeed() })); }),
      choice('ยกเลิก', closeSheet)),
    support: () => sheet({ title: 'เลี้ยงกาแฟผู้พัฒนา', onClose: closeSheet, cls: 'on-top support-sheet' },
      h('p', { class: 'support-text' }, 'เกมนี้เล่นฟรีทุกส่วน ถ้าชอบ เลี้ยงกาแฟ Bothklon สักแก้วได้ตามสะดวก'),
      h('img', { src: './donate-qr.jpg', alt: 'QR พร้อมเพย์ เลี้ยงกาแฟผู้พัฒนา Bothklon', class: 'donate-img', width: 2360, height: 2328 }),
      h('p', { class: 'support-text' }, 'เล่นบนมือถือ: บันทึกรูป QR หรือกดค้างที่รูป แล้วเปิดแอปธนาคารสแกนจากอัลบั้ม'),
      h('a', { class: 'btn-open support-save', href: './donate-qr.jpg', download: 'bothklon-promptpay-qr.jpg' }, 'บันทึกรูป QR'),
      h('p', { class: 'support-text support-note' }, 'นี่คือการโอนเงินจริงและสมัครใจ ไม่มีผลกับเกม เช็กชื่อผู้รับในแอปธนาคารก่อนโอนทุกครั้ง')),
    archive: () => {
      const seen = new Set(Array.isArray(state.endingsSeen) ? state.endingsSeen : []);
      const best = endlessLevel(state.bestEndlessNight, data.nightConfig);
      const runNo = String(Math.max(1, Number(ui.tapeMeta?.runNumber) || 1)).padStart(2, '0');
      return sheet({ title: `แฟ้มฉากจบ (${seen.size}/${ALL_ENDINGS.length})`, onClose: closeSheet, cls: 'on-top' },
        h('p', { class: 'support-text' }, `ม้วนเทปปัจจุบัน #${runNo} · สถิติ Endless สูงสุด: ${best ? `คืน #${best}` : 'ยังไม่มี'}`),
        h('ul', { class: 'archive-list' }, ALL_ENDINGS.map((id) => {
          const unlocked = seen.has(id);
          return h('li', { class: `archive-row${unlocked ? ' is-unlocked' : ' is-locked'}` },
            unlocked
              ? h('span', {}, `✓ ${ENDING_TITLE[id]}`)
              : h('button', {
                  class: 'archive-locked-btn', type: 'button', 'data-sfx': 'custom',
                  onclick: () => { safePlay('lockedClick', 'uiClick'); showToast('ยังไม่ปลดล็อกฉากจบนี้'); }
                }, '🔒 ฉากจบที่ยังไม่เคยเจอ (???)'));
        })),
        choice('ปิด', closeSheet));
    },
    confirm: () => sheet({ title: 'เริ่มใหม่ทับเซฟเดิม?', onClose: closeSheet, cls: 'on-top' },
      h('p', {}, `เซฟ${nightLabel(state, data)}จะหายไป สถิติและโหมดที่ปลดล็อกแล้วยังอยู่`),
      bigButton('เริ่มใหม่', () => ui.confirm?.(), { style: 'width:100%;margin-bottom:14px' }), choice('ยกเลิก', closeSheet))
  };

  let screenNode = null;
  let sheetNode = null;
  let sheetName = null;
  let shownMute = false;

  function renderSheet(view) {
    const name = state.phase === PHASE.INSPECT_ZOOM ? 'inspect' : ui.sheet;
    const old = sheetNode?.querySelector('.sheet');
    const scroll = old?.scrollTop ?? 0;
    const atEnd = !old || old.scrollHeight - old.clientHeight - scroll < 40;
    const buttons = (root) => [...root.querySelectorAll('button')];
    const focused = old ? buttons(old).indexOf(document.activeElement) : -1;
    sheetNode?.remove();
    sheetNode = name ? (name === 'inspect' ? inspectSheet(view) : SHEETS[name](view)) : null;
    if (sheetNode) {
      app.append(sheetNode);
      const panel = sheetNode.querySelector('.sheet');
      const isNew = name !== sheetName;
      if (name === 'line' && (isNew || atEnd)) panel.scrollTop = panel.scrollHeight;
      else if (!isNew) panel.scrollTop = scroll;
      const focus = isNew ? panel.querySelector('.close') : buttons(panel)[focused];
      focus?.focus({ preventScroll: true });
    }
    sheetName = sheetNode ? name : null;
  }

  function render() {
    const view = { ...ctx, data: machine.dataFor(state), state, ui };
    const { phase } = state;
    nightText.textContent = nightLabel(state, data);
    const left = Math.max(0, state.queue.length - state.queueIndex);
    queueText.textContent = state.tutorial ? '' : `เหลือ ${left} คิว`;
    const count = visibleWarnings(state);
    [...warnings.children].forEach((n, i) => n.classList.toggle('on', i < count));
    warnings.setAttribute('aria-label', `ใบเตือน ${count} จาก ${warnings.children.length}`);
    if (state.muted !== shownMute) {
      shownMute = state.muted;
      mute.setIcon(shownMute ? 'mute' : 'sound');
      mute.node.setAttribute('aria-label', shownMute ? 'เปิดเสียง' : 'ปิดเสียง');
    }
    booth.update(view);
    tray.update(view);
    desk.update(view);

    const screen = SCREENS[phase]?.(view) ?? null;
    // หน้าจอเต็มทับอยู่: ปุ่มข้างหลังต้องไม่รับโฟกัส
    for (const zone of zones) zone.inert = Boolean(screen);
    const scroll = screenNode?.dataset.phase === phase ? screenNode.scrollTop : 0;
    screenNode?.remove();
    screenNode = screen;
    if (screen) {
      screen.dataset.phase = phase;
      app.append(screen);
      screen.scrollTop = scroll;
    }
    if (phase === PHASE.TITLE && ui.titleOpened) { if (!timers.ambient.size) scheduleTitleAmbient(); }
    else clearTimers('ambient');
    renderSheet(view);
    toastNode.hidden = !ui.toast;
    toastNode.textContent = ui.toast ?? '';
    spotlight.update(view);
  }

  // ---------- อินพุตส่วนกลาง ----------
  app.addEventListener('pointerdown', (e) => { pointer = { x: e.clientX, y: e.clientY }; }, true);
  for (const type of ['pointerdown', 'pointerup', 'keydown']) window.addEventListener(type, () => audio.unlock(), true);
  app.addEventListener('click', (e) => {
    const btn = e.target.closest('button');
    if (btn && btn.dataset.sfx !== 'custom') audio.play('uiClick');
  }, true);
  window.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    if (state.phase === PHASE.INSPECT_ZOOM) dispatch({ type: ACTION.CLOSE_INSPECT });
    else if (ui.sheet === 'monsterInspect') monsterActions.closeInspect();
    else if (ui.sheet) closeSheet();
  });
  window.addEventListener('resize', () => spotlight.update({ state, ui }));
  render();

  // สำหรับตรวจสอบเท่านั้น: เปิดด้วย ?debug
  if (new URLSearchParams(location.search).has('debug')) window.__game = { getState: () => state, dispatch, audio, storage };
}

try {
  const data = await loadData();
  const errors = [...validateData(data), ...validateStory(data.story, data.roster, data.nightConfig.rules.campaignNights),
    ...validateRoommates(data.roommates, data.roster)];
  if (errors.length) console.error(`ข้อมูลใน data/ มีปัญหา ${errors.length} จุด:\n- ${errors.join('\n- ')}`);
  startGame(data);
} catch (error) {
  console.error(error);
  app.replaceChildren(h('p', { class: 'load-error', role: 'alert' }, 'เปิดเกมไม่ได้ ต้องเปิดผ่าน static server และไฟล์ใน data/ ต้องครบ'));
}
