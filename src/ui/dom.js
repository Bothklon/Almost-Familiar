// ตัวช่วยสร้าง DOM: ข้อความทุกชิ้นผ่าน text node เท่านั้น (ไม่มี innerHTML)
import { renderIcon } from './sceneArt.js';

export function h(tag, props = {}, ...kids) {
  const node = document.createElement(tag);
  for (const [key, value] of Object.entries(props)) {
    if (value === null || value === undefined || value === false) continue;
    if (key === 'class') node.className = value;
    else if (key.startsWith('on')) node.addEventListener(key.slice(2), value);
    else node.setAttribute(key, value === true ? '' : String(value));
  }
  node.append(...kids.flat(Infinity).filter((k) => k !== null && k !== undefined && k !== false));
  return node;
}

/** ปุ่มที่ปรับป้าย/ตัวเลขทีหลังได้โดยไม่สร้างใหม่ */
export function iconButton({ cls = 'tool-btn', icon, label, aria, guide, onclick }) {
  const text = label ? h('span', {}, label) : null;
  const badge = h('span', { class: 'badge', hidden: true });
  const node = h('button', { class: cls, type: 'button', 'aria-label': aria, 'data-guide': guide, onclick }, icon && renderIcon(icon), text, badge);
  return {
    node,
    setLabel(value) { if (text.textContent !== value) text.textContent = value; },
    setIcon(name) { node.querySelector('.icon').replaceWith(renderIcon(name)); },
    setBadge(value, count = false) {
      badge.hidden = value === null || value === undefined;
      badge.className = `badge${count ? ' count' : ''}`;
      badge.textContent = badge.hidden ? '' : String(value);
    }
  };
}

export const choice = (label, onclick, props = {}) => h('button', { class: 'choice', type: 'button', onclick, ...props }, label);
export const bigButton = (label, onclick, props = {}) => h('button', { class: 'btn-open', type: 'button', onclick, ...props }, label);

/** แผ่นกระดาษที่เลื่อนขึ้นมาทับโต๊ะ */
export function sheet({ title, onClose, cls = '' }, ...content) {
  const panel = h('div', { class: 'sheet', role: 'dialog', 'aria-modal': 'true', 'aria-label': title },
    h('h2', {}, title),
    onClose && h('button', { class: 'close', type: 'button', 'aria-label': 'ปิด', onclick: onClose }, '×'),
    ...content);
  return h('div', {
    class: `modal ${cls}`.trim(),
    onclick: (e) => { if (onClose && e.target === e.currentTarget) onClose(); }
  }, panel);
}

export const REGISTRY_LABEL = { SAFE: 'อยู่ปกติ', VACANT: 'ห้องว่าง', AWAY: 'ไม่อยู่' };

export const nightLabel = (state, data) => {
  const total = data.nightConfig.rules.campaignNights;
  if (state.mode === 'TUTORIAL' || state.night === 0) return 'คืน 0 เทรนงาน';
  return state.night > total ? `Endless #${state.night - total}` : `คืนที่ ${state.night}/${total}`;
};

export function chatMessage(message) {
  const who = [message.room, message.from].filter(Boolean).join(' · ');
  const mine = message.kind === 'ME' ? ' me' : '';
  return h('div', { class: message.room || message.from ? `chat-msg${mine}` : 'chat-msg system' },
    who && h('span', { class: 'who' }, who), message.text, h('time', {}, message.time));
}
