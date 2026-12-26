// หน้าก่อนเข้ากะ (3 แท็บ) สรุปเช้า (3 แท็บ) ไตเติล และฉากจบ
import { ACTION, ENDING, MODE, ROOM_IDS, ROOM_STATUS } from '../core/constants.js';
import { endlessLevel } from '../engine/endless.js';
import { chosenNote, loreLines, nightStory, notePending, survivors } from '../engine/story.js';
import { bigButton, choice, h, nightLabel } from './dom.js';
import { bulletinContent } from './deskView.js';
import { renderDormFacade, renderEndingScene, renderIcon, renderNewsprintIllo } from './sceneArt.js';
import { tapeIntroScreen } from './tapeLoop.js';

export const ENDING_TITLE = {
  [ENDING.PERFECT]: 'หอปลอดภัยครบทุกห้อง',
  [ENDING.SURVIVED]: 'รอดครบ 15 คืน',
  [ENDING.PARANOID]: 'รอด แต่ระแวงเกินไป',
  [ENDING.FIRED]: 'โดนไล่ออก',
  [ENDING.COLLAPSE]: 'หอล่ม'
};

export const ALL_ENDINGS = [ENDING.PERFECT, ENDING.SURVIVED, ENDING.PARANOID, ENDING.FIRED, ENDING.COLLAPSE];

// คลังข่าวสำรองสำหรับหน้า 06:00 (ถ้า data/story_th.json มี morningNews จะใช้จาก JSON ก่อนเสมอ)
const FALLBACK_NEWS = {
  breach: [
    {
      headline: 'พบรองเท้าห้อง {room} วางเรียงเป๊ะหน้าประตู',
      lead: 'แม่บ้านแจ้งพบรองเท้าห้อง {room} หันปลายเท้าเข้าห้องทั้งสองข้าง มิเตอร์น้ำหมุนทั้งคืนแต่ข้างในเงียบสนิท',
      caption: 'หน้าห้อง {room} · 05:40 น.'
    },
    {
      headline: 'บอร์ดหอพักตัวอย่าง: ชมเชยห้อง {room} เงียบสนิทตลอดวัน',
      lead: 'ป้าแต๋วแปะป้ายว่าห้อง {room} ไม่ได้ค้างค่าเช่า แค่ไม่ได้เปิดประตูรับใครอีกเลยตั้งแต่ตีสี่',
      caption: 'ประกาศหน้าบอร์ดหอ · 06:00 น.'
    },
    {
      headline: 'ช่างไฟแจ้ง: มิเตอร์ห้อง {room} เดินปกติแต่ไม่มีเสียงคน',
      lead: 'เคาะประตูตรวจสายไฟเมื่อเช้า มีเสียงเคาะตอบกลับมาเท่าจำนวนครั้งเป๊ะ แต่ไม่มีใครเปิดประตู',
      caption: 'บันทึกช่างไฟประจำตึก · 05:50 น.'
    }
  ],
  denied: [
    {
      headline: 'ป้าแต๋วออกใบเตือน: ลูกหอต้องไปนั่งรอเช้าหน้าเซเว่น',
      lead: 'มีลูกหอตัวจริงเข้าหอไม่ได้เมื่อคืน ต้องไปนั่งตบยุงรอเช้าที่ป้ายรถเมล์หน้าซอย โดนร้องเรียนถึงเจ้าของหอแล้ว',
      caption: 'ป้ายรถเมล์หน้าซอย · 05:15 น.'
    },
    {
      headline: 'คำร้องเรียนหน้าบอร์ด: ยามไม่ยอมเปิดประตูให้ลูกหอ',
      lead: 'เจ้าของหอฝากโน้ตเตือนกะดึกให้ตรวจชื่อกับบัตรให้แม่นกว่านี้ อย่าเพิ่งไล่คนจริงกลับง่ายๆ',
      caption: 'บันทึกคำร้องเรียน · 05:30 น.'
    }
  ],
  clean: [
    {
      headline: 'สรุปกะเมื่อคืน: ไม่มีเหตุผิดปกติในหอพัก',
      lead: 'ทุกห้องยังส่งเสียงบ่นตู้กดน้ำและเถียงกันเหมือนเดิม ซึ่งสำหรับหอนี้ ถือว่าเป็นสัญญาณที่โล่งใจได้อีกคืน',
      caption: 'หน้าหอพักเช้านี้ · ไม่มีเหตุผิดปกติ'
    },
    {
      headline: 'เช็กชื่อเช้านี้: ทุกคนยังเพี้ยนครบตามเดิม',
      lead: 'ไม่มีใครสุภาพขึ้นผิดปกติและไม่มีห้องไหนเงียบหาย ถือว่ารอดกะดึกไปได้แบบสะอาดอีกหนึ่งคืน',
      caption: 'หน้าตู้กดน้ำหน้าหอ · 06:00 น.'
    }
  ]
};

