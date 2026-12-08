# ENT Drill

คลังข้อสอบ หู คอ จมูก หน้าตาและการทำงานแบบ **MED421 Ward Drill** (ธีม Teaching Round)
พร้อมระบบ **โน้ต** แบบ **MED421 learn**: ไฮไลท์ 4 สี · เขียนมือ (Apple Pencil/นิ้ว/เมาส์) · แผ่นโน้ตรายคาบ · โน้ตพิมพ์ต่อข้อ

## ไฟล์ (อาร์ติแฟกต์หลายไฟล์ เผยแพร่ทั้งโฟลเดอร์นี้)

```
index.html            โครงหน้า + โหลด data/ent.json แล้วเรียก ENT_START
css/drill.css         สไตล์หลักของ Ward Drill
css/tr.css            ชั้นหน้าตา Teaching Round (หน้าแรก แถบซ้าย/ขวา แถบล่าง วงล้อ)
css/sys_colors.css    สีประจำหมวด 5 หมวด (สร้างจาก tools/make_sys_css.py)
css/aiw.css js/aiw.js ปุ่มถาม AI
css/notes.css         หน้าโน้ตต่อข้อ
js/drill.js           ตัวหน้าเว็บ (โหมดข้อสอบ สุ่มสอบ ค้นหา ข้อที่ผิด ซิงก์บัญชี)
js/notes.js           ปุ่ม "โน้ต" ทุกข้อ + หน้าโน้ต + หน้าโน้ตของฉัน + ซิงก์โน้ต
hl.js hl.css          ไฮไลท์/เขียนมือ/แผ่นโน้ต — สำเนาจาก MED421 learn (เปลี่ยนแค่คีย์ localStorage)
data/ent_<หมวด>.json  ต้นฉบับข้อสอบ (ear nose throat hn emerg) — แก้ที่นี่
data/nl_ent.json      รหัสเกณฑ์แพทยสภา 2567 ที่เกี่ยวกับ ENT
data/ent.json         ไฟล์ที่หน้าเว็บโหลด (สร้างจาก tools/build_data.py ห้ามแก้มือ)
```

## คำสั่ง

```bash
python3 tools/build_data.py      # ตรวจ + สลับตำแหน่งเฉลย (seed ต่อหมวด) → data/ent.json
python3 tools/make_sys_css.py    # สร้าง css/sys_colors.css ใหม่หลังเปลี่ยนสีหมวด
```

กติกาเขียนข้อ: เขียน `"answer": 0` และวางคำตอบถูกไว้ `choices[0]` เสมอ · ตัวเลือก 5 ข้อไม่ซ้ำ ·
คำอธิบายห้ามอ้างตัวเลือกด้วยตำแหน่ง · ทุกข้อต้องมี `ref` (แนวทาง/ตำราจริง) และ `nl` (รหัสใน data/nl_ent.json)

## ที่เก็บข้อมูล

- คำตอบ: เครื่อง `ent-drill-v1` · บัญชี `data/users/<id>/drill`
- ไฮไลท์ + โน้ตพิมพ์: เครื่อง `ent-drill-notes-v1` · บัญชี `data/users/<id>/notes`
- แผ่นโน้ตรายคาบ + เส้นเขียนมือ: เครื่อง `ent-drill-note-board-v2*` · บัญชี `data/users/<id>/learn-boards/…` (จัดการโดย hl.js)

ห้ามเปลี่ยนชื่อคีย์/เอกสารเหล่านี้โดยไม่ย้ายข้อมูล — ข้อมูลผู้ใช้เก็บอยู่ที่นั่นแล้ว

## ที่มาของโค้ด

`tools/split_from_ward_drill.py` คือสคริปต์ที่ใช้แตก MED421 Ward Drill v40 (ไฟล์เดียว) เป็นไฟล์แยกในโฟลเดอร์นี้ครั้งแรก
(ต้นทาง: `ward_drill/index.html` ใน branch `claude/artifact-drill-image-questions-wwnp0h` + `ward_drill_tr/apply_tr_drill.py`
ใน branch `claude/youthful-archimedes-3d8cog`) — หลังจากนั้นแก้ไฟล์ในโฟลเดอร์นี้โดยตรง ไม่ต้องรันซ้ำ

โหมดที่ผูกกับ MED421 (คลังข้อสอบเก่า MED28–35, แยกปี, ข้อสอบมีรูป, คาบที่ทวนจาก dashboard) ปิดไว้เพราะ ENT ยังไม่มีข้อมูลชุดนั้น
ปุ่ม "ทวนแล้ว" เดิมเปลี่ยนเป็น "โน้ต"
