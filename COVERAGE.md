# เรียนไปแล้ว vs อยู่ในคลังแล้ว — รายสัปดาห์

ดึงคาบ lecture จาก Google Calendar (event ที่ขึ้นต้นว่า `Lecture:`) แล้วเทียบกับ `bank_merged.json` ของหน้าหลัก
https://claude.ai/artifact/Fdi5gcNXKqFLAXg4fQBV7X (อัปเดตอัตโนมัติทุกวันเสาร์เช้า)

สถานะ
- ✅ **มีแล้ว** — มีกลุ่ม `lec` ของคาบนี้โดยตรง และมี MCQ ใหม่อย่างน้อย 5 ข้อ
- 🟡 **บางส่วน** — มีข้อที่เกี่ยวข้อง แต่อยู่ในกลุ่มหัวข้อกว้าง ๆ หรือมีแต่ข้อเก่า หรือมี MCQ ใหม่ไม่ถึง 5 ข้อ
- ❌ **ยังไม่มี** — ไม่มีข้อใหม่ของเรื่องนี้เลย

ตัวเลขในวงเล็บคือ MCQ ใหม่ / MEQ-OSCE / ข้อเก่า ที่ตรงเรื่องนั้น

---

## สัปดาห์ที่ 2 · 21–25 ก.ย. 2569

| วัน | Lecture (อาจารย์) | อยู่ในคลังที่ไหน | สถานะ |
|---|---|---|---|
| จ. 21 | Impetigo, Cellulitis, Herpes, Viral exanthem, Superficial mycoses (อ.วรณิสร์) | derm `D02` ผื่นเรื้อรังและผื่นจากการติดเชื้อ (3 / 0 / 34) | 🟡 ข้อใหม่มีแค่ 3 ข้อ ไม่มี MEQ ของการติดเชื้อที่ผิวหนัง |
| อ. 22 | SLE and systemic autoimmune diseases (อ.ปัญนิภา) | air `33` Connective tissue diseases and vasculitis (10 / 1 / 10) | ✅ แต่วันที่ของคาบ 33 ใน config ยังเป็น TBD |
| พ. 23 | Epilepsy (อ.พิมลพรรณ) | neuro `N02` หัวข้ออื่นของระบบประสาท (3 / 1 / 16) | 🟡 ไม่มีกลุ่มคาบของตัวเอง ข้อใหม่มีแค่ 3 ข้อ |
| พ. 23 | Extrapulmonary TB (อ.ภาณุวัฒน์) | chest `TB2` (10 / 1 / 0) — เพิ่ม 25 ก.ย. | ✅ |
| พฤ. 24 | Ischemic heart diseases (AL) (อ.สุรพันธ์) | cardio `13` (7 / 2 / 23) | ✅ |
| พฤ. 24 | Nephrotic / Nephritic syndrome (อ.ฉันทิศา) | nephro `14` (6 / 3 / 18) | ✅ |
| ศ. 25 | Dyslipidemia, obesity and metabolic syndrome (อ.นวพร) | endo `E04` (12 / 2 / 6) — เพิ่ม 25 ก.ย. | ✅ |
| ศ. 25 | หัตถการ Blood transfusion (อ.ชัชวาล) | heme `H02` (2 / 0 / 8) | 🟡 ยังไม่มีเรื่องหมู่เลือด ABO/Rh, crossmatch, ขั้นตอนหัตถการ |
| ศ. 25 | Septicemia and antibiotic usage (อ.พจน์) | infect `I01` (7 / 1 / 6) | ✅ ข้อเก่าอย่าง qSOFA (MED32) ยังพักอยู่ใน `_held_unverified_papers.json` |

**ต้องเพิ่ม (เรียงตามลำดับความสำคัญ)**
1. ~~Dyslipidemia / Obesity / MetS~~ ✅ เพิ่มแล้ว (`E04`)
2. ~~Extrapulmonary TB~~ ✅ เพิ่มแล้ว (`TB2`)
3. Blood transfusion: เพิ่มเรื่อง ABO/Rh compatibility, crossmatch, AHTR ต้อง stop transfusion ก่อน (MED28), ABO ของ FFP/cryo/platelet (MED31)
4. Epilepsy: แยกออกจาก `N02` เป็นกลุ่มคาบของตัวเอง แล้วเพิ่ม MCQ
5. Derm infection: เพิ่ม MCQ/MEQ เรื่อง impetigo, cellulitis, herpes, exanthem, tinea