const fillVars = (str, vars) => String(str ?? '')
  .replace(/\{(\w+)\}/g, (_, k) => (vars[k] !== undefined && vars[k] !== null ? String(vars[k]) : ''));

const pad2 = (n) => String(Math.max(1, Number(n) || 1)).padStart(2, '0');

function warnPill(warnings, limit) {
  return h('div', { class: `m-stamp-pill${warnings === 0 ? ' is-ok' : ''}` },
    h('span', {}, `ใบเตือน ${warnings}/${limit}`),
    h('span', { class: 'm-warn-dots', role: 'img', 'aria-label': `ใบเตือน ${warnings} จาก ${limit}` },
      Array.from({ length: limit }, (_, i) => h('i', { class: i < warnings ? 'on' : '' }))));
}

function bubbleNode(msg) {
  if (!msg?.from) {
    return h('div', { class: 'm-bubble is-sys' }, msg?.text ?? '');
  }
  const isMod = /ป้าแต๋ว|พี่ทศ/.test(msg.from);
  const who = msg.room ? `${msg.room} · ${msg.from}` : msg.from;
  return h('div', { class: `m-bubble${isMod ? ' is-mod' : ''}` },
    h('span', { class: 'who' }, who),
    msg.text ?? '',
    msg.time && h('time', {}, msg.time));
}

/** เลือกหมวดข่าวและข้อความข่าวของเช้านี้ (อ่านจาก morning_feed_th.json ก่อน ใช้คลังสำรองถ้ายังไม่มี) */
export function resolveMorningNews(state, data) {
  const m = state.morning ?? {};
  const silenced = Array.isArray(m.silencedRooms) ? m.silencedRooms : [];
  const pairRooms = Array.isArray(state.pairRooms) ? state.pairRooms : [];
  const freshBreach = ROOM_IDS.filter((id) => state.rooms?.[id]?.status === ROOM_STATUS.BREACHED && state.rooms[id].breachNight === state.night);
  const anyBreach = ROOM_IDS.filter((id) => state.rooms?.[id]?.status === ROOM_STATUS.BREACHED);
  const deniedReal = Number(m.deniedReal) || 0;

  let kind = 'clean';
  let feedKey = 'onClean';
  let room = '204';
  if (silenced.length > 0) {
    kind = 'breach';
    feedKey = 'onSilenced';
    room = silenced[0];
  } else if (freshBreach.length > 0) {
    kind = 'breach';
    room = freshBreach[0];
    feedKey = pairRooms.includes(room) ? 'onRoommateBreach' : 'onBreach';
  } else if (deniedReal > 0) {
    kind = 'denied';
    feedKey = 'onDeniedReal';
    room = anyBreach[0] || '101';
  } else if (anyBreach.length > 0) {
    kind = 'breach';
    feedKey = 'onBreach';
    room = anyBreach[0];
  }

  const feed = data?.morningFeed;
  const feedPool = feed?.[feedKey] ?? (kind === 'breach' ? feed?.onBreach : null);
  const storyPool = data?.story?.morningNews?.[kind] ?? data?.story?.news?.[kind];
  const pool = (Array.isArray(feedPool) && feedPool.length > 0 ? feedPool : null)
    ?? (Array.isArray(storyPool) && storyPool.length > 0 ? storyPool : null)
    ?? FALLBACK_NEWS[kind];
  const seed = Math.abs((Number(state.rng) || 0) + (Number(state.night) || 1) * 31);
  const picked = pool[seed % pool.length];
  const vars = { room, night: state.night, denied: deniedReal };
  const entry = typeof picked === 'string'
    ? { headline: kind === 'breach' ? `เหตุผิดปกติที่ห้อง ${room}` : 'ประกาศหน้าบอร์ดหอ', lead: picked, caption: '' }
    : picked;

  const extraChat = Array.isArray(entry.chat)
    ? entry.chat.map((c) => ({ from: c.sender ?? c.from ?? 'ลูกหอ', text: fillVars(c.text ?? '', vars), time: '06:00' }))
    : [];

  return {
    kind: entry.illoKind ?? kind,
    room,
    stamp: entry.newsStamp ? fillVars(entry.newsStamp, vars) : null,
    headline: fillVars(entry.newsLead ?? entry.headline ?? entry.title ?? 'ประกาศหน้าบอร์ดหอ', vars),
    lead: fillVars(entry.newsBody ?? entry.lead ?? entry.text ?? '', vars),
    meta: entry.newsMeta ? fillVars(entry.newsMeta, vars) : null,
    boardNote: entry.boardNote ? fillVars(entry.boardNote, vars) : null,
    caption: entry.caption ? fillVars(entry.caption, vars) : undefined,
    extraChat
  };
}

