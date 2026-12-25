// โซนล่าง 35%: สมุดหอ ไลน์กลุ่ม ประกาศ และปุ่มตัดสินใจ
import { ACTION, FEATURE, FLOORS, PHASE, ROOM_IDS } from '../core/constants.js';
import { activePairs, hasMovedOut } from '../core/state.js';
import { chosenNote, nightStory } from '../engine/story.js';
import { currentVisitor } from '../engine/gameMachine.js';
import { hostOf, roommateOf } from '../engine/roommate.js';
import { isUnlocked, twistAcceptsInput } from '../engine/tutorial.js';
import { chatMessage, choice, h, iconButton, REGISTRY_LABEL, sheet } from './dom.js';
import { renderPortraitSVG } from './svgRig.js';

export const unreadShown = (state, ui) => state.chat.filter((m) => !m.read && !ui.held.has(m.id)).length;

export function createDeskView({ dispatch, openSheet, openRegistry, monsterActions }) {
  let monsterMode = false;
  const book = iconButton({ icon: 'book', label: 'สมุดหอ', guide: 'book', onclick: openRegistry });
  const phone = iconButton({ icon: 'phone', label: 'ไลน์กลุ่ม', guide: 'phone', onclick: () => dispatch({ type: ACTION.OPEN_LINE }) && openSheet('line') });
  const notice = iconButton({ icon: 'notice', label: 'ประกาศ', onclick: () => dispatch({ type: ACTION.OPEN_BULLETIN }) && openSheet('bulletin') });
  const open = iconButton({ cls: 'btn-open', icon: 'open', label: 'เปิดประตู', guide: 'admit', onclick: () => dispatch({ type: ACTION.ADMIT }) });
  const deny = iconButton({ cls: 'btn-deny', icon: 'deny', label: 'ปฏิเสธ', guide: 'deny', onclick: () => (monsterMode ? monsterActions.deny() : dispatch({ type: ACTION.DENY })) });
  const node = h('section', { class: 'desk', 'aria-label': 'โต๊ะป้อมยาม' },
    h('div', { class: 'tools' }, book.node, phone.node, notice.node), h('div', { class: 'decide' }, open.node, deny.node));
  return {
    node,
    update({ state, ui }) {
      const inMonsterQa = Boolean(ui.monsterQa) && !ui.monsterQa.closing;
      monsterMode = inMonsterQa;
      const active = Boolean(currentVisitor(state)) && state.phase === PHASE.QUEUE_ACTIVE && !ui.walking && !ui.rush && twistAcceptsInput(state);
      for (const [button, feature] of [[book, FEATURE.REGISTRY], [phone, FEATURE.LINE], [notice, FEATURE.BULLETIN], [open, FEATURE.ADMIT], [deny, FEATURE.DENY]]) {
        button.node.hidden = !inMonsterQa && !isUnlocked(state, feature);
        button.node.disabled = !active;
      }
      const unread = unreadShown(state, ui);
      phone.setBadge(unread || null);
      phone.setLabel(ui.typing ? 'กำลังพิมพ์...' : 'ไลน์กลุ่ม');
      if (inMonsterQa) {
        open.node.disabled = true;
        open.node.classList.add('is-locked');
        deny.node.hidden = false;
        deny.node.disabled = ui.waiting;
      } else {
        open.node.disabled = !active || ui.doorLocked;
        open.node.classList.toggle('is-locked', ui.doorLocked);
      }
    }
  };
}

