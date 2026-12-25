# วิธีกรอกข้อมูลเกม

เกมอ่านไฟล์ `_th.json` ทั้งหมด แก้ข้อความในไฟล์ได้เลย ไม่ต้องแก้โค้ด (`mock_roster.json` กับ `night0_script.json` เป็นข้อมูลจำลองสำหรับชุดทดสอบเท่านั้น)
รีเฟรชหน้าเกมแล้วดู Console ของเบราว์เซอร์: ถ้าข้อมูลขาดหรือ id ผิด เกมจะบอกชื่อคนและช่องที่ต้องแก้ (ไม่ตรวจภาษาหรือความยาว)

| อยากแก้ | ไฟล์ |
| --- | --- |
| ลูกบ้าน 16 คน ไรเดอร์ 3 แขกค้างคืน 3 คำถาม แชต คำร้องเรียน | `roster_th.json` |
| เนื้อเรื่อง 15 คืน โน้ตคืน 10 คนสุดท้ายคืน 15 ฉากจบ ความลับของแต่ละคน | `story_th.json` |
| บทเสริมของตัวละครเด่น | `star_lines_th.json` |
| ภาพประจำตัวของแต่ละคน `{id: ชื่อภาพใน src/ui/}` | `hero_art.json` |
| บทรุ่นพี่ยามและฉากหักมุมคืน 0 | `night0_script_th.json` |
| อาการตัวปลอม คืนที่ปลดล็อก ประกาศ | `anomalies.json` |
| ความยาก จำนวนคิว ใบเตือน จังหวะเวลา | `night_config.json` |

## คนหนึ่งคน (`residents`, `riders`, `overnightGuests`)

| ช่อง | ใช้ที่ไหน |
| --- | --- |
| `id` | ห้ามซ้ำ และห้ามเปลี่ยนหลังปล่อยเกม เพราะเซฟอ้างถึง |
| `room` | เฉพาะลูกบ้าน 8 ห้อง: 101 102 201 202 301 302 401 402 ห้องละอย่างน้อย 1 คน (ตอนนี้ 2) |
| `displayName` | ชื่อเล่นในสมุดหอ ไลน์ และชื่อลูกค้าบนสลิป |
| `fullName`, `idCardNumber` | บนบัตรประชาชน ลูกบ้านมีในสมุดหอด้วย ใช้เลขสมมติเท่านั้น |
| `keycardCode` | เฉพาะลูกบ้าน ลงท้ายด้วย A-H จะให้รหัสปลอมแนบเนียนขึ้นในคืนท้าย |
| `initialStatus` | เฉพาะลูกบ้าน ปกติใช้ `SAFE` ใส่ `VACANT` = ย้ายออกไปแล้วทุกรอบ |
| `quirkProfile.registryNote` | โน้ตนิสัยในสมุดหอ คือเบาะแสว่าคนจริงพูดแบบไหน |
| `quirkProfile.chatStyle` | `CHAOTIC_THAI`, `ALL_CAPS`, `SHORT_GRUMPY`, `EMOJI_SPAM` |
| `quirkProfile.normalResponses` | คำตอบปกติ ข้อที่ 1 คู่กับคำถามที่ 1 ไล่ไปตามลำดับ |
| `quirkProfile.mimicOverNormalResponses` | คำตอบที่ปกติเกินไปของตัวปลอม เรียงแบบเดียวกัน |
| `inspectionReactions.realAnnoyed` / `mimicUncanny` | คำพูดตอนโดนตรวจ |
| `falsePositiveTraits` | จุดหลอกของคนจริง `{zone, traitId, explanation}` |
| `svgLayers` | หน้าตา ดูรายการด้านล่าง |

### ใครอยู่รอบไหน

เริ่มรอบใหม่ = เปลี่ยนยาม เกมสุ่มผู้เช่าแยกทีละห้อง แล้วอยู่ชุดเดิมจนจบรอบ
คนที่ไม่ได้อยู่รอบนี้จะขึ้นในสมุดทะเบียนว่า "ย้ายออกแล้ว" ถ้ามาเคาะประตู แปลว่าเป็นตัวปลอมแน่นอน
คืน 0 ใช้คนที่บทคืน 0 อ้างถึงเสมอ

### ห้องคู่

แต่ละรอบสุ่ม 2 ห้อง ผู้เช่าอีกคนของห้องนั้นย้ายเข้ามาอยู่ด้วยตั้งแต่คืน 6 (ปรับได้ที่ `rules.pairs`) บท `formerTenantLine` ของทั้งคู่หยุดเอง
คนในห้องคู่มาเคาะ ผู้เล่นไลน์ถามรูมเมตได้ 1 ครั้ง บททั้งหมดอยู่ใน `roommates_th.json`

`residents[id]` โดย id คือ**คนที่พูด**:

