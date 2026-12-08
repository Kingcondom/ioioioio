/* ENT Drill: คัดลอกจาก MED421 learn hl.js (8 ธ.ค. 2569) — เปลี่ยนเฉพาะชื่อคีย์ localStorage เป็น ent-drill-note-* */
/* hl.js — ไฮไลท์ + เขียนมือบนบทเรียน MED421 learn (ผู้ใช้ขอ 24 พ.ย. 2569)
   โหลดก่อนสคริปต์หลักของ index.html · ตัวหน้าเว็บเรียก window.HLINK_INIT({state,save,lecOf,lecHidden,say}) ตอนเริ่ม
   และใช้ window.HLX (normHL/normInk/mergeHL/mergeInk) ในตัวซิงก์โน้ต · สไตล์อยู่ใน hl.css */
(function(){
"use strict";
var INKCAP=140000;   /* เพดานข้อมูลเส้น (ตัวอักษร JSON) กันเอกสารโน้ตบนบัญชีเต็ม */
function normHL(o){
  var r={};if(!o||typeof o!=="object")return r;
  Object.keys(o).sort().forEach(function(k){
    var a=o[k];if(!Array.isArray(a))return;
    var out=a.filter(function(x){return Array.isArray(x)&&x.length>=3&&isFinite(x[0])&&isFinite(x[1])&&x[1]>x[0]&&x[0]>=0&&x[2]>=0&&x[2]<4;})
      .map(function(x){return [Math.floor(x[0]),Math.floor(x[1]),Math.floor(x[2])];})
      .sort(function(m,n){return m[0]-n[0];}).slice(0,600);
    if(out.length)r[k]=out;
  });
  return r;
}
/* รูปแบบเส้น: รหัส 0-14 = [รหัส,x,y,x,y,...] (เส้นเดิม)
   รหัส 100-114 = เส้นแรงกด [รหัส,x,y,w,x,y,w,...] w = ความหนา ×10 (Apple Pencil 26 พ.ย. 2569)
   รหัส 200-214 = เส้นระบายเงา (เอียงปากกา) แบบเดียวกับแรงกด แต่วาดโปร่ง */
/* รหัสเส้น: 0-14 ปากกา · 100-114 แรงกด · 200-214 ระบายเงา · 300-319 ปากกาเน้น (สีจากชุดเดิม)
   1000 ขึ้นไป = สีเลือกเอง (1 ธ.ค. 2569): 1000 + ((RGB×8 + ชนิด)×8 + ขนาด) ชนิด 0 ปากกา 1 แรงกด 2 เงา 3 ปากกาเน้น */
var CX=1000;
function xParts(c){var x=c-CX;return {sz:x%8,ty:Math.floor(x/8)%8,rgb:Math.floor(x/64)};}
function mkX(rgb,ty,sz){return CX+((rgb&0xffffff)*8+ty)*8+sz;}
function kindOf(c){if(c>=CX)return xParts(c).ty;if(c>=300)return 3;if(c>=200)return 2;if(c>=100)return 1;return 0;}
function sizeOf(c){if(c>=CX)return xParts(c).sz;if(c>=300)return Math.floor((c-300)/4);return Math.floor((c%100)/3);}
function colOf(c){if(c>=CX)return -1;if(c>=300)return (c-300)%4;return (c%100)%3;}
function hexOf(c){var h=xParts(c).rgb.toString(16);return "#"+("000000"+h).slice(-6);}
function okCode(c){
  if(typeof c!=="number"||c!==Math.floor(c))return false;
  if(c>=CX){if(c>=CX+64*16777216)return false;var x=xParts(c);return x.ty<4&&x.sz<5;}
  return c>=0&&c<15||c>=100&&c<115||c>=200&&c<215||c>=300&&c<320;
}
function stOf(c){var k=kindOf(c);return (k===1||k===2)?3:2;}
function okStroke(s){
  if(!Array.isArray(s)||s.length<3||s.length>=6000)return false;
  var c=s[0];if(!okCode(c))return false;
  var st=stOf(c);if((s.length-1)%st!==0||s.length<1+st)return false;
  return s.every(function(v){return typeof v==="number"&&isFinite(v);});
}
function cleanStroke(s,ymax,xmax){
  var st=stOf(s[0]);
  return s.map(function(v,i){if(!i)return Math.floor(v);var j=(i-1)%st;return j===0?Math.max(0,Math.min(xmax||1000,Math.round(v))):j===1?Math.max(0,Math.min(ymax,Math.round(v))):Math.max(2,Math.min(80,Math.round(v)));});
}
function normInk(o){
  var r={};if(!o||typeof o!=="object")return r;
  Object.keys(o).sort().forEach(function(k){
    var a=o[k];if(!Array.isArray(a))return;
    var out=a.filter(okStroke).map(function(s){return cleanStroke(s,200000);}).slice(0,800);
    if(out.length)r[k]=out;
  });
  return r;
}
/* เพิ่มช่วงไฮไลท์ [a,b) สี c เข้ารายการที่ไม่ซ้อนกัน: สีเดียวกันรวมกัน สีต่างกันตัดของเดิมให้ */
function hlAdd(list,a,b,c){
  var out=[];
  (list||[]).forEach(function(x){
    if(x[1]<=a||x[0]>=b){out.push(x);return;}
    if(x[2]===c){a=Math.min(a,x[0]);b=Math.max(b,x[1]);return;}
    if(x[0]<a)out.push([x[0],a,x[2]]);
    if(x[1]>b)out.push([b,x[1],x[2]]);
  });
  out.push([a,b,c]);
  out.sort(function(m,n){return m[0]-n[0];});
  return out;
}
function mergeHL(a,b){
  var r={};a=normHL(a);b=normHL(b);
  Object.keys(a).forEach(function(k){r[k]=a[k];});
  Object.keys(b).forEach(function(k){b[k].forEach(function(x){r[k]=hlAdd(r[k]||[],x[0],x[1],x[2]);});});
  return normHL(r);
}
function mergeInk(a,b){
  var r={};a=normInk(a);b=normInk(b);
  Object.keys(a).forEach(function(k){r[k]=a[k].slice();});
  Object.keys(b).forEach(function(k){
    var seen={};(r[k]||[]).forEach(function(s){seen[s.join(",")]=1;});
    b[k].forEach(function(s){if(!seen[s.join(",")])(r[k]=r[k]||[]).push(s);});
  });
  return normInk(r);
}
window.HLX={normHL:normHL,normInk:normInk,mergeHL:mergeHL,mergeInk:mergeInk};
/* ---------- แผ่นโน้ตรายคาบ (ผู้ใช้ขอ 25 พ.ย. 2569) ----------
   หนึ่งคาบ = หนึ่งแผ่น ใช้ร่วมกันทุกหัวข้อย่อยในคาบนั้น · คีย์ "ชุดวิชา|คาบ"
   {s:[[สี,x,y,x,y,...]], c:[[id,x,y,ขนาด%,หัวข้อ,ตำแหน่งบล็อก,ลายนิ้วมือข้อความ]]}
   พิกัด: กว้างกระดาษ = 1000 หน่วย (กระดาษจริง 400px แล้วย่อ/ขยายตามจอ) ทุกจอจึงวางตรงกัน
   การ์ดเก็บแค่ "ดึงมาจากบล็อกไหนของหัวข้อไหน" แล้ววาดใหม่จากเนื้อหาบทเรียน ข้อมูลจึงเล็ก
   เก็บในเครื่อง ent-drill-note-board-v1 + บัญชี data/users/<id>/learn-board (แยกจากเอกสารโน้ตเดิม ไม่แย่งที่กัน) */
var BXMAX=5000;   /* แผ่นโน้ตกว้างได้เกิน 1000 หน่วยแล้ว (26 พ.ย.: แสดงขนาดจริง ไม่ยืดตามจอ) */
function normStrokes(a,max){
  if(!Array.isArray(a))return [];
  return a.filter(okStroke).map(function(s){return cleanStroke(s,400000,BXMAX);}).slice(0,max);
}
function normCards(a){
  if(!Array.isArray(a))return [];
  var seen={};
  return a.filter(function(c){
    if(!Array.isArray(c)||c.length<7)return false;
    if(typeof c[0]!=="string"||!/^[a-z0-9]{1,12}$/.test(c[0])||seen[c[0]])return false;
    if(typeof c[4]!=="string"||!c[4]||c[4].length>80)return false;
    if(typeof c[5]!=="string"||!/^\d+(\.\d+)?(,\d+(\.\d+)?)*$/.test(c[5])||c[5].length>300)return false;
    if(typeof c[6]!=="string"||c[6].length>40)return false;
    if(![1,2,3].every(function(i){return typeof c[i]==="number"&&isFinite(c[i]);}))return false;
    seen[c[0]]=1;return true;
  }).map(function(c){
    return [c[0],Math.max(0,Math.min(BXMAX-20,Math.round(c[1]))),Math.max(0,Math.min(400000,Math.round(c[2]))),Math.max(30,Math.min(200,Math.round(c[3]))),c[4],c[5],c[6]];
  }).slice(0,200);
}
/* ข้อความพิมพ์ (ผู้ใช้ขอ 30 พ.ย. 2569): [id,x,y,กว้างสูงสุด,สี+3×ขนาด,ข้อความ] หน่วยเดียวกับเส้น
   บนแผ่นโน้ต = b.t · บนบทเรียน = b.l[หัวข้อ] (เก็บในแผ่นของคาบนั้น จึงไม่ต้องแก้ index.html / เอกสาร learn-notes) */
function normTexts(a,xmax){
  if(!Array.isArray(a))return [];
  var seen={};
  return a.filter(function(t){
    if(!Array.isArray(t)||t.length<6)return false;
    if(typeof t[0]!=="string"||!/^[a-z0-9]{1,12}$/.test(t[0])||seen[t[0]])return false;
    if(typeof t[5]!=="string"||!/\S/.test(t[5])||t[5].length>2000)return false;
    if(![1,2,3,4].every(function(i){return typeof t[i]==="number"&&isFinite(t[i]);}))return false;
    if(!(t[4]>=0&&t[4]<15||t[4]>=CX&&okCode(t[4])&&kindOf(t[4])===0))return false;
    seen[t[0]]=1;return true;
  }).map(function(t){
    return [t[0],Math.max(0,Math.min(xmax-20,Math.round(t[1]))),Math.max(0,Math.min(400000,Math.round(t[2]))),Math.max(60,Math.min(xmax,Math.round(t[3]))),Math.floor(t[4]),t[5]];
  }).slice(0,300);
}
function normLT(o){
  var r={};if(!o||typeof o!=="object"||Array.isArray(o))return r;
  Object.keys(o).sort().slice(0,200).forEach(function(k){
    if(!k||k.length>80)return;
    var t=normTexts(o[k],1000);if(t.length)r[k]=t;
  });
  return r;
}
function byId(a,b){                                   /* รวมรายการตาม id: ของฝั่ง b ชนะ */
  var out=(a||[]).slice();
  (b||[]).forEach(function(x){var i=-1;out.forEach(function(y,j){if(y[0]===x[0])i=j;});if(i<0)out.push(x);else out[i]=x;});
  return out;
}
/* รูปบนสมุด (1 ธ.ค.): [id,x,y,กว้าง,รหัสไฟล์ assets,สูง/กว้าง×1000] */
function normImages(a){
  if(!Array.isArray(a))return [];
  var seen={};
  return a.filter(function(m){
    if(!Array.isArray(m)||m.length<6)return false;
    if(typeof m[0]!=="string"||!/^[a-z0-9]{1,12}$/.test(m[0])||seen[m[0]])return false;
    if(typeof m[4]!=="string"||!/^[A-Za-z0-9_-]{8,64}$/.test(m[4]))return false;
    if(![1,2,3,5].every(function(i){return typeof m[i]==="number"&&isFinite(m[i]);}))return false;
    seen[m[0]]=1;return true;
  }).map(function(m){
    return [m[0],Math.max(0,Math.min(BXMAX-20,Math.round(m[1]))),Math.max(0,Math.min(400000,Math.round(m[2]))),Math.max(40,Math.min(BXMAX,Math.round(m[3]))),m[4],Math.max(50,Math.min(20000,Math.round(m[5])))];
  }).slice(0,100);
}
/* หมึกบนบทเรียน (2 ธ.ค. 2569 ย้ายมาเก็บรายคาบ): li = {หัวข้อ: [เส้น,...]} อยู่ในแผ่นของคาบนั้น · พิกัดแบบเดิม (1000 = กว้างเนื้อหา) */
function normLI(o){
  var r={};if(!o||typeof o!=="object"||Array.isArray(o))return r;
  Object.keys(o).sort().slice(0,200).forEach(function(k){
    if(!k||k.length>80||!Array.isArray(o[k]))return;
    var a=o[k].filter(okStroke).map(function(s){return cleanStroke(s,200000);}).slice(0,4000);
    if(a.length)r[k]=a;
  });
  return r;
}
function normBoards(o){
  var r={};if(!o||typeof o!=="object")return r;
  Object.keys(o).sort().forEach(function(k){
    if(typeof k!=="string"||k.length>90||k.indexOf("|")<1)return;
    var b=o[k];if(!b||typeof b!=="object")return;
    var s=normStrokes(b.s,6000),c=normCards(b.c),t=normTexts(b.t,BXMAX),l=normLT(b.l),hl=Object.keys(l).length,g=(b.g===1||b.g===2||b.g===3)?b.g:0;
    var im=normImages(b.im),pw=(typeof b.pw==="number"&&b.pw>=1000&&b.pw<=BXMAX)?Math.round(b.pw):0,np=(typeof b.np==="number"&&b.np>=1&&b.np<=300)?Math.floor(b.np):0,li=normLI(b.li),hli=Object.keys(li).length;
    if(s.length||c.length||t.length||hl||g||im.length||np>1||hli){r[k]={s:s,c:c};if(t.length)r[k].t=t;if(hl)r[k].l=l;if(g)r[k].g=g;if(im.length)r[k].im=im;if(pw)r[k].pw=pw;if(np>1)r[k].np=np;if(hli)r[k].li=li;}   /* g = แบบกระดาษ 1 เส้นบรรทัด 2 ตาราง 3 เปล่า */   /* ไม่มีข้อความ = รูปแบบเดิมทุกตัวอักษร */
  });
  return r;
}
function mergeBoards(a,b){
  var r={};a=normBoards(a);b=normBoards(b);
  Object.keys(a).forEach(function(k){r[k]=JSON.parse(JSON.stringify(a[k]));});
  Object.keys(b).forEach(function(k){
    var t=r[k]=r[k]||{s:[],c:[]},seen={};
    t.s.forEach(function(s){seen[s.join(",")]=1;});
    b[k].s.forEach(function(s){if(!seen[s.join(",")])t.s.push(s);});
    t.c=byId(t.c,b[k].c);                             /* การ์ด id เดียวกัน ของฝั่ง b (เครื่องนี้) ชนะ */
    if(b[k].t)t.t=byId(t.t,b[k].t);
    if(b[k].g)t.g=b[k].g;
    if(b[k].im)t.im=byId(t.im,b[k].im);
    if(b[k].pw)t.pw=b[k].pw;
    if(b[k].np)t.np=Math.max(t.np||1,b[k].np);
    if(b[k].li)Object.keys(b[k].li).forEach(function(sec){t.li=t.li||{};var seen={},a=(t.li[sec]||[]).slice();a.forEach(function(x){seen[x.join(",")]=1;});b[k].li[sec].forEach(function(x){if(!seen[x.join(",")])a.push(x);});t.li[sec]=a;});
    if(b[k].l)Object.keys(b[k].l).forEach(function(sec){t.l=t.l||{};t.l[sec]=byId(t.l[sec],b[k].l[sec]);});
  });
  return normBoards(r);
}
window.HLX.normBoards=normBoards;window.HLX.mergeBoards=mergeBoards;
window.HLINK_INIT=function(ctx){
var state=ctx.state,save=ctx.save,lecOf=ctx.lecOf,lecHidden=ctx.lecHidden,PVADD={say:ctx.say},secHtml=ctx.secHtml||function(){return null;};
var HL=(function(){
  var NS="http://www.w3.org/2000/svg",root=document.documentElement,main=document.getElementById("main");
  var SKIP="figure,script,style,button,svg,select,textarea,.tqbar,.cz,.inkl,.inkt";
  var HLN=["เหลือง","เขียว","ชมพู","ฟ้า"],PENN=["ดำ","แดง","น้ำเงิน"];
  var on=false,tool="pen",penColor=0,pending=null,cur=null,erasing=null,armT=null,mo=null,fr=null;
  var split=false,nbFull=false,undoS=[];
  function say(m){try{PVADD.say(m);}catch(e){}}
  function mk(tag,cls,html){var x=document.createElement(tag);if(cls)x.className=cls;if(html!=null)x.innerHTML=html;return x;}
  function active(){                                   /* เนื้อบทเรียนของหัวข้อที่เปิดอยู่ (ไม่ใช่โหมดทวน) */
    if(state.view!=="section"||!state.sec)return null;
    var l=lecOf(state.lec);if(!l||lecHidden(l))return null;
    return document.querySelector("#main>section.card>.prose");
  }
  function quiet(fn){                                  /* แก้ DOM โดยไม่ให้ตัวสังเกตเรียกซ้ำ */
    if(mo)mo.disconnect();
    try{fn();}finally{if(mo&&main)mo.observe(main,{childList:true,subtree:true});}
  }
  /* ---------- ตำแหน่งตัวอักษร ---------- */
  function tnodes(p){
    var out=[],w=document.createTreeWalker(p,NodeFilter.SHOW_TEXT,{acceptNode:function(n){
      var e=n.parentElement;return(!e||e.closest(SKIP))?NodeFilter.FILTER_REJECT:NodeFilter.FILTER_ACCEPT;}});
    while(w.nextNode())out.push(w.currentNode);
    return out;
  }
  function pos(tn,node,off){
    var n=0,rr=document.createRange();
    for(var i=0;i<tn.length;i++){
      var t=tn[i];if(t===node)return n+off;
      rr.selectNodeContents(t);
      if(rr.comparePoint(node,off)<0)return n;
      n+=t.nodeValue.length;
    }
    return n;
  }
  function selRange(){
    var s=window.getSelection&&window.getSelection();if(!s||s.isCollapsed||!s.rangeCount)return null;
    var p=active();if(!p)return null;
    var r=s.getRangeAt(0);if(!p.contains(r.startContainer)||!p.contains(r.endContainer))return null;
    var tn=tnodes(p),a=pos(tn,r.startContainer,r.startOffset),b=pos(tn,r.endContainer,r.endOffset);
    var txt=tn.map(function(t){return t.nodeValue;}).join("");
    while(a<b&&/\s/.test(txt.charAt(a)))a++;
    while(b>a&&/\s/.test(txt.charAt(b-1)))b--;
    return b>a?{a:a,b:b,sec:state.sec}:null;
  }
  /* ---------- ทาสีไฮไลท์ ---------- */
  function unwrap(p){
    Array.prototype.slice.call(p.querySelectorAll("mark.hl")).forEach(function(m){
      var par=m.parentNode;while(m.firstChild)par.insertBefore(m.firstChild,m);par.removeChild(m);par.normalize();
    });
  }
  function paint(p){
    p=p||active();if(!p)return;
    unwrap(p);
    var list=(state.hl&&state.hl[state.sec])||[];if(!list.length)return;
    var tn=tnodes(p),starts=[],n=0;
    tn.forEach(function(t){starts.push(n);n+=t.nodeValue.length;});
    tn.forEach(function(t,i){
      var s0=starts[i],e0=s0+t.nodeValue.length,segs=[];
      list.forEach(function(x,hi){var a=Math.max(x[0],s0),b=Math.min(x[1],e0);if(b>a)segs.push([a-s0,b-s0,x[2],hi]);});
      for(var k=segs.length-1;k>=0;k--){
        var sg=segs[k];
        if(!/\S/.test(t.nodeValue.slice(sg[0],sg[1])))continue;   /* ช่องว่างล้วนระหว่างบล็อก ไม่ต้องห่อ */
        if(sg[1]<t.nodeValue.length)t.splitText(sg[1]);
        var mid=sg[0]>0?t.splitText(sg[0]):t;
        var m=document.createElement("mark");m.className="hl hl"+sg[2];m.setAttribute("data-hi",sg[3]);
        mid.parentNode.insertBefore(m,mid);m.appendChild(mid);
      }
    });
  }
  function repaint(){quiet(function(){paint();});}
  function setHL(list){
    state.hl=state.hl||{};
    if(list.length)state.hl[state.sec]=list;else delete state.hl[state.sec];
    save();repaint();
  }
  function applyColor(c){
    var x=selRange()||(pending&&pending.sec===state.sec?pending:null);
    if(!x){say("ลากคลุมข้อความในเนื้อบทเรียนก่อน");return false;}
    setHL(hlAdd((state.hl&&state.hl[state.sec])||[],x.a,x.b,c));
    pending=null;
    try{window.getSelection().removeAllRanges();}catch(e){}
    return true;
  }
  /* ---------- แถบสีที่ลอยตอนลากคลุมข้อความ (ฝังในแถบ "ถาม AI" เดิม) ---------- */
  function swatches(cls){
    var g=mk("div",cls);
    g.innerHTML=HLN.map(function(n,i){return "<button type='button' class='hl-c hl-c"+i+"' data-hlc='"+i+"' aria-label='ไฮไลท์สี"+n+"' title='ไฮไลท์สี"+n+"'></button>";}).join("");
    return g;
  }
  function bar(){
    var g=swatches("hl-sw");g.insertAdjacentHTML("afterbegin","<span class='hl-l'>ไฮไลท์</span>");
    g.hidden=true;g.addEventListener("click",function(e){
      var b=e.target.closest&&e.target.closest("[data-hlc]");if(!b)return;
      e.stopPropagation();
      if(applyColor(+b.getAttribute("data-hlc"))&&g.parentNode)g.parentNode.hidden=true;
    });
    return g;
  }
  function canSel(){
    if(on&&tool!=="hand"){pending=null;return false;}
    var x=selRange();pending=x;return !!x;
  }
  /* ---------- แตะไฮไลท์เพื่อเปลี่ยนสี/ลบ ---------- */
  var pop=swatches("hl-pop");pop.hidden=true;
  pop.insertAdjacentHTML("beforeend","<button type='button' class='hl-x' data-hlx='1'>ลบ</button>");
  root.appendChild(pop);
  var popHi=-1;
  function showPop(m){
    popHi=+m.getAttribute("data-hi");
    var rs=m.getClientRects(),b=rs.length?rs[0]:m.getBoundingClientRect();
    pop.hidden=false;
    var w=pop.offsetWidth,h=pop.offsetHeight,vw=root.clientWidth,vh=root.clientHeight;
    var left=Math.max(8,Math.min(b.left,vw-w-8)),top=b.bottom+8;
    if(top+h>vh-8)top=b.top-h-8;
    pop.style.left=left+"px";pop.style.top=Math.max(8,top)+"px";
  }
  function hidePop(){pop.hidden=true;popHi=-1;}
  pop.addEventListener("click",function(e){
    var b=e.target.closest&&e.target.closest("button");if(!b)return;
    var list=((state.hl&&state.hl[state.sec])||[]).map(function(x){return x.slice();}),x=list[popHi];
    if(!x){hidePop();return;}
    list.splice(popHi,1);
    if(b.hasAttribute("data-hlc"))list=hlAdd(list,x[0],x[1],+b.getAttribute("data-hlc"));
    setHL(list);hidePop();
  });
  document.addEventListener("click",function(e){
    if(e.target.closest&&e.target.closest(".hl-pop"))return;
    var m=e.target.closest&&e.target.closest("mark.hl"),s=window.getSelection&&window.getSelection();
    if(m&&!(s&&!s.isCollapsed)&&!(on&&tool!=="hand")){showPop(m);return;}
    if(!pop.hidden)hidePop();
  });

  /* =====================================================================
     แผ่นโน้ตรายคาบ: ข้อมูล + ซิงก์บัญชี
     1 ธ.ค. 2569 (ผู้ใช้ขอเพิ่มพื้นที่): เดิมทุกคาบรวมในเอกสารเดียว (เต็มที่ ~230,000 ตัวอักษร "รวมทุกคาบ")
     ตอนนี้ หนึ่งคาบ = หนึ่งเอกสาร data/users/<id>/learn-boards/b/<คาบ> (ยาวเกินแบ่งได้ถึง 3 ส่วน)
     → แต่ละคาบได้ราว 1,050,000 ตัวอักษร (แบ่งได้ถึง 5 ส่วน) ไม่แย่งที่กับคาบอื่น · 2 ธ.ค.: หมึกบนบทเรียนของคาบ (li) ก็อยู่ในนี้
     ในเครื่อง: ent-drill-note-board-v2 (ดัชนี) + ent-drill-note-board-v2|<คาบ> แยกคีย์ต่อคาบ
     ของเดิม (คีย์ v1 + เอกสาร learn-board) ย้ายมาให้ครั้งเดียว และไม่ลบทิ้ง (เป็นสำเนาสำรอง)
     ===================================================================== */
  var BKEY="ent-drill-note-board-v1",BK2="ent-drill-note-board-v2",BCAP=1050000,PART=225000,MAXP=5,PW=400,U=PW/1000,CW=360,CWU=CW/U;
  var nbs={uid:"",b:{},pend:{},at:{},v1merge:false};
  function lsGet(k){try{return JSON.parse(localStorage.getItem(k)||"null");}catch(e){return null;}}
  function lsSet(k,v){try{localStorage.setItem(k,v);return true;}catch(e){return false;}}
  function lsDel(k){try{localStorage.removeItem(k);}catch(e){}}
  function bytesOf(s){var n=s.length,m=s.match(/[^\x00-\x7f]/g);return n+(m?m.length*2:0);}   /* ขนาดจริงแบบ UTF-8 (ไทย 3 ไบต์) */
  function bLen(k){var b=k&&nbs.b[k];if(!b)return 0;try{return bytesOf(JSON.stringify(b));}catch(e){return 0;}}
  function fullMsg(){return "แผ่นโน้ตคาบนี้เต็ม ลบเส้นเก่าบางส่วนก่อน";}
  var stored={};                                       /* คาบที่อยู่ใน localStorage ตอนนี้ */
  function storeIdx(){
    var o={uid:nbs.uid,keys:Object.keys(stored),pend:nbs.pend,at:nbs.at,v1merge:nbs.v1merge};
    lsSet(BK2,JSON.stringify(o));
  }
  function storeBoard(k){
    var b=nbs.b[k];
    if(!b){lsDel(BK2+"|"+k);delete stored[k];return;}
    var js=JSON.stringify(b);
    for(var tries=0;tries<40;tries++){
      if(lsSet(BK2+"|"+k,js)){stored[k]=1;return;}
      /* เครื่องเต็ม: เอาคาบที่ขึ้นบัญชีแล้วและไม่ได้ใช้นานที่สุดออกจากเครื่อง (ยังอยู่บนบัญชี เปิดคาบนั้นเมื่อไรก็โหลดกลับมา) */
      var cand=Object.keys(stored).filter(function(x){return x!==k&&!nbs.pend[x];}).sort(function(a,b){return (nbs.at[a]||0)-(nbs.at[b]||0);});
      if(!cand.length)break;
      lsDel(BK2+"|"+cand[0]);delete stored[cand[0]];
    }
  }
  (function load(){
    var ix=lsGet(BK2);
    if(ix&&typeof ix==="object"&&Array.isArray(ix.keys)){
      nbs.uid=typeof ix.uid==="string"?ix.uid:"";nbs.v1merge=!!ix.v1merge;
      if(ix.at&&typeof ix.at==="object")Object.keys(ix.at).forEach(function(k){if(isFinite(ix.at[k]))nbs.at[k]=+ix.at[k];});
      ix.keys.forEach(function(k){if(typeof k!=="string")return;var o={};o[k]=lsGet(BK2+"|"+k);var n=normBoards(o);if(n[k]){nbs.b[k]=n[k];stored[k]=1;}});
      if(ix.pend&&typeof ix.pend==="object")Object.keys(ix.pend).forEach(function(k){if(ix.pend[k])nbs.pend[k]=1;});
      return;
    }
    var rb=lsGet(BKEY);                                /* ย้ายจากรูปแบบเดิมในเครื่องนี้ (ครั้งเดียว) */
    if(rb&&typeof rb==="object"){
      nbs.uid=typeof rb.uid==="string"?rb.uid:"";nbs.b=normBoards(rb.b);
      nbs.v1merge=!!rb.pend||!rb.cloud;               /* มีของที่ยังไม่ขึ้นบัญชี: ตอนต่อบัญชีครั้งแรกให้รวม ไม่ใช่ทับ */
    }
    Object.keys(nbs.b).forEach(storeBoard);storeIdx();
  })();
  function curKey(){return (state.course&&state.lec!=null&&state.lec!=="")?state.course+"|"+state.lec:null;}
  function cpa(x){return x.slice();}
  function nbGet(k){
    var b=k&&nbs.b[k],l={},li={};if(!b)return {s:[],c:[],t:[],l:{},g:0,im:[],pw:0,np:0,li:{}};
    if(b.l)Object.keys(b.l).forEach(function(x){l[x]=b.l[x].map(cpa);});
    if(b.li)Object.keys(b.li).forEach(function(x){li[x]=b.li[x].slice();});
    return {s:b.s.slice(),c:b.c.map(cpa),t:(b.t||[]).map(cpa),l:l,g:b.g||0,im:(b.im||[]).map(cpa),pw:b.pw||0,np:b.np||0,li:li};
  }
  function nbLen(k){return bLen(k||curKey());}
  function shape(bd){
    var l={},t=bd.t||[];
    if(bd.l)Object.keys(bd.l).forEach(function(x){if(bd.l[x]&&bd.l[x].length)l[x]=bd.l[x];});
    var hl=Object.keys(l).length;
    var im=bd.im||[],li={};
    if(bd.li)Object.keys(bd.li).forEach(function(x){if(bd.li[x]&&bd.li[x].length)li[x]=bd.li[x];});
    var hli=Object.keys(li).length;
    if(!(bd.s.length||bd.c.length||t.length||hl||bd.g||im.length||bd.np>1||hli))return null;
    var o={s:bd.s,c:bd.c};if(t.length)o.t=t;if(hl)o.l=l;if(bd.g)o.g=bd.g;if(im.length)o.im=im;if(bd.np>1)o.np=bd.np;if(hli)o.li=li;
    o.pw=bd.pw||pwFor(o);                              /* ความกว้างหน้า ตั้งครั้งแรกที่มีของ แล้วคงที่ */
    return o;
  }
  function nbPut(k,bd){
    if(!k)return;
    var o=shape(bd);if(o)nbs.b[k]=o;else delete nbs.b[k];
    nbs.pend[k]=1;delete NC.big[k];nbs.at[k]=Date.now();
    if(lazyPut){lazyK[k]=1;if(!lazyAt)lazyAt=Date.now();lazyArm();return;}
    lazyDone();storeBoard(k);storeIdx();nbSync();try{refreshViews();}catch(e){}
  }
  /* ---------- ยกปากกาแล้วไม่ค้าง (3 ธ.ค. 2569) ----------
     จบเส้น: ข้อมูลเข้าหน่วยความจำทันที + วาดเส้นใหม่เพิ่มเข้าไปตรงๆ ส่วนงานหนัก (เขียนลงเครื่อง ส่งบัญชี จัดหน้า)
     รอจนวางปากกานิ่ง ~0.45 วิ (ไม่เกิน 3 วิ) จึงไม่ไปขวางเส้นถัดไปตอนเขียนต่อเนื่อง */
  var lazyPut=false,lazyK={},lazyT=0,lazyAt=0;
  function lazyArm(){
    clearTimeout(lazyT);
    lazyT=setTimeout(function(){lazyT=0;if((cur||erasing!=null)&&Date.now()-lazyAt<3000){lazyArm();return;}lazyFlush();},450);
  }
  function lazyDone(){
    var ks=Object.keys(lazyK);if(!ks.length)return null;
    clearTimeout(lazyT);lazyT=0;lazyK={};lazyAt=0;
    ks.forEach(function(k){storeBoard(k);});storeIdx();nbSync();return ks;
  }
  function lazyFlush(){
    var ks=lazyDone();if(!ks)return;
    try{views.forEach(function(v){if(v.key&&ks.indexOf(v.key)>=0&&v.host.isConnected){var bd=nbGet(v.key);v.empty.hidden=!!(bd.s.length||bd.c.length||bd.t.length);layoutView(v,bd);}});}catch(e){}
    try{ui();}catch(e){}
  }
  window.addEventListener("pagehide",function(){lazyDone();});
  document.addEventListener("visibilitychange",function(){if(document.hidden)lazyDone();});
  /* ---------- บัญชี ---------- */
  var NC={col:null,meta:null,old:null,ready:false,busy:false,timer:null,warned:{},sent:{},parts:{},needMeta:false,big:{}};
  function enc(k){return "k"+k.replace(/[^A-Za-z0-9_-]/g,function(c){return ":"+c.charCodeAt(0).toString(16);});}
  function splitParts(k,b){                            /* แบ่งเป็นส่วน ส่วนละ ≤ PART ไบต์ · ส่วนแรกเก็บการ์ด/ข้อความ */
    var r=Date.now().toString(36)+Math.random().toString(36).slice(2,6);
    var head={k:k,p:1,r:r,c:b?b.c:[],s:[]};if(b&&b.t)head.t=b.t;if(b&&b.l)head.l=b.l;if(b&&b.g)head.g=b.g;if(b&&b.im)head.im=b.im;if(b&&b.pw)head.pw=b.pw;if(b&&b.np)head.np=b.np;
    var parts=[head],cur=head,size=bytesOf(JSON.stringify(head))+40;
    (b?b.s:[]).forEach(function(s){
      var n=bytesOf(JSON.stringify(s))+1;
      if(size+n>PART){cur={k:k,p:parts.length+1,r:r,s:[]};parts.push(cur);size=200;}
      cur.s.push(s);size+=n;
    });
    if(b&&b.li)Object.keys(b.li).forEach(function(sec){
      size+=sec.length+8;
      b.li[sec].forEach(function(s){
        var n=bytesOf(JSON.stringify(s))+1;
        if(size+n>PART){cur={k:k,p:parts.length+1,r:r,s:[]};parts.push(cur);size=200+sec.length;}
        cur.li=cur.li||{};(cur.li[sec]=cur.li[sec]||[]).push(s);size+=n;
      });
    });
    if(parts.length>MAXP)return null;
    head.n=parts.length;return parts;
  }
  function assemble(docs,keys){                         /* รวมส่วนกลับเป็นแผ่น (ต้องครบทุกส่วน รุ่นเดียวกัน) */
    var by={},out={};
    docs.forEach(function(d){var x=d.data&&d.data();if(!x||typeof x.k!=="string"||(keys&&!keys[x.k]))return;(by[x.k]=by[x.k]||{})[x.p]=x;});
    Object.keys(by).forEach(function(k){
      var g=by[k],h=g[1];NC.parts[k]=Math.max(NC.parts[k]||0,Object.keys(g).length);
      if(!h||!(h.n>=1&&h.n<=MAXP))return;
      var s=[],li={};
      for(var i=1;i<=h.n;i++){var p=g[i];if(!p||p.r!==h.r)return;s=s.concat(Array.isArray(p.s)?p.s:[]);
        if(p.li&&typeof p.li==="object")Object.keys(p.li).forEach(function(sec){if(Array.isArray(p.li[sec]))li[sec]=(li[sec]||[]).concat(p.li[sec]);});}
      var o={};o[k]={s:s,c:h.c,t:h.t,l:h.l,g:h.g,im:h.im,pw:h.pw,np:h.np,li:li};var n=normBoards(o);
      out[k]=n[k]||null;                                /* null = แผ่นว่าง (ถูกล้าง) */
    });
    return out;
  }
  function nbSync(){clearTimeout(NC.timer);NC.timer=setTimeout(nbFlush,800);}
  function nbFlush(){
    NC.timer=null;
    if(!NC.ready||!NC.col||NC.busy)return;
    var k=Object.keys(nbs.pend).filter(function(x){return !NC.big[x];})[0];
    if(!k){if(NC.needMeta){NC.needMeta=false;NC.meta.set({migrated:true,v:2,at:new Date().toISOString()}).catch(function(){NC.needMeta=true;});}return;}
    var b=nbs.b[k]||null,js=JSON.stringify(b);
    if(NC.sent[k]===js){delete nbs.pend[k];storeIdx();nbFlush();return;}
    var parts=splitParts(k,b);
    if(!parts){NC.big[k]=1;if(!NC.warned[k]){NC.warned[k]=1;say("โน้ตคาบนี้ยาวเกินที่บัญชีเก็บได้ ตอนนี้เก็บในเครื่องนี้");}nbFlush();return;}
    delete NC.big[k];
    NC.busy=true;
    var id=enc(k),old=NC.parts[k]||1,i=parts.length;
    function step(){                                    /* เขียนทีละเอกสาร: ส่วนท้าย → ส่วนแรก แล้วลบส่วนเกินของรุ่นก่อน */
      if(i>=1){var p=parts[i-1],ref=NC.col.doc(i===1?id:id+"~p"+i);i--;return ref.set(p).then(step);}
      var dels=[];for(var j=parts.length+1;j<=old;j++)dels.push(NC.col.doc(id+"~p"+j).delete());
      return Promise.all(dels);
    }
    step().then(function(){
      NC.busy=false;NC.sent[k]=js;NC.parts[k]=parts.length;
      if(JSON.stringify(nbs.b[k]||null)===js)delete nbs.pend[k];
      storeIdx();nbFlush();
    },function(e){
      NC.busy=false;var code=e&&e.code;
      if(code==="unavailable"||code==="resource_exhausted"){clearTimeout(NC.timer);NC.timer=setTimeout(nbFlush,2500+Math.random()*2000);}
      else if(!NC.warned[k]){NC.warned[k]=1;say(code==="quota_exceeded"?"พื้นที่บัญชีเต็ม โน้ตเก็บไว้ในเครื่องนี้ก่อน":"บันทึกโน้ตขึ้นบัญชีไม่ได้ ตอนนี้เก็บในเครื่องนี้");}
    });
  }
  function nbInit(uid,cloud,oldB){
    var other=!!(nbs.uid&&nbs.uid!==uid);
    if(other){Object.keys(stored).forEach(function(k){lsDel(BK2+"|"+k);});stored={};nbs.b={};nbs.pend={};nbs.at={};nbs.v1merge=false;}
    if(oldB){                                          /* ย้ายเอกสารเดิม learn-board มาเป็นรายคาบ (ครั้งเดียวต่อบัญชี) */
      Object.keys(oldB).forEach(function(k){cloud[k]=k in cloud?mergeBoards(o1(k,oldB[k]),o1(k,cloud[k]))[k]||null:oldB[k];nbs.pend[k]=1;});
      NC.needMeta=true;
    }
    var keys={};Object.keys(cloud).concat(Object.keys(nbs.b)).forEach(function(k){keys[k]=1;});
    Object.keys(keys).forEach(function(k){
      var cb=k in cloud?cloud[k]:undefined,lb=nbs.b[k];
      if(nbs.pend[k]||nbs.v1merge){
        var m=cb?mergeBoards(o1(k,cb),o1(k,lb))[k]:lb;
        if(m)nbs.b[k]=m;else delete nbs.b[k];
        if(JSON.stringify(m||null)!==JSON.stringify(cb||null))nbs.pend[k]=1;
      }else if(cb!==undefined){if(cb)nbs.b[k]=cb;else delete nbs.b[k];}
      else if(lb)nbs.pend[k]=1;                         /* อยู่ในเครื่องแต่ไม่มีบนบัญชี: ส่งขึ้น */
      if(cb!==undefined&&!nbs.pend[k])NC.sent[k]=JSON.stringify(cb||null);
      storeBoard(k);
    });
    nbs.uid=uid;nbs.v1merge=false;NC.ready=true;storeIdx();nbFlush();
    try{refreshViews();}catch(e){}                    /* ตอนเพิ่งเปิดหน้า ชุดวิชาอาจยังโหลดไม่เสร็จ */
  }
  function o1(k,b){var o={};if(b)o[k]=b;return o;}
  function nbQS(qs){
    if(!NC.ready)return;
    var keys={},any=false;
    qs.docChanges().forEach(function(ch){var x=ch.doc.data&&ch.doc.data();if(x&&typeof x.k==="string"){keys[x.k]=1;any=true;}});
    if(!any)return;
    var got=assemble(qs.docs,keys),changed=false;
    Object.keys(got).forEach(function(k){
      if(nbs.pend[k])return;                            /* เครื่องนี้มีของใหม่กว่า รอส่งขึ้นก่อน */
      var cb=got[k],js=JSON.stringify(cb||null);
      NC.sent[k]=js;
      if(js===JSON.stringify(nbs.b[k]||null))return;
      if(cb)nbs.b[k]=cb;else delete nbs.b[k];
      storeBoard(k);changed=true;
    });
    if(changed){storeIdx();try{refreshViews();}catch(e){}}
  }
  (function connect(){
    if(!window.claude||typeof window.claude.use!=="function")return;
    Promise.all([window.claude.use("db"),window.claude.use("user")]).then(function(r){
      var db=r[0],user=r[1];if(!db||!user)return null;
      return user.id().then(function(uid){
        if(!uid)return;
        NC.meta=db.doc("data/users/"+uid+"/learn-boards");NC.col=NC.meta.collection("b");NC.old=db.doc("data/users/"+uid+"/learn-board");
        return Promise.all([NC.meta.get(),NC.col.get()]).then(function(a){
          var migrated=!!(a[0].exists&&a[0].data()&&a[0].data().migrated),cloud=assemble(a[1].docs,null);
          return (migrated?Promise.resolve(null):NC.old.get().then(function(s){var d=s.exists?s.data():null;return normBoards(d&&d.b);})).then(function(oldB){
            nbInit(uid,cloud,oldB);
            NC.col.onSnapshot(function(qs){try{nbQS(qs);}catch(e){}},function(){});
          });
        });
      });
    }).catch(function(){});
  })();

  /* ---------- ย้อนกลับ (ทั้งเส้นบนบทเรียนและบนแผ่นโน้ต) ---------- */
  function snapObj(t){
    return t.kind==="b"?{k:"b",key:t.key,v:JSON.stringify(nbGet(t.key))}:{k:"l",sec:t.sec,key:curKey(),v:JSON.stringify(lessonInk(t.sec))};
  }
  function snap(t){
    undoS.push(snapObj(t));
    if(undoS.length>40)undoS.shift();
  }
  function restore(u){
    if(u.k==="m")u.a.forEach(restore);
    else if(u.k==="b")nbPut(u.key,JSON.parse(u.v));else setLesson(u.sec,JSON.parse(u.v),u.key);
  }
  function lessonInk(sec){var b=nbs.b[curKey()||""];return (b&&b.li&&b.li[sec])||[];}
  function setLesson(sec,list,k){                      /* เก็บลงแผ่นของคาบ (ค่าเริ่มต้น = คาบที่เปิดอยู่) */
    var key=k||curKey();if(!key)return;
    var bd=nbGet(key);if(list.length)bd.li[sec]=list;else delete bd.li[sec];
    nbPut(key,bd);if(!lazyPut)redraw();
  }
  /* ย้ายหมึกเดิม (state.ink ในเอกสาร learn-notes) มาแผ่นของคาบ ตอนเปิดหัวข้อนั้น · รวมแบบไม่ซ้ำ แล้วลบของเดิมออก */
  function migrateInk(){
    var sec=state.sec,key=curKey(),old=state.ink&&state.ink[sec];
    if(!sec||!key||!Array.isArray(old)||!old.length||!active())return;
    if(bLen(key)+bytesOf(JSON.stringify(old))>BCAP){say("หัวข้อนี้มีหมึกเดิม แต่พื้นที่ของคาบนี้เต็ม ลบเส้นบนแผ่นโน้ตบางส่วนก่อน แล้วเปิดหัวข้อนี้ใหม่");return;}   /* ไม่ย้าย = ของเดิมยังอยู่ครบ */
    var bd=nbGet(key),cur=bd.li[sec]||[],seen={};cur.forEach(function(x){seen[x.join(",")]=1;});
    old.forEach(function(x){if(!seen[x.join(",")]){cur.push(x);seen[x.join(",")]=1;}});
    bd.li[sec]=cur;nbPut(key,bd);
    delete state.ink[sec];save();
  }
  function undo(){
    clearSel();
    var u=undoS.pop();
    if(!u){var l=lessonInk(state.sec);if(l.length){l=l.slice();l.pop();setLesson(state.sec,l);}return;}
    restore(u);
  }

  /* ---------- เนื้อหาต้นทางของการ์ด ---------- */
  var secCache={};
  function fpOf(e){return String(e&&e.textContent||"").replace(/\s+/g," ").trim().slice(0,30);}
  function blocksOf(p){return Array.prototype.filter.call(p.children,function(e){return !(e.tagName.toLowerCase()==="svg"||e.classList.contains("inkl")||e.classList.contains("inkt")||e.classList.contains("ink-ta"));});}
  function lisOf(b){return Array.prototype.filter.call(b.children,function(x){return x.tagName==="LI";});}
  function secBlocks(sec){
    var k=state.course+"|"+sec;
    if(!(k in secCache)){
      var h=null;try{h=secHtml(sec);}catch(e){h=null;}
      if(h==null)return null;
      var d=document.createElement("div");d.innerHTML=h;secCache[k]=blocksOf(d);
    }
    return secCache[k];
  }
  function strip(e){
    if(e.removeAttribute)e.removeAttribute("id");
    if(e.querySelectorAll)Array.prototype.forEach.call(e.querySelectorAll("[id]"),function(x){x.removeAttribute("id");});
    return e;
  }
  function clipEl(c){
    var box=mk("div","prose nb-clip"),bl=secBlocks(c[4]);
    if(!bl){box.innerHTML="<p class='nb-miss'>ยังโหลดเนื้อหาต้นทางไม่ได้</p>";return box;}
    var ps=c[5].split(",").map(function(x){var a=x.split(".");return [+a[0],a.length>1?+a[1]:-1];}),d=0,i0=ps[0][0];
    if(c[6]&&!(bl[i0]&&fpOf(bl[i0])===c[6])){for(var j=0;j<bl.length;j++)if(fpOf(bl[j])===c[6]){d=j-i0;break;}}
    var ll=null,li0=-1;
    ps.forEach(function(q){
      var b=bl[q[0]+d];if(!b)return;
      if(q[1]<0){box.appendChild(strip(b.cloneNode(true)));ll=null;return;}
      var li=lisOf(b)[q[1]];if(!li)return;
      if(!ll||li0!==q[0]+d){ll=strip(b.cloneNode(false));if(b.tagName==="OL")ll.setAttribute("start",String(q[1]+1));box.appendChild(ll);li0=q[0]+d;}
      ll.appendChild(strip(li.cloneNode(true)));
    });
    if(!box.firstChild)box.innerHTML="<p class='nb-miss'>เนื้อหาต้นทางเปลี่ยนไปแล้ว ลบการ์ดนี้แล้วตีกรอบใหม่ได้</p>";
    return box;
  }

  /* ---------- ตัวแสดงแผ่นโน้ต (ใช้ทั้งแถบขวา แผ่นล่าง และฝั่งขวาตอนเขียน) ---------- */
  var views=[],scrollU={};
  /* ---------- ซูมสมุด (1 ธ.ค. ผู้ใช้ขอให้แผ่นใหญ่ขึ้น แบบ GoodNotes) ----------
     บีบ/กางสองนิ้ว (เครื่องที่ใช้ Pencil) · ปุ่ม − % + บนหัวสมุด · Ctrl + ล้อเมาส์ · จำระดับซูมไว้ในเครื่องนี้ */
  var ZKEY="ent-drill-note-nbz",nbZ=1,zT=0;try{var zz=+localStorage.getItem(ZKEY);if(zz>=.5&&zz<=4)nbZ=zz;}catch(e){}
  function saveZ(){clearTimeout(zT);zT=setTimeout(function(){try{localStorage.setItem(ZKEY,String(Math.round(nbZ*100)/100));}catch(e){}},300);}
  function zoomUI(){Array.prototype.forEach.call(document.querySelectorAll(".nb-zv"),function(b){b.textContent=Math.round(nbZ*100)+"%";});}
  function setZoom(v,z,cx,cy){
    z=Math.max(.5,Math.min(4,z));var r=v.sc.getBoundingClientRect();
    if(cx==null){cx=r.left+r.width/2;cy=r.top+r.height/3;}
    var px=cx-r.left,py=cy-r.top,ux=(v.sc.scrollLeft+px-v.ox)/v.s,uy=(v.sc.scrollTop+py-v.oy)/v.s;
    nbZ=z;layoutView(v);v.sc.scrollLeft=ux*v.s+v.ox-px;v.sc.scrollTop=uy*v.s+v.oy-py;zoomUI();saveZ();
  }
  function fitZoom(v){                                 /* พอดีความกว้าง: เนื้อหาทั้งแผ่นเต็มกว้างของสมุด */
    var fz=parseFloat(getComputedStyle(root).getPropertyValue("--fz"))||1,W=v.sc.clientWidth;if(!W)return;
    var G=v.G||{pw:2000};setZoom(v,(W-2*PAD)/(G.pw*U)/fz,null,null);v.sc.scrollLeft=0;
  }
  /* ---------- หน้ากระดาษ (1 ธ.ค. แบบ GoodNotes) ----------
     แผ่นของคาบเป็นหน้า A4 ต่อกันลงล่าง กว้างคงที่ต่อคาบ (pw หน่วย ตั้งจากเนื้อหาเดิม อย่างน้อย 2000 = 800px)
     หน้าเป็นแค่พื้นหลัง: พิกัดเส้น/การ์ด/ข้อความ/รูปยังเป็นหน่วยเดิม ของเก่าจึงอยู่ที่เดิม */
  var PGAP=80,PAD=16;
  function contentRight(bd){
    var r=0;
    (bd.s||[]).forEach(function(st){for(var i=1,k=stOf(st[0]);i+1<st.length;i+=k)if(st[i]>r)r=st[i];});
    (bd.t||[]).forEach(function(t){r=Math.max(r,t[1]+t[3]);});
    (bd.c||[]).forEach(function(c){r=Math.max(r,c[1]+CWU*c[3]/100);});
    (bd.im||[]).forEach(function(m){r=Math.max(r,m[1]+m[3]);});
    return r;
  }
  function pwFor(bd){return Math.max(2000,Math.min(BXMAX,Math.ceil((contentRight(bd)+60)/100)*100));}
  function geo(bd){var pw=bd.pw||pwFor(bd),ph=Math.round(pw*1.414);return {pw:pw,ph:ph,step:ph+PGAP};}
  var pgT=0;
  function curPage(v){if(!v.G)return 0;var y=(v.sc.scrollTop+v.sc.clientHeight/3-v.oy)/v.s/U;return Math.max(0,Math.min(v.np-1,Math.floor(y/v.G.step)));}
  function goPage(v,i){if(!v.G)return;v.sc.scrollTo({top:Math.max(0,v.oy+i*v.G.step*U*v.s-8),behavior:"smooth"});}
  function anchorY(kind,x){
    if(kind==="s"){var k=stOf(x[0]),n=0,t=0;for(var i=2;i<x.length;i+=k){t+=x[i];n++;}return n?t/n:0;}
    return x[2];
  }
  function eachItem(bd,fn){                            /* เดินทุกชิ้นบนแผ่น: เส้น ข้อความ การ์ด รูป */
    ["s","t","c","im"].forEach(function(kind){bd[kind]=(bd[kind]||[]).filter(function(x){return fn(kind,x)!==false;});});
  }
  function moveY(kind,x,d){
    if(kind==="s"){for(var i=2,k=stOf(x[0]);i<x.length;i+=k)x[i]=Math.max(0,x[i]+d);}
    else x[2]=Math.max(0,x[2]+d);
  }
  function pageOp(v,op,i){                             /* เพิ่มหน้าท้าย · แทรกหลังหน้า i · ลบหน้า i (ของในหน้านั้นหายไปด้วย ย้อนได้) */
    var key=v.key;if(!key)return;
    var bd=nbGet(key),G=geo(bd),np=v.np||1,st=G.step,y0=i*st,y1=y0+st;
    if(op==="add")bd.np=np+1;
    else if(op==="ins"){eachItem(bd,function(kind,x){if(anchorY(kind,x)>=y1)moveY(kind,x,st);});bd.np=np+1;}
    else if(op==="del"){
      eachItem(bd,function(kind,x){var a=anchorY(kind,x);if(a>=y0&&a<y1)return false;if(a>=y1)moveY(kind,x,-st);});
      bd.np=Math.max(1,np-1);
    }
    bd.pw=G.pw;snap({kind:"b",key:key});nbPut(key,bd);ui();
    if(op==="add")setTimeout(function(){goPage(v,np);},60);else if(op==="ins")setTimeout(function(){goPage(v,i+1);},60);
    say(op==="del"?"ลบหน้าแล้ว กด ย้อน เพื่อเอาคืน":"เพิ่มหน้าแล้ว");
  }
  /* ---------- รูปบนสมุด ---------- */
  function fillImg(v,im){
    var sig=JSON.stringify(im||[]);if(v.imsig===sig)return;v.imsig=sig;
    v.iml.innerHTML="";
    (im||[]).forEach(function(m){
      var g=document.createElement("img");g.className="nbi";g.setAttribute("data-id",m[0]);g.alt="";g.draggable=false;g.decoding="async";
      g.src="/_blob/"+m[4];g.onerror=function(){g.classList.add("miss");};
      g.style.left=(m[1]*U)+"px";g.style.top=(m[2]*U)+"px";g.style.width=(m[3]*U)+"px";g.style.height=(m[3]*m[5]/1000*U)+"px";
      v.iml.appendChild(g);
    });
  }
  function makeView(host,edit){
    var sc=mk("div","nb-sc nb-v"),wrap=mk("div","nb-wrap"),paper=mk("div","nb-paper"),pgl=mk("div","nb-pgl"),iml=mk("div","nb-iml"),cl=mk("div","nb-cards"),txl=mk("div","nb-txl"),svg=document.createElementNS(NS,"svg");
    var empty=mk("p","nb-empty","ยังไม่มีโน้ตของคาบนี้ กด เขียน เพื่อจดลงแผ่นนี้ หรือใช้ ตีกรอบ ลากคลุมเนื้อหาในบทเรียนเพื่อดึงมาวาง");
    svg.setAttribute("class","nbk");svg.setAttribute("preserveAspectRatio","none");svg.setAttribute("aria-hidden","true");
    paper.appendChild(pgl);paper.appendChild(iml);paper.appendChild(cl);paper.appendChild(txl);paper.appendChild(svg);wrap.appendChild(paper);sc.appendChild(empty);sc.appendChild(wrap);host.appendChild(sc);
    var addp=null;if(edit){addp=mk("button","nb-addp","+ เพิ่มหน้า");addp.type="button";wrap.appendChild(addp);}
    var v={host:host,sc:sc,wrap:wrap,paper:paper,pgl:pgl,iml:iml,addp:addp,gid:"nbg"+Math.random().toString(36).slice(2,8),ox:PAD,oy:PAD,G:null,np:1,cl:cl,txl:txl,svg:svg,empty:empty,edit:edit,key:null,sig:"",cards:{},s:1};
    sc.addEventListener("scroll",function(){if(v.key&&v.s)scrollU[v.key]=sc.scrollTop/v.s;},{passive:true});
    if(window.ResizeObserver){v.ro=new ResizeObserver(function(){layoutView(v);});v.ro.observe(sc);}
    bindCards(v);
    if(addp)addp.addEventListener("click",function(){pageOp(v,"add",v.np-1);});
    if(edit)sc.addEventListener("scroll",function(){if(!pgT)pgT=requestAnimationFrame(function(){pgT=0;pageUI(v);if(sel&&sel.o===v.svg)placeMenu();});},{passive:true});
    views.push(v);return v;
  }
  function renderView(v){
    var key=curKey(),bd=nbGet(key),moved=key!==v.key;
    v.key=key;v.svg.setAttribute("data-k",key||"");
    var sig=state.course+"#"+key+"#"+bd.c.map(function(c){return c[0]+":"+c[4]+":"+c[5]+":"+c[6];}).join(";");
    if(sig!==v.sig){
      v.sig=sig;v.cl.innerHTML="";v.cards={};
      bd.c.forEach(function(c){
        var el=mk("div","nb-card");el.setAttribute("data-id",c[0]);
        el.appendChild(clipEl(c));
        el.insertAdjacentHTML("beforeend","<button type='button' class='nb-x' data-nbx='1' aria-label='เอาการ์ดนี้ออก' title='เอาการ์ดนี้ออก'>×</button><span class='nb-rs' aria-hidden='true'></span>");
        v.cl.appendChild(el);v.cards[c[0]]=el;
      });
    }
    v.svg.innerHTML="<g id='"+v.gid+"'>"+inkHTML(bd.s,1000/PW)+"</g>";
    v.g=bd.g||0;fillImg(v,bd.im);
    fillTx(v.txl,bd.t,"b",txe&&txe.key===key&&txe.kind==="b"?txe.it[0]:null);
    v.empty.hidden=!!(bd.s.length||bd.c.length||bd.t.length);
    layoutView(v,bd);
    if(moved&&v.s)v.sc.scrollTop=(scrollU[key]||0)*v.s;
    vcls(v);
    if(sel&&sel.o===v.svg)drawSel();
  }
  function vcls(v){
    var ed=v.edit&&on;
    v.svg.setAttribute("class","nbk"+(ed&&(tool==="pen"||tool==="hl"||tool==="er"||tool==="tx"||tool==="lasso")?" on":"")+(ed&&tool==="lasso"?" ls":"")+(ed&&tool==="er"?" er":"")+(ed&&tool==="tx"?" tx":""));
    v.sc.classList.toggle("arr",!!(ed&&tool==="hand"));
  }
  function layoutView(v,bd){
    var W=v.sc.clientWidth;if(!W)return;
    bd=bd||nbGet(v.key);
    /* หน้า A4 กว้าง pw หน่วย อยู่กลางโต๊ะ · ซูม = ขนาดตัวอักษร (ก- ก+) × ระดับซูมของสมุด · แถบขวา/แผ่นล่าง = พอดีความกว้างหน้า */
    var fz=parseFloat(getComputedStyle(root).getPropertyValue("--fz"))||1,bottom=0,right=0;
    bd.c.forEach(function(c){
      var el=v.cards[c[0]];if(!el)return;
      el.style.left=(c[1]*U)+"px";el.style.top=(c[2]*U)+"px";el.style.transform="scale("+(c[3]/100)+")";
      bottom=Math.max(bottom,c[2]+el.offsetHeight*c[3]/100/U);right=Math.max(right,c[1]+CWU*c[3]/100);
    });
    bd.s.forEach(function(st){for(var i=1,k=stOf(st[0]);i+1<st.length;i+=k){if(st[i+1]>bottom)bottom=st[i+1];if(st[i]>right)right=st[i];}});
    (bd.t||[]).forEach(function(t){var el=v.txl.querySelector(".txn[data-id='"+t[0]+"']");bottom=Math.max(bottom,t[2]+(el?el.offsetHeight/U:80));right=Math.max(right,t[1]+(el?el.offsetWidth/U:t[3]));});
    (bd.im||[]).forEach(function(m){bottom=Math.max(bottom,m[2]+m[3]*m[5]/1000);right=Math.max(right,m[1]+m[3]);});
    var G=geo(bd),np=Math.max(bd.np||1,Math.ceil((bottom+1)/G.step));
    var s=v.edit?Math.max(.3,Math.min(5,fz*nbZ)):Math.max(.2,Math.min(fz,(W-2*PAD)/(G.pw*U)));
    var Wu=Math.max(G.pw,Math.ceil(right)),Hu=np*G.step-PGAP;
    v.s=s;v.G=G;v.np=np;v.Wu=Wu;v.Hu=Hu;v.bottom=bottom;v.right=right;
    var pxW=G.pw*U*s,left=Math.max(PAD,(W-pxW)/2);v.ox=left;v.oy=PAD;
    v.paper.style.left=left+"px";v.paper.style.top=PAD+"px";
    v.paper.style.height=(Hu*U)+"px";v.paper.style.width=(Wu*U)+"px";v.paper.style.transform="scale("+s+")";
    v.wrap.style.width=Math.max(W,Math.ceil(left+Wu*U*s+PAD))+"px";v.wrap.style.height=Math.ceil(2*PAD+Hu*U*s+(v.edit?180:0))+"px";   /* เว้นที่ใต้หน้าสุดท้าย ให้ปุ่มเพิ่มหน้าพ้นแถบเครื่องมือ */
    v.svg.setAttribute("viewBox","0 0 "+Wu+" "+Hu);v.svg.style.height=(Hu*U)+"px";v.svg.style.width=(Wu*U)+"px";
    while(v.pgl.children.length<np)v.pgl.appendChild(mk("div","nb-page"));
    while(v.pgl.children.length>np)v.pgl.removeChild(v.pgl.lastChild);
    Array.prototype.forEach.call(v.pgl.children,function(d,i){
      d.className="nb-page pg"+(v.g||0);d.style.top=(i*G.step*U)+"px";d.style.width=(G.pw*U)+"px";d.style.height=(G.ph*U)+"px";
    });
    if(v.addp){v.addp.style.top=Math.round(PAD+Hu*U*s+16)+"px";v.addp.style.left=Math.round(left+pxW/2)+"px";}
    if(v.edit)pageUI(v);
  }
  function refreshViews(){
    views=views.filter(function(v){var ok=v.host.isConnected;if(!ok&&v.ro)v.ro.disconnect();return ok;});
    views.forEach(function(v){if(v.host.offsetParent!==null||v.host.getClientRects().length)renderView(v);});
    drawTx();redraw();headers();
  }
  /* ---------- จัดการ์ด: ลาก ย่อขยาย เอาออก (เฉพาะเครื่องมือ เลื่อน/จัดวาง ตอนเขียน) ---------- */
  function bindCards(v){
    var drag=null;
    v.cl.addEventListener("click",function(e){
      var x=e.target.closest&&e.target.closest("[data-nbx]");if(!x||!(v.edit&&on&&tool==="hand"))return;
      var el=x.closest(".nb-card"),id=el&&el.getAttribute("data-id"),bd=nbGet(v.key);
      var i=-1;bd.c.forEach(function(c,j){if(c[0]===id)i=j;});if(i<0)return;
      snap({kind:"b",key:v.key});bd.c.splice(i,1);nbPut(v.key,bd);ui();
      say("เอาการ์ดออกแล้ว กด ย้อน เพื่อเอาคืน");
    });
    v.cl.addEventListener("pointerdown",function(e){
      if(!(v.edit&&on&&tool==="hand"))return;
      var el=e.target.closest&&e.target.closest(".nb-card");if(!el||e.target.closest("[data-nbx]"))return;
      var id=el.getAttribute("data-id"),c=null;nbGet(v.key).c.forEach(function(x){if(x[0]===id)c=x;});if(!c)return;
      e.preventDefault();try{el.setPointerCapture(e.pointerId);}catch(_){}
      drag={id:id,el:el,rs:!!e.target.closest(".nb-rs"),x0:e.clientX,y0:e.clientY,c0:c,c1:c.slice(),pid:e.pointerId};
      el.classList.add("drag");
    });
    v.cl.addEventListener("pointermove",function(e){
      if(!drag||e.pointerId!==drag.pid)return;
      var du=(e.clientX-drag.x0)/v.s/U,dv=(e.clientY-drag.y0)/v.s/U,c=drag.c1,c0=drag.c0;
      if(drag.rs){c[3]=Math.max(30,Math.min(200,Math.floor(((v.Wu||1000)-c0[1])/CWU*100),Math.round((CWU*c0[3]/100+du)/CWU*100)));drag.el.style.transform="scale("+(c[3]/100)+")";}
      else{
        c[1]=Math.max(0,Math.min(Math.max(0,Math.floor((v.Wu||1000)-CWU*c0[3]/100)),Math.round(c0[1]+du)));c[2]=Math.max(0,Math.round(c0[2]+dv));
        drag.el.style.left=(c[1]*U)+"px";drag.el.style.top=(c[2]*U)+"px";
      }
    });
    function end(e){
      if(!drag||e.pointerId!==drag.pid)return;
      var d=drag;drag=null;d.el.classList.remove("drag");
      if(d.c1.join()===d.c0.join())return;
      var bd=nbGet(v.key);snap({kind:"b",key:v.key});
      bd.c=bd.c.map(function(x){return x[0]===d.id?d.c1:x;});nbPut(v.key,bd);ui();
    }
    v.cl.addEventListener("pointerup",end);v.cl.addEventListener("pointercancel",end);
  }

  /* ---------- เส้นปากกา (ทั้งบนบทเรียน svg.inkl และบนแผ่นโน้ต svg.nbk) ---------- */
  function sv(p){return p&&p.querySelector(":scope>svg.inkl");}
  /* ขนาดเส้น: รหัสตัวแรกของเส้น = สี + 3 × ขนาด (ขนาด 0 = เส้นเดิม 2.4 px เส้นเก่าจึงเหมือนเดิม) */
  var SIZES=[2.4,1.4,3.6,5.4,8],SIZE_ORDER=[1,0,2,3,4],SKEY="ent-drill-note-pen";
  var HLW=[16,10,22,30,40],hlColor=0,penRGB=0x7a3cc8,hlRGB=0xffa940,recent=[];   /* สีเลือกเอง: penColor/hlColor = -1 */
  function okRGB(v){return typeof v==="number"&&v>=0&&v<=0xffffff&&v===Math.floor(v);}
  var penSize=0,usePress=true,useDT=true;try{var ps=JSON.parse(localStorage.getItem(SKEY)||"{}");if(ps.s>=0&&ps.s<5)penSize=ps.s|0;if(ps.c>=-1&&ps.c<3)penColor=ps.c|0;if(ps.h>=-1&&ps.h<4)hlColor=ps.h|0;
    if(okRGB(ps.pr))penRGB=ps.pr;if(okRGB(ps.hr))hlRGB=ps.hr;if(Array.isArray(ps.rc))recent=ps.rc.filter(okRGB).slice(0,4);if(ps.p===0)usePress=false;if(ps.dt===0)useDT=false;}catch(e){}
  function penStore(){try{localStorage.setItem(SKEY,JSON.stringify({s:penSize,c:penColor,h:hlColor,pr:penRGB,hr:hlRGB,rc:recent,p:usePress?1:0,dt:useDT?1:0}));}catch(e){}}
  function ikc(code){return clsOf(code);}
  function penCode(){return penColor>=0?penColor+3*penSize:mkX(penRGB,0,penSize);}
  function hlCode(){return hlColor>=0?300+hlColor+4*penSize:mkX(hlRGB,3,penSize);}
  function rgbHex(v){return "#"+("000000"+v.toString(16)).slice(-6);}
  function ptsOf(s){var k=stOf(s[0]),r=[];for(var i=1;i+k-1<s.length;i+=k)r.push(k===3?[s[i],s[i+1],s[i+2]]:[s[i],s[i+1]]);return r;}
  function pathD(s){
    var P=ptsOf(s),n=P.length;if(n<1)return "";
    var d="M"+P[0][0]+" "+P[0][1];
    if(n===1)return d+"l.01 0";
    for(var i=1;i<n-1;i++)d+="Q"+P[i][0]+" "+P[i][1]+" "+(P[i][0]+P[i+1][0])/2+" "+(P[i][1]+P[i+1][1])/2;
    return d+"L"+P[n-1][0]+" "+P[n-1][1];
  }
  /* เส้นแรงกด: วาดเป็น "รูปทรงเดียว" (วงกลมทุกจุด + สี่เหลี่ยมคางหมูเชื่อม รวมกันในพาธเดียว เติมสี)
     ขอบจึงเรียบ ไม่มีรอยต่อเป็นปุ่มๆ · upp = หน่วยต่อ 1px ของแผ่นที่วาดอยู่ */
  function vwS(s,upp,tip){                           /* จุดวงกลมของเส้นแรงกด [x,y,รัศมี] · tip = ปลายเส้นชั่วคราว (หมึกเปียก) */
    var P=ptsOf(s),n,base=SIZES[sizeOf(s[0])]||2.4,S=[],i;
    if(tip&&P.length)P.push(tip);n=P.length;
    if(!n)return S;
    function R(w){return Math.max(.3,base*w/20)*upp;}
    S.push([P[0][0],P[0][1],R(P[0][2])]);
    if(n===2)S.push([P[1][0],P[1][1],R(P[1][2])]);
    else if(n>2){
      var a=P[0],aw=P[0][2];
      for(i=1;i<n-1;i++){
        var c=P[i],m=[(c[0]+P[i+1][0])/2,(c[1]+P[i+1][1])/2],mw=(c[2]+P[i+1][2])/2;
        for(var t=1;t<=3;t++){var u=t/3,v=1-u;S.push([v*v*a[0]+2*v*u*c[0]+u*u*m[0],v*v*a[1]+2*v*u*c[1]+u*u*m[1],R(aw+(mw-aw)*u)]);}
        a=m;aw=mw;
      }
      S.push([P[n-1][0],P[n-1][1],R(P[n-1][2])]);
    }
    return S;
  }
  function vwPath(s,upp){
    var S=vwS(s,upp),d="",i;
    if(!S.length)return "";
    function f(x){return Math.round(x*10)/10;}
    for(i=0;i<S.length;i++){
      var p=S[i],r=f(p[2]);
      d+="M"+f(p[0]-p[2])+" "+f(p[1])+"a"+r+" "+r+" 0 1 0 "+f(2*p[2])+" 0a"+r+" "+r+" 0 1 0 "+f(-2*p[2])+" 0Z";
      if(i){
        var q=S[i-1],dx=p[0]-q[0],dy=p[1]-q[1],L=Math.sqrt(dx*dx+dy*dy);
        if(L>.05){var nx=-dy/L,ny=dx/L;
          d+="M"+f(q[0]+nx*q[2])+" "+f(q[1]+ny*q[2])+"L"+f(p[0]+nx*p[2])+" "+f(p[1]+ny*p[2])+"L"+f(p[0]-nx*p[2])+" "+f(p[1]-ny*p[2])+"L"+f(q[0]-nx*q[2])+" "+f(q[1]-ny*q[2])+"Z";}
      }
    }
    var cc=colOf(s[0]);return "<path class='ikf"+(cc>=0?" ikf"+cc:"")+"'"+(cc<0?" style='fill:"+hexOf(s[0])+"'":"")+" d='"+d+"'/>";
  }
  function clsOf(code){
    var k=kindOf(code),z=sizeOf(code),c=colOf(code);
    if(k===3)return "ikh ihw"+z+(c>=0?" ikh"+c:" ikhx");
    return "ik iw"+z+(c>=0?" ik"+c:"");
  }
  function styOf(code){return code>=CX?"stroke:"+hexOf(code):"";}
  function inkHTML(list,upp){                         /* ปากกาเน้นวาดก่อน (อยู่ใต้หมึก) เหมือนสมุดจริง · data-i = ลำดับในข้อมูล (ใช้กับบ่วง) */
    var a=[],b=[];list.forEach(function(x,i){(kindOf(x[0])===3?a:b).push(i);});
    return a.concat(b).map(function(i){return strokeHTML(list[i],upp,i);}).join("");
  }
  function strokeHTML(s,upp,i){
    var k=kindOf(s[0]),di=i!=null?" data-i='"+i+"'":"";
    if(k===1||k===2)return "<g class='ikv"+(k===2?" iksh":"")+"'"+di+">"+vwPath(s,upp)+"</g>";
    var st=styOf(s[0]);return "<path class='"+clsOf(s[0])+"'"+(st?" style='"+st+"'":"")+di+" d='"+pathD(s)+"'/>";
  }
  function live(){
    if(!cur)return;
    if(cur.wet){
      if(!cur.snap){if(!wetRaf)wetRaf=requestAnimationFrame(wetDraw);return;}
      cur.wet=false;wetClear();
    }
    if(cur.k===3){cur.el.setAttribute("class","ikv"+(kindOf(cur.s[0])===2?" iksh":"")+(cur.snap?" ik-snap":""));cur.el.innerHTML=vwPath(cur.s,cur.upp);}
    else cur.el.setAttribute("d",pathD(cur.s));
  }
  function setVB(p){
    var o=sv(p),r=p.getBoundingClientRect();if(!o||!r.width)return;
    o.setAttribute("viewBox","0 0 1000 "+Math.max(1,Math.round(r.height/r.width*1000)));
    txU(p);if(txe&&txe.kind==="l"&&txe.ta.parentNode===p){txe.upx=(p.offsetWidth||700)/1000;edStyle();}
  }
  function drawInk(p){
    p=p||active();if(!p)return;
    var o=sv(p);
    if(!o){o=document.createElementNS(NS,"svg");o.setAttribute("class","inkl");o.setAttribute("preserveAspectRatio","none");o.setAttribute("aria-hidden","true");p.appendChild(o);}
    setVB(p);
    var list=lessonInk(state.sec);
    var upp=1000/(p.offsetWidth||700);o.innerHTML=inkHTML(list,upp);
    if(sel&&sel.o===o)drawSel();
    o.setAttribute("class",icls());
  }
  function icls(){return "inkl"+(on?" show":"")+(on&&tool!=="hand"?" on":"")+(tool==="er"?" er":"")+(tool==="frame"?" fr":"")+(tool==="tx"?" tx":"")+(tool==="lasso"?" ls":"");}
  function redraw(){quiet(function(){drawInk();});}
  function vbW(o){var b=o.viewBox&&o.viewBox.baseVal;return (b&&b.width)||1000;}
  function ptf(o,e){var r=o.getBoundingClientRect(),k=vbW(o)/r.width;return [(e.clientX-r.left)*k,(e.clientY-r.top)*k];}
  function pt(o,e){var q=ptf(o,e);return [Math.round(q[0]),Math.round(q[1])];}
  function inkJSONLen(){try{return JSON.stringify(state.ink||{}).length;}catch(e){return 0;}}
  function tgtOf(o){return o.classList.contains("nbk")?{kind:"b",key:o.getAttribute("data-k")}:{kind:"l",sec:state.sec};}
  function listOf(t){return t.kind==="b"?nbGet(t.key).s:lessonInk(t.sec).slice();}
  function setList(t,list){
    if(t.kind==="b"){var bd=nbGet(t.key);bd.s=list;nbPut(t.key,bd);}
    else setLesson(t.sec,list);
  }
  function commit(cancel){
    var c=cur;cur=null;clearTimeout(holdT);if(!c)return;
    if(c.el&&c.el.parentNode)c.el.parentNode.removeChild(c.el);
    if(cancel||c.s.length<3){wetClear();return;}
    if(c.t.kind==="b"){
      if(!c.t.key){wetClear();return;}
      if(nbLen(c.t.key)+c.s.length*5>BCAP){wetClear();say(fullMsg());return;}
    }else if(nbLen(curKey())+c.s.length*5>BCAP){wetClear();say("พื้นที่ของคาบนี้เต็ม (บทเรียน + แผ่นโน้ต) ลบเส้นเก่าบางส่วนก่อน");return;}
    if(!c.snap)c.s=thin(c.s);
    var list=listOf(c.t);snap(c.t);list.push(c.s);
    lazyPut=true;try{setList(c.t,list);}finally{lazyPut=false;}
    try{paintNew(c.t,c.s,list.length-1,c.upp);}catch(e){lazyFlush();try{refreshViews();}catch(_){}}
    wetClear();
    var ub=tb.querySelector("[data-ink='undo']");if(ub)ub.disabled=false;
  }
  /* วาดเส้นที่เพิ่งจบลง svg ทันที (แทนการวาดใหม่ทั้งแผ่น) · ปากกาเน้นไว้ใต้หมึก */
  function paintNew(t,s,i,upp){
    var under=kindOf(s[0])===3,html=null;
    function put(host,u){
      if(!host)return;var h=strokeHTML(s,u,i);
      if(under&&host.firstChild)host.firstChild.insertAdjacentHTML("beforebegin",h);else host.insertAdjacentHTML("beforeend",h);
    }
    if(t.kind==="b")views.forEach(function(v){if(v.key===t.key&&v.host.isConnected){put(v.svg.querySelector(":scope>g")||v.svg,1000/PW);v.empty.hidden=true;}});
    else if(t.sec===state.sec)quiet(function(){var p=active(),o=p&&sv(p);if(o)put(o,upp);});
  }
  /* ---------- หมึกเปียก (3 ธ.ค. 2569) ----------
     เส้นที่กำลังเขียนวาดบน canvas แผ่นบางลอยหน้าจอ แทนการสร้างเส้นทั้งเส้นใหม่ใน svg ทุกครั้งที่ปากกาขยับ
     (svg อยู่ในหน้ากระดาษที่ซูม 200%+ แต่ละครั้งต้องวาดแผ่นใหญ่ใหม่ ยิ่งเส้นยาวยิ่งช้า) ยกปากกาแล้วจึงย้ายลง svg ภาพเหมือนเดิม
     ปลายเส้นวิ่งตามจุดปากกาจริงล่าสุด (ไม่รอตัวหน่วงนุ่ม) + เดาล่วงหน้าเล็กน้อย จึงไม่เห็นเส้นตามหลังปากกา */
  var wet=null,wetRaf=0,SHOP=.38;
  function wetCan(){
    if(wet&&wet.c.isConnected)return wet;
    var c=document.createElement("canvas"),x=c.getContext&&c.getContext("2d");if(!x)return null;
    c.className="ink-wet";c.setAttribute("aria-hidden","true");
    c.style.cssText="position:fixed;left:0;top:0;pointer-events:none;z-index:57;display:none";
    document.body.appendChild(c);wet={c:c,x:x,w:0,h:0,d:0,on:false};return wet;
  }
  function wetClear(){
    if(wetRaf){cancelAnimationFrame(wetRaf);wetRaf=0;}
    if(!wet||!wet.on)return;wet.on=false;
    wet.x.setTransform(1,0,0,1,0,0);wet.x.clearRect(0,0,wet.c.width,wet.c.height);wet.c.style.display="none";
  }
  function wetStart(c){
    var W=wetCan();if(!W)return;
    var dpr=Math.min(3,window.devicePixelRatio||1),vw=window.innerWidth,vh=window.innerHeight;
    if(W.w!==vw||W.h!==vh||W.d!==dpr){W.w=vw;W.h=vh;W.d=dpr;W.c.width=Math.round(vw*dpr);W.c.height=Math.round(vh*dpr);W.c.style.width=vw+"px";W.c.style.height=vh+"px";}
    var pe=c.k===3?c.el.firstChild:c.el;if(!pe||pe.nodeType!==1)return;
    var cs=getComputedStyle(pe),gs=getComputedStyle(c.el);
    c.col=c.k===3?cs.fill:cs.stroke;if(!c.col||c.col==="none")return;
    var host=c.o.parentNode,hs=1;try{hs=host.getBoundingClientRect().width/(host.offsetWidth||1)||1;}catch(_){}
    c.lw=(parseFloat(cs.strokeWidth)||2.4)*hs;   /* เส้นธรรมดา: ความหนาคงที่บนจอ (non-scaling) × การย่อขยายของแผ่น */
    c.op=c.k===3?1:(parseFloat(cs.strokeOpacity)||1)*(parseFloat(gs.opacity)||1);
    W.c.style.mixBlendMode=gs.mixBlendMode||"normal";
    W.c.style.zIndex=c.o.closest&&c.o.closest(".nb-sheet")?"62":"57";
    W.c.style.opacity=String(c.op);W.c.style.display="block";W.on=true;
    c.sc=(c.o.closest&&(c.o.closest(".nb-sc")||c.o.closest("#main>section.card")))||null;
    if(c.k===3)c.el.innerHTML="";else c.el.setAttribute("d","");
    c.wet=true;
  }
  function wetTip(c){                                 /* ปลายเส้น = จุดปากกาจริงล่าสุด (+ เดาล่วงหน้า ≤ 1 เฟรม ถ้ายังเคลื่อนอยู่) */
    var r=c.raw;if(!r)return null;
    var t=[r[0],r[1]],h=c.rh;
    if(c.pred&&performance.now()-c.mt<24)t=[c.pred[0],c.pred[1]];
    else if(h&&h.length===2&&performance.now()-c.mt<24){
      var dt=h[1][2]-h[0][2];
      if(dt>0&&dt<40){var k=Math.min(1,8/dt),dx=(h[1][0]-h[0][0])*k,dy=(h[1][1]-h[0][1])*k,L=Math.hypot(dx,dy),mx=6*c.upp;
        if(L>mx){dx*=mx/L;dy*=mx/L;}t=[r[0]+dx,r[1]+dy];}
    }
    if(c.k===3){var w=Math.max(2,Math.min(80,Math.round(c.m*10)));t.push(w);}
    return t;
  }
  function wetDraw(){
    wetRaf=0;var c=cur,W=wet;if(!c||!c.wet||c.snap||!W||!W.on)return;
    var x=W.x,o=c.o,r=o.getBoundingClientRect(),vb=o.viewBox&&o.viewBox.baseVal,vw=(vb&&vb.width)||1000,vh=(vb&&vb.height)||0;
    var sx=r.width/vw,sy=vh?r.height/vh:sx;if(!(sx>0))return;
    x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,W.c.width,W.c.height);
    x.setTransform(W.d,0,0,W.d,0,0);x.save();
    if(c.sc){var q=c.sc.getBoundingClientRect();x.beginPath();x.rect(q.left,q.top,q.width,q.height);x.clip();}
    x.translate(r.left,r.top);x.scale(sx,sy);x.beginPath();
    var tip=wetTip(c),i;
    if(c.k===3){
      var op=kindOf(c.s[0])===2?SHOP:1;if(op!==c.op){c.op=op;W.c.style.opacity=String(op);}
      var S=vwS(c.s,c.upp,tip);
      for(i=0;i<S.length;i++){
        var p=S[i];x.moveTo(p[0]+p[2],p[1]);x.arc(p[0],p[1],p[2],0,6.283185307179586,true);
        if(i){var a=S[i-1],dx=p[0]-a[0],dy=p[1]-a[1],L=Math.sqrt(dx*dx+dy*dy);
          if(L>.05){var nx=-dy/L,ny=dx/L;x.moveTo(a[0]+nx*a[2],a[1]+ny*a[2]);x.lineTo(p[0]+nx*p[2],p[1]+ny*p[2]);x.lineTo(p[0]-nx*p[2],p[1]-ny*p[2]);x.lineTo(a[0]-nx*a[2],a[1]-ny*a[2]);x.closePath();}}
      }
      x.fillStyle=c.col;x.fill();
    }else{
      var P=ptsOf(c.s);if(tip)P.push(tip);var n=P.length;
      if(n){
        x.moveTo(P[0][0],P[0][1]);
        if(n===1)x.lineTo(P[0][0]+.01,P[0][1]);
        for(i=1;i<n-1;i++)x.quadraticCurveTo(P[i][0],P[i][1],(P[i][0]+P[i+1][0])/2,(P[i][1]+P[i+1][1])/2);
        if(n>1)x.lineTo(P[n-1][0],P[n-1][1]);
        x.lineWidth=c.lw/sx;x.lineCap="round";x.lineJoin="round";x.strokeStyle=c.col;x.stroke();
      }
    }
    x.restore();
  }
  /* ตัดจุดที่ไม่จำเป็นออกตอนจบเส้น (1 ธ.ค.: ประหยัดที่) — จุดที่เหลือห่างจากเส้นเดิมไม่เกิน 0.8 หน่วย (< 0.6 px)
     เส้นแรงกด: เก็บจุดที่ความหนาเปลี่ยนด้วย หน้าตาเส้นจึงเหมือนเดิม */
  function thin(s){
    var k=stOf(s[0]),P=ptsOf(s),n=P.length;if(n<4)return s;
    var keep=new Array(n),st=[[0,n-1]],E=.8;keep[0]=keep[n-1]=1;
    while(st.length){
      var r=st.pop(),a=r[0],b=r[1],md=0,mi=-1;
      for(var i=a+1;i<b;i++){
        var d=segDist(P[i][0],P[i][1],P[a][0],P[a][1],P[b][0],P[b][1]);
        if(k===3){var wi=P[a][2]+(P[b][2]-P[a][2])*(i-a)/(b-a);d=Math.max(d,Math.abs(P[i][2]-wi)*.25);}
        if(d>md){md=d;mi=i;}
      }
      if(mi>0&&md>E){keep[mi]=1;st.push([a,mi],[mi,b]);}
    }
    var out=[s[0]];for(var j=0;j<n;j++)if(keep[j]){out.push(P[j][0],P[j][1]);if(k===3)out.push(P[j][2]);}
    return out;
  }
  function segDist(px,py,ax,ay,bx,by){
    var dx=bx-ax,dy=by-ay,l=dx*dx+dy*dy,t=l?Math.max(0,Math.min(1,((px-ax)*dx+(py-ay)*dy)/l)):0;
    var x=ax+t*dx-px,y=ay+t*dy-py;return Math.sqrt(x*x+y*y);
  }
  function eraseAt(o,e){
    var q=pt(o,e),r=o.getBoundingClientRect(),R=14*vbW(o)/Math.max(1,r.width),t=tgtOf(o);
    if(txErase(o,q,R))return;
    var list=listOf(t),keep=list.filter(function(s){
      var P=ptsOf(s),n=P.length;
      if(n===1)return Math.hypot(P[0][0]-q[0],P[0][1]-q[1])>R;
      for(var i=0;i<n-1;i++)if(segDist(q[0],q[1],P[i][0],P[i][1],P[i+1][0],P[i+1][1])<=R)return false;
      return true;
    });
    if(keep.length===list.length)return;
    snap(t);setList(t,keep);ui();
  }
  /* ตัวหน่วงนุ่ม (exponential smoothing) กันมือสั่น/สัญญาณจอสัมผัสสะดุด ก่อนเก็บจุดลงเส้น */
  var SMOOTH=.5;
  function addPt(o,ev){
    var p=ptf(o,ev),f=cur.f,k=cur.k,w=0;
    cur.raw=p;var ts=ev.timeStamp||performance.now();if(!cur.rh)cur.rh=[];cur.rh.push([p[0],p[1],ts]);if(cur.rh.length>2)cur.rh.shift();
    var sm=cur.pen?.8:SMOOTH;
    f=cur.f=[f[0]+(p[0]-f[0])*sm,f[1]+(p[1]-f[1])*sm];
    if(k===3){var pw=penW(ev);cur.m+=(pw.m-cur.m)*.45;cur.np++;if(pw.sh)cur.nsh++;w=Math.max(2,Math.min(80,Math.round(cur.m*10)));}
    var n=cur.s.length,x=Math.round(f[0]),y=Math.round(f[1]),dx=x-cur.s[n-k],dy=y-cur.s[n-k+1];
    if(dx*dx+dy*dy>=4){if(k===3)cur.s.push(x,y,w);else cur.s.push(x,y);}
  }
  /* ---------- Apple Pencil: แรงกด + เอียง (26 พ.ย.) ----------
     กดหนักเส้นหนา กดเบาเส้นบาง · เอียงปากกาต่ำกว่า ~34° = ระบายเงา (เส้นกว้าง โปร่ง) · นิ้ว/เมาส์ยังเป็นเส้นแบบเดิม */
  var SHADE=.6;
  function altOf(ev){
    if(typeof ev.altitudeAngle==="number")return ev.altitudeAngle;
    var tx=(ev.tiltX||0)*Math.PI/180,ty=(ev.tiltY||0)*Math.PI/180;
    if(!tx&&!ty)return Math.PI/2;
    var a=Math.tan(Math.min(1.55,Math.abs(tx))),b=Math.tan(Math.min(1.55,Math.abs(ty)));
    return Math.atan(1/Math.sqrt(a*a+b*b));
  }
  function penW(ev){
    var p=ev.pressure;if(!(p>0))p=.4;
    var m=.35+1.3*Math.pow(Math.min(1,p),.7),alt=altOf(ev),sh=alt<SHADE;
    if(sh)m*=1+5*(1-alt/SHADE);
    return {m:m,sh:sh};
  }
  function withKind(c,k){if(c>=CX){var x=xParts(c);return mkX(x.rgb,k,x.sz);}return c%100+k*100;}
  function setCode(){if(cur&&cur.k===3)cur.s[0]=withKind(cur.base,cur.nsh*2>cur.np?2:1);}
  /* ---------- ค้างปลายปากกา: เกลาเป็นรูปทรง (Hold to Shape) · แตะค้างไม่ขยับ: จานเครื่องมือด่วน ---------- */
  var HOLD=550,holdT=0;
  function holdArm(){clearTimeout(holdT);holdT=setTimeout(holdFire,HOLD);}
  function holdMove(e){
    if(!cur)return;
    cur.len+=Math.hypot(e.clientX-cur.lx,e.clientY-cur.ly);cur.lx=e.clientX;cur.ly=e.clientY;
    if(Math.hypot(e.clientX-cur.ax,e.clientY-cur.ay)>6){cur.ax=e.clientX;cur.ay=e.clientY;holdArm();}
  }
  function cancelCur(){var c=cur;cur=null;clearTimeout(holdT);wetClear();if(c&&c.el&&c.el.parentNode)c.el.parentNode.removeChild(c.el);}
  function buzz(){try{if(navigator.vibrate)navigator.vibrate(8);}catch(e){}}
  function holdFire(){
    holdT=0;var c=cur;if(!c||c.snap)return;
    if(c.len<10){cancelCur();openQuick(c.ax,c.ay);buzz();return;}
    var sh=toShape(c);if(!sh)return;
    c.s=sh;c.snap=true;live();
    if(c.k===2)c.el.setAttribute("class",clsOf(c.s[0])+" ik-snap");
    buzz();
  }
  function med(a){a=a.slice().sort(function(x,y){return x-y;});return a.length?a[a.length>>1]:10;}
  function resample(P,N){
    var L=0,i,out=[P[0]];for(i=1;i<P.length;i++)L+=Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]);
    if(!L)return out;var step=L/(N-1),acc=0,prev=P[0];
    for(i=1;i<P.length;i++){
      var c=P[i],d=Math.hypot(c[0]-prev[0],c[1]-prev[1]);
      while(acc+d>=step&&out.length<N){var t=(step-acc)/d;prev=[prev[0]+(c[0]-prev[0])*t,prev[1]+(c[1]-prev[1])*t];out.push(prev);d=Math.hypot(c[0]-prev[0],c[1]-prev[1]);acc=0;}
      acc+=d;prev=c;
    }
    if(out.length<N)out.push(P[P.length-1]);
    return out;
  }
  function rdp(P,eps){
    var keep=[0,P.length-1],st=[[0,P.length-1]];
    while(st.length){
      var r=st.pop(),a=r[0],b=r[1],md=0,mi=-1;
      for(var i=a+1;i<b;i++){var d=segDist(P[i][0],P[i][1],P[a][0],P[a][1],P[b][0],P[b][1]);if(d>md){md=d;mi=i;}}
      if(mi>0&&md>eps){keep.push(mi);st.push([a,mi],[mi,b]);}
    }
    return keep.sort(function(x,y){return x-y;}).map(function(i){return P[i];});
  }
  function angAt(a,b,c){var u=[a[0]-b[0],a[1]-b[1]],v=[c[0]-b[0],c[1]-b[1]],l=Math.hypot(u[0],u[1])*Math.hypot(v[0],v[1]);return l?Math.acos(Math.max(-1,Math.min(1,(u[0]*v[0]+u[1]*v[1])/l)))*180/Math.PI:180;}
  function polyErr(P,V,closed,diag){
    var t=0;P.forEach(function(p){var m=1e9;for(var i=0;i<V.length-(closed?0:1);i++){var a=V[i],b=V[(i+1)%V.length];m=Math.min(m,segDist(p[0],p[1],a[0],a[1],b[0],b[1]));}t+=m;});
    return t/P.length/diag;
  }
  function snapAng(a,b){                               /* เส้นเกือบแนวนอน/ตั้ง/45° ให้ตรงพอดี */
    var dx=b[0]-a[0],dy=b[1]-a[1],L=Math.hypot(dx,dy),th=Math.atan2(dy,dx),q=Math.round(th/(Math.PI/4))*(Math.PI/4);
    if(Math.abs(th-q)<7*Math.PI/180)return [a[0]+Math.cos(q)*L,a[1]+Math.sin(q)*L];
    return b;
  }
  function polyPts(V,closed){                          /* ใส่จุดชิดมุม ±3 หน่วย มุมจึงคมแม้วาดด้วยเส้นโค้งนุ่ม */
    var seq=closed?V.concat([V[0]]):V,out=[];
    seq.forEach(function(c,i){
      var pv=i>0?seq[i-1]:null,nx=i<seq.length-1?seq[i+1]:null,d;
      if(pv&&(d=Math.hypot(c[0]-pv[0],c[1]-pv[1]))>8)out.push([c[0]+(pv[0]-c[0])*3/d,c[1]+(pv[1]-c[1])*3/d]);
      out.push(c);
      if(nx&&(d=Math.hypot(nx[0]-c[0],nx[1]-c[1]))>8)out.push([c[0]+(nx[0]-c[0])*3/d,c[1]+(nx[1]-c[1])*3/d]);
    });
    return out;
  }
  function toShape(c){
    var k=c.k,P=ptsOf(c.s);if(P.length<4)return null;
    var w=k===3?med(P.map(function(p){return p[2];})):0;
    function emit(pts){var s=[c.s[0]];pts.forEach(function(p){s.push(Math.round(p[0]),Math.round(p[1]));if(k===3)s.push(w);});return s;}
    var minx=1e9,miny=1e9,maxx=-1e9,maxy=-1e9,L=0;
    P.forEach(function(p,i){minx=Math.min(minx,p[0]);miny=Math.min(miny,p[1]);maxx=Math.max(maxx,p[0]);maxy=Math.max(maxy,p[1]);if(i)L+=Math.hypot(p[0]-P[i-1][0],p[1]-P[i-1][1]);});
    var diag=Math.hypot(maxx-minx,maxy-miny);if(diag<12)return null;
    var A=P[0],B=P[P.length-1],chord=Math.hypot(B[0]-A[0],B[1]-A[1]);
    if(chord>.92*L)return emit([A,snapAng(A,B)]);                           /* เส้นตรง */
    var R=resample(P,72),closed=chord<.22*diag&&L>1.6*diag;
    if(closed){
      var V=rdp(R,.06*diag);
      if(V.length>2&&Math.hypot(V[V.length-1][0]-V[0][0],V[V.length-1][1]-V[0][1])<.25*diag)V.pop();
      var ch=true;while(ch&&V.length>3){ch=false;for(var i=0;i<V.length;i++){if(angAt(V[(i+V.length-1)%V.length],V[i],V[(i+1)%V.length])>150){V.splice(i,1);ch=true;break;}}}
      var pe=(V.length===3||V.length===4)?polyErr(R,V,true,diag):1;
      /* วงรี: แกนหลักจากความแปรปรวน */
      var cx=0,cy=0;R.forEach(function(p){cx+=p[0];cy+=p[1];});cx/=R.length;cy/=R.length;
      var sxx=0,syy=0,sxy=0;R.forEach(function(p){var x=p[0]-cx,y=p[1]-cy;sxx+=x*x;syy+=y*y;sxy+=x*y;});sxx/=R.length;syy/=R.length;sxy/=R.length;
      var th=.5*Math.atan2(2*sxy,sxx-syy),tr=(sxx+syy)/2,dd=Math.sqrt(Math.max(0,(sxx-syy)*(sxx-syy)/4+sxy*sxy));
      var a=Math.sqrt(2*(tr+dd)),b=Math.sqrt(2*Math.max(1e-6,tr-dd));
      if(a/b<1.18){a=b=(a+b)/2;th=0;}
      var qa=Math.round(th/(Math.PI/2))*(Math.PI/2);if(Math.abs(th-qa)<10*Math.PI/180)th=qa;
      var ee=0;R.forEach(function(p){var x=p[0]-cx,y=p[1]-cy,u=x*Math.cos(th)+y*Math.sin(th),v=-x*Math.sin(th)+y*Math.cos(th);ee+=Math.abs(Math.sqrt(u*u/(a*a)+v*v/(b*b))-1)*(a+b)/2;});
      ee=ee/R.length/diag;
      if(pe<.045&&pe<=ee*1.2){
        if(V.length===4){                                /* สี่เหลี่ยม: ขอบเกือบตรงแกน → ตั้งฉากพอดี */
          var e0=Math.atan2(V[1][1]-V[0][1],V[1][0]-V[0][0]),q0=Math.round(e0/(Math.PI/2))*(Math.PI/2);
          var right=[0,1,2,3].every(function(i){return Math.abs(angAt(V[(i+3)%4],V[i],V[(i+1)%4])-90)<20;});
          if(right&&Math.abs(e0-q0)<12*Math.PI/180){
            var xs=V.map(function(p){return p[0];}).sort(function(x,y){return x-y;}),ys=V.map(function(p){return p[1];}).sort(function(x,y){return x-y;});
            var x1=(xs[0]+xs[1])/2,x2=(xs[2]+xs[3])/2,y1=(ys[0]+ys[1])/2,y2=(ys[2]+ys[3])/2;
            V=[[x1,y1],[x2,y1],[x2,y2],[x1,y2]];
          }
        }
        return emit(polyPts(V,true));
      }
      if(ee<.07){
        var pts=[],N=56,s0=Math.atan2(A[1]-cy,A[0]-cx)-th;
        for(var j=0;j<=N;j++){var t=s0+j/N*2*Math.PI,u=a*Math.cos(t),v=b*Math.sin(t);pts.push([cx+u*Math.cos(th)-v*Math.sin(th),cy+u*Math.sin(th)+v*Math.cos(th)]);}
        return emit(pts);
      }
      return null;
    }
    var W=rdp(R,.05*diag);                                                 /* เส้นหักมุม เช่น ลูกศร เครื่องหมายถูก */
    if(W.length>=3&&W.length<=4&&polyErr(R,W,false,diag)<.03)return emit(polyPts(W,false));
    return null;
  }
  /* ---------- โน้ตข้อความพิมพ์ (ผู้ใช้ขอ 30 พ.ย. 2569) ----------
     เครื่องมือ "ข้อความ": แตะที่ว่าง = พิมพ์โน้ตใหม่ตรงนั้น · แตะโน้ตเดิม = แก้ · ลากโน้ต (ปากกา/เมาส์) = ย้าย
     ลบข้อความทั้งหมดแล้วแตะที่อื่น = ลบโน้ต · ยางลบลากผ่านก็ลบได้ · สี/ขนาดใช้ปุ่มเดียวกับปากกา
     ขนาดตัวอักษรเป็นหน่วยของความกว้าง (บทเรียน 1000 = กว้างเนื้อหา, แผ่นโน้ต 1000 = 400px) จึงตัดบรรทัดเหมือนกันทุกจอ */
  var TXF_L=[24,20,30,38,48],TXF_B=[42,35,52,66,84],txe=null,tt=null;
  function txF(kind,code){var z=sizeOf(code);return (kind==="b"?TXF_B:TXF_L)[z]||(kind==="b"?TXF_B[0]:TXF_L[0]);}
  function txKey(t){return t.kind==="b"?t.key:curKey();}
  function txList(t){var b=nbs.b[txKey(t)||""];if(!b)return [];return (t.kind==="b"?b.t:(b.l&&b.l[t.sec]))||[];}
  function txLayer(p){
    var L=p.querySelector(":scope>.inkt");
    if(!L){L=mk("div","inkt");p.appendChild(L);}
    return L;
  }
  function txU(p,L){L=L||p.querySelector(":scope>.inkt");if(L)L.style.setProperty("--u",((p.offsetWidth||700)/1000)+"px");}
  function fillTx(L,list,kind,hideId){
    Array.prototype.slice.call(L.querySelectorAll(".txn")).forEach(function(x){L.removeChild(x);});
    (list||[]).forEach(function(t){
      var el=mk("div","txn"+(colOf(t[4])>=0?" txc"+colOf(t[4]):""));el.setAttribute("data-id",t[0]);if(t[4]>=CX)el.style.color=hexOf(t[4]);
      el.style.left="calc(var(--u) * "+t[1]+")";el.style.top="calc(var(--u) * "+t[2]+")";
      el.style.maxWidth="calc(var(--u) * "+t[3]+")";el.style.fontSize="calc(var(--u) * "+txF(kind,t[4])+")";
      el.textContent=t[5];if(t[0]===hideId)el.hidden=true;
      L.appendChild(el);
    });
  }
  function drawTx(p){
    p=p||active();if(!p)return;
    quiet(function(){
      var L=txLayer(p);txU(p,L);
      fillTx(L,txList({kind:"l",sec:state.sec}),"l",txe&&txe.kind==="l"&&txe.sec===state.sec?txe.it[0]:null);
      L.className="inkt"+(on?" show":"");
    });
  }
  function txHost(o){
    var t=tgtOf(o);
    if(t.kind==="b"){var v=null;views.forEach(function(x){if(x.svg===o)v=x;});return v?{t:t,lay:v.txl,box:v.paper,upx:U,v:v,xmax:Math.max(1000,v.Wu||1000)}:null;}
    var p=o.parentNode;return {t:t,lay:txLayer(p),box:p,upx:(p.offsetWidth||700)/1000,xmax:1000};
  }
  function txAt(h,q,pad){                             /* โน้ตที่อยู่ตรงจุด q (หน่วย) ตัวบนสุดก่อน */
    var list=txList(h.t),hit=null;pad=pad||6;
    list.forEach(function(t){
      var el=h.lay.querySelector(".txn[data-id='"+t[0]+"']");if(!el||el.hidden)return;
      var w=el.offsetWidth/h.upx,hh=el.offsetHeight/h.upx;
      if(q[0]>=t[1]-pad&&q[0]<=t[1]+w+pad&&q[1]>=t[2]-pad&&q[1]<=t[2]+hh+pad)hit=t;
    });
    return hit;
  }
  function txSave(t,mut){                             /* mut(list) แก้รายการแล้วคืน true ถ้ามีการเปลี่ยน */
    var key=txKey(t);if(!key)return false;
    var bd=nbGet(key),list=t.kind==="b"?bd.t:(bd.l[t.sec]||[]);
    var before=JSON.stringify(list);
    if(!mut(list)||JSON.stringify(list)===before)return false;
    if(nbLen(key)+bytesOf(JSON.stringify(list))-bytesOf(before)>BCAP){say("แผ่นโน้ตคาบนี้เต็ม ลบโน้ตเก่าบางส่วนก่อน");return false;}
    snap({kind:"b",key:key});
    if(t.kind==="b")bd.t=list;else bd.l[t.sec]=list;
    nbPut(key,bd);return true;
  }
  function edStyle(){
    if(!txe)return;var e=txe,ta=e.ta;
    ta.className="ink-ta"+(colOf(e.it[4])>=0?" txc"+colOf(e.it[4]):"");ta.style.color=e.it[4]>=CX?hexOf(e.it[4]):"";
    ta.style.left=(e.it[1]*e.upx)+"px";ta.style.top=(e.it[2]*e.upx)+"px";
    ta.style.width=(e.it[3]*e.upx)+"px";ta.style.fontSize=(txF(e.kind,e.it[4])*e.upx)+"px";
    ta.style.height="auto";ta.style.height=(ta.scrollHeight+2)+"px";
  }
  function openEd(o,q,item){
    closeEd();
    var h=txHost(o);if(!h)return;
    var key=txKey(h.t);if(!key)return;
    var it;
    if(item)it=item.slice();
    else{
      var code=penCode(),fs=txF(h.t.kind,code);
      var x=Math.max(0,Math.min(h.xmax-140,Math.round(q[0]))),y=Math.max(0,Math.round(q[1]-fs*.8));
      var w=Math.max(120,Math.min(h.t.kind==="b"?800:520,h.xmax-x-8));
      it=[Date.now().toString(36).slice(-6)+Math.random().toString(36).slice(2,5),x,y,w,code,""];
    }
    var ta=document.createElement("textarea");
    ta.setAttribute("aria-label","พิมพ์โน้ต");ta.placeholder="พิมพ์โน้ต…";ta.rows=1;ta.value=it[5];
    txe={ta:ta,it:it,key:key,kind:h.t.kind,sec:h.t.sec,t:h.t,upx:h.upx,isNew:!item};
    quiet(function(){h.box.appendChild(ta);});
    edStyle();
    var hid=h.lay.querySelector(".txn[data-id='"+it[0]+"']");if(hid)hid.hidden=true;
    ta.addEventListener("input",edStyle);
    ta.addEventListener("keydown",function(e){
      if(e.key==="Escape"||(e.key==="Enter"&&(e.metaKey||e.ctrlKey))){e.preventDefault();e.stopPropagation();closeEd();}
    });
    ta.addEventListener("blur",function(){setTimeout(function(){if(txe&&txe.ta===ta&&document.activeElement!==ta)closeEd();},180);});
    try{ta.focus({preventScroll:true});}catch(_){ta.focus();}
    try{ta.setSelectionRange(ta.value.length,ta.value.length);}catch(_){}
    ui();
  }
  function closeEd(){
    var e=txe;if(!e)return;txe=null;
    var txt=e.ta.value.replace(/^\s*\n/,"").replace(/\s+$/,"").slice(0,2000);
    if(e.ta.parentNode)quiet(function(){e.ta.parentNode.removeChild(e.ta);});
    var ok=txSave(e.t,function(list){
      var i=-1;list.forEach(function(x,j){if(x[0]===e.it[0])i=j;});
      if(!/\S/.test(txt)){if(i<0)return false;list.splice(i,1);return true;}
      if(i<0&&list.length>=300){say("โน้ตข้อความในหน้านี้ครบ 300 อันแล้ว");return false;}
      var n=e.it.slice();n[5]=txt;
      if(i<0)list.push(n);else list[i]=n;
      return true;
    });
    if(!ok){if(e.kind==="b")refreshViews();else drawTx();}
    ui();
  }
  function edRecode(){                                /* เปลี่ยนสี/ขนาดระหว่างพิมพ์ */
    if(!txe)return;txe.it[4]=penCode();edStyle();
    try{txe.ta.focus({preventScroll:true});}catch(_){}
  }
  function txErase(o,q,R){
    var h=txHost(o);if(!h)return false;
    var hit=txAt(h,q,R);if(!hit)return false;
    txSave(h.t,function(list){var n=list.length;for(var i=n-1;i>=0;i--)if(list[i][0]===hit[0])list.splice(i,1);return list.length!==n;});
    ui();return true;
  }
  function txPtr(e,o){
    var t=e.type,fp=pencil&&e.pointerType==="touch";   /* เคยใช้ Pencil: นิ้วยังเลื่อนจอสองนิ้วได้ แตะนิ้วเดียว = พิมพ์ */
    if(fp)panPtr(e,o);
    if(t==="pointerdown"){
      if(e.pointerType==="mouse"&&e.button!==0)return;
      if(!fp){e.preventDefault();try{o.setPointerCapture(e.pointerId);}catch(_){}}
      hidePop();
      if(tt||(fp&&nf()>1)){tt=null;return;}
      var h=txHost(o);if(!h)return;
      var q=ptf(o,e);
      tt={id:e.pointerId,o:o,h:h,x0:e.clientX,y0:e.clientY,q0:q,hit:txAt(h,q),moved:false,drag:!fp};
      return;
    }
    if(!tt||e.pointerId!==tt.id)return;
    if(t==="pointermove"){
      if(Math.hypot(e.clientX-tt.x0,e.clientY-tt.y0)>8){
        if(!tt.drag){tt=null;return;}
        tt.moved=true;
        if(tt.hit){
          var q2=ptf(o,e),it=tt.hit,el=tt.h.lay.querySelector(".txn[data-id='"+it[0]+"']");
          tt.nx=Math.max(0,Math.min(tt.h.xmax-40,Math.round(it[1]+q2[0]-tt.q0[0])));tt.ny=Math.max(0,Math.round(it[2]+q2[1]-tt.q0[1]));
          if(el){el.style.left="calc(var(--u) * "+tt.nx+")";el.style.top="calc(var(--u) * "+tt.ny+")";el.classList.add("drag");}
        }
      }
      return;
    }
    var c=tt;tt=null;
    if(t!=="pointerup"){if(c.moved&&c.hit){if(c.h.t.kind==="b")refreshViews();else drawTx();}return;}
    if(c.moved){
      if(c.hit&&c.nx!=null){
        var ok=txSave(c.h.t,function(list){var ch=false;list.forEach(function(x){if(x[0]===c.hit[0]){x[1]=c.nx;x[2]=c.ny;ch=true;}});return ch;});
        if(!ok){if(c.h.t.kind==="b")refreshViews();else drawTx();}
        ui();
      }
      return;
    }
    openEd(c.o,c.q0,c.hit);
  }
  /* ---------- ก้นแผ่นโน้ต (หน่วย) ใช้วางของใหม่ต่อท้าย ---------- */
  function boardBottom(key,bd){
    var y=0;
    function elOf(kind,id){var el=null;views.forEach(function(v){if(v.key!==key)return;var x=kind==="c"?v.cards[id]:v.txl.querySelector(".txn[data-id='"+id+"']");if(x&&x.offsetHeight)el=x;});return el;}
    bd.c.forEach(function(c){var el=elOf("c",c[0]);y=Math.max(y,c[2]+(el?el.offsetHeight*c[3]/100/U:300));});
    bd.s.forEach(function(st){for(var i=2,k=stOf(st[0]);i<st.length;i+=k)if(st[i]>y)y=st[i];});
    (bd.t||[]).forEach(function(t){var el=elOf("t",t[0]);y=Math.max(y,t[2]+(el?el.offsetHeight/U:txF("b",t[4])*1.5*(t[5].split("\n").length+1)));});
    (bd.im||[]).forEach(function(m){y=Math.max(y,m[2]+m[3]*m[5]/1000);});
    return y;
  }
  /* ---------- ถาม AI → จดสรุปลงแผ่นโน้ตของคาบ (ผู้ใช้ขอ 30 พ.ย. 2569) ----------
     โน้ตข้อความสีน้ำเงิน กว้างเท่าการ์ด ต่อท้ายแผ่น · แก้/ย้าย/ลบได้ด้วยเครื่องมือ ข้อความ ตามปกติ */
  function aiNote(txt){
    var key=curKey();if(!key||!lecOf(state.lec))return {err:"nolec"};
    txt=String(txt||"").replace(/\r/g,"").replace(/\n{3,}/g,"\n\n").replace(/\s+$/,"").replace(/^\s+/,"").slice(0,600);
    if(!/\S/.test(txt))return {err:"empty"};
    txt="AI: "+txt;
    var bd=nbGet(key);
    for(var i=0;i<bd.t.length;i++)if(bd.t[i][5]===txt)return {id:bd.t[i][0],key:key,dup:true};
    if(bd.t.length>=300||nbLen(key)+bytesOf(txt)+80>BCAP)return {err:"full"};
    var y=boardBottom(key,bd),id=Date.now().toString(36).slice(-6)+Math.random().toString(36).slice(2,5);
    snap({kind:"b",key:key});
    bd.t.push([id,50,Math.round(y?y+60:40),900,2,txt]);
    nbPut(key,bd);ui();
    views.forEach(function(v){var el=v.key===key&&v.txl.querySelector(".txn[data-id='"+id+"']");if(el){el.classList.add("new");setTimeout(function(){el.classList.remove("new");},1600);}});
    var l=lecOf(state.lec);
    return {id:id,key:key,lec:l?l.lec:""};
  }
  function aiNoteDel(key,id){
    var bd=nbGet(key),n=bd.t.length;
    bd.t=bd.t.filter(function(t){return t[0]!==id;});
    if(bd.t.length===n)return false;
    snap({kind:"b",key:key});nbPut(key,bd);ui();return true;
  }
  /* ---------- บ่วง (lasso) — 1 ธ.ค. 2569 แบบ GoodNotes ----------
     วาดวงรอบ → เลือกเส้น (จุดอยู่ในวงตั้งแต่ครึ่งหนึ่ง) ข้อความ การ์ด รูป (จุดกลางอยู่ในวง)
     ลากในกรอบ = ย้าย · ลากมุมขวาล่าง = ย่อขยาย · เมนู: เปลี่ยนสี ทำสำเนา ลบ · ย้อนได้ทุกครั้ง */
  var lso=null,sel=null,drg=null;
  var lsm=mk("div","ink-lsm");lsm.hidden=true;lsm.setAttribute("role","toolbar");lsm.setAttribute("aria-label","สิ่งที่เลือก");
  lsm.innerHTML="<button type='button' data-ls='color'>เปลี่ยนสี</button><button type='button' data-ls='dup'>ทำสำเนา</button><button type='button' data-ls='del' class='ink-lsdel'>ลบ</button>";
  root.appendChild(lsm);
  function inPoly(P,x,y){var c=false;for(var i=0,j=P.length-1;i<P.length;j=i++){var a=P[i],b=P[j];if((a[1]>y)!==(b[1]>y)&&x<(b[0]-a[0])*(y-a[1])/((b[1]-a[1])||1e-9)+a[0])c=!c;}return c;}
  function upxOf(o){return o.classList.contains("nbk")?U:((o.parentNode.offsetWidth||700)/1000);}
  function viewOfSvg(o){var v=null;views.forEach(function(x){if(x.svg===o)v=x;});return v;}
  function layers(o){                                  /* ชั้น HTML ของแผ่นที่ svg นี้อยู่ */
    if(o.classList.contains("nbk")){var v=viewOfSvg(o);return v?{tx:v.txl,v:v}:null;}
    return {tx:txLayer(o.parentNode),v:null};
  }
  function selData(t){
    if(t.kind==="b"){var bd=nbGet(t.key);return {bd:bd,key:t.key,s:bd.s,t:bd.t,c:bd.c,im:bd.im||[]};}
    var key=curKey(),b2=nbGet(key);
    return {bd:b2,key:key,s:(b2.li[t.sec]||[]).map(cpa),t:b2.l[t.sec]||[],c:[],im:[]};
  }
  function selSave(t,D){
    if(t.kind==="b"){D.bd.s=D.s;D.bd.t=D.t;D.bd.c=D.c;D.bd.im=D.im;snap({kind:"b",key:t.key});nbPut(t.key,D.bd);}
    else{
      if(!D.key)return;
      snap({kind:"b",key:D.key});D.bd.l[t.sec]=D.t;if(D.s.length)D.bd.li[t.sec]=D.s;else delete D.bd.li[t.sec];
      nbPut(D.key,D.bd);redraw();
    }
    ui();
  }
  function itemRect(o,kind,x){                         /* กรอบของชิ้น (หน่วย) */
    var L=layers(o),up=upxOf(o);
    if(kind==="t"){var el=L&&L.tx.querySelector(".txn[data-id='"+x[0]+"']");return [x[1],x[2],x[1]+(el?el.offsetWidth/up:x[3]),x[2]+(el?el.offsetHeight/up:60)];}
    if(kind==="c"){var ce=L&&L.v&&L.v.cards[x[0]];return [x[1],x[2],x[1]+CWU*x[3]/100,x[2]+(ce?ce.offsetHeight*x[3]/100/U:300)];}
    return [x[1],x[2],x[1]+x[3],x[2]+x[3]*x[5]/1000];
  }
  function boxOf(o,D,ids){
    var b=[1e9,1e9,-1e9,-1e9];
    function add(x0,y0,x1,y1){b[0]=Math.min(b[0],x0);b[1]=Math.min(b[1],y0);b[2]=Math.max(b[2],x1);b[3]=Math.max(b[3],y1);}
    ids.s.forEach(function(i){var st=D.s[i];if(st)ptsOf(st).forEach(function(p){add(p[0],p[1],p[0],p[1]);});});
    ["t","c","im"].forEach(function(kind){D[kind].forEach(function(x){if(ids[kind].indexOf(x[0])>=0){var r=itemRect(o,kind,x);add(r[0],r[1],r[2],r[3]);}});});
    if(b[0]>b[2])return null;
    var pad=10;return [b[0]-pad,b[1]-pad,b[2]+pad,b[3]+pad];
  }
  function clearSel(){
    if(!sel&&!lso)return;
    [sel&&sel.o,lso&&lso.o].forEach(function(o){if(!o)return;
      Array.prototype.forEach.call(o.querySelectorAll(".lsel,.lsp"),function(x){x.parentNode.removeChild(x);});
      Array.prototype.forEach.call(o.querySelectorAll(".issel"),function(x){x.classList.remove("issel");x.removeAttribute("transform");});
      var L=layers(o);if(L){Array.prototype.forEach.call(L.tx.querySelectorAll(".issel"),function(x){x.classList.remove("issel");});
        if(L.v)Array.prototype.forEach.call(L.v.paper.querySelectorAll(".issel"),function(x){x.classList.remove("issel");});}
    });
    sel=null;lso=null;drg=null;lsm.hidden=true;
  }
  function drawSel(){                                  /* วาดกรอบ + ทำเครื่องหมายชิ้นที่เลือก (เรียกหลังวาดแผ่นใหม่ทุกครั้ง) */
    if(!sel)return;var o=sel.o;if(!o.isConnected){sel=null;lsm.hidden=true;return;}
    Array.prototype.forEach.call(o.querySelectorAll(".lsel"),function(x){x.parentNode.removeChild(x);});
    var D=selData(sel.t);
    sel.ids.s=sel.ids.s.filter(function(i){return i<D.s.length;});
    ["t","c","im"].forEach(function(k){sel.ids[k]=sel.ids[k].filter(function(id){return D[k].some(function(x){return x[0]===id;});});});
    var b=boxOf(o,D,sel.ids);if(!b){clearSel();return;}
    sel.box=b;
    var r=o.getBoundingClientRect(),upp=vbW(o)/Math.max(1,r.width),g=document.createElementNS(NS,"g");g.setAttribute("class","lsel");
    g.innerHTML="<rect class='lsb' x='"+b[0]+"' y='"+b[1]+"' width='"+(b[2]-b[0])+"' height='"+(b[3]-b[1])+"'/><circle class='lsh' cx='"+b[2]+"' cy='"+b[3]+"' r='"+(10*upp)+"'/>";
    o.appendChild(g);
    sel.ids.s.forEach(function(i){var el=o.querySelector("[data-i='"+i+"']");if(el)el.classList.add("issel");});
    var L=layers(o);
    if(L){sel.ids.t.forEach(function(id){var el=L.tx.querySelector(".txn[data-id='"+id+"']");if(el)el.classList.add("issel");});
      if(L.v){sel.ids.c.forEach(function(id){var el=L.v.cards[id];if(el)el.classList.add("issel");});
        sel.ids.im.forEach(function(id){var el=L.v.iml.querySelector(".nbi[data-id='"+id+"']");if(el)el.classList.add("issel");});}}
    placeMenu();
  }
  function placeMenu(){
    if(!sel||drg){lsm.hidden=true;return;}
    var o=sel.o,r=o.getBoundingClientRect(),k=r.width/vbW(o),b=sel.box;
    var x0=r.left+b[0]*k,y0=r.top+b[1]*k,x1=r.left+b[2]*k,y1=r.top+b[3]*k;
    lsm.hidden=false;var w=lsm.offsetWidth,h=lsm.offsetHeight,vw=root.clientWidth,vh=window.innerHeight;
    var top=y0-h-12;if(top<8)top=Math.min(vh-h-8,y1+12);
    lsm.style.left=Math.max(8,Math.min(vw-w-8,(x0+x1)/2-w/2))+"px";lsm.style.top=Math.max(8,top)+"px";
  }
  function preview(f,k,a){                             /* แสดงผลระหว่างลาก (ยังไม่บันทึก) */
    var o=sel.o,tr=k===1?"translate("+f[0]+" "+f[1]+")":"translate("+a[0]+" "+a[1]+") scale("+k+") translate("+(-a[0])+" "+(-a[1])+")";
    Array.prototype.forEach.call(o.querySelectorAll(".issel,.lsel"),function(el){el.setAttribute("transform",tr);});
    var D=sel.pre,L=layers(o);if(!L)return;
    function P(x,y){return k===1?[x+f[0],y+f[1]]:[a[0]+(x-a[0])*k,a[1]+(y-a[1])*k];}
    D.t.forEach(function(t){if(sel.ids.t.indexOf(t[0])<0)return;var el=L.tx.querySelector(".txn[data-id='"+t[0]+"']");if(!el)return;var q=P(t[1],t[2]);
      el.style.left="calc(var(--u) * "+q[0]+")";el.style.top="calc(var(--u) * "+q[1]+")";el.style.maxWidth="calc(var(--u) * "+Math.max(60,t[3]*k)+")";});
    if(!L.v)return;
    D.c.forEach(function(c){if(sel.ids.c.indexOf(c[0])<0)return;var el=L.v.cards[c[0]];if(!el)return;var q=P(c[1],c[2]);
      el.style.left=(q[0]*U)+"px";el.style.top=(q[1]*U)+"px";el.style.transform="scale("+Math.max(.3,Math.min(2,c[3]*k/100))+")";});
    D.im.forEach(function(m){if(sel.ids.im.indexOf(m[0])<0)return;var el=L.v.iml.querySelector(".nbi[data-id='"+m[0]+"']");if(!el)return;var q=P(m[1],m[2]);
      el.style.left=(q[0]*U)+"px";el.style.top=(q[1]*U)+"px";el.style.width=(m[3]*k*U)+"px";el.style.height=(m[3]*k*m[5]/1000*U)+"px";});
  }
  function transformSel(f,k,a){                        /* บันทึกการย้าย/ย่อขยาย */
    var D=selData(sel.t),xmax=sel.t.kind==="b"?BXMAX:1000;
    function P(x,y){var q=k===1?[x+f[0],y+f[1]]:[a[0]+(x-a[0])*k,a[1]+(y-a[1])*k];return [Math.max(0,Math.min(xmax,Math.round(q[0]))),Math.max(0,Math.round(q[1]))];}
    sel.ids.s.forEach(function(i){var st=D.s[i];if(!st)return;var n=stOf(st[0]),c=st.slice();for(var j=1;j+1<c.length;j+=n){var q=P(c[j],c[j+1]);c[j]=q[0];c[j+1]=q[1];}D.s[i]=c;});
    D.t=D.t.map(function(t){if(sel.ids.t.indexOf(t[0])<0)return t;var q=P(t[1],t[2]),n=t.slice();n[1]=q[0];n[2]=q[1];n[3]=Math.max(60,Math.round(t[3]*k));return n;});
    D.c=D.c.map(function(c){if(sel.ids.c.indexOf(c[0])<0)return c;var q=P(c[1],c[2]),n=c.slice();n[1]=q[0];n[2]=q[1];n[3]=Math.max(30,Math.min(200,Math.round(c[3]*k)));return n;});
    D.im=D.im.map(function(m){if(sel.ids.im.indexOf(m[0])<0)return m;var q=P(m[1],m[2]),n=m.slice();n[1]=q[0];n[2]=q[1];n[3]=Math.max(40,Math.round(m[3]*k));return n;});
    selSave(sel.t,D);
  }
  function recolor(c){
    var k=kindOf(c),z=sizeOf(c);
    if(k===3)return hlColor>=0?300+hlColor+4*z:mkX(hlRGB,3,z);
    if(penColor>=0){var b=penColor+3*z;return k?b+100*k:b;}
    return mkX(penRGB,k,z);
  }
  lsm.addEventListener("pointerdown",function(e){e.stopPropagation();});
  lsm.addEventListener("click",function(e){
    var b=e.target.closest&&e.target.closest("[data-ls]");if(!b||!sel)return;
    var a=b.getAttribute("data-ls"),D=selData(sel.t),ids=sel.ids;
    if(a==="del"){
      D.s=D.s.filter(function(x,i){return ids.s.indexOf(i)<0;});
      ["t","c","im"].forEach(function(k){D[k]=D[k].filter(function(x){return ids[k].indexOf(x[0])<0;});});
      var t=sel.t;clearSel();selSave(t,D);say("ลบแล้ว กด ย้อน เพื่อเอาคืน");return;
    }
    if(a==="color"){
      ids.s.forEach(function(i){var st=D.s[i];if(st){var c=st.slice();c[0]=recolor(st[0]);D.s[i]=c;}});
      D.t=D.t.map(function(t){if(ids.t.indexOf(t[0])<0)return t;var n=t.slice();n[4]=penColor>=0?penColor+3*sizeOf(t[4]):mkX(penRGB,0,sizeOf(t[4]));return n;});
      selSave(sel.t,D);return;
    }
    if(a==="dup"){
      var off=40,nid=function(){return Date.now().toString(36).slice(-6)+Math.random().toString(36).slice(2,5);},n0=D.s.length,nids={s:[],t:[],c:[],im:[]};
      ids.s.forEach(function(i){var st=D.s[i];if(!st)return;var c=st.slice(),n=stOf(c[0]);for(var j=1;j+1<c.length;j+=n){c[j]+=off;c[j+1]+=off;}D.s.push(c);nids.s.push(D.s.length-1);});
      ["t","c","im"].forEach(function(k){D[k].filter(function(x){return ids[k].indexOf(x[0])>=0;}).forEach(function(x){var n=x.slice();n[0]=nid();n[1]+=off;n[2]+=off;D[k].push(n);nids[k].push(n[0]);});});
      if(D.s.length-n0+nids.t.length+nids.c.length+nids.im.length===0)return;
      sel.ids=nids;selSave(sel.t,D);drawSel();return;
    }
  });
  function lsPtr(e,o){
    var t=e.type;
    if(t==="pointerdown"){
      if(e.pointerType==="mouse"&&e.button!==0)return;
      e.preventDefault();hidePop();try{o.setPointerCapture(e.pointerId);}catch(_){}
      var q=ptf(o,e);
      if(sel&&sel.o===o&&sel.box){
        var r=o.getBoundingClientRect(),k=r.width/vbW(o),b=sel.box;
        var hx=r.left+b[2]*k,hy=r.top+b[3]*k;
        if(Math.hypot(e.clientX-hx,e.clientY-hy)<26){drg={mode:"scale",pid:e.pointerId,q0:q,a:[b[0],b[1]],d0:Math.max(1,Math.hypot(b[2]-b[0],b[3]-b[1]))};sel.pre=selData(sel.t);lsm.hidden=true;return;}
        if(q[0]>=b[0]&&q[0]<=b[2]&&q[1]>=b[1]&&q[1]<=b[3]){drg={mode:"move",pid:e.pointerId,q0:q};sel.pre=selData(sel.t);lsm.hidden=true;return;}
      }
      clearSel();
      var path=document.createElementNS(NS,"path");path.setAttribute("class","lsp");o.appendChild(path);
      lso={o:o,pid:e.pointerId,pts:[q],el:path};return;
    }
    if(drg&&e.pointerId===drg.pid){
      var q2=ptf(o,e);
      if(drg.mode==="move"){drg.f=[q2[0]-drg.q0[0],q2[1]-drg.q0[1]];drg.k=1;}
      else{var b2=sel.box,d=Math.hypot(q2[0]-drg.a[0],q2[1]-drg.a[1]);drg.k=Math.max(.15,Math.min(8,d/drg.d0));drg.f=[0,0];}
      if(t==="pointermove"){preview(drg.f,drg.k,drg.a);return;}
      var dd=drg;drg=null;
      if(t==="pointerup"&&(dd.k!==1||Math.abs(dd.f[0])+Math.abs(dd.f[1])>=1))transformSel(dd.f,dd.k,dd.a);
      else drawSel();
      return;
    }
    if(lso&&e.pointerId===lso.pid){
      var q3=ptf(o,e),L=lso.pts,lp=L[L.length-1];
      if(t==="pointermove"){if(Math.hypot(q3[0]-lp[0],q3[1]-lp[1])>2){L.push(q3);lso.el.setAttribute("d","M"+L.map(function(p){return Math.round(p[0])+" "+Math.round(p[1]);}).join("L"));}return;}
      var lz=lso;lso=null;if(lz.el.parentNode)lz.el.parentNode.removeChild(lz.el);
      if(t!=="pointerup"||lz.pts.length<3)return;
      finishLasso(o,lz.pts);
    }
  }
  function finishLasso(o,P){
    var tg=tgtOf(o),D=selData(tg),ids={s:[],t:[],c:[],im:[]};
    D.s.forEach(function(st,i){var pts=ptsOf(st),n=0;pts.forEach(function(p){if(inPoly(P,p[0],p[1]))n++;});if(pts.length&&n*2>=pts.length)ids.s.push(i);});
    ["t","c","im"].forEach(function(kind){D[kind].forEach(function(x){var r=itemRect(o,kind,x);if(inPoly(P,(r[0]+r[2])/2,(r[1]+r[3])/2))ids[kind].push(x[0]);});});
    if(!ids.s.length&&!ids.t.length&&!ids.c.length&&!ids.im.length){say("ไม่มีอะไรในวง ลองวาดวงให้คลุม");return;}
    sel={o:o,t:tg,ids:ids,box:null};drawSel();
  }
  /* ---------- ตีกรอบบนบทเรียน → การ์ดบนแผ่นโน้ต ---------- */
  function cov(r,R){
    if(r.right<=R.left||r.left>=R.right||!r.height)return false;
    var ov=Math.min(r.bottom,R.bottom)-Math.max(r.top,R.top);
    return ov>=.5*Math.min(r.height,R.bottom-R.top);
  }
  function clipFrame(R){
    var p=active(),key=curKey();if(!p||!key)return;
    var paths=[],fp="";
    blocksOf(p).forEach(function(b,i){
      var r=b.getBoundingClientRect();if(!r.height)return;
      if(b.tagName==="UL"||b.tagName==="OL"){
        if(r.right<=R.left||r.left>=R.right)return;
        var lis=lisOf(b),sel=[];
        lis.forEach(function(li,j){if(cov(li.getBoundingClientRect(),R))sel.push(j);});
        if(!sel.length)return;
        if(!fp)fp=fpOf(b);
        if(sel.length===lis.length)paths.push(String(i));else sel.forEach(function(j){paths.push(i+"."+j);});
      }else if(cov(r,R)){if(!fp)fp=fpOf(b);paths.push(String(i));}
    });
    if(!paths.length){say("ในกรอบยังไม่มีเนื้อหา ลองลากให้คลุมทั้งกล่องที่ต้องการ");return;}
    var bd=nbGet(key);
    if(bd.c.length>=200){say("การ์ดในคาบนี้ครบ 200 ใบแล้ว เอาใบเก่าออกก่อน");return;}
    if(nbLen(key)+400>BCAP){say(fullMsg());return;}
    var y=boardBottom(key,bd);
    var id=Date.now().toString(36).slice(-6)+Math.random().toString(36).slice(2,5);
    snap({kind:"b",key:key});
    bd.c.push([id,50,Math.round(y?y+60:40),100,state.sec,paths.join(","),fp]);
    nbPut(key,bd);ui();
    var shown=false;
    views.forEach(function(v){var el=v.cards[id];if(!el||!v.edit||!v.sc.clientWidth)return;shown=true;
      el.classList.add("new");setTimeout(function(){el.classList.remove("new");},1200);
      var top=(Math.round(y?y+60:40))*U*v.s;v.sc.scrollTo({top:Math.max(0,top-48),behavior:"smooth"});});
    say(shown?"ดึงมาไว้ในโน้ตแล้ว":"ดึงมาไว้ในโน้ตแล้ว กด โน้ต เพื่อดูและจัดวาง");
  }
  function frameHost(e){                              /* ตีกรอบ: เริ่มลากจากขอบการ์ดบทเรียน (นอกเนื้อหา) ก็ได้ */
    if(!(on&&tool==="frame")||!e.target||!e.target.closest)return null;
    var cd=e.target.closest("#main>section.card.ink-card");if(!cd)return null;
    var o=sv(active());return o&&cd.contains(o)?o:null;
  }
  /* ---------- เลื่อนจอด้วยนิ้วเมื่อใช้ Pencil: ระหว่างปากกาแตะจออยู่ ไม่สนนิ้ว/ฝ่ามือเลย ---------- */
  var pan=null,inert=0;
  /* 2 ธ.ค.: กันสถานะ "ปากกากดอยู่" ค้าง (ยกปากกาแล้วไม่มีเหตุการณ์ยกมาถึง) ซึ่งจะทำให้เลื่อนจอไม่ได้ตลอด */
  var down={};
  function busy(){
    if(cur&&!down[cur.id])cur=null;
    if(erasing!=null&&!down[erasing])erasing=null;
    if(fr&&!down[fr.id]){if(fr.el&&fr.el.parentNode)fr.el.parentNode.removeChild(fr.el);fr=null;}
    return !!(cur||erasing!=null||fr);
  }
  function scroller(o){
    if(o.classList.contains("nbk"))return {el:o.closest(".nb-sc"),k:1};
    return {el:card(),k:1/(parseFloat(getComputedStyle(root).getPropertyValue("--ink-z"))||1)};
  }
  var fingers={},fx={},tap=null,penUp=0;
  function avgX(){var k=Object.keys(fx),x=0;k.forEach(function(id){x+=fx[id];});return k.length?x/k.length:0;}
  function nf(){return Object.keys(fingers).length;}
  function dist2(){var k=Object.keys(fx);if(k.length<2)return 0;return Math.hypot(fx[k[0]]-fx[k[1]],fingers[k[0]]-fingers[k[1]]);}
  function avgY(){var k=Object.keys(fingers),y=0;k.forEach(function(id){y+=fingers[id];});return k.length?y/k.length:0;}
  function panPtr(e,o){                                /* ลากสองนิ้ว = เลื่อนจอ · นิ้วเดียวหรือฝ่ามือไม่ทำอะไร */
    var t=e.type,now=performance.now(),id=String(e.pointerId);
    if(t==="pointerdown"){
      cancelAnimationFrame(inert);
      if(e.width>120||e.height>120)return;          /* ฝ่ามือ (นิ้วปกติบน iPad กว้าง ~40–80px · 2 ธ.ค. เดิม 60 ตัดนิ้วทิ้งจนเลื่อนไม่ได้) */
      try{o.setPointerCapture(e.pointerId);}catch(_){}
      fingers[id]=e.clientY;fx[id]=e.clientX;
      if(nf()===1)tap={t:now,st:{},ok:!busy()&&now-penUp>250,n:0};      /* แตะสองนิ้ว = ย้อน (แทน double tap ที่เว็บรับไม่ได้) */
      if(tap){tap.st[id]=[e.clientX,e.clientY];tap.n=Math.max(tap.n,nf());}
      if(nf()===2&&!busy()&&!pan){var sc=scroller(o);if(sc.el){pan={y:avgY(),x:avgX(),t:now,v:0,s:sc};root.classList.add("ink-panning");
        var pv=null;views.forEach(function(x){if(x.sc===sc.el&&x.edit)pv=x;});
        if(pv){var rr=pv.sc.getBoundingClientRect(),d0=dist2();pan.pz={v:pv,d0:d0,z0:nbZ,zoom:d0>40,ux:(pv.sc.scrollLeft+avgX()-rr.left-pv.ox)/pv.s,uy:(pv.sc.scrollTop+avgY()-rr.top-pv.oy)/pv.s};}}}
      return;
    }
    if(!(id in fingers))return;
    if(t==="pointermove"){
      fingers[id]=e.clientY;fx[id]=e.clientX;
      if(tap&&tap.st[id]&&Math.hypot(e.clientX-tap.st[id][0],e.clientY-tap.st[id][1])>12)tap.ok=false;
      if(!pan)return;
      var ny=avgY(),dy=ny-pan.y,nx=avgX(),dx=nx-pan.x;pan.y=ny;pan.x=nx;
      if(busy()){pan.v=0;pan.t=now;return;}
      if(nf()<2)return;
      if(pan.pz){                                      /* สมุด: บีบซูม + เลื่อนพร้อมกัน จุดใต้นิ้วอยู่ที่เดิม */
        var pz=pan.pz,pv2=pz.v,r2=pv2.sc.getBoundingClientRect();
        if(pz.zoom){var d=dist2(),z=Math.max(.5,Math.min(4,pz.z0*d/pz.d0));if(Math.abs(z-nbZ)>.003){nbZ=z;layoutView(pv2);zoomUI();}}
        pv2.sc.scrollLeft=pz.ux*pv2.s+pv2.ox-(nx-r2.left);pv2.sc.scrollTop=pz.uy*pv2.s+pv2.oy-(ny-r2.top);return;
      }
      pan.s.el.scrollTop-=dy*pan.s.k;if(dx)pan.s.el.scrollLeft-=dx*pan.s.k;
      pan.v=Math.max(-3,Math.min(3,.7*(dy/Math.max(8,now-pan.t))+.3*pan.v));pan.t=now;return;
    }
    delete fingers[id];delete fx[id];
    if(!nf()&&tap){var tp=tap;tap=null;if(t==="pointerup"&&tp.ok&&tp.n===2&&now-tp.t<350&&!busy()){if(undoS.length||lessonInk(state.sec).length){undo();ui();say("ย้อนแล้ว");}buzz();}}
    if(!pan||nf())return;                              /* จบเมื่อยกครบทุกนิ้ว */
    var p=pan;pan=null;root.classList.remove("ink-panning");
    if(p.pz){saveZ();return;}
    if(t!=="pointerup"||busy()||Math.abs(p.v)<.15||now-p.t>90)return;
    var v=p.v,last=now;
    inert=requestAnimationFrame(function step(ts){
      var dt=Math.min(32,Math.max(0,ts-last));last=ts;
      if(busy())return;
      p.s.el.scrollTop-=v*dt*p.s.k;v*=Math.pow(.94,dt/16);
      if(Math.abs(v)>.02)inert=requestAnimationFrame(step);
    });
  }
  function onPtr(e){
    var o=e.target&&e.target.closest?e.target.closest("svg.inkl.on,svg.nbk.on"):null;
    if(!o&&!(fr&&e.type!=="pointerdown"))o=frameHost(e);
    if(!o&&fr&&e.pointerId===fr.id)o=fr.o;
    if(!o&&on&&pencil&&e.pointerType==="touch"&&e.target&&e.target.closest&&!e.target.closest("button,a,input,select,textarea,summary,label,.ink-ta")){
      if(e.target.closest(".ink-back")||e.target.closest("#main>section.card.ink-card"))o=sv(active());
      else if(e.target.closest(".nb-pane .nb-sc")&&!e.target.closest(".nb-addp,.nb-card button"))o=paneV.svg;
      if(o&&!o.classList.contains("on"))o=null;
    }
    if(!o&&e.pointerType==="touch"&&(e.pointerId in fingers))o=pan&&pan.s&&pan.s.el?(pan.s.el.querySelector("svg.nbk")||sv(active())):null;
    if(e.type==="pointerdown"&&!qp.hidden&&!(e.target.closest&&e.target.closest(".ink-qp"))){closeQuick();if(o){e.stopImmediatePropagation();e.preventDefault();}return;}
    if(!o)return;
    e.stopImmediatePropagation();
    var t=e.type;
    if(e.pointerType==="pen"&&t==="pointermove"&&!e.buttons&&!cur&&erasing==null){showHov(e,o);return;}   /* ลอยปากกาเหนือจอ = ดูตำแหน่งก่อนวาง */
    if(t==="pointerdown")hideHov();
    if(e.pointerType==="pen"){seePencil();if(t==="pointerdown"){pan=null;cancelAnimationFrame(inert);}if(t==="pointerup"||t==="pointercancel")penUp=performance.now();}
    if(tool==="tx"){txPtr(e,o);return;}
    if(pencil&&e.pointerType==="touch"){panPtr(e,o);return;}
    if(tool==="lasso"){lsPtr(e,o);return;}   /* นิ้ว = เลื่อนจอ (เลื่อนเอง ไม่ให้เบราว์เซอร์เลื่อน จึงกันฝ่ามือตอนเขียนได้) */
    if(tool==="frame"&&!o.classList.contains("nbk")){
      if(t==="pointerdown"){
        if(e.pointerType==="mouse"&&e.button!==0)return;
        e.preventDefault();hidePop();try{o.setPointerCapture(e.pointerId);}catch(_){}
        setVB(o.parentNode);
        var q0=ptf(o,e),rc=document.createElementNS(NS,"rect");rc.setAttribute("class","ink-fr");o.appendChild(rc);
        fr={id:e.pointerId,x0:e.clientX,y0:e.clientY,q0:q0,el:rc,o:o};
      }else if(fr&&e.pointerId===fr.id){
        var q=ptf(o,e);
        fr.el.setAttribute("x",Math.min(q[0],fr.q0[0]));fr.el.setAttribute("y",Math.min(q[1],fr.q0[1]));
        fr.el.setAttribute("width",Math.abs(q[0]-fr.q0[0]));fr.el.setAttribute("height",Math.abs(q[1]-fr.q0[1]));
        if(t==="pointerup"||t==="pointercancel"){
          var f=fr;fr=null;if(f.el.parentNode)f.el.parentNode.removeChild(f.el);
          var R={left:Math.min(e.clientX,f.x0),right:Math.max(e.clientX,f.x0),top:Math.min(e.clientY,f.y0),bottom:Math.max(e.clientY,f.y0)};
          if(t==="pointerup"&&R.right-R.left>12&&R.bottom-R.top>12)clipFrame(R);
        }
      }
      return;
    }
    if(t==="pointerdown"){
      if(e.pointerType==="mouse"&&e.button!==0)return;
      e.preventDefault();hidePop();
      try{o.setPointerCapture(e.pointerId);}catch(_){}
      if(tool==="er"){erasing=e.pointerId;eraseAt(o,e);return;}
      if(!o.classList.contains("nbk"))setVB(o.parentNode);
      var hlp=tool==="hl",q=ptf(o,e),code=hlp?hlCode():penCode(),k=(!hlp&&usePress&&e.pointerType==="pen")?3:2,el=document.createElementNS(NS,k===3?"g":"path");
      if(k===2){el.setAttribute("class",clsOf(code));if(styOf(code))el.setAttribute("style",styOf(code));}if(hlp&&o.firstChild)o.insertBefore(el,o.firstChild);else o.appendChild(el);
      cur={id:e.pointerId,k:k,pen:e.pointerType==="pen",base:code,s:[code,Math.round(q[0]),Math.round(q[1])],f:q,el:el,t:tgtOf(o),o:o,m:1,np:1,nsh:0,len:0,ax:e.clientX,ay:e.clientY,lx:e.clientX,ly:e.clientY};
      cur.upp=o.classList.contains("nbk")?1000/PW:1000/(o.parentNode.offsetWidth||700);
      if(k===3){var pw=penW(e);cur.m=pw.m;cur.nsh=pw.sh?1:0;cur.s.push(Math.max(2,Math.min(80,Math.round(pw.m*10))));setCode();}
      live();cur.raw=q;cur.mt=performance.now();wetStart(cur);if(cur.wet)live();holdArm();
    }else if(t==="pointermove"){
      if(tool==="er"){if(erasing===e.pointerId)eraseAt(o,e);return;}
      if(!cur||e.pointerId!==cur.id||cur.snap)return;
      var evs=e.getCoalescedEvents?e.getCoalescedEvents():[];if(!evs.length)evs=[e];
      evs.forEach(function(ev){addPt(cur.o,ev);});
      cur.mt=performance.now();cur.pred=null;
      if(cur.wet&&e.getPredictedEvents){try{var pv=e.getPredictedEvents();if(pv&&pv.length)cur.pred=ptf(cur.o,pv[pv.length-1]);}catch(_){}}
      setCode();live();holdMove(e);
      if(cur.wet){clearTimeout(cur.wt);var cc=cur;cur.wt=setTimeout(function(){if(cur===cc)live();},30);}   /* ปากกาหยุด: วาดซ้ำโดยไม่เดาล่วงหน้า ปลายเส้นไม่ค้างเกิน */
    }else{
      if(tool==="er"){erasing=null;return;}
      if(cur&&e.pointerId===cur.id){
        if(t==="pointerup"){                       /* ปลายเส้นไปจบตรงที่ยกปากกาจริง ไม่ตกค้างจากตัวหน่วง */
          var q2=ptf(cur.o,e),n=cur.s.length,k2=cur.k,dx=q2[0]-cur.s[n-k2],dy=q2[1]-cur.s[n-k2+1];
          if(!cur.snap&&dx*dx+dy*dy>=1){cur.s.push(Math.round(q2[0]),Math.round(q2[1]));if(k2===3)cur.s.push(cur.s[n-1]);}
        }
        commit(t==="pointercancel"&&!(pencil&&cur.s.length>6));
      }
    }
  }
  /* ตัวฟังระดับ window ตอน capture — ลงทะเบียนก่อนตัวปัดซ้าย-ขวา/วงล้อของธีม จึงกันไม่ให้ปากกาไปพลิกหน้า */
  ["pointerdown","pointerup","pointercancel"].forEach(function(t){window.addEventListener(t,function(e){if(t==="pointerdown")down[e.pointerId]=1;else setTimeout(function(){delete down[e.pointerId];},0);},{capture:true});});
  /* ---------- เคาะปลายปากกาสองครั้ง = สลับปากกา ↔ ยางลบ (2 ธ.ค. 2569) ----------
     ปุ่มเคาะข้างตัว Apple Pencil ส่งเข้าหน้าเว็บไม่ได้ จึงใช้เคาะปลายปากกาบนจอแทน: 2 ครั้งภายใน 0.3 วิ ห่างกันไม่เกิน 16px
     จุดหรือรอยลบที่การเคาะสองครั้งนั้นทำไว้ ถูกย้อนคืนให้อัตโนมัติ · ปิดได้ที่ปุ่มขนาดเส้น */
  var dtap=null,dtPrev="pen";
  window.addEventListener("pointerdown",function(e){
    if(!useDT||!on||e.pointerType!=="pen"||!(tool==="pen"||tool==="hl"||tool==="er"))return;
    var o=e.target&&e.target.closest&&e.target.closest("svg.inkl.on,svg.nbk.on");if(!o)return;
    var now=performance.now(),first=!(dtap&&dtap.up&&now-dtap.up<300&&Math.hypot(e.clientX-dtap.x,e.clientY-dtap.y)<16);
    dtap={id:e.pointerId,t:now,x:e.clientX,y:e.clientY,x0:e.clientX,y0:e.clientY,moved:0,mark:first?(undoS[undoS.length-1]||null):dtap.mark,n:first?1:2,up:0};
  },{capture:true});
  window.addEventListener("pointermove",function(e){
    if(dtap&&e.pointerId===dtap.id&&!dtap.up)dtap.moved=Math.max(dtap.moved,Math.hypot(e.clientX-dtap.x0,e.clientY-dtap.y0));
  },{capture:true});
  window.addEventListener("pointerup",function(e){
    if(!dtap||e.pointerId!==dtap.id||dtap.up)return;
    var now=performance.now(),d=dtap;
    if(now-d.t>220||d.moved>6){dtap=null;return;}     /* ไม่ใช่การเคาะ (ลากเส้น/กดค้าง) */
    d.up=now;
    if(d.n<2)return;
    dtap=null;
    setTimeout(function(){                             /* หลัง onPtr บันทึกจุด/รอยลบของการเคาะไปแล้ว */
      var changed=false;
      for(var i=0;i<4&&undoS.length&&undoS[undoS.length-1]!==d.mark;i++){restore(undoS.pop());changed=true;}   /* ย้อนเฉพาะสิ่งที่การเคาะสร้าง (ไม่เกิน 4 ขั้น) */
      if(tool==="er"){tool=dtPrev==="hl"?"hl":"pen";say(tool==="hl"?"ปากกาเน้น":"ปากกา");}
      else{dtPrev=tool;tool="er";say("ยางลบ");}
      clearSel();hideHov();ui();redraw();buzz();
    },0);
  },{capture:true});
  ["pointerdown","pointermove","pointerup","pointercancel"].forEach(function(t){window.addEventListener(t,onPtr,{capture:true,passive:false});});
  ["touchstart","touchmove","touchend","touchcancel","mousedown","mouseup","dblclick","contextmenu"].forEach(function(t){
    window.addEventListener(t,function(e){
      if(t==="touchmove"&&on&&busy()&&e.cancelable)e.preventDefault();   /* ระหว่างเขียน ห้ามจอเลื่อนจากฝ่ามือที่วางอยู่ตรงไหนก็ตาม */
      var o=e.target&&e.target.closest?e.target.closest("svg.inkl.on,svg.nbk.on,.nb-v.arr .nb-card"):null;
      if(!o)o=frameHost(e);
      if(!o)return;
      if(o.classList.contains("nb-card")){if(t==="touchmove"&&e.cancelable)e.preventDefault();return;}
      var tc=e.changedTouches&&e.changedTouches[0],sty=!!(tc&&tc.touchType==="stylus");
      if(sty)seePencil();
      e.stopImmediatePropagation();
      if(e.cancelable&&(t!=="touchstart"||sty))e.preventDefault();
    },{capture:true,passive:false});
  });

  /* ---------- ปุ่ม + แถบเครื่องมือ ---------- */
  var fab=mk("button","ink-fab","เขียน");fab.type="button";fab.hidden=true;fab.title="เขียนบนบทเรียนและแผ่นโน้ตของคาบนี้";
  var nbFab=mk("button","ink-fab nb-fab","โน้ต");nbFab.type="button";nbFab.hidden=true;nbFab.title="เปิดแผ่นโน้ตของคาบนี้";
  var PRESET=["#1f2937","#6b7280","#b91c1c","#ea580c","#d97706","#ca8a04","#65a30d","#15803d","#0d9488","#0284c7","#1d4ed8","#4f46e5","#7c3aed","#c026d3","#db2777","#92400e"];
  var tb=mk("div","ink-bar");tb.hidden=true;tb.setAttribute("role","toolbar");tb.setAttribute("aria-label","เครื่องมือเขียน");
  tb.innerHTML="<div class='ink-g'><button type='button' data-ink='pen'>เขียน</button><button type='button' data-ink='hl' title='ปากกาเน้น: ระบายโปร่งใสทับข้อความ อยู่ใต้หมึก'>ปากกาเน้น</button><button type='button' data-ink='tx' title='แตะตรงไหนก็ได้แล้วพิมพ์โน้ต · แตะโน้ตเดิมเพื่อแก้ · ลากเพื่อย้าย'>ข้อความ</button><button type='button' data-ink='lasso' title='วาดวงรอบเพื่อเลือก แล้วย้าย ย่อขยาย เปลี่ยนสี ทำสำเนา หรือลบ'>บ่วง</button><button type='button' data-ink='er'>ลบเส้น</button>"+
    "<button type='button' data-ink='frame' title='ลากเป็นกรอบคลุมเนื้อหาในบทเรียน แล้วเนื้อหานั้นจะไปขึ้นบนแผ่นโน้ต'>ตีกรอบ</button>"+
    "<button type='button' data-ink='hand' title='เลื่อนหน้า และลาก ย่อขยาย เอาการ์ดออกบนแผ่นโน้ต'>เลื่อน/จัดวาง</button></div>"+
    "<div class='ink-g ink-gc'>"+PENN.map(function(n,i){return "<button type='button' class='ink-d ink-d"+i+"' data-ink='c"+i+"' aria-label='ปากกาสี"+n+"' title='ปากกาสี"+n+"'></button>";}).join("")+
    HLN.map(function(n,i){return "<button type='button' class='ink-h ink-h"+i+"' data-ink='h"+i+"' aria-label='ปากกาเน้นสี"+n+"' title='ปากกาเน้นสี"+n+"'></button>";}).join("")+
    "<span class='ink-rc'></span><button type='button' class='ink-pal' data-ink='pal' aria-haspopup='true' aria-expanded='false' aria-label='เลือกสีเอง' title='เลือกสีเอง'></button>"+
    "<div class='ink-palp' hidden role='group' aria-label='เลือกสี'><div class='ink-pals'>"+PRESET.map(function(h){return "<button type='button' data-ink='p"+h+"' style='--c:"+h+"' aria-label='สี "+h+"'></button>";}).join("")+
    "</div><label class='ink-cpick'><input type='color' value='#7a3cc8' aria-label='สีอื่น'><span>สีอื่น…</span></label></div>"+
    "<button type='button' class='ink-sz' data-ink='sz' aria-haspopup='true' aria-expanded='false' aria-label='ขนาดเส้น' title='ขนาดเส้น'><i></i></button>"+
    "<div class='ink-szp' hidden role='group' aria-label='เลือกขนาดเส้น'>"+SIZE_ORDER.map(function(k,i){return "<button type='button' data-ink='w"+k+"' aria-label='เส้นขนาด "+(i+1)+"' title='เส้นขนาด "+(i+1)+"'><i style='--d:"+(SIZES[k]*2+2)+"px'></i></button>";}).join("")+
    "<button type='button' class='ink-pr' data-ink='pr' title='Apple Pencil: กดหนักเส้นหนา กดเบาเส้นบาง เอียงปากกาเพื่อระบายเงา'>แรงกด</button><button type='button' class='ink-pr' data-ink='dt' title='เคาะปลายปากกาบนจอสองครั้งเร็ว ๆ ที่จุดเดิม = สลับปากกา/ยางลบ'>เคาะ 2 ครั้ง = ยางลบ</button></div></div>"+
    "<div class='ink-g'><button type='button' data-ink='undo'>ย้อน</button><button type='button' class='ink-clr' data-ink='clear'>ล้างหัวข้อ</button></div>"+
    "<div class='ink-g'><button type='button' class='ink-nbt' data-ink='nb'>โน้ต</button><button type='button' class='ink-go' data-ink='done'>เสร็จ</button></div>";
  root.appendChild(fab);root.appendChild(nbFab);root.appendChild(tb);
  function applyRGB(v){                                 /* สีเลือกเอง: ใช้กับเครื่องมือที่ถืออยู่ (ปากกา/ข้อความ หรือ ปากกาเน้น) */
    if(tool==="hl"){hlColor=-1;hlRGB=v;}else{penColor=-1;penRGB=v;if(tool!=="tx"&&tool!=="lasso")tool="pen";}
    recent=[v].concat(recent.filter(function(x){return x!==v;})).slice(0,4);
    penStore();var pp=tb.querySelector(".ink-palp");pp.hidden=true;tb.querySelector("[data-ink='pal']").setAttribute("aria-expanded","false");
    if(txe)edRecode();ui();
  }
  tb.querySelector(".ink-cpick input").addEventListener("change",function(e){var m=/^#([0-9a-f]{6})$/i.exec(e.target.value);if(m)applyRGB(parseInt(m[1],16));});
  fab.addEventListener("click",function(){tool="pen";hidePop();closeSheet();setOn(true);});
  nbFab.addEventListener("click",function(){openSheet();});
  tb.addEventListener("mousedown",function(e){if(txe)e.preventDefault();});   /* กดปุ่มสี/ขนาดระหว่างพิมพ์ ไม่ให้ช่องพิมพ์หลุดโฟกัส */
  tb.addEventListener("click",function(e){
    var b=e.target.closest&&e.target.closest("[data-ink]");if(!b)return;
    var k=b.getAttribute("data-ink");
    if(k==="pal"){var pp=tb.querySelector(".ink-palp");pp.hidden=!pp.hidden;b.setAttribute("aria-expanded",pp.hidden?"false":"true");
      if(!pp.hidden){pp.style.marginLeft="0px";var pr=pp.getBoundingClientRect(),vw=root.clientWidth||window.innerWidth,dx=pr.left<8?8-pr.left:(pr.right>vw-8?vw-8-pr.right:0);pp.style.marginLeft=dx+"px";}   /* จอแคบ: ไม่ให้ล้นขอบ */
      return;}
    if(/^[xp]#[0-9a-f]{6}$/.test(k)){applyRGB(parseInt(k.slice(2),16));return;}
    if(txe&&(/^[cw]\d$/.test(k)||k==="sz")){if(k!=="sz"){if(k.charAt(0)==="c")penColor=+k.charAt(1);else{penSize=+k.charAt(1);tb.querySelector(".ink-szp").hidden=true;tb.querySelector("[data-ink='sz']").setAttribute("aria-expanded","false");}penStore();edRecode();ui();return;}}
    else if(txe)closeEd();
    if(k==="pen"||k==="hl"||k==="er"||k==="hand"||k==="frame"||k==="tx"||k==="lasso"){if(tool!==k)clearSel();tool=k;if(k==="frame"&&nbFull)nbFull=false;}
    else if(/^c\d$/.test(k)){penColor=+k.charAt(1);if(tool!=="tx"&&tool!=="lasso")tool="pen";penStore();}
    else if(/^h\d$/.test(k)){hlColor=+k.charAt(1);if(tool!=="lasso")tool="hl";penStore();}
    else if(k==="sz"){var pp=tb.querySelector(".ink-szp");pp.hidden=!pp.hidden;b.setAttribute("aria-expanded",pp.hidden?"false":"true");return;}
    else if(/^w\d$/.test(k)){penSize=+k.charAt(1);if(tool!=="er"&&tool!=="tx"&&tool!=="hl"&&tool!=="lasso")tool="pen";penStore();tb.querySelector(".ink-szp").hidden=true;tb.querySelector("[data-ink='sz']").setAttribute("aria-expanded","false");}
    else if(k==="dt"){useDT=!useDT;penStore();ui();say(useDT?"เปิด: เคาะปลายปากกาสองครั้ง = สลับปากกา/ยางลบ":"ปิดการเคาะสองครั้งแล้ว");return;}
    else if(k==="pr"){usePress=!usePress;penStore();ui();say(usePress?"เปิดแรงกดและการเอียงของ Pencil":"ปิดแรงกด เส้นหนาเท่ากันทั้งเส้น");return;}
    else if(k==="undo")undo();
    else if(k==="nb"){nbFull=!nbFull;if(nbFull&&tool==="frame")tool="pen";}
    else if(k==="clear"){
      var l=lessonInk(state.sec),lt=txList({kind:"l",sec:state.sec});if(!(l.length||lt.length))return;
      if(!armT){b.textContent="ยืนยันล้าง";b.classList.add("arm");armT=setTimeout(function(){armT=null;b.textContent="ล้างหัวข้อ";b.classList.remove("arm");},3000);return;}
      clearTimeout(armT);armT=null;b.textContent="ล้างหัวข้อ";b.classList.remove("arm");
      var ck=curKey();if(!ck)return;
      snap({kind:"b",key:ck});var cb=nbGet(ck);delete cb.l[state.sec];delete cb.li[state.sec];nbPut(ck,cb);redraw();
    }
    else if(k==="done"){setOn(false);return;}
    ui();redraw();
  });
  document.addEventListener("keydown",function(e){if(e.key!=="Escape")return;if(txe){closeEd();return;}if(!qp.hidden){closeQuick();return;}if(on)setOn(false);else if(!sheet.hidden)closeSheet();});
  /* ---------- จานเครื่องมือด่วน: แตะปากกาค้างไว้ที่จุดเดิม (แทนการบีบ Pencil Pro ที่เว็บรับไม่ได้) ---------- */
  var qp=mk("div","ink-qp");qp.hidden=true;qp.setAttribute("role","dialog");qp.setAttribute("aria-label","เครื่องมือด่วน");
  qp.innerHTML="<div class='ink-qr'>"+PENN.map(function(n,i){return "<button type='button' class='ink-d ink-d"+i+"' data-iq='c"+i+"' aria-label='ปากกาสี"+n+"'></button>";}).join("")+
    "<button type='button' data-iq='pen'>เขียน</button><button type='button' data-iq='tx'>ข้อความ</button><button type='button' data-iq='er'>ลบเส้น</button></div>"+
    "<div class='ink-qr'>"+SIZE_ORDER.map(function(k,i){return "<button type='button' class='ink-qw' data-iq='w"+k+"' aria-label='เส้นขนาด "+(i+1)+"'><i style='--d:"+(SIZES[k]*2+2)+"px'></i></button>";}).join("")+
    "<button type='button' data-iq='undo'>ย้อน</button></div>";
  root.appendChild(qp);
  function openQuick(x,y){
    qp.hidden=false;ui();
    var r=qp.getBoundingClientRect(),vw=root.clientWidth||window.innerWidth,vh=window.innerHeight;
    var left=Math.max(8,Math.min(vw-r.width-8,x-r.width/2)),top=y-r.height-24;if(top<8)top=Math.min(vh-r.height-8,y+24);
    qp.style.left=left+"px";qp.style.top=Math.max(8,top)+"px";
  }
  function closeQuick(){qp.hidden=true;}
  qp.addEventListener("click",function(e){
    e.stopPropagation();
    var b=e.target.closest&&e.target.closest("[data-iq]");if(!b)return;
    var k=b.getAttribute("data-iq"),tbb=tb.querySelector("[data-ink='"+k+"']");
    if(tbb)tbb.click();
    if(k!=="undo")closeQuick();else ui();
  });
  /* ---------- ลอยปากกา (hover): จุดบอกตำแหน่ง สี และขนาดเส้นก่อนแตะจอ ---------- */
  var hov=mk("div","ink-hov");hov.hidden=true;hov.setAttribute("aria-hidden","true");root.appendChild(hov);
  function hideHov(){hov.hidden=true;}
  function showHov(e,o){
    if(!(tool==="pen"||tool==="er"||tool==="hl")){hideHov();return;}
    var host=o.parentNode,sc=1;try{sc=host.getBoundingClientRect().width/(host.offsetWidth||1)||1;}catch(_){}
    var d=tool==="er"?28:Math.max(5,(tool==="hl"?HLW[penSize]:SIZES[penSize])*sc+2);
    hov.className="ink-hov"+(tool==="er"?" er":tool==="hl"?(hlColor>=0?" h"+hlColor:""):(penColor>=0?" c"+penColor:""));
    hov.style.background=tool==="er"?"":tool==="hl"?(hlColor<0?rgbHex(hlRGB):""):(penColor<0?rgbHex(penRGB):"");
    hov.style.width=hov.style.height=d+"px";
    hov.style.transform="translate("+(e.clientX-d/2)+"px,"+(e.clientY-d/2)+"px)";
    hov.hidden=false;
  }
  window.addEventListener("pointerout",function(e){if(e.pointerType==="pen")hideHov();},true);
  window.addEventListener("pointermove",function(e){if(e.pointerType==="pen"&&!hov.hidden)hideHov();},true);

  /* ---------- ฝั่งขวาตอนเขียน + แผ่นล่าง (จอแคบ) + ส่วนบนแถบขวา ---------- */
  function headHTML(btn){
    return "<div class='nb-ph'><div class='nb-pt'><h3></h3><small></small></div>"+btn+"</div>";
  }
  var PGN=["จุด","เส้นบรรทัด","ตาราง","เปล่า"];
  var pane=mk("div","nb-pane",headHTML("<div class='nb-zm' role='group' aria-label='ซูมสมุด'><button type='button' data-nbz='-' aria-label='ย่อ'>−</button><button type='button' class='nb-zv' data-nbz='fit' title='แตะเพื่อให้พอดีความกว้าง'>100%</button><button type='button' data-nbz='+' aria-label='ขยาย'>+</button></div>"+
    "<button type='button' class='nb-b nb-pgs' data-nbpgs='1' aria-expanded='false' title='ดูหน้าทั้งหมด เพิ่ม แทรก ลบหน้า'>หน้า 1/1</button>"+
    "<button type='button' class='nb-b nb-imgb' data-nbimg='1' hidden title='แทรกรูปจากเครื่องหรือกล้อง'>รูป</button>"+
    "<div class='nb-pgw'><button type='button' class='nb-b' data-nbpg='1' aria-haspopup='true' aria-expanded='false'>กระดาษ</button><div class='nb-pgm' hidden role='menu'>"+
    PGN.map(function(n,i){return "<button type='button' role='menuitemradio' data-nbpgv='"+i+"'><i class='pg"+i+"'></i>"+n+"</button>";}).join("")+"</div></div>"+
    "<button type='button' class='nb-b' data-nbclr='1'>ล้างโน้ตคาบนี้</button>"));pane.hidden=true;
  pane.setAttribute("aria-label","แผ่นโน้ตของคาบนี้");root.appendChild(pane);
  var paneV=makeView(pane,true),clrT=null;
  zoomUI();
  var thd=mk("div","nb-thumbs","<div class='nb-thl' role='list'></div><div class='nb-thf'><button type='button' class='nb-b' data-nbpo='ins'>แทรกหน้าถัดไป</button><button type='button' class='nb-b' data-nbpo='del'>ลบหน้านี้</button></div>");
  thd.hidden=true;thd.setAttribute("aria-label","หน้าทั้งหมด");pane.appendChild(thd);
  var imIn=document.createElement("input");imIn.type="file";imIn.accept="image/*";imIn.hidden=true;pane.appendChild(imIn);
  var thSig="",pdelT=null;
  function pageUI(v){
    if(v!==paneV||!v.G||!thd)return;
    var c=curPage(v),lb=pane.querySelector(".nb-pgs");if(lb)lb.textContent="หน้า "+(c+1)+"/"+v.np;
    if(thd.hidden)return;
    var G=v.G,sig=v.np+"|"+G.pw+"|"+v.gid+"|"+(v.g||0);
    if(sig!==thSig){thSig=sig;var h="";
      for(var i=0;i<v.np;i++)h+="<button type='button' class='nb-th' role='listitem' data-pgi='"+i+"' aria-label='ไปหน้า "+(i+1)+"'><svg viewBox='0 "+(i*G.step)+" "+G.pw+" "+G.ph+"' preserveAspectRatio='xMidYMin meet' aria-hidden='true'><rect class='thbg' x='0' y='"+(i*G.step)+"' width='"+G.pw+"' height='"+G.ph+"'/><use href='#"+v.gid+"'/></svg><span>"+(i+1)+"</span></button>";
      thd.querySelector(".nb-thl").innerHTML=h;}
    Array.prototype.forEach.call(thd.querySelectorAll(".nb-th"),function(b){b.setAttribute("aria-current",+b.getAttribute("data-pgi")===c?"page":"false");});
  }
  function thumbs(open){
    thd.hidden=!open;pane.querySelector(".nb-pgs").setAttribute("aria-expanded",open?"true":"false");
    var ph=pane.querySelector(".nb-ph");thd.style.top=(ph?ph.offsetHeight:64)+"px";thSig="";pageUI(paneV);
    if(open){var cur=thd.querySelector(".nb-th[aria-current='page']");if(cur&&cur.scrollIntoView)cur.scrollIntoView({block:"nearest"});}
  }
  var ASSETS=null;
  if(window.claude&&typeof window.claude.use==="function")window.claude.use("assets").then(function(a){ASSETS=a||null;var b=pane.querySelector(".nb-imgb");if(b)b.hidden=!ASSETS;}).catch(function(){});
  function prepImage(file){                            /* ย่อให้ด้านยาวไม่เกิน 2000px ก่อนอัปโหลด */
    return new Promise(function(res,rej){
      var url=URL.createObjectURL(file),img=new Image();
      img.onload=function(){
        var w=img.naturalWidth,h=img.naturalHeight,k=Math.min(1,2000/Math.max(w,h,1));
        if(k===1&&file.size<2500000&&/^image\/(png|jpeg|webp|gif)$/.test(file.type)){URL.revokeObjectURL(url);res({blob:file,w:w,h:h});return;}
        var cw=Math.round(w*k),ch=Math.round(h*k),cv=document.createElement("canvas");cv.width=cw;cv.height=ch;
        var x=cv.getContext("2d");x.fillStyle="#fff";x.fillRect(0,0,cw,ch);x.drawImage(img,0,0,cw,ch);URL.revokeObjectURL(url);
        cv.toBlob(function(b){b?res({blob:b,w:cw,h:ch}):rej({code:"encode"});},"image/jpeg",.86);
      };
      img.onerror=function(){URL.revokeObjectURL(url);rej({code:"decode"});};
      img.src=url;
    });
  }
  imIn.addEventListener("change",function(){
    var f=imIn.files&&imIn.files[0];imIn.value="";if(!f||!ASSETS)return;
    var key=curKey();if(!key)return;
    say("กำลังเพิ่มรูป…");
    prepImage(f).then(function(r){return ASSETS.upload(r.blob).then(function(a){return {a:a,w:r.w,h:r.h};});}).then(function(x){
      var v=paneV,bd=nbGet(key),G=geo(bd);
      if((bd.im||[]).length>=100){say("รูปในคาบนี้ครบ 100 รูปแล้ว");return;}
      var w=Math.round(G.pw*.7),y=Math.max(0,Math.round(((v.sc.scrollTop-v.oy)/v.s)/U+60));
      bd.im=(bd.im||[]).concat([[Date.now().toString(36).slice(-6)+Math.random().toString(36).slice(2,5),Math.round((G.pw-w)/2),y,w,x.a.id,Math.round(x.h/x.w*1000)]]);
      bd.pw=G.pw;snap({kind:"b",key:key});nbPut(key,bd);ui();
      say("เพิ่มรูปแล้ว ใช้ บ่วง วงรอบรูปเพื่อย้าย ย่อขยาย หรือลบ");
    }).catch(function(e){
      var c=e&&e.code;
      say(c==="decode"?"เปิดรูปนี้ไม่ได้ ลองรูปอื่น":c==="rate_limited"?"อัปโหลดถี่เกินไป ลองใหม่อีกสักพัก":c==="quota_or_state"?"ที่เก็บรูปเต็ม (1 GB หรือ 5,000 รูป) ลบรูปเก่าบางส่วนก่อน":c==="too_large"?"รูปใหญ่เกิน 20 MB":"เพิ่มรูปไม่ได้ ลองใหม่อีกครั้ง");
    });
  });
  /* เส้นแบ่งกลางจอ: ลากเพื่อปรับความกว้างแผ่นโน้ต (จำไว้ในเครื่องนี้) */
  var WKEY="ent-drill-note-nbw",nbwPref=0;try{nbwPref=+localStorage.getItem(WKEY)||0;}catch(e){}
  var grip=mk("div","nb-grip","<span></span>");grip.setAttribute("role","separator");grip.setAttribute("aria-orientation","vertical");
  grip.setAttribute("aria-label","ลากเพื่อปรับความกว้างของแผ่นโน้ต");grip.title="ลากเพื่อปรับความกว้างของแผ่นโน้ต · แตะสองทีเพื่อคืนค่าเดิม";
  pane.appendChild(grip);
  var gd=null,graf=0,gLast=0;
  grip.addEventListener("pointerdown",function(e){
    if(e.pointerType==="mouse"&&e.button!==0)return;
    e.preventDefault();e.stopPropagation();try{grip.setPointerCapture(e.pointerId);}catch(_){}
    var now=performance.now();
    if(now-gLast<350){gLast=0;nbwPref=0;try{localStorage.removeItem(WKEY);}catch(_){}reflow();return;}
    gLast=now;gd={id:e.pointerId};root.classList.add("nb-resizing");
  });
  grip.addEventListener("pointermove",function(e){
    if(!gd||e.pointerId!==gd.id)return;
    var vw=root.clientWidth||window.innerWidth;nbwPref=Math.round(vw-e.clientX);
    if(!graf)graf=requestAnimationFrame(function(){graf=0;reflow();});
  });
  function gEnd(e){if(!gd||e.pointerId!==gd.id)return;gd=null;root.classList.remove("nb-resizing");try{localStorage.setItem(WKEY,String(nbwPref));}catch(_){}reflow();}
  grip.addEventListener("pointerup",gEnd);grip.addEventListener("pointercancel",gEnd);
  function barWrap(){                                 /* กลุ่มที่ตกไปขึ้นบรรทัดใหม่ ไม่ต้องมีเส้นคั่นด้านซ้าย */
    if(tb.hidden)return;var gs=tb.querySelectorAll(".ink-g"),top=null;
    Array.prototype.forEach.call(gs,function(g,i){g.classList.remove("ink-row");if(i&&g.offsetTop>top+4)g.classList.add("ink-row");top=g.offsetTop;});
  }
  window.addEventListener("resize",function(){if(on)barWrap();});
  function reflow(){if(!on)return;fit();barWrap();views.forEach(function(v){if(v.edit)layoutView(v);});var p=document.querySelector("#main>section.card>.prose.hlp");if(p)setVB(p);}
  paneV.sc.addEventListener("wheel",function(e){if(!(e.ctrlKey||e.metaKey))return;e.preventDefault();setZoom(paneV,nbZ*Math.exp(-e.deltaY*.01),e.clientX,e.clientY);},{passive:false});
  pane.addEventListener("click",function(e){
    var cl=function(q){return e.target.closest&&e.target.closest(q);};
    if(cl("[data-nbpgs]")){thumbs(thd.hidden);return;}
    if(cl("[data-nbimg]")){if(ASSETS)imIn.click();return;}
    var tb2=cl("[data-pgi]");if(tb2){goPage(paneV,+tb2.getAttribute("data-pgi"));return;}
    var po=cl("[data-nbpo]");
    if(po){var op=po.getAttribute("data-nbpo"),ci=curPage(paneV);
      if(op==="del"){if(!pdelT){po.textContent="ยืนยันลบหน้า "+(ci+1);po.classList.add("arm");pdelT=setTimeout(function(){pdelT=null;po.textContent="ลบหน้านี้";po.classList.remove("arm");},3000);return;}
        clearTimeout(pdelT);pdelT=null;po.textContent="ลบหน้านี้";po.classList.remove("arm");}
      pageOp(paneV,op,ci);return;}
    var zb=e.target.closest&&e.target.closest("[data-nbz]");
    if(zb){var a=zb.getAttribute("data-nbz");if(a==="fit")fitZoom(paneV);else setZoom(paneV,nbZ*(a==="+"?1.25:.8));return;}
    var pm=pane.querySelector(".nb-pgm"),pb=pane.querySelector("[data-nbpg]");
    if(e.target.closest&&e.target.closest("[data-nbpg]")){pm.hidden=!pm.hidden;pb.setAttribute("aria-expanded",pm.hidden?"false":"true");
      var g0=nbGet(curKey()).g||0;Array.prototype.forEach.call(pm.querySelectorAll("[data-nbpgv]"),function(x){x.setAttribute("aria-checked",+x.getAttribute("data-nbpgv")===g0?"true":"false");});return;}
    var pv=e.target.closest&&e.target.closest("[data-nbpgv]");
    if(pv){pm.hidden=true;pb.setAttribute("aria-expanded","false");var key=curKey();if(!key)return;var bd=nbGet(key),g=+pv.getAttribute("data-nbpgv");
      if((bd.g||0)!==g){snap({kind:"b",key:key});bd.g=g;nbPut(key,bd);ui();}return;}
    if(!pm.hidden&&!(e.target.closest&&e.target.closest(".nb-pgw"))){pm.hidden=true;pb.setAttribute("aria-expanded","false");}
    var b=e.target.closest&&e.target.closest("[data-nbclr]");if(!b)return;
    var key=curKey(),bd=nbGet(key);if(!key||!(bd.s.length||bd.c.length||bd.t.length))return;
    if(!clrT){b.textContent="ยืนยันล้าง";b.classList.add("arm");clrT=setTimeout(function(){clrT=null;b.textContent="ล้างโน้ตคาบนี้";b.classList.remove("arm");},3000);return;}
    clearTimeout(clrT);clrT=null;b.textContent="ล้างโน้ตคาบนี้";b.classList.remove("arm");snap({kind:"b",key:key});nbPut(key,{s:[],c:[],t:[],l:bd.l,g:bd.g,pw:bd.pw});ui();
    say("ล้างแล้ว กด ย้อน เพื่อเอาคืน");
  });
  var sheet=mk("div","nb-sheet",headHTML("<button type='button' class='nb-b nb-go' data-nbw='1'>เขียน</button><button type='button' class='nb-b' data-nbc='1'>ปิด</button>"));
  sheet.hidden=true;sheet.setAttribute("role","dialog");sheet.setAttribute("aria-label","แผ่นโน้ตของคาบนี้");root.appendChild(sheet);
  makeView(sheet,false);
  sheet.addEventListener("click",function(e){
    var b=e.target.closest&&e.target.closest("button");if(!b)return;
    if(b.hasAttribute("data-nbc"))closeSheet();
    else if(b.hasAttribute("data-nbw")){closeSheet();tool="pen";setOn(true);}
  });
  function openSheet(){if(!active())return;sheet.hidden=false;ui();refreshViews();}
  function closeSheet(){if(sheet.hidden)return;sheet.hidden=true;ui();}
  var dockHost=null;
  function dock(host){                                 /* เรียกจาก renderDock ทุกครั้งที่แถบขวาถูกสร้างใหม่ */
    dockHost=host||null;if(!host)return;
    host.innerHTML="<div class='tr-dk-h'><h3>โน้ตคาบนี้</h3><small class='nb-dks'></small></div>";
    var p=active();
    if(!p){
      var hid=state.view==="section"&&state.lec!=null&&lecOf(state.lec)&&lecHidden(lecOf(state.lec));
      host.insertAdjacentHTML("beforeend","<p class='tr-empty'>"+(hid?"ซ่อนโน้ตไว้ระหว่างโหมดทวน กด แสดงเนื้อหา ก่อนแล้วโน้ตจะกลับมา":"เปิดหัวข้อในบทเรียนก่อน แล้วโน้ตของคาบนั้นจะมาขึ้นที่นี่ ทุกหัวข้อในคาบเดียวกันใช้แผ่นเดียวกัน")+"</p>");
      return;
    }
    var v=makeView(host,false);
    var go=mk("button","btn press nb-dkgo","เขียนลงโน้ต");go.type="button";
    go.addEventListener("click",function(){tool="pen";setOn(true);});
    host.appendChild(go);
    renderView(v);headers();
    if(window.requestAnimationFrame)requestAnimationFrame(function(){if(v.host.isConnected)renderView(v);});
  }
  function dockVisible(){return !!(dockHost&&dockHost.isConnected&&dockHost.getClientRects().length&&dockHost.querySelector(".nb-sc"));}
  function headers(){
    var l=state.lec!=null&&lecOf(state.lec),t=l?"โน้ตคาบ "+l.lec:"โน้ต",sub=l?String(l.lecture||l.title||""):"";
    [pane,sheet].forEach(function(x){var h=x.querySelector(".nb-pt h3"),s=x.querySelector(".nb-pt small");if(h)h.textContent=t;if(s)s.textContent=sub;});
    if(dockHost){var d=dockHost.querySelector(".nb-dks");if(d)d.textContent=l?"คาบ "+l.lec+" ทุกหัวข้อ":"";}
  }

  /* ---------- Apple Pencil: พอเครื่องนี้เคยใช้ปากกา (pointerType pen / touchType stylus) นิ้วจะใช้เลื่อนจออย่างเดียว ปากกาเท่านั้นที่เขียน ---------- */
  var PKEY="ent-drill-note-pencil",pencil=false;
  try{pencil=localStorage.getItem(PKEY)==="1";}catch(e){}
  function seePencil(){if(pencil)return;pencil=true;try{localStorage.setItem(PKEY,"1");}catch(e){}root.classList.add("ink-pencil");}
  if(pencil)root.classList.add("ink-pencil");
  /* ---------- โหมดเขียน: จอกว้าง ≥1000px แบ่งซ้ายบทเรียน ขวาแผ่นโน้ต · จอแคบสลับด้วยปุ่ม "โน้ต"
     บทเรียนยังใช้ความกว้างตรรกะคงที่ 760px แล้วย่อ/ขยายด้วย scale เส้นบนบทเรียนจึงตรงกับตัวหนังสือเหมือนเดิม ---------- */
  var LW=760,SPLITW=1000,back=mk("div","ink-back");back.hidden=true;root.appendChild(back);
  function fit(){
    var vw=root.clientWidth||window.innerWidth,vh=window.innerHeight,w=LW,z,bw=0,cx;
    var fz=parseFloat(getComputedStyle(root).getPropertyValue("--fz"))||1;   /* ขนาดเท่าตอนอ่านปกติ (ปุ่ม ก- ก+) ไม่ขยายเต็มจอ */
    split=vw>=SPLITW;
    if(split){bw=Math.round(Math.max(320,Math.min(vw*.45,vw-Math.round(LW*.7+16))));   /* 1 ธ.ค.: สมุดกว้างขึ้น ราว 45% ของจอ (ลากเส้นแบ่งปรับเองได้) */
      if(nbwPref)bw=Math.round(Math.max(280,Math.min(vw-Math.round(LW*.7+16),nbwPref)));
      var A=vw-bw;z=Math.max(.6,Math.min(fz,(A-16)/LW));cx=A/2;}
    else{if(vw<700){w=vw;z=1;}else z=Math.max(.6,Math.min(fz,(vw-16)/LW));cx=vw/2;}
    root.style.setProperty("--ink-w",w+"px");root.style.setProperty("--ink-z",String(z));
    root.style.setProperty("--ink-h",(vh/z)+"px");root.style.setProperty("--ink-cx",cx+"px");
    root.style.setProperty("--nb-w",bw+"px");root.style.setProperty("--ink-a",(split?vw-bw:vw)+"px");
    return z;
  }
  function card(){var p=active();return p&&p.parentElement;}
  function anchorEl(){                                 /* บล็อกแรกของเนื้อหาที่เห็นอยู่บนจอ ใช้เลื่อนกลับให้อยู่ตรงเดิมตอนเข้า/ออกโหมด */
    var p=active();if(!p)return null;
    var c=card(),top=(on&&c&&c.classList.contains("ink-card"))?c.getBoundingClientRect().top:0,kids=p.children;
    for(var i=0;i<kids.length;i++){
      if(kids[i].tagName==="svg"||kids[i].classList.contains("inkl")||kids[i].classList.contains("inkt")||kids[i].classList.contains("ink-ta"))continue;
      if(kids[i].getBoundingClientRect().bottom>top+48)return kids[i];
    }
    return null;
  }
  function setOn(v){
    if(v===on)return;
    var el=anchorEl();
    if(!v){closeEd();clearSel();}
    on=v;if(!on){nbFull=false;if(fr&&fr.el.parentNode)fr.el.parentNode.removeChild(fr.el);fr=null;}
    ui();redraw();refreshViews();
    var c=card();
    if(!el||!el.isConnected)return;
    if(on&&c){var z=fit(),cr=c.getBoundingClientRect();c.scrollTop+=(el.getBoundingClientRect().top-cr.top-8*z)/z;}
    else if(!on){window.scrollTo(0,Math.max(0,el.getBoundingClientRect().top+(window.pageYOffset||0)-72));}
  }
  function focusUI(){
    var c=card(),f=!!(on&&c);
    if(f)fit();
    root.classList.toggle("ink-focus",f);back.hidden=!f;
    root.classList.toggle("nb-split",f&&split);root.classList.toggle("nb-full",f&&nbFull);
    pane.hidden=!(f&&(split||nbFull));
    Array.prototype.forEach.call(document.querySelectorAll("#main>section.card.ink-card"),function(x){if(!f||x!==c)x.classList.remove("ink-card");});
    if(f)c.classList.add("ink-card");
  }
  window.addEventListener("resize",function(){
    if(on){var was=split;fit();if(was!==split)ui();var p=document.querySelector("#main>section.card>.prose.hlp");if(p)setVB(p);}
  });
  function ui(){
    var p=active();
    if(!p&&on){on=false;nbFull=false;}
    if(!p&&!sheet.hidden)sheet.hidden=true;
    var wasPane=!pane.hidden;
    focusUI();
    fab.hidden=!p||on;tb.hidden=!p||!on;
    nbFab.hidden=!p||on||!sheet.hidden||dockVisible();
    tb.classList.toggle("nb-nosplit",!split);
    var nbt=tb.querySelector("[data-ink='nb']");nbt.textContent=nbFull?"บทเรียน":(split?"สมุดเต็มจอ":"โน้ต");tb.classList.toggle("hlmode",tool==="hl");nbt.setAttribute("aria-pressed",nbFull?"true":"false");
    document.body.classList.toggle("ink-on",!!(on&&tool!=="hand"));
    root.classList.toggle("ink-tx",!!(on&&tool==="tx"));
    Array.prototype.forEach.call(tb.querySelectorAll("[data-ink]"),function(b){
      var k=b.getAttribute("data-ink"),sel=(k===tool)||(k==="c"+penColor&&(tool==="pen"||tool==="tx"))||(k==="h"+hlColor&&tool==="hl");
      if(k==="pen"||k==="hl"||k==="er"||k==="hand"||k==="frame"||k==="tx"||k==="lasso"||/^[ch]\d$/.test(k))b.setAttribute("aria-pressed",sel?"true":"false");
    });
    var szb=tb.querySelector("[data-ink='sz'] i");if(szb){szb.style.setProperty("--d",(SIZES[penSize]*2+2)+"px");szb.className=penColor>=0?"ikd"+penColor:"";szb.style.background=penColor<0?rgbHex(penRGB):"";}
    var rc=tb.querySelector(".ink-rc"),rsig=recent.join(",");
    if(rc.getAttribute("data-s")!==rsig){rc.setAttribute("data-s",rsig);rc.innerHTML=recent.map(function(v){var h=rgbHex(v);return "<button type='button' class='ink-x' data-ink='x"+h+"' style='--c:"+h+"' aria-label='สี "+h+"' title='สี "+h+"'></button>";}).join("");}
    Array.prototype.forEach.call(rc.querySelectorAll(".ink-x"),function(b){var v=parseInt(b.getAttribute("data-ink").slice(2),16);
      b.setAttribute("aria-pressed",(tool==="hl"?(hlColor<0&&hlRGB===v):((tool==="pen"||tool==="tx")&&penColor<0&&penRGB===v))?"true":"false");});
    if(!on){var pl=tb.querySelector(".ink-palp");if(pl)pl.hidden=true;}
    Array.prototype.forEach.call(tb.querySelectorAll(".ink-szp [data-ink]"),function(b){b.setAttribute("aria-pressed",b.getAttribute("data-ink")==="w"+penSize?"true":"false");if(!b.firstChild||b.firstChild.nodeType!==1)return;b.firstChild.className=penColor>=0?"ikd"+penColor:"";b.firstChild.style.background=penColor<0?rgbHex(penRGB):"";});
    if(!on){var pp=tb.querySelector(".ink-szp");if(pp)pp.hidden=true;if(qp){closeQuick();hideHov();}}
    var prb=tb.querySelector("[data-ink='pr']");if(prb)prb.setAttribute("aria-pressed",usePress?"true":"false");
    var dtb=tb.querySelector("[data-ink='dt']");if(dtb)dtb.setAttribute("aria-pressed",useDT?"true":"false");
    if(qp)Array.prototype.forEach.call(qp.querySelectorAll("[data-iq]"),function(b){
      var k=b.getAttribute("data-iq");
      if(k==="pen"||k==="er"||k==="tx")b.setAttribute("aria-pressed",k===tool?"true":"false");
      else if(/^c\d$/.test(k))b.setAttribute("aria-pressed",(k==="c"+penColor&&(tool==="pen"||tool==="tx"))?"true":"false");
      else if(/^w\d$/.test(k)){b.setAttribute("aria-pressed",k==="w"+penSize?"true":"false");b.firstChild.className="ikd"+penColor;}
    });
    var fb=tb.querySelector("[data-ink='frame']");fb.disabled=!!nbFull;
    var undoB=tb.querySelector("[data-ink='undo']"),has=undoS.length||!!lessonInk(state.sec).length;
    undoB.disabled=!has;
    var o=sv(p);if(o)o.setAttribute("class",icls());
    var tl=p&&p.querySelector(":scope>.inkt");if(tl)tl.className="inkt"+(on?" show":"");
    views.forEach(vcls);
    barWrap();
    if(!pane.hidden&&!wasPane)refreshViews();
  }
  /* ---------- หลัง render ทุกครั้ง: ทาไฮไลท์ + วาดเส้นของหัวข้อนั้น + แผ่นโน้ตของคาบ ---------- */
  var ro=window.ResizeObserver?new ResizeObserver(function(){var p=document.querySelector("#main>section.card>.prose.hlp");if(p)setVB(p);}):null;
  var lastKey=null,lastCourse=null;
  function run(){
    var p=null;
    try{p=active();}catch(e){p=null;}
    if(txe&&!txe.ta.isConnected){try{closeEd();}catch(e){}}
    if(state.course!==lastCourse){lastCourse=state.course;secCache={};}
    if(p&&!p.hasAttribute("data-hlp")){
      try{migrateInk();}catch(e){}
      quiet(function(){p.setAttribute("data-hlp","1");p.classList.add("hlp");paint(p);drawInk(p);});
      drawTx(p);
      if(ro){ro.disconnect();ro.observe(p);}
      hidePop();
    }
    try{ui();}catch(e){}
    var k=curKey();
    if(k!==lastKey){lastKey=k;clearSel();try{refreshViews();}catch(e){}}
  }
  if(main&&window.MutationObserver){mo=new MutationObserver(run);mo.observe(main,{childList:true,subtree:true});}
  return {bar:bar,canSel:canSel,run:run,dock:function(h){try{dock(h);ui();}catch(e){}},
    addNote:function(t){try{return aiNote(t);}catch(e){return {err:"x"};}},delNote:function(k,id){try{return aiNoteDel(k,id);}catch(e){return false;}}};
})();
return HL;
};
})();
