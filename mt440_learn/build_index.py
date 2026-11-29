import json,glob
SETS=[("donor","Donor management","การบริหารจัดการผู้บริจาคโลหิต"),
      ("hna","HNA & plasma protein","แอนติเจนเม็ดเลือดขาวและโปรตีนในพลาสมา"),
      ("hpa","HPA","แอนติเจนและแอนติบอดีของเกล็ดเลือด"),
      ("qm","Quality management","ระบบบริหารคุณภาพในธนาคารเลือด")]
acc={"light":"#b4233c","soft":"#f9e3e7","ink":"#8a1a2e","dark":"#ff8fa3","darkSoft":"#2a141a","darkInk":"#ffb3c0"}
idx=[];nl={}
for s,label,thai in SETS:
    d=json.load(open(f"data/{s}.json",encoding="utf-8"));L=d[0]
    ns=len(L["sections"]);ni=sum(len(x["items"]) for x in L["sections"])
    nf=sum(len(x.get("figs") or {})+len(x.get("anims") or {}) for x in L["sections"])
    idx.append({"set":s,"title":f"MT440 · {L['title']} · {thai}",
      "intro":f"เรียนเนื้อหา MT440 ส่วน {L['title']} ทีละหัวข้อ รวม 1 คาบ {ns} หัวข้อ แผนภาพและภาพเคลื่อนไหว {nf} ภาพ ข้อเช็คความเข้าใจ {ni} ข้อ พร้อม MEQ และ SAQ จบแต่ละหัวข้อมีข้อสอบพร้อมเฉลยทันที",
      "howto":"**วิธีใช้** — อ่านเนื้อหาในหัวข้อให้จบ ดูแผนภาพ (กด **ปิดป้าย · ทายเอง** เพื่อทวนจากภาพ) แล้วเลื่อนลงไปตอบข้อสอบท้ายหัวข้อ ระบบจะเฉลยพร้อมคำอธิบายทันทีที่ตอบ\n\n1. ตอบครบทุกข้อแล้วหัวข้อจะถูกทำเครื่องหมายว่าเรียนจบ\n2. ข้อที่ตอบผิดรวมอยู่ในแท็บ **ทบทวนข้อที่ผิด**\n3. จบทั้งคาบแล้วลองเขียนตอบโจทย์ **MEQ** และทำสถานี **SAQ** จับเวลา\n\nข้อสอบทุกข้อเขียนใหม่จากเนื้อหาสไลด์ MT440 ไม่ได้คัดลอกข้อสอบจริง · หัวข้อย่อย **เสริมนอกสไลด์** คือความรู้ที่เพิ่มให้",
      "label":label,"thai":thai,"accent":acc,"file":f"data/{s}.json","lectureCount":1})
    nl.update(json.load(open(f"data/nl_{s}.json",encoding="utf-8")))
json.dump(idx,open("data/index.json","w",encoding="utf-8"),ensure_ascii=False,indent=1)
json.dump(nl,open("data/nl.json","w",encoding="utf-8"),ensure_ascii=False,indent=1)
print(len(idx),"sets",len(nl),"LOs")
