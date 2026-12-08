# -*- coding: utf-8 -*-
"""แตก Ward Drill v40 (ไฟล์เดียว) เป็นไฟล์แยกใน ENT/ แล้วเปลี่ยนเป็น ENT Drill
python3 split.py <v40.html> <ENT dir> <learn dir (hl.js hl.css)>"""
import sys, os, re
src, out, learn = sys.argv[1], sys.argv[2], sys.argv[3]
L = open(src, encoding='utf-8').read().split('\n')


def find(pat, start=0):
    for i in range(start, len(L)):
        if re.search(pat, L[i]):
            return i
    raise SystemExit('not found ' + pat)


i_style = find(r'^<style>$'); i_style_end = find(r'^</style>$', i_style)
i_tr = find(r'^<style id="tr-style">'); i_tr_end = find(r'^</style>$', i_tr)
i_hdr = find(r'^<header class="mast">'); i_foot_end = find(r'^</footer>', i_hdr)
i_bank = find(r'^<script type="application/json" id="bank">')
i_js = i_bank + 1; assert L[i_js] == '<script>'
i_js_end = find(r'^</script>$', i_js)
i_aiwc = find(r'^<style id="aiw-style">'); i_aiwc_end = find(r'^</style>$', i_aiwc)
i_aiw = find(r'^<script id="aiw-script">'); i_aiw_end = find(r'^</script>$', i_aiw)
aiw_comment = '\n'.join(L[i_js_end + 1:i_aiwc]).strip()


def rep(s, a, b, n=1):
    c = s.count(a)
    assert c == n, (c, n, a[:100])
    return s.replace(a, b)


# ---------- CSS ----------
css = '\n'.join(L[i_style + 1:i_style_end]) + '\n'
tr_css = '\n'.join(L[i_tr + 1:i_tr_end]) + '\n'
k = tr_css.find('/* ===================== สีประจำระบบ')
assert k > 0
tr_css = tr_css[:k]          # สีระบบ MED421 ตัดออก ใช้ css/sys_colors.css ของ ENT แทน
aiw_css = '\n'.join(L[i_aiwc + 1:i_aiwc_end]) + '\n'
os.makedirs(os.path.join(out, 'css'), exist_ok=True)
os.makedirs(os.path.join(out, 'js'), exist_ok=True)
open(os.path.join(out, 'css/drill.css'), 'w', encoding='utf-8').write(
    '/* ENT Drill — สไตล์หลัก (มาจาก MED421 Ward Drill v40) */\n' + css)
open(os.path.join(out, 'css/tr.css'), 'w', encoding='utf-8').write(tr_css)
open(os.path.join(out, 'css/aiw.css'), 'w', encoding='utf-8').write(aiw_css)

# ---------- JS หลัก ----------
js = '\n'.join(L[i_js + 1:i_js_end]) + '\n'
assert js.startswith('(function(){\n"use strict";\n')
js = '/* ENT Drill — ตัวหน้าเว็บหลัก (โครงจาก MED421 Ward Drill v40)\n   index.html โหลด data/ent.json แล้วเรียก window.ENT_START(ข้อมูล) */\nwindow.ENT_START=function(D){\n"use strict";\n' + js[len('(function(){\n"use strict";\n'):]
assert js.rstrip().endswith('})();')
js = js.rstrip()[:-len('})();')] + '};\n'
js = re.sub(r"^var BANK = JSON\.parse\(document\.getElementById\('bank'\)\.textContent\);$", 'var BANK = D.bank;', js, count=1, flags=re.M)
js = re.sub(r'^var LEC = \{.*\};$', 'var LEC = D.lec;', js, count=1, flags=re.M)
js = re.sub(r'^var SETS=\[.*\];$', 'var SETS = D.sets;', js, count=1, flags=re.M)
js = re.sub(r'^var NL  = \{.*\};$', 'var NL = D.nl;', js, count=1, flags=re.M)
js = re.sub(r'^var DLECS=\{.*\};$', 'var DLECS={};   /* ENT: ไม่มี dashboard รายคาบ — โหมดคาบที่ทวนปิดไว้ */', js, count=1, flags=re.M)
js = re.sub(r'^var MODES=\[.*\];$', 'var MODES=[{k:"new",label:"ข้อสอบ"},{k:"quiz",label:"สุ่มทำข้อสอบ"}];', js, count=1, flags=re.M)
for a in ['var BANK = D.bank;', 'var LEC = D.lec;', 'var SETS = D.sets;', 'var NL = D.nl;', 'var DLECS={};']:
    assert a in js, a