/** สร้างข้อความสรุปกะสำหรับปุ่มคัดลอกแชร์เพื่อน */
export function buildShareText(state, data, tapeMeta) {
  const title = ENDING_TITLE[state.ending] ?? 'จบกะแล้ว';
  const warnLimit = data?.nightConfig?.rules?.ownerWarningLimit ?? 3;
  const runNo = pad2(tapeMeta?.runNumber ?? 1);
  const seen = Array.isArray(state.endingsSeen) ? state.endingsSeen.length : 0;
  const compromised = state.morning?.compromised ?? 0;
  const best = endlessLevel(state.bestEndlessNight, data?.nightConfig);
  const lines = [
    'หน้าคุ้นนะ แต่... (Almost Familiar)',
    `ม้วนเทป #${runNo} · ${nightLabel(state, data)} · ฉากจบ: ${title}`,
    `ใบเตือน ${state.ownerWarnings}/${warnLimit} · ห้องเสีย ${compromised} ห้อง · ฉากจบสะสม ${seen}/${ALL_ENDINGS.length}`
  ];
  if (state.mode === MODE.ENDLESS && best > 0) lines.push(`สถิติ Endless สูงสุด: คืน #${best}`);
  return lines.join('\n');
}

export function briefingScreen({ state, data, ui, machine, dispatch, toTitle, setBriefingTab, showToast }) {
  const { story } = data;
  const tale = nightStory(state, story);
  const pending = notePending(state, story);
  const warnLimit = data.nightConfig.rules.ownerWarningLimit;
  const tab = ['brief', 'ledger', 'chat'].includes(ui.briefingTab) ? ui.briefingTab : 'brief';
  const seenTabs = ui.briefingSeenTabs ?? new Set(['brief']);
  const chatList = Array.isArray(state.chat) ? state.chat : [];
  const hasLedgerDot = pending || (Boolean(tale) && !seenTabs.has('ledger'));
  const hasChatCount = chatList.length > 0 && !seenTabs.has('chat');
  const runNo = Number(ui.tapeMeta?.runNumber) || 1;
  const loops = data.tapeEndless?.tapeLoops;
  const loopNote = runNo > 1 && state.night === 1
    ? (runNo === 2 ? loops?.run2 : runNo === 3 ? loops?.run3 : loops?.run4Plus)
    : null;
  const endlessPool = state.mode === MODE.ENDLESS ? data.tapeEndless?.endless : null;
  const endlessEntry = Array.isArray(endlessPool) && endlessPool.length > 0
    ? endlessPool[Math.abs((Number(state.night) || 16) - 16) % endlessPool.length]
    : null;

  const bodyClass = `m-body${tab === 'ledger' ? ' tone-news' : tab === 'chat' ? ' tone-chat' : ''}`;
  let bodyContent;
  if (tab === 'brief') {
    bodyContent = [
      pending && h('button', {
        class: 'next-hint', type: 'button', 'data-sfx': 'custom',
        onclick: () => setBriefingTab('ledger')
      }, 'สมุดหอมีหน้าว่างรอจดโน้ตก่อนเริ่มกะ', h('span', {}, 'ไปสมุดหอ →')),
      h('div', { class: 'log-slip' }, bulletinContent({ state, machine })),
      !pending && tale && !seenTabs.has('ledger') && h('button', {
        class: 'next-hint', type: 'button', 'data-sfx': 'custom',
        onclick: () => setBriefingTab('ledger')
      }, `สมุดหอมีบันทึกใหม่: ${tale.title}`, h('span', {}, 'เปิดอ่าน →'))
    ];
  } else if (tab === 'ledger') {
    bodyContent = [
      tale
        ? h('div', { class: 'ledger-page' },
            h('h3', {}, `สมุดหอ: ${tale.title}`),
            h('p', {}, tale.page),
            pending && [
              h('p', {}, h('strong', {}, story.choice.prompt)),
              story.choice.options.map((o) => h('button', {
                class: 'ledger-choice', type: 'button',
                onclick: () => dispatch({ type: ACTION.WRITE_NOTE, id: o.id })
              }, o.label))
            ],
            tale.choice && !pending && [
              h('p', {}, h('strong', {}, `โน้ตของเรา: ${chosenNote(state, story).label}`)),
              h('p', {}, chosenNote(state, story).react)
            ])
        : state.guardNote
          ? h('div', { class: 'ledger-page' },
              h('h3', {}, 'โน้ตที่เราเขียนทิ้งไว้ในสมุดหอ'),
              h('p', {}, h('strong', {}, chosenNote(state, story)?.label ?? '')),
              h('p', {}, chosenNote(state, story)?.react ?? ''))
          : endlessEntry
            ? h('div', { class: 'ledger-page' },
                h('h3', {}, fillVars(endlessEntry.title, { night: state.night })),
                h('p', {}, fillVars(endlessEntry.page, { night: state.night })),
                endlessEntry.boardNote && h('p', {}, h('strong', {}, fillVars(endlessEntry.boardNote, { night: state.night }))))
          : h('div', { class: 'board-note' },
              h('strong', {}, 'สมุดบันทึกเวร'),
              h('p', {}, 'คืนนี้ยังไม่มีหน้าใหม่ในสมุดหอ ตรวจประกาศอาการตัวปลอมในแท็บ "บรีฟคืนนี้" ก่อนเปิดป้อม')),
      runNo > 1 && state.night === 1 && h('div', { class: 'board-note is-warn' },
        h('strong', {}, loopNote?.stickerNote ? fillVars(loopNote.stickerNote, { run: pad2(runNo) }) : `ม้วนเทป #${pad2(runNo)} · เดจาวู`),
        h('p', {}, loopNote?.night1Note ? fillVars(loopNote.night1Note, { run: pad2(runNo) }) : 'ตรงมุมกระดาษมีรอยดินสอจางๆ ที่ดูเหมือนลายมือคุณเองจากกะก่อนหน้า'))
    ];
  } else {
    bodyContent = [
      h('div', { class: 'chat-head-strip' }, h('span', {}, 'แชตกลุ่มหอพัก · 00:55 น.'), h('span', {}, `${chatList.length} ข้อความ`)),
      chatList.length > 0
        ? h('div', { class: 'm-chat-list' }, chatList.map(bubbleNode))
        : h('div', { class: 'board-note' }, h('strong', {}, 'กลุ่มยังเงียบอยู่'), h('p', {}, 'ยังไม่มีลูกหอส่งข้อความก่อนเข้ากะ'))
    ];
  }

  const onCta = () => {
    if (pending) {
      if (tab !== 'ledger') setBriefingTab('ledger');
      else showToast?.('เลือกโน้ตในสมุดหอด้านบนก่อนเริ่มกะ');
      return;
    }
    dispatch({ type: ACTION.BEGIN_SHIFT });
  };
  const ctaLabel = pending
    ? (tab === 'ledger' ? 'เลือกโน้ตด้านบนก่อน' : 'จดโน้ตในสมุดหอ →')
    : '▶ เริ่มกะ';

  return h('div', { class: 'm-shell is-briefing' },
    h('header', { class: 'm-head' },
      h('div', {},
        h('h1', {}, nightLabel(state, data)),
        h('p', { class: 'm-sub' }, '00:55 ก่อนเข้ากะ · เตรียมตัวก่อนเปิดป้อม')),
      warnPill(state.ownerWarnings, warnLimit)),
    h('nav', { class: 'm-tabs', role: 'tablist', 'aria-label': 'หมวดก่อนเข้ากะ' },
      h('button', {
        class: 'm-tab', type: 'button', role: 'tab', 'aria-selected': String(tab === 'brief'),
        'data-sfx': 'custom', onclick: () => setBriefingTab('brief')
      }, 'บรีฟคืนนี้'),
      h('button', {
        class: 'm-tab', type: 'button', role: 'tab', 'data-tone': 'news', 'aria-selected': String(tab === 'ledger'),
        'data-sfx': 'custom', onclick: () => setBriefingTab('ledger')
      }, 'สมุดหอ', hasLedgerDot && h('span', { class: 'm-dot', 'aria-hidden': 'true' })),
      h('button', {
        class: 'm-tab', type: 'button', role: 'tab', 'data-tone': 'chat', 'aria-selected': String(tab === 'chat'),
        'data-sfx': 'custom', onclick: () => setBriefingTab('chat')
      }, 'แชตกลุ่ม', hasChatCount && h('span', { class: 'm-count' }, String(chatList.length)))),
    h('div', { class: bodyClass, role: 'tabpanel' }, bodyContent),
    h('footer', { class: 'm-foot' },
      h('button', { class: 'm-cta', type: 'button', onclick: onCta }, ctaLabel),
      h('button', { class: 'm-home', type: 'button', onclick: toTitle }, 'หน้าแรก')));
}

