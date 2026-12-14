# -*- coding: utf-8 -*-
"""รวมคลังข้อสอบ ENT → data/ent.json (ไฟล์เดียวที่หน้าเว็บโหลด)

    python3 tools/build_data.py

อ่าน data/ent_<หมวด>.json (เขียน "answer": 0 และวางคำตอบถูกไว้ choices[0] เสมอ)
→ สลับตำแหน่งคำตอบแบบมี seed ต่อหมวด (build ซ้ำได้ผลเดิม) → ตรวจ → เขียน data/ent.json
"""
import json, os, random, re, sys
D = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'data')
SETS = [
    ('ear', 'หู', 'หูและการทรงตัว'),
    ('nose', 'จมูก', 'จมูกและไซนัส'),
    ('throat', 'คอ', 'คอ ช่องปาก กล่องเสียง'),
    ('hn', 'ศีรษะ-คอ', 'ก้อนที่คอและมะเร็งศีรษะ-คอ'),
    ('emerg', 'ฉุกเฉิน', 'ENT ฉุกเฉินและการบาดเจ็บ'),
]
SEED = {'ear': 4101, 'nose': 4102, 'throat': 4103, 'hn': 4104, 'emerg': 4105}
NL = json.load(open(os.path.join(D, 'nl_ent.json'), encoding='utf-8'))
err = []
bank, lec = {}, {}
for k, label, name in SETS:
    p = os.path.join(D, 'ent_%s.json' % k)
    if not os.path.exists(p):
        print('ข้าม: ไม่มี', p); continue
    src = json.load(open(p, encoding='utf-8'))
    rnd = random.Random(SEED[k])
    mcq = []
    for it in src.get('mcq', []):
        it = dict(it)
        ch = it['choices']
        if it.get('answer', 0) != 0: err.append('%s answer ต้องเป็น 0 ในไฟล์ต้นฉบับ' % it['id'])
        if len(ch) != 5 or len(set(c.strip().lower() for c in ch)) != 5: err.append('%s ตัวเลือกต้อง 5 ข้อไม่ซ้ำ' % it['id'])
        if re.search(r'ข้อ\s*[ก-จA-E](?![\u0E00-\u0E7F\w])|option [A-E]\b|ข้อแรก|ข้อสุดท้าย', it.get('explain', '')): err.append('%s อ้างตัวเลือกด้วยตำแหน่ง' % it['id'])
        order = list(range(len(ch))); rnd.shuffle(order)
        it['choices'] = [ch[i] for i in order]; it['answer'] = order.index(0)
        mcq.append(it)
    meq = [dict(x) for x in src.get('meq', [])]
    for it in mcq + meq:
        for f in ('id', 'lec', 'lecture', 'topic', 'ref', 'nl'):
            if not it.get(f): err.append('%s ขาด %s' % (it.get('id'), f))
        for c in it.get('nl', []):
            if c not in NL: err.append('%s รหัส NL ไม่มีในดัชนี: %s' % (it['id'], c))
        lec.setdefault(it['lec'], {'d': label, 'w': ''})
    bank[k] = {'mcq': mcq, 'meq': meq, 'old': []}
ids = [it['id'] for b in bank.values() for it in b['mcq'] + b['meq']]
dup = sorted(set(i for i in ids if ids.count(i) > 1))
if dup: err.append('id ซ้ำ: ' + ', '.join(dup))
if err:
    print('\n'.join(err)); sys.exit(1)
used = set(c for b in bank.values() for it in b['mcq'] + b['meq'] for c in it['nl'])
out = {'meta': {'title': 'ENT Drill', 'exam': '', 'examLabel': '', 'names': {k: n for k, _, n in SETS}},
       'sets': [{'k': k, 'label': l} for k, l, _ in SETS if k in bank],
       'lec': dict(sorted(lec.items())), 'nl': {c: NL[c] for c in sorted(used)}, 'bank': bank}
_cur = os.path.join(D, 'ent.json')
if os.path.exists(_cur) and '--force' not in sys.argv:
    _c = json.load(open(_cur, encoding='utf-8'))
    if any(b.get('old') for b in _c.get('bank', {}).values()):
        sys.exit('หยุด: data/ent.json ปัจจุบันมีคลังข้อสอบเก่าและการจัดคาบที่แก้ในอาร์ติแฟกต์ — build ทับจะทำให้หาย (ใช้ --force ถ้าตั้งใจ)')
json.dump(out, open(os.path.join(D, 'ent.json'), 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
print('ok', {k: (len(b['mcq']), len(b['meq'])) for k, b in bank.items()}, 'NL', len(used), 'ไบต์', os.path.getsize(os.path.join(D, 'ent.json')))
