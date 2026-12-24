/* 核心：命名空间、工具、路由、本地存储（含迁移与节流）、导航 */
window.PLL = window.PLL || {};
(function(){
"use strict";

/* ── 本地存储 ──
   键沿用 pll.v1，schema 升到 v3。
   v1 → v2：补齐 text / labs / camera 等字段；v2 → v3：新增 exam 命名空间（考试记录）。
   未知或损坏版本不覆盖、只备份并提示；任何升级都不清空旧数据。 */
var KEY="pll.v1", VERSION=3;
var DEFAULT={
  version:VERSION,
  text:{readChapters:{},lastChapter:null},
  labs:{completed:{},lastLab:null,records:[]},
  practice:{attempts:[],wrong:[],selfAssess:[],history:[]},
  analysis:{records:[],draft:null},
  camera:{lastPart:"aperture",params:{},device:"canon-850d"},
  exam:{schema:1,active:null,records:[]},
  recent:{route:"#/home",ts:0},
  settings:{reduce:false}
};
var memory=null, available=true, dirty=false, saveTimer=null, notice=null;

function clone(o){return JSON.parse(JSON.stringify(o))}
function isObj(v){return v&&typeof v==="object"&&!Array.isArray(v)}

/* 逐层合并：只接受类型一致的字段，避免脏数据污染默认值。
   默认值是空对象（如 text.readChapters、labs.completed、camera.params）时，
   没有可遍历的键，必须整体采用用户数据，否则 v1 迁移会静默丢掉全部已读章节与已完成实验。 */
function mergeInto(base,got){
  Object.keys(base).forEach(function(k){
    if(!(k in got))return;
    var b=base[k],g=got[k];
    if(Array.isArray(b)){ if(Array.isArray(g))base[k]=clone(g); }
    else if(isObj(b)){
      if(!isObj(g))return;
      if(Object.keys(b).length===0)base[k]=clone(g);
      else mergeInto(b,g);
    }
    else if(typeof g===typeof b||b===null)base[k]=g;
  });
  return base;
}
function migrate1to2(got,data){
  mergeInto(data,got);
  data.version=2;
  /* v1 的 labs.records 只写不读，原样保留在数组里不丢；v2 不再写入 */
  return data;
}
/* v2 → v3：新增 exam 命名空间与 camera.device。
   旧数据里没有这两个键，mergeInto 只会补默认值，不动任何既有字段。 */
function migrate2to3(got,data){
  mergeInto(data,got);
  data.version=VERSION;
  if(!isObj(data.exam))data.exam={schema:1,active:null,records:[]};
  if(data.exam.schema!==1)data.exam.schema=1;
  if(!Array.isArray(data.exam.records))data.exam.records=[];
  if(!isObj(data.camera))data.camera={lastPart:"aperture",params:{},device:"canon-850d"};
  if(!data.camera.device)data.camera.device="canon-850d";
  return data;
}
/* 任何迁移都先备份原文：升级失败或规则有误时用户数据仍可找回 */
function backup(raw){
  try{localStorage.setItem(KEY+".backup-"+Date.now(),raw)}catch(e){}
}
function load(){
  if(memory)return memory;
  var raw=null;
  try{raw=localStorage.getItem(KEY)}catch(e){available=false}
  var data=clone(DEFAULT);
  if(raw){
    try{
      var got=JSON.parse(raw);
      if(isObj(got)){
        if(got.version===1){migrate1to2(got,data);migrate2to3(data,data);backup(raw);notice="migrated"}
        else if(got.version===2){migrate2to3(got,data);backup(raw);notice="migrated-v3"}
        else if(got.version===VERSION){mergeInto(data,got)}
        else{
          /* 未来版本或损坏版本：备份原文，绝不静默覆盖 */
          backup(raw);
          notice="unknown";
        }
      }else{backup(raw);notice="corrupt"}
    }catch(e){
      backup(raw);
      notice="corrupt";
    }
  }
  memory=data;
  return memory;
}
function flush(){
  if(!memory||!available||!dirty)return;
  try{localStorage.setItem(KEY,JSON.stringify(memory));dirty=false}
  catch(e){available=false}
}
/* 节流：滑块等高频写入只标记脏位，400ms 后统一落盘一次 */
function save(){
  if(!memory||!available)return;
  dirty=true;
  if(saveTimer)return;
  saveTimer=setTimeout(function(){saveTimer=null;flush()},400);
}
if(typeof window!=="undefined"){
  window.addEventListener("pagehide",flush);
  document.addEventListener("visibilitychange",function(){if(document.visibilityState==="hidden")flush()});
}

PLL.store={
  load:load, save:save, flush:flush,
  notice:function(){load();return notice},
  get:function(path){
    var cur=load(),parts=path.split(".");
    for(var i=0;i<parts.length;i++){if(cur==null)return undefined;cur=cur[parts[i]]}
    return cur;
  },
  set:function(path,value){
    var cur=load(),parts=path.split("."),last=parts.pop();
    for(var i=0;i<parts.length;i++){if(!isObj(cur[parts[i]]))cur[parts[i]]={};cur=cur[parts[i]]}
    cur[last]=value;save();return value;
  },
  push:function(path,item,max){
    var arr=PLL.store.get(path);
    if(!Array.isArray(arr))arr=[];
    arr.push(item);
    if(max&&arr.length>max)arr=arr.slice(-max);
    PLL.store.set(path,arr);return arr;
  },
  touch:function(route){PLL.store.set("recent",{route:route,ts:Date.now()})},
  state:function(){return available?"localStorage":"memory"}
};

/* ── 工具 ── */
function esc(s){return String(s==null?"":s).replace(/[&<>"']/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]})}
function $(sel,root){return (root||document).querySelector(sel)}
function $$(sel,root){return Array.prototype.slice.call((root||document).querySelectorAll(sel))}
function on(node,ev,fn){if(node)node.addEventListener(ev,fn)}
function now(){return Date.now()}
function routeParts(){
  var h=location.hash||"#/home";
  var raw=h.replace(/^#\/?/,"");
  /* 二级锚点：#/learn/PH-04#relations —— 必须从 path 里分离，否则章节 id 会带上 #relations */
  var ai=raw.indexOf("#");
  var anchor=ai<0?"":raw.slice(ai+1);
  if(ai>=0)raw=raw.slice(0,ai);
  var qi=raw.indexOf("?");
  var path=qi<0?raw:raw.slice(0,qi);
  var query={};
  if(qi>=0)raw.slice(qi+1).split("&").forEach(function(p){
    if(!p)return;var kv=p.split("=");
    try{query[decodeURIComponent(kv[0])]=decodeURIComponent(kv[1]||"")}catch(e){query[kv[0]]=kv[1]||""}
  });
  return {path:path||"home",query:query,anchor:anchor,raw:path+(qi>=0?raw.slice(qi):""),hash:h};
}
function sb(){return (PLL.store.get("settings.reduce")||(window.matchMedia&&matchMedia("(prefers-reduced-motion:reduce)").matches))?"auto":"smooth"}
PLL.util={esc:esc,$:$,$$:$$,on:on,now:now,routeParts:routeParts,sb:sb};

/* ── 导航：四个核心学习模块 + 首页；About 归入页脚 ──
   任务书要求 PRACTICE 与 EXAM 组织成统一模块，因此两者共用一个导航项，
   考试中心是练习考核模块下的子路由，不另起一级入口。 */
var NAV=[
 {id:"home",zh:"首页",en:"HOME",icon:"home",tab:true},
 {id:"learn",zh:"知识",en:"KNOWLEDGE",icon:"book",tab:true},
 {id:"visual",zh:"视觉",en:"VISUAL",icon:"eye",tab:true},
 {id:"practice",zh:"练习考核",en:"PRACTICE & EXAM",icon:"quiz",tab:true},
 {id:"works",zh:"作品",en:"WORKS",icon:"image",tab:true}
];
/* 子路由归属：相机 / 实验 / 图片分析 都属于「视觉」；考试中心属于「练习考核」 */
var NAV_GROUP={camera:"visual",lab:"visual",analysis:"visual",gallery:"works",exam:"practice"};
PLL.NAV=NAV;
PLL.navGroup=function(first){return NAV_GROUP[first]||first};

function renderNav(current){
  var top=$("#topNav"),tab=$("#tabBar"),drawer=$("#drawerList");
  var active=PLL.navGroup(current);
  var mb=$("#menuBtn"),dc=$("#drawerClose");
  if(mb&&!mb.dataset.iconSet){mb.innerHTML=PLL.icon("menu");mb.dataset.iconSet="1"}
  if(dc&&!dc.dataset.iconSet){dc.innerHTML=PLL.icon("close");dc.dataset.iconSet="1"}
  if(top)top.innerHTML=NAV.map(function(n){
    return '<a href="#/'+n.id+'" data-nav="'+n.id+'"'+(n.id===active?' aria-current="page"':'')+'>'+n.zh+'</a>';
  }).join("");
  if(tab)tab.innerHTML=NAV.filter(function(n){return n.tab}).map(function(n){
    return '<a href="#/'+n.id+'" data-nav="'+n.id+'"'+(n.id===active?' aria-current="page"':'')+'>'+PLL.icon(n.icon)+n.zh+'</a>';
  }).join("");
  if(drawer)drawer.innerHTML='<div class="drawer-list">'+NAV.map(function(n){
    return '<a href="#/'+n.id+'" data-nav="'+n.id+'">'+PLL.icon(n.icon)+n.zh+'</a>';
  }).join("")+'<a href="#/about" data-nav="about">'+PLL.icon("info")+'关于与版权</a></div>';
}
function closeDrawer(){
  var d=$("#drawer"),s=$("#drawerShade"),b=$("#menuBtn");
  if(d)d.hidden=true;if(s)s.hidden=true;if(b)b.setAttribute("aria-expanded","false");
}
function openDrawer(){
  var d=$("#drawer"),s=$("#drawerShade"),b=$("#menuBtn");
  if(d)d.hidden=false;if(s)s.hidden=false;if(b)b.setAttribute("aria-expanded","true");
}
PLL.nav={render:renderNav,closeDrawer:closeDrawer,openDrawer:openDrawer};

/* ── 通用 UI ── */
function pageHead(kicker,title,lead){
  return '<header class="page-head">'+(kicker?'<div class="kicker">'+esc(kicker)+'</div>':'')+
    '<h1>'+esc(title)+'</h1>'+(lead?'<p class="lead">'+esc(lead)+'</p>':'')+'</header>';
}
function statusTag(s){
  var m={VERIFIED:["verified","VERIFIED"],REVIEW:["review","REVIEW"],CORRECTED:["corrected","CORRECTED"]};
  var x=m[s]||m.VERIFIED;return '<span class="tag '+x[0]+'">'+x[1]+'</span>';
}
function chapterChip(id){
  var k=PLL.knowledgeById(id);return k?'<a class="chip" href="#/learn/'+id+'"><span class="mono">'+id+'</span>'+esc(k.title)+'</a>':'';
}
function backLink(href,label){return '<a class="chip" href="'+href+'">'+esc(label)+'</a>'}
function toast(msg,ms){
  var el=$("#toast");
  if(!el){
    el=document.createElement("div");el.id="toast";el.className="toast";
    el.setAttribute("role","status");el.setAttribute("aria-live","polite");
    document.body.appendChild(el);
  }
  el.textContent=msg;el.classList.add("on");
  clearTimeout(el._t);el._t=setTimeout(function(){el.classList.remove("on")},ms||2600);
}
PLL.ui={pageHead:pageHead,statusTag:statusTag,chapterChip:chapterChip,backLink:backLink,toast:toast};
Object.assign(PLL.util,{pageHead:pageHead,ui:PLL.ui});

/* ── 学习记录（只统计真实保存过的数据） ── */
PLL.progress=function(){
  var s=load();
  var read=Object.keys(s.text.readChapters||{}).length;
  var labs=Object.keys(s.labs.completed||{}).length;
  var attempts=(s.practice.attempts||[]).length;
  var correct=(s.practice.attempts||[]).filter(function(a){return a.correct===true}).length;
  var wrong=(s.practice.wrong||[]).filter(function(w){return !w.resolved}).length;
  var pool=PLL.QUESTIONS.filter(function(q){return q.status==="VERIFIED"||q.status==="CORRECTED"});
  var seen={};(s.practice.attempts||[]).forEach(function(a){seen[a.qid]=1});
  var analysis=(s.analysis.records||[]).length;
  /* 考试记录与练习记录分开统计：未提交的考试不计入成绩 */
  var examRecs=(s.exam&&Array.isArray(s.exam.records))?s.exam.records:[];
  var submitted=examRecs.filter(function(r){return r&&r.status==="submitted"});
  return {
    read:read,totalChapters:PLL.KNOWLEDGE.length,
    labs:labs,totalLabs:PLL.LABS_DATA.length,
    analysis:analysis,
    attempts:attempts,correct:correct,wrong:wrong,
    pool:pool.length,seen:Object.keys(seen).length,
    exams:submitted.length,
    examActive:!!(s.exam&&s.exam.active)
  };
};

/* ── 路由 ── */
PLL.router={
  go:function(path){location.hash="#/"+path.replace(/^\/?/,"")},
  current:routeParts,
  start:function(render){
    var last="";
    function tick(){
      var r=routeParts();
      if(r.hash===last)return;
      last=r.hash;
      PLL.nav.render(r.path.split("/")[0]);
      closeDrawer();
      if(PLL.Camera&&PLL.Camera.dispose)PLL.Camera.dispose();
      PLL.store.touch(r.hash);
      render(r);
      window.scrollTo(0,0);
    }
    window.addEventListener("hashchange",tick);
    if(!location.hash)location.hash="#/home";
    tick();
  }
};
}());
