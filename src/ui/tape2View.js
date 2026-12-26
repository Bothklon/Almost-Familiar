/**
 * Tape #02 Playable Counter View (Mobile-First 9:16)
 * เชื่อม shiftRunner + stageRenderer + tape2SceneArt + tape2Ghosts + heroTape2/svgRig + tape2Audio เข้าด้วยกัน
 */
import { createTape2Runner, TAPE2_ENDING } from '../tape2/shiftRunner.js';
import { TAPE2_ACTION } from '../tape2/ruleEngine.js';
import { GHOST_PHASE } from '../tape2/ghostDirector.js';
import { createStaticLayerCache, buildLayeredBillboardStack } from '../tape2/stageRenderer.js';
import { getCctvRealTimeOverlay, getFourthWallDeathTaunt, triggerTape2Haptic } from '../tape2/horrorTricks.js';
import { getTape2TutorialStep, getTutorialCopy } from '../tape2/tutorial.js';
import {
  renderStoreBackdropSVG,
  renderStoreLightingSVG,
  renderStoreTraySVG,
  renderStorePosSVG,
  renderStoreFxSVG,
  renderStickyNoteSVG
} from './tape2SceneArt.js';
import { renderTape2GhostPlanes, renderTape2JumpscareSVG } from './tape2Ghosts.js';
import { renderPortraitSVG } from './svgRig.js';
import { createTape2Audio } from '../audio/tape2Audio.js';