export function morningScreen({ state, data, ui, dispatch, toTitle, setMorningTab }) {
  const m = state.morning ?? { messages: [], silencedRooms: [], deniedReal: 0, compromised: 0, ending: null };
  const warnLimit = data.nightConfig.rules.ownerWarningLimit;
  const best = endlessLevel(state.bestEndlessNight, data.nightConfig);
  const silenced = Array.isArray(m.silencedRooms) ? m.silencedRooms : [];
  const messages = Array.isArray(m.messages) ? m.messages : [];
  const safeCount = ROOM_IDS.filter((id) => state.rooms?.[id]?.status === ROOM_STATUS.SAFE).length;
  const news = resolveMorningNews(state, data);
  const allChat = [...messages, ...news.extraChat];
  const tab = ['summary', 'news', 'chat'].includes(ui.morningTab) ? ui.morningTab : 'summary';
  const seenTabs = ui.morningSeenTabs ?? new Set(['summary']);
  const hasNewsDot = news.kind !== 'clean' && !seenTabs.has('news');
  const hasChatCount = allChat.length > 0 && !seenTabs.has('chat');

  const bodyClass = `m-body${tab === 'news' ? ' tone-news' : tab === 'chat' ? ' tone-chat' : ''}`;
  let bodyContent;
  if (tab === 'summary') {
    const storyNotes = messages.filter((msg) => msg.kind === 'STORY');
    bodyContent = [
      h('div', { class: 'stat-grid' },
        h('div', { class: `stat-card${state.ownerWarnings >= 2 ? ' is-danger' : state.ownerWarnings === 0 ? ' is-safe' : ''}` },
          h('small', {}, 'ใบเตือนสะสม'), h('strong', {}, `${state.ownerWarnings}/${warnLimit}`)),
        h('div', { class: `stat-card${(m.deniedReal || 0) > 0 ? ' is-danger' : ' is-safe'}` },
          h('small', {}, 'ไล่คนจริงเมื่อคืน'), h('strong', {}, `${m.deniedReal || 0} คน`)),
        h('div', { class: `stat-card${silenced.length > 0 ? ' is-danger' : ' is-safe'}` },
          h('small', {}, 'ห้องเงียบหาย'), h('strong', {}, `${silenced.length} ห้อง`)),
        state.mode === MODE.ENDLESS
          ? h('div', { class: 'stat-card is-safe' }, h('small', {}, 'สถิติ Endless'), h('strong', {}, `#${best}`))
          : h('div', { class: `stat-card${safeCount < ROOM_IDS.length ? ' is-danger' : ' is-safe'}` },
              h('small', {}, 'ห้องปลอดภัย'), h('strong', {}, `${safeCount}/${ROOM_IDS.length}`))),
      h('div', { class: 'log-slip' },
        h('h3', {}, 'บันทึกกะเมื่อคืน'),
        h('ul', {},
          silenced.length > 0 && h('li', {}, 'ห้องเงียบหาย:', h('span', { class: 'tag-red' }, silenced.join(', '))),
          (m.deniedReal || 0) > 0 && h('li', {}, `ไล่คนจริงกลับ ${m.deniedReal} คน`, h('span', { class: 'tag-red' }, 'โดนร้องเรียน')),
          silenced.length === 0 && !(m.deniedReal > 0) && h('li', {}, 'ผ่านกะเมื่อคืนเรียบร้อย', h('span', { class: 'tag-ink' }, 'ปกติ')),
          storyNotes.map((note) => h('li', {}, note.text)))),
      news.kind !== 'clean'
        ? h('button', {
            class: 'next-hint', type: 'button', 'data-sfx': 'custom',
            onclick: () => setMorningTab('news', news.kind)
          }, 'มีประกาศด่วนติดบอร์ดหอเช้านี้', h('span', {}, 'เปิดข่าว →'))
        : allChat.length > 0 && h('button', {
            class: 'next-hint', type: 'button', 'data-sfx': 'custom',
            onclick: () => setMorningTab('chat', news.kind)
          }, `มีแชตลูกหอเมื่อเช้า ${allChat.length} ข้อความ`, h('span', {}, 'เปิดแชต →'))
    ];
  } else if (tab === 'news') {
    const stampText = news.stamp || (news.kind === 'breach' ? 'ด่วน · บอร์ดหอ' : news.kind === 'denied' ? 'ใบเตือน' : 'ปกติ');
    const extraNotices = messages.filter((msg) => msg.kind === 'SILENCED_NOTICE' || msg.kind === 'STORY');
    bodyContent = [
      h('article', { class: 'news-clip' },
        h('div', { class: 'news-mast' },
          h('span', {}, 'บอร์ดข่าวหอพัก · 06:00 น.'),
          h('span', { class: `news-stamp${news.kind === 'clean' ? ' is-ok' : ''}` }, stampText)),
        h('h2', {}, news.headline),
        h('div', { class: 'news-illo' }, renderNewsprintIllo(news.kind, { room: news.room, caption: news.caption })),
        h('p', { class: 'news-lead' }, news.lead),
        h('p', { class: 'news-meta' }, news.meta || `จบ${nightLabel(state, data)} · ${news.kind === 'breach' ? 'แจ้งตรวจเช็กซ้ำคืนถัดไป' : 'บันทึกเวรประจำวัน'}`)),
      news.boardNote && h('div', { class: `board-note${news.kind === 'breach' ? ' is-warn' : ''}` },
        h('strong', {}, 'โน้ตติดบอร์ดหอ'),
        h('p', {}, news.boardNote)),
      extraNotices.map((msg) => h('div', { class: `board-note${msg.kind === 'SILENCED_NOTICE' ? ' is-warn' : ''}` },
        h('strong', {}, msg.kind === 'SILENCED_NOTICE' ? 'ประกาศจากป้าแต๋ว' : 'บันทึกเพิ่มเติม'),
        h('p', {}, msg.text)))
    ];
  } else {
    bodyContent = [
      h('div', { class: 'chat-head-strip' }, h('span', {}, 'แชตกลุ่มหอพัก · เช้านี้'), h('span', {}, `${allChat.length} ข้อความ`)),
      allChat.length > 0
        ? h('div', { class: 'm-chat-list' }, allChat.map(bubbleNode))
        : h('div', { class: 'board-note' }, h('strong', {}, 'เช้านี้กลุ่มเงียบสนิท'), h('p', {}, 'ยังไม่มีลูกหอส่งข้อความ'))
    ];
  }

  return h('div', { class: 'm-shell' },
    h('header', { class: 'm-head' },
      h('div', {},
        h('h1', {}, 'เช้าแล้ว 06:00'),
        h('p', { class: 'm-sub' }, `จบ${nightLabel(state, data)}`)),
      warnPill(state.ownerWarnings, warnLimit)),
    h('nav', { class: 'm-tabs', role: 'tablist', 'aria-label': 'หมวดสรุปเช้า' },
      h('button', {
        class: 'm-tab', type: 'button', role: 'tab', 'aria-selected': String(tab === 'summary'),
        'data-sfx': 'custom', onclick: () => setMorningTab('summary', news.kind)
      }, 'สรุปกะ'),
      h('button', {
        class: 'm-tab', type: 'button', role: 'tab', 'data-tone': 'news', 'aria-selected': String(tab === 'news'),
        'data-sfx': 'custom', onclick: () => setMorningTab('news', news.kind)
      }, 'ข่าว / บอร์ด', hasNewsDot && h('span', { class: 'm-dot', 'aria-hidden': 'true' })),
      h('button', {
        class: 'm-tab', type: 'button', role: 'tab', 'data-tone': 'chat', 'aria-selected': String(tab === 'chat'),
        'data-sfx': 'custom', onclick: () => setMorningTab('chat', news.kind)
      }, 'แชตเช้า', hasChatCount && h('span', { class: 'm-count' }, String(allChat.length)))),
    h('div', { class: bodyClass, role: 'tabpanel' }, bodyContent),
    h('footer', { class: 'm-foot' },
      h('button', { class: 'm-cta', type: 'button', onclick: () => dispatch({ type: ACTION.NEXT_NIGHT }) },
        m.ending ? 'ดูผลลัพธ์ →' : 'คืนถัดไป →'),
      h('button', { class: 'm-home', type: 'button', onclick: toTitle }, 'หน้าแรก')));
}