js = js.replace('med421-drill', 'ent-drill')
js = rep(js, 'var state={set:"cardio",', 'var state={set:SETS[0].k,')
js = rep(js, 'if(s.set)state.set=s.set; if(s.mode)state.mode=s.mode;',
         'if(s.set&&BANK[s.set])state.set=s.set; if(s.mode&&MODES.some(function(m){return m.k===s.mode;}))state.mode=s.mode;')
# ไม่มีบอร์ด Post-it ของ ENT → ไม่ใส่ลิงก์ปักต่อข้อ
js = re.sub(r'^function pinTag\(id\)\{.*$', 'function pinTag(id){return "";}', js, count=1, flags=re.M)
js = rep(js, "<h4>Ref — ข้อสอบเก่าที่เป็นต้นแบบ</h4>", "<h4>Ref — แนวทางเวชปฏิบัติ / ตำราอ้างอิง</h4>", 2)
# --- ชั้น Teaching Round ---
js = rep(js, 'var GOAL=20,EXAM="2026-11-17",POSTIT="https://claude.ai/artifact/BRsYSzd35CARo2m6Jw6ANY";',
         'var GOAL=20,EXAM=(D.meta&&D.meta.exam)||"",EXAML=(D.meta&&D.meta.examLabel)||"วันสอบ",POSTIT="https://claude.ai/artifact/BRsYSzd35CARo2m6Jw6ANY";')
js = rep(js, "(ed>=0?\"<div class='tr-exam' title='สอบลงกอง 17–18 พ.ย.'><b>\"+(ed?\"อีก \"+ed+\" วัน\":\"วันนี้\")+\"</b><small>สอบลงกอง 17 พ.ย.</small></div>\":\"\")",
         "(EXAM&&ed>=0?\"<div class='tr-exam' title='\"+esc(EXAML)+\"'><b>\"+(ed?\"อีก \"+ed+\" วัน\":\"วันนี้\")+\"</b><small>\"+esc(EXAML)+\"</small></div>\":\"\")")
js = rep(js, "<h1>Ward Drill</h1><div class='tr-thai'>ข้อสอบ MED421/422 · \"+SETS.length+\" ระบบ</div>",
         "<h1>ENT Drill</h1><div class='tr-thai'>ข้อสอบ หู คอ จมูก · \"+SETS.length+\" หมวด</div>")
js = rep(js, "<b>Ward Drill</b><span>MED421/422 · ข้อสอบ</span>", "<b>ENT Drill</b><span>หู คอ จมูก · ข้อสอบ</span>")
js = re.sub(r'^  var NAME=\{.*?\};$', '  var NAME=(D.meta&&D.meta.names)||{};', js, count=1, flags=re.M | re.S)
assert 'var NAME=(D.meta' in js
# แถบล่าง / แถบซ้าย / วงล้อ: "ทวนแล้ว" (ผูกกับ dashboard MED421) → "โน้ต" ของหน้านี้
js = rep(js, '["quiz","สุ่มสอบ"],["review","ทวนแล้ว"]]', '["quiz","สุ่มสอบ"],["notes","โน้ต"]]')
js = rep(js, '["quiz","สุ่มทำข้อสอบ","quiz"],["review","คาบที่ทวนแล้ว","review"]]', '["quiz","สุ่มทำข้อสอบ","quiz"],["notes","โน้ตของฉัน","notes"]]')
js = rep(js, '  function goPage(p){\n    if(p==="home")return go("home");',
         '  function goPage(p){\n    if(p==="notes"){if(window.ENT_NOTES)window.ENT_NOTES.openIndex();return;}\n    if(p==="home")return go("home");')
