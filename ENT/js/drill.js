/* ENT Drill — ตัวหน้าเว็บหลัก (โครงจาก MED421 Ward Drill v40)
   index.html โหลด data/ent.json แล้วเรียก window.ENT_START(ข้อมูล) */
window.ENT_START=function(D){
"use strict";
var BANK = D.bank;
var LEC = D.lec;
var SETS = D.sets;
var NL = D.nl;
var MODES=[{k:"new",label:"ข้อสอบใหม่"},{k:"old",label:"คลังข้อสอบเก่า"},{k:"hot",label:"ออกบ่อย"},{k:"pic",label:"ข้อสอบรูป"},{k:"quiz",label:"สุ่มทำข้อสอบ"}];
var HOT_MIN=2;  /* ออกบ่อย = ref ระบุว่าเคยออกตั้งแต่กี่รุ่นขึ้นไป */
var PARTS=[{k:"MCQ",label:"MCQ"},{k:"MEQ",label:"MEQ"},{k:"OSCE/SAQ",label:"OSCE / SAQ"}];

var state={set:SETS[0].k,mode:"new",lec:"all",part:"all",answers:{},shown:{},log:{}};
try{var raw=localStorage.getItem("ent-drill-v1");if(raw){var s=JSON.parse(raw);
  if(s&&typeof s==="object"){state.answers=s.answers||{};state.shown=s.shown||{};state.log=normLog(s.log);
    if(s.set&&BANK[s.set])state.set=s.set; if(s.mode&&MODES.some(function(m){return m.k===s.mode;}))state.mode=s.mode;}}}catch(e){}
function save(){try{localStorage.setItem("ent-drill-v1",JSON.stringify(
  {answers:state.answers,shown:state.shown,log:state.log,set:state.set,mode:state.mode}));}catch(e){}if(typeof syncCheck==="function")syncCheck();}

/* ---------- บันทึกคำตอบในบัญชี (capability db + user) ----------
   data/users/<id>/drill = {answers, shown} · localStorage ยังเป็นสำเนาในเครื่อง (ใช้ตอนไม่ได้ล็อกอิน)
   SYNC.sent = สิ่งที่อยู่ในบัญชีล่าสุดที่รู้ · meta.cloud = เครื่องนี้เคยซิงก์แล้ว · meta.pend = มีของในเครื่องที่ยังไม่ได้อัปโหลด */
var MKEY="ent-drill-v1:sync";
var SYNC={mode:"local",ref:null,uid:"",busy:0,timer:null,first:1,sent:"",err:"",meta:{cloud:false,pend:false,uid:""}};
try{var mm=JSON.parse(localStorage.getItem(MKEY)||"{}");SYNC.meta.cloud=!!mm.cloud;SYNC.meta.pend=!!mm.pend;SYNC.meta.uid=typeof mm.uid==="string"?mm.uid:"";}catch(e){}
function saveMeta(){try{localStorage.setItem(MKEY,JSON.stringify(SYNC.meta));}catch(e){}}
function normA(a){var r={};if(a&&typeof a==="object")Object.keys(a).sort().forEach(function(k){var v=a[k];
  if(v&&typeof v==="object"&&typeof v.pick==="number"&&v.pick>=0&&v.pick<10&&v.pick===Math.floor(v.pick)){
    r[k]={pick:v.pick,ok:!!v.ok};if(v.auto)r[k].auto=1;}});return r;}
function normS(s){var r={};if(s&&typeof s==="object")Object.keys(s).sort().forEach(function(k){if(s[k])r[k]=1;});return r;}
function norm(o){o=o||{};return {answers:normA(o.answers),shown:normS(o.shown),log:normLog(o.log)};}
/* ประวัติการทำรายวัน {yyyy-mm-dd:[id ข้อ]} เก็บ 60 วันล่าสุด (ผู้ใช้ขอ 9 พ.ย. — หน้าแรกแบบ Teaching Round) */
function normLog(o){var r={};if(!o||typeof o!=="object")return r;
  Object.keys(o).filter(function(k){return /^\d{4}-\d{2}-\d{2}$/.test(k)&&Array.isArray(o[k]);}).sort().slice(-60).forEach(function(k){
    var a=[];o[k].forEach(function(v){if(typeof v==="string"&&v.length<60&&a.indexOf(v)<0)a.push(v);});if(a.length)r[k]=a.slice(-300);});return r;}
function mergeLog(a,b){var r={};[a||{},b||{}].forEach(function(o){Object.keys(o).forEach(function(k){r[k]=(r[k]||[]).concat(o[k].filter(function(v){return (r[k]||[]).indexOf(v)<0;}));});});return normLog(r);}
function cur(){return JSON.stringify(norm(state));}
SYNC.sent=cur();
function syncCheck(){
  if(cur()===SYNC.sent)return;
  if(!SYNC.meta.pend){SYNC.meta.pend=true;saveMeta();}
  clearTimeout(SYNC.timer);SYNC.timer=setTimeout(flush,700);
}
function flush(){
  SYNC.timer=null;
  if(SYNC.mode!=="cloud"||!SYNC.ref||SYNC.busy)return;
  var c=cur();if(c===SYNC.sent)return;
  if(c.length>600000){SYNC.err="คำตอบเยอะเกินที่บัญชีเก็บได้ ส่วนนี้บันทึกในเครื่องนี้";renderSync();return;}
  SYNC.busy=1;renderSync();
  var body=JSON.parse(c);body.v=1;body.updatedAt=new Date().toISOString();
  SYNC.ref.set(body).then(function(){
    SYNC.busy=0;SYNC.sent=c;SYNC.err="";
    if(cur()===SYNC.sent){SYNC.meta.pend=false;SYNC.meta.cloud=true;SYNC.meta.uid=SYNC.uid;saveMeta();}
    else{clearTimeout(SYNC.timer);SYNC.timer=setTimeout(flush,300);}
    renderSync();
  },function(e){
    SYNC.busy=0;var code=e&&e.code;
    if(code==="unavailable"||code==="resource_exhausted"){clearTimeout(SYNC.timer);SYNC.timer=setTimeout(flush,2500+Math.random()*2000);}
    else if(code==="revoked"){SYNC.mode="local";}
    else SYNC.err="บันทึกขึ้นบัญชีไม่ได้ ตอนนี้เก็บในเครื่องนี้";
    renderSync();
  });
}
function adopt(data){var n=norm(data);state.answers=n.answers;state.shown=n.shown;state.log=n.log;}
function merge(data){var c=norm(data),l=norm(state);
  state.answers=Object.assign({},c.answers,l.answers);state.shown=Object.assign({},c.shown,l.shown);state.log=mergeLog(c.log,l.log);}
function keep(){try{localStorage.setItem("ent-drill-v1",JSON.stringify(
  {answers:state.answers,shown:state.shown,log:state.log,set:state.set,mode:state.mode}));}catch(e){}}
function onSnap(snap){
  var data=snap.exists?snap.data():null;
  if(SYNC.first){
    SYNC.first=0;
    /* เบราว์เซอร์นี้เคยซิงก์กับบัญชีอื่น → ไม่เอาของในเครื่องไปปนกับบัญชีนี้ */
    var other=!!(SYNC.meta.uid&&SYNC.meta.uid!==SYNC.uid);
    if(!data){SYNC.sent="";if(other)adopt({});}
    else{
      SYNC.sent=JSON.stringify(norm(data));
      if(other||(SYNC.meta.cloud&&!SYNC.meta.pend))adopt(data);else merge(data);
    }
    SYNC.mode="cloud";SYNC.meta.uid=SYNC.uid;
    if(cur()===SYNC.sent){SYNC.meta.pend=false;SYNC.meta.cloud=true;}
    saveMeta();keep();flush();render();renderSync();return;
  }
  if(SYNC.busy||SYNC.timer||snap.metadata&&snap.metadata.hasPendingWrites)return;
  if(!data)return;
  var c=JSON.stringify(norm(data));
  if(c===cur())return;
  SYNC.sent=c;adopt(data);keep();render();
}
function renderSync(){
  var el=document.getElementById("lsync");if(!el)return;
  el.className="lsync"+(SYNC.mode==="cloud"&&!SYNC.err?(SYNC.busy?" busy":" cloud"):"");
  el.lastChild.textContent=SYNC.err||(SYNC.mode==="cloud"?(SYNC.busy?"กำลังบันทึก…":"บันทึกในบัญชี"):"บันทึกในเครื่องนี้");
  el.title=SYNC.mode==="cloud"?"คำตอบบันทึกในบัญชีของคุณ เปิดเครื่องไหนก็เห็นเหมือนกัน":"ยังไม่ได้เชื่อมบัญชี คำตอบเก็บในเบราว์เซอร์เครื่องนี้ (อาจหายเมื่อเปิดในแอปหรือล้างข้อมูลเบราว์เซอร์)";
}
(function connect(){
  if(!window.claude||typeof window.claude.use!=="function")return;
  Promise.all([window.claude.use("db"),window.claude.use("user")]).then(function(r){
    var db=r[0],user=r[1];if(!db||!user)return null;
    return user.id().then(function(uid){
      if(!uid)return;
      SYNC.uid=uid;SYNC.ref=db.doc("data/users/"+uid+"/drill");
      SYNC.ref.onSnapshot(onSnap,function(e){if(e&&e.code==="revoked"){SYNC.mode="local";renderSync();}});
      rvConnect(db,uid);
    });
  }).catch(function(){});
})();

/* ---------- tiny markdown ---------- */
function esc(t){return String(t).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;");}
function inline(t){
  return esc(t)
    .replace(/\*\*([^*]+)\*\*/g,"<strong>$1</strong>")
    .replace(/`([^`]+)`/g,"<code>$1</code>")
    .replace(/\*([^*\n]+)\*/g,"<em>$1</em>");
}
/* โจทย์ MEQ/OSCE: มีตาราง → เรนเดอร์ด้วย md() ไม่งั้นคงบรรทัดเดิม (pre-wrap) */
function vign(s){return /^\s*\|/m.test(s)?"<div class='vign md vmd'>"+md(s)+"</div>":"<div class='vign'>"+inline(s)+"</div>";}
function md(src){
  var lines=String(src).split("\n"),out=[],i=0;
  function flushTable(){
    var rows=[];
    while(i<lines.length && /^\s*\|/.test(lines[i])){rows.push(lines[i]);i++;}
    if(!rows.length)return;
    var cells=rows.map(function(r){
      return r.trim().replace(/^\|/,"").replace(/\|$/,"").split("|").map(function(c){return c.trim();});
    });
    var hasSep=cells.length>1 && cells[1].every(function(c){return /^:?-{2,}:?$/.test(c);});
    var head=cells[0],body=hasSep?cells.slice(2):cells.slice(1);
    var h="<div class='tablewrap'><table><thead><tr>"+head.map(function(c){return "<th>"+inline(c)+"</th>";}).join("")+"</tr></thead><tbody>";
    body.forEach(function(r){h+="<tr>"+r.map(function(c){return "<td>"+inline(c)+"</td>";}).join("")+"</tr>";});
    out.push(h+"</tbody></table></div>");
  }
  function flushList(ordered){
    var tag=ordered?"ol":"ul",items=[];
    while(i<lines.length){
      var m=ordered?lines[i].match(/^\s*\d+[.)]\s+(.*)$/):lines[i].match(/^\s*[-•]\s+(.*)$/);
      if(!m)break;
      var txt=m[1];i++;
      while(i<lines.length && /^\s{2,}\S/.test(lines[i]) && !/^\s*[-•]\s/.test(lines[i]) && !/^\s*\d+[.)]\s/.test(lines[i]) && !/^\s*\|/.test(lines[i])){
        txt+=" "+lines[i].trim();i++;
      }
      items.push("<li>"+inline(txt)+"</li>");
    }
    out.push("<"+tag+">"+items.join("")+"</"+tag+">");
  }
  var para=[];
  function flushPara(){if(para.length){out.push("<p>"+para.map(inline).join("<br>")+"</p>");para=[];}}
  while(i<lines.length){
    var L=lines[i];
    if(/^\s*\|/.test(L)){flushPara();flushTable();continue;}
    if(/^\s*[-•]\s+/.test(L)){flushPara();flushList(false);continue;}
    if(/^\s*\d+[.)]\s+/.test(L)){flushPara();flushList(true);continue;}
    if(!L.trim()){flushPara();i++;continue;}
    para.push(L.trim());i++;
  }
  flushPara();
  return out.join("");
}

/* ---------- data access ---------- */
function newItems(set){return BANK[set].mcq.concat(BANK[set].meq);}
function yrs(it){return it.years||[];}
function yearItems(set){return BANK[set].meq.filter(function(it){return yrs(it).length;});}
function hotList(set){
  var out=[];
  BANK[set].mcq.forEach(function(it){if(yrs(it).length>=HOT_MIN)out.push({kind:"mcq",it:it});});
  BANK[set].meq.forEach(function(it){if(yrs(it).length>=HOT_MIN)out.push({kind:"long",it:it});});
  BANK[set].old.forEach(function(g){g.items.forEach(function(it){
    if(yrs(it).length>=HOT_MIN)out.push({kind:it.choices?"oldc":"oldp",it:it,g:g});});});
  out.sort(function(a,b){return (yrs(b.it).length-yrs(a.it).length)||
    String(a.it.id).localeCompare(String(b.it.id));});
  return out;
}
function hotFiltered(set){
  return hotList(set).filter(function(e){
    var l=e.it.lec||(e.g&&e.g.lec);
    return state.lec==="all"||l===state.lec;});
}
function yearBadge(it){var y=yrs(it);return y.length?"<span class='tag yr'>"+
  y.map(function(x){return "MED"+x;}).join(" · ")+"</span>":"";}
function partOf(it){return it.part||"MCQ";}
/* ---------- ข้อสอบแยกปี: รวมทุกหมวดของปีเดียว ไม่แยกเรื่อง ---------- */
var YA={y:"",part:"all",src:"all"},YA_KEY="ent-drill-yearall",YA_CACHE=null,YA_STEP=60,YA_SHOW=60;
try{var ya0=JSON.parse(localStorage.getItem(YA_KEY)||"null");
  if(ya0&&typeof ya0==="object")["y","part","src"].forEach(function(f){if(typeof ya0[f]==="string")YA[f]=ya0[f];});}catch(e){}
function yaKeep(){try{localStorage.setItem(YA_KEY,JSON.stringify(YA));}catch(e){}}
function yaPart(p){p=String(p||"MCQ");return p==="MEQ"?"MEQ":(/SAQ|OSCE/i.test(p)?"SAQ":"MCQ");}
function yaAll(){
  if(YA_CACHE)return YA_CACHE;var out=[];
  SETS.forEach(function(s){var B=BANK[s.k];
    B.old.forEach(function(g){g.items.forEach(function(it){if(yrs(it).length)
      out.push({set:s.k,kind:it.choices?"oldc":"oldp",it:it,g:g,part:it.choices?"MCQ":yaPart(it.part),src:"old"});});});
    B.mcq.forEach(function(it){if(yrs(it).length)out.push({set:s.k,kind:"mcq",it:it,part:"MCQ",src:"new"});});
    B.meq.forEach(function(it){if(yrs(it).length)out.push({set:s.k,kind:"long",it:it,part:yaPart(it.part),src:"new"});});
  });
  return YA_CACHE=out;
}
function yaYears(){var c={};yaAll().forEach(function(e){yrs(e.it).forEach(function(y){c[y]=(c[y]||0)+1;});});
  return Object.keys(c).sort().reverse().map(function(y){return {y:y,n:c[y]};});}
function yaRank(e){return e.part==="MCQ"?(e.src==="old"?0:1):(e.part==="MEQ"?2:3);}
function yaOfYear(){var ys=yaYears();if(!ys.length)return [];
  if(!ys.some(function(o){return o.y===YA.y;}))YA.y=ys[0].y;
  return yaAll().filter(function(e){return yrs(e.it).map(String).indexOf(YA.y)>=0;});}
function yaList(){
  return yaOfYear().filter(function(e){return (YA.part==="all"||e.part===YA.part)&&(YA.src==="all"||e.src===YA.src);})
    .map(function(e,i){return {e:e,i:i};})
    .sort(function(a,b){return yaRank(a.e)-yaRank(b.e)||
      (a.e.src==="old"&&b.e.src==="old"?String(a.e.it.src||"").localeCompare(String(b.e.it.src||""),"th",{numeric:true}):0)||a.i-b.i;})
    .map(function(x){return x.e;});
}
function yaChips(id,opts,cur,pick){var el=document.getElementById(id);el.innerHTML="";
  opts.forEach(function(o){var b=document.createElement("button");b.type="button";b.className="chip";
    b.setAttribute("aria-pressed",String(cur===o.k));b.textContent=o.label+(o.n!=null?" · "+o.n:"");
    if(o.n===0&&cur!==o.k)b.disabled=true,b.style.opacity=".45";
    b.addEventListener("click",function(){pick(o.k);YA_SHOW=YA_STEP;yaKeep();render();window.scrollTo(0,0);});el.appendChild(b);});}
function buildYaRail(){
  var ys=yaYears(),yr=yaOfYear();
  yaChips("yayear",ys.map(function(o){return {k:o.y,label:"MED"+o.y,n:o.n};}),YA.y,function(k){YA.y=k;});
  function cnt(f){return yr.filter(f).length;}
  yaChips("yapart",[{k:"all",label:"ทั้งหมด",n:yr.length},
    {k:"MCQ",label:"MCQ",n:cnt(function(e){return e.part==="MCQ";})},
    {k:"MEQ",label:"MEQ",n:cnt(function(e){return e.part==="MEQ";})},
    {k:"SAQ",label:"OSCE / SAQ",n:cnt(function(e){return e.part==="SAQ";})}],YA.part,function(k){YA.part=k;});
  yaChips("yasrc",[{k:"all",label:"ทั้งหมด",n:yr.length},
    {k:"old",label:"ข้อสอบเก่า (เรียบเรียงจากโพย)",n:cnt(function(e){return e.src==="old";})},
    {k:"new",label:"ข้อใหม่ที่อิงข้อสอบปีนั้น",n:cnt(function(e){return e.src==="new";})}],YA.src,function(k){YA.src=k;});
  document.getElementById("yainfo").innerHTML="รวมทุกหมวดของปีที่เลือก ไม่แยกเรื่อง · ปีดึงจากช่อง ref/ที่มาของแต่ละข้อ — ข้อที่เคยออกหลายปีจะอยู่ในทุกปีนั้น · ที่มาของข้อ (รอบสอบ เลขข้อ) ขึ้นหลังตอบ · แสดงทีละ "+YA_STEP+" ข้อ";
}
function yaEl(e){var el;
  if(e.kind==="mcq")el=renderMCQ(e.it,0);
  else if(e.kind==="long")el=renderLong(e.it);
  else if(e.kind==="oldc")el=renderOldChoice(e.it,e.g);
  else{el=document.createElement("article");el.className="item";
    el.innerHTML="<div class='ihead'><span class='qno'>"+esc(e.it.id||"")+"</span></div>"+
      "<p class='q'>"+inline(e.it.q||"")+"</p><p class='a'>"+inline(e.it.a||"")+"</p><p class='src'>"+inline(e.it.src||"")+"</p>";}
  var hd=el.querySelector(".ihead");
  el.classList.add("sys-"+e.set);if(hd){var t=document.createElement("span");t.className="tag sys sys-"+e.set;t.textContent=setLabel(e.set);
    hd.insertBefore(t,hd.children[1]||null);}
  return el;
}
function renderYa(stream){
  var list=yaList();
  if(!list.length){stream.innerHTML="<p class='empty'>ไม่มีข้อในเงื่อนไขนี้ — ลองเปลี่ยน Part หรือที่มา</p>";return;}
  var head=document.createElement("div");head.className="part-head";
  head.innerHTML="<h2>ข้อสอบ MED"+esc(YA.y)+" · รวมทุกหมวด</h2><span class='meta'>"+list.length+" ข้อ</span>";
  stream.appendChild(head);
  var shown=0;
  [[0,"MCQ · คลังข้อสอบเก่า (เรียบเรียงจากโพย MED"+YA.y+")"],[1,"MCQ · ข้อใหม่ที่อิงข้อสอบ MED"+YA.y],
   [2,"MEQ"],[3,"OSCE / SAQ"]].forEach(function(g){
    var l=list.filter(function(e){return yaRank(e)===g[0];});if(!l.length||shown>=YA_SHOW)return;
    var h=document.createElement("div");h.className="part-head";
    h.innerHTML="<h2 style='font-size:16px'>"+esc(g[1])+"</h2><span class='meta'>"+l.length+" ข้อ</span>";
    stream.appendChild(h);
    l.forEach(function(e){if(shown>=YA_SHOW)return;shown++;stream.appendChild(yaEl(e));});
  });
  if(list.length>shown){var mb=document.createElement("button");mb.type="button";mb.className="ghost qzbtn";
    mb.textContent="แสดงเพิ่มอีก "+Math.min(YA_STEP,list.length-shown)+" ข้อ (เหลือ "+(list.length-shown)+" ข้อ)";
    mb.addEventListener("click",function(){var y=window.scrollY;YA_SHOW+=YA_STEP;render();window.scrollTo(0,y);});
    stream.appendChild(mb);}
}
/* ---------- ข้อสอบที่เป็นรูป: ฟิลด์ img = [{src, cap}] ---------- */
var PIC_SCOPE="all";
function hasPic(it){return !!(it&&it.img&&it.img.length);}
function picItems(scope){scope=scope||PIC_SCOPE;var out=[];
  SETS.forEach(function(s){if(scope!=="all"&&s.k!==state.set)return;
    newItems(s.k).forEach(function(it){if(hasPic(it))out.push({set:s.k,it:it});});
    BANK[s.k].old.forEach(function(g){g.items.forEach(function(it){if(hasPic(it))out.push({set:s.k,it:it,g:g,old:1});});});});
  return out;}
function figs(it){
  if(!hasPic(it))return "";
  return "<div class='qfigs'>"+it.img.map(function(f){var s=esc(f.src);
    return "<figure class='qfig'><a href='"+s+"' target='_blank' rel='noopener' title='เปิดภาพขนาดเต็ม'>"+
      "<img src='"+s+"' alt='"+esc(f.cap||"ภาพประกอบโจทย์")+"' loading='lazy'></a>"+
      (f.cap?"<figcaption>"+inline(f.cap)+"</figcaption>":"")+"</figure>";}).join("")+"</div>";
}
function buildPicRail(){
  var el=document.getElementById("picscope");el.innerHTML="";
  [{k:"all",label:"ทุกหมวด",n:picItems("all").length},{k:"set",label:"เฉพาะ "+setLabel(state.set),n:picItems("set").length}]
    .forEach(function(o){var b=document.createElement("button");b.type="button";b.className="chip";
      b.setAttribute("aria-pressed",String(PIC_SCOPE===o.k));b.textContent=o.label+" · "+o.n;
      b.addEventListener("click",function(){PIC_SCOPE=o.k;render();});el.appendChild(b);});
  document.getElementById("picinfo").innerHTML="ภาพจากโพย ENT MED29–MED34 (otoscopy, endoscopy, film/CT, audiogram, ภาพผู้ป่วย) · แตะภาพเพื่อเปิดขนาดเต็ม · ข้อเหล่านี้อยู่ในแท็บ <b>คลังข้อสอบเก่า</b> / <b>ข้อสอบใหม่</b> ของแต่ละหมวดด้วย";
}
function renderPic(stream){
  var list=picItems();
  if(!list.length){stream.innerHTML="<p class='empty'>หมวดนี้ยังไม่มีข้อสอบที่เป็นรูป — เลือก “ทุกหมวด” ที่แถบด้านข้าง</p>";return;}
  var head=document.createElement("div");head.className="part-head";
  head.innerHTML="<h2>ข้อสอบที่เป็นรูป · โพย MED29–MED34</h2><span class='meta'>"+list.length+" ข้อ</span>";
  stream.appendChild(head);
  var cur="";
  list.forEach(function(e){
    if(e.set!==cur){cur=e.set;var h=document.createElement("div");h.className="part-head";
      h.innerHTML="<h2 style='font-size:16px'>"+esc(setLabel(e.set))+"</h2><span class='meta'>"+
        list.filter(function(x){return x.set===e.set;}).length+" ข้อ</span>";stream.appendChild(h);}
    stream.appendChild(e.old?(e.it.choices?renderOldChoice(e.it,e.g):renderOldPlain(e.it)):(partOf(e.it)==="MCQ"?renderMCQ(e.it,0):renderLong(e.it)));
  });
}

function filtered(){
  var items=newItems(state.set);
  return items.filter(function(it){
    if(state.lec!=="all"&&it.lec!==state.lec)return false;
    if(state.part!=="all"&&partOf(it)!==state.part)return false;
    return true;
  });
}
function modeItems(){
  // นับตามโหมดที่กำลังดูอยู่
  if(state.mode==="year")return yearItems(state.set);
  if(state.mode==="hot")return hotList(state.set).map(function(e){
    return {lec:e.it.lec||(e.g&&e.g.lec),lecture:e.it.lecture||(e.g&&e.g.lecture)};});
  if(state.mode!=="old")return newItems(state.set);
  var out=[];
  BANK[state.set].old.forEach(function(g){
    g.items.forEach(function(it){out.push({lec:it.lec||g.lec,lecture:it.lecture||g.lecture});});
  });
  return out;
}
function lecList(){
  var seen=[],map={};
  modeItems().forEach(function(it){
    if(!map[it.lec]){map[it.lec]={lec:it.lec,name:it.lecture,n:0};seen.push(map[it.lec]);}
    map[it.lec].n++;
  });
  seen.sort(function(a,b){return Number(a.lec)-Number(b.lec);});
  return seen;
}
function shortName(full){return String(full).replace(/\s*\(.*$/,"").replace(/\s*\(AL\)/,"");}
function teacher(full){var m=String(full).match(/\(([^)]*อ\.[^)]*)\)/);return m?m[1]:"";}

/* ---------- chrome ---------- */
function buildStrip(el,opts,cur,onPick,counts){
  el.innerHTML="";
  opts.forEach(function(o){
    var b=document.createElement("button");
    b.type="button";b.className="tab";b.setAttribute("role","tab");
    b.setAttribute("aria-selected",String(o.k===cur));
    b.innerHTML=esc(o.label)+(counts&&counts[o.k]!=null?"<span class='n'>"+counts[o.k]+"</span>":"");
    b.addEventListener("click",function(){onPick(o.k);});
    el.appendChild(b);
  });
}
function buildLecs(){
  var el=document.getElementById("lecbar");el.innerHTML="";
  var all=document.createElement("button");
  all.type="button";all.className="lec";all.setAttribute("aria-pressed",String(state.lec==="all"));
  all.innerHTML="<span class='slot'>ทั้ง</span><span class='nm'>ทุกหัวข้อ</span><span class='ct'>"+modeItems().length+"</span>";
  all.addEventListener("click",function(){state.lec="all";render();});
  el.appendChild(all);
  lecList().forEach(function(L){
    var b=document.createElement("button");
    b.type="button";b.className="lec";b.setAttribute("aria-pressed",String(state.lec===L.lec));
    b.innerHTML="<span class='slot'>"+esc(L.lec)+"</span><span class='nm'>"+esc(shortName(L.name))+"</span><span class='ct'>"+L.n+"</span>";
    b.addEventListener("click",function(){state.lec=L.lec;render();});
    el.appendChild(b);
  });
}
function buildParts(){
  var el=document.getElementById("partbar");el.innerHTML="";
  var have={};newItems(state.set).forEach(function(it){have[it.part||"MCQ"]=1;});
  var opts=[{k:"all",label:"ทั้งหมด"}].concat(PARTS.filter(function(p){return have[p.k];}));
  if(opts.length<=2)return;               // มีอย่างเดียวก็ไม่ต้องโชว์แถบเลือก
  opts.forEach(function(o){
    var b=document.createElement("button");
    b.type="button";b.className="chip";b.setAttribute("aria-pressed",String(state.part===o.k));
    b.textContent=o.label;
    b.addEventListener("click",function(){state.part=o.k;render();});
    el.appendChild(b);
  });
}
function updateScore(){
  if(state.mode==="review"){rvScore();return;}
  if(state.mode==="yearall"){var yl=yaList().filter(function(e){return e.it.choices;}),yd=0,yr=0;
    yl.forEach(function(e){var a=state.answers[e.it.id];if(a){yd++;if(a.ok)yr++;}});
    var yp=yd?Math.round(yr/yd*100):0;
    document.getElementById("sc-done").textContent=yd;document.getElementById("sc-right").textContent=yr;
    var ya=document.getElementById("sc-acc");ya.textContent=yd?yp+"%":"—";ya.style.setProperty("--pct",yp);
    document.getElementById("railnote").innerHTML="<b>ข้อสอบ MED"+esc(YA.y)+"</b> MCQ ที่ทำได้ "+yl.length+" ข้อ · คะแนนด้านบนนับเฉพาะ MCQ ในตัวกรองที่เลือก · กด <b>1–5</b> เพื่อตอบข้อที่เห็นอยู่บนจอ";
    return;}
  if(state.mode==="pic"){var pl=picItems(),pd=0,pr=0;
    pl.forEach(function(e){var a=state.answers[e.it.id];if(a){pd++;if(a.ok)pr++;}});
    var pp=pd?Math.round(pr/pd*100):0;
    document.getElementById("sc-done").textContent=pd;document.getElementById("sc-right").textContent=pr;
    var pa=document.getElementById("sc-acc");pa.textContent=pd?pp+"%":"—";pa.style.setProperty("--pct",pp);
    document.getElementById("railnote").innerHTML="<b>ข้อสอบมีรูป</b> MCQ "+pl.filter(function(e){return partOf(e.it)==="MCQ";}).length+
      " ข้อ · SAQ "+pl.filter(function(e){return partOf(e.it)!=="MCQ";}).length+" สถานี · คะแนนด้านบนนับเฉพาะข้อที่มีรูป · กด <b>1–5</b> เพื่อตอบข้อที่เห็นอยู่บนจอ";
    return;}
  if(state.mode==="quiz"){var q=qScore(),qp=q.done?Math.round(q.right/q.done*100):0;
    document.getElementById("sc-done").textContent=q.done;document.getElementById("sc-right").textContent=q.right;
    var qa=document.getElementById("sc-acc");qa.textContent=q.done?qp+"%":"—";qa.style.setProperty("--pct",qp);
    document.getElementById("railnote").innerHTML="<b>สุ่มทำข้อสอบ</b> คะแนนด้านบนนับเฉพาะชุดที่สุ่มอยู่ · คำตอบนับรวมในแต่ละหมวดด้วย และบันทึกในบัญชีของคุณ";
    return;}
  var ids={},items=newItems(state.set);
  items.forEach(function(it){ids[it.id]=1;});
  var done=0,right=0;
  Object.keys(state.answers).forEach(function(k){
    if(!ids[k])return;done++;
    if(state.answers[k].ok)right++;
  });
  document.getElementById("sc-done").textContent=done;
  document.getElementById("sc-right").textContent=right;
  var pct=done?Math.round(right/done*100):0;
  var accEl=document.getElementById("sc-acc");
  accEl.textContent=done?pct+"%":"—";
  accEl.style.setProperty("--pct",pct);
  var mcqN=BANK[state.set].mcq.length;
  var meqN=BANK[state.set].meq.filter(function(x){return x.part==="MEQ";}).length;
  var osceN=BANK[state.set].meq.filter(function(x){return x.part!=="MEQ";}).length;
  var oldN=BANK[state.set].old.reduce(function(a,g){return a+g.items.length;},0);
  var bits=["<b>ชุดนี้</b> MCQ "+mcqN+" ข้อ"+(meqN?" · MEQ "+meqN+" ชุด":"")+(osceN?" · OSCE/SAQ "+osceN+" สถานี":"")];
  if(oldN)bits.push("<b>ข้อสอบเก่าที่ใช้อ้างอิง</b> "+oldN+" ข้อ จาก MED28–MED34");
  bits.push("กด <b>1–5</b> เพื่อตอบข้อที่เห็นอยู่บนจอ · ความคืบหน้าบันทึกในบัญชีของคุณ (ถ้ายังไม่ได้เชื่อมบัญชีจะเก็บในเบราว์เซอร์นี้)");
  document.getElementById("railnote").innerHTML=bits.join("<br>");
}

/* ---------- render: new items ---------- */
function pinTag(id){return "";}
function renderMCQ(it,idx,store){store=store||state.answers;
  var sec=document.createElement("article");sec.className="item";sec.id="it-"+it.id;
  var meta=LEC[it.lec]||{};
  var ans=store[it.id];
  var h="<div class='ihead'><span class='qno'>"+esc(it.id)+"</span>"+pinTag(it.id)+
    "<span class='tag'>Lec "+esc(it.lec)+" · "+esc(meta.d||"")+"</span>"+
    (meta.al?"<span class='tag al'>Active learning</span>":"")+
    (meta.w?"<span class='tag'>สัปดาห์ "+esc(String(meta.w))+"</span>":"")+
    yearBadge(it)+"</div>";
  h+="<h3 class='topic'>"+esc(it.topic)+"</h3>";
  h+="<p class='lecline'>"+esc(shortName(it.lecture))+(teacher(it.lecture)?" · "+esc(teacher(it.lecture)):"")+"</p>";
  h+="<p class='stem'>"+inline(it.stem)+"</p>";
  h+=figs(it);
  sec.innerHTML=h;
  var wrap=document.createElement("div");wrap.className="choices";
  it.choices.forEach(function(c,ci){
    var b=document.createElement("button");
    b.type="button";b.className="choice";
    b.innerHTML="<span class='ltr'>"+"ABCDE"[ci]+"</span><span>"+inline(c)+"</span>";
    if(ans){
      b.disabled=true;
      if(ci===it.answer)b.classList.add("is-ok");
      else if(ci===ans.pick)b.classList.add("is-miss");
      else b.classList.add("is-dim");
    }else{
      b.addEventListener("click",function(){
        store[it.id]=state.answers[it.id]={pick:ci,ok:ci===it.answer};if(store===quiz.ans)qSave();if(rqIsStore(store))rqKeep();save();render();
        var n=document.getElementById("it-"+it.id);if(n)n.scrollIntoView({block:"nearest"});
      });
    }
    wrap.appendChild(b);
  });
  sec.appendChild(wrap);
  if(ans){
    var v=document.createElement("p");
    v.className="verdict "+(ans.ok?"ok":"miss");
    v.innerHTML="<span class='dot'></span>"+(ans.ok?"ถูกต้อง":"ยังไม่ใช่ — คำตอบคือข้อ "+"ABCDE"[it.answer]);
    sec.appendChild(v);
    var p=document.createElement("div");p.className="panel";
    p.innerHTML="<h4>กลไกและการตัดช้อยส์</h4><div class='md'>"+md(it.explain)+"</div>"+
      (it.pearl?"<div class='pearl'><h4>High-yield pearl</h4><div class='md'>"+md(it.pearl)+"</div></div>":"")+
      "<div class='refs'><h4>Ref — แนวทางเวชปฏิบัติ / ตำราอ้างอิง</h4><ul>"+
      (it.ref||[]).map(function(r){return "<li>"+inline(r)+"</li>";}).join("")+"</ul></div>"+
      nlBlock(it);
    sec.appendChild(p);
  }
  return sec;
}
function nlBlock(it){
  if(!it.nl||!it.nl.length)return "";
  var chips=it.nl.map(function(c){return "<span class='nlchip'>NL "+esc(c)+"</span>";}).join("");
  var lis=it.nl.map(function(c){
    var e=NL[c];
    if(!e)return "<li><b>NL "+esc(c)+"</b> — ไม่พบในดัชนีอ้างอิง</li>";
    return "<li><b>NL "+esc(c)+"</b> "+esc(e.title)+
      (e.group?" <i>(กลุ่มที่ "+esc(e.group)+")</i>":"")+
      "<br>"+esc(e.section)+(e.page?" · หน้า "+esc(String(e.page)):"")+"</li>";
  }).join("");
  return "<div class='nlrefs'><h4>เกณฑ์แพทยสภา พ.ศ. 2567 (NL)</h4>"+
    "<div class='nlchips'>"+chips+"</div><ul class='nllist'>"+lis+"</ul></div>";
}
function renderLong(it){
  var sec=document.createElement("article");sec.className="item";sec.id="it-"+it.id;
  var meta=LEC[it.lec]||{};
  var h="<div class='ihead'><span class='qno'>"+esc(it.id)+"</span>"+
    "<span class='tag'>Lec "+esc(it.lec)+" · "+esc(meta.d||"")+"</span>"+
    "<span class='tag'>"+esc(it.part)+"</span>"+yearBadge(it)+"</div>";
  h+="<h3 class='topic'>"+esc(it.topic)+"</h3>";
  h+="<p class='lecline'>"+esc(shortName(it.lecture))+(teacher(it.lecture)?" · "+esc(teacher(it.lecture)):"")+"</p>";
  if(it.station)h+="<p class='station'>"+esc(it.station)+"</p>";
  if(it.vignette)h+=vign(it.vignette);
  if(it.instruction)h+=vign(it.instruction);
  h+=figs(it);
  sec.innerHTML=h;
  var qs=it.questions||[{q:"แนวคำตอบ / เกณฑ์การให้คะแนน",a:it.answer}];
  qs.forEach(function(q,qi){
    var key=it.id+"#"+qi;
    var d=document.createElement("section");d.className="subq";
    d.innerHTML="<p class='qtext'>"+inline(q.q)+"</p>";
    if(state.shown[key]){
      var p=document.createElement("div");p.className="panel";
      p.innerHTML="<h4>แนวคำตอบ</h4><div class='md'>"+md(q.a)+"</div>";
      d.appendChild(p);
    }else{
      var b=document.createElement("button");
      b.type="button";b.className="reveal";b.textContent="ดูแนวคำตอบ";
      b.addEventListener("click",function(){state.shown[key]=1;save();render();
        var n=document.getElementById("it-"+it.id);if(n)n.scrollIntoView({block:"nearest"});});
      d.appendChild(b);
    }
    sec.appendChild(d);
  });
  if((it.ref&&it.ref.length)||(it.nl&&it.nl.length)){
    var r=document.createElement("div");r.className="panel";
    r.innerHTML=(it.ref&&it.ref.length?"<h4>Ref — แนวทางเวชปฏิบัติ / ตำราอ้างอิง</h4><div class='refs'><ul>"+
      it.ref.map(function(x){return "<li>"+inline(x)+"</li>";}).join("")+"</ul></div>":"")+nlBlock(it);
    sec.appendChild(r);
  }
  return sec;
}
function renderNew(stream){
  var items=filtered();
  if(!items.length){stream.innerHTML="<p class='empty'>ไม่มีข้อในเงื่อนไขนี้ — ลองเลือกหัวข้ออื่น</p>";return;}
  var groups=[["MCQ","Part 1 · MCQ (เลือกคำตอบที่ถูกที่สุด 1 ข้อ)"],
              ["MEQ","Part 2 · MEQ (ข้อเขียนเคสต่อเนื่อง)"],
              ["OSCE/SAQ","Part 3 · OSCE / SAQ (สถานีละ 5 นาที)"]];
  groups.forEach(function(g){
    var list=items.filter(function(it){return partOf(it)===g[0];});
    if(!list.length)return;
    var head=document.createElement("div");head.className="part-head";
    head.innerHTML="<h2>"+esc(g[1])+"</h2><span class='meta'>"+list.length+" ข้อ</span>";
    stream.appendChild(head);
    list.forEach(function(it,i){
      stream.appendChild(g[0]==="MCQ"?renderMCQ(it,i):renderLong(it));
    });
  });
}

/* ---------- render: MEQ/OSCE แยกตามปี ---------- */
function renderYear(stream){
  var items=yearItems(state.set).filter(function(it){return state.lec==="all"||it.lec===state.lec;});
  var noyear=BANK[state.set].meq.filter(function(it){return !yrs(it).length&&(state.lec==="all"||it.lec===state.lec);});
  if(!items.length&&!noyear.length){
    stream.innerHTML="<p class='empty'>ชุดนี้ยังไม่มี MEQ/OSCE ที่ระบุปีที่ออก</p>";return;}
  var by={};
  items.forEach(function(it){yrs(it).forEach(function(y){(by[y]=by[y]||[]).push(it);});});
  Object.keys(by).sort().reverse().forEach(function(y){
    var list=by[y];
    var head=document.createElement("div");head.className="part-head";
    head.innerHTML="<h2>MED"+esc(y)+"</h2><span class='meta'>"+list.length+" ข้อ</span>";
    stream.appendChild(head);
    list.forEach(function(it){stream.appendChild(renderLong(it));});
  });
  if(noyear.length){
    var h=document.createElement("div");h.className="part-head";
    h.innerHTML="<h2>ยังไม่ระบุปีที่ออก</h2><span class='meta'>"+noyear.length+" ข้อ</span>";
    stream.appendChild(h);
    noyear.forEach(function(it){stream.appendChild(renderLong(it));});
  }
}

/* ---------- render: ชุดออกบ่อย ---------- */
function renderHot(stream){
  var list=hotFiltered(state.set);
  if(!list.length){
    stream.innerHTML="<p class='empty'>ชุดนี้ยังไม่มีข้อที่ ref ระบุว่าเคยออกตั้งแต่ "+HOT_MIN+" รุ่นขึ้นไป</p>";return;}
  var head=document.createElement("div");head.className="part-head";
  head.innerHTML="<h2>ออกซ้ำตั้งแต่ "+HOT_MIN+" รุ่นขึ้นไป</h2><span class='meta'>"+list.length+" ข้อ</span>";
  stream.appendChild(head);
  list.forEach(function(e){
    if(e.kind==="mcq"){stream.appendChild(renderMCQ(e.it,0));return;}
    if(e.kind==="long"){stream.appendChild(renderLong(e.it));return;}
    if(e.kind==="oldc"){stream.appendChild(renderOldChoice(e.it,e.g));return;}
    var d=document.createElement("article");d.className="item";
    d.innerHTML="<div class='ihead'><span class='qno'>"+esc(e.it.id||"")+"</span>"+
      yearBadge(e.it)+"<span class='tag'>"+esc(e.it.part||"")+"</span></div>"+
      "<p class='q'>"+inline(e.it.q)+"</p><p class='a'>"+inline(e.it.a)+"</p>"+
      "<p class='src'>"+inline(e.it.src||"")+"</p>";
    stream.appendChild(d);
  });
}

/* ---------- render: old bank ---------- */
function renderOldChoice(it,g,store){store=store||state.answers;
  var sec=document.createElement("article");sec.className="item olditem-mcq";sec.id="it-"+it.id;
  var meta=LEC[it.lec||g.lec]||{};
  var ans=store[it.id];
  var h="<div class='ihead'><span class='qno'>"+esc(it.id)+"</span>"+pinTag(it.id)+
    "<span class='tag old'>ข้อสอบเก่า</span>"+
    "<span class='tag'>Lec "+esc(it.lec||g.lec)+" · "+esc(meta.d||"")+"</span></div>";
  h+="<p class='stem'>"+inline(it.q)+"</p>"+figs(it);
  sec.innerHTML=h;
  var wrap=document.createElement("div");wrap.className="choices";
  it.choices.forEach(function(c,ci){
    var b=document.createElement("button");
    b.type="button";b.className="choice";
    b.innerHTML="<span class='ltr'>"+"ABCDE"[ci]+"</span><span>"+inline(c)+"</span>";
    if(ans){
      b.disabled=true;
      if(ci===it.answer)b.classList.add("is-ok");
      else if(ci===ans.pick)b.classList.add("is-miss");
      else b.classList.add("is-dim");
    }else{
      b.addEventListener("click",function(){
        store[it.id]=state.answers[it.id]={pick:ci,ok:ci===it.answer};if(store===quiz.ans)qSave();if(rqIsStore(store))rqKeep();save();render();
        var n=document.getElementById("it-"+it.id);if(n)n.scrollIntoView({block:"nearest"});
      });
    }
    wrap.appendChild(b);
  });
  sec.appendChild(wrap);
  if(ans){
    var v=document.createElement("p");
    v.className="verdict "+(ans.ok?"ok":"miss");
    v.innerHTML="<span class='dot'></span>"+(ans.ok?"ถูกต้อง":"ยังไม่ใช่ — คำตอบคือข้อ "+"ABCDE"[it.answer]);
    sec.appendChild(v);
    var p=document.createElement("div");p.className="panel";
    p.innerHTML="<h4>เฉลยและกลไก</h4><div class='md'>"+md(it.note||"")+"</div>"+
      (it.src?"<div class='refs'><h4>ที่มา</h4><ul><li>"+inline(it.src)+"</li></ul></div>":"")+
      nlBlock(it);
    sec.appendChild(p);
  }
  return sec;
}
function renderOldPlain(it){
  var d=document.createElement("div");d.className="olditem";
  d.innerHTML="<span class='pt'>"+esc(it.part)+"</span><div><p class='q'>"+inline(it.q)+"</p>"+figs(it)+
    "<p class='a'>"+inline(it.a)+"</p><p class='src'>"+inline(it.src)+"</p></div>";
  return d;}
function renderOld(stream){
  var groups=BANK[state.set].old.filter(function(g){return state.lec==="all"||g.lec===state.lec;});
  var head=document.createElement("div");head.className="part-head";
  var total=groups.reduce(function(a,g){return a+g.items.length;},0);
  var hasChoices=groups.some(function(g){return g.items.length&&g.items[0].choices;});
  head.innerHTML="<h2>ข้อสอบเก่าที่สกัดได้ (MED28–MED34)</h2><span class='meta'>"+total+" ข้อ</span>";
  stream.appendChild(head);
  if(hasChoices){
    var n=document.createElement("p");n.className="oldnote wide";
    n.textContent="ข้อสอบเก่าชุดนี้ถูกเรียบเรียงเป็นตัวเลือก 5 ข้อพร้อมเฉลย — กดเลือกคำตอบได้เหมือนข้อสอบใหม่";
    stream.appendChild(n);
  }
  groups.forEach(function(g){
    var meta=LEC[g.lec]||{};
    var sec=document.createElement("section");sec.className="oldgrp";
    sec.innerHTML="<h3><span class='qno'>Lec "+esc(g.lec)+"</span>"+esc(shortName(g.lecture))+
      "<span class='tag'>"+esc(meta.d||"")+"</span><span class='tag'>"+g.items.length+" ข้อ</span></h3>"+
      (g.count_note?"<p class='oldnote'>"+esc(g.count_note)+"</p>":"");
    g.items.forEach(function(it){
      if(it.choices){ sec.appendChild(renderOldChoice(it,g)); return; }
      sec.appendChild(renderOldPlain(it));
    });
    stream.appendChild(sec);
  });
}

/* ---------- main render ---------- */
function render(){
  document.documentElement.setAttribute("data-set",state.set);
  var counts={};SETS.forEach(function(s){counts[s.k]=newItems(s.k).length||BANK[s.k].old.reduce(function(a,g){return a+g.items.length;},0);});
  if(state.mode==="new"&&!newItems(state.set).length&&BANK[state.set].old.length)state.mode="old";
  buildStrip(document.getElementById("setbar"),SETS,state.set,function(k){
    if(k===state.set&&state.mode!=="review"&&state.mode!=="yearall")return;if(state.mode==="review"||state.mode==="yearall")state.mode="new";state.set=k;state.lec="all";save();render();
  },counts);
  var mcounts={new:newItems(state.set).length,
    old:BANK[state.set].old.reduce(function(a,g){return a+g.items.length;},0),
    year:yearItems(state.set).length,
    hot:hotList(state.set).length,
    pic:picItems("all").length,
    yearall:yaAll().length,
    review:rvUnits().length};
  if(!mcounts[state.mode]&&state.mode!=="quiz"&&state.mode!=="review"){state.mode="new";save();}
  // ชุดที่ไม่มีคลังข้อสอบเก่า (เช่น Mock) ให้ซ่อนแท็บคลังเก่าไปเลย
  buildStrip(document.getElementById("modebar"),
    MODES.filter(function(m){return m.k==="new"||m.k==="quiz"||m.k==="review"||mcounts[m.k]>0;}),state.mode,function(k){
    state.mode=k;save();render();
  },mcounts);
  buildLecs();buildParts();
  document.getElementById("partblock").style.display=
    (state.mode==="new"&&document.getElementById("partbar").children.length)?"":"none";
  document.getElementById("yearnote").style.display=(state.mode==="year"||state.mode==="hot")?"":"none";
  var oldHasCh=BANK[state.set].old.some(function(g){return g.items.length&&g.items[0].choices;});
  var qz=state.mode==="quiz",rv=state.mode==="review",pc=state.mode==="pic",ym=state.mode==="yearall";
  document.getElementById("lecbar").parentNode.style.display=(qz||rv||pc||ym)?"none":"";
  document.getElementById("yablock").style.display=ym?"":"none";
  if(ym)buildYaRail();
  document.getElementById("picblock").style.display=pc?"":"none";
  if(pc)buildPicRail();
  document.getElementById("quizblock").style.display=qz?"":"none";
  document.getElementById("rvblock").style.display=rv?"":"none";
  if(rv)document.getElementById("partblock").style.display="none";
  if(qz)buildQuizRail();
  if(rv)buildRvRail();
  var showBtns=!qz&&(rv||pc||ym||(state.mode==="new")||oldHasCh||state.mode==="hot"||state.mode==="year");
  document.getElementById("btn-reveal").style.display=showBtns?"":"none";
  document.getElementById("btn-reset").style.display=showBtns?"":"none";
  updateScore();
  var stream=document.getElementById("stream");stream.innerHTML="";
  if(qz)renderQuiz(stream);
  else if(rv)renderReview(stream);
  else if(state.mode==="new")renderNew(stream);
  else if(state.mode==="year")renderYear(stream);
  else if(state.mode==="hot")renderHot(stream);
  else if(pc)renderPic(stream);
  else if(ym)renderYa(stream);
  else renderOld(stream);
}


/* ---------- สุ่มทำข้อสอบ (โหมด quiz) ----------
   สุ่มจาก MCQ ใหม่ + ข้อสอบเก่าที่มีตัวเลือก · ขอบเขตหมวดนี้/ทุกหมวด · ทุกข้อ/ยังไม่เคยทำ/เคยตอบผิด
   คำตอบในชุดสุ่มเก็บใน quiz.ans (ชุดใหม่เริ่มสะอาด) และเขียนทับ state.answers ด้วย → ซิงก์เข้าบัญชีตามปกติ
   รายการข้อของชุดสุ่มเก็บในเครื่อง (ent-drill-quiz) */
var QZ_SCOPE=[{k:"set",label:"หมวดนี้ทุกคาบ"},{k:"all",label:"ทุกหมวด"},{k:"per",label:"หมวดละ 5 ข้อ (ไม่รวม Mock NL)"}];
var QZ_PER=5,QZ_SKIP={mock:1};
var QZ_PRIO=[{k:"old",label:"คลังข้อสอบเก่าก่อน"},{k:"mix",label:"คละเก่ากับใหม่"}];
var QZ_NS=[10,20,50,100];
var QZ_POOL=[{k:"any",label:"ทุกข้อ"},{k:"fresh",label:"ยังไม่เคยทำ"},{k:"wrong",label:"เคยตอบผิด"}];
var QKEY="ent-drill-quiz";
var quiz={scope:"set",n:20,pool:"any",prio:"old",ids:[],ans:{},set:"",from:""};
try{var qr=JSON.parse(localStorage.getItem(QKEY)||"null");if(qr&&typeof qr==="object"){
  if(qr.scope==="set"||qr.scope==="all"||qr.scope==="per")quiz.scope=qr.scope;
  if(QZ_NS.indexOf(qr.n)>=0)quiz.n=qr.n;
  if(qr.pool==="any"||qr.pool==="fresh"||qr.pool==="wrong")quiz.pool=qr.pool;
  if(qr.prio==="old"||qr.prio==="mix")quiz.prio=qr.prio;
  if(Array.isArray(qr.ids))quiz.ids=qr.ids.filter(function(x){return typeof x==="string";});
  quiz.ans=normA(qr.ans);quiz.set=String(qr.set||"");quiz.from=String(qr.from||"");}}catch(e){}
function qSave(){try{localStorage.setItem(QKEY,JSON.stringify(quiz));}catch(e){}}
var QIDX=null;
function qIndex(){
  if(QIDX)return QIDX;QIDX={};
  SETS.forEach(function(s){var B=BANK[s.k];if(!B)return;
    B.mcq.forEach(function(it){QIDX[it.id]={it:it,set:s.k,kind:"mcq"};});
    B.old.forEach(function(g){g.items.forEach(function(it){if(it.choices&&!QIDX[it.id])QIDX[it.id]={it:it,set:s.k,kind:"old",g:g};});});
  });
  return QIDX;
}
function setLabel(k){var s=SETS.filter(function(x){return x.k===k;})[0];return s?s.label:k;}
function qPool(){
  var idx=qIndex();
  return Object.keys(idx).filter(function(id){
    var e=idx[id];if(quiz.scope==="set"&&e.set!==state.set)return false;
    if(quiz.scope==="per"&&QZ_SKIP[e.set])return false;
    var a=state.answers[id];
    if(quiz.pool==="fresh")return !a;
    if(quiz.pool==="wrong")return !!(a&&!a.ok&&!a.auto);
    return true;
  });
}
function qShuffle(a){for(var i=a.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1)),t=a[i];a[i]=a[j];a[j]=t;}return a;}
function qPick(ids,n){var idx=qIndex();if(quiz.prio!=="old")return qShuffle(ids.slice()).slice(0,n);
  var o=[],w=[];ids.forEach(function(id){(idx[id].kind==="old"?o:w).push(id);});
  o=qShuffle(o).slice(0,n);return o.concat(qShuffle(w).slice(0,n-o.length));}
function qPerSet(){var idx=qIndex(),by={};qPool().forEach(function(id){var s=idx[id].set;(by[s]=by[s]||[]).push(id);});
  var out=[];SETS.forEach(function(s){if(by[s.k])out=out.concat(qPick(by[s.k],QZ_PER));});return out;}
function qWant(){return quiz.scope==="per"?qPerSet().length:Math.min(quiz.n,qPool().length);}
function qDraw(ids){
  quiz.ids=ids||(quiz.scope==="per"?qPerSet():qPick(qPool(),quiz.n));quiz.ans={};quiz.set=state.set;
  quiz.from=ids?"ข้อที่ผิดจากชุดก่อน":(quiz.scope==="per"?"หมวดละ "+QZ_PER+" ข้อ (ไม่รวม Mock NL)":quiz.scope==="all"?"ทุกหมวด":setLabel(state.set))+" · "+QZ_POOL.filter(function(p){return p.k===quiz.pool;})[0].label+(quiz.prio==="old"?" · คลังข้อสอบเก่าก่อน":"");
  qSave();render();window.scrollTo({top:0});
}
function qItems(){var idx=qIndex();return quiz.ids.filter(function(id){return idx[id];}).map(function(id){return idx[id];});}
function qChips(id,opts,cur,pick){
  var el=document.getElementById(id);el.innerHTML="";
  opts.forEach(function(o){
    var b=document.createElement("button");b.type="button";b.className="chip";
    b.setAttribute("aria-pressed",String(o.k===cur));b.textContent=o.label;
    b.addEventListener("click",function(){pick(o.k);qSave();render();});
    el.appendChild(b);
  });
}
function buildQuizRail(){
  qChips("qzscope",QZ_SCOPE,quiz.scope,function(k){quiz.scope=k;});
  qChips("qzn",QZ_NS.map(function(n){return {k:n,label:n+" ข้อ"};}),quiz.n,function(k){quiz.n=k;});
  qChips("qzpool",QZ_POOL,quiz.pool,function(k){quiz.pool=k;});
  qChips("qzprio",QZ_PRIO,quiz.prio,function(k){quiz.prio=k;});
  var n=qPool().length,per=quiz.scope==="per",qn=document.getElementById("qzn");
  qn.style.display=per?"none":"";if(qn.previousElementSibling)qn.previousElementSibling.style.display=per?"none":"";
  if(per){var w=qWant(),k=0,idx=qIndex(),seen={};qPool().forEach(function(id){if(!seen[idx[id].set]){seen[idx[id].set]=1;k++;}});
    document.getElementById("qzinfo").textContent="จะได้ "+w+" ข้อ จาก "+k+" หมวด ("+QZ_PER+" ข้อต่อหมวด เรียงตามหมวด) · ไม่รวม Mock NL";}
  else document.getElementById("qzinfo").textContent="มีให้สุ่ม "+n+" ข้อ"+(n<quiz.n&&n?" (น้อยกว่าที่เลือก จะได้ "+n+" ข้อ)":"");
  document.getElementById("btn-qdraw").disabled=!n;
}
function qScore(){
  var its=qItems(),done=0,right=0;
  its.forEach(function(e){var a=quiz.ans[e.it.id];if(a){done++;if(a.ok)right++;}});
  return {n:its.length,done:done,right:right};
}
function renderQuiz(stream){
  var its=qItems(),sc=qScore();
  var head=document.createElement("div");head.className="part-head";
  head.innerHTML="<h2>สุ่มทำข้อสอบ</h2><span class='meta'>"+(its.length?"ทำแล้ว "+sc.done+"/"+sc.n:"ยังไม่ได้สุ่ม")+"</span>";
  stream.appendChild(head);
  if(!its.length){
    var pool=qPool().length,c=document.createElement("section");c.className="item qzcard";
    c.innerHTML="<h3 class='topic'>สุ่มข้อสอบมาทำเป็นชุด</h3>"+
      "<p class='stem'>สุ่มจาก MCQ ใหม่และข้อสอบเก่าที่มีตัวเลือก คละทุกคาบ"+(quiz.scope==="per"?" หมวดละ "+QZ_PER+" ข้อ ทุกหมวดยกเว้น Mock NL":quiz.scope==="all"?" ทุกหมวด":" ของ "+esc(setLabel(state.set)))+
      " · ตั้งขอบเขต จำนวนข้อ และเลือกเฉพาะข้อที่ยังไม่เคยทำหรือเคยตอบผิดได้ที่แถบด้านข้าง</p>"+
      (pool?"":"<p class='lecline'>ไม่มีข้อในเงื่อนไขนี้ — ลองเปลี่ยนเป็น “ทุกข้อ” หรือ “ทุกหมวด”</p>");
    var b=document.createElement("button");b.type="button";b.className="reveal qzgo";
    b.textContent="เริ่มสุ่ม "+qWant()+" ข้อ";b.disabled=!pool;
    b.addEventListener("click",function(){qDraw();});
    c.appendChild(b);stream.appendChild(c);return;
  }
  var info=document.createElement("p");info.className="oldnote wide";
  info.textContent="ชุดนี้: "+quiz.from+" · "+sc.n+" ข้อ · ตอบแล้วเฉลยทันที กด 1–5 เพื่อตอบข้อที่เห็นอยู่บนจอ";
  stream.appendChild(info);
  its.forEach(function(e,i){
    var el=e.kind==="mcq"?renderMCQ(e.it,i,quiz.ans):renderOldChoice(e.it,e.g,quiz.ans);
    var ih=el.querySelector(".ihead");
    if(ih)ih.insertAdjacentHTML("afterbegin","<span class='tag qzno'>ข้อ "+(i+1)+"/"+sc.n+"</span>"+
      (quiz.scope!=="set"||e.set!==state.set?"<span class='tag'>"+esc(setLabel(e.set))+"</span>":"")+(e.kind==="mcq"?"<span class='tag'>ข้อใหม่</span>":""));
    stream.appendChild(el);
  });
  if(sc.done===sc.n){
    var pct=Math.round(sc.right*100/sc.n),s=document.createElement("section");s.className="item qzcard";
    var by={},wrong=[];
    its.forEach(function(e){var a=quiz.ans[e.it.id];by[e.set]=by[e.set]||{n:0,r:0};by[e.set].n++;if(a.ok)by[e.set].r++;else wrong.push(e.it.id);});
    var rows=Object.keys(by).map(function(k){return "<li><b>"+esc(setLabel(k))+"</b> "+by[k].r+"/"+by[k].n+"</li>";}).join("");
    s.innerHTML="<h3 class='topic'>สรุปชุดนี้: ถูก "+sc.right+"/"+sc.n+" ข้อ ("+pct+"%)</h3>"+
      (Object.keys(by).length>1?"<ul class='qzby'>"+rows+"</ul>":"");
    var acts=document.createElement("div");acts.className="railacts qzacts";
    var b1=document.createElement("button");b1.type="button";b1.className="reveal";b1.textContent="สุ่มชุดใหม่";
    b1.addEventListener("click",function(){qDraw();});acts.appendChild(b1);
    if(wrong.length){var b2=document.createElement("button");b2.type="button";b2.className="reveal";
      b2.textContent="ทำข้อที่ผิดอีกรอบ ("+wrong.length+")";b2.addEventListener("click",function(){qDraw(qShuffle(wrong.slice()));});acts.appendChild(b2);}
    s.appendChild(acts);stream.appendChild(s);
  }
}
document.getElementById("btn-qdraw").addEventListener("click",function(){qDraw();});

/* ---------- คาบที่ทวนแล้ว (โหมด review) ----------
   การทวนมาจาก Lecture Dashboard: {reviews:{<id คาบ>:["YYYY-MM-DD",…]}, at, src}
   ซิงก์อัตโนมัติ (งานตั้งเวลาเขียน data/users/<id>/drill-reviewed) หรือลิงก์ #review~y2026~<MMDDHHMM>.<MMDD>…
   ใช้ชุดที่ at ใหม่กว่า · เก็บสำเนาใน localStorage ent-drill-reviewed
   ข้อของคาบ = คลังเก่า + MCQ ใหม่ + MEQ/OSCE ของ lec นั้น · แยกตามวันที่ทวน → ปีที่ออก (years) → MCQ / MEQ / SAQ·OSCE
   ส่วนของข้อสอบในปีนั้นอ่านจาก src/ref ช่วงที่ตามหลัง MEDxx (ไม่ระบุ = MCQ) · ข้อที่ไม่มีปี = ข้อฝึกเพิ่ม (x) */
var DASH="https://claude.ai/artifact/8ir2xCgMKC7Fn4MiE2a5AV";
var RVKEY="ent-drill-reviewed";
/* งานตั้งเวลา (sync_reviews) เขียนทับบรรทัดถัดไปด้วยการทวนล่าสุดจาก dashboard — ใช้เฉพาะเมื่อผู้ดูคือเจ้าของ (u) */
var RV_SEED={"u":"u_XAAxq8SZLIk1jxLoXijTkA","at":"2026-11-09T07:08:06.902Z","reviews":{"2026-09-15-0900":["2026-11-02"],"2026-09-15-1400":["2026-10-13"],"2026-09-18-1400":["2026-10-20"],"2026-09-22-1300":["2026-10-14"],"2026-09-24-1300":["2026-11-09"],"2026-09-24-1500":["2026-11-08"],"2026-09-28-1300":["2026-10-14"],"2026-10-01-1300":["2026-10-31"],"2026-10-06-1000":["2026-10-16"],"2026-10-12-1000":["2026-10-13"],"2026-10-14-1030":["2026-10-14"],"2026-10-19-1300":["2026-10-19"],"2026-10-21-1300":["2026-10-25"],"2026-10-30-1300":["2026-10-31"],"2026-11-02-1300":["2026-11-02"],"2026-11-09-0800":["2026-11-09"]}};
/* id คาบใน dashboard → [hash drill, ชื่อคาบ, อาจารย์] (จาก LECS ของ dashboard ตอนแพตช์) */
var DLECS={};   /* ENT: ไม่มี dashboard รายคาบ — โหมดคาบที่ทวนปิดไว้ */
var RV_PARTS=[{k:"MCQ",label:"MCQ"},{k:"MEQ",label:"MEQ"},{k:"SAQ",label:"SAQ / OSCE"}];
var RV={rev:{},at:"",src:"",day:"all",lec:"all",part:"all",year:"all",list:0};
var RVS={ref:null,busy:0,sent:""};
var RV_M=["ม.ค.","ก.พ.","มี.ค.","เม.ย.","พ.ค.","มิ.ย.","ก.ค.","ส.ค.","ก.ย.","ต.ค.","พ.ย.","ธ.ค."];
var RV_D=["อาทิตย์","จันทร์","อังคาร","พุธ","พฤหัสฯ","ศุกร์","เสาร์"];
var RV_TODAY=new Date(Date.now()+7*3600e3).toISOString().slice(0,10);
function rvDate(d,long){var p=d.split("-"),x=new Date(Date.UTC(+p[0],+p[1]-1,+p[2]));
  return (long?RV_D[x.getUTCDay()]+" ":"")+x.getUTCDate()+" "+RV_M[x.getUTCMonth()];}
function rvAgo(d){var p=d.split("-"),q=RV_TODAY.split("-");
  var n=Math.round((Date.UTC(+q[0],+q[1]-1,+q[2])-Date.UTC(+p[0],+p[1]-1,+p[2]))/864e5);
  return n<=0?"วันนี้":n===1?"เมื่อวาน":n+" วันก่อน";}
function rvCleanRev(o){var r={};if(o&&typeof o==="object")Object.keys(o).sort().forEach(function(id){
  if(!DLECS[id]||!Array.isArray(o[id]))return;
  var ds=o[id].filter(function(x){return typeof x==="string"&&/^\d{4}-\d{2}-\d{2}$/.test(x);});
  ds=ds.filter(function(x,i){return ds.indexOf(x)===i;}).sort().slice(-40);if(ds.length)r[id]=ds;});return r;}
try{var rr=JSON.parse(localStorage.getItem(RVKEY)||"null");if(rr&&typeof rr==="object"){
  RV.rev=rvCleanRev(rr.rev);RV.at=typeof rr.at==="string"?rr.at:"";RV.src=typeof rr.src==="string"?rr.src:"";
  ["day","lec","part","year"].forEach(function(f){if(typeof rr[f]==="string")RV[f]=rr[f];});RV.list=rr.list?1:0;}}catch(e){}
function rvKeep(){try{localStorage.setItem(RVKEY,JSON.stringify(RV));}catch(e){}}
function rvSave(){rvKeep();rvWrite();}
function rvBody(){return JSON.stringify({reviews:RV.rev,at:RV.at,src:RV.src});}
function rvWrite(){
  if(!RVS.ref||RVS.busy||!RV.at)return;
  var b=rvBody();if(b===RVS.sent)return;
  RVS.busy=1;
  RVS.ref.set(JSON.parse(b)).then(function(){RVS.busy=0;RVS.sent=b;rvWrite();},function(){RVS.busy=0;});
}
function rvConnect(db,uid){
  if(RV_SEED&&RV_SEED.u===uid&&typeof RV_SEED.at==="string"&&RV_SEED.at>RV.at){
    RV.rev=rvCleanRev(RV_SEED.reviews);RV.at=RV_SEED.at;RV.src="sync";RVU=null;rvKeep();render();}
  RVS.ref=db.doc("data/users/"+uid+"/drill-reviewed");
  RVS.ref.onSnapshot(function(snap){
    var d=snap.exists?snap.data():null,at=d&&typeof d.at==="string"?d.at:"";
    if(d)RVS.sent=JSON.stringify({reviews:rvCleanRev(d.reviews),at:at,src:typeof d.src==="string"?d.src:""});
    if(at>RV.at){RV.rev=rvCleanRev(d.reviews);RV.at=at;RV.src=typeof d.src==="string"?d.src:"";RVU=null;rvKeep();render();}
    else if(RV.at>at)rvWrite();
  },function(){});
}
/* #review~y2026~09151400.1013.1020~… · #review เฉย ๆ = เปิดโหมดนี้ด้วยข้อมูลเดิม */
function rvFromHash(h){
  var toks=h.split("~").slice(1),y="2026",rev={},n=0;
  toks.forEach(function(t){
    var m=t.match(/^y(\d{4})$/);if(m){y=m[1];return;}
    m=t.match(/^(\d{2})(\d{2})(\d{4})((?:\.\d{4})+)$/);if(!m)return;
    rev[y+"-"+m[1]+"-"+m[2]+"-"+m[3]]=m[4].slice(1).split(".").map(function(x){return y+"-"+x.slice(0,2)+"-"+x.slice(2);});n++;});
  rev=rvCleanRev(rev);
  if(n&&JSON.stringify(rev)!==JSON.stringify(RV.rev)){
    RV.rev=rev;RV.at=new Date().toISOString();RV.src="link";RVU=null;}
  state.mode="review";save();rvSave();
}
function rvPartIn(t){t=String(t||"");
  return /\bMEQ\b/i.test(t)?"MEQ":/\b(SAQ|OSCE)\b/i.test(t)?"SAQ":/\bMCQ\b/i.test(t)?"MCQ":"";}
function rvE(e){
  var it=e.it,ys=yrs(it).map(String),own=e.kind==="long"?(it.part==="MEQ"?"MEQ":"SAQ"):"";
  var txt=e.kind==="mcq"?(it.ref||[]).join(" / "):e.kind==="long"?"":String(it.src||"");
  var all=own||rvPartIn(txt)||"MCQ",hits=[],re=/MED\s*(\d{2})/g,m;
  if(!own)while((m=re.exec(txt)))hits.push({y:m[1],i:m.index});
  e.by={};
  ys.forEach(function(y){var p=own;
    hits.forEach(function(h,j){if(!p&&h.y===y)p=rvPartIn(txt.slice(h.i,j+1<hits.length?hits[j+1].i:txt.length));});
    e.by[y]=p||all;});
  e.ys=ys;e.fmt=own||"MCQ";
  return e;
}
function rvEntries(s,lec){var es=[];
  BANK[s].old.forEach(function(g){g.items.forEach(function(it){
    if((it.lec||g.lec)===lec)es.push(rvE({it:it,g:g,kind:it.choices?"oldc":"oldp"}));});});
  BANK[s].mcq.forEach(function(it){if(it.lec===lec)es.push(rvE({it:it,kind:"mcq"}));});
  BANK[s].meq.forEach(function(it){if(it.lec===lec)es.push(rvE({it:it,kind:"long"}));});
  return es;
}
function rvLecsOf(s){var seen={},out=[];function add(l){if(l&&!seen[l]){seen[l]=1;out.push(l);}}
  BANK[s].old.forEach(function(g){add(g.lec);g.items.forEach(function(it){add(it.lec);});});
  newItems(s).forEach(function(it){add(it.lec);});return out;}
/* หน่วย = คาบใน drill (ชุด-lec) · dl = คาบใน dashboard ที่ชี้มา · days = วันที่ทวน */
var RVU=null,RVUK="";
function rvUnits(){
  var key=JSON.stringify(RV.rev);if(RVU&&RVUK===key)return RVU;
  var map={},out=[];out.miss=0;
  Object.keys(RV.rev).forEach(function(id){
    var D=DLECS[id],k=D[0],i=k.indexOf("-"),s=i<0?k:k.slice(0,i),l=i<0?"":k.slice(i+1),hit=0;
    if(!BANK[s]){out.miss++;return;}
    (l?[l]:rvLecsOf(s)).forEach(function(lec){
      var uid=s+"-"+lec,u=map[uid];
      if(!u){var es=rvEntries(s,lec);if(!es.length)return;
        var e0=es.filter(function(e){return e.it.lecture||(e.g&&e.g.lecture);})[0];
        u=map[uid]={id:uid,set:s,lec:lec,es:es,name:e0?(e0.it.lecture||e0.g.lecture):"Lec "+lec,whole:!l,dl:[],days:[]};out.push(u);}
      hit=1;if(u.dl.indexOf(id)<0)u.dl.push(id);
      RV.rev[id].forEach(function(d){if(u.days.indexOf(d)<0)u.days.push(d);});
    });
    if(!hit)out.miss++;
  });
  out.forEach(function(u){u.days.sort();u.last=u.days[u.days.length-1];
    u.title=u.whole?shortName(u.name):u.dl.map(function(id){return DLECS[id][1];}).join(" / ");
    u.by=DLECS[u.dl[0]][2]||teacher(u.name);});
  out.sort(function(a,b){return a.last<b.last?1:a.last>b.last?-1:a.id<b.id?-1:1;});
  RVU=out;RVUK=key;return out;
}
function rvDays(){var c={};rvUnits().forEach(function(u){u.days.forEach(function(d){c[d]=(c[d]||0)+1;});});
  return Object.keys(c).sort().reverse().map(function(d){return {d:d,n:c[d]};});}
function rvMatrix(u){if(u.mx)return u.mx;var mx={};
  function put(y,p,e){var r=mx[y]=mx[y]||{};(r[p]=r[p]||[]).push(e);}
  u.es.forEach(function(e){if(e.ys.length)e.ys.forEach(function(y){put(y,e.by[y],e);});else put("x",e.fmt,e);});
  return u.mx=mx;}
function rvYears(mx){return Object.keys(mx).filter(function(y){return y!=="x";}).sort().reverse().concat(mx.x?["x"]:[]);}
function rvYLabel(y){return y==="x"?"ข้อฝึกเพิ่ม (ไม่ระบุปีที่ออก)":"MED"+y;}
function rvPLabel(p){return p==="SAQ"?"SAQ / OSCE":p;}
function rvDone(e){var it=e.it;
  if(it.choices)return !!state.answers[it.id];
  return (it.questions||[{}]).some(function(_,qi){return state.shown[it.id+"#"+qi];});}
function rvInDay(u){return RV.day==="all"||u.days.indexOf(RV.day)>=0;}
function rvSel(){return rvUnits().filter(function(u){return rvInDay(u)&&(RV.lec==="all"||u.id===RV.lec);});}
function rvListing(){return !!(RV.list||RV.lec!=="all"||RV.year!=="all"||RV.part!=="all");}
/* ข้อที่แสดงตามตัวกรอง: [{u, y, p, list}] */
function rvBlocks(){var out=[];
  rvSel().forEach(function(u){var mx=rvMatrix(u);
    rvYears(mx).forEach(function(y){if(RV.year!=="all"&&RV.year!==y)return;
      RV_PARTS.forEach(function(P){if(RV.part!=="all"&&RV.part!==P.k)return;
        var list=mx[y][P.k];if(list&&list.length)out.push({u:u,y:y,p:P.k,list:list});});});});
  return out;}
function rvUniq(blocks){var seen={},out=[];
  blocks.forEach(function(b){b.list.forEach(function(e){if(!seen[e.it.id]){seen[e.it.id]=1;out.push(e);}});});return out;}
function rvActive(){if(rqOn())return RQS.view==="set"?rqItems().map(function(x){return x.e.it;}):[];return rvUniq(rvBlocks()).map(function(e){return e.it;});}
function rvExam(us){return rvUniq(us.map(function(u){return {list:u.es.filter(function(e){return e.ys.length;})};})).length;}
function rvScore(){
  if(rqOn()){rqScore();return;}
  var es=rvListing()?rvUniq(rvBlocks()):rvUniq(rvSel().map(function(u){return {list:u.es};}));
  var done=0,right=0;
  es.forEach(function(e){var a=e.it.choices&&state.answers[e.it.id];if(a){done++;if(a.ok)right++;}});
  var pct=done?Math.round(right/done*100):0;
  document.getElementById("sc-done").textContent=done;document.getElementById("sc-right").textContent=right;
  var acc=document.getElementById("sc-acc");acc.textContent=done?pct+"%":"—";acc.style.setProperty("--pct",pct);
  document.getElementById("railnote").innerHTML="<b>คาบที่ทวนแล้ว</b> คะแนนด้านบนนับเฉพาะข้อเลือกตอบที่กำลังดู · "+
    "ข้อเดียวกันที่ออกหลายปีจะอยู่ในทุกปีที่ออก ตอบครั้งเดียวนับครั้งเดียว · คำตอบนับรวมกับโหมดอื่นและบันทึกในบัญชีของคุณ";
}
function rvChips(id,opts,cur,pick){
  var el=document.getElementById(id);el.innerHTML="";
  opts.forEach(function(o){var b=document.createElement("button");b.type="button";b.className="chip";
    b.setAttribute("aria-pressed",String(o.k===cur));b.textContent=o.label;
    b.addEventListener("click",function(){pick(o.k);rvSave();render();});el.appendChild(b);});
}
function rvGo(o){o=o||{};RQS.view="";rqKeep();RV.lec=o.lec||"all";RV.year=o.year||"all";RV.part=o.part||"all";RV.list=o.list?1:0;
  if(o.day)RV.day=o.day;rvSave();render();window.scrollTo({top:0});}
function buildRvRail(){
  var us=rvUnits(),days=rvDays();
  if(RV.day!=="all"&&!days.some(function(x){return x.d===RV.day;}))RV.day="all";
  if(RV.lec!=="all"&&!rvSel().length)RV.lec="all";
  rvChips("rvday",[{k:"all",label:"ทุกวัน"}].concat(days.map(function(x){
    return {k:x.d,label:(x.d===RV_TODAY?"วันนี้ ":"")+rvDate(x.d)+" · "+x.n};})),RV.day,
    function(k){RV.day=k;RV.lec="all";RV.year="all";RV.part="all";RV.list=0;});
  var el=document.getElementById("rvlecs");el.innerHTML="";
  function lb(id,slot,nm,ct){var b=document.createElement("button");b.type="button";b.className="lec";
    b.setAttribute("aria-pressed",String(RV.lec===id&&(id!=="all"||!rvListing())));
    b.innerHTML="<span class='slot'>"+esc(slot)+"</span><span class='nm'>"+esc(nm)+"</span><span class='ct'>"+ct+"</span>";
    b.addEventListener("click",function(){rvGo({lec:id,list:id!=="all"});});el.appendChild(b);}
  var shown=us.filter(rvInDay);
  lb("all","ทั้ง","ภาพรวม"+(RV.day==="all"?"ทุกวัน":" "+rvDate(RV.day)),shown.length);
  shown.forEach(function(u){lb(u.id,setLabel(u.set)+" "+u.lec,u.title,u.es.length);});
  rvChips("rvpart",[{k:"all",label:"ทั้งหมด"}].concat(RV_PARTS),RV.part,function(k){RV.part=k;});
  var ys={};rvSel().forEach(function(u){Object.keys(rvMatrix(u)).forEach(function(y){ys[y]=1;});});
  if(RV.year!=="all"&&!ys[RV.year])RV.year="all";
  var yo=[{k:"all",label:"ทุกปี"}].concat(Object.keys(ys).filter(function(y){return y!=="x";}).sort().reverse()
    .map(function(y){return {k:y,label:"MED"+y};})).concat(ys.x?[{k:"x",label:"ข้อฝึกเพิ่ม"}]:[]);
  rvChips("rvyear",yo,RV.year,function(k){RV.year=k;});
  document.getElementById("rvfilters").style.display=us.length?"":"none";
  var at=RV.at?new Date(RV.at):null;
  document.getElementById("rvinfo").innerHTML="ดึงการทวนจาก <a href='"+DASH+"' target='_blank' rel='noopener'>Lecture Dashboard</a> อัตโนมัติ"+
    (at&&!isNaN(at)?" · ข้อมูลล่าสุด "+esc(at.toLocaleDateString("th-TH",{day:"numeric",month:"short"})+" "+
      at.toLocaleTimeString("th-TH",{hour:"2-digit",minute:"2-digit"}))+(RV.src==="link"?" (จากปุ่มใน Dashboard)":""):"")+
    " · อยากได้ทันทีกดปุ่ม <b>ฝึกข้อสอบคาบที่ทวนแล้ว</b> ใน Dashboard";
}
function rvRender(e,y,p){
  var el;
  if(e.kind==="mcq")el=renderMCQ(e.it,0);
  else if(e.kind==="long")el=renderLong(e.it);
  else if(e.kind==="oldc")el=renderOldChoice(e.it,e.g);
  else{el=document.createElement("article");el.className="item";
    el.innerHTML="<div class='ihead'><span class='qno'>"+esc(e.it.id||"")+"</span><span class='tag old'>ข้อสอบเก่า</span></div>"+
      "<p class='q'>"+inline(e.it.q||"")+"</p><p class='a'>"+inline(e.it.a||"")+"</p><p class='src'>"+inline(e.it.src||"")+"</p>";}
  el.id="it-"+e.it.id+"--"+y;   /* ข้อเดียวกันอยู่ได้หลายปี — id ไม่ซ้ำ ตอบแล้วไม่กระโดดไปปีอื่น */
  var ih=el.querySelector(".ihead");
  if(ih){var t="";
    if(e.kind==="oldc"||e.kind==="oldp")t+=yearBadge(e.it);
    if(p!=="MCQ"&&e.it.choices)t+="<span class='tag rvfrom'>จาก "+esc(rvPLabel(p))+" · เรียบเรียงเป็นตัวเลือก</span>";
    if(t)ih.insertAdjacentHTML("beforeend",t);}
  return el;
}
function rvCount(list){var d=0;list.forEach(function(e){if(rvDone(e))d++;});return d;}
function renderReview(stream){
  var us=rvUnits();
  if(!us.length){
    var c=document.createElement("section");c.className="item qzcard";
    c.innerHTML="<h3 class='topic'>ยังไม่มีคาบที่ทวนแล้ว</h3>"+
      "<p class='stem'>กด ✓ คาบที่ทวนแล้วใน <a href='"+DASH+"' target='_blank' rel='noopener'>MED421 Lectures (Dashboard)</a> — "+
      "Drill จะดึงมาเองตามรอบที่ตั้งเวลาไว้ แล้วรวมข้อสอบของแต่ละวันที่ทวน แยกปีที่ออก และแยก MCQ / MEQ / SAQ ให้ "+
      "อยากได้ทันทีกดปุ่ม <b>ฝึกข้อสอบคาบที่ทวนแล้ว</b> ที่แผงด้านข้างของ Dashboard</p>";
    stream.appendChild(c);return;}
  if(rqOn()){if(RQS.view==="set")renderRqSet(stream);else renderRqCfg(stream);return;}
  if(!rvListing()){renderRvOverview(stream,us);return;}
  var bar=document.createElement("div");bar.className="rvback";
  var back=document.createElement("button");back.type="button";back.className="ghost";back.textContent="← ภาพรวม"+(RV.day==="all"?"":" "+rvDate(RV.day));
  back.addEventListener("click",function(){rvGo();});bar.appendChild(back);
  if(RV.day!=="all"){var s=document.createElement("span");s.className="lecline";s.style.margin="0";
    s.textContent="ข้อสอบของคาบที่ทวน"+(RV.day===RV_TODAY?"วันนี้":"วัน"+rvDate(RV.day,1));bar.appendChild(s);}
  stream.appendChild(bar);
  var blocks=rvBlocks();
  if(!blocks.length){var em=document.createElement("p");em.className="empty";em.textContent="ไม่มีข้อในเงื่อนไขนี้ — ลองเลือกปีหรือ Part อื่น";stream.appendChild(em);return;}
  var lastU=null,lastY=null;
  blocks.forEach(function(b){
    if(b.u!==lastU){lastU=b.u;lastY=null;
      var meta=LEC[b.u.lec]||{},h=document.createElement("div");h.className="rvunit";
      h.innerHTML="<h2>"+esc(setLabel(b.u.set))+" · Lec "+esc(b.u.lec)+" — "+esc(b.u.title)+"</h2>"+
        "<p>"+[b.u.by,meta.d,"ทวน "+b.u.days.length+" รอบ · ล่าสุด "+rvAgo(b.u.last)].filter(Boolean).map(esc).join(" · ")+"</p>";
      stream.appendChild(h);}
    if(b.y!==lastY){lastY=b.y;
      var mx=rvMatrix(b.u)[b.y],yh=document.createElement("div");yh.className="part-head rvy";
      yh.innerHTML="<h2>"+esc(rvYLabel(b.y))+"</h2><span class='meta'>"+RV_PARTS.filter(function(P){return mx[P.k];})
        .map(function(P){return esc(P.label)+" "+mx[P.k].length;}).join(" · ")+"</span>";
      stream.appendChild(yh);}
    var sh=document.createElement("div");sh.className="rvsub";
    sh.innerHTML="<h3>"+esc(rvPLabel(b.p))+"</h3><span class='meta'>"+b.list.length+" ข้อ · ทำแล้ว "+rvCount(b.list)+"</span>";
    stream.appendChild(sh);
    b.list.forEach(function(e){stream.appendChild(rvRender(e,b.y,b.p));});
  });
}
function rvCard(u,d){
  var mx=rvMatrix(u),meta=LEC[u.lec]||{};
  var sec=document.createElement("article");sec.className="item rvcard";
  var k=u.days.indexOf(d)+1;
  var h="<div class='ihead'><span class='qno'>Lec "+esc(u.lec)+"</span><span class='tag'>"+esc(setLabel(u.set))+"</span>"+
    (meta.d?"<span class='tag'>"+esc(meta.d)+"</span>":"")+"<span class='tag yr'>ทวนรอบที่ "+k+"</span></div>"+
    "<h3 class='topic'>"+esc(u.title)+"</h3>"+(u.by?"<p class='lecline'>"+esc(u.by)+"</p>":"")+
    "<div class='tablewrap'><table class='rvmx'><thead><tr><th>ปีที่ออก</th>"+
    RV_PARTS.map(function(P){return "<th>"+esc(P.label)+"</th>";}).join("")+"</tr></thead><tbody>";
  rvYears(mx).forEach(function(y){
    h+="<tr><td>"+esc(y==="x"?"ข้อฝึกเพิ่ม":"MED"+y)+"</td>"+RV_PARTS.map(function(P){var L=mx[y][P.k];
      if(!L||!L.length)return "<td class='none'>—</td>";var n=rvCount(L);
      return "<td><button type='button' class='rvcell"+(n===L.length?" full":"")+"' data-y='"+y+"' data-p='"+P.k+"' aria-label='"+
        esc(rvYLabel(y)+" "+P.label+" ทำแล้ว "+n+" จาก "+L.length+" ข้อ")+"'>"+n+"/"+L.length+"</button></td>";}).join("")+"</tr>";
  });
  h+="</tbody></table></div>";
  sec.innerHTML=h;
  [].forEach.call(sec.querySelectorAll(".rvcell"),function(b){
    b.addEventListener("click",function(){rvGo({lec:u.id,year:b.getAttribute("data-y"),part:b.getAttribute("data-p")});});});
  var acts=document.createElement("div");acts.className="rvacts";
  var ex=u.es.filter(function(e){return e.ys.length;}).length;
  var b1=document.createElement("button");b1.type="button";b1.className="reveal";
  b1.textContent="ทำทั้งคาบ ("+u.es.length+" ข้อ · ข้อสอบเก่า "+ex+")";
  b1.addEventListener("click",function(){rvGo({lec:u.id,list:1});});acts.appendChild(b1);
  sec.appendChild(acts);
  return sec;
}
function renderRvOverview(stream,us){
  var days=rvDays().filter(function(x){return RV.day==="all"||x.d===RV.day;});
  var head=document.createElement("div");head.className="part-head";
  head.innerHTML="<h2>ข้อสอบของคาบที่ทวนแล้ว</h2><span class='meta'>"+us.length+" คาบ · ทวนมา "+rvDays().length+" วัน</span>";
  stream.appendChild(head);
  var info=document.createElement("p");info.className="oldnote wide";
  info.textContent="แยกตามวันที่กดทวนใน Dashboard (ใหม่สุดก่อน) · ปุ่ม “ทำข้อสอบของวันที่ …” รวมทุกคาบของวันนั้นไว้ที่เดียว · "+
    "กดตัวเลขในตารางเพื่อทำเฉพาะปีและ Part นั้น (ทำแล้ว/ทั้งหมด) · ข้อจาก MEQ/SAQ ที่เรียบเรียงเป็นตัวเลือกมีป้ายบอก"+
    (us.miss?" · มี "+us.miss+" คาบที่ทวนแล้วแต่ยังไม่มีข้อสอบใน Drill":"");
  stream.appendChild(info);
  days.forEach(function(x){
    var du=us.filter(function(u){return u.days.indexOf(x.d)>=0;}),n=rvUniq(du.map(function(u){return {list:u.es};})).length;
    var dh=document.createElement("div");dh.className="rvday";
    dh.innerHTML="<h2>"+esc(rvDate(x.d,1))+(x.d===RV_TODAY?"<small>วันนี้</small>":"")+"</h2>"+
      "<span class='meta'>ทวน "+du.length+" คาบ · "+n+" ข้อ · ข้อสอบเก่า "+rvExam(du)+"</span>";
    var go=document.createElement("button");go.type="button";go.className="reveal go";
    go.textContent="ทำข้อสอบของวันที่ "+rvDate(x.d)+" ("+n+" ข้อ)";
    go.addEventListener("click",function(){rvGo({day:x.d,list:1});});
    dh.appendChild(go);
    (function(d){var S0=RQS.sets[d];
      if(S0){var a0=Object.keys(S0.ans).length;
        dh.appendChild(rqBtn("ทำชุดสุ่มต่อ ("+S0.ids.length+" ข้อ · ตอบแล้ว "+a0+")","reveal",function(){rqOpen(d,"set");}));}
      dh.appendChild(rqBtn(S0?"สุ่มใหม่ / ตั้งค่า":"สุ่มข้อสอบ (เลือกปี · Part · จำนวนข้อต่อคาบ)","reveal",function(){rqOpen(d,"cfg");}));
    })(x.d);
    stream.appendChild(dh);
    du.forEach(function(u){stream.appendChild(rvCard(u,x.d));});
  });
}

/* ---------- สุ่มข้อสอบของวันที่ทวน (ผู้ใช้ขอ 9 พ.ย. 2569) ----------
   ตั้งค่า: ปีที่ออก (ทุกปี / 3 ปีล่าสุด / 5 ปีล่าสุด / เลือกเอง + ข้อฝึกเพิ่ม) · Part · จำนวนข้อต่อคาบ
   ข้อสอบเก่า (มีปี) มาก่อนข้อฝึกเพิ่ม · ชุดของแต่ละวันเก็บในเครื่อง · คำตอบของชุดเก็บแยก (เริ่มสะอาด) และเขียนทับ state.answers */
var RQKEY="ent-drill-rvquiz";
var RQS={view:"",day:"",cfg:{years:"all",pick:[],x:true,parts:["MCQ","MEQ","SAQ"],def:5,n:{}},sets:{}};
try{var rq0=JSON.parse(localStorage.getItem(RQKEY)||"null");if(rq0&&typeof rq0==="object"){
  if(rq0.view==="cfg"||rq0.view==="set")RQS.view=rq0.view;if(typeof rq0.day==="string")RQS.day=rq0.day;
  var c0=rq0.cfg||{},C0=RQS.cfg;
  if(["all","last3","last5","pick"].indexOf(c0.years)>=0)C0.years=c0.years;
  if(Array.isArray(c0.pick))C0.pick=c0.pick.filter(function(y){return /^\d\d$/.test(y);});
  if(typeof c0.x==="boolean")C0.x=c0.x;
  if(Array.isArray(c0.parts))C0.parts=c0.parts.filter(function(p){return p==="MCQ"||p==="MEQ"||p==="SAQ";});
  if(typeof c0.def==="number")C0.def=c0.def;
  if(c0.n&&typeof c0.n==="object")Object.keys(c0.n).forEach(function(k){if(typeof c0.n[k]==="number")C0.n[k]=c0.n[k];});
  if(rq0.sets&&typeof rq0.sets==="object")Object.keys(rq0.sets).forEach(function(d){var s=rq0.sets[d];
    if(s&&Array.isArray(s.ids))RQS.sets[d]={ids:s.ids.filter(Array.isArray),at:String(s.at||""),desc:String(s.desc||""),ans:normA(s.ans)};});
}}catch(e){}
function rqKeep(){try{localStorage.setItem(RQKEY,JSON.stringify(RQS));}catch(e){}}
function rqOn(){return state.mode==="review"&&!!RQS.view&&RQS.day===RV.day;}
function rqIsStore(s){var S=RQS.sets[RQS.day];return !!(S&&s===S.ans);}
function rqUnits(d){return rvUnits().filter(function(u){return u.days.indexOf(d)>=0;});}
function rqAllYears(us){var ys={};us.forEach(function(u){Object.keys(rvMatrix(u)).forEach(function(y){if(y!=="x")ys[y]=1;});});
  return Object.keys(ys).sort().reverse();}
function rqYearSet(us){var C=RQS.cfg,all=rqAllYears(us),set={};
  (C.years==="last3"?all.slice(0,3):C.years==="last5"?all.slice(0,5):C.years==="pick"?C.pick:all).forEach(function(y){set[y]=1;});
  if(C.x)set.x=1;return set;}
function rqCands(u,yset){var mx=rvMatrix(u),seen={},ex=[],px=[];
  rvYears(mx).forEach(function(y){if(!yset[y])return;
    RV_PARTS.forEach(function(P){if(RQS.cfg.parts.indexOf(P.k)<0)return;
      (mx[y][P.k]||[]).forEach(function(e){if(seen[e.it.id])return;seen[e.it.id]=1;(y==="x"?px:ex).push({e:e,y:y,p:P.k});});});});
  return {ex:ex,px:px,n:ex.length+px.length};}
function rqN(u){var v=RQS.cfg.n[u.id];return typeof v==="number"?v:RQS.cfg.def;}
function rqTake(c,n){var k=n<0?c.n:Math.min(n,c.n);return qShuffle(c.ex.slice()).concat(qShuffle(c.px.slice())).slice(0,k);}
function rqDesc(us){var C=RQS.cfg,all=rqAllYears(us),L=function(a){return a.map(function(x){return "MED"+x;}).join(", ");};
  var y=C.years==="all"?"ทุกปี":C.years==="last3"?"3 ปีล่าสุด ("+L(all.slice(0,3))+")":C.years==="last5"?"5 ปีล่าสุด ("+L(all.slice(0,5))+")":
    (C.pick.length?L(C.pick.slice().sort().reverse()):"ไม่เลือกปี");
  return y+(C.x?" + ข้อฝึกเพิ่ม":"")+" · "+C.parts.map(rvPLabel).join(" / ");}
function rqOpen(d,view){RQS.day=d;RQS.view=view;RV.day=d;RV.lec="all";RV.list=0;RV.year="all";RV.part="all";
  rqKeep();rvSave();render();window.scrollTo({top:0});}
function rqDraw(d){var us=rqUnits(d),ys=rqYearSet(us),ids=[];
  us.forEach(function(u){rqTake(rqCands(u,ys),rqN(u)).forEach(function(c){ids.push([u.id,c.e.it.id,c.y,c.p]);});});
  RQS.sets[d]={ids:ids,at:new Date().toISOString(),desc:rqDesc(us),ans:{}};rqOpen(d,"set");}
function rqItems(){var S=RQS.sets[RQS.day];if(!S)return [];var um={};rvUnits().forEach(function(u){um[u.id]=u;});
  var out=[];S.ids.forEach(function(r){var u=um[r[0]];if(!u)return;
    var e=u.es.filter(function(x){return x.it.id===r[1];})[0];if(e)out.push({u:u,e:e,y:r[2],p:r[3]});});return out;}
function rqScore(){var S=RQS.sets[RQS.day],its=RQS.view==="set"?rqItems():[],d=0,r=0;
  its.forEach(function(x){var a=S&&S.ans[x.e.it.id];if(a){d++;if(a.ok)r++;}});
  var pct=d?Math.round(r/d*100):0;
  document.getElementById("sc-done").textContent=d;document.getElementById("sc-right").textContent=r;
  var acc=document.getElementById("sc-acc");acc.textContent=d?pct+"%":"—";acc.style.setProperty("--pct",pct);
  document.getElementById("railnote").innerHTML="<b>สุ่มข้อสอบของวัน"+esc(rvDate(RQS.day))+"</b> คะแนนด้านบนนับเฉพาะชุดที่สุ่มอยู่ · "+
    "คำตอบนับรวมกับโหมดอื่นและบันทึกในบัญชี · กด <b>1–5</b> เพื่อตอบข้อที่เห็นอยู่บนจอ";}
function rqBtn(label,cls,fn){var b=document.createElement("button");b.type="button";b.className=cls||"reveal";b.textContent=label;
  b.addEventListener("click",fn);return b;}
function rqChip(label,on,fn,dis){var b=document.createElement("button");b.type="button";b.className="chip";
  b.setAttribute("aria-pressed",String(!!on));b.textContent=label;if(dis){b.disabled=true;b.style.opacity=".45";}
  b.addEventListener("click",function(){fn();rqKeep();render();});return b;}
function rqBack(stream,extra){var bar=document.createElement("div");bar.className="rvback";
  bar.appendChild(rqBtn("← ภาพรวม "+rvDate(RQS.day),"ghost",function(){RQS.view="";rqKeep();render();window.scrollTo({top:0});}));
  (extra||[]).forEach(function(b){bar.appendChild(b);});stream.appendChild(bar);}
function renderRqCfg(stream){
  var d=RQS.day,us=rqUnits(d),C=RQS.cfg,all=rqAllYears(us),ys=rqYearSet(us);
  rqBack(stream,RQS.sets[d]?[rqBtn("กลับไปชุดที่สุ่มไว้","ghost",function(){rqOpen(d,"set");})]:[]);
  var head=document.createElement("div");head.className="part-head";
  head.innerHTML="<h2>สุ่มข้อสอบของวัน"+esc(rvDate(d,1))+"</h2><span class='meta'>"+us.length+" คาบ</span>";stream.appendChild(head);
  var c=document.createElement("section");c.className="item qzcard rqcfg";
  function h(t){var x=document.createElement("h4");x.className="rqh";x.textContent=t;c.appendChild(x);}
  function row(){var x=document.createElement("div");x.className="parts";c.appendChild(x);return x;}
  h("ปีที่ออก");var r1=row();
  [["all","ทุกปี"],["last3","3 ปีล่าสุด"],["last5","5 ปีล่าสุด"]].forEach(function(o){
    r1.appendChild(rqChip(o[1],C.years===o[0],function(){C.years=o[0];}));});
  var r2=row();
  all.forEach(function(y){r2.appendChild(rqChip("MED"+y,!!ys[y],function(){
    var cur=all.filter(function(z){return ys[z];}),i=cur.indexOf(y);if(i>=0)cur.splice(i,1);else cur.push(y);C.years="pick";C.pick=cur;}));});
  r2.appendChild(rqChip("ข้อฝึกเพิ่ม (ไม่ระบุปี)",C.x,function(){C.x=!C.x;}));
  h("Part");var r3=row();
  RV_PARTS.forEach(function(P){r3.appendChild(rqChip(P.label,C.parts.indexOf(P.k)>=0,function(){
    var i=C.parts.indexOf(P.k);if(i>=0)C.parts.splice(i,1);else C.parts.push(P.k);}));});
  h("จำนวนข้อต่อคาบ");var r4=row();
  [3,5,10,-1].forEach(function(n){r4.appendChild(rqChip(n<0?"ทุกคาบ: ทั้งหมด":"ทุกคาบ: "+n+" ข้อ",
    C.def===n&&us.every(function(u){return typeof C.n[u.id]!=="number";}),
    function(){C.def=n;us.forEach(function(u){delete C.n[u.id];});}));});
  var tot=0,list=document.createElement("div");list.className="rqlist";
  us.forEach(function(u){var cd=rqCands(u,ys),n=rqN(u),k=n<0?cd.n:Math.min(n,cd.n);tot+=k;
    var rw=document.createElement("div");rw.className="rqrow";
    rw.innerHTML="<div class='rqname'><b>"+esc(setLabel(u.set))+" · Lec "+esc(u.lec)+"</b> "+esc(u.title)+
      "<span>มีตามตัวกรอง "+cd.n+" ข้อ"+(cd.n?" · ข้อสอบเก่า "+cd.ex.length+" · ข้อฝึกเพิ่ม "+cd.px.length:"")+" · จะได้ "+k+" ข้อ</span></div>";
    var st=document.createElement("div");st.className="rqstep";
    st.appendChild(rqChip("−",false,function(){C.n[u.id]=Math.max(0,(n<0?cd.n:Math.min(n,cd.n))-1);},n===0));
    var val=document.createElement("b");val.className="rqval";val.textContent=n<0?"ทั้งหมด":String(n);st.appendChild(val);
    st.appendChild(rqChip("+",false,function(){C.n[u.id]=n+1;},n<0||n>=cd.n));
    st.appendChild(rqChip("ทั้งหมด",n<0,function(){C.n[u.id]=-1;}));
    rw.appendChild(st);list.appendChild(rw);});
  c.appendChild(list);
  var go=rqBtn("เริ่มสุ่ม "+tot+" ข้อ","reveal qzgo",function(){rqDraw(d);});go.disabled=!tot;go.style.marginTop="10px";c.appendChild(go);
  var nt=document.createElement("p");nt.className="qzinfo";
  nt.textContent=(tot?"":"ไม่มีข้อตามตัวกรอง — เลือกปีหรือ Part เพิ่ม · ")+"ข้อสอบเก่า (มีปีที่ออก) ถูกเลือกก่อนข้อฝึกเพิ่ม · ข้อที่ออกหลายปีนับครั้งเดียว · "+
    "ค่าที่ตั้งจำไว้ใช้กับวันอื่นด้วย · ชุดที่สุ่มเริ่มสะอาด คำตอบยังนับรวมในบัญชี";
  c.appendChild(nt);stream.appendChild(c);
}
function renderRqSet(stream){
  var d=RQS.day,S=RQS.sets[d],its=rqItems();
  rqBack(stream,[rqBtn("ปรับตั้งค่า","ghost",function(){rqOpen(d,"cfg");}),rqBtn("สุ่มชุดใหม่","ghost",function(){rqDraw(d);})]);
  if(!its.length){var em=document.createElement("p");em.className="empty";
    em.textContent="ชุดนี้ไม่มีข้อ — กด “ปรับตั้งค่า” แล้วเลือกปี / Part / จำนวนข้อใหม่";stream.appendChild(em);return;}
  var done=0,right=0,mc=0;
  its.forEach(function(x){if(x.e.it.choices){mc++;var a=S.ans[x.e.it.id];if(a){done++;if(a.ok)right++;}}});
  var head=document.createElement("div");head.className="part-head";
  head.innerHTML="<h2>ชุดสุ่มของวัน"+esc(rvDate(d,1))+"</h2><span class='meta'>"+its.length+" ข้อ</span>";stream.appendChild(head);
  var info=document.createElement("p");info.className="oldnote wide";
  info.textContent=S.desc+" · ตอบแล้ว "+done+"/"+mc+" ข้อเลือกตอบ"+(its.length>mc?" · MEQ/SAQ "+(its.length-mc)+" ข้อ กดดูแนวคำตอบทีละข้อ":"");
  stream.appendChild(info);
  var lastU=null;
  its.forEach(function(x,i){
    if(x.u!==lastU){lastU=x.u;var n=its.filter(function(z){return z.u===x.u;}).length,h=document.createElement("div");h.className="rvunit";
      h.innerHTML="<h2>"+esc(setLabel(x.u.set))+" · Lec "+esc(x.u.lec)+" — "+esc(x.u.title)+"</h2><p>"+n+" ข้อในชุดนี้</p>";stream.appendChild(h);}
    var e=x.e,el;
    if(e.kind==="mcq")el=renderMCQ(e.it,i,S.ans);
    else if(e.kind==="oldc")el=renderOldChoice(e.it,e.g,S.ans);
    else el=rvRender(e,x.y,x.p);
    var ih=el.querySelector(".ihead");
    if(ih){ih.insertAdjacentHTML("afterbegin","<span class='tag qzno'>ข้อ "+(i+1)+"/"+its.length+"</span>");
      var t="";
      if(e.kind==="oldc")t+=x.y==="x"?"":yearBadge(e.it);
      if(x.y==="x")t+="<span class='tag'>ข้อฝึกเพิ่ม</span>";
      if(e.it.choices&&x.p!=="MCQ")t+="<span class='tag rvfrom'>จาก "+esc(rvPLabel(x.p))+" · เรียบเรียงเป็นตัวเลือก</span>";
      if(t)ih.insertAdjacentHTML("beforeend",t);}
    stream.appendChild(el);});
  if(mc&&done===mc){
    var pct=Math.round(right*100/mc),s=document.createElement("section"),by={},order=[],wrong=[];s.className="item qzcard";
    its.forEach(function(x){if(!x.e.it.choices)return;var a=S.ans[x.e.it.id],k=x.u.id;
      if(!by[k]){by[k]={u:x.u,n:0,r:0};order.push(k);}by[k].n++;if(a.ok)by[k].r++;else wrong.push(x);});
    s.innerHTML="<h3 class='topic'>สรุปชุดนี้: ถูก "+right+"/"+mc+" ข้อ ("+pct+"%)</h3><ul class='qzby'>"+order.map(function(k){var b=by[k];
      return "<li><b>"+esc(setLabel(b.u.set))+" Lec "+esc(b.u.lec)+"</b> "+esc(b.u.title)+" — "+b.r+"/"+b.n+"</li>";}).join("")+"</ul>";
    var acts=document.createElement("div");acts.className="railacts qzacts";
    acts.appendChild(rqBtn("สุ่มชุดใหม่","reveal",function(){rqDraw(d);}));
    if(wrong.length)acts.appendChild(rqBtn("ทำข้อที่ผิดอีกรอบ ("+wrong.length+")","reveal",function(){
      RQS.sets[d]={ids:wrong.map(function(x){return [x.u.id,x.e.it.id,x.y,x.p];}),at:new Date().toISOString(),desc:"ข้อที่ผิดจากชุดก่อน",ans:{}};
      rqKeep();render();window.scrollTo({top:0});}));
    s.appendChild(acts);stream.appendChild(s);}
}

/* ---------- actions ---------- */
function activeItems(){
  if(state.mode==="review")return rvActive();
  if(state.mode==="new")return filtered();
  if(state.mode==="yearall")return yaList().map(function(e){return e.it;});
  if(state.mode==="pic")return picItems().map(function(e){return e.it;});
  if(state.mode==="year")return yearItems(state.set);
  if(state.mode==="hot")return hotFiltered(state.set).map(function(e){return e.it;});
  var out=[];
  BANK[state.set].old.filter(function(g){return state.lec==="all"||g.lec===state.lec;})
    .forEach(function(g){g.items.forEach(function(it){if(it.choices)out.push(it);});});
  return out;
}
document.getElementById("btn-reveal").addEventListener("click",function(){
  activeItems().forEach(function(it){
    if(it.choices){ if(!state.answers[it.id])state.answers[it.id]={pick:it.answer,ok:true,auto:1}; }
    else (it.questions||[{}]).forEach(function(_,qi){state.shown[it.id+"#"+qi]=1;});
  });
  if(rqOn()&&RQS.sets[RQS.day]){var SA=RQS.sets[RQS.day].ans;activeItems().forEach(function(it){if(it.choices&&!SA[it.id])SA[it.id]={pick:it.answer,ok:true,auto:1};});rqKeep();}
  save();render();
});
document.getElementById("btn-reset").addEventListener("click",function(){
  activeItems().forEach(function(it){
    delete state.answers[it.id];
    (it.questions||[{}]).forEach(function(_,qi){delete state.shown[it.id+"#"+qi];});
  });
  if(rqOn()&&RQS.sets[RQS.day]){var SR=RQS.sets[RQS.day].ans;activeItems().forEach(function(it){delete SR[it.id];});rqKeep();}
  save();render();
});
document.getElementById("btn-print").addEventListener("click",function(){window.print();});

document.addEventListener("keydown",function(e){
  if(e.metaKey||e.ctrlKey||e.altKey)return;
  var t=e.target;if(t&&/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))return;
  var k=Number(e.key);if(!(k>=1&&k<=5))return;
  var nodes=document.querySelectorAll(".item");
  for(var i=0;i<nodes.length;i++){
    var r=nodes[i].getBoundingClientRect();
    if(r.bottom>90&&r.top<window.innerHeight*0.75){
      var btns=nodes[i].querySelectorAll(".choice:not([disabled])");
      if(btns[k-1]){btns[k-1].click();e.preventDefault();}
      return;
    }
  }
});

/* ---------- ลิงก์ตรงจาก Lecture Dashboard: #<ชุด> หรือ #<ชุด>-<คาบ> เช่น #cardio-13 ---------- */
function applyHash(){
  var h=String(location.hash||"").replace(/^#/,"");
  if(!h)return false;
  if(h==="review"||/^review~/.test(h)){rvFromHash(h);return true;}
  if(/^year(-\d\d)?$/.test(h)){state.mode="yearall";var ym0=h.match(/\d\d/);if(ym0)YA.y=ym0[0];yaKeep();save();return true;}
  if(h==="pic"){state.mode="pic";PIC_SCOPE="all";save();return true;}
  var i=h.indexOf("-"),k=i<0?h:h.slice(0,i),l=i<0?"":h.slice(i+1);
  if(!BANK[k])return false;
  state.set=k;state.mode="new";state.part="all";state.lec="all";
  if(l){
    if(newItems(k).some(function(it){return it.lec===l;}))state.lec=l;
    else if(BANK[k].old.some(function(g){return g.lec===l;})){state.mode="old";state.lec=l;}
  }
  save();return true;
}
applyHash();
window.addEventListener("hashchange",function(){if(applyHash()){render();window.scrollTo(0,0);}});

/* ===================== โครงหน้าแบบ Teaching Round สำหรับ Ward Drill (ผู้ใช้ขอ 9 พ.ย. 2569) =====================
   ทุกฟังก์ชันเดิมยังอยู่ — ชั้นนี้แค่จัดที่ใหม่: หน้าแรก (การ์ดเขียว + วงแหวน + การ์ดหมวด) · แถบล่าง/แถบซ้าย ·
   หน้าต่างหมวด (bottom sheet) · ตัวกรองบนมือถือ (ย้ายแถบ rail เดิมเข้า sheet) · วงล้อทางลัด · วงล้อสลับคาบ ·
   ปัดซ้าย-ขวา · ค้นหา Ctrl K · แถบขวา · ย่อ/ขยายเนื้อหา · ซ่อนแถบซ้าย/ขวา · ประวัติการทำรายวัน (state.log ซิงก์บัญชี) */
var TR=(function(){
  var RM=false;try{RM=matchMedia("(prefers-reduced-motion: reduce)").matches;}catch(e){}
  var de=document.documentElement;
  var DESK=matchMedia("(min-width:1100px)"),WIDE=matchMedia("(min-width:1400px)"),NARROW=matchMedia("(max-width:899px)");
  var UIKEY="ent-drill-ui",THKEY="ent-drill-theme",FZKEY="ent-drill-fz",PNKEY="ent-drill-panes",PINKEY="ent-drill-pins";
  var GOAL=20,EXAM=(D.meta&&D.meta.exam)||"",EXAML=(D.meta&&D.meta.examLabel)||"วันสอบ",POSTIT="https://claude.ai/artifact/BRsYSzd35CARo2m6Jw6ANY";
  var NAME=(D.meta&&D.meta.names)||{};
  function ls(k,v){try{if(v===undefined)return JSON.parse(localStorage.getItem(k)||"null");if(v===null)localStorage.removeItem(k);else localStorage.setItem(k,JSON.stringify(v));}catch(e){return null;}}
  function el(t,c,h){var x=document.createElement(t);if(c)x.className=c;if(h!=null)x.innerHTML=h;return x;}
  function pad(n){return (n<10?"0":"")+n;}
  function dkey(d){d=d||new Date();return d.getFullYear()+"-"+pad(d.getMonth()+1)+"-"+pad(d.getDate());}
  var WD=["อา.","จ.","อ.","พ.","พฤ.","ศ.","ส."],MO=["ม.ค.","ก.พ.","มี.ค.","เม.ย.","พ.ค.","มิ.ย.","ก.ค.","ส.ค.","ก.ย.","ต.ค.","พ.ย.","ธ.ค."];
  function thaiDate(d){return WD[d.getDay()]+" "+d.getDate()+" "+MO[d.getMonth()];}
  function setLbl(k){var s=SETS.filter(function(x){return x.k===k;})[0];return s?s.label:k;}
  function modeLbl(k){var m=MODES.filter(function(x){return x.k===k;})[0];return m?m.label:k;}

  /* ---------- หน้าที่กำลังดู (home / drill) — จำไว้ในเครื่องนี้ ---------- */
  var V={view:"home",dir:0};var u0=ls(UIKEY);if(u0&&u0.view==="drill")V.view="drill";
  if(String(location.hash||"").length>1)V.view="drill";
  function keepUI(){ls(UIKEY,{view:V.view});}

  /* ---------- โหมดสี (ตามเครื่อง / มืด / สว่าง) ---------- */
  var TH="";try{TH=localStorage.getItem(THKEY)||"";}catch(e){}if(TH!=="dark"&&TH!=="light")TH="";
  function thApply(){if(TH)de.setAttribute("data-theme",TH);else de.removeAttribute("data-theme");}
  function thName(){return TH==="dark"?"มืด":TH==="light"?"สว่าง":"ตามเครื่อง";}
  function thCycle(){TH=TH===""?"dark":TH==="dark"?"light":"";try{if(TH)localStorage.setItem(THKEY,TH);else localStorage.removeItem(THKEY);}catch(e){}thApply();toast("โหมดสี: "+thName());paint();}
  thApply();

  /* ---------- toast ---------- */
  var toastEl=el("div","tr-toast");toastEl.setAttribute("role","status");toastEl.setAttribute("aria-live","polite");de.appendChild(toastEl);var toastT=null;
  function toast(m){toastEl.textContent=m;toastEl.classList.add("on");clearTimeout(toastT);toastT=setTimeout(function(){toastEl.classList.remove("on");},1400);}
  function pop(n){if(RM||!n)return;n.classList.remove("tr-pop");void n.offsetWidth;n.classList.add("tr-pop");}
  function flash(n){if(!n)return;n.classList.remove("tr-flash");void n.offsetWidth;n.classList.add("tr-flash");}

  /* ---------- ย่อ/ขยายขนาดเนื้อหา — จำไว้ในเครื่องนี้ ---------- */
  var FZS=[.8,.9,1,1.1,1.2,1.35,1.5],FZ=1;var fz0=parseFloat(ls(FZKEY));if(FZS.indexOf(fz0)>=0)FZ=fz0;
  function fzApply(){de.style.setProperty("--fz",String(FZ));
    [].forEach.call(document.querySelectorAll(".tr-fz"),function(g){var o=g.querySelector("output");if(o)o.textContent=Math.round(FZ*100)+"%";
      var i=FZS.indexOf(FZ);g.querySelector("[data-trfz='-1']").disabled=i<=0;g.querySelector("[data-trfz='1']").disabled=i>=FZS.length-1;var r=g.querySelector("[data-trfz='0']");if(r)r.hidden=FZ===1;});}
  function fzStep(d){var i=FZS.indexOf(FZ);if(i<0)i=2;FZ=d===0?1:FZS[Math.max(0,Math.min(FZS.length-1,i+d))];ls(FZKEY,FZ===1?null:FZ);fzApply();}
  function fzBar(){var g=el("div","tr-fz");g.setAttribute("role","group");g.setAttribute("aria-label","ขนาดเนื้อหา");
    g.innerHTML="<span class='tr-fz-l'>ขนาดเนื้อหา</span><button type='button' class='press' data-trfz='-1' aria-label='ย่อเนื้อหา' title='ย่อ (ปุ่ม -)'>ก−</button><output aria-live='polite'>100%</output><button type='button' class='press' data-trfz='1' aria-label='ขยายเนื้อหา' title='ขยาย (ปุ่ม =)'>ก+</button><button type='button' class='press tr-fz-r' data-trfz='0' hidden>คืนค่า</button>";return g;}

  /* ---------- ซ่อนแถบซ้าย/ขวาบนคอม — จำไว้ในเครื่องนี้ ---------- */
  var PN={s:0,d:0};var pn0=ls(PNKEY);if(pn0){PN.s=pn0.s?1:0;PN.d=pn0.d?1:0;}
  var CHL='<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 6l-6 6 6 6"/></svg>',
      CHR='<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>';
  var rail={};
  function paneApply(){de.classList.toggle("tr-noside",!!PN.s);de.classList.toggle("tr-nodock",!!PN.d);
    if(!rail.s){rail.s=el("button","tr-rail tr-rail-l press",CHR+"<span>เมนู</span>");rail.s.type="button";rail.s.dataset.trpane="s";rail.s.setAttribute("aria-label","แสดงแถบซ้าย");rail.s.title="แสดงแถบซ้าย (ปุ่ม [)";
      rail.d=el("button","tr-rail tr-rail-r press",CHL+"<span>คะแนน</span>");rail.d.type="button";rail.d.dataset.trpane="d";rail.d.setAttribute("aria-label","แสดงแถบขวา");rail.d.title="แสดงแถบขวา (ปุ่ม ])";
      document.body.appendChild(rail.s);document.body.appendChild(rail.d);}}
  function paneToggle(k){PN[k]=PN[k]?0:1;ls(PNKEY,PN);paneApply();
    var a=document.activeElement;if(a&&a.dataset&&a.dataset.trpane){var f=PN[k]?rail[k]:document.querySelector(k==="s"?".tr-side [data-trpane]":".tr-dock [data-trpane]");if(f)try{f.focus({preventScroll:true});}catch(e){}}}

  /* ---------- ประวัติการทำรายวัน (นับข้อที่ตอบเอง/เปิดเฉลย MEQ ในวันนั้น) ---------- */
  function logToday(id){if(!id)return false;state.log=state.log||{};var k=dkey(),a=state.log[k]||[];
    if(a.indexOf(id)>=0)return false;a.push(id);state.log[k]=a.slice(-300);return true;}
  function dayCount(d){var a=(state.log||{})[dkey(d)];return a?a.length:0;}
  function streak(){var n=0,d=new Date();if(!dayCount(d))d.setDate(d.getDate()-1);while(dayCount(d)){n++;d.setDate(d.getDate()-1);}return n;}
  var pend=[];
  document.addEventListener("click",function(e){
    var b=e.target.closest&&e.target.closest(".choice,.reveal");if(!b||b.disabled)return;
    var a=b.closest("article.item[id^='it-']");if(a)pend.push(a.id.slice(3).replace(/--.*$/,""));
  },true);
  function flushPend(){if(!pend.length)return;var ids=pend,ch=false;pend=[];
    ids.forEach(function(id){var a=state.answers[id],sh=false;
      if(!(a&&!a.auto))for(var k in state.shown){if(k.indexOf(id+"#")===0){sh=true;break;}}
      if((a&&!a.auto)||sh){if(logToday(id))ch=true;}});
    if(ch)save();}

  /* ---------- ดัชนีข้อทั้งหมด ---------- */
  var IX=null;
  function idx(){if(IX)return IX;IX={};
    SETS.forEach(function(s){var B=BANK[s.k];if(!B)return;
      B.mcq.forEach(function(it){IX[it.id]={it:it,set:s.k,kind:"mcq",lec:it.lec,lecture:it.lecture};});
      B.meq.forEach(function(it){IX[it.id]={it:it,set:s.k,kind:"meq",lec:it.lec,lecture:it.lecture};});
      (B.old||[]).forEach(function(g){g.items.forEach(function(it){IX[it.id]={it:it,set:s.k,kind:"old",lec:it.lec||g.lec,lecture:it.lecture||g.lecture};});});});
    return IX;}
  function setStat(k){var B=BANK[k],t=0,d=0,r=0,w=0;
    function f(it){if(!it.choices)return;t++;var a=state.answers[it.id];if(a&&!a.auto){d++;if(a.ok)r++;else w++;}}
    B.mcq.forEach(f);(B.old||[]).forEach(function(g){g.items.forEach(f);});
    return {t:t,d:d,r:r,w:w,meq:B.meq.length};}
  function allStat(){var o={t:0,d:0,r:0,w:0,by:{}};SETS.forEach(function(s){var x=setStat(s.k);o.by[s.k]=x;o.t+=x.t;o.d+=x.d;o.r+=x.r;o.w+=x.w;});return o;}
  function wrongIn(set){var out=[],X=idx();Object.keys(X).forEach(function(id){var e=X[id];if(set&&e.set!==set)return;var a=state.answers[id];if(a&&!a.ok&&!a.auto)out.push(e);});return out;}
  function lecNum(a){var n=parseFloat(a);return isNaN(n)?1e9:n;}
  function lecsOf(k){var B=BANK[k],m={},out=[];
    function add(lec,name,kind,it){if(!lec)return;var L=m[lec];if(!L){L=m[lec]={lec:lec,name:name||"",n:0,o:0,t:0,d:0};out.push(L);}
      if(!L.name&&name)L.name=name;if(kind==="old")L.o++;else L.n++;
      if(it.choices){L.t++;var a=state.answers[it.id];if(a&&!a.auto)L.d++;}}
    B.mcq.concat(B.meq).forEach(function(it){add(it.lec,it.lecture,"new",it);});
    (B.old||[]).forEach(function(g){g.items.forEach(function(it){add(it.lec||g.lec,it.lecture||g.lecture,"old",it);});});
    out.sort(function(a,b){return lecNum(a.lec)-lecNum(b.lec)||String(a.lec).localeCompare(String(b.lec));});return out;}
  function modeCount(k,set){set=set||state.set;var B=BANK[set];
    if(k==="new")return newItems(set).length;
    if(k==="old")return (B.old||[]).reduce(function(a,g){return a+g.items.length;},0);
    if(k==="year")return yearItems(set).length;
    if(k==="hot")return hotList(set).length;
    if(k==="pic")return picItems("all").length;
    if(k==="yearall")return yaAll().length;
    if(k==="review")return rvUnits().length;
    return 1;}
  function firstOpen(set){var B=BANK[set],f=null;
    B.mcq.some(function(it){if(!state.answers[it.id]){f={it:it,kind:"mcq",lec:it.lec};return true;}return false;});
    if(f)return f;
    (B.old||[]).some(function(g){return g.items.some(function(it){if(it.choices&&!state.answers[it.id]){f={it:it,kind:"old",lec:it.lec||g.lec};return true;}return false;});});
    return f;}
  function examDays(){var t=new Date(EXAM+"T00:00:00"),n=new Date();n.setHours(0,0,0,0);return Math.round((t-n)/864e5);}

  /* ---------- ไอคอน ---------- */
  var S='<svg viewBox="0 0 24 24" aria-hidden="true">';
  var I={
    home:S+'<path d="M4 10.5 12 4l8 6.5V19a1.5 1.5 0 0 1-1.5 1.5H15v-6H9v6H5.5A1.5 1.5 0 0 1 4 19z"/></svg>',
    drill:S+'<rect x="4.5" y="3.5" width="15" height="17" rx="2"/><path d="M8 8.5h8M8 12h8M8 15.5h5"/></svg>',
    plus:S+'<path d="M12 5v14M5 12h14"/></svg>',
    quiz:S+'<path d="M4 7h3.5c2 0 3 1 4.5 3.5S14.5 17 16.5 17H20M4 17h3.5c1.2 0 2-.4 2.8-1.2M14.2 8.2c.7-.8 1.5-1.2 2.3-1.2H20M17.5 4.5 20 7l-2.5 2.5M17.5 14.5 20 17l-2.5 2.5"/></svg>',
    review:S+'<path d="M4.5 12a7.5 7.5 0 1 0 2.2-5.3M4.5 4.5v3.7h3.7"/><path d="M12 8.5V12l2.5 2"/></svg>',
    "new":S+'<path d="M7 3.5h7l4.5 4.5v11A1.5 1.5 0 0 1 17 20.5H7A1.5 1.5 0 0 1 5.5 19V5A1.5 1.5 0 0 1 7 3.5z"/><path d="M12 10.5v6M9 13.5h6"/></svg>',
    old:S+'<rect x="3.5" y="4.5" width="17" height="4" rx="1"/><path d="M5 8.5V18a1.5 1.5 0 0 0 1.5 1.5h11A1.5 1.5 0 0 0 19 18V8.5M10 12.5h4"/></svg>',
    year:S+'<rect x="4" y="5.5" width="16" height="14" rx="2"/><path d="M4 10h16M8.5 3.5v4M15.5 3.5v4"/></svg>',
    hot:S+'<path d="M12 21c3.6 0 6-2.4 6-5.8 0-3.4-2.6-5.2-3.4-8.7-1.6 1.6-2.2 3.2-2.2 4.6-1-.8-1.7-2-1.8-3.6C8.2 9.3 6 12 6 15.2 6 18.6 8.4 21 12 21z"/></svg>',
    yearall:S+'<path d="M12 4 3.5 8.5 12 13l8.5-4.5z"/><path d="M3.5 12.5 12 17l8.5-4.5M3.5 16.5 12 21l8.5-4.5"/></svg>',
    pic:S+'<rect x="3.5" y="4.5" width="17" height="15" rx="2"/><circle cx="9" cy="10" r="1.8"/><path d="M20.5 16l-5-5-8.5 8.5"/></svg>',
    wrong:S+'<circle cx="12" cy="12" r="8.5"/><path d="M9 9l6 6M15 9l-6 6"/></svg>',
    swap:S+'<path d="M7 7h11l-3-3M17 17H6l3 3"/></svg>',
    search:S+'<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4 4"/></svg>',
    ai:S+'<path d="M12 3.5l1.9 4.8 4.8 1.9-4.8 1.9L12 16.9l-1.9-4.8-4.8-1.9 4.8-1.9zM18.5 15l.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8z"/></svg>',
    pin:S+'<path d="M5.5 4.5h13v10l-5 5h-8z"/><path d="M13.5 19.5v-5h5"/></svg>',
    theme:S+'<path d="M19 14.5A7.5 7.5 0 0 1 9.5 5a7.5 7.5 0 1 0 9.5 9.5z"/></svg>',
    filter:S+'<path d="M4 6h16M7 12h10M10 18h4"/></svg>'
  };
  I.notes=S+'<path d="M5 19.5h3.5L19 9a2.5 2.5 0 0 0-3.5-3.5L5 16v3.5z"/><path d="m13.8 7.2 3.5 3.5"/></svg>';

  /* ---------- นำทาง ---------- */
  function top0(){window.scrollTo({top:0});}
  function go(view){V.view=view;keepUI();render();top0();}
  function pageOf(){if(V.view==="home")return "home";if(state.mode==="quiz")return "quiz";if(state.mode==="review")return "review";return "drill";}
  function goPage(p){
    if(p==="notes"){if(window.ENT_NOTES)window.ENT_NOTES.openIndex();return;}
    if(p==="home")return go("home");
    if(p==="drill"){if(state.mode==="quiz"||state.mode==="review")state.mode="new";}
    else state.mode=p;
    save();go("drill");}
  function setMode(k){
    if(k!=="quiz"&&k!=="review"&&!modeCount(k)){toast("หมวด "+setLbl(state.set)+" ไม่มี “"+modeLbl(k)+"”");return;}
    state.mode=k;if(k!=="new")state.part="all";save();go("drill");}
  function setSet(k,stay){
    if(!BANK[k])return;
    if(state.mode==="review"||state.mode==="yearall"||state.mode==="pic")state.mode="new";
    state.set=k;state.lec="all";save();
    if(!stay)V.view=V.view==="home"?"home":"drill";keepUI();render();if(V.view!=="home")top0();}
  function goLec(k,lec,want){state.set=k;state.part="all";state.lec=lec;
    var hasNew=newItems(k).some(function(it){return it.lec===lec;}),hasOld=BANK[k].old.some(function(g){return g.lec===lec;});
    if(want==="old"&&hasOld)state.mode="old";else if(want==="new"&&hasNew)state.mode="new";
    else if(state.mode==="old"&&hasOld)state.mode="old";
    else state.mode=hasNew?"new":"old";
    save();go("drill");}
  function scrollToItem(id){var n=document.getElementById("it-"+id);if(!n)return;
    try{n.scrollIntoView({block:"start",behavior:RM?"auto":"smooth"});}catch(e){n.scrollIntoView();}flash(n);}
  function jump(id){var e=idx()[id];if(!e)return;
    state.set=e.set;state.part="all";state.lec=e.lec;state.mode=e.kind==="old"?"old":"new";
    save();V.view="drill";keepUI();render();setTimeout(function(){scrollToItem(id);},60);}
  function openNext(){var f=firstOpen(state.set);
    if(!f){toast("ทำครบทุกข้อของ "+setLbl(state.set)+" แล้ว");return;}jump(f.it.id);}
  function wrongQuiz(){
    if(!wrongIn().length){toast("ยังไม่มีข้อที่ตอบผิด");return;}
    quiz.scope="all";quiz.pool="wrong";state.mode="quiz";save();V.view="drill";keepUI();qDraw();toast("สุ่มจากข้อที่เคยตอบผิด");}
  function aiOpen(){
    var fab=document.querySelector(".aiw-fab"),pn=document.querySelector(".aiw-panel");
    if(pn&&!pn.hidden){var ta=pn.querySelector("textarea");if(ta)ta.focus();return;}
    if(fab&&!fab.hidden){fab.click();return;}
    toast("ถาม AI ใช้ได้เมื่อเปิดหน้านี้ใน claude.ai ขณะล็อกอิน");}
  function lecShiftList(){return ["all"].concat(lecList().map(function(L){return L.lec;}));}
  function shift(k){
    if(V.view==="home"){var a=SETS.map(function(s){return s.k;}),i=a.indexOf(state.set),j=i+k;
      if(j<0||j>=a.length){toast(k<0?"นี่คือหมวดแรกแล้ว":"นี่คือหมวดสุดท้ายแล้ว");return;}
      V.dir=k;state.set=a[j];state.lec="all";save();render();toast((k<0?"‹ ":"")+SETS[j].label+(k>0?" ›":""));return;}
    if(["new","old","year","hot"].indexOf(state.mode)<0){toast("ปัดเปลี่ยนคาบใช้ได้ในข้อสอบใหม่ คลังเก่า ตามปี และออกบ่อย");return;}
    var L=lecShiftList(),i2=L.indexOf(state.lec),j2=i2+k;
    if(i2<0||j2<0||j2>=L.length){toast(k<0?"นี่คือคาบแรกแล้ว":"นี่คือคาบสุดท้ายแล้ว");return;}
    state.lec=L[j2];V.dir=k;render();top0();
    if(state.lec==="all")toast("ทุกหัวข้อ");else{var m=lecList().filter(function(x){return x.lec===state.lec;})[0];toast("Lec "+state.lec+(m?" "+shortName(m.name).slice(0,32):""));}}

  /* ---------- หน้าแรก ---------- */
  var home=document.getElementById("trHome");
  function viewHome(){
    var A=allStat(),now=new Date(),t=dayCount(now),ed=examDays(),cs=A.by[state.set],nx=firstOpen(state.set),acc=A.d?Math.round(A.r/A.d*100):0;
    var h="<section class='tr-home"+(V.dir>0?" tr-slide-l":V.dir<0?" tr-slide-r":"")+"'>";
    h+="<div class='tr-top'><div><h1>ENT Drill</h1><div class='tr-thai'>ข้อสอบ หู คอ จมูก · "+SETS.length+" หมวด</div><span class='tr-syncm'><i></i><span></span></span></div><div class='tr-top-r'>"+
      "<button type='button' class='tr-srch press' data-trpal='1' aria-label='ค้นหาข้อสอบ' title='ค้นหา (Ctrl K)'>"+I.search+"</button>"+
      (EXAM&&ed>=0?"<div class='tr-exam' title='"+esc(EXAML)+"'><b>"+(ed?"อีก "+ed+" วัน":"วันนี้")+"</b><small>"+esc(EXAML)+"</small></div>":"")+"</div></div>";
    h+="<div class='tr-hero-row'><section class='tr-hero' aria-label='ทำข้อสอบวันนี้'><div class='tr-hero-r'><div class='tr-hero-t'>"+
      "<span class='tr-kicker'>วันนี้ "+thaiDate(now)+"</span><h2>ทำข้อสอบวันนี้</h2><p>"+(t>=GOAL?"ครบเป้าแล้ว ทำไป "+t+" ข้อ":"ทำไปแล้ว "+t+" ข้อ จากเป้า "+GOAL+" ข้อ")+"</p></div>"+
      "<div class='tr-ring' style='--p:"+Math.min(1,t/GOAL).toFixed(2)+"' role='img' aria-label='ทำแล้ว "+t+" จาก "+GOAL+" ข้อ'><div class='tr-ring-in'><b>"+t+"/"+GOAL+"</b><small>ข้อ</small></div></div></div>"+
      (nx?"<button type='button' class='tr-next press' data-trnext='1'><span><small>ทำต่อ · "+esc(setLbl(state.set))+" · Lec "+esc(nx.lec)+"</small><b>"+esc(nx.it.topic||nx.it.q||nx.it.id)+"</b></span><i aria-hidden='true'>→</i></button>"
         :"<button type='button' class='tr-next press' data-trwrong='1'><span><small>"+esc(setLbl(state.set))+" ทำครบทุกข้อแล้ว</small><b>สุ่มทำข้อที่เคยตอบผิด</b></span><i aria-hidden='true'>→</i></button>")+"</section>";
    var days=[],mx=1;for(var i=6;i>=0;i--){var d=new Date();d.setDate(d.getDate()-i);var v=dayCount(d);mx=Math.max(mx,v);days.push([d,v,i===0]);}
    var tot=days.reduce(function(a,x){return a+x[1];},0),sk=streak();
    h+="<section class='tr-week' aria-label='7 วันล่าสุด'><h3>7 วันล่าสุด</h3><p>"+(sk?"ทำติดกัน "+sk+" วัน · ":"")+"รวม "+tot+" ข้อ</p><div class='tr-bars'>"+
      days.map(function(x){return "<div class='"+(x[2]?"today":"")+"'><b>"+x[1]+"</b><i style='height:"+Math.max(6,Math.round(x[1]/mx*80))+"px'></i><span>"+WD[x[0].getDay()].replace(".","")+"</span></div>";}).join("")+"</div></section></div>";
    h+="<div class='tr-tiles'>"+
      "<button type='button' class='tr-tile press' data-trpage='drill'><small>ตอบเองแล้ว</small><b>"+A.d+"<em>/"+A.t+"</em></b></button>"+
      "<button type='button' class='tr-tile press' data-trpage='drill'><small>ความแม่น</small><b>"+(A.d?acc+"<em>%</em>":"—")+"</b></button>"+
      "<button type='button' class='tr-tile press"+(A.w?" warn":"")+"' data-trwrong='1'><small>ข้อที่ผิด รอทวน</small><b>"+A.w+"</b></button>"+
      "<button type='button' class='tr-tile press tr-desk' data-trpage='review'><small>คาบที่ทวนแล้ว</small><b>"+rvUnits().length+"<em> คาบ</em></b></button></div>";
    h+="<div class='tr-whead'><h3>หมวด</h3><span>แตะเพื่อเลือกคาบ</span></div><div class='tr-grid'>";
    SETS.forEach(function(s){var x=A.by[s.k],full=x.t&&x.d>=x.t,cur=s.k===state.set,pc=x.t?Math.round(x.d*100/x.t):0,nL=lecsOf(s.k).length;
      h+="<button type='button' class='tr-card sys-"+esc(s.k)+" press"+(full?" done":"")+(cur?" cur":"")+"' data-trset='"+esc(s.k)+"' aria-label='"+esc(s.label)+" ทำแล้ว "+x.d+" จาก "+x.t+" ข้อ'>"+
        "<div class='tr-c-top'><span class='tr-c-no'>"+esc(s.label)+"</span>"+(cur?"<span class='tr-c-day'>กำลังทำ</span>":"")+"</div>"+
        "<div class='tr-c-t'>"+esc(NAME[s.k]||"")+" · "+nL+" คาบ</div>"+
        "<div class='tr-c-n'><b>"+x.d+"</b> / "+x.t+" ข้อ</div><div class='tr-c-bar'><i style='width:"+pc+"%'></i></div>"+
        "<div class='tr-c-foot'><span class='tr-tag "+(full?"ok":x.d?"go":"")+"'>"+(full?"✓ ครบแล้ว":x.d?"แม่น "+Math.round(x.r*100/x.d)+"%":"ยังไม่เริ่ม")+"</span>"+
        (x.w?"<span class='tr-tag bad'>ผิด "+x.w+"</span>":"")+(x.meq?"<span class='tr-tag'>MEQ/OSCE "+x.meq+"</span>":"")+"</div></button>";});
    h+="</div><p class='tr-hint'>ดับเบิลคลิกพื้นที่ว่าง หรือกดค้าง 2 วินาที เพื่อหมุนเลือกคาบ · ปัดซ้าย-ขวาเพื่อเปลี่ยนหมวด</p>";
    var bp=document.querySelector(".brand p"),ft=document.querySelector("footer.foot p");
    h+="<details class='tr-about'><summary>เกี่ยวกับ Ward Drill และที่มาของข้อสอบ</summary><div>"+(bp?"<p>"+bp.innerHTML+"</p>":"")+(ft?"<p>"+ft.innerHTML+"</p>":"")+
      "<button type='button' class='tr-btn press' data-trtheme='1'>โหมดสี: "+thName()+"</button></div></details>";
    home.innerHTML=h+"</section>";
  }

  /* ---------- หน้าต่างเลื่อนขึ้นจากด้านล่าง ---------- */
  var sh=el("dialog","tr-sheet");sh.setAttribute("aria-labelledby","trShT");document.body.appendChild(sh);var shClosing=false,railHome=null;
  function restoreRail(){if(!railHome)return;var r=document.querySelector(".tr-sheet .rail");if(r)railHome.p.insertBefore(r,railHome.n);railHome=null;}
  function closeSheet(after){if(shClosing||!sh.open){restoreRail();if(after)after();return;}shClosing=true;sh.classList.add("out");
    setTimeout(function(){if(sh.open)sh.close();sh.classList.remove("out");shClosing=false;restoreRail();if(after)after();},RM?0:170);}
  sh.addEventListener("cancel",function(e){e.preventDefault();closeSheet();});
  sh.addEventListener("click",function(e){if(e.target===sh)closeSheet();});
  function sheetHead(small,title){sh.className="tr-sheet";sh.innerHTML="<div class='tr-grab'></div>";
    var hd=el("div","tr-sh-head");hd.appendChild(el("div","tr-sh-ht","<small>"+small+"</small><h3 id='trShT'>"+title+"</h3>"));
    var x=el("button","tr-x press","✕");x.type="button";x.setAttribute("aria-label","ปิด");x.addEventListener("click",function(){closeSheet();});hd.appendChild(x);sh.appendChild(hd);}
  function openSetSheet(k){
    if(!BANK[k])return;restoreRail();var x=setStat(k),L=lecsOf(k);
    sheetHead(esc(setLbl(k))+" · ทำแล้ว "+x.d+"/"+x.t+" ข้อ"+(x.d?" · แม่น "+Math.round(x.r*100/x.d)+"%":""),esc(NAME[k]||setLbl(k)));sh.classList.add("sys-"+k);
    var body=el("div","tr-sh-body"),ol=el("ol","tr-sh-list");
    L.forEach(function(l){var li=el("li"),b=el("button","press "+(l.t&&l.d>=l.t?"ok":l.d?"part":"")+(k===state.set&&state.lec===l.lec?" cur":""));b.type="button";
      b.innerHTML="<span class='num' aria-hidden='true'>"+esc(l.lec)+"</span><span class='tt'>"+esc(shortName(l.name)||("Lec "+l.lec))+"</span><span class='qq'>"+(l.n?"ใหม่ "+l.n:"เก่า "+l.o)+"</span>";
      b.setAttribute("aria-label","Lec "+l.lec+" "+shortName(l.name)+" ทำแล้ว "+l.d+" จาก "+l.t);
      b.addEventListener("click",function(){closeSheet(function(){goLec(k,l.lec,l.n?"new":"old");});});li.appendChild(b);
      if(l.n&&l.o){li.className="has-old";var ob=el("button","press tr-sh-old");ob.type="button";ob.innerHTML="<b>เก่า</b><span>"+l.o+" ข้อ</span>";
        ob.setAttribute("aria-label","ข้อสอบเก่า Lec "+l.lec+" "+l.o+" ข้อ");
        ob.addEventListener("click",function(){closeSheet(function(){goLec(k,l.lec,"old");});});li.appendChild(ob);}
      ol.appendChild(li);});
    body.appendChild(ol);sh.appendChild(body);
    var ft=el("div","tr-sh-foot"),p=el("button","tr-btn primary press","ทำข้อสอบใหม่ทั้งหมวด · "+newItems(k).length+" ข้อ");p.type="button";
    p.addEventListener("click",function(){closeSheet(function(){state.set=k;state.lec="all";state.part="all";state.mode="new";save();go("drill");});});ft.appendChild(p);
    var ac=el("div","tr-sh-acts");
    [["old","คลังข้อสอบเก่า"],["year","MEQ/OSCE ตามปี"],["hot","ออกบ่อย"]].forEach(function(m){var n=modeCount(m[0],k);if(!n)return;
      var b=el("button","tr-btn press",esc(m[1])+" "+n);b.type="button";
      b.addEventListener("click",function(){closeSheet(function(){state.set=k;state.lec="all";state.part="all";state.mode=m[0];save();go("drill");});});ac.appendChild(b);});
    if(ac.children.length)ft.appendChild(ac);sh.appendChild(ft);sh.showModal();}
  function filtSummary(){var m=state.mode;
    if(["new","old","year","hot"].indexOf(m)>=0){if(state.lec==="all")return "ทุกคาบ"+(m==="new"&&state.part!=="all"?" · "+state.part:"");
      var x=lecList().filter(function(L){return L.lec===state.lec;})[0];return "Lec "+state.lec+(x?" "+shortName(x.name):"");}
    if(m==="quiz")return "ตั้งค่าชุดสุ่ม";if(m==="yearall")return "MED"+(YA&&YA.y?YA.y:"")+" · เลือกปีและ Part";if(m==="pic")return "เลือกข้อที่แสดง";if(m==="review")return "เลือกวันและคาบ";return "ตัวกรอง";}
  function openFilter(){
    var r=document.querySelector(".shell>.rail");if(!r)return;
    sheetHead(esc(setLbl(state.set))+" · "+esc(modeLbl(state.mode)),"ตัวกรองและปุ่มของหน้านี้");
    var body=el("div","tr-sh-body");sh.appendChild(body);
    railHome={p:r.parentNode,n:r.nextSibling};body.appendChild(r);
    var ft=el("div","tr-sh-foot"),p=el("button","tr-btn primary press","ดูข้อสอบ");p.type="button";p.addEventListener("click",function(){closeSheet();});ft.appendChild(p);sh.appendChild(ft);
    sh.showModal();}
  /* เลือกคาบในตัวกรองแล้วปิดเอง (capture: ปุ่มเดิม render ใหม่จนหลุดจาก DOM ก่อน bubble ถึง) */
  sh.addEventListener("click",function(e){var b=e.target.closest&&e.target.closest("#lecbar .lec,#rvlecs .lec");if(b&&railHome)setTimeout(function(){closeSheet();top0();},120);},true);

  /* ---------- แถบล่างลอย (มือถือ/แท็บเล็ต) ---------- */
  var nav=el("nav","tr-bnav");nav.setAttribute("aria-label","หน้าหลักของแอป");
  var NAV=[["home","หน้าแรก"],["drill","ข้อสอบ"],["plus","ทางลัด"],["quiz","สุ่มสอบ"],["notes","โน้ต"]],mb=null,nb={};
  NAV.forEach(function(x){var b=el("button","tr-bn"+(x[0]==="plus"?" tr-main":""));b.type="button";
    b.appendChild(el("span","tr-bn-ic",I[x[0]]));b.appendChild(el("span","tr-bn-t",x[1]));
    if(x[0]==="plus"){mb=b;b.setAttribute("aria-haspopup","menu");b.setAttribute("aria-expanded","false");b.setAttribute("aria-label","ทางลัด");}
    else b.addEventListener("click",function(){goPage(x[0]);});
    nb[x[0]]=b;nav.appendChild(b);});
  document.body.appendChild(nav);

  /* ---------- แถบซ้าย (คอม) ---------- */
  var side=el("aside","tr-side");side.setAttribute("aria-label","เมนูหลัก");document.body.appendChild(side);
  function renderSide(A){
    var pg=pageOf();
    var h="<div class='tr-sd-top'><div class='tr-sd-brand'><b>ENT Drill</b><span>หู คอ จมูก · ข้อสอบ</span></div><button type='button' class='tr-hide tr-hide-i press' data-trpane='s' aria-label='ซ่อนแถบซ้าย' title='ซ่อนแถบซ้าย (ปุ่ม [)'>"+CHL+"</button></div>"+
      "<button type='button' class='tr-sd-plus press' data-trplus='1'>"+I.plus+"ทางลัด</button>"+
      "<button type='button' class='tr-sd-search press' data-trpal='1'>"+I.search+"<span>ค้นหาข้อสอบ</span><span class='tr-kbd'>Ctrl K</span></button><nav class='tr-sd-nav'>";
    [["home","หน้าแรก","home"],["drill","ข้อสอบรายคาบ","drill"],["quiz","สุ่มทำข้อสอบ","quiz"],["notes","โน้ตของฉัน","notes"]].forEach(function(x){
      h+="<button type='button' class='press' data-trpage='"+x[0]+"'"+(pg===x[0]?" aria-current='page'":"")+">"+I[x[2]]+"<span>"+x[1]+"</span></button>";});
    h+="<button type='button' class='press' data-trwrong='1'>"+I.wrong+"<span>ข้อที่ผิด</span>"+(A.w?"<span class='n'>"+A.w+"</span>":"")+"</button>"+
      "<button type='button' class='press' data-trai='1'>"+I.ai+"<span>ถาม AI</span></button>"+
      "<button type='button' class='press' data-trpin='1'>"+I.pin+"<span>Post-it ห้ามลืม</span></button></nav><div class='tr-sd-h'>หมวด</div><div class='tr-sd-courses'>";
    SETS.forEach(function(s){var x=A.by[s.k],pr=x.t?x.d/x.t:0;
      h+="<button type='button' class='tr-sd-c sys-"+esc(s.k)+" press' data-trside='"+esc(s.k)+"'"+(s.k===state.set?" aria-current='true'":"")+">"+
        "<span class='mr' style='--p:"+pr.toFixed(2)+"'></span><b>"+esc(s.label)+"<small>"+esc(NAME[s.k]||"")+"</small></b><em>"+(x.d?Math.round(pr*100)+"%":"")+"</em></button>";});
    h+="</div><div class='tr-sd-foot'><span class='tr-syncm'><i></i><span></span></span><button type='button' class='tr-btn press' data-trtheme='1'>โหมดสี: "+thName()+"</button></div>";
    side.innerHTML=h;var sf=side.querySelector(".tr-sd-foot");sf.insertBefore(fzBar(),sf.firstChild);}

  /* ---------- แถบขวา (คอมจอกว้าง) ---------- */
  var dock=el("aside","tr-dock");dock.setAttribute("aria-label","เครื่องมือข้างจอ");document.body.appendChild(dock);
  function txt(id){var n=document.getElementById(id);return n?n.textContent:"";}
  function renderDock(){
    if(!WIDE.matches){dock.innerHTML="";return;}
    var w=wrongIn(state.set),pins=(ls(PINKEY)||[]).slice(-4).reverse(),rn=document.getElementById("railnote");
    var h="<div class='tr-dk-top'><button type='button' class='tr-hide press' data-trpane='d' aria-label='ซ่อนแถบขวา' title='ซ่อนแถบขวา (ปุ่ม ])'><span>ซ่อน</span>"+CHR+"</button></div>";
    h+="<section class='tr-dk'><div class='tr-dk-h'><h3>คะแนน</h3><small>"+esc(V.view==="home"?setLbl(state.set):modeLbl(state.mode))+"</small></div><div class='tr-dk-sc'>"+
      "<div><b>"+esc(txt("sc-done"))+"</b><span>ทำแล้ว</span></div><div><b>"+esc(txt("sc-right"))+"</b><span>ถูก</span></div><div class='acc'><b>"+esc(txt("sc-acc"))+"</b><span>ความแม่น</span></div></div>"+
      (rn&&V.view!=="home"?"<p class='tr-dk-note'>"+rn.innerHTML+"</p>":"")+"</section>";
    h+="<section class='tr-dk'><div class='tr-dk-h'><h3>ข้อที่ผิดใน "+esc(setLbl(state.set))+"</h3><small>"+w.length+" ข้อ</small></div>";
    h+=w.length?"<ul class='tr-wl'>"+w.slice(-5).reverse().map(function(e){return "<li><button type='button' class='press' data-trjump='"+esc(e.it.id)+"'><small>"+esc(e.it.id)+" · Lec "+esc(e.lec)+"</small><span>"+esc(e.it.topic||e.it.q||"")+"</span></button></li>";}).join("")+"</ul>"
      :"<p class='tr-empty'>ยังไม่มีข้อที่ตอบผิดในหมวดนี้</p>";
    h+="</section><section class='tr-dk'><div class='tr-dk-h'><h3>ปักจากหน้านี้ล่าสุด</h3><small>เครื่องนี้</small></div>";
    h+=pins.length?"<div class='tr-pins'>"+pins.map(function(p,i){return "<div class='tr-pn' style='--r:"+(i%2?1.2:-1.5)+"deg'><small>"+esc(p.k)+"</small>"+esc(p.t)+"</div>";}).join("")+"</div>"
      :"<p class='tr-empty'>กด “ปักไว้ใน post-it” ที่หัวข้อสอบ แล้วจะขึ้นที่นี่</p>";
    h+="</section><section class='tr-dk'><div class='tr-dk-h'><h3>คีย์ลัด</h3></div><ul class='tr-keys'>"+
      [["ค้นหาข้อสอบ","Ctrl K"],["ตอบข้อที่เห็นบนจอ","1–5"],["คาบก่อน-ถัดไป","Alt ← →"],["หมุนเลือกคาบ","ดับเบิลคลิก"],["ทางลัด","+"],["ย่อ/ขยายเนื้อหา","− ="],["ซ่อนแถบซ้าย / ขวา","[ ]"]]
        .map(function(x){return "<li><span>"+x[0]+"</span><span class='tr-kbd'>"+x[1]+"</span></li>";}).join("")+"</ul></section>";
    dock.innerHTML=h;}
  /* จำข้อที่กดปักไป Post-it (เฉพาะเครื่องนี้ ไว้โชว์ในแถบขวา) */
  document.addEventListener("click",function(e){
    var a=e.target.closest&&e.target.closest("a[href*='BRsYSzd35']");if(!a)return;var art=a.closest("article");if(!art)return;
    var id=String(art.id||"").replace(/^it-/,"").replace(/--.*$/,""),t=art.querySelector(".topic,.q,.stem");
    var arr=ls(PINKEY)||[];arr.push({k:id,t:String(t?t.textContent:id).slice(0,80),at:Date.now()});ls(PINKEY,arr.slice(-30));setTimeout(renderDock,50);
  },true);
  /* ถาม AI ติดข้างจอเมื่อเปิด (จอ ≥1400) */
  (function(){var tries=0,iv=setInterval(function(){
    var pn=document.querySelector(".aiw-panel");if(!pn){if(++tries>40)clearInterval(iv);return;}clearInterval(iv);
    function sync(){de.classList.toggle("tr-ai",WIDE.matches&&!pn.hidden);}
    new MutationObserver(sync).observe(pn,{attributes:true,attributeFilter:["hidden"]});sync();
    if(WIDE.addEventListener)WIDE.addEventListener("change",sync);},250);})();

  /* ---------- วงล้อทางลัด ---------- */
  var A=[["new","ข้อสอบ","ข้อสอบของหมวดนี้"],["notes","โน้ต","ไฮไลท์ เขียนมือ และโน้ตของฉัน"],["wrong","ข้อที่ผิด","สุ่มจากข้อที่เคยผิด"],["swap","สลับคาบ","เลือกคาบอื่นของหมวดนี้"],
    ["search","ค้นหา","หาข้อจากทุกหมวด"],["ai","ถาม AI","ถามเรื่องที่อ่านอยู่"],["pin","Post-it","กระดาน Post-it ห้ามลืม"],["theme","โหมดสี","สลับสว่าง/มืด"]];
  var N=A.length,RO=160,RI=78,GAP=1.6,PUSH=8,M=null;
  function pt(r,a){var t=a*Math.PI/180;return [r*Math.cos(t),r*Math.sin(t)];}
  function sector(a0,a1){var p1=pt(RO,a0),p2=pt(RO,a1),p3=pt(RI,a1),p4=pt(RI,a0),f=function(v){return v.toFixed(2);};
    return "M"+f(p1[0])+" "+f(p1[1])+"A"+RO+" "+RO+" 0 0 1 "+f(p2[0])+" "+f(p2[1])+"L"+f(p3[0])+" "+f(p3[1])+"A"+RI+" "+RI+" 0 0 0 "+f(p4[0])+" "+f(p4[1])+"Z";}
  function act(k){
    if(["new","old","year","hot","yearall","pic"].indexOf(k)>=0)return setMode(k);
    if(k==="notes"){if(window.ENT_NOTES)window.ENT_NOTES.openIndex();return;}
    if(k==="wrong")return wrongQuiz();
    if(k==="swap")return openWheel();
    if(k==="search")return openPal();
    if(k==="ai")return aiOpen();
    if(k==="pin"){window.open(POSTIT,"_blank","noopener");return;}
    if(k==="theme")return thCycle();}
  function openMenu(drag){
    if(M)return;if(sh.open)closeSheet();
    var ov=el("div","tr-rm");ov.setAttribute("role","menu");ov.setAttribute("aria-label","ทางลัด");
    var ring=el("div","tr-rm-ring");ov.appendChild(ring);
    var NS="http://www.w3.org/2000/svg",svg=document.createElementNS(NS,"svg");svg.setAttribute("class","tr-rm-svg");svg.setAttribute("viewBox","-170 -170 340 340");svg.setAttribute("aria-hidden","true");ring.appendChild(svg);
    var segs=[],its=[],wc=wrongIn().length;
    A.forEach(function(x,i){
      var a=-90+i*360/N,hh=180/N,pv=pt(PUSH,a);
      var g=document.createElementNS(NS,"g");g.setAttribute("class","tr-rm-seg");
      g.style.setProperty("--tx",pv[0].toFixed(1)+"px");g.style.setProperty("--ty",pv[1].toFixed(1)+"px");g.style.setProperty("--d",(i*24)+"ms");
      var pa=document.createElementNS(NS,"path");pa.setAttribute("d",sector(a-hh+GAP,a+hh-GAP));g.appendChild(pa);
      var gl=document.createElementNS(NS,"path");gl.setAttribute("class","tr-rm-glow");var o0=pt(RO+7,a-hh+GAP+2),o1=pt(RO+7,a+hh-GAP-2);
      gl.setAttribute("d","M"+o0[0].toFixed(2)+" "+o0[1].toFixed(2)+"A"+(RO+7)+" "+(RO+7)+" 0 0 1 "+o1[0].toFixed(2)+" "+o1[1].toFixed(2));g.appendChild(gl);
      svg.appendChild(g);segs.push(g);
      var c=pt((RO+RI)/2,a),it=el("button","tr-rm-it");it.type="button";it.setAttribute("role","menuitem");it.tabIndex=-1;
      it.style.setProperty("--x",c[0].toFixed(1)+"px");it.style.setProperty("--y",c[1].toFixed(1)+"px");it.style.setProperty("--tx",pv[0].toFixed(1)+"px");it.style.setProperty("--ty",pv[1].toFixed(1)+"px");it.style.setProperty("--d",(i*24)+"ms");
      it.innerHTML=I[x[0]];it.appendChild(el("span",null,x[1]));it.setAttribute("aria-label",x[1]+" "+x[2]);
      if(x[0]==="wrong"&&wc)it.appendChild(el("span","n",String(wc)));
      if(["old","year","hot","pic","yearall"].indexOf(x[0])>=0&&!modeCount(x[0]))it.classList.add("off");
      it.addEventListener("click",function(e){e.stopPropagation();pick(i);});
      ring.appendChild(it);its.push(it);});
    var hc=document.createElementNS(NS,"circle");hc.setAttribute("class","tr-rm-hubc");hc.setAttribute("r",RI-8);svg.appendChild(hc);
    var hub=el("div","tr-rm-hub");hub.appendChild(el("span","tg",esc(setLbl(state.set))));var hb=el("b",null,"ทางลัด"),hs=el("small",null,drag?"ลากไปที่ช่องแล้วปล่อย":"แตะช่องที่ต้องการ");hub.appendChild(hb);hub.appendChild(hs);ring.appendChild(hub);
    var tip=el("div","tr-rm-tip","แตะนอกวงหรือกด Esc เพื่อปิด");ov.appendChild(tip);
    document.body.appendChild(ov);mb.classList.add("on");mb.setAttribute("aria-expanded","true");
    var cx=0,cy=0,hl=-1,closing=false;
    function place(){
      if(DESK.matches){var lw=PN.s?72:264,rw=WIDE.matches&&!PN.d?376:0;cx=lw+(window.innerWidth-lw-rw)/2;cy=window.innerHeight/2;}
      else{var nbt=nav.getBoundingClientRect().top;cx=window.innerWidth/2;cy=Math.max(190,Math.min(nbt-RO-36,nbt/2+10));}
      ring.style.left=cx+"px";ring.style.top=cy+"px";tip.style.top=(cy+RO+18)+"px";}
    function setHl(i){if(i===hl)return;if(hl>=0){segs[hl].classList.remove("hl");segs[hl].querySelector(".tr-rm-glow").classList.remove("on");its[hl].classList.remove("hl");}hl=i;
      if(i>=0){segs[i].classList.add("hl");segs[i].querySelector(".tr-rm-glow").classList.add("on");its[i].classList.add("hl");hb.textContent=A[i][1];hs.textContent=A[i][2];if(navigator.vibrate&&drag)try{navigator.vibrate(4);}catch(e){}}
      else{hb.textContent="ทางลัด";hs.textContent=drag?"ลากไปที่ช่องแล้วปล่อย":"แตะช่องที่ต้องการ";}}
    function at(x,y){var dx=x-cx,dy=y-cy,d=Math.sqrt(dx*dx+dy*dy);if(d<RI*.7||d>RO+40)return{i:-1};var a=Math.atan2(dy,dx)*180/Math.PI+90;return{i:Math.round(((a%360)+360)%360/(360/N))%N};}
    function pick(i){if(closing||i<0)return;setHl(i);var s=segs[i];s.classList.remove("pick");void s.getBoundingClientRect();s.classList.add("pick");var k=A[i][0];setTimeout(function(){close(function(){act(k);});},RM?0:180);}
    function close(after){if(closing)return;closing=true;ov.classList.remove("on");ov.classList.add("out");mb.classList.remove("on");mb.setAttribute("aria-expanded","false");
      document.removeEventListener("keydown",key,true);window.removeEventListener("resize",place);window.removeEventListener("pointermove",mv,true);window.removeEventListener("pointerup",up,true);window.removeEventListener("pointercancel",up,true);
      setTimeout(function(){if(ov.parentNode)ov.remove();M=null;if(after)after();},RM?0:170);}
    function key(e){if(e.key==="Escape"){e.preventDefault();close();}
      else if(e.key==="ArrowRight"||e.key==="ArrowDown"){e.preventDefault();setHl((hl+1+N)%N);its[hl].focus({preventScroll:true});}
      else if(e.key==="ArrowLeft"||e.key==="ArrowUp"){e.preventDefault();setHl(hl<0?N-1:(hl-1+N)%N);its[hl].focus({preventScroll:true});}
      else if((e.key==="Enter"||e.key===" ")&&hl>=0){e.preventDefault();pick(hl);}}
    var dragging=!!drag,moved=false,sx=drag?drag.x:0,sy=drag?drag.y:0;
    function mv(e){var r=at(e.clientX,e.clientY);if(dragging&&(Math.abs(e.clientX-sx)>10||Math.abs(e.clientY-sy)>10))moved=true;if(e.pointerType==="mouse"||dragging)setHl(r.i);}
    function up(e){if(!dragging)return;dragging=false;if(moved){var r=at(e.clientX,e.clientY);if(r.i>=0)pick(r.i);else setHl(-1);}}
    window.addEventListener("pointermove",mv,true);window.addEventListener("pointerup",up,true);window.addEventListener("pointercancel",up,true);
    ov.addEventListener("click",function(e){if(e.target.closest&&e.target.closest(".tr-rm-it"))return;var r=at(e.clientX,e.clientY);if(r.i>=0)pick(r.i);else close();});
    document.addEventListener("keydown",key,true);window.addEventListener("resize",place);
    place();requestAnimationFrame(function(){if(!closing)ov.classList.add("on");});
    if(!drag)setTimeout(function(){if(!closing)try{its[0].focus({preventScroll:true});setHl(0);}catch(_){}},RM?0:120);
    M={close:close};}
  var lastPD=0;
  mb.addEventListener("pointerdown",function(e){if(e.button>0)return;lastPD=Date.now();e.preventDefault();if(M){M.close();return;}openMenu({x:e.clientX,y:e.clientY});});
  mb.addEventListener("click",function(){if(Date.now()-lastPD>800){if(M)M.close();else openMenu(null);}});

  /* ---------- วงล้อสลับคาบ (ดับเบิลคลิก / กดค้าง 2 วิ) ---------- */
  var W=null;
  function openWheel(){
    if(W)return;var L=lecsOf(state.set);if(!L.length)return;
    if(sh.open)closeSheet();
    var curI=0;L.forEach(function(l,i){if(l.lec===state.lec)curI=i;});
    var ov=el("div","tr-wheel");ov.setAttribute("role","dialog");ov.setAttribute("aria-modal","true");ov.setAttribute("aria-label","สลับคาบ");
    var head=el("div","tr-wh-head");head.appendChild(el("b",null,"สลับคาบ · "+esc(setLbl(state.set))));head.appendChild(el("span",null,L.length+" คาบในหมวดนี้"));ov.appendChild(head);
    var cl=el("button","tr-wh-close","✕");cl.type="button";cl.setAttribute("aria-label","ปิด");ov.appendChild(cl);
    var stage=el("div","tr-wh-stage");ov.appendChild(stage);
    var NS="http://www.w3.org/2000/svg",svg=document.createElementNS(NS,"svg");svg.setAttribute("class","tr-wh-arc");var circ=document.createElementNS(NS,"circle");svg.appendChild(circ);stage.appendChild(svg);
    var knob=el("div","tr-wh-knob");stage.appendChild(knob);
    ov.appendChild(el("div","tr-wh-foot","ลากขึ้นลงหรือหมุนลูกกลิ้งเพื่อเลื่อน แตะคาบเพื่อเปิด"));
    var nodes=L.map(function(l,i){
      var n=el("div","tr-wh-it");if(state.lec===l.lec)n.classList.add("cur");
      var inr=el("div","tr-wh-in");inr.style.setProperty("--d",(Math.min(6,Math.abs(i-curI))*40)+"ms");
      var lb=el("div","tr-wh-lbl");lb.appendChild(el("b",null,esc(shortName(l.name)||("Lec "+l.lec))));lb.appendChild(el("small",null,"ทำแล้ว "+l.d+"/"+l.t+" ข้อ"+(LEC[l.lec]&&LEC[l.lec].d?" · "+esc(LEC[l.lec].d):"")));
      var c=el("button","tr-wh-chip",esc(l.lec));c.type="button";c.setAttribute("aria-label","Lec "+l.lec+" "+shortName(l.name));
      var full=l.t&&l.d>=l.t;c.appendChild(el("span","dd"+(full?" ok":""),full?"✓":l.d+"/"+l.t));
      inr.appendChild(lb);inr.appendChild(c);n.appendChild(inr);stage.appendChild(n);return n;});
    document.body.appendChild(ov);document.body.classList.add("tr-lock");
    var wt=null,p=curI,anim=null,R=0,x0=0,cy=0,STEP=92,shown=-1,busy=false,closing=false;
    function geo(){var sw=stage.clientWidth,shh=stage.clientHeight;R=Math.max(shh*.78,440);x0=sw-148;cy=shh/2;var ax=x0+96,cx=ax+R;
      circ.setAttribute("cx",cx);circ.setAttribute("cy",cy);circ.setAttribute("r",R);circ.style.setProperty("--len",Math.ceil(2*Math.PI*R));knob.style.left=ax+"px";knob.style.top=cy+"px";}
    function paint(){
      for(var i=0;i<nodes.length;i++){var k=i-p,a=k*STEP/R,n=nodes[i],ak=Math.abs(k);
        if(ak>6){n.style.visibility="hidden";continue;}n.style.visibility="";
        var x=x0+R*(1-Math.cos(a))+36,y=cy+R*Math.sin(a),sc=Math.max(.72,1-ak*.07);
        n.style.transform="translate("+x+"px,"+y+"px) translate(-100%,-50%) rotate("+(-a)+"rad) scale("+sc+")";
        n.style.opacity=Math.max(0,1-ak*.2);n.style.zIndex=String(100-Math.round(ak*10));}
      var c=Math.round(p);if(c!==shown){if(shown>=0&&nodes[shown])nodes[shown].classList.remove("on");shown=c;if(nodes[c])nodes[c].classList.add("on");if(anim&&navigator.vibrate)try{navigator.vibrate(4);}catch(e){}}}
    function clamp(v){return Math.max(0,Math.min(L.length-1,v));}
    function goTo(t,done){t=clamp(t);cancelAnimationFrame(anim);
      if(RM){p=t;paint();anim=null;if(done)done();return;}
      var from=p,t0=performance.now(),dur=Math.min(520,220+Math.abs(t-from)*70);
      (function f(now){if(closing&&!done)return;var u=Math.min(1,(now-t0)/dur),e=1-Math.pow(1-u,3);p=from+(t-from)*e;paint();
        if(u<1)anim=requestAnimationFrame(f);else{anim=null;if(done)done();}})(t0);}
    function choose(i){if(busy)return;busy=true;goTo(i,function(){nodes[i].classList.add("pick");setTimeout(function(){close(function(){goLec(state.set,L[i].lec);});},RM?0:260);});}
    function close(after){if(closing)return;closing=true;busy=true;cancelAnimationFrame(anim);clearTimeout(wt);ov.classList.remove("on");ov.classList.add("out");
      document.removeEventListener("keydown",key,true);window.removeEventListener("resize",rs);
      setTimeout(function(){if(ov.parentNode)ov.remove();W=null;document.body.classList.remove("tr-lock");if(after)after();},RM?0:200);}
    function key(e){if(closing)return;if(e.key==="Escape"){e.preventDefault();close();}
      else if(e.key==="ArrowDown"||e.key==="ArrowRight"){e.preventDefault();goTo(Math.round(p)+1);}
      else if(e.key==="ArrowUp"||e.key==="ArrowLeft"){e.preventDefault();goTo(Math.round(p)-1);}
      else if(e.key==="Enter"||e.key===" "){if(document.activeElement===cl)return;e.preventDefault();choose(Math.round(p));}}
    function rs(){if(!closing){geo();paint();}}
    var drag=null;
    ov.addEventListener("pointerdown",function(e){if(e.target===cl)return;cancelAnimationFrame(anim);anim=null;drag={tg:e.target,y:e.clientY,p:p,v:0,moved:0,id:e.pointerId,ly:e.clientY,lt:performance.now()};try{ov.setPointerCapture(e.pointerId);}catch(_){}});
    ov.addEventListener("pointermove",function(e){if(!drag||e.pointerId!==drag.id)return;var dy=e.clientY-drag.y;drag.moved=Math.max(drag.moved,Math.abs(dy));
      var now=performance.now(),dt=Math.max(1,now-drag.lt);drag.v=.8*((drag.ly-e.clientY)/STEP/dt)+.2*drag.v;drag.ly=e.clientY;drag.lt=now;
      var np=drag.p-dy/STEP;if(np<0)np=np*.35;else if(np>L.length-1)np=L.length-1+(np-L.length+1)*.35;p=np;paint();});
    function up(e){if(!drag||e.pointerId!==drag.id)return;var d=drag;drag=null;
      if(d.moved<8){var tg=d.tg||e.target,c=tg.closest&&tg.closest(".tr-wh-chip,.tr-wh-lbl");
        if(c){var i=nodes.indexOf(c.closest(".tr-wh-it"));if(i>=0){choose(i);return;}}
        if(!(tg.closest&&tg.closest(".tr-wh-it"))&&e.clientX<stage.getBoundingClientRect().left+40){close();return;}
        goTo(Math.round(p));return;}
      goTo(Math.round(p+d.v*220));}
    ov.addEventListener("pointerup",up);ov.addEventListener("pointercancel",up);
    ov.addEventListener("wheel",function(e){e.preventDefault();cancelAnimationFrame(anim);anim=null;p=clamp(p+e.deltaY/(e.deltaMode===1?3:120));paint();clearTimeout(wt);wt=setTimeout(function(){goTo(Math.round(p));},120);},{passive:false});
    cl.addEventListener("click",function(){close();});
    ov.addEventListener("click",function(e){e.stopPropagation();});
    document.addEventListener("keydown",key,true);window.addEventListener("resize",rs);
    geo();paint();
    requestAnimationFrame(function(){if(closing)return;ov.classList.add("on");var c=nodes[curI]&&nodes[curI].querySelector(".tr-wh-chip");if(c)try{c.focus({preventScroll:true});}catch(_){}});
    W={close:close};}
  /* ไม่เริ่มบนข้อสอบ/เฉลย/ตาราง/ภาพ เพื่อไม่แย่งการเลือกข้อความไปถาม AI */
  var SKIP="input,textarea,select,[contenteditable],dialog,button,a,label,summary,.item,.oldgrp,.panel,.vign,table,.tablewrap,.qfig,.aiw-panel,.aiw-sel,.tr-wheel,.tr-rm,.tr-bnav,.tr-side,.tr-dock,.tr-pal,.strip,.rail,.tr-card,.tr-hero";
  var lastPT="mouse";
  document.addEventListener("pointerdown",function(e){lastPT=e.pointerType||"mouse";},true);
  document.addEventListener("dblclick",function(e){
    if(lastPT!=="mouse")return;var t=e.target;if(!t||!t.closest||t.closest(SKIP))return;
    try{var sl=window.getSelection();if(sl)sl.removeAllRanges();}catch(_){}
    openWheel();});
  var hold=null,lring=null;
  function endHold(){if(!hold)return;clearTimeout(hold.t);clearTimeout(hold.rt);hold=null;document.body.classList.remove("tr-arm");if(lring){var r=lring;lring=null;r.classList.remove("go");setTimeout(function(){r.remove();},200);}}
  document.addEventListener("touchstart",function(e){
    endHold();if(W||M||sh.open||PAL||e.touches.length!==1)return;var t=e.target;if(!t||!t.closest||t.closest(SKIP))return;
    var tc=e.touches[0];hold={x:tc.clientX,y:tc.clientY};document.body.classList.add("tr-arm");
    hold.rt=setTimeout(function(){if(!hold)return;lring=el("div","tr-lp",'<svg viewBox="0 0 72 72" aria-hidden="true"><circle cx="36" cy="36" r="32"/></svg>');lring.style.left=hold.x+"px";lring.style.top=hold.y+"px";de.appendChild(lring);requestAnimationFrame(function(){if(lring)lring.classList.add("go");});},250);
    hold.t=setTimeout(function(){if(!hold)return;endHold();if(navigator.vibrate)try{navigator.vibrate(12);}catch(_){}
      var until=Date.now()+900;document.addEventListener("click",function sup(ev){document.removeEventListener("click",sup,true);if(Date.now()<until){ev.preventDefault();ev.stopPropagation();}},true);openWheel();},2000);
  },{passive:true});
  document.addEventListener("touchmove",function(e){if(!hold)return;var tc=e.touches[0];if(!tc||Math.abs(tc.clientX-hold.x)>10||Math.abs(tc.clientY-hold.y)>10)endHold();},{passive:true});
  document.addEventListener("touchend",endHold,{passive:true});
  document.addEventListener("touchcancel",endHold,{passive:true});
  document.addEventListener("contextmenu",function(e){if(hold||W)e.preventDefault();});
  document.addEventListener("scroll",function(){if(hold)endHold();},{passive:true,capture:true});

  /* ---------- ปัดซ้าย-ขวา ---------- */
  function blocked(t){
    if(!t||!t.closest)return true;
    if(t.closest("input,textarea,select,dialog,.tr-rm,.tr-wheel,.tr-bnav,.aiw-panel,.qfig,.tr-pal"))return true;
    for(var n=t;n&&n!==document.body;n=n.parentElement){var cs=getComputedStyle(n);if((cs.overflowX==="auto"||cs.overflowX==="scroll")&&n.scrollWidth>n.clientWidth+2)return true;}
    return false;}
  var sx=0,sy=0,stt=0,okT=false;
  document.addEventListener("touchstart",function(e){if(e.touches.length!==1){okT=false;return;}var t=e.touches[0];sx=t.clientX;sy=t.clientY;stt=Date.now();
    okT=!blocked(e.target)&&!sh.open&&!W&&!M&&!PAL&&!(window.getSelection&&String(window.getSelection()).length);},{passive:true});
  document.addEventListener("touchend",function(e){if(!okT)return;okT=false;var t=e.changedTouches[0],dx=t.clientX-sx,dy=t.clientY-sy;
    if(Date.now()-stt>800||Math.abs(dx)<70||Math.abs(dy)>Math.abs(dx)*.5)return;shift(dx<0?1:-1);},{passive:true});

  /* ---------- ค้นหาข้อสอบทุกหมวด (Ctrl K) ---------- */
  var PAL=null,SIDX=null;
  function searchIdx(){if(SIDX)return SIDX;SIDX=[];var X=idx();
    SETS.forEach(function(s){lecsOf(s.k).forEach(function(l){SIDX.push({lec:l.lec,set:s.k,t:"Lec "+l.lec+" "+shortName(l.name),sub:s.label+" · "+(l.n?"ข้อใหม่ "+l.n:"")+(l.n&&l.o?" · ":"")+(l.o?"ข้อเก่า "+l.o:""),k:"คาบ",s:(l.lec+" "+l.name).toLowerCase()});});});
    Object.keys(X).forEach(function(id){var e=X[id],it=e.it,t=it.topic||it.q||id;
      SIDX.push({id:id,set:e.set,t:t,sub:id+" · Lec "+e.lec+" "+shortName(e.lecture||""),k:e.kind==="old"?"ข้อเก่า":e.kind==="meq"?(it.part||"MEQ"):"MCQ",
        s:(id+" "+t+" "+(e.lecture||"")+" "+String(it.stem||it.vignette||"").slice(0,400)).toLowerCase()});});
    return SIDX;}
  function openPal(){
    if(PAL)return;if(sh.open)closeSheet();
    var ov=el("div","tr-pal"),box=el("div","tr-pal-box");ov.appendChild(box);ov.setAttribute("role","dialog");ov.setAttribute("aria-modal","true");ov.setAttribute("aria-label","ค้นหาข้อสอบ");
    var iw=el("div","tr-pal-in",I.search);var inp=el("input");inp.type="search";inp.placeholder="ค้นหา เช่น tamponade, AKI, C-MCQ-12";inp.setAttribute("aria-label","ค้นหา");iw.appendChild(inp);box.appendChild(iw);
    var ul=el("ul","tr-pal-list");ul.setAttribute("role","listbox");box.appendChild(ul);
    box.appendChild(el("div","tr-pal-foot","<span><span class='tr-kbd'>↑ ↓</span> เลือก</span><span><span class='tr-kbd'>Enter</span> เปิด</span><span><span class='tr-kbd'>Esc</span> ปิด</span><span>ค้นจาก "+SETS.length+" หมวด</span>"));
    document.body.appendChild(ov);var sel=0,res=[];
    function hl(t,q){if(!q)return esc(t);var i=t.toLowerCase().indexOf(q.toLowerCase());return i<0?esc(t):esc(t.slice(0,i))+"<mark>"+esc(t.slice(i,i+q.length))+"</mark>"+esc(t.slice(i+q.length));}
    function draw(){var q=inp.value.trim().toLowerCase(),X=searchIdx();
      res=q?X.filter(function(x){return x.s.indexOf(q)>=0||(x.sub+" "+setLbl(x.set)).toLowerCase().indexOf(q)>=0;}).slice(0,14):X.filter(function(x){return x.lec&&x.set===state.set;});
      sel=Math.min(sel,Math.max(0,res.length-1));ul.innerHTML="";
      if(!res.length){ul.appendChild(el("li","tr-pal-empty","ไม่พบ ลองคำอื่น หรือพิมพ์รหัสข้อ"));return;}
      res.forEach(function(x,i){var li=el("li"),b=el("button",i===sel?"on":"","<span class='pc'>"+esc(setLbl(x.set))+" · "+esc(x.k)+"</span><span class='pt'>"+hl(x.t,inp.value.trim())+"<small>"+esc(x.sub)+"</small></span>");b.type="button";b.setAttribute("role","option");
        b.addEventListener("mousemove",function(){if(sel!==i){sel=i;draw();}});b.addEventListener("click",function(){choose(i);});li.appendChild(b);ul.appendChild(li);});}
    function choose(i){var x=res[i];if(!x)return;close();if(x.id)jump(x.id);else goLec(x.set,x.lec);}
    function close(){if(!PAL)return;PAL=null;ov.remove();}
    inp.addEventListener("input",function(){sel=0;draw();});
    inp.addEventListener("keydown",function(e){if(e.key==="ArrowDown"){e.preventDefault();sel=Math.min(res.length-1,sel+1);draw();}else if(e.key==="ArrowUp"){e.preventDefault();sel=Math.max(0,sel-1);draw();}else if(e.key==="Enter"){e.preventDefault();choose(sel);}else if(e.key==="Escape"){e.preventDefault();close();}});
    ov.addEventListener("mousedown",function(e){if(e.target===ov)close();});
    PAL={close:close};draw();inp.focus();}

  /* ---------- คีย์บอร์ด ---------- */
  document.addEventListener("keydown",function(e){
    if((e.ctrlKey||e.metaKey)&&(e.key==="k"||e.key==="K")&&!PAL){e.preventDefault();openPal();return;}
    var tg=e.target&&e.target.tagName;if(tg==="INPUT"||tg==="TEXTAREA"||tg==="SELECT"||(e.target&&e.target.isContentEditable))return;
    if(PAL||W||M||sh.open)return;
    if(e.key==="/"&&DESK.matches){e.preventDefault();openPal();return;}
    if(e.altKey&&(e.key==="ArrowLeft"||e.key==="ArrowRight")){e.preventDefault();shift(e.key==="ArrowLeft"?-1:1);return;}
    if(e.key==="+"&&!e.ctrlKey&&!e.metaKey){e.preventDefault();openMenu(null);return;}
    if((e.key==="["||e.key==="]")&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&DESK.matches){if(e.key==="]"&&!WIDE.matches)return;e.preventDefault();paneToggle(e.key==="["?"s":"d");return;}
    if((e.key==="-"||e.key==="=")&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&V.view!=="home"){e.preventDefault();fzStep(e.key==="-"?-1:1);return;}
  });

  /* ---------- คลิกในชั้นนี้ ---------- */
  document.addEventListener("click",function(e){
    var b=e.target.closest&&e.target.closest("button");if(!b||!b.dataset)return;var d=b.dataset;
    if(d.trnext){pop(b);openNext();return;}
    if(d.trset){pop(b);openSetSheet(d.trset);return;}
    if(d.trpage){goPage(d.trpage);return;}
    if(d.trside){setSet(d.trside);return;}
    if(d.trwrong){wrongQuiz();return;}
    if(d.trjump){jump(d.trjump);return;}
    if(d.trplus){openMenu(null);return;}
    if(d.trpal){openPal();return;}
    if(d.trfilt){openFilter();return;}
    if(d.trai){aiOpen();return;}
    if(d.trpin){window.open(POSTIT,"_blank","noopener");return;}
    if(d.trtheme){thCycle();return;}
    if(d.trfz!=null){fzStep(+d.trfz);return;}
    if(d.trpane){paneToggle(d.trpane);return;}
  });

  /* ---------- สถานะบันทึกบัญชี (สำเนาจาก #lsync) ---------- */
  function syncMirror(){var s=document.getElementById("lsync");if(!s)return;var t=s.textContent.trim(),c=s.className;
    [].forEach.call(document.querySelectorAll(".tr-syncm"),function(m){m.className="tr-syncm"+(/cloud/.test(c)?" cloud":"")+(/busy/.test(c)?" busy":"");m.title=s.title||"";var sp=m.querySelector("span");if(sp)sp.textContent=t;});}

  /* ---------- หลัง render ทุกครั้ง ---------- */
  var lastView="";
  function paint(){
    var A=allStat();
    if(DESK.matches)renderSide(A);else side.innerHTML="";
    renderDock();syncMirror();fzApply();paneApply();}
  function after(){
    /* สีประจำหมวด (ผู้ใช้ขอ 13 พ.ย.): ทั้งหน้าใช้สีของหมวดที่เลือก (html[data-set]) · แถบหมวดแต่ละปุ่มใช้สีของตัวเอง */
    [].forEach.call(document.querySelectorAll("#setbar .tab"),function(b,i){if(SETS[i])b.classList.add("sys-"+SETS[i].k);});
    document.body.dataset.view=V.view;keepUI();
    flushPend();
    var pg=pageOf();Object.keys(nb).forEach(function(k){if(k===pg)nb[k].setAttribute("aria-current","page");else nb[k].removeAttribute("aria-current");});
    if(V.view==="home"){viewHome();}
    else{var st=document.getElementById("stream");
      if(st&&!st.querySelector(":scope>.tr-tools")){var tb=el("div","tr-tools"),fb=el("button","tr-filt press",I.filter+"<span></span>");fb.type="button";fb.dataset.trfilt="1";
        fb.querySelector("span").textContent=filtSummary();fb.setAttribute("aria-label","ตัวกรอง: "+filtSummary());tb.appendChild(fb);tb.appendChild(fzBar());st.insertBefore(tb,st.firstChild);}
      if(V.dir&&!RM&&st){var c=st.children[1];if(c)c.classList.add(V.dir>0?"tr-slide-l":"tr-slide-r");}
      if(home.innerHTML)home.innerHTML="";}
    if(lastView!==V.view){lastView=V.view;}
    V.dir=0;paint();}
  /* ข้อมูลที่ใช้ในหน้าแรกเปลี่ยนตามบัญชี → render ใหม่ทั้งชุด */
  /* ลิงก์ตรงจาก Lecture Dashboard (#cardio-13, #review~…) → เปิดหน้าข้อสอบเสมอ */
  window.addEventListener("hashchange",function(){if(String(location.hash||"").length>1&&V.view!=="drill"){V.view="drill";keepUI();render();window.scrollTo(0,0);}});
  if(DESK.addEventListener){DESK.addEventListener("change",paint);WIDE.addEventListener("change",paint);NARROW.addEventListener("change",function(){if(!NARROW.matches&&railHome)closeSheet();});}
  return {after:after,syncMirror:syncMirror,toast:toast,openWheel:openWheel,openMenu:openMenu,openPal:openPal,openSetSheet:openSetSheet,view:function(){return V.view;}};
})();
var renderBase=render;
render=function(){renderBase();try{TR.after();}catch(e){if(window.console)console.error(e);}};
var renderSyncBase=renderSync;
renderSync=function(){renderSyncBase();try{TR.syncMirror();}catch(e){}};

if(window.ENT_NOTES)window.ENT_NOTES.init({BANK:BANK,LEC:LEC,SETS:SETS,state:state,save:save,render:render,md:md,inline:inline,esc:esc,shortName:shortName,setLabel:setLabel,toast:function(m){try{TR.toast(m);}catch(e){}}});
render();renderSync();
};