**config ต้องแก้**
- คาบ `33` ใส่วันที่ "อ. 22 ก.ย."
- คาบ `10` Shock (AL) ใน config เป็น "อ. 22 ก.ย." แต่ย้ายไปแล้ว → "พ. 21 ต.ค. 15:00"

---

## สัปดาห์ที่ 3 · 28 ก.ย.–2 ต.ค. 2569

| วัน | Lecture (อาจารย์) | อยู่ในคลังที่ไหน | สถานะ |
|---|---|---|---|
| จ. 28 | Pleurisy, pleural effusion, empyema, Respiratory failure (อ.สกล) | chest `17` (8 / 3 / 14) | ✅ แต่เรื่อง empyema และ respiratory failure มี MCQ ใหม่แค่ 2 ข้อ (ที่เหลือเป็นเรื่อง effusion/PTX) |
| อ. 29 | Acute arthritis, crystal arthropathy, septic arthritis (อ.สูงชัย) | air `23` (17 / 2 / 15) — gout/CPPD/septic 9 ข้อใหม่ | ✅ |
| พ. 30 | Chronic kidney disease (อ.วรางคณา) | nephro `19` (6 / 1 / 16) | ✅ |
| พ. 30 | Thyroid diseases (อ.ศิวกร) | endo `E02` โรคของต่อมไทรอยด์ (7 / 1 / 18) | ✅ แต่ `E02` ยังเป็นกลุ่มหัวข้อ "ยังไม่ระบุคาบ" |
| พฤ. 1 | Chest X-ray interpretation / Occupational lung diseases (อ.พจนี) | chest `21` (7 / 0 / 8) | ✅ แต่ยังไม่มี MEQ/SAQ อ่านฟิล์ม |
| พฤ. 1 | Fluid electrolytes: Dysnatremia, dyskalemia (อ.ชุมพล) | nephro `22` (6 / 2 / 22) | ✅ |
| ศ. 2 | Approach to Arthritis (AL) (อ.กิตติวรรณ) | air `23` (ใช้กลุ่มเดียวกับคาบวันอังคาร) | ✅ |

ข้อเก่าที่ยังพักอยู่ใน `_held_unverified_papers.json` (ยังไม่ผ่านการตรวจ จึงไม่อยู่ในคลัง): ไทรอยด์ ~44 · Na/K ~31 · เยื่อหุ้มปอด/หายใจล้มเหลว ~15 · CXR/โรคปอดจากการทำงาน ~15 · gout/septic arthritis ~13 · CKD ~12

**ต้องเพิ่ม (เรียงตามลำดับความสำคัญ)**
1. Chest `17`: MCQ เรื่อง empyema (เกณฑ์ใส่ ICD, fibrinolytic/VATS) และ respiratory failure type 1/2
2. Chest `21`: SAQ อ่าน CXR (silicosis, asbestosis, pneumothorax ฯลฯ)
3. ตรวจข้อเก่าที่พักไว้ของไทรอยด์และ Na/K แล้วเอาเข้าคลัง (จำนวนมากที่สุด)
4. ค้างจากสัปดาห์ที่ 2: Blood transfusion, Epilepsy, Derm infection (ยัง 🟡)

**config ต้องแก้**
- คาบ `23` ยังเป็น TBD → "อ. 29 ก.ย." (และ AL ศ. 2 ต.ค.)
- `E02` → "พ. 30 ก.ย." (เป็นคาบ Thyroid diseases ของ อ.ศิวกร)
- ค้างจากสัปดาห์ที่ 2: คาบ `33` → "อ. 22 ก.ย." · คาบ `10` Shock → "พ. 21 ต.ค."