| ช่อง | พูดเมื่อ |
| --- | --- |
| `away` | ถูกถาม และอีกคนยังไม่กลับห้อง |
| `inside` | ถูกถาม และอีกคนอยู่ในห้องแล้ว (คนหน้าป้อมน่าจะปลอม) |
| `mistaken` | เดาว่าอยู่ในห้อง ถูกบ้างผิดบ้าง |
| `unsure` | ถูกถามแล้วไม่รู้ |
| `mimicWitness` | ห้องโดนสวมรอยแล้ว รับรองให้ทุกคน |
| `moveIn` | คืนแรกที่อยู่ด้วยกัน (คนที่อยู่มาก่อนเป็นคนพูด) |
| `doorTalk` / `doorMimicTalk` | ตอบคำถาม `prompts.door` หน้าป้อม ตัวจริง / ตัวปลอมที่หลุด |
| `chat` | ไลน์กลุ่ม เฉพาะตอนอยู่ห้องคู่ |
| `suspicious` | เช้าแรกหลังห้องโดนสวมรอย จากคนที่ยังเป็นตัวจริง |
| `missing` | เช้าที่ห้องเงียบหาย |

`nights` ไลน์ป้าแต๋วเฉพาะรอบที่มีห้องคู่, `noReply` รูมเมตเองก็ยังไม่กลับห้อง, `registry` บรรทัดในสมุดทะเบียน,
`loreReplace` แทนประโยคลำดับ `index` ของ `lore` ในฉากจบ, `pairs[ห้อง]` เรื่องของคู่: `beats` คุยกันกลางกะช่วงละครั้ง ส่วน `secret` กับ `epilogue` อยู่ฉากจบถ้าห้องรอด

ไรเดอร์และแขกค้างคืนต้องมีอย่างน้อยกลุ่มละ 2 คน

ไม่บังคับ (อยู่ใน `quirkProfile` ทุกช่องเป็นรายการข้อความ):

- `repliesByQuestion`: คำตอบรายคำถาม `{"q_where": {"normal": ["..."], "mimic": ["..."]}}`
- `greetings` คำทักหน้าป้อม, `chatLines` ไลน์ของคนนั้น, `complaintDenied` บ่นหลังโดนไล่, `neighbourHint` ได้ยินเสียงห้องข้าง ๆ, `compromisedChat` ไลน์หลังโดนสวมรอย

ทุกคลังใช้จนครบทุกประโยคก่อนจึงวนซ้ำ และจำข้ามรอบ ยิ่งใส่มากยิ่งซ้ำช้า
ประโยคที่ผูกกับช่วงของเรื่องเขียนเป็น `{"text": "...", "fromNight": 6, "toNight": 10}`

## เนื้อเรื่อง (`story_th.json`)

| ช่อง | โผล่ตรงไหนในเกม |
| --- | --- |
| `nights[].title`, `page` | หน้าสมุดหอก่อนเข้ากะ และปุ่มประกาศระหว่างกะ |
| `nights[].messages` | ไลน์: ข้อความแรกก่อนเข้ากะ ที่เหลือกลางกะ |
| `nights[].morning` | สรุปตอนเช้า |
| `choice` | คืนที่มี `"choice": true` ต้องเลือกโน้ตก่อนเข้ากะ `night13` คือไลน์ที่ลูกหอพูดถึงโน้ตในคืน 13 |
| `choice.double` | คนสุดท้ายของคืนที่มี `"finale": true` ถามถึงโน้ตด้วย `doubleAsk` ใส่ `svgLayers` เมื่อมีภาพจริง |
| `endings` | ข้อความฉากจบ |
| `lore`, `arcs[id].secret`, `epilogue` | เปิดอ่านได้ในฉากจบที่รอด |
| `arcs[id].acts[].greeting`, `chat` | คำทักและไลน์ในช่วงคืน `from`-`to` |
| `arcs[id].acts[].talk`, `mimicTalk` | คำตอบของคำถาม "ช่วงนี้เป็นไงบ้าง" ตัวจริงกับตัวปลอม ต้องมีคู่กัน |
| `arcs[id].formerTenantLine` | ไลน์ช่วงคืน 1-8 |
| `arcs[id].compromisedChat` | ไลน์หลังห้องนั้นโดนสวมรอย |

## หน้าตา (`svgLayers`)

| ช่อง | ค่าที่ใช้ได้ |
| --- | --- |
| `baseFace` | `face_oval_01` `face_round_01` `face_square_01` |
| `hair` | `hair_short_01` `hair_bob_01` `hair_long_01` `hair_bun_01` `hair_spiky_01` `hair_parted_01` |
| `eyes` | `eyes_round_01` `eyes_sharp_01` `eyes_sleepy_01` |
| `mouth` | `mouth_neutral_01` `mouth_smile_01` `mouth_flat_01` |
| `outfit` | `outfit_casual_01` `outfit_hoodie_01` `outfit_shirt_01` `outfit_rider_01` `outfit_guard_01` |
| `accessory` | `acc_none` `acc_glasses_01` `acc_bag_01` `acc_helmet_01` |
| `palette` | `skin` เลขสีผิว, `hair` และ `top` เป็นรหัสสี เช่น `#5f8f8b` |

