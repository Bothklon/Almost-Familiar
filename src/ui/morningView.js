// หน้าก่อนเข้ากะ สรุปเช้า ไตเติล และฉากจบ
import { ACTION, ENDING, MODE, ROOM_IDS } from '../core/constants.js';
import { endlessLevel } from '../engine/endless.js';
import { chosenNote, loreLines, nightStory, notePending, survivors } from '../engine/story.js';
import { bigButton, chatMessage, choice, h, nightLabel } from './dom.js';
import { bulletinContent } from './deskView.js';
import { renderDormFacade } from './sceneArt.js';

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

export function titleScreen({ state, data, dispatch, start, toggleMute, motionButton, openSheet }) {
  const best = endlessLevel(state.bestEndlessNight, data.nightConfig);
  const canContinue = Boolean(state.resumePhase);
  const fresh = canContinue ? choice : bigButton;
  return h('div', { class: 'title-screen' },
    h('div', { class: 'title-art' }, renderDormFacade({ watcher: '302' })),
    h('div', { class: 'title-card' },
      h('h1', {}, 'หน้าคุ้นนะ แต่...'),
      h('p', { class: 'title-en' }, 'Almost Familiar · เทปกะดึก หน้าป้อมยาม'),
      h('p', { class: 'title-credit' }, 'โดย Bothklon · เล่นฟรี')),
    h('div', { class: 'title-menu' },
      canContinue && bigButton(`เล่นต่อ ${nightLabel(state, data)}`, () => dispatch({ type: ACTION.CONTINUE })),
      fresh('เริ่มเกมใหม่ (คืน 0)', () => start(ACTION.START_NEW_GAME)),
      state.tutorialDone && choice('เริ่มคืน 1', () => start(ACTION.START_NIGHT_ONE)),
      state.campaignCleared && choice(best ? `Endless Mode (สถิติ #${best})` : 'Endless Mode', () => start(ACTION.START_ENDLESS)),
      choice(state.muted ? 'เสียง: ปิดอยู่' : 'เสียง: เปิดอยู่', toggleMute), motionButton(),
      choice('เลี้ยงกาแฟผู้พัฒนา (QR)', () => openSheet('support'))));
}