สัปดาห์ที่ 2: ไม่มีคาบไหนเปลี่ยนสถานะ (ไม่มีการเพิ่มข้อในคลังตั้งแต่ 25 ก.ย.)

---

## สัปดาห์ที่ 4 · 5–9 ต.ค. 2569

| วัน | Lecture (อาจารย์) | อยู่ในคลังที่ไหน | สถานะ |
|---|---|---|---|
| จ. 5 | Atrial fibrillation (อ.อภิชัย) | cardio `24` (5 / 0 / 16) | ✅ แต่ยังไม่มี MEQ/OSCE |
| จ. 5 | AIDS/HIV infection (อ.มนัสวี) — ย้ายมาจาก ศ. 9 ต.ค. | infect `I03` เอชไอวีและโรคติดเชื้อฉวยโอกาส (8 / 2 / 18) | ✅ แต่ `I03` ยังเป็นกลุ่มหัวข้อ "ยังไม่ระบุคาบ" |
| จ. 5 | Bleeding disorder, Hemophilia, ITP (AL) (อ.ชัชวาล) | heme `H02` (เรื่องเลือดออก 4 / 0 / 10 จากทั้งกลุ่ม 7 / 1 / 13) | 🟡 MCQ เรื่องเลือดออกมี 4 ข้อ ไม่มี MEQ |
| อ. 6 | Pulmonary TB / ABG (อ.ศิวพร) | chest `26` (8 / 1 / 10) | ✅ |
| อ. 6 | Rheumatic fever and valvular heart disease (อ.ชนัญญา) | cardio `27` (6 / 2 / 23) | ✅ |
| พฤ. 8 | Urine analysis / Common abdominal pain in nephro (อ.ธนิศร) | nephro `28` (5 / 2 / 16) | ✅ |
| ศ. 9 | Sexually transmitted diseases (อ.พจน์) | ไม่มีกลุ่มของตัวเอง มีแต่ข้อเก่ากระจายใน infect/derm (~6–9 ข้อ) และ mock 2 ข้อ | ❌ ไม่มีข้อใหม่ |

ไม่นับ: หัตถการ LP / ophthalmoscope / Snellen chart (ศ. 9) เพราะเป็นหัตถการ ไม่ใช่ lecture

ข้อเก่าที่ยังพักอยู่ใน `_held_unverified_papers.json`: valve/RHD ~36 · HIV ~35 · TB/ABG ~32 · AF ~28 · bleeding/ITP/hemophilia ~27 · STD ~19 · UA/ปวดท้อง ~11

**ต้องเพิ่ม (เรียงตามลำดับความสำคัญ)**
1. STDs: เปิดกลุ่มใหม่ใน infect (syphilis, gonorrhoea/chlamydia, genital ulcer, PID) — ตรวจข้อเก่า STD ~19 ข้อที่พักไว้ด้วย
2. Bleeding disorder: แยกออกจาก `H02` เป็นกลุ่มคาบ แล้วเพิ่ม MCQ + MEQ (hemophilia, ITP, vWD, การอ่าน PT/aPTT/mixing test)
3. AF: เพิ่ม MEQ (rate vs rhythm, CHA₂DS₂-VASc, anticoagulation)
4. ค้างจากสัปดาห์ก่อน: Blood transfusion · Epilepsy · Derm infection (🟡) · Empyema/resp failure และ SAQ อ่าน CXR

**config ต้องแก้**
- `I03` → "จ. 5 ต.ค." (AIDS/HIV อ.มนัสวี)
- `H02` → "จ. 5 ต.ค." (Bleeding/Hemophilia/ITP AL) — กลุ่มนี้รวมหัตถการ blood transfusion (ศ. 25 ก.ย.) ไว้ด้วย
- คาบ `30` UTI ใน config เป็น "ศ. 9 ต.ค." แต่ปฏิทินบอกว่าย้ายไป "ศ. 18 ก.ย." แล้ว
- ค้างจากสัปดาห์ก่อน: `23` → อ. 29 ก.ย. · `E02` → พ. 30 ก.ย. · `33` → อ. 22 ก.ย. · `10` Shock → พ. 21 ต.ค.

