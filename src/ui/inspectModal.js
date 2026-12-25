// ซูมตรวจชั้น 3: ตา / ฟัน / มือ / หู-คอ
import { ACTION, INSPECT_ZONES } from '../core/constants.js';
import { currentVisitor } from '../engine/gameMachine.js';
import { h, sheet } from './dom.js';
import { renderInspectZoomSVG } from './svgRig.js';

const ZONE_LABEL = { eyes: 'ตา', teeth: 'ฟัน', hands: 'มือ', ears_neck: 'หู-คอ' };

export function inspectSheet({ state, ui, dispatch, safePlay, monsterActions }) {
  if (ui?.monsterQa) {
    const m = ui.monsterQa;
    const { lens } = ui;
    const art = lens?.ready ? renderInspectZoomSVG(lens.zone, lens.zoneData, { hero: `mon_${m.id}` })
      : h('p', { class: 'lens-note' }, 'เลือกจุดที่จะส่องดู (ไม่เสียแต้มความเกรงใจ)');
    return sheet({
      title: `ขอตรวจ: ${m.name}`, cls: '',
      onClose: () => monsterActions.closeInspect()
    },
    h('div', { class: 'zoom-lens' }, art),
    h('p', { class: 'lens-line', 'aria-live': 'polite' }, lens?.ready ? lens.line : 'ส่องดูตัวไม่ปลอมไม่เสียแต้มความเกรงใจ'),
    h('div', { class: 'zones' }, INSPECT_ZONES.map((zone) => h('button', {
      class: `tool-btn${lens?.zone === zone ? ' is-active' : ''}`, type: 'button', 'data-zone': zone, 'data-sfx': 'custom',
      disabled: m.closing,
      onclick: () => { safePlay?.('inspectClick', 'uiClick'); monsterActions.inspectZone(zone); }
    }, ZONE_LABEL[zone], h('small', {}, m.inspectedZones[zone] ? 'ดูแล้ว' : 'ส่องฟรี')))));
  }
  const v = currentVisitor(state);
  if (!v) return null;
  const { lens } = ui;
  const left = Math.max(0, state.nightTolerance);
  const art = lens?.ready ? renderInspectZoomSVG(lens.zone, lens.zoneData, v.svgLayers)
    : h('p', { class: 'lens-note' }, lens ? 'กำลังส่องไฟ...' : 'เลือกจุดที่จะขอดู');
  return sheet({
    title: `ขอตรวจ: ความเกรงใจเหลือ ${left}`, cls: lens?.fullscreen ? 'is-full' : '',
    onClose: () => dispatch({ type: ACTION.CLOSE_INSPECT })
  },
  h('div', { class: 'zoom-lens' }, art),
  h('p', { class: 'lens-line', 'aria-live': 'polite' }, lens?.ready ? lens.line
    : left === 0 ? 'ความเกรงใจหมดแล้ว ตรวจคนจริงเพิ่มจะโดนใบเตือน' : 'จุดใหม่ใช้ 1 แต้ม ดูจุดเดิมซ้ำไม่เสียแต้ม'),
  h('div', { class: 'zones' }, INSPECT_ZONES.map((zone) => h('button', {
    class: `tool-btn${lens?.zone === zone ? ' is-active' : ''}`, type: 'button', 'data-zone': zone, 'data-sfx': 'custom',
    disabled: Boolean(lens && !lens.ready),
    onclick: () => { safePlay?.('inspectClick', 'uiClick'); dispatch({ type: ACTION.INSPECT_ZONE, zone }); }
  }, ZONE_LABEL[zone], h('small', {}, v.physicalZones[zone].inspected ? 'ดูแล้ว' : '1 แต้ม')))));
}
