# ENGL 102 · เว็บติวสอบ Unit 6–9

เว็บ static ล้วน (HTML + CSS + JavaScript ธรรมดา ไม่มี backend ไม่ต้อง build) ใช้ฝึกก่อนสอบ
**Midterm (18 ม.ค. 2027) = Unit 6–7** และ **Final (15 มี.ค. 2027) = Unit 8–9** ตามสเปกข้อสอบของรายวิชา

> เฉลยในเว็บเป็นของผู้จัดทำ ถ้าอาจารย์เฉลยต่างให้ยึดอาจารย์
> ข้อสอบและบทอ่านทั้งหมดแต่งขึ้นใหม่ ไม่ได้คัดลอกจากหนังสือเรียน

## มีอะไรบ้าง

| เมนู | รายละเอียด |
|---|---|
| Flashcards | 377 ใบ (≥ 40 ใบต่อ Lesson 6A–9B + Irregular verbs 56 ใบ) เลือกชุดตามทั้งหมด / Unit / Lesson / ประเภท · Leitner 5 กล่อง · อ่านออกเสียง en-GB · คีย์ลัด Space / ← / → |
| แบบฝึกหัด | Grammar 120 + Vocabulary 120 + Reading 80 = 320 ข้อ · ตรวจทันที พร้อมคำอธิบายไทย · ทำซ้ำเฉพาะข้อที่ผิด · เก็บสถิติ |
| ข้อสอบจำลอง | Midterm / Final อย่างละ Set A, Set B (ไม่ซ้ำข้อกัน) + โหมดสุ่ม · 60 ข้อ · จับเวลาตั้งค่าได้ · ข้าม/ย้อน/ปักธง · สรุปคะแนนแยกส่วน · ทบทวนทุกข้อ |
| Writing | Writing Test (10%) บรรยายสิ่งก่อสร้าง 1 ย่อหน้า 100–120 คำ · รูปแบบข้อสอบ เกณฑ์ให้คะแนน useful language · โจทย์ Mock ของรายวิชา 3 ชุด (Colosseum, Hagia Sophia, Wat Pho) + ชุดฝึกเพิ่มที่ผู้จัดทำแต่ง 5 ชุด · กล่องเขียนนับคำ/ย่อหน้า ตรวจ useful language 6 แบบ ตรวจรายละเอียดตาม notes จับเวลา 75 นาที · ให้คะแนนตัวเองตามเกณฑ์ (หักจำนวนคำ/ย่อหน้าอัตโนมัติ) · บันทึกร่างอัตโนมัติ · ตัวอย่างคำตอบ |
| พิมพ์ | ใบสรุปศัพท์สองคอลัมน์ · การ์ดตัด 8 ใบ/หน้า A4 (หน้าหลังสลับซ้ายขวา) · ใบโจทย์ + ใบเฉลยแยกหน้า · ข้อสอบ + ปก + กระดาษคำตอบ A–D + เฉลยท้ายเล่ม · ใบฝึก Writing (notes + บรรทัดเขียน + ช่องคะแนน มี/ไม่มีตัวอย่างคำตอบ) |

โครงสร้างข้อสอบจำลองตรงสเปก: Reading 20 (Unit ละ 10) · Grammar 20 · Vocabulary 20 (cloze) ปรนัย 4 ตัวเลือก

## ใช้งานในเครื่อง

```bash
cd english-102-web
python3 -m http.server 8000
# เปิด http://localhost:8000
```