สัปดาห์ที่ 2–3: ไม่มีคาบไหนเปลี่ยนสถานะ (ไม่มีการเพิ่มข้อในคลังตั้งแต่ 25 ก.ย.)

---

## สัปดาห์ที่ 5 · 12–16 ต.ค. 2569

| วัน | Lecture (อาจารย์) | อยู่ในคลังที่ไหน | สถานะ |
|---|---|---|---|
| จ. 12 | Acute hepatitis and hepatic failure / Acute and chronic hepatitis (อ.เฉลิมรัฐ) | gi `G02` ตับและทางเดินน้ำดี (เรื่องตับอักเสบ 4 / 0 / 12 จากทั้งกลุ่ม 7 / 3 / 23) | 🟡 MCQ เรื่องตับอักเสบมี 4 ข้อ ไม่มี MEQ |
| จ. 12 | Approach to WBC disorder and Lymphadenopathy (AL) (อ.เบญจมาภรณ์) | ไม่มีกลุ่มคาบ — heme `H03` มะเร็งเม็ดเลือด (7 / 1 / 13) ครอบคลุมบางส่วน · ข้อเก่าเรื่อง lymphadenopathy อยู่ใน onco | 🟡 ยังไม่มีข้อแนว approach (leukocytosis/leukopenia, ต่อมน้ำเหลืองโต) |
| พ. 14 | Diabetes mellitus (incl. DKA) (อ.ชัยชาญ) | endo `E01` เบาหวานและภาวะฉุกเฉินทางเมตาบอลิก (7 / 1 / 20) | ✅ |
| พฤ. 15 | CNS infection and CSF interpretation (อ.ดำรงวิทย์) | ไม่มีกลุ่มคาบ — กระจายใน neuro `N02` (2 / 1 / 29) · chest `TB2` (2 / 0 / 2) · infect (1 / 0 / 11) | 🟡 ข้อใหม่รวมแค่ ~5 ข้อ ไม่มีกลุ่มของตัวเอง |

ไม่นับ: "📚 เรียน: Epilepsy ห้าด่าน" (พ. 14) เป็นบันทึกการทบทวน ไม่ใช่ lecture

ข้อเก่าที่ยังพักอยู่ใน `_held_unverified_papers.json`: WBC/ต่อมน้ำเหลือง ~75 · CNS infection/CSF ~53 · DM/DKA ~52 · ตับอักเสบ ~29

**ต้องเพิ่ม (เรียงตามลำดับความสำคัญ)**
1. CNS infection / CSF: เปิดกลุ่มคาบใหม่ (bacterial vs viral vs TB vs cryptococcal, empirical therapy, ตาราง CSF) แล้วย้ายข้อที่กระจายอยู่มารวม — ข้อเก่าพักไว้ ~53 ข้อ
2. Hepatitis: แยกออกจาก `G02` เพิ่ม MCQ + MEQ (serology HBV, acute liver failure, paracetamol overdose)
3. Approach to WBC disorder / Lymphadenopathy: เปิดกลุ่มคาบ AL
4. ค้างจากสัปดาห์ก่อน: STDs (❌) · Bleeding disorder · Blood transfusion · Epilepsy · Derm infection · Empyema/resp failure · SAQ อ่าน CXR · MEQ ของ AF

**config ต้องแก้**
- `G02` → "จ. 12 ต.ค." (hepatitis) · `E01` → "พ. 14 ต.ค." (DM/DKA)
- ต้องสร้างรหัสคาบใหม่ให้ CNS infection (พฤ. 15 ต.ค.) และ WBC disorder (จ. 12 ต.ค., AL)
- ค้างจากสัปดาห์ก่อน: `I03` / `H02` → จ. 5 ต.ค. · `30` UTI → ศ. 18 ก.ย. · `23` → อ. 29 ก.ย. · `E02` → พ. 30 ก.ย. · `33` → อ. 22 ก.ย. · `10` Shock → พ. 21 ต.ค.