m = re.search(r'  var A=\[\["new","ข้อใหม่".*?\];\n', js, re.S)
assert m, 'wheel'
js = js[:m.start()] + ('  var A=[["new","ข้อสอบ","ข้อสอบของหมวดนี้"],["notes","โน้ต","ไฮไลท์ เขียนมือ และโน้ตของฉัน"],["wrong","ข้อที่ผิด","สุ่มจากข้อที่เคยผิด"],["swap","สลับคาบ","เลือกคาบอื่นของหมวดนี้"],\n'
                       '    ["search","ค้นหา","หาข้อจากทุกหมวด"],["ai","ถาม AI","ถามเรื่องที่อ่านอยู่"],["pin","Post-it","กระดาน Post-it ห้ามลืม"],["theme","โหมดสี","สลับสว่าง/มืด"]];\n') + js[m.end():]
js = rep(js, '    if(k==="wrong")return wrongQuiz();', '    if(k==="notes"){if(window.ENT_NOTES)window.ENT_NOTES.openIndex();return;}\n    if(k==="wrong")return wrongQuiz();')
# ไอคอนโน้ต (ปากกา) ใช้ใน NAV/แถบซ้าย/วงล้อ
m = re.search(r'\n  var I=\{', js)
assert m, 'icons'
e = js.index('};\n', m.end()) + 3
js = js[:e] + '  I.notes=\'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20h4L19 9a2.8 2.8 0 0 0-4-4L4 16v4Z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="m13.5 6.5 4 4" fill="none" stroke="currentColor" stroke-width="2"/></svg>\';\n' + js[e:]
# ต่อระบบโน้ตก่อน render แรก
js = rep(js, '\nrender();renderSync();\n};', '\nif(window.ENT_NOTES)window.ENT_NOTES.init({BANK:BANK,LEC:LEC,SETS:SETS,state:state,save:save,render:render,md:md,inline:inline,esc:esc,shortName:shortName,setLabel:setLabel,toast:function(m){try{TR.toast(m);}catch(e){}}});\nrender();renderSync();\n};')
open(os.path.join(out, 'js/drill.js'), 'w', encoding='utf-8').write(js)

# ---------- ถาม AI ----------
aiw = '\n'.join(L[i_aiw + 1:i_aiw_end]) + '\n'
aiw = rep(aiw, 'คุณเป็นติวเตอร์อายุรศาสตร์ของนักศึกษาแพทย์ปี 4 (MED421/422)', 'คุณเป็นติวเตอร์โสต ศอ นาสิกวิทยา (ENT) ของนักศึกษาแพทย์')
aiw = aiw.replace('med421-drill', 'ent-drill')
open(os.path.join(out, 'js/aiw.js'), 'w', encoding='utf-8').write('/* ' + aiw_comment.replace('<!--', '').replace('-->', '').strip() + ' */\n' + aiw)