export function registrySheet({ state, ui, data, close, showFloor }) {
  const watching = state.gaslight.photoShiftFloor === ui.floor;
  const rows = ROOM_IDS.filter((id) => id[0] === String(ui.floor)).map((id) => {
    const room = state.rooms[id];
    const tenants = data.roster.residents.filter((p) => p.room === id);
    const former = tenants.filter(hasMovedOut);
    const vacant = room.registryStatus === 'VACANT';
    const status = room.registryStatus === 'AWAY' && room.awayUntilNight !== null
      ? `ไม่อยู่ กลับคืนที่ ${room.awayUntilNight}` : REGISTRY_LABEL[room.registryStatus];
    const lookAt = watching ? { x: 0, y: 0 } : { x: -0.9, y: 0.2 };
    const host = hostOf(state, data.roster, id);
    const living = tenants.filter((r) => !former.includes(r)).sort((a, b) => (b === host) - (a === host));
    const entry = (r, i) => h('div', { class: 'registry-row' },
      h('div', { class: 'photo' }, r && renderPortraitSVG(r.svgLayers, {}, { crop: 'photo', lookAt })),
      h('div', {},
        i > 0 && h('strong', {}, `รูมเมตห้อง ${id}`),
        i === 0 && [h('strong', {}, `ห้อง ${id}`), h('span', { class: `status status-${room.registryStatus.toLowerCase()}` }, status)],
        r && [h('p', {}, `${r.displayName} (${r.fullName})`), h('p', {}, `บัตร ${r.idCardNumber}`),
          h('p', {}, `คีย์การ์ด ${r.keycardCode}`), i > 0 && h('p', {}, data.roommates.registry),
          h('p', { class: 'quirk' }, `โน้ต: ${r.quirkProfile.registryNote}`)],
        i === 0 && former.length > 0
          && h('p', { class: 'former' }, `ย้ายออกแล้ว (ห้ามให้เข้า): ${former.map((f) => `${f.displayName} (${f.fullName})`).join(', ')}`)));
    return vacant || !living.length ? entry(null, 0) : living.map(entry);
  });
  return sheet({ title: 'สมุดทะเบียนหอ', onClose: close },
    h('div', { class: 'tabs', role: 'tablist' }, FLOORS.map((f) => h('button', {
      class: 'tab', type: 'button', role: 'tab', 'aria-selected': String(f === ui.floor), onclick: () => showFloor(f)
    }, `ชั้น ${f}`))),
    h('div', { class: 'registry' }, rows.flat()));
}

/** ปุ่มไลน์ถามรูมเมต มีเฉพาะห้องคู่ ถามได้คนละครั้ง */
function roommateButton({ state, data, dispatch }) {
  const visitor = currentVisitor(state);
  const mate = state.phase === PHASE.QUEUE_ACTIVE && roommateOf(state, visitor, data.roster);
  if (!mate) return null;
  const { displayName } = data.roster.residents.find((r) => r.id === visitor.residentRefId);
  return choice(visitor.roommateAsked ? `ถาม${mate.displayName}แล้ว` : `ถาม${mate.displayName}: ${displayName}อยู่ห้องไหม`,
    () => dispatch({ type: ACTION.ASK_ROOMMATE }), { disabled: Boolean(visitor.roommateAsked) });
}

export function lineSheet(ctx) {
  const { state, ui, close } = ctx;
  const { typing } = ui;
  return sheet({ title: 'ไลน์กลุ่มหอ', onClose: close, cls: 'line-sheet' },
    h('div', { class: 'chat' }, state.chat.filter((m) => !ui.held.has(m.id)).map(chatMessage),
      state.chat.length === 0 && !typing && h('p', { class: 'empty' }, 'ยังไม่มีข้อความ'),
      typing && h('div', { class: 'chat-msg typing' }, h('span', { class: 'who' }, `${typing.room} · ${typing.from}`), 'กำลังพิมพ์...')),
    roommateButton(ctx));
}

/** เนื้อหาประกาศ ใช้ทั้งหน้าก่อนเข้ากะและแผ่นบนโต๊ะ */
export function bulletinContent({ state, machine }) {
  const pairs = activePairs(state, machine.data.nightConfig.rules);
  const rooms = (status) => ROOM_IDS.filter((id) => state.rooms[id].registryStatus === status);
  const away = rooms('AWAY');
  return [
    h('h3', {}, 'อาการที่ต้องระวัง'),
    h('ul', { class: 'notice-list' }, machine.anomaliesFor(Math.max(1, state.night)).map((a) => h('li', {},
      h('strong', {}, a.bulletinTitle), a.unlockNight === state.night && h('em', {}, 'ใหม่'), h('p', {}, a.bulletinDetail)))),
    h('h3', {}, 'ห้องที่ไม่มีคนคืนนี้'),
    h('p', {}, `ห้องว่าง: ${rooms('VACANT').join(', ') || 'ไม่มี'}`),
    h('p', {}, `ไม่อยู่: ${away.join(', ') || 'ไม่มี'}`),
    pairs.length > 0 && [h('h3', {}, 'ห้องคู่'), h('p', {}, `ห้อง ${pairs.join(', ')} อยู่กันสองคน ไลน์ถามรูมเมตได้`)]
  ];
}

export function bulletinSheet(ctx) {
  const { state, data } = ctx;
  const tale = nightStory(state, data.story);
  return sheet({ title: 'ประกาศคืนนี้', onClose: ctx.close },
    h('div', { class: 'notice' }, bulletinContent(ctx)),
    tale && h('div', { class: 'notice' }, h('h3', {}, `สมุดหอ: ${tale.title}`), h('p', {}, tale.page),
      state.guardNote && [h('h3', {}, 'โน้ตของเรา'), h('p', {}, chosenNote(state, data.story).label)]));
}
