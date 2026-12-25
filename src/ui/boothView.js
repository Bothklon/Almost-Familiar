// โซนบน 50%: กระจกป้อม ตัวละคร มู่ลี่ บับเบิล
import { GUEST_TYPE, ZONE_STATE } from '../core/constants.js';
import { currentVisitor } from '../engine/gameMachine.js';
import { h } from './dom.js';
import { renderBlinds, renderBoothScene, renderFootageOverlay } from './sceneArt.js';
import { renderPortraitSVG } from './svgRig.js';
import { createWalker, WALK_IN_MS } from './walker.js';

const CLAIM = {
  [GUEST_TYPE.RESIDENT]: 'แจ้งว่าอยู่ห้อง', [GUEST_TYPE.RIDER]: 'มาส่งของห้อง', [GUEST_TYPE.OVERNIGHT_GUEST]: 'มาค้างกับห้อง'
};

/**
 * ภาพหน้าป้อมใส่ทั้งอาการตัวปลอมและ False Positive ของคนจริง
 * ผู้เล่นจึงเห็นแค่ว่า "มีอะไรแปลก" ต้องซูมถึงจะแยกออก
 */
const visibleRules = (visitor) => Object.values(visitor.physicalZones)
  .filter((z) => z.state !== ZONE_STATE.NORMAL).map((z) => z.ruleId);

export function createBoothView(data) {
  const walker = createWalker();
  const character = h('div', { class: 'booth-character' }, walker.node);
  const blinds = h('div', { class: 'booth-blinds' }, renderBlinds());
  const footage = h('div', { class: 'booth-footage' }, renderFootageOverlay({ time: '00:55' }));
  const claim = h('p', { class: 'claim-tag', hidden: true });
  const mentorText = h('span');
  const mentorNote = h('div', { class: 'mentor-note', role: 'status', hidden: true },
    h('span', { class: 'mentor-photo' }, renderPortraitSVG(data.night0.mentor.svgLayers, {}, { crop: 'photo' })), mentorText);
  const bubble = h('p', { class: 'bubble', 'aria-live': 'polite' });
  const node = h('section', { class: 'booth', 'aria-label': 'หน้าป้อมยาม' },
    h('div', { class: 'booth-scene' }, renderBoothScene({ layer: 'back' })), character,
    h('div', { class: 'booth-front' }, renderBoothScene({ layer: 'front', hideNote: true })), blinds, footage, claim,
    h('div', { class: 'speech' }, mentorNote, bubble));
  node.style.setProperty('--walk-in', `${WALK_IN_MS}ms`);
  let drawn = '';

  function person(state, ui) {
    if (ui.rush) return { key: `rush:${ui.rush}`, layers: { hero: `mon_${ui.rush}` }, rules: [], hold: 'none' };
    const twist = state.tutorial?.twist;
    if (twist && !twist.visitorPresent) {
      return state.tutorial.mentorVisible
        ? { key: 'mentor', layers: data.night0.mentor.svgLayers, rules: [], hold: 'none' } : null;
    }
    const v = currentVisitor(state);
    if (!v) return null;
    const hold = !v.documents.idCard ? 'none' : v.guestType === GUEST_TYPE.RIDER ? 'slip' : 'card';
    return { key: `${state.night}:${v.queueId}`, layers: v.svgLayers, rules: visibleRules(v), hold, visitor: v };
  }

  return {
    node,
    /** จุดแตะบนจอ -> ทิศที่ตาเหลือบไป (-1..1) */
    gazeAt(point) {
      const r = character.getBoundingClientRect();
      if (!point || !r.width) return { x: 0, y: 0 };
      const clamp = (n) => Math.max(-1, Math.min(1, n));
      return { x: clamp((point.x - (r.left + r.width / 2)) / (r.width / 2)), y: clamp((point.y - (r.top + r.height * 0.4)) / (r.height / 2)) };
    },
    update({ state, ui }) {
      const who = person(state, ui);
      const look = JSON.stringify([who?.key, who?.rules, ui.mood, ui.gaze, ui.talking]);
      if (look !== drawn) {
        walker.face.replaceChildren(...(who ? [renderPortraitSVG(who.layers, { ruleIds: who.rules }, {
          mood: ui.mood, lookAt: ui.gaze, talking: ui.talking, hold: who.hold
        })] : []));
        drawn = look;
      }
      node.classList.toggle('is-walking', Boolean(who) && ui.walking);
      node.classList.toggle('is-rush', Boolean(ui.rush) && ui.walking);
      node.classList.toggle('is-frozen', Boolean(ui.rush) && ui.walking && ui.mood === 'annoyed');
      node.classList.toggle('is-going-in', ui.leaving === 'IN');
      node.classList.toggle('is-going-away', ui.leaving === 'AWAY');
      blinds.classList.toggle('is-down', ui.blinds >= 1);
      blinds.classList.toggle('is-half', ui.blinds > 0 && ui.blinds < 1);
      footage.querySelector('.cam-time').textContent = state.clock;

      const v = who?.visitor;
      if (ui.monsterQa) {
        claim.hidden = ui.walking || Boolean(ui.leaving);
        claim.textContent = ui.monsterQa.name;
      } else {
        claim.hidden = !v?.claimedRoom || ui.walking || Boolean(ui.leaving);
        claim.textContent = v?.claimedRoom ? `${CLAIM[v.guestType]} ${v.claimedRoom}` : '';
      }
      mentorNote.hidden = !ui.mentorLine;
      mentorText.textContent = ui.mentorLine ?? '';
      if (bubble.textContent !== (ui.bubble ?? '')) bubble.textContent = ui.bubble ?? '';
    }
  };
}
