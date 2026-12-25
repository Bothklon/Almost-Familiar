import { readFileSync } from 'node:fs';
import { createGameMachine, currentVisitor } from '../src/engine/gameMachine.js';
import { assembleData } from '../src/core/content.js';
import { deepClone } from '../src/core/state.js';

const read = (name) => JSON.parse(readFileSync(new URL(`../data/${name}`, import.meta.url), 'utf8'));
const files = {
  roster: read('mock_roster.json'), anomalies: read('anomalies.json'),
  nightConfig: read('night_config.json'), night0: read('night0_script.json')
};
export const loadData = () => deepClone(files);

/** ชุดที่เกมใช้จริง: บทไทย เนื้อเรื่อง และภาพประจำตัว */
export const loadThai = () => deepClone(assembleData({
  roster: read('roster_th.json'), anomalies: files.anomalies, nightConfig: files.nightConfig, night0: read('night0_script_th.json'),
  story: read('story_th.json'), starLines: read('star_lines_th.json'), roommates: read('roommates_th.json'), heroArt: read('hero_art.json')
}));

export function createSession({ seed = 1, data = loadData(), state } = {}) {
  const machine = createGameMachine(data);
  const session = {
    data, machine, state: state ?? machine.initialState(seed), log: [],
    do(type, payload = {}) {
      const { state: next, events } = machine.reduce(session.state, { type, ...payload });
      session.state = next;
      session.log.push(...events);
      return events;
    },
    get visitor() { return currentVisitor(session.state); }
  };
  return session;
}

export const has = (events, type, match = {}) =>
  events.some((e) => e.type === type && Object.entries(match).every(([k, v]) => e[k] === v));

/** เริ่มแคมเปญคืน 1 โดยข้ามคืน 0 */
export function campaign(seed = 1, data) {
  const s = createSession({ seed, data });
  s.state.tutorialDone = true;
  s.do('START_NIGHT_ONE', { seed });
  return s;
}

/** จำลองคืนที่กำหนด โดยยังอยู่หน้า briefing */
export function atNight(night, seed = 1, data) {
  const s = campaign(seed, data);
  const { tolerance } = s.machine.nightConfigFor(night);
  Object.assign(s.state, { night, nightTolerance: tolerance, nightToleranceMax: tolerance });
  if (night > 15) s.state.mode = 'ENDLESS';
  return s;
}

export function playNight(s, decide, onVisitor = () => {}) {
  s.do('BEGIN_SHIFT');
  let guard = 0;
  while (s.state.phase === 'QUEUE_ACTIVE') {
    if ((guard += 1) > 50) throw new Error('queue ไม่จบ');
    onVisitor(s.visitor, s);
    s.do(decide(s.visitor, s));
    s.do('NEXT_VISITOR');
  }
}

export function playUntilEnding(s, decide, { maxNights = 40, onVisitor } = {}) {
  for (let i = 0; i < maxNights; i += 1) {
    s.do('WRITE_NOTE', { id: 'keys' }); // มีผลเฉพาะคืนที่ให้เขียนโน้ต
    playNight(s, decide, onVisitor);
    s.do('NEXT_NIGHT');
    if (s.state.phase === 'ENDING') return s.state.ending;
  }
  return null;
}
export const perfect = (v) => (v.isMimic ? 'DENY' : 'ADMIT');

/** วิ่งคืน 0 จนถึงฉากหักมุม */
export function toTwist(seed = 1) {
  const s = createSession({ seed });
  s.do('START_NEW_GAME', { seed });
  for (const d of ['ADMIT', 'ADMIT', 'DENY']) { s.do(d); s.do('NEXT_VISITOR'); }
  return s;
}
