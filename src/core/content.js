// รวมไฟล์ใน data/ ให้เป็นชุดเดียวที่ engine อ่าน: เนื้อเรื่องประจำตัวกับภาพวาดถูกใส่กลับเข้าไปในตัวละครแต่ละคน
import { deepClone } from './state.js';

/**
 * @param {{roster, anomalies, nightConfig, night0, story?, starLines?, roommates?, heroArt?}} files
 * story = story_th.json, starLines = star_lines_th.json, roommates = roommates_th.json, heroArt = hero_art.json {id: ชื่อภาพ}
 */
export function assembleData({ story = null, starLines = {}, roommates = null, heroArt = {}, ...files }) {
  const roster = deepClone(files.roster);
  for (const person of [...roster.residents, ...roster.riders, ...roster.overnightGuests]) {
    const q = person.quirkProfile;
    const arc = story?.arcs?.[person.id] ?? {};
    const star = starLines[person.id] ?? {};
    const acts = (field) => (arc.acts ?? []).filter((act) => act[field])
      .map((act) => ({ text: act[field], fromNight: act.from, toNight: act.to }));
    const add = (field, ...lines) => {
      const all = [...(q[field] ?? []), ...lines.flat().filter(Boolean)];
      if (all.length) q[field] = all;
    };
    add('greetings', star.greetings, acts('greeting'));
    add('complaintDenied', star.complaintDenied);
    add('neighbourHint', star.neighbourHint);
    add('compromisedChat', arc.compromisedChat);
    if (q.chatLines) add('chatLines', acts('chat'), arc.formerTenantLine && { text: arc.formerTenantLine, fromNight: 1, toNight: 8, former: true });
    if (arc.acts) q.storyTalk = { normal: acts('talk'), mimic: acts('mimicTalk') };
    const pair = roommates?.residents[person.id];
    if (pair) {
      q.roommate = {
        out: pair.away, home: pair.inside, mistaken: [pair.mistaken], unsure: [pair.unsure], mimic: pair.mimicWitness,
        moveIn: [pair.moveIn], suspicious: pair.suspicious, missing: [pair.missing]
      };
      q.repliesByQuestion = { ...q.repliesByQuestion, q_roommate: { normal: pair.doorTalk, mimic: pair.doorMimicTalk } };
      // ปิดไว้ก่อน castRoster เปิดให้เฉพาะคนในห้องคู่
      if (q.chatLines) add('chatLines', pair.chat.map((text) => ({ text, toNight: -1, paired: true })));
    }
    if (heroArt[person.id]) person.svgLayers.hero = heroArt[person.id];
  }
  return { ...files, roster, story, roommates };
}