สัปดาห์ที่ 2–4: ไม่มีคาบไหนเปลี่ยนสถานะ (ไม่มีการเพิ่มข้อในคลังตั้งแต่ 25 ก.ย.)

---

## สัปดาห์ที่ 6 · 19–23 ต.ค. 2569

| วัน | Lecture (อาจารย์) | อยู่ในคลังที่ไหน | สถานะ |
|---|---|---|---|
| จ. 19 | Common cardiac arrhythmia and basic EKG (AL) (อ.สุรชาติ) | cardio `36` (6 / 2 / 15) | ✅ |
| อ. 20 | Pneumonia / Asthma / COPD (AL) (อ.เกรียงศักดิ์) | chest `37` (9 / 4 / 14) | ✅ |
| พ. 21 | Acute confusional state and alteration of consciousness (อ.เพชรรัตน์) | ไม่มีกลุ่มคาบ — กระจายใน neuro `N02` (4 / 1 / 20) และระบบอื่นอีกเล็กน้อย | 🟡 ยังไม่มีกลุ่มของตัวเอง ข้อ delirium/coma/GCS ใหม่มีไม่ถึง 5 ข้อในกลุ่มเดียว |
| พ. 21 | Shock (AL) (อ.เจตวรงค์) — ย้ายมาจาก อ. 22 ก.ย. | cardio `10` (5 / 1 / 15) | ✅ |
| พฤ. 22 | Urethral catheterization (อ.ธนิศร) | กระจาย ~2 ข้อใหม่ (cardio, infect) + ข้อเก่า nephro 2 | ❌ ไม่มีกลุ่ม และเป็นเนื้อหาหัตถการ (เหมาะกับ OSCE มากกว่า MCQ) |

ไม่นับ: หัตถการอ่าน organisms/parasite จาก specimen (อ. 20) · "📚 เรียน: Delirium" (อ. 20) เป็นบันทึกการทบทวน

ข้อเก่าที่ยังพักอยู่ใน `_held_unverified_papers.json`: arrhythmia/EKG ~69 · delirium/coma ~41 · pneumonia/asthma/COPD ~36 · shock ~24 · catheterization ~1

**ต้องเพิ่ม (เรียงตามลำดับความสำคัญ)**
1. Acute confusional state: เปิดกลุ่มคาบใหม่ใน neuro (delirium vs dementia, CAM, GCS, สาเหตุ metabolic/toxic, approach to coma) — ข้อเก่าพักไว้ ~41 ข้อ
2. Urethral catheterization: OSCE station (ข้อบ่งชี้ ข้อห้าม ขั้นตอน sterile technique ภาวะแทรกซ้อน)
3. ค้างจากสัปดาห์ก่อน: STDs (❌) · CNS infection/CSF · Hepatitis · WBC disorder/LAD · Bleeding disorder · Blood transfusion · Epilepsy · Derm infection · Empyema/resp failure · SAQ อ่าน CXR · MEQ ของ AF

**config ต้องแก้**
- คาบ `10` Shock → "พ. 21 ต.ค." (ยืนยันจากปฏิทินแล้ว, week 6)
- ต้องสร้างรหัสคาบใหม่ให้ Acute confusional state (พ. 21 ต.ค.) และ Urethral catheterization (พฤ. 22 ต.ค.)
- ค้างจากสัปดาห์ก่อน: `G02` → จ. 12 ต.ค. · `E01` → พ. 14 ต.ค. · รหัสใหม่ CNS infection / WBC disorder · `I03` / `H02` → จ. 5 ต.ค. · `30` UTI → ศ. 18 ก.ย. · `23` → อ. 29 ก.ย. · `E02` → พ. 30 ก.ย. · `33` → อ. 22 ก.ย.

สัปดาห์ที่ 2–5: ไม่มีคาบไหนเปลี่ยนสถานะ (ไม่มีการเพิ่มข้อในคลังตั้งแต่ 25 ก.ย.)

---

## สัปดาห์ที่ 7 · 26–30 ต.ค. 2569

