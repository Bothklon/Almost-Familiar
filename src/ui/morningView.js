// หน้าก่อนเข้ากะ สรุปเช้า ไตเติล และฉากจบ
import { ACTION, ENDING, MODE, ROOM_IDS } from '../core/constants.js';
import { endlessLevel } from '../engine/endless.js';
import { chosenNote, loreLines, nightStory, notePending, survivors } from '../engine/story.js';
import { bigButton, chatMessage, choice, h, nightLabel } from './dom.js';
import { bulletinContent } from './deskView.js';
import { renderDormFacade, renderIcon } from './sceneArt.js';
import { tapeIntroScreen } from './tapeLoop.js';

const ENDING_TITLE = {
  [ENDING.PERFECT]: 'หอปลอดภัยครบทุกห้อง', [ENDING.SURVIVED]: 'รอดครบ 15 คืน', [ENDING.PARANOID]: 'รอด แต่ระแวงเกินไป',
  [ENDING.FIRED]: 'โดนไล่ออก', [ENDING.COLLAPSE]: 'หอล่ม'
};

export function briefingScreen({ state, data, machine, dispatch, toTitle }) {
  const { story } = data;
  const tale = nightStory(state, story);
  const pending = notePending(state, story);
  return h('div', { class: 'morning briefing' },
    h('h1', {}, nightLabel(state, data)), h('p', { class: 'sub' }, `00:55 ก่อนเข้ากะ · ใบเตือน ${state.ownerWarnings}/${data.nightConfig.rules.ownerWarningLimit}`),
    tale && h('div', { class: 'notice' }, h('h3', {}, `สมุดหอ: ${tale.title}`), h('p', {}, tale.page),
      pending && [h('p', {}, h('strong', {}, story.choice.prompt)), story.choice.options.map((o) =>
        choice(o.label, () => dispatch({ type: ACTION.WRITE_NOTE, id: o.id })))],
      tale.choice && !pending && [h('p', {}, h('strong', {}, `โน้ตของเรา: ${chosenNote(state, story).label}`)), h('p', {}, chosenNote(state, story).react)]),
    h('div', { class: 'notice' }, bulletinContent({ state, machine })),
    state.chat.length > 0 && h('div', { class: 'chat' }, state.chat.map(chatMessage)),
    bigButton(pending ? 'เขียนโน้ตในสมุดหอก่อน' : 'เริ่มกะ', () => dispatch({ type: ACTION.BEGIN_SHIFT }), { disabled: pending }), choice('กลับหน้าแรก', toTitle));
}

export function morningScreen({ state, data, dispatch, toTitle }) {
  const m = state.morning;
  const best = endlessLevel(state.bestEndlessNight, data.nightConfig);
  return h('div', { class: 'morning' },
    h('h1', {}, 'เช้าแล้ว 06:00'), h('p', { class: 'sub' }, `จบ${nightLabel(state, data)}`),
    h('div', { class: 'chat' }, m.messages.map(chatMessage)),
    h('ul', { class: 'summary' },
      h('li', {}, `ใบเตือน ${state.ownerWarnings}/${data.nightConfig.rules.ownerWarningLimit}`),
      h('li', {}, `ไล่คนจริงเมื่อคืน ${m.deniedReal} คน`),
      m.silencedRooms.length > 0 && h('li', {}, `ห้องที่เงียบหาย: ${m.silencedRooms.join(', ')}`),
      state.mode === MODE.ENDLESS && h('li', {}, `สถิติ Endless #${best}`)),
    bigButton(m.ending ? 'ดูผล' : 'คืนถัดไป', () => dispatch({ type: ACTION.NEXT_NIGHT })), choice('กลับหน้าแรก', toTitle));
}

