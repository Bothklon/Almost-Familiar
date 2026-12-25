// โครงท่าเดินหน้าป้อม: ซ้าย > กระจก > ขวาเมื่อได้เข้าหอ ขนาดตัวเท่าเดิมตลอด
// เส้นทางอยู่ใน css/game-ui.css ส่วนขาที่ก้าวอยู่ใน walkKit.js กับ css/horror-fx.css
// ทุกคนเดินเหมือนกันหมด ท่าเดินจึงไม่ใช่เบาะแส
import { h } from './dom.js';
import { el } from './svgRig.js';

export const WALK_IN_MS = 1560; // 3 รอบก้าว (.52s) จบแล้วตัวไม่กระตุก

export function createWalker() {
  const face = h('div', { class: 'walk-face' });
  const node = h('div', { class: 'walker' }, face);
  return { node, face };
}

/** เกมไม่ใช้แล้ว เหลือไว้ให้หน้าทดลอง art-preview/walk.html: แยกรั้ว เสา และไฟเป็นชั้นบน */
export function splitGate(scene) {
  const front = scene.cloneNode(false);
  const layer = el('g');
  for (let node = scene.querySelector('.scene-gate'); node;) {
    const next = node.nextElementSibling;
    layer.append(node);
    node = next;
  }
  front.append(layer);
  return front;
}