# ---------- HTML ----------
body = '\n'.join(L[i_hdr:i_foot_end + 1]) + '\n'
body = body.replace('med421-drill', 'ent-drill')
body = rep(body, '<span class="brand-mark">MED 421/422</span>', '<span class="brand-mark">ENT</span>')
body = rep(body, '<h1>MED421 Ward Drill</h1>', '<h1>ENT Drill</h1>')
body = re.sub(r'(<h1>ENT Drill</h1>\n\s*)<p>.*?</p>', r'\1<p id="ent-sub">หู · จมูกและไซนัส · คอและกล่องเสียง · ศีรษะและคอ · ENT ฉุกเฉิน — ทำข้อสอบ ดูเฉลย แล้วจดโน้ต ไฮไลท์ และเขียนมือบนแต่ละข้อได้</p>', body, count=1, flags=re.S)
body = re.sub(r'<p class="railnote" id="yearnote".*?</p>\n', '', body, count=1, flags=re.S)
body = re.sub(r'<footer class="wrap foot">.*?</footer>', '<footer class="wrap foot">\n  <p><b>ที่มาของข้อสอบ</b> — ข้อสอบเขียนใหม่ทั้งหมดตามแนวทางเวชปฏิบัติปัจจุบัน ทุกข้อมีบรรทัด <b>Ref</b> บอกแนวทาง/ตำราที่ใช้ และผูกรหัสเกณฑ์แพทยสภา พ.ศ. 2567 (NL) ไว้ ใช้ทบทวนคู่กับตำราและอาจารย์ประจำวิชา</p>\n</footer>', body, count=1, flags=re.S)
head = '\n'.join(L[0:i_style]).replace('<title>MED421 Ward Drill</title>', '<title>ENT Drill</title>\n<meta name="claude:search" content="ENT Drill คือคลังข้อสอบโสต ศอ นาสิกวิทยาสำหรับนักศึกษาแพทย์ แบ่งเป็นหมวดหู จมูก คอ ศีรษะและคอ และ ENT ฉุกเฉิน ทำข้อสอบตัวเลือก MEQ และ OSCE ดูเฉลยภาษาไทย สุ่มชุดสอบ แล้วจดโน้ต ไฮไลท์ และเขียนมือบนแต่ละข้อพร้อมแผ่นโน้ตรายคาบ หน้าตาแบบการ์ดพาสเทลพร้อมแถบเมนูแบบแอป">')
html = (head + '\n<link rel="stylesheet" href="css/drill.css">\n<link rel="stylesheet" href="css/tr.css">\n<link rel="stylesheet" href="css/sys_colors.css">\n'
        '<link rel="stylesheet" href="css/aiw.css">\n<link rel="stylesheet" href="hl.css">\n<link rel="stylesheet" href="css/notes.css">\n\n'
        + body +
        '\n<div class="ent-load" id="entLoad" role="status">กำลังโหลดข้อสอบ…</div>\n'
        '<script src="js/drill.js"></script>\n<script src="hl.js"></script>\n<script src="js/notes.js"></script>\n'
        '<script>\n(function(){var box=document.getElementById("entLoad");\n'
        '  fetch("data/ent.json").then(function(r){if(!r.ok)throw new Error(r.status);return r.json();}).then(function(d){\n'
        '    window.ENT_START(d);if(box)box.remove();\n'
        '  }).catch(function(e){if(box)box.textContent="โหลดข้อสอบไม่สำเร็จ ลองรีเฟรชหน้านี้อีกครั้ง";try{console.error(e);}catch(x){}});\n})();\n</script>\n'
        '<script src="js/aiw.js"></script>\n</body></html>\n')
html = html.replace('<html lang="th">', '<html lang="th" data-set="ear">', 1)
open(os.path.join(out, 'index.html'), 'w', encoding='utf-8').write(html)

# ---------- hl.js / hl.css จาก MED421 learn (คีย์เครื่องแยกจาก learn) ----------
hl = open(os.path.join(learn, 'hl.js'), encoding='utf-8').read()
hl = hl.replace('"med421-learn-', '"ent-drill-note-')
hl = '/* ENT Drill: คัดลอกจาก MED421 learn hl.js (8 ธ.ค. 2569) — เปลี่ยนเฉพาะชื่อคีย์ localStorage เป็น ent-drill-note-* */\n' + hl
open(os.path.join(out, 'hl.js'), 'w', encoding='utf-8').write(hl)
open(os.path.join(out, 'hl.css'), 'w', encoding='utf-8').write(open(os.path.join(learn, 'hl.css'), encoding='utf-8').read())
print('ok')