export function endingScreen({ state, data, toTitle, openSheet }) {
  const { ending } = state;
  const bad = ending === ENDING.FIRED || ending === ENDING.COLLAPSE;
  const best = endlessLevel(state.bestEndlessNight, data.nightConfig);
  const { story } = data;
  const lines = story?.endings?.[ending] ?? [data.roster.texts.endings?.[ending] ?? ''];
  const people = bad ? [] : survivors(state, data.roster, story, data.roommates);
  // จบเกมแล้ว จึงเปิดเผยสภาพห้องจริงบนตึกได้
  const rooms = Object.fromEntries(ROOM_IDS.map((id) => [id, state.rooms[id].status]));
  return h('div', { class: 'title-screen ending' },
    h('div', { class: 'title-art' }, renderDormFacade({ rooms, time: bad ? 'night' : 'dawn' })),
    h('div', { class: 'title-card' }, h('h1', {}, ENDING_TITLE[ending]), lines.map((line) => h('p', {}, line)),
      h('p', {}, `${nightLabel(state, data)} · ใบเตือน ${state.ownerWarnings} · ห้องเสีย ${state.morning?.compromised ?? 0}`),
      state.mode === MODE.ENDLESS && h('p', {}, best ? `สถิติสูงสุด Endless #${best}` : 'ยังไม่มีสถิติ Endless'),
      !bad && h('p', {}, 'ปลดล็อก Endless Mode แล้ว'),
      people.length > 0 && h('details', { class: 'story-more' }, h('summary', {}, 'ความจริงของหอนี้'), loreLines(state, story, data.roommates).map((line) => h('p', {}, line))),
      people.length > 0 && h('details', { class: 'story-more' }, h('summary', {}, 'หลังจากนั้นของแต่ละคน'), people.map((p) =>
        h('p', {}, h('strong', {}, [p.room, p.name].filter(Boolean).join(' · ')), h('br'), p.secret, h('br'), p.epilogue)))),
    h('div', { class: 'title-menu' },
      bigButton('กลับหน้าแรก', toTitle),
      choice('เลี้ยงกาแฟผู้พัฒนา (QR)', () => openSheet('support'))));
}