| วัน | Lecture (อาจารย์) | อยู่ในคลังที่ไหน | สถานะ |
|---|---|---|---|
| จ. 26 | Hypertension / Heart failure / Pulmonary edema (อ.วิไล) | cardio `39` (6 / 2 / 21) | ✅ |
| อ. 27 | Abdominal pain (อ.กิตติ) | ไม่มีกลุ่มคาบ — กระจายใน gi (3 / 1 / 15) | 🟡 ยังไม่มีกลุ่มของตัวเอง |
| ศ. 30 | Acute kidney injury (อ.วรรณิยา) | nephro `42` (6 / 1 / 20) | ✅ |

ไม่นับ: Bedside Acute and chronic diarrhea (AL) (อ. 27) เพราะเป็น bedside — ในคลังมีเรื่อง diarrhea ใน gi `G03` อยู่ 2 / 0 / 8

ข้อเก่าที่ยังพักอยู่ใน `_held_unverified_papers.json`: HT/HF ~66 · ปวดท้อง/ท้องเสีย ~33 · AKI ~21

**ต้องเพิ่ม (เรียงตามลำดับความสำคัญ)**
1. Abdominal pain: เปิดกลุ่มคาบใหม่ใน gi (approach ปวดท้องตามตำแหน่ง, pancreatitis, cholecystitis, red flags)
2. ค้างจากสัปดาห์ก่อน: STDs · Urethral catheterization (❌) · Acute confusional state · CNS infection/CSF · Hepatitis · WBC disorder/LAD · Bleeding disorder · Blood transfusion · Epilepsy · Derm infection · Empyema/resp failure · SAQ อ่าน CXR · MEQ ของ AF (🟡)

**config ต้องแก้**
- ต้องสร้างรหัสคาบใหม่ให้ Abdominal pain (อ. 27 ต.ค.)
- รายการค้างเดิมไม่เปลี่ยน (ดูสัปดาห์ที่ 6)

สัปดาห์ที่ 2–6: ไม่มีคาบไหนเปลี่ยนสถานะ (ไม่มีการเพิ่มข้อในคลังตั้งแต่ 25 ก.ย.)

---

## สัปดาห์ที่ 8 · 2–6 พ.ย. 2569

| วัน | Lecture (อาจารย์) | อยู่ในคลังที่ไหน | สถานะ |
|---|---|---|---|
| จ. 2 | General oncology (อ.ปิยวรรณ) | onco `O01` หลักมะเร็งวิทยาและภาวะฉุกเฉินทางมะเร็ง (12 / 2 / 44) | ✅ แต่ `O01` ยังเป็นกลุ่มหัวข้อ "ยังไม่ระบุคาบ" |
| อ. 3 | Liver cirrhosis and complications (อ.สยาม) | gi `G02` ตับและทางเดินน้ำดี (เรื่องตับแข็ง 3 / 1 / 15 จากทั้งกลุ่ม 7 / 3 / 23) | 🟡 MCQ เรื่องตับแข็งมี 3 ข้อ |

พ.–ศ. 4–6 พ.ย.: ไม่มี event `Lecture:` ในปฏิทิน

ข้อเก่าที่ยังพักอยู่ใน `_held_unverified_papers.json`: มะเร็ง ~53 · ตับแข็ง/ภาวะแทรกซ้อน ~46

**ต้องเพิ่ม (เรียงตามลำดับความสำคัญ)**
1. Cirrhosis: แยกจาก `G02` เป็นกลุ่มคาบ เพิ่ม MCQ + MEQ (SAAG, SBP, varices, hepatic encephalopathy, HRS) — ทำพร้อมงาน Hepatitis ที่ค้างจากสัปดาห์ 5 ได้
2. ค้างจากสัปดาห์ก่อน: STDs · Urethral catheterization (❌) · Abdominal pain · Acute confusional state · CNS infection/CSF · Hepatitis · WBC disorder/LAD · Bleeding disorder · Blood transfusion · Epilepsy · Derm infection · Empyema/resp failure · SAQ อ่าน CXR · MEQ ของ AF (🟡)

