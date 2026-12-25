import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { ENDING, MODE, ROOM_STATUS } from '../src/core/constants.js';
import { ALL_ENDINGS, buildShareText, resolveMorningNews } from '../src/ui/morningView.js';

const baseRooms = () => ({
  101: { status: ROOM_STATUS.SAFE, breachNight: null },
  204: { status: ROOM_STATUS.SAFE, breachNight: null },
  302: { status: ROOM_STATUS.SAFE, breachNight: null }
});

test('resolveMorningNews selects breach/denied/clean and leaves no raw placeholders', () => {
  const breachState = {
    rng: 42, night: 4, rooms: baseRooms(),
    morning: { silencedRooms: ['204'], deniedReal: 0, messages: [] }
  };
  const breach = resolveMorningNews(breachState, {});
  assert.equal(breach.kind, 'breach');
  assert.equal(breach.room, '204');
  assert.doesNotMatch(breach.headline + breach.lead + (breach.caption ?? ''), /\{room\}|\{name\}/);

  const deniedState = {
    rng: 7, night: 2, rooms: baseRooms(),
    morning: { silencedRooms: [], deniedReal: 1, messages: [] }
  };
  const denied = resolveMorningNews(deniedState, {});
  assert.equal(denied.kind, 'denied');
  assert.doesNotMatch(denied.headline + denied.lead, /\{room\}|\{name\}/);

  const legacyClean = resolveMorningNews({ rng: 1, night: 1, rooms: baseRooms(), morning: null }, {});
  assert.equal(legacyClean.kind, 'clean');
  assert.ok(legacyClean.headline.length > 0);
});

test('resolveMorningNews prefers data.story.morningNews when provided', () => {
  const custom = resolveMorningNews(
    { rng: 0, night: 5, rooms: baseRooms(), morning: { silencedRooms: ['302'], deniedReal: 0 } },
    { story: { morningNews: { breach: [{ headline: 'ข่าวห้อง {room}', lead: 'รายละเอียดห้อง {room}', caption: 'หน้าห้อง {room}' }] } } }
  );
  assert.equal(custom.headline, 'ข่าวห้อง 302');
  assert.equal(custom.lead, 'รายละเอียดห้อง 302');
  assert.equal(custom.caption, 'หน้าห้อง 302');
});

test('resolveMorningNews integrates real morning_feed_th.json with zero raw placeholders', () => {
  const morningFeed = JSON.parse(fs.readFileSync(new URL('../data/morning_feed_th.json', import.meta.url), 'utf8'));
  for (const [label, state] of [
    ['silenced', { rng: 3, night: 5, rooms: baseRooms(), morning: { silencedRooms: ['204'], deniedReal: 0 } }],
    ['roommateBreach', { rng: 4, night: 7, pairRooms: ['302'], rooms: { ...baseRooms(), 302: { status: ROOM_STATUS.BREACHED, breachNight: 7 } }, morning: { silencedRooms: [], deniedReal: 0 } }],
    ['denied', { rng: 5, night: 2, rooms: baseRooms(), morning: { silencedRooms: [], deniedReal: 1 } }],
    ['clean', { rng: 6, night: 3, rooms: baseRooms(), morning: { silencedRooms: [], deniedReal: 0 } }]
  ]) {
    const res = resolveMorningNews(state, { morningFeed });
    const allText = [res.headline, res.lead, res.boardNote ?? '', ...res.extraChat.map((c) => c.text)].join(' ');
    assert.ok(res.headline.length > 0, label);
    assert.doesNotMatch(allText, /\{room\}|\{name\}|\{night\}/, label);
  }
});

test('buildShareText formats Thai summary cleanly for campaign and endless', () => {
  const cfg = { rules: { ownerWarningLimit: 3, campaignNights: 15 }, endless: { startNight: 16 } };
  const text = buildShareText(
    { mode: MODE.CAMPAIGN, night: 15, ending: ENDING.PERFECT, ownerWarnings: 0, endingsSeen: [ENDING.PERFECT], morning: { compromised: 0 } },
    { nightConfig: cfg },
    { runNumber: 3 }
  );
  assert.match(text, /ม้วนเทป #03/);
  assert.match(text, /หอปลอดภัยครบทุกห้อง/);
  assert.match(text, new RegExp(`1/${ALL_ENDINGS.length}`));

  const endlessText = buildShareText(
    { mode: MODE.ENDLESS, night: 18, bestEndlessNight: 18, ending: ENDING.FIRED, ownerWarnings: 3, endingsSeen: [], morning: { compromised: 2 } },
    { nightConfig: cfg },
    null
  );
  assert.match(endlessText, /ม้วนเทป #01/);
  assert.match(endlessText, /Endless/);
});

test('index.html has OG meta tags, favicon.svg, and valid manifest.json', () => {
  const html = fs.readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  assert.match(html, /property="og:title"/);
  assert.match(html, /property="og:image" content="https:\/\/bothklon\.github\.io\/Almost-Familiar\/og-cover\.png"/);
  assert.match(html, /rel="manifest" href="\.\/manifest\.json"/);
  assert.match(html, /rel="icon" type="image\/svg\+xml" href="\.\/favicon\.svg"/);
  assert.ok(fs.existsSync(new URL('../og-cover.png', import.meta.url)));

  const manifest = JSON.parse(fs.readFileSync(new URL('../manifest.json', import.meta.url), 'utf8'));
  assert.equal(manifest.display, 'standalone');
  assert.equal(manifest.orientation, 'portrait');
  assert.ok(fs.existsSync(new URL('../favicon.svg', import.meta.url)));
});