ถ้าดับเบิลคลิก `index.html` โดยตรง (file://) เว็บยังเปิดได้ เพราะมี `data/bundle.js` เป็นข้อมูลสำรอง แต่ฟีเจอร์ออฟไลน์ (PWA) ต้องเปิดผ่าน https หรือ localhost

## ขึ้น GitHub Pages ทีละขั้น

1. สร้าง repo ใหม่บน GitHub เช่นชื่อ `engl102` (Public หรือ Private ตามแผนของบัญชี)
2. แตกไฟล์โปรเจกต์ แล้วในโฟลเดอร์ที่มี `index.html` รัน

   ```bash
   git init
   git add .
   git commit -m "ENGL 102 study site"
   git branch -M main
   git remote add origin https://github.com/<ชื่อผู้ใช้>/engl102.git
   git push -u origin main
   ```
3. ที่หน้า repo ไปที่ **Settings > Pages**
4. ที่ **Build and deployment** เลือก **Source = Deploy from a branch** แล้วเลือก Branch = `main`, Folder = `/ (root)` กด **Save**
5. รอ 1–2 นาที เว็บจะอยู่ที่ `https://<ชื่อผู้ใช้>.github.io/engl102/`
6. เปิดครั้งแรกตอนมีเน็ต แล้วเว็บจะแคชไว้ ใช้ออฟไลน์ได้ (บนมือถือเลือก "เพิ่มลงหน้าจอหลัก" เพื่อใช้เหมือนแอป)

ไฟล์ใช้ relative path ทั้งหมด และมี `.nojekyll` อยู่แล้ว

## วิธีเพิ่ม/แก้ข้อสอบและการ์ด

ข้อมูลทั้งหมดอยู่ในโฟลเดอร์ `data/` แก้ด้วยโปรแกรมแก้ข้อความได้เลย

### ข้อสอบ (`data/questions.json`)

```json
{
  "id": "G6A-16",
  "unit": 6,
  "lesson": "6A",
  "type": "grammar",
  "question": "You ___ park here. It's forbidden.",
  "options": ["mustn't", "don't have to", "should", "might"],
  "answer": 0,
  "explanationTh": "คำอธิบายภาษาไทย อธิบายด้วยว่าตัวลวงผิดเพราะอะไร",
  "tags": ["grammar", "6A"]
}
```

- `type` เป็น `grammar`, `vocab` หรือ `reading` (ข้อ reading ต้องมี `"passage": "R6a"` ตรงกับ id ใน `readings.json`)
- `answer` คือตำแหน่งคำตอบที่ถูก นับจาก 0 (0=A, 1=B, 2=C, 3=D)
- `id` ต้องไม่ซ้ำ

### บทอ่าน (`data/readings.json`) และการ์ด (`data/vocab.json`, `data/grammar-cards.json`)

```json
{"id":"C999","lesson":"6A","unit":6,"kind":"vocab","tag":"v","front":"bill","back":"บิล","example":"Could we have the bill, please?"}
```

`kind` เป็น `vocab`, `grammar`, `phrasal` หรือ `irregular`

### ข้อสอบจำลองชุดตายตัว (`data/exams.json`)

แต่ละชุดมี `sections[].items` เป็นรายการ id ของข้อสอบใน `questions.json` เปลี่ยนข้อได้ตามต้องการ (ต้องรวม 60 ข้อ)

### หลังแก้ไฟล์

- ตรวจความถูกต้อง: `python3 tools/check.py` (เช็ก 4 ตัวเลือก, answer 0–3, id ซ้ำ, ข้อซ้ำ, สัดส่วนคำตอบ A–D, ชุดข้อสอบ 60 ข้อและไม่ซ้ำกัน)
- ถ้าอยากให้โหมดเปิดไฟล์ตรงเห็นข้อมูลใหม่: `python3 tools/make_bundle.py`
- ถ้าเปิดเว็บแบบ PWA แล้วไม่เห็นของใหม่ ให้ refresh 2 ครั้ง หรือเพิ่มเลขเวอร์ชัน `V` ใน `service-worker.js`

### Writing (`data/writing.json`)

แก้ที่ `tools/src/writing.py` แล้วรัน `python3 tools/src/writing.py` และ `python3 tools/make_bundle.py` สคริปต์จะตรวจว่าตัวอย่างคำตอบยาว 100–120 คำ (นับแบบแยกช่องว่าง) และมีคำสำคัญของทุกรายละเอียดใน notes (ฟิลด์ `k` ใช้ตรวจคำตอบในหน้าเว็บด้วย)

### ต้นฉบับที่ใช้สร้างข้อมูล

`tools/src/` เก็บไฟล์ต้นฉบับแบบข้อความ (`gram.txt`, `vocab.txt`, `cards.txt`, `readings.py`) ถ้าแก้ที่นี่ แล้วรัน `python3 tools/build.py` ระบบจะสร้างไฟล์ JSON ใหม่และสลับตำแหน่งคำตอบให้กระจาย A–D อัตโนมัติ (การทำแบบนี้จะเขียนทับ JSON ที่แก้ด้วยมือ)

## พิมพ์เป็น A4 / PDF

1. ไปที่เมนู **พิมพ์** เลือกประเภทและชุด แล้วกด "เปิดหน้าพิมพ์"
2. กดปุ่ม **พิมพ์ / บันทึกเป็น PDF** ในหน้านั้น
3. ในหน้าต่างพิมพ์ของเบราว์เซอร์: ขนาด **A4**, Scale **100%**, ปิด Headers and footers (ของเบราว์เซอร์), เปิด Background graphics
4. การ์ดตัด: ถ้าพิมพ์สองหน้า ให้เลือกพลิกด้านยาว (Flip on long edge)

ฟอนต์ภาษาไทยใช้ Sarabun ที่แนบมาในโฟลเดอร์ `fonts/` (มี fallback เป็น Noto Sans Thai / Tahoma) พิมพ์ได้ถูกต้องแม้ออฟไลน์

## หมายเหตุสำหรับผู้ตรวจ

- บทอ่านแต่ละบทยาวประมาณ 190–240 คำ (ตั้งใจให้ใกล้ 250 คำ)
- ข้อ Vocabulary เป็นประโยค cloze เดี่ยว ไม่ใช่ย่อหน้ายาว เพราะข้อสอบจริงเป็น cloze แบบย่อหน้า/บทสนทนา ให้ลองฝึกจาก Reading ควบคู่
- เนื้อหา Unit 8B (Battle of Hastings 1066) และบทอ่านเรื่อง Great Fire of London ตรวจกับหนังสือหรือที่อาจารย์สอนอีกครั้ง
- ไม่ได้ฟังเสียงหรือดู Communication/Listening ของหนังสือ เว็บนี้ครอบคลุมเฉพาะ Grammar, Vocabulary, Reading ตามสเปก
- Writing: notes ของ Mock 3 ชุดคัดตามไฟล์ของรายวิชาทุกตัวอักษร (รวมตัวสะกดเวลา เช่น 9.00 a.m.) ตัวอย่างคำตอบใช้เฉพาะข้อมูลใน notes ยกเว้นประโยคเหตุผลที่อยากไป และมีป้าย "ตัวอย่างโดยผู้จัดทำ ไม่ใช่เฉลยของอาจารย์"
- Writing: notes ของ Hagia Sophia มีข้อ "a park in front of this building" อยู่ในหัวข้อ Famous for/as ซึ่งดูแปลก แต่คงไว้ตามต้นฉบับ และ Original Use เขียนว่า "as a Christian church serving as a major cultural & historical site" ก็คงไว้ตามต้นฉบับ
- Writing: ชุดฝึกเพิ่ม 5 ชุด (Eiffel Tower, Taj Mahal, Sydney Opera House, Wat Arun, Wat Phra That Doi Suthep) ผู้จัดทำเรียบเรียง notes เอง ข้อเท็จจริงหลักเป็นความรู้ทั่วไป แต่เวลาเปิดและค่าเข้าเป็นตัวเลขสมมติไว้ฝึก ไม่ใช่ข้อมูลจริง
- Writing: วันสอบตามตารางเรียน 2/2026 คือ จันทร์/พฤหัส 11 ก.พ., อังคาร/ศุกร์ 12 ก.พ., section วันจันทร์อย่างเดียว 8 ก.พ. ให้ดูตารางของ section ตัวเอง
- Writing: ตัวตรวจในหน้าเว็บเป็นการจับคำสำคัญ (regex) ไม่ได้ตรวจไวยากรณ์ คะแนน Grammar ต้องให้เอง