ค่าที่ไม่รู้จักจะไม่แจ้งเตือน เกมใช้แบบพื้นฐานแทน

## อาการและจุดหลอก

| โซน | ตัวปลอม (คืนที่ปลดล็อก) | จุดหลอกของคนจริง |
| --- | --- | --- |
| `eyes` | `anom_dead_eyes` (1) | `fp_red_tired_eyes` |
| `hands` | `anom_extra_joint` (1) | `fp_paint_stain` `fp_soil_hands` |
| `teeth` | `anom_uniform_teeth` (3) | `fp_white_teeth` |
| `ears_neck` | `anom_neck_seam` (6) `anom_mirrored_ear` (8) | `fp_neck_plaster` `fp_new_piercing` |

id เหล่านี้ผูกกับภาพ ถ้าเพิ่มอาการใหม่ต้องให้ทีมอาร์ตเพิ่มภาพใน `src/ui/svgRig.js` ด้วย

## ข้อความกลาง (`dialogueQuestions`, `orderItems`, `texts`)

ช่องที่เป็นรายการ `[...]` ใส่ได้หลายข้อความ เกมจะสุ่มใช้จนครบก่อนวนซ้ำ

- `dialogueQuestions`: คำถามแยกตามประเภทแขก เปลี่ยน `prompt` ได้ แต่คง `id` ไว้
- `texts.hostNotice`: เจ้าของห้องแจ้งว่ามีแขก ควรมี `{guestName}` เพราะเป็นหลักฐานให้ผู้เล่นเทียบชื่อ
- `texts.roomSilenced`: ห้องที่เงียบหาย ใช้ `{room}` แทนเลขห้อง
- `texts.lineContradictions`: ไลน์ที่ขัดกับคนหน้าป้อม
  - `TYPING_WHILE_HANDS_FULL` เจ้าตัวพิมพ์มาทั้งที่คนหน้าป้อมมือไม่ว่าง
  - `ALREADY_INSIDE_CHAT` เจ้าตัวอยู่ในห้องแล้ว
  - `WRONG_TONE` พูดผิดนิสัย
  - `ORDER_MISMATCH` ออเดอร์ไม่ตรง
- `texts.compromisedChat`, `texts.compromisedRepeat`: ไลน์จากห้องที่โดนสวมรอย ควรสุภาพผิดปกติ
- `texts.adjacentHint`: ห้องข้าง ๆ (`horizontal`) หรือห้องบนล่าง (`vertical`) ได้ยินเสียง
- `texts.complaintDenied`, `texts.complaintChecked`: คนจริงบ่นตอนเช้า
- `texts.creepyTalkBack`: ตัวปลอมพูดย้อนตอนโดนตรวจ
- `texts.endings`: ข้อความใต้ชื่อฉากจบ 5 แบบ

## คืน 0 (`night0_script_th.json`)

- `queues` ต้องมี 3 คิว: คนปกติ คนแปลกแต่จริง ตัวปลอม แก้ `mentorIntro` (รุ่นพี่สอน) และ `wrongDecisionLine` (รุ่นพี่เบรกตอนกดผิด)
- `confirmChat`: ไลน์ที่ยืนยันว่าคิว 2 เป็นคนจริง
- `twist.farewellLine`, `mimicLine`, `mimicReplies`, `mimicInspectLine`: บทฉากหักมุม
- `twist.messages` ต้องมี 2 ข้อความ ข้อความที่สองคือคำเตือนห้ามเปิดประตู

## ปรับความยาก (`night_config.json` > `rules`)

| ช่อง | ความหมาย |
| --- | --- |
| `ownerWarningLimit` | ใบเตือนครบเท่านี้โดนไล่ออก |
| `compromisedLimit` | ห้องเสียครบเท่านี้หอล่ม (4 จาก 8 ห้อง) |
| `carryUnjustifiedAcrossNights` | นับการตรวจคนจริงเกินเหตุข้ามคืนหรือไม่ |
| `pairs` | `rooms` จำนวนห้องคู่ต่อรอบ (0 = ปิด) `fromNight` คืนที่รูมเมตย้ายเข้า `unsureChance` / `wrongChance` โอกาสที่รูมเมตตัวจริงไม่แน่ใจ / จำผิด `guessChance` โอกาสที่คำตอบ "อยู่ในห้อง" ที่ถูกจะพูดแบบเดา |
| `falseCueChance` | โอกาส 0-1 ที่คนจริงจะทำให้เสียงดับหรือตอบช้า ค่า 0 แปลว่าเสียงดับเป็นหลักฐานชี้ตัวปลอมได้แน่นอน |

แก้เสร็จแล้วรัน `node --test` ในโฟลเดอร์เกมได้ ต้องใช้ Node.js
