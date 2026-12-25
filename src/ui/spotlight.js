// กรอบชี้ปุ่มในคืน 0: ไม่บล็อกการกด (pointer-events: none)
import { PHASE } from '../core/constants.js';
import { currentGuide } from '../engine/tutorial.js';
import { h } from './dom.js';

export function createSpotlight(app, data) {
  const text = h('p');
  const node = h('div', { class: 'spotlight', hidden: true }, text);
  return {
    node,
    update({ state, ui }) {
      const guide = currentGuide(state, data);
      const zooming = state.phase === PHASE.INSPECT_ZOOM;
      const selector = zooming ? '[data-zone="eyes"]' : `[data-guide="${guide?.target}"]`;
      const show = guide && !ui.walking && (zooming ? guide.target === 'inspect' : !ui.sheet);
      const target = show ? app.querySelector(selector) : null;
      node.hidden = !target || target.hidden;
      if (node.hidden) return;
      const box = app.getBoundingClientRect();
      const r = target.getBoundingClientRect();
      Object.assign(node.style, {
        left: `${r.left - box.left - 5}px`, top: `${r.top - box.top - 5}px`, width: `${r.width + 10}px`, height: `${r.height + 10}px`
      });
      const onRight = r.left + r.width / 2 > box.left + box.width / 2;
      Object.assign(text.style, { left: onRight ? 'auto' : '0', right: onRight ? '0' : 'auto' });
      // ปุ่มในช่องเอกสารให้ป้ายอยู่ข้างล่าง ไม่บังคำพูดของคนหน้าป้อม
      node.classList.toggle('over-sheet', zooming);
      node.classList.toggle('below', Boolean(target.closest('.tray')));
      text.textContent = guide.text;
    }
  };
}
