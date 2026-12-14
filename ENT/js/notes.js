/* ENT Drill — โน้ตต่อข้อ (ผู้ใช้ขอ 8 ธ.ค. 2569: "เพิ่ม function ของโน้ตที่อยู่ใน MED421 learn")
   ทุกข้อมีปุ่ม "โน้ต" → เปิดหน้าอ่านของข้อนั้น (โจทย์ + เฉลยเต็ม) ที่ใช้ระบบเดียวกับ MED421 learn ทั้งชุด (hl.js / hl.css):
   1. ไฮไลท์ 4 สี: ลากคลุมข้อความ แล้วแตะสี · แตะไฮไลท์เพื่อเปลี่ยนสีหรือลบ
   2. เขียนมือ (Apple Pencil / นิ้ว / เมาส์): ปุ่ม "เขียน" → โหมดเต็มจอ ปากกา ปากกาเน้น ยางลบ ตีกรอบ พิมพ์ข้อความ ย้อน
   3. แผ่นโน้ตรายคาบ: หนึ่งคาบ (E01…E17) = หนึ่งสมุด ใช้ร่วมกันทุกข้อในคาบ ตีกรอบเนื้อหาไปแปะได้
   4. โน้ตพิมพ์ต่อข้อ (ช่องพิมพ์ใต้การ์ด)
   ที่เก็บ: เครื่องนี้ ent-drill-notes-v1 (ไฮไลท์ + โน้ตพิมพ์) · บัญชี data/users/<id>/notes
   แผ่นโน้ตและเส้นเขียนมือเก็บโดย hl.js เอง (ent-drill-note-board-* + data/users/<id>/learn-boards/…) */