**config ต้องแก้**
- `O01` → "จ. 2 พ.ย." · สร้างรหัสคาบใหม่ให้ Cirrhosis (อ. 3 พ.ย.)
- รายการค้างเดิมไม่เปลี่ยน (ดูสัปดาห์ที่ 6–7)

สัปดาห์ที่ 2–7: ไม่มีคาบไหนเปลี่ยนสถานะ (ไม่มีการเพิ่มข้อในคลังตั้งแต่ 25 ก.ย.)

---

## สัปดาห์ที่ 9 · 9–13 พ.ย. 2569

| วัน | Lecture (อาจารย์) | อยู่ในคลังที่ไหน | สถานะ |
|---|---|---|---|
| จ. 9 | Anemia / Nutritional deficiency anemia / G6PD / Thalassemia (AL) (อ.คุณาภา) | heme `H01` โลหิตจางและธาลัสซีเมีย (7 / 2 / 21) | ✅ แต่ `H01` ยังเป็นกลุ่มหัวข้อ "ยังไม่ระบุคาบ" |
| พ. 11 | Dermatitis / Eczema / Urticaria / STDs / Leprosy (อ.ภูริชญ์) | derm `D01` (7 / 1 / 8) · `D02` (7 / 1 / 40) แต่ตรงเรื่อง: dermatitis 2 · urticaria 0 (มี 5 ใน AIR) · leprosy 1 · STD 1 MCQ ใหม่ | 🟡 มีกลุ่มระบบแต่หัวข้อของคาบนี้บางมาก |

ไม่นับ: หัตถการอ่าน slide blood smear (จ. 9) · "🎯 แผนก่อนสอบ" (อ. 10 – ศ. 13) เป็นแผนทบทวน

⚠️ ปฏิทินบอกว่า **สอบ MEQ + OSCE วันที่ 17 พ.ย.**

ข้อเก่าที่ยังพักอยู่ใน `_held_unverified_papers.json`: anemia/thal/G6PD ~67 · STD ~19 · dermatitis/urticaria/leprosy ~8

**ต้องเพิ่ม (ก่อนสอบ 17 พ.ย. ควรเน้น MEQ/OSCE)**
1. STDs (คาบ อ.พจน์ 9 ต.ค. + ส่วนหนึ่งของคาบนี้): เปิดกลุ่มใหม่ — ยังเป็น ❌ จากสัปดาห์ 4
2. Derm: MCQ เรื่อง eczema/contact dermatitis, urticaria (ใน derm), leprosy
3. ค้างจากสัปดาห์ก่อน: Urethral catheterization (❌) · Cirrhosis · Abdominal pain · Acute confusional state · CNS infection/CSF · Hepatitis · WBC disorder/LAD · Bleeding disorder · Blood transfusion · Epilepsy · Derm infection · Empyema/resp failure · SAQ อ่าน CXR · MEQ ของ AF (🟡)

**config ต้องแก้**
- `H01` → "จ. 9 พ.ย." · `D01`/`D02` → "พ. 11 พ.ย." (หรือสร้างรหัสคาบ derm ใหม่)
- รายการค้างเดิมไม่เปลี่ยน (ดูสัปดาห์ที่ 6–8)

สัปดาห์ที่ 2–8: ไม่มีคาบไหนเปลี่ยนสถานะ (ไม่มีการเพิ่มข้อในคลังตั้งแต่ 25 ก.ย.)

---

## สัปดาห์ที่ 10 · 16–20 พ.ย. 2569

ไม่มีคาบ lecture — สัปดาห์สอบลงกอง (MEQ + OSCE 17–18 พ.ย.) · ไม่นับ "🎯 แผนก่อนสอบ" (จ. 16) เพราะเป็นแผนทบทวน

---

## อัปเดตย้อนหลัง (เติมคลัง 14 พ.ย. 2569 · หน้าเว็บ v41–v45)