export function endingScreen({ state, data, ui, toTitle, openSheet, copyShare }) {
  const { ending } = state;
  const bad = ending === ENDING.FIRED || ending === ENDING.COLLAPSE;
  const best = endlessLevel(state.bestEndlessNight, data.nightConfig);
  const seenCount = Array.isArray(state.endingsSeen) ? state.endingsSeen.length : 0;
  const { story } = data;
  const lines = story?.endings?.[ending] ?? [data.roster.texts.endings?.[ending] ?? ''];
  const people = bad ? [] : survivors(state, data.roster, story, data.roommates);
  // จบเกมแล้ว จึงเปิดเผยสภาพห้องจริงบนตึกได้
  const rooms = Object.fromEntries(ROOM_IDS.map((id) => [id, state.rooms[id].status]));
  const shareText = buildShareText(state, data, ui?.tapeMeta);
  return h('div', { class: 'title-screen ending' },
    h('div', { class: 'title-art' }, renderEndingScene(ending, { rooms })),
    h('div', { class: 'title-card' }, h('h1', {}, ENDING_TITLE[ending]), lines.map((line) => h('p', {}, line)),
      h('p', {}, `${nightLabel(state, data)} · ใบเตือน ${state.ownerWarnings} · ห้องเสีย ${state.morning?.compromised ?? 0}`),
      h('p', { class: 'ending-archive-meta' }, `ปลดล็อกฉากจบสะสม ${seenCount}/${ALL_ENDINGS.length} แบบ`),
      state.mode === MODE.ENDLESS && h('p', {}, best ? `สถิติสูงสุด Endless #${best}` : 'ยังไม่มีสถิติ Endless'),
      !bad && h('p', {}, 'ปลดล็อก Endless Mode แล้ว'),
      people.length > 0 && h('details', { class: 'story-more' }, h('summary', {}, 'ความจริงของหอนี้'), loreLines(state, story, data.roommates).map((line) => h('p', {}, line))),
      people.length > 0 && h('details', { class: 'story-more' }, h('summary', {}, 'หลังจากนั้นของแต่ละคน'), people.map((p) =>
        h('p', {}, h('strong', {}, [p.room, p.name].filter(Boolean).join(' · ')), h('br'), p.secret, h('br'), p.epilogue)))),
    h('div', { class: 'title-menu' },
      bigButton('กลับหน้าแรก', toTitle),
      choice('คัดลอกสรุปกะแชร์เพื่อน', () => copyShare?.(shareText)),
      choice('เลี้ยงกาแฟผู้พัฒนา (QR)', () => openSheet('support'))));
}