(function(){
"use strict";
var KEY="ent-drill-notes-v1",CAP=600000;
var NST={view:"",course:"ent",lec:null,sec:null,hl:{},ink:{},tn:{}};
var C=null,HL=null,IDX={},ORDER=[],cur=null,root=document.documentElement;
function lsGet(){try{return JSON.parse(localStorage.getItem(KEY)||"null");}catch(e){return null;}}
function normTN(o){var r={};if(o&&typeof o==="object")Object.keys(o).sort().forEach(function(k){var v=o[k];if(typeof v==="string"&&v.trim()&&k.length<60)r[k]=v.slice(0,20000);});return r;}
function normAll(o){o=o||{};var X=window.HLX;return {hl:X?X.normHL(o.hl):(o.hl||{}),ink:X?X.normInk(o.ink):(o.ink||{}),tn:normTN(o.tn)};}
(function(){var s=lsGet();if(s){var n=normAll(s);NST.hl=n.hl;NST.ink=n.ink;NST.tn=n.tn;}})();
function body(){return JSON.stringify(normAll(NST));}

/* ---------- ซิงก์บัญชี (เอกสารเดียว data/users/<id>/notes) ---------- */
var SY={ref:null,uid:"",sent:"",timer:null,busy:0,first:1,pend:false};
function keep(){try{localStorage.setItem(KEY,body());}catch(e){}}
function save(){keep();SY.pend=true;clearTimeout(SY.timer);SY.timer=setTimeout(flush,800);marks();}
function flush(){
  SY.timer=null;if(!SY.ref||SY.busy||SY.first)return;
  var c=body();if(c===SY.sent){SY.pend=false;return;}
  if(c.length>CAP){say("โน้ตเยอะเกินที่บัญชีเก็บได้ ส่วนนี้บันทึกในเครื่องนี้");return;}
  SY.busy=1;var b=JSON.parse(c);b.v=1;b.updatedAt=new Date().toISOString();
  SY.ref.set(b).then(function(){SY.busy=0;SY.sent=c;if(body()===c)SY.pend=false;else{clearTimeout(SY.timer);SY.timer=setTimeout(flush,300);}},
    function(e){SY.busy=0;var k=e&&e.code;if(k==="unavailable"||k==="resource_exhausted"){clearTimeout(SY.timer);SY.timer=setTimeout(flush,2500+Math.random()*2000);}});
}
function adopt(o){var n=normAll(o);NST.hl=n.hl;NST.ink=n.ink;NST.tn=n.tn;keep();refresh();}
function onSnap(snap){
  var d=snap.exists?snap.data():null;
  if(SY.first){
    SY.first=0;
    if(d){var c=normAll(d),X=window.HLX;SY.sent=JSON.stringify(c);
      NST.hl=X?X.mergeHL(c.hl,NST.hl):Object.assign({},c.hl,NST.hl);
      NST.ink=X?X.mergeInk(c.ink,NST.ink):Object.assign({},c.ink,NST.ink);
      NST.tn=Object.assign({},c.tn,NST.tn);keep();refresh();}
    else SY.sent="";
    flush();return;
  }
  if(SY.busy||SY.timer||SY.pend||(snap.metadata&&snap.metadata.hasPendingWrites)||!d)return;
  var s=JSON.stringify(normAll(d));if(s===body())return;SY.sent=s;adopt(d);
}
function connect(){
  if(!window.claude||typeof window.claude.use!=="function")return;
  Promise.all([window.claude.use("db"),window.claude.use("user")]).then(function(r){
    var db=r[0],user=r[1];if(!db||!user)return null;
    return user.id().then(function(uid){if(!uid)return;SY.uid=uid;SY.ref=db.doc("data/users/"+uid+"/notes");
      SY.ref.onSnapshot(onSnap,function(){});});
  }).catch(function(){});
}

/* ---------- ดัชนีข้อ ---------- */
function build(){
  IDX={};ORDER=[];
  C.SETS.forEach(function(s){var B=C.BANK[s.k];if(!B)return;
    (B.mcq||[]).concat(B.meq||[]).forEach(function(it){IDX[it.id]={it:it,set:s.k};ORDER.push(it.id);});
    (B.old||[]).forEach(function(g){(g.items||[]).forEach(function(it){IDX[it.id]={it:it,set:s.k,lec:it.lec||g.lec,lecture:it.lecture||g.lecture};ORDER.push(it.id);});});
  });
  ORDER.sort(function(a,b){var A=IDX[a],B=IDX[b],la=lecK(A),lb=lecK(B);return la<lb?-1:la>lb?1:ORDER.indexOf(a)-ORDER.indexOf(b);});
}
function lecK(e){return String(e.it.lec||e.lec||"");}
function lecName(lec){for(var i=0;i<ORDER.length;i++){var e=IDX[ORDER[i]];if(lecK(e)===lec)return e.it.lecture||e.lecture||"";}return "";}
function lecOf(lec){if(lec==null||lec==="")return null;var n=lecName(lec);return n?{lec:lec,lecture:n,title:n}:null;}
function hasNote(id){return !!((NST.hl[id]&&NST.hl[id].length)||NST.tn[id]);}

/* ---------- เนื้อหาการ์ด (ข้อความคงที่ทุกครั้ง ไฮไลท์จึงตรงตำแหน่งเดิม) ---------- */
var L5="ABCDE";
function figH(it,inl){if(!it.img||!it.img.length)return "";
  return it.img.map(function(f){return "<figure class='ntv-fig'><img src='"+String(f.src).replace(/'/g,"")+"' alt='ภาพประกอบโจทย์' loading='lazy'>"+(f.cap?"<figcaption>"+inl(f.cap)+"</figcaption>":"")+"</figure>";}).join("");}
function proseHTML(id){
  var e=IDX[id];if(!e)return null;var it=e.it,md=C.md,inl=C.inline,esc=C.esc,h="";
  if(it.choices&&it.stem){
    h+="<h3>โจทย์</h3><p>"+inl(it.stem)+"</p><ol class='ntv-ch'>"+it.choices.map(function(c,i){
      return "<li"+(i===it.answer?" class='ok'":"")+"><b>"+L5[i]+"</b> "+inl(c)+(i===it.answer?" <span class='ntv-key'>✓ เฉลย</span>":"")+"</li>";}).join("")+"</ol>";
    h+="<h3>กลไกและการตัดช้อยส์</h3>"+md(it.explain||"");
    if(it.pearl)h+="<h3>High-yield pearl</h3>"+md(it.pearl);
  }else if(it.choices&&it.q){
    h+="<h3>โจทย์</h3><p>"+inl(it.q)+"</p>"+figH(it,inl)+"<ol class='ntv-ch'>"+it.choices.map(function(c,i){
      return "<li"+(i===it.answer?" class='ok'":"")+"><b>"+L5[i]+"</b> "+inl(c)+(i===it.answer?" <span class='ntv-key'>✓ เฉลย</span>":"")+"</li>";}).join("")+"</ol>";
    if(it.note)h+="<h3>คำอธิบาย</h3>"+md(it.note);
  }else if(it.questions){
    h+="<h3>สถานการณ์</h3>"+md(String(it.vignette||"").replace(/\n/g,"\n\n"));
    it.questions.forEach(function(q){h+="<h3>"+inl(q.q)+"</h3>"+md(q.a||"");});
  }else{
    if(it.station)h+="<p><b>"+inl(it.station)+"</b></p>";
    if(it.instruction)h+="<h3>คำสั่ง</h3><p>"+inl(it.instruction)+"</p>";
    h+="<h3>แนวคำตอบ</h3>"+md(it.answer||"");
  }
  if(it.ref&&it.ref.length)h+="<h3>Ref</h3><ul>"+it.ref.map(function(r){return "<li>"+inl(r)+"</li>";}).join("")+"</ul>";
  return h;
}

/* ---------- หน้าโน้ต (overlay) ---------- */
var box=document.createElement("div");box.className="ntv";box.id="ntv";box.hidden=true;
box.setAttribute("role","dialog");box.setAttribute("aria-modal","true");box.setAttribute("aria-label","โน้ตข้อสอบ");
box.innerHTML="<div class='ntv-top'><button type='button' class='ntv-back press' data-nt='back'><span aria-hidden='true'>←</span> กลับ</button>"+
  "<div class='ntv-ttl'><b></b><small></small></div>"+
  "<div class='ntv-nav'><button type='button' class='ntv-ib press' data-nt='prev' aria-label='ข้อก่อนหน้าในคาบนี้'>‹</button><button type='button' class='ntv-ib press' data-nt='next' aria-label='ข้อถัดไปในคาบนี้'>›</button><button type='button' class='ntv-ib ntv-lst press' data-nt='index' aria-label='โน้ตของฉันทั้งหมด'>☰</button></div></div>"+
  "<div id='main' class='ntv-main'></div>";
document.body.appendChild(box);
var main=box.querySelector("#main");
var selbar=document.createElement("div");selbar.className="ntv-sel";selbar.hidden=true;
document.body.appendChild(selbar);

function say(m){try{if(C&&C.toast)C.toast(m);}catch(e){}}
function show(v){box.hidden=!v;root.classList.toggle("ntv-on",!!v);}
function sameLec(id){var e=IDX[id];if(!e)return [];var l=lecK(e);return ORDER.filter(function(x){return lecK(IDX[x])===l;});}

function open(id){
  var e=IDX[id];if(!e||!C)return;
  if(root.classList.contains("ink-focus"))return;
  cur=id;NST.view="section";NST.sec=id;NST.lec=lecK(e);NST.course="ent";
  root.setAttribute("data-set",e.set);
  var it=e.it,ttl=box.querySelector(".ntv-ttl");
  ttl.querySelector("b").textContent=it.id;
  ttl.querySelector("small").textContent=(it.topic||"")+" · Lec "+NST.lec;
  var list=sameLec(id),i=list.indexOf(id);
  box.querySelector("[data-nt='prev']").disabled=i<=0;box.querySelector("[data-nt='next']").disabled=i<0||i>=list.length-1;
  box.querySelector("[data-nt='prev']").hidden=box.querySelector("[data-nt='next']").hidden=false;
  var esc=C.esc;
  main.innerHTML="<section class='card ntv-card sys-"+esc(e.set)+"'><header class='ntv-h'><span class='ntv-chip'>"+esc(C.setLabel(e.set))+" · Lec "+esc(NST.lec)+"</span>"+
    "<span class='ntv-chip'>"+esc(it.part||"MCQ")+"</span><h2>"+esc(it.topic||it.id)+"</h2><p>"+esc(C.shortName(it.lecture||e.lecture||""))+"</p></header>"+
    "<div class='prose'>"+proseHTML(id)+"</div></section>"+
    "<section class='ntv-tn'><label for='ntvTa'><b>โน้ตพิมพ์ของข้อนี้</b><small>บันทึกอัตโนมัติ · เปิดเครื่องไหนก็เห็นถ้าเชื่อมบัญชี</small></label>"+
    "<textarea id='ntvTa' rows='4' placeholder='จดสิ่งที่พลาด คำจำง่าย ๆ หรือสิ่งที่ต้องทวนซ้ำ…'></textarea>"+
    "<p class='ntv-tip'>ลากคลุมข้อความเพื่อไฮไลท์ · กด <b>เขียน</b> มุมล่างเพื่อเขียนมือบนการ์ด · กด <b>โน้ต</b> เพื่อเปิดแผ่นโน้ตของคาบนี้ (ใช้ร่วมกันทุกข้อในคาบ)</p></section>";
  var ta=main.querySelector("#ntvTa");ta.value=NST.tn[id]||"";
  ta.addEventListener("input",function(){if(ta.value.trim())NST.tn[id]=ta.value;else delete NST.tn[id];save();});
  show(true);box.scrollTop=0;
}
function close(){
  if(root.classList.contains("ink-focus"))return;
  cur=null;NST.view="";NST.sec=null;main.innerHTML="";show(false);selbar.hidden=true;
  try{C.render();}catch(e){}
}
function refresh(){if(cur&&!box.hidden&&!root.classList.contains("ink-focus")){var y=box.scrollTop;open(cur);box.scrollTop=y;}else if(!box.hidden&&NST.view==="list")openIndex();marks();}

/* ---------- โน้ตของฉัน: ทุกคาบ ทุกข้อที่มีไฮไลท์หรือโน้ตพิมพ์ ---------- */
function openIndex(){
  if(!C)return;if(root.classList.contains("ink-focus"))return;
  cur=null;NST.view="list";NST.sec=null;
  var esc=C.esc,ttl=box.querySelector(".ntv-ttl");
  ttl.querySelector("b").textContent="โน้ตของฉัน";ttl.querySelector("small").textContent="ไฮไลท์ โน้ตพิมพ์ และแผ่นโน้ตรายคาบ";
  box.querySelector("[data-nt='prev']").hidden=box.querySelector("[data-nt='next']").hidden=true;
  var by={},lecs=[],tot=0;
  ORDER.forEach(function(id){var e=IDX[id],l=lecK(e);if(!by[l]){by[l]={set:e.set,name:e.it.lecture||e.lecture||"",ids:[],first:id};lecs.push(l);}if(hasNote(id)){by[l].ids.push(id);tot++;}});
  var h="<section class='ntv-idx'><p class='ntv-sum'>"+(tot?"มีโน้ตแล้ว <b>"+tot+"</b> ข้อ":"ยังไม่มีโน้ต — เปิดข้อไหนก็ได้แล้วกดปุ่ม <b>โน้ต</b> ที่หัวข้อ")+"</p>";
  C.SETS.forEach(function(s){
    var ls=lecs.filter(function(l){return by[l].set===s.k;});if(!ls.length)return;
    h+="<h3 class='ntv-ih sys-"+esc(s.k)+"'><i></i>"+esc(s.label)+"</h3>";
    ls.forEach(function(l){var g=by[l];
      h+="<div class='ntv-lec sys-"+esc(s.k)+"'><div class='ntv-lh'><b>Lec "+esc(l)+"</b><span>"+esc(C.shortName(g.name))+"</span>"+
        "<button type='button' class='ntv-go press' data-ntopen='"+esc(g.first)+"'>เปิดแผ่นโน้ตคาบนี้</button></div>";
      if(g.ids.length)h+="<ul>"+g.ids.map(function(id){var it=IDX[id].it,n=(NST.hl[id]||[]).length,t=NST.tn[id];
        return "<li><button type='button' class='ntv-row press' data-ntopen='"+esc(id)+"'><b>"+esc(id)+"</b><span>"+esc(it.topic||"")+"</span><small>"+
          (n?n+" ไฮไลท์":"")+(n&&t?" · ":"")+(t?"โน้ต: "+esc(t.replace(/\s+/g," ").slice(0,60))+(t.length>60?"…":""):"")+"</small></button></li>";}).join("")+"</ul>";
      h+="</div>";});
  });
  main.innerHTML=h+"</section>";show(true);box.scrollTop=0;
}

box.addEventListener("click",function(e){
  var b=e.target.closest&&e.target.closest("[data-nt],[data-ntopen]");if(!b)return;
  if(b.hasAttribute("data-ntopen"))return open(b.getAttribute("data-ntopen"));
  var a=b.getAttribute("data-nt");
  if(a==="back"){if(NST.view==="section"&&box.getAttribute("data-from")==="list"){box.removeAttribute("data-from");return openIndex();}return close();}
  if(a==="index"){box.setAttribute("data-from","");return openIndex();}
  if(a==="prev"||a==="next"){var l=sameLec(cur),i=l.indexOf(cur)+(a==="next"?1:-1);if(i>=0&&i<l.length)open(l[i]);}
});
box.addEventListener("click",function(e){var b=e.target.closest&&e.target.closest("[data-ntopen]");if(b&&NST.view==="section")box.setAttribute("data-from","list");},true);
document.addEventListener("keydown",function(e){if(e.key==="Escape"&&!box.hidden&&!root.classList.contains("ink-focus")&&!(e.target&&e.target.closest&&e.target.closest("textarea"))){e.preventDefault();close();}});

/* ---------- แถบไฮไลท์ตอนลากคลุมข้อความ (วางเหนือข้อความ · ปุ่มถาม AI อยู่ใต้ข้อความ) ---------- */
var selT=null;
function placeSel(){
  selT=null;if(!HL||box.hidden||NST.view!=="section"){selbar.hidden=true;return;}
  var ok=false;try{ok=HL.canSel();}catch(e){}
  var s=window.getSelection&&window.getSelection();
  if(!ok||!s||s.isCollapsed||!s.rangeCount){selbar.hidden=true;return;}
  var r=s.getRangeAt(0),rs=r.getClientRects(),b=rs.length?rs[0]:r.getBoundingClientRect();
  selbar.hidden=false;
  var w=selbar.offsetWidth,h=selbar.offsetHeight,vw=root.clientWidth,vh=root.clientHeight;
  var left=Math.max(8,Math.min(b.left+b.width/2-w/2,vw-w-8)),top=b.top-h-10;
  if(top<8)top=Math.min(vh-h-8,b.bottom+56);
  selbar.style.left=left+"px";selbar.style.top=top+"px";
}
document.addEventListener("selectionchange",function(){clearTimeout(selT);selT=setTimeout(placeSel,200);});
box.addEventListener("scroll",function(){if(!selbar.hidden)placeSel();},{passive:true});
selbar.addEventListener("mousedown",function(e){e.preventDefault();});
selbar.addEventListener("click",function(){setTimeout(placeSel,60);});

/* ---------- ปุ่ม "โน้ต" บนทุกข้อในหน้าข้อสอบ ---------- */
function idOf(a){var m=/^it-(.+?)(--.*)?$/.exec(a.id||"");return m&&IDX[m[1]]?m[1]:null;}
function marks(){
  var st=document.getElementById("stream");if(!st)return;
  Array.prototype.forEach.call(st.querySelectorAll("article.item"),function(a){
    var id=idOf(a);if(!id)return;
    var b=a.querySelector(":scope>.ihead>.ntv-btn,:scope .ntv-btn");
    if(!b){var hd=a.querySelector(".ihead");if(!hd)return;
      b=document.createElement("button");b.type="button";b.className="tag ntv-btn press";b.setAttribute("data-ntid",id);
      b.innerHTML="<span aria-hidden='true'>✎</span> โน้ต";hd.appendChild(b);}
    b.classList.toggle("has",hasNote(id));b.title=hasNote(id)?"มีโน้ตแล้ว — เปิดดู/แก้":"ไฮไลท์ เขียนมือ และจดโน้ตข้อนี้";
  });
}
document.addEventListener("click",function(e){var b=e.target.closest&&e.target.closest(".ntv-btn[data-ntid]");if(!b)return;e.preventDefault();e.stopPropagation();box.removeAttribute("data-from");open(b.getAttribute("data-ntid"));},true);
var mo=null;
function watch(){var st=document.getElementById("stream");if(!st||!window.MutationObserver)return;mo=new MutationObserver(function(){mo.disconnect();marks();mo.observe(st,{childList:true,subtree:true});});mo.observe(st,{childList:true,subtree:true});}

/* ---------- เริ่ม (drill.js เรียกก่อน render แรก) ---------- */
function init(ctx){
  C=ctx;build();
  if(window.HLINK_INIT){
    try{HL=window.HLINK_INIT({state:NST,save:save,lecOf:lecOf,lecHidden:function(){return false;},secHtml:proseHTML,say:say});}catch(e){HL=null;try{console.error(e);}catch(x){}}
  }
  if(HL&&HL.bar){var b=HL.bar();b.hidden=false;selbar.appendChild(b);}
  watch();connect();setTimeout(marks,0);
}
window.ENT_NOTES={init:init,open:open,openIndex:function(){box.removeAttribute("data-from");openIndex();},close:close};
})();