ตั้งแต่รอบนี้ นับจาก **หน้าเว็บสด** (https://claude.ai/artifact/Fdi5gcNXKqFLAXg4fQBV7X) ไม่ใช่ `bank_merged.json` ใน repo ซึ่งตามหลังหน้าเว็บ (session อื่นเติมข้อตรงเข้าหน้าเว็บ) — ตารางสัปดาห์ 2–9 ข้างบนจึงนับขาดไป

| คาบที่เคยเป็น 🟡/❌ | ตอนนี้ | สถานะ |
|---|---|---|
| Blood transfusion (สัปดาห์ 2) | heme `H05` MCQ 25 + MEQ 2 + SAQ 1 | ✅ |
| Epilepsy (2) | neuro `N03` 30 MCQ (session อื่น) | ✅ |
| Derm infection (2) | derm `D04` MCQ 25 + MEQ 2 + SAQ 1 | ✅ |
| AF (4) | cardio `24` +20 MCQ + MEQ 2 + SAQ 1 | ✅ |
| Bleeding/Hemophilia/ITP (4) | heme `H06` MCQ 25 + MEQ 2 + SAQ 1 | ✅ |
| STDs (4) | infect `I06` ulcer/syphilis 35 (session อื่น) + `I07` urethritis/PID 28 | ✅ |
| Hepatitis (5) | gi `G04` 35 (session อื่น) | ✅ |
| WBC disorder/LAD (5) | heme `H04` 34 (session อื่น) | ✅ |
| CNS infection/CSF (5) | neuro `N04` MCQ 25 + MEQ 2 + SAQ 1 | ✅ |
| Acute confusional state (6) | neuro `ACS` 45 (session อื่น) | ✅ |
| Urethral catheterization (6) | nephro `CATH` 26 (session อื่น) | ✅ |
| Abdominal pain (7) | gi `G05` 35 (session อื่น) | ✅ |
| Cirrhosis (8) | gi `G07` MCQ 25 + MEQ 2 + SAQ 1 | ✅ |
| Anemia/Thal/G6PD (9) | heme `H07` MCQ 25 + MEQ 2 + SAQ 1 | ✅ |
| Dermatitis/Eczema/Urticaria/STD/Leprosy (9) | derm `D03` 47 (session อื่น) | ✅ |

ข้อเก่าที่พักไว้ (`_held_unverified_papers.json`) ถูกตรวจ และไล่โพยใหม่ครบ MED28–35 + โพย SAQ แล้ว → เพิ่มเข้าคลัง 378 ข้อ (`data/live_add/past_papers_sweep.json`) ข้อที่เหลือในไฟล์พักซ้ำกับที่อยู่ในหน้าเว็บแล้ว

**ยังค้าง**
- รูปจากโพย SAQ (ECG/CXR/PBS/urine cast 26 ข้อ) — รอไฟล์ PDF
- ตัวเลือกที่ถูกยังมักยาวที่สุดในชุดใหม่ (45–85% ของข้อ) — รอตัดสินใจว่าจะปรับไหม

---

## สัปดาห์ที่ 11 · 23–27 พ.ย. 2569

ไม่มีคาบ lecture ในปฏิทิน (หลังสอบลงกอง 17–18 พ.ย.) · สถานะคาบก่อนหน้าไม่เปลี่ยน — ทุกคาบ ✅ ตามอัปเดตย้อนหลังข้างบน
(รอบสรุป 28 พ.ย. ถูกขัดจังหวะ จึงบันทึกพร้อมสัปดาห์ที่ 12)

## สัปดาห์ที่ 12 · 30 พ.ย.–4 ธ.ค. 2569

ไม่มีคาบ lecture ในปฏิทิน · สถานะคาบก่อนหน้าไม่เปลี่ยน

## สัปดาห์ที่ 13 · 7–11 ธ.ค. 2569

ไม่มีคาบ lecture ในปฏิทิน · สถานะคาบก่อนหน้าไม่เปลี่ยน

## สัปดาห์ที่ 14 · 14–18 ธ.ค. 2569

ไม่มีคาบ lecture ของ MED421 ในปฏิทิน · มีแต่ช่วง "SUR521/522 ศัลยศาสตร์ (NL Part 1)" 15–18 ธ.ค. ซึ่งเป็นรายวิชาอื่น ไม่นับในคลังนี้ · สถานะคาบก่อนหน้าไม่เปลี่ยน