export function titleScreen({ state, data, ui, dispatch, start, toggleMute, openSheet, playTransition, openTitleTape, toggleTitleClean, triggerInstall, openTape2 }) {
  if (!ui.titleOpened) {
    return tapeIntroScreen({
      state, meta: ui.tapeMeta, inserting: ui.tapeInserting, toggleMute, openTitleTape
    });
  }
  const best = endlessLevel(state.bestEndlessNight, data.nightConfig);
  const seenCount = Array.isArray(state.endingsSeen) ? state.endingsSeen.length : 0;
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
  const showArchive = seenCount > 0 || best > 0 || (ui.tapeMeta?.runNumber ?? 1) > 1;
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
          openTape2 && h('button', {
            class: 'title-sec-btn', type: 'button', 'data-sfx': 'custom',
            style: 'width:100%;border-color:rgba(248,113,113,0.45);',
            onclick: () => playTransition(() => openTape2())
          },
            h('span', {}, '📼 เทป #02 · ร้านสะดวกซื้อปากซอย'),
            h('small', {}, '7 คืน Rules Horror · ผีจั๊มเปิดหัว')),
          (showNewGame || showEndless) && h('div', { class: subRowCls },
            showNewGame && h('button', { class: 'title-sec-btn', type: 'button', onclick: newGameAction },
              h('span', {}, 'เริ่มเกมใหม่'),
              h('small', {}, state.tutorialDone ? 'เลือกคืน 0 / คืน 1' : 'เริ่มจากคืน 0')),
            showEndless && h('button', { class: 'title-sec-btn', type: 'button', 'data-sfx': 'custom', onclick: endlessAction },
              h('span', {}, 'โหมดไร้สิ้นสุด'),
              h('small', {}, best ? `สถิติ #${best}` : 'ปลดล็อกแล้ว'))),
          h('footer', { class: 'title-footer' },
            showArchive && h('button', { class: 'title-archive-pill', type: 'button', onclick: () => openSheet('archive') },
              `แฟ้มฉากจบ ${seenCount}/${ALL_ENDINGS.length}`),
            h('button', { class: `title-cloud-pill${ui.cloud?.session ? ' is-on' : ''}`, type: 'button', onclick: () => openSheet('cloud') },
              ui.cloud?.session ? '☁️ ซิงก์แล้ว' : '☁️ เซฟออนไลน์'),
            !ui.pwa?.isStandalone && h('button', {
              class: 'title-install-pill', type: 'button',
              onclick: () => (ui.pwa?.canPrompt ? triggerInstall?.() : openSheet('installGuide'))
            }, '📲 ติดตั้ง'),
            h('button', { class: 'title-coffee-pill', type: 'button', onclick: () => openSheet('support') }, '☕ เลี้ยงกาแฟ'))));
  return screen;
}
