// โซนกลาง 15%: เอกสาร ปุ่มพูดคุย ปุ่มขอตรวจ
import { ACTION, FEATURE, PHASE } from '../core/constants.js';
import { currentVisitor } from '../engine/gameMachine.js';
import { questionsLeft } from '../engine/inspector.js';
import { isUnlocked, twistAcceptsInput } from '../engine/tutorial.js';
import { choice, h, iconButton, sheet } from './dom.js';
import { renderPortraitSVG } from './svgRig.js';

const DOCS = [
  { doc: 'idCard', icon: 'idcard', aria: 'บัตรประชาชน', guide: 'idcard' },
  { doc: 'keycard', icon: 'keycard', aria: 'คีย์การ์ด' },
  { doc: 'orderSlip', icon: 'slip', aria: 'สลิปออเดอร์' }
];

export function createTrayView({ dispatch, openSheet }) {
  const docs = DOCS.map((d) => ({
    ...d, button: iconButton({ ...d, onclick: () => dispatch({ type: ACTION.OPEN_DOC, doc: d.doc }) && openSheet(d.doc) })
  }));
  const talk = iconButton({ icon: 'talk', label: 'พูดคุย', guide: 'talk', onclick: () => openSheet('talk') });
  const inspect = iconButton({ icon: 'inspect', label: 'ขอตรวจ', guide: 'inspect', onclick: () => dispatch({ type: ACTION.OPEN_INSPECT }) });
  const node = h('section', { class: 'tray', 'aria-label': 'ช่องเอกสาร' },
    h('div', { class: 'docs' }, docs.map((d) => d.button.node)), talk.node, inspect.node);
  return {
    node,
    update({ state, ui }) {
      const v = currentVisitor(state);
      const active = Boolean(v) && state.phase === PHASE.QUEUE_ACTIVE && !ui.walking && twistAcceptsInput(state);
      for (const d of docs) {
        d.button.node.hidden = !v?.documents[d.doc] || !isUnlocked(state, FEATURE.DOCS);
        d.button.node.disabled = !active;
      }
      talk.node.hidden = !isUnlocked(state, FEATURE.TALK);
      talk.node.disabled = !active || ui.waiting;
      talk.setBadge(v ? questionsLeft(v) : null, true);
      inspect.node.hidden = !isUnlocked(state, FEATURE.INSPECT);
      inspect.node.disabled = !active || ui.waiting;
      inspect.setBadge(v && isUnlocked(state, FEATURE.TOLERANCE) ? Math.max(0, state.nightTolerance) : null, true);
    }
  };
}

const row = (label, value) => [h('dt', {}, label), h('dd', {}, value)];

export function docSheet(name, { state, close }) {
  const doc = currentVisitor(state)?.documents[name];
  if (!doc) return null;
  const f = doc.fields;
  if (name === 'idCard') {
    return sheet({ title: 'บัตรประชาชน', onClose: close },
      h('div', { class: 'doc-card id-card' },
        h('div', { class: 'photo' }, renderPortraitSVG(doc.photoLayers, {}, { crop: 'photo' })),
        h('dl', {}, row('ชื่อ', f.fullName), row('เลขบัตร', f.idCardNumber))));
  }
  if (name === 'keycard') {
    return sheet({ title: 'คีย์การ์ด', onClose: close },
      h('div', { class: 'doc-card key-card' }, h('dl', {}, row('ห้อง', f.room), row('รหัสบัตร', f.keycardCode))));
  }
  return sheet({ title: 'สลิปออเดอร์', onClose: close },
    h('div', { class: 'doc-card slip-card' }, h('dl', {}, row('ออเดอร์', f.orderNo), row('ไรเดอร์', f.riderName),
      row('ลูกค้า', f.customerName), row('ส่งห้อง', f.room), row('รายการ', f.item))));
}

export function talkSheet({ state, dispatch, close }) {
  const v = currentVisitor(state);
  if (!v) return null;
  const left = questionsLeft(v);
  return sheet({ title: `ถามได้อีก ${left} ข้อ`, onClose: close },
    v.dialogueNodes.map((n) => choice(n.prompt, () => {
      if (dispatch({ type: ACTION.ASK, questionId: n.id })) close();
    }, { disabled: n.asked || left === 0 })),
    v.log.length > 0 && h('div', { class: 'talk-log' }, h('strong', {}, 'ที่ถามไปแล้ว'),
      v.log.map((l) => h('p', {}, `${l.prompt} `, h('b', {}, l.reply)))));
}