function esc(s) {
  return String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

export function computeTape2CctvGain({ isGhost = false, posGlitchActive = false, isLethal = false, isDucking = false, shift = 1, clockStuck = false } = {}) {
  if (isGhost || posGlitchActive || isLethal) return { tier: 'high', value: 0.18 };
  if (isDucking || clockStuck || shift >= 4) return { tier: 'mid', value: 0.12 };
  return { tier: 'normal', value: 0.075 };
}

export function mountTape2Game({ root, dialogueData, tape1Roster, storage, muted = false, onExitToTitle }) {
  const runner = createTape2Runner({ dialogueData, tape1Roster, storage });
  const audio = createTape2Audio({ muted });
  const backdropCache = createStaticLayerCache(8);
  const reducedMotion = Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);

  let modal = null; // null | 'rules' | 'line'
  let bubbleOverride = null;
  let qaAskedThisQueue = false;
  let rulesOpenedThisShift = false;
  let toastText = '';
  let toastTimer = null;
  let walkTimer = null;
  let isWalking = false;
  let ghostStartMs = 0;
  let ghostLoopId = null;
  let ghostTickLast = 0;
  let entryFlashTimer = null;
  let lethalOverlayGhostId = null;
  let posGlitchActive = null;
  let posGlitchTimer = null;
  let destroyed = false;

  const wrapper = document.createElement('div');
  wrapper.className = 't2-root';
  wrapper.style.cssText = 'position:relative;width:100%;max-width:430px;min-height:100dvh;margin:0 auto;display:flex;flex-direction:column;background:#090d16;color:#f4ecd8;font-family:"Noto Sans Thai",sans-serif;overflow:hidden;';
  root.innerHTML = '';
  root.appendChild(wrapper);

  function showToast(msg) {
    toastText = msg;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastText = '';
      render();
    }, 2400);
  }

  function clearGhostTimers() {
    clearTimeout(entryFlashTimer);
    if (ghostLoopId) {
      cancelAnimationFrame(ghostLoopId);
      ghostLoopId = null;
    }
  }

  function triggerWalkIn() {
    clearTimeout(walkTimer);
    isWalking = true;
    audio.playCue('footsteps_walk');
    walkTimer = setTimeout(() => {
      isWalking = false;
      render();
    }, reducedMotion ? 450 : 1400);
  }

  function triggerPosGlitchIfAny(cust) {
    clearTimeout(posGlitchTimer);
    posGlitchActive = null;
    if (cust?.posGlitch?.text) {
      posGlitchActive = cust.posGlitch.text;
      audio.playCue('pos_glitch_beep');
      posGlitchTimer = setTimeout(() => {
        posGlitchActive = null;
        render();
      }, cust.posGlitch.durationMs || 350);
    }
  }

  function startGhostSequence() {
    const snap = runner.getSnapshot();
    const g = snap.ghost;
    if (!g) return;
    clearGhostTimers();
    ghostStartMs = performance.now();
    ghostTickLast = ghostStartMs;

    if (g.phase === GHOST_PHASE.SHOCK_AMBUSH) {
      audio.playCue(g.sfxCue || 'ghost_ambush_open');
      triggerTape2Haptic('ambush_shock', { reducedMotion, muted: audio.isMuted?.() });
      entryFlashTimer = setTimeout(() => {
        if (destroyed) return;
        const cur = runner.getSnapshot();
        if (cur.phase === 'GHOST' && cur.ghost?.phase === GHOST_PHASE.SHOCK_AMBUSH) {
          runner.advanceGhost();
          audio.setMood('ghost_presence');
          audio.playCue('sub_bass_dread_loop');
          render();
          startGhostTickLoop();
        }
      }, reducedMotion ? 450 : 750);
    } else {
      audio.setMood('ghost_presence');
      audio.playCue(g.sfxCue || 'fridge_hum_cut');
      entryFlashTimer = setTimeout(() => {
        if (destroyed) return;
        runner.advanceGhost();
        runner.advanceGhost();
        render();
        startGhostTickLoop();
      }, 900);
    }
  }

  function startGhostTickLoop() {
    ghostTickLast = performance.now();
    const step = (now) => {
      if (destroyed) return;
      const dt = Math.min(120, Math.max(0, now - ghostTickLast));
      ghostTickLast = now;
      const snap = runner.getSnapshot();
      if (snap.phase !== 'GHOST' || !snap.ghost) return;

      const res = runner.tickGhost(dt);
      if (snap.ghost) {
        const panicRatio = snap.ghost.reactionWindowMs
          ? Math.min(1, snap.ghost.panicElapsedMs / snap.ghost.reactionWindowMs)
          : 0;
        audio.setPanicProgress?.(panicRatio);

        // อัปเดตแถบเวลา/แถบกดค้างแบบ Dirty DOM ไม่ต้อง re-render ทั้งฉาก
        const timerBar = wrapper.querySelector('[data-t2-panic-bar]');
        if (timerBar) {
          timerBar.style.transform = `scaleX(${Math.max(0, 1 - panicRatio).toFixed(3)})`;
        }
        const holdBar = wrapper.querySelector('[data-t2-hold-bar]');
        if (holdBar && snap.ghost.holdActive) {
          const hp = Math.min(1, snap.ghost.holdElapsedMs / Math.max(1, snap.ghost.holdRequiredMs));
          holdBar.style.transform = `scaleX(${hp.toFixed(3)})`;
        }
        const holdLabel = wrapper.querySelector('[data-t2-hold-label]');
        if (holdLabel && res?.falseCalmNow) {
          holdLabel.textContent = dialogueData?.horrorTricks?.holdPrompts?.falseCalm || 'เงียบแล้ว... ไปแล้วมั้ง?';
          audio.playCue('door_chime_false_safe');
        }
      }

      if (res?.expired) {
        triggerLethalJumpscare(snap.ghost?.id || 'no_chime');
        return;
      }
      if (res?.completed) {
        clearGhostTimers();
        audio.setMood('store_shift');
        audio.playCue('door_chime_relief');
        showToast(res.text || 'รอดหวุดหวิด!');
        render();
        return;
      }

      ghostLoopId = requestAnimationFrame(step);
    };
    ghostLoopId = requestAnimationFrame(step);
  }

  function triggerLethalJumpscare(ghostId) {
    clearGhostTimers();
    lethalOverlayGhostId = ghostId;
    audio.playCue('silence_then_shriek');
    triggerTape2Haptic('breach_lethal', { reducedMotion, muted: audio.isMuted?.() });
    render();
    setTimeout(() => {
      if (destroyed) return;
      lethalOverlayGhostId = null;
      audio.setMood('morning');
      render();
    }, reducedMotion ? 600 : 1350);
  }

  function renderStageHTML(snap) {
    const isGhost = snap.phase === 'GHOST' && Boolean(snap.ghost);
    const g = snap.ghost;
    const cust = snap.customer;
    const isDucking = Boolean(isGhost && g.holdActive && g.protocolAction === TAPE2_ACTION.HIDE_COUNTER);
    const isBlackout = Boolean(isGhost && (g.phase === GHOST_PHASE.CONFRONT || g.phase === GHOST_PHASE.SHOCK_AMBUSH));
    const coolerLightOn = !(isGhost && g.id === 'freezer_voice' && g.phase === GHOST_PHASE.RESOLVED);
    const stalkerLv = Math.min(3, Math.max(0, snap.state.shift - 2));
    const handprint = snap.state.shift >= 3;

    const cacheKey = `${isBlackout ? 'dark' : 'lit'}:${coolerLightOn ? 'coolOn' : 'coolOff'}:s${stalkerLv}:h${handprint ? 1 : 0}`;
    const backdrop = backdropCache.getOrBake(cacheKey, () => renderStoreBackdropSVG({
      blackout: isBlackout,
      coolerLightOn,
      outsideStalker: stalkerLv,
      coolerHandprint: handprint
    })).content;

    const lightingMode = isBlackout ? 'cooler_backlight' : (isGhost ? 'flicker' : 'normal');
    const lighting = renderStoreLightingSVG({ mode: lightingMode });

    const tray = (!isGhost && cust && !isDucking)
      ? renderStoreTraySVG({ itemId: cust.itemId, blackout: isBlackout })
      : '';

    const posText = posGlitchActive || (cust ? (cust.scanned ? cust.posPrice : '---.--') : '00.00');
    const posStatus = posGlitchActive
      ? 'ERR // CAM-02'
      : (isGhost ? '!! EMERGENCY !!' : (cust ? (cust.scanned ? cust.posStatus : 'แตะของบนถาดเพื่อยิงบาร์โค้ด') : 'READY'));
    const pos = renderStorePosSVG({
      mode: isGhost || posGlitchActive ? 'glitch' : 'normal',
      priceText: posText,
      statusText: posStatus
    });

    const realClock = getCctvRealTimeOverlay();
    const camLabel = realClock.usesRealClock
      ? `LIVE CAM-02 · ${realClock.timestamp}`
      : `CAM-02 · ${cust?.clockDisplay || '01:00'}`;

    const gain = computeTape2CctvGain({
      isGhost,
      posGlitchActive: Boolean(posGlitchActive),
      isDucking,
      shift: snap.state.shift,
      clockStuck: Boolean(cust?.clockStuck)
    });
    root.classList.toggle('lamp-flicker', gain.tier === 'mid');
    root.classList.toggle('fx-high-gain', gain.tier === 'high');

    const fx = renderStoreFxSVG({
      fxCue: isGhost ? g.fxCue : (posGlitchActive ? 'pos_glitch_and_grain_max' : ''),
      camLabel,
      isDucking
    });

    let actorHTML = '';
    if (isGhost && !isDucking) {
      if (g.phase === GHOST_PHASE.SHOCK_AMBUSH) {
        actorHTML = `<div class="t2-jumpscare-overlay t2-scare-entry t2-scare-neg-flash">${renderTape2JumpscareSVG(g.id, { variant: 'entry' })}</div>`;
      } else {
        const planes = renderTape2GhostPlanes(g.id, { phase: g.phase });
        const stack = buildLayeredBillboardStack(planes.length, g.phase === GHOST_PHASE.CONFRONT ? 1 : 0.45);
        actorHTML = `<div class="t2-ghost-stack" style="position:absolute;inset:0;pointer-events:none;">${
          planes.map((svg, i) => `<div class="t2-bb-plane t2-bb-${i}" style="position:absolute;inset:0;transform:${stack[i].transform};opacity:${stack[i].opacity};z-index:${stack[i].zIndex};">${svg}</div>`).join('')
        }</div>`;
      }
    } else if (!isGhost && cust && !isDucking) {
      const portraitNode = renderPortraitSVG(cust.character.svgLayers || { hero: 'hero_t2_pim' }, {}, 'neutral');
      const portraitMarkup = portraitNode ? portraitNode.outerHTML : '';
      actorHTML = `<div class="t2-customer-slot ${isWalking ? 't2-is-walking' : ''}" data-t2-skip-walk style="position:absolute;inset:0;display:flex;align-items:flex-end;justify-content:center;pointer-events:auto;">
        <div class="t2-walker" style="width:62%;max-width:250px;">${portraitMarkup}</div>
      </div>`;
    }

    const stageCls = [
      't2-stage',
      isDucking ? 't2-is-ducking' : '',
      isGhost && g.phase === GHOST_PHASE.CONFRONT ? 't2-panic-aftershock' : '',
      isGhost && g.fxCue ? `t2-fx-${g.fxCue}` : ''
    ].filter(Boolean).join(' ');

    return `
      <div class="${stageCls}" data-t2-gain-tier="${gain.tier}" style="position:relative;width:100%;aspect-ratio:390/400;max-height:48dvh;overflow:hidden;background:#070b12;contain:layout paint style;--t2-grain:${gain.value};">
        ${!isDucking ? `<div style="position:absolute;inset:0;contain:layout paint style;">${backdrop}</div>` : ''}
        ${!isDucking ? `<div style="position:absolute;inset:0;pointer-events:none;">${lighting}</div>` : ''}
        ${actorHTML}
        ${tray ? `<div data-t2-scan-tray title="แตะเพื่อยิงบาร์โค้ด" style="position:absolute;inset:0;cursor:pointer;">${tray}</div>` : ''}
        ${!isDucking ? `<div style="position:absolute;inset:0;pointer-events:none;">${pos}</div>` : ''}
        <div style="position:absolute;inset:0;pointer-events:none;z-index:20;">${fx}</div>
      </div>
    `;
  }

  function renderTutorialBanner(tut) {
    if (!tut) return '';
    const skipLabel = getTutorialCopy(dialogueData).skipLabel;
    return `
      <div data-t2-tutorial-banner style="background:#1c1917;border:1px solid #f59e0b;border-radius:10px;padding:8px 10px;display:flex;flex-direction:column;gap:4px;">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
          <strong style="font-size:12px;color:#fbbf24;">${esc(tut.badge)}</strong>
          <button type="button" data-t2-skip-tutorial style="background:none;border:1px solid #78716c;color:#e7e5e4;padding:3px 8px;border-radius:6px;font-size:11px;cursor:pointer;">${esc(skipLabel)}</button>
        </div>
        <div style="font-size:12.5px;line-height:1.45;color:#fef3c7;">${esc(tut.text)}</div>
      </div>
    `;
  }

  function hlStyle(targetKey, tut) {
    return tut && tut.highlight === targetKey
      ? 'box-shadow:0 0 0 2px #fbbf24,0 0 12px rgba(251,191,36,0.55);'
      : '';
  }

  function renderBriefing(snap) {
    const s = snap.shiftData;
    const taunt = getFourthWallDeathTaunt(snap.state);
    const tut = getTape2TutorialStep({ state: snap.state, phase: snap.phase, dialogueData });
    const noteBlue = renderStickyNoteSVG({ variant: 'manager', lines: s.postItReal || [] });
    const noteRed = (s.postItFakeRed && s.postItFakeRed.length)
      ? renderStickyNoteSVG({ variant: 'red_fake', lines: s.postItFakeRed })
      : '';

    wrapper.innerHTML = `
      <div style="padding:16px;display:flex;flex-direction:column;gap:12px;flex:1;overflow-y:auto;">
        <div style="display:flex;justify-content:space-between;align-items:center;">
          <span style="font-size:12px;letter-spacing:1px;color:#93c5fd;">TAPE #02 · กะที่ ${snap.state.shift}/7</span>
          <button type="button" data-t2-exit style="background:none;border:1px solid #334155;color:#cbd5e1;padding:6px 12px;border-radius:8px;font-size:13px;cursor:pointer;">กลับหน้าแรก</button>
        </div>
        <h2 style="margin:0;font-size:22px;color:#fef3c7;">${esc(s.title)}</h2>
        ${renderTutorialBanner(tut)}
        ${taunt ? `<div style="background:#3b0d14;border:1px solid #ef4444;padding:10px 12px;border-radius:10px;font-size:13px;color:#fecaca;">⚠️ ${esc(taunt)}</div>` : ''}
        <div style="background:#111827;border:1px solid #1f2937;border-radius:12px;padding:12px;">
          <div style="font-size:13px;color:#fde68a;margin-bottom:8px;font-weight:700;">📌 โพสต์อิทกฎประจำคืน (อ่านให้แม่น)</div>
          <div style="display:flex;flex-direction:column;gap:8px;font-size:14px;line-height:1.55;">
            ${(s.postItReal || []).map((t) => `<div style="background:#fef08a;color:#1e293b;padding:10px 12px;border-radius:8px;border-left:4px solid #2563eb;">${esc(t)}</div>`).join('')}
            ${(s.postItFakeRed || []).map((t) => `<div style="background:#fecaca;color:#7f1d1d;padding:10px 12px;border-radius:8px;border-left:4px solid #dc2626;font-style:italic;">${esc(t)}</div>`).join('')}
          </div>
          <div style="display:none;">${noteBlue}${noteRed}</div>
        </div>
        <div style="background:#0f172a;border:1px solid #1e293b;border-radius:12px;padding:12px;">
          <div style="font-size:13px;color:#86efac;margin-bottom:8px;font-weight:700;">💬 แชต LINE สาขา</div>
          <div style="display:flex;flex-direction:column;gap:8px;font-size:13px;">
            ${(s.lineChat || []).map((m) => `<div style="background:#1e293b;padding:8px 10px;border-radius:8px;"><strong style="color:#93c5fd;">${esc(m.sender)}:</strong> ${esc(m.text)}</div>`).join('')}
          </div>
        </div>
        <button type="button" data-t2-start-shift style="margin-top:auto;min-height:52px;background:#22c55e;color:#052e16;font-weight:800;font-size:16px;border:none;border-radius:12px;cursor:pointer;${hlStyle('start-shift', tut)}">▶ เริ่มเข้าเคาน์เตอร์คืนที่ ${snap.state.shift}</button>
      </div>
    `;
  }

  function renderShiftClear(snap) {
    wrapper.innerHTML = `
      <div style="padding:24px 18px;display:flex;flex-direction:column;gap:14px;flex:1;justify-content:center;text-align:center;">
        <div style="font-size:13px;color:#86efac;letter-spacing:1px;">05:00 น. · จบกะที่ ${snap.state.shift}/7</div>
        <h2 style="margin:0;font-size:24px;color:#fef3c7;">รอดพ้นคืนที่ ${snap.state.shift} แล้ว!</h2>
        <p style="margin:0;font-size:14px;color:#cbd5e1;">คอมเพลนสะสม ${snap.state.complaints}/${snap.state.maxComplaints} · พลาดหนัก ${snap.state.breaches}/${snap.state.maxBreaches}</p>
        ${snap.lastFeedback ? `<div style="background:#111827;padding:12px;border-radius:10px;font-size:14px;color:#e2e8f0;">"${esc(snap.lastFeedback.reactionText)}"</div>` : ''}
        <button type="button" data-t2-next-shift style="min-height:52px;background:#38bdf8;color:#082f49;font-weight:800;font-size:16px;border:none;border-radius:12px;cursor:pointer;">เข้ากะคืนที่ ${snap.state.shift + 1} →</button>
        <button type="button" data-t2-exit style="min-height:46px;background:transparent;border:1px solid #475569;color:#cbd5e1;font-size:14px;border-radius:12px;cursor:pointer;">กลับหน้าแรก (เซฟแล้ว)</button>
      </div>
    `;
  }

  function renderEnding(snap) {
    const end = snap.endingData || { title: 'จบกะ', subtitle: '', body: '' };
    const isBad = snap.state.ended === TAPE2_ENDING.FIRED_COMPLAINTS || snap.state.ended === TAPE2_ENDING.ETERNAL_SHIFT;
    wrapper.innerHTML = `
      <div style="padding:24px 18px;display:flex;flex-direction:column;gap:14px;flex:1;justify-content:center;text-align:center;">
        <div style="font-size:13px;color:${isBad ? '#f87171' : '#86efac'};letter-spacing:1px;">${esc(end.subtitle)}</div>
        <h2 style="margin:0;font-size:24px;color:#fef3c7;">${esc(end.title)}</h2>
        <p style="margin:0;font-size:15px;line-height:1.65;color:#e2e8f0;text-align:left;background:#111827;padding:14px;border-radius:12px;">${esc(end.body)}</p>
        <div style="font-size:13px;color:#94a3b8;">ปลดล็อกฉากจบเทป #02 แล้ว ${snap.state.endingsUnlocked.length}/4 แบบ</div>
        ${isBad ? `<button type="button" data-t2-retry-shift style="min-height:50px;background:#f59e0b;color:#451a03;font-weight:800;font-size:16px;border:none;border-radius:12px;cursor:pointer;">↺ ลองใหม่ต้นคืนที่ ${snap.state.shift}</button>` : ''}
        <button type="button" data-t2-new-run style="min-height:48px;background:#22c55e;color:#052e16;font-weight:800;font-size:15px;border:none;border-radius:12px;cursor:pointer;">เริ่มรอบใหม่ตั้งแต่คืนที่ 1</button>
        <button type="button" data-t2-exit style="min-height:46px;background:transparent;border:1px solid #475569;color:#cbd5e1;font-size:14px;border-radius:12px;cursor:pointer;">กลับหน้าแรก (เทป #01)</button>
      </div>
    `;
  }

  function render() {
    if (destroyed) return;
    const snap = runner.getSnapshot();

    if (lethalOverlayGhostId) {
      root.classList.remove('lamp-flicker');
      root.classList.add('fx-high-gain');
      wrapper.innerHTML = `<div class="t2-jumpscare-overlay t2-scare-lethal t2-fx-jumpscare_camera_crack booth-footage" data-t2-gain-tier="high" style="position:fixed;inset:0;z-index:99;background:#000;--cctv-gain:0.18;">${renderTape2JumpscareSVG(lethalOverlayGhostId, { variant: 'lethal' })}</div>`;
      return;
    }

    if (snap.phase === 'BRIEFING') {
      root.classList.remove('lamp-flicker', 'fx-high-gain');
      renderBriefing(snap);
      return;
    }
    if (snap.phase === 'SHIFT_CLEAR') {
      root.classList.remove('lamp-flicker', 'fx-high-gain');
      renderShiftClear(snap);
      return;
    }
    if (snap.phase === 'ENDING') {
      root.classList.remove('lamp-flicker', 'fx-high-gain');
      renderEnding(snap);
      return;
    }

    const isGhost = snap.phase === 'GHOST' && Boolean(snap.ghost);
    const g = snap.ghost;
    const cust = snap.customer;
    const tut = getTape2TutorialStep({
      state: snap.state,
      phase: snap.phase,
      customer: cust,
      ghost: g,
      qaAsked: qaAskedThisQueue,
      rulesOpened: rulesOpenedThisShift,
      dialogueData
    });
    const qLabels = dialogueData?.playerQuestions || { q_heat: 'อุ่นไหม?', q_bag: 'รับถุงไหม?', q_pay: 'จ่ายยังไง?' };
    const displayBubble = isGhost
      ? (g.holdActive ? (dialogueData?.horrorTricks?.holdPrompts?.holding || 'กดค้างไว้... อย่าเพิ่งปล่อย') : g.confrontText)
      : (bubbleOverride || cust?.greeting || '...');

    wrapper.innerHTML = `
      <header style="display:flex;justify-content:space-between;align-items:center;padding:8px 12px;background:#0f172a;border-bottom:1px solid #1e293b;font-size:12px;">
        <div><strong>คืน ${snap.state.shift}/7</strong> · คิว ${Math.min(snap.state.queueIndex + 1, snap.queueLength)}/${snap.queueLength} · <span style="color:${cust?.clockStuck ? '#f87171' : '#93c5fd'};">${esc(cust?.clockDisplay || '01:00')}</span></div>
        <div style="display:flex;gap:6px;align-items:center;">
          <span title="คอมเพลน">⚠️ ${snap.state.complaints}/${snap.state.maxComplaints}</span>
          <button type="button" data-t2-mute style="background:#1e293b;border:none;color:#f8fafc;padding:4px 8px;border-radius:6px;cursor:pointer;">${audio.isMuted?.() ? '🔇' : '🔊'}</button>
          <button type="button" data-t2-exit style="background:#1e293b;border:none;color:#cbd5e1;padding:4px 8px;border-radius:6px;cursor:pointer;">ออก</button>
        </div>
      </header>

      ${renderStageHTML(snap)}

      <section style="padding:10px 12px;display:flex;flex-direction:column;gap:8px;flex:1;background:#0b1120;">
        ${renderTutorialBanner(tut)}
        ${toastText ? `<div style="background:#1e293b;border-left:3px solid #f59e0b;padding:6px 10px;border-radius:6px;font-size:12px;color:#fde68a;">${esc(toastText)}</div>` : ''}

        <div style="background:#111827;border:1px solid ${isGhost ? '#dc2626' : '#1f2937'};border-radius:10px;padding:10px 12px;min-height:66px;">
          <div style="font-size:12px;color:${isGhost ? '#f87171' : '#93c5fd'};font-weight:700;margin-bottom:4px;">
            ${isGhost ? `⚠️ ${esc(g.name)}` : `${esc(cust?.character?.displayName || 'ลูกค้า')} · ${esc(cust?.character?.role || '')}`}
          </div>
          <div data-t2-hold-label style="font-size:14px;line-height:1.5;color:#f8fafc;">"${esc(displayBubble)}"</div>
        </div>

        ${isGhost ? `
          <div style="height:8px;background:#1e293b;border-radius:99px;overflow:hidden;">
            <div data-t2-panic-bar style="height:100%;width:100%;background:#ef4444;transform-origin:left center;transform:scaleX(1);"></div>
          </div>
          ${g.holdActive ? `
            <div style="height:10px;background:#1e293b;border-radius:99px;overflow:hidden;">
              <div data-t2-hold-bar style="height:100%;width:100%;background:#22c55e;transform-origin:left center;transform:scaleX(0);"></div>
            </div>
          ` : ''}
          <div class="t2-panic-actions" style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:auto;">
            <button type="button" class="t2-panic-btn" data-t2-ghost-act="${TAPE2_ACTION.CUT_LIGHTS}" style="min-height:52px;background:#1e293b;color:#f8fafc;border:1px solid #475569;border-radius:10px;font-weight:700;font-size:14px;cursor:pointer;${hlStyle(`ghost-act:${TAPE2_ACTION.CUT_LIGHTS}`, tut)}">ปิดไฟตู้แช่</button>
            <button type="button" class="t2-panic-btn" data-t2-ghost-act="${TAPE2_ACTION.HIDE_COUNTER}" data-t2-holdable="1" style="min-height:52px;background:#1e293b;color:#f8fafc;border:1px solid #475569;border-radius:10px;font-weight:700;font-size:14px;cursor:pointer;${hlStyle(`ghost-act:${TAPE2_ACTION.HIDE_COUNTER}`, tut)}">ก้มหลบ (กดค้าง)</button>
            <button type="button" class="t2-panic-btn" data-t2-ghost-act="${TAPE2_ACTION.REFUSE}" style="min-height:52px;background:#1e293b;color:#f8fafc;border:1px solid #475569;border-radius:10px;font-weight:700;font-size:14px;cursor:pointer;${hlStyle(`ghost-act:${TAPE2_ACTION.REFUSE}`, tut)}">ปิดช่องคิดเงิน</button>
            <button type="button" class="t2-panic-btn" data-t2-ghost-act="${TAPE2_ACTION.AVOID_GAZE}" data-t2-holdable="1" style="min-height:52px;background:#1e293b;color:#f8fafc;border:1px solid #475569;border-radius:10px;font-weight:700;font-size:14px;cursor:pointer;${hlStyle(`ghost-act:${TAPE2_ACTION.AVOID_GAZE}`, tut)}">นิ่งเงียบ (กดค้าง)</button>
          </div>
        ` : `
          <div style="display:flex;gap:6px;flex-wrap:wrap;">
            <button type="button" data-t2-modal="rules" style="flex:1;min-height:38px;background:#fef08a;color:#1e293b;border:none;border-radius:8px;font-weight:700;font-size:13px;cursor:pointer;${hlStyle('modal:rules', tut)}">📌 โพสต์อิทกฎ</button>
            <button type="button" data-t2-modal="line" style="flex:1;min-height:38px;background:#14532d;color:#dcfce7;border:none;border-radius:8px;font-weight:700;font-size:13px;cursor:pointer;">💬 LINE สาขา</button>
            <button type="button" data-t2-scan-tray style="flex:1;min-height:38px;background:#1d4ed8;color:#eff6ff;border:none;border-radius:8px;font-weight:700;font-size:13px;cursor:pointer;${hlStyle('scan-tray', tut)}">${cust?.scanned ? '✓ ยิงแล้ว' : '🔫 ยิงบาร์โค้ด'}</button>
          </div>

          <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:6px;">
            ${Object.entries(qLabels).map(([k, label]) => `
              <button type="button" data-t2-qa="${k}" style="min-height:36px;background:#1e293b;color:#e2e8f0;border:1px solid #334155;border-radius:8px;font-size:12px;cursor:pointer;${hlStyle('qa', tut)}">${esc(label)}</button>
            `).join('')}
          </div>

          <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin-top:auto;">
            <button type="button" data-t2-act="${TAPE2_ACTION.SKIP_MICROWAVE}" style="min-height:44px;background:#334155;color:#f8fafc;border:none;border-radius:9px;font-weight:700;font-size:13px;cursor:pointer;">ไม่เวฟ</button>
            <button type="button" data-t2-act="${TAPE2_ACTION.ZERO_CHECKOUT}" style="min-height:44px;background:#334155;color:#f8fafc;border:none;border-radius:9px;font-weight:700;font-size:13px;cursor:pointer;">0.- ไร้บาร์โค้ด</button>
            <button type="button" data-t2-act="${TAPE2_ACTION.AVOID_GAZE}" style="min-height:44px;background:#334155;color:#f8fafc;border:none;border-radius:9px;font-weight:700;font-size:13px;cursor:pointer;">ไม่สบตา</button>
          </div>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
            <button type="button" data-t2-act="${TAPE2_ACTION.CHECKOUT}" style="min-height:48px;background:#16a34a;color:#052e16;border:none;border-radius:10px;font-weight:800;font-size:15px;cursor:pointer;${hlStyle('act:CHECKOUT', tut)}">✓ คิดเงินปกติ</button>
            <button type="button" data-t2-act="${TAPE2_ACTION.REFUSE}" style="min-height:48px;background:#dc2626;color:#fef2f2;border:none;border-radius:10px;font-weight:800;font-size:15px;cursor:pointer;">✕ ปฏิเสธ</button>
          </div>
        `}
      </section>

      ${modal ? `
        <div data-t2-modal-backdrop style="position:fixed;inset:0;background:rgba(0,0,0,0.78);z-index:50;display:flex;align-items:center;justify-content:center;padding:16px;">
          <div style="width:100%;max-width:380px;background:#0f172a;border:1px solid #334155;border-radius:14px;padding:16px;display:flex;flex-direction:column;gap:10px;max-height:80dvh;overflow-y:auto;">
            <div style="display:flex;justify-content:space-between;align-items:center;">
              <strong>${modal === 'rules' ? '📌 โพสต์อิทกฎคืนนี้' : '💬 แชต LINE สาขา'}</strong>
              <button type="button" data-t2-close-modal style="min-height:44px;min-width:56px;background:#334155;color:#fff;border:none;padding:8px 14px;border-radius:8px;font-weight:700;cursor:pointer;">ปิด</button>
            </div>
            ${modal === 'rules'
              ? `${(snap.shiftData.postItReal || []).map((t) => `<div style="background:#fef08a;color:#1e293b;padding:10px;border-radius:8px;font-size:14px;">${esc(t)}</div>`).join('')}
                 ${(snap.shiftData.postItFakeRed || []).map((t) => `<div style="background:#fecaca;color:#7f1d1d;padding:10px;border-radius:8px;font-size:14px;font-style:italic;">${esc(t)}</div>`).join('')}`
              : (snap.shiftData.lineChat || []).map((m) => `<div style="background:#1e293b;padding:9px;border-radius:8px;font-size:13px;"><strong style="color:#86efac;">${esc(m.sender)}:</strong> ${esc(m.text)}</div>`).join('')}
          </div>
        </div>
      ` : ''}
    `;
  }

  // Event delegation (Event-Driven, zero memory leak)
  wrapper.addEventListener('click', (e) => {
    if (e.target instanceof Element && e.target.hasAttribute('data-t2-modal-backdrop')) {
      modal = null;
      render();
      return;
    }
    const btn = e.target.closest('button, [data-t2-scan-tray], [data-t2-skip-walk], [data-t2-close-modal]');
    if (!btn) return;
    audio.unlock?.();

    if (btn.hasAttribute('data-t2-exit')) {
      destroy();
      onExitToTitle?.();
      return;
    }
    if (btn.hasAttribute('data-t2-mute')) {
      audio.toggleMute?.();
      render();
      return;
    }
    if (btn.hasAttribute('data-t2-skip-tutorial')) {
      runner.skipTutorial();
      showToast('ข้ามบทสอนแล้ว — เข้ากะจริงได้เลยครับ');
      render();
      return;
    }
    if (btn.hasAttribute('data-t2-start-shift')) {
      runner.beginQueue();
      audio.setMood('store_shift');
      audio.playCue('store_chime_normal');
      bubbleOverride = null;
      qaAskedThisQueue = false;
      rulesOpenedThisShift = false;
      triggerWalkIn();
      render();
      return;
    }
    if (btn.hasAttribute('data-t2-next-shift')) {
      runner.nextShift();
      bubbleOverride = null;
      render();
      return;
    }
    if (btn.hasAttribute('data-t2-retry-shift')) {
      runner.retryCurrentShift();
      bubbleOverride = null;
      render();
      return;
    }
    if (btn.hasAttribute('data-t2-new-run')) {
      runner.resetNewRun();
      bubbleOverride = null;
      render();
      return;
    }
    if (btn.hasAttribute('data-t2-skip-walk') && isWalking) {
      clearTimeout(walkTimer);
      isWalking = false;
      render();
      return;
    }
    if (btn.hasAttribute('data-t2-modal')) {
      modal = btn.getAttribute('data-t2-modal');
      if (modal === 'rules') rulesOpenedThisShift = true;
      audio.playCue(modal === 'rules' ? 'sticky_note_peel' : 'line_ping');
      render();
      return;
    }
    if (btn.hasAttribute('data-t2-close-modal')) {
      modal = null;
      render();
      return;
    }
    if (btn.hasAttribute('data-t2-scan-tray')) {
      const scanRes = runner.scanTrayItem();
      if (scanRes) {
        audio.playCue('barcode_scan');
        triggerPosGlitchIfAny(runner.getSnapshot().customer);
        render();
      }
      return;
    }
    if (btn.hasAttribute('data-t2-qa')) {
      const qKey = btn.getAttribute('data-t2-qa');
      const qaRes = runner.askCustomerQuestion(qKey);
      if (qaRes) {
        qaAskedThisQueue = true;
        audio.playCue('ui_click');
        bubbleOverride = qaRes.reply;
        render();
      }
      return;
    }
    if (btn.hasAttribute('data-t2-act')) {
      const act = btn.getAttribute('data-t2-act');
      const res = runner.submitCustomerAction(act);
      if (!res) return;
      if (res.softFail) {
        audio.playCue('ui_click');
        showToast(res.feedback?.reactionText || 'ลองดูโพสต์อิทกฎแล้วกดใหม่อีกทีครับ');
        render();
        return;
      }
      bubbleOverride = null;
      qaAskedThisQueue = false;
      audio.playCue(act === TAPE2_ACTION.CHECKOUT ? 'cash_drawer' : 'ui_click');
      showToast(res.feedback?.reactionText || '');
      const nextSnap = runner.getSnapshot();
      if (nextSnap.phase === 'GHOST') {
        render();
        startGhostSequence();
      } else if (nextSnap.phase === 'QUEUE') {
        audio.playCue('store_chime_normal');
        triggerWalkIn();
        render();
      } else {
        audio.setMood('morning');
        render();
      }
      return;
    }
    if (btn.hasAttribute('data-t2-ghost-act') && !btn.hasAttribute('data-t2-holdable')) {
      const act = btn.getAttribute('data-t2-ghost-act');
      const elapsedMs = performance.now() - ghostStartMs;
      const gId = runner.getSnapshot().ghost?.id || 'no_chime';
      const res = runner.handleGhostAction(act, { elapsedMs });
      if (!res || res.ignored) return;
      if (res.survived) {
        clearGhostTimers();
        audio.setMood('store_shift');
        audio.playCue('door_chime_relief');
        showToast(res.text || 'รอดแล้ว!');
        render();
      } else {
        triggerLethalJumpscare(gId);
      }
    }
  });

  // Hold-to-Survive pointer handlers (รองรับทั้งนิ้วมือถือและเมาส์)
  wrapper.addEventListener('pointerdown', (e) => {
    const btn = e.target.closest('[data-t2-ghost-act][data-t2-holdable="1"]');
    if (!btn) return;
    audio.unlock?.();
    const act = btn.getAttribute('data-t2-ghost-act');
    const elapsedMs = performance.now() - ghostStartMs;
    const gId = runner.getSnapshot().ghost?.id || 'no_chime';
    const res = runner.handleGhostAction(act, { elapsedMs, isHoldStart: true });
    if (!res || res.ignored) return;
    if (res.holding) {
      audio.setMood('duck_hold');
      render();
    } else if (!res.survived) {
      triggerLethalJumpscare(gId);
    }
  });

  const endHold = () => {
    const snap = runner.getSnapshot();
    if (snap.phase === 'GHOST' && snap.ghost?.holdActive) {
      const gId = snap.ghost.id;
      const res = runner.handleGhostReleaseHold();
      if (res && !res.survived) {
        audio.playCue('hold_release_fail');
        triggerLethalJumpscare(gId);
      }
    }
  };
  wrapper.addEventListener('pointerup', endHold);
  wrapper.addEventListener('pointercancel', endHold);

  function destroy() {
    destroyed = true;
    clearGhostTimers();
    clearTimeout(toastTimer);
    clearTimeout(walkTimer);
    clearTimeout(posGlitchTimer);
    root.classList.remove('lamp-flicker', 'fx-high-gain');
    audio.setMood('title');
  }

  render();
  return { destroy };
}