export function titleScreen({ state, data, ui, dispatch, start, toggleMute, openSheet, playTransition, openTitleTape, toggleTitleClean }) {
  if (!ui.titleOpened) {
    return tapeIntroScreen({
      state, meta: ui.tapeMeta, inserting: ui.tapeInserting, toggleMute, openTitleTape
    });
  }
  const best = endlessLevel(state.bestEndlessNight, data.nightConfig);
  const canContinue = Boolean(state.resumePhase);
  const unlockedEndless = Boolean(state.campaignCleared);
  const warnLimit = data.nightConfig.rules.ownerWarningLimit;
  const rooms = canContinue ? Object.fromEntries(ROOM_IDS.map((id) => [id, state.rooms[id].status])) : {};
  const safeCount = ROOM_IDS.filter((id) => state.rooms[id].status === 'SAFE').length;
  const hasBreach = canContinue && ROOM_IDS.some((id) => state.rooms[id].status === 'BREACHED');
  const isClean = !ui.titleOpened || ui.titleClean;

  const heroAction = canContinue
    ? () => playTransition(() => dispatch({ type: ACTION.CONTINUE }))
    : () => playTransition(() => start(state.tutorialDone ? ACTION.START_NIGHT_ONE : ACTION.START_NEW_GAME));
  const heroMain = canContinue
    ? `▶ เล่นต่อ · ${nightLabel(state, data)}`
    : (state.tutorialDone ? '▶ เริ่มคืน 1' : '▶ เริ่มกะแรก');
  const heroMeta = canContinue
    ? `ใบเตือน ${state.ownerWarnings}/${warnLimit} · ห้องปลอดภัย ${safeCount}/${ROOM_IDS.length}`
    : (state.tutorialDone ? 'เริ่มรอบใหม่ 15 คืน' : 'เข้ากะคืนแรก · สอนวิธีตรวจ');

  const newGameAction = () => {
    if (canContinue || state.tutorialDone) openSheet('newGame');
    else playTransition(() => start(ACTION.START_NEW_GAME));
  };
  const endlessAction = () => playTransition(() => start(ACTION.START_ENDLESS));

  // Smart Hiding: เปิดครั้งแรกโชว์ปุ่มเดียว, มีเซฟโชว์เริ่มใหม่, จบ 15 คืนเพิ่มโหมดไร้สิ้นสุด
  const showNewGame = canContinue || state.tutorialDone || unlockedEndless;
  const showEndless = unlockedEndless;
  const subRowCls = `title-sub-row${showNewGame && showEndless ? '' : ' is-single'}`;

  const screen = h('div', {
    class: `title-screen is-pro${hasBreach ? ' has-breach' : ''}${isClean ? ' is-clean-view' : ''}`,
    onclick: (e) => {
      if (!ui.titleOpened && !e.target.closest('button')) openTitleTape();
    }
  },
    h('div', { class: 'title-art' },
      renderDormFacade({ rooms, watcher: canContinue ? null : '302', time: 'night', tall: true }),
      h('div', { class: 'title-booth-eyes', 'aria-hidden': 'true' })),
    h('div', { class: 'title-cam-overlay', 'aria-hidden': 'true' }),
    h('header', { class: 'title-topbar' },
      h('div', { class: 'title-rec' },
        h('span', { class: 'rec-dot', 'aria-hidden': 'true' }),
        h('span', {}, `REC · CAM_00 · ${canContinue ? (state.clock || '00:55') : '00:55'}`)),
      h('div', { class: 'title-icons' },
        ui.titleOpened && h('button', {
          class: `title-icon-btn${ui.titleClean ? ' is-active' : ''}`, type: 'button',
          'aria-label': ui.titleClean ? 'แสดงเมนู' : 'ซ่อนเมนูชั่วคราว',
          onclick: toggleTitleClean
        }, renderIcon(ui.titleClean ? 'eyeOff' : 'eye')),
        h('button', {
          class: 'title-icon-btn', type: 'button',
          'aria-label': state.muted ? 'เปิดเสียง' : 'ปิดเสียง',
          onclick: toggleMute
        }, renderIcon(state.muted ? 'mute' : 'sound')),
        h('button', {
          class: 'title-icon-btn', type: 'button',
          'aria-label': 'ตั้งค่า',
          onclick: () => openSheet('settings')
        }, renderIcon('settings')))),
    h('div', { class: 'title-brand' },
      h('h1', {}, 'หน้าคุ้นนะ แต่...'),
      h('p', { class: 'title-sub' }, 'ALMOST FAMILIAR · เทปกะดึก หน้าป้อมยาม')),
    !ui.titleOpened
      ? h('button', { class: 'title-tap-prompt', type: 'button', 'data-sfx': 'custom', onclick: openTitleTape }, '[ แตะหน้าจอเพื่อเปิดเทป ]')
      : h('div', { class: 'title-dock' },
          h('button', { class: 'title-hero-btn', type: 'button', 'data-sfx': 'custom', onclick: heroAction },
            h('span', { class: 'hero-main' }, heroMain),
            h('small', { class: 'hero-meta' }, heroMeta)),
          (showNewGame || showEndless) && h('div', { class: subRowCls },
            showNewGame && h('button', { class: 'title-sec-btn', type: 'button', onclick: newGameAction },
              h('span', {}, 'เริ่มเกมใหม่'),
              h('small', {}, state.tutorialDone ? 'เลือกคืน 0 / คืน 1' : 'เริ่มจากคืน 0')),
            showEndless && h('button', { class: 'title-sec-btn', type: 'button', 'data-sfx': 'custom', onclick: endlessAction },
              h('span', {}, 'โหมดไร้สิ้นสุด'),
              h('small', {}, best ? `สถิติ #${best}` : 'ปลดล็อกแล้ว'))),
          h('footer', { class: 'title-footer' },
            h('button', { class: 'title-coffee-pill', type: 'button', onclick: () => openSheet('support') }, '☕ เลี้ยงกาแฟ'))));
  return screen;
}
