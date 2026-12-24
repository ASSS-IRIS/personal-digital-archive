/* KNOWLEDGE：章节索引与章节详情（教材式 / 编辑式排版） */
window.PLL = window.PLL || {};
(function(){
"use strict";
var U=PLL.util,esc=U.esc,$=U.$,$$=U.$$,on=U.on;

function relationSvg(rel){
  var n=rel.nodes.length,W=620,H=98,gap=W/n;
  var s='<svg class="relation-svg" viewBox="0 0 '+W+' '+H+'" role="img" aria-label="'+esc(rel.label)+'：'+esc(rel.nodes.join("，"))+'">';
  s+='<text x="12" y="20" class="rs-label">'+esc(rel.label.toUpperCase())+'</text>';
  for(var i=0;i<n;i++){
    var x=gap*i+8,y=36,w=gap-16,h=48;
    s+='<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="6" class="rs-box"/>';
    var words=rel.nodes[i].split(" / ");
    s+='<text x="'+(x+w/2)+'" y="'+(y+21)+'" text-anchor="middle" class="rs-main">'+esc(words[0])+'</text>';
    if(words[1])s+='<text x="'+(x+w/2)+'" y="'+(y+37)+'" text-anchor="middle" class="rs-sub">'+esc(words[1])+'</text>';
    if(i<n-1){
      var x1=x+w+3,x2=gap*(i+1)+5,ym=y+h/2;
      s+='<path d="M'+x1+' '+ym+' L'+x2+' '+ym+'" class="rs-arrow"/>';
    }
  }
  return s+'</svg>';
}
function bullets(arr){return '<ul class="bullets">'+arr.map(function(x){return '<li>'+esc(x)+'</li>'}).join("")+'</ul>'}
function kvList(defs){return '<dl class="kv">'+defs.map(function(d){return '<div><dt>'+esc(d.term)+'</dt><dd>'+esc(d.def)+'</dd></div>'}).join("")+'</dl>'}

function render(root,r){
  var parts=r.path.split("/");
  if(parts[1]==="overview")return overview(root,r);
  if(parts[1])return chapter(root,parts[1],r);
  index(root);
}

/* 索引：按五个学习阶段分组，而不是 12 张平铺卡片 */
function index(root){
  var read=PLL.store.get("text.readChapters")||{};
  var byId={};PLL.KNOWLEDGE.forEach(function(k){byId[k.id]=k});
  var used={};
  var groups=PLL.PATHS.map(function(p){
    var items=p.chapters.map(function(id){
      used[id]=1;var k=byId[id];
      if(!k)return "";
      var qn=PLL.QUESTIONS.filter(function(q){return q.chapter===id||q.knowledge_points.indexOf(id)>=0}).length;
      return '<li class="ch-item"><a href="#/learn/'+id+'">'+
        '<span class="ch-id">'+id+'</span>'+
        '<span class="ch-main"><b>'+esc(k.title)+'</b><i>'+esc(k.summary)+'</i></span>'+
        '<span class="ch-meta">'+(read[id]?'已学完 · ':'')+qn+' 题</span></a></li>';
    }).join("");
    /* 不设独立章节的阶段（如综合练习与作品评价）也要列出，说明它由哪些模块支撑 */
    var body=items
      ? '<ul class="ch-list">'+items+'</ul>'
      : '<p class="ch-none">'+esc(p.note||'本阶段不设独立章节。')+'</p>'+
        '<div class="ch-stage-links">'+
         '<a class="btn ghost small" href="#/practice">'+PLL.icon("check")+'进入练习中心</a>'+
         '<a class="btn ghost small" href="#/works">'+PLL.icon("eye")+'进入作品赏析</a>'+
         '<a class="btn ghost small" href="#/analysis">'+PLL.icon("search")+'进入图片分析</a>'+
        '</div>';
    return '<section class="ch-group"><header><span class="ch-stage">'+esc(p.no)+'</span>'+
      '<h2>'+esc(p.title)+'</h2><p>'+esc(p.goal)+'</p></header>'+body+'</section>';
  }).join("");
  /* 兜底：任何未被阶段覆盖的章节也要列出，不丢内容 */
  var rest=PLL.KNOWLEDGE.filter(function(k){return !used[k.id]});
  if(rest.length){
    groups+='<section class="ch-group"><header><span class="ch-stage">其他</span><h2>未归入阶段的章节</h2></header><ul class="ch-list">'+
      rest.map(function(k){return '<li class="ch-item"><a href="#/learn/'+k.id+'"><span class="ch-id">'+k.id+'</span>'+
        '<span class="ch-main"><b>'+esc(k.title)+'</b><i>'+esc(k.summary)+'</i></span><span class="ch-meta"></span></a></li>'}).join("")+'</ul></section>';
  }
  var total=PLL.KNOWLEDGE.length,done=Object.keys(read).length;
  root.innerHTML='<div class="page learn-index">'+U.pageHead("KNOWLEDGE","知识学习","PH-01 至 PH-12 十二个知识模块，按五个学习阶段组织。")+
   '<div class="learn-head"><p class="learn-progress">已学完 <b>'+done+'</b> / '+total+' 章</p>'+
    '<a class="btn ghost small" href="#/learn/overview">'+PLL.icon("book")+'知识总览 · 复习</a></div>'+groups+'</div>';
}

function chapter(root,id,r){
  var k=PLL.knowledgeById(id);
  if(!k){
    root.innerHTML='<div class="page">'+U.pageHead("ERROR","章节不存在","请从知识学习索引重新进入。")+U.ui.backLink("#/learn","返回索引")+'</div>';
    return;
  }
  var read=PLL.store.get("text.readChapters")||{};
  var idx=PLL.KNOWLEDGE.indexOf(k),prev=PLL.KNOWLEDGE[idx-1],next=PLL.KNOWLEDGE[idx+1];
  var qs=PLL.QUESTIONS.filter(function(q){return q.knowledge_points.indexOf(id)>=0});
  var path=PLL.PATHS.filter(function(p){return p.chapters.indexOf(id)>=0})[0];

  var secs=[
   {id:"concepts",h:"核心概念",body:'<div class="prose">'+k.concepts.map(function(c){return '<p><b>'+esc(c.t)+'。</b>'+esc(c.d)+'</p>'}).join("")+'</div>'},
   {id:"definitions",h:"专业定义",body:kvList(k.definitions)},
   {id:"principles",h:"基本原理",body:bullets(k.principles)},
   {id:"relations",h:"参数与变量关系",body:relationSvg(k.relations)+'<p class="sec-note">'+esc(k.relations.note)+'</p>'},
   {id:"scenes",h:"实际拍摄场景",body:'<div class="prose">'+k.scenes.map(function(s){return '<p><b>'+esc(s.t)+'：</b>'+esc(s.d)+'</p>'}).join("")+'</div>'},
   {id:"cases",h:"典型案例",body:'<div class="prose">'+k.cases.map(function(s){return '<p><b>'+esc(s.t)+'：</b>'+esc(s.d)+'</p>'}).join("")+'</div>'}
  ];
  var toc=secs.map(function(s){return '<li><a href="#/learn/'+id+'#'+s.id+'">'+esc(s.h)+'</a></li>'}).join("")+
    '<li><a href="#/learn/'+id+'#misconceptions">常见误区</a></li><li><a href="#/learn/'+id+'#summary">知识总结</a></li><li><a href="#/learn/'+id+'#next">继续学习</a></li>';

  /* 关联入口：只列出确实存在且有教学依据的内容 */
  var labs=k.labs.map(function(x){var l=PLL.LABS_BY_ID[x];return l?'<a class="chip" href="#/lab/'+l.id+'">'+PLL.icon("eye")+esc(l.title)+'</a>':''}).join("");
  var parts=k.parts.map(function(pid){
    var p=PLL.Camera.parts.filter(function(x){return x.id===pid})[0];
    return p?'<a class="chip" href="#/camera?part='+pid+'">'+PLL.icon("camera")+esc(p.name)+'</a>':'';
  }).join("");
  var analysisChip='<a class="chip" href="#/analysis">'+PLL.icon("image")+'图片分析训练</a>';

  root.innerHTML='<div class="page chapter-page">'+
   '<div class="lab-top">'+U.ui.backLink("#/learn","知识学习")+(path?'<span class="tag">'+esc(path.no)+' · '+esc(path.title)+'</span>':'')+'</div>'+
   '<header class="page-head ch-head"><div class="kicker">'+esc(k.id)+' · '+esc(k.en)+'</div><h1>'+esc(k.title)+'</h1>'+
    '<p class="lead">'+esc(k.summary)+'</p></header>'+
   '<div class="ch-layout">'+
    '<nav class="ch-toc" aria-label="本章目录"><details'+(window.innerWidth>760?' open':'')+'><summary>本章目录</summary><ol>'+toc+'</ol></details></nav>'+
    '<div class="ch-body">'+
     secs.map(function(s){return '<section class="ch-sec" id="'+s.id+'"><h2>'+esc(s.h)+'</h2>'+s.body+'</section>'}).join("")+
     '<section class="ch-sec" id="misconceptions"><h2>常见误区</h2>'+
      '<div class="mis-list">'+k.misconceptions.map(function(m){
        return '<div class="mis"><p class="mis-wrong"><span>常见说法</span>'+esc(m.wrong)+'</p><p class="mis-right"><span>更正</span>'+esc(m.right)+'</p></div>';
      }).join("")+'</div></section>'+
     '<section class="ch-sec" id="summary"><h2>知识总结</h2><p class="ch-summary">'+esc(k.summaryText)+'</p></section>'+
     '<section class="ch-sec" id="next"><h2>继续学习</h2>'+
      '<div class="ch-next">'+
       '<div class="ch-next-row"><span class="ch-next-label">相关章节</span><div class="chips">'+k.related.map(U.ui.chapterChip).join("")+'</div></div>'+
       '<div class="ch-next-row"><span class="ch-next-label">视觉实验</span><div class="chips">'+
        (labs||'<span class="ch-none">本章没有对应的视觉实验。'+esc(k.title)+'的内容以概念与判断为主，靠下面的图片分析与练习巩固。</span>')+'</div></div>'+
       (parts?'<div class="ch-next-row"><span class="ch-next-label">相机部件</span><div class="chips">'+parts+'</div></div>':'')+
       '<div class="ch-next-row"><span class="ch-next-label">图片分析</span><div class="chips">'+analysisChip+'</div></div>'+
       '<div class="ch-next-row"><span class="ch-next-label">本章练习</span><div class="chips">'+
        '<a class="chip" href="#/practice?chapter='+id+'">'+PLL.icon("quiz")+'共 '+qs.length+' 题</a></div></div>'+
       '<div class="ch-next-row"><span class="ch-next-label">复习</span><div class="chips">'+
        '<a class="chip" href="#/learn/overview?ch='+id+'">'+PLL.icon("book")+'知识总览 · 本章要点</a></div></div>'+
      '</div>'+
     '</section>'+
     '<div class="ch-pager">'+
      (prev?'<a class="ch-pager-link prev" href="#/learn/'+prev.id+'"><span>上一章</span><b>'+prev.id+' '+esc(prev.title)+'</b></a>':'<span></span>')+
      '<button type="button" class="btn'+(read[id]?' ghost':'')+'" id="markRead">'+PLL.icon("check")+(read[id]?"取消已学完":"标记本章已学完")+'</button>'+
      (next?'<a class="ch-pager-link next" href="#/learn/'+next.id+'"><span>下一章</span><b>'+next.id+' '+esc(next.title)+'</b></a>':'<span></span>')+
     '</div>'+
    '</div>'+
   '</div>'+
   '</div>';

  on($("#markRead"),"click",function(){
    var rd=PLL.store.get("text.readChapters")||{};
    if(rd[id])delete rd[id];else rd[id]={ts:U.now()};
    PLL.store.set("text.readChapters",rd);
    PLL.store.set("text.lastChapter",id);
    U.ui.toast(rd[id]?"已标记为学完":"已取消标记");
    chapter(root,id,r);
  });
  PLL.store.set("text.lastChapter",id);

  /* 目录锚点：不改变路由，直接滚动 */
  $$(".ch-toc a").forEach(function(a){
    on(a,"click",function(e){
      e.preventDefault();
      var t=document.getElementById(a.getAttribute("href").split("#").pop());
      if(t&&t.scrollIntoView)t.scrollIntoView({behavior:U.sb(),block:"start"});
    });
  });
  /* 深链接：#/learn/PH-04#relations */
  var anchor=(r&&r.anchor)||"";
  if(anchor){
    var el=document.getElementById(anchor);
    if(el&&el.scrollIntoView)setTimeout(function(){el.scrollIntoView({block:"start"})},40);
  }
}
/* ── 知识总览（复习） ──
   把十二章压成一份可筛选的复习提纲：一句话结论、知识点、必背定义、常见误区与关系链。
   数据只读 PLL.KNOWLEDGE 与 PLL.KPOINTS，不新增、不改写任何知识内容；
   每一条都能跳回章节正文、本章练习或该知识点的专项练习。 */
function overview(root,r){
  var KPS=PLL.KPOINTS||[];
  var totalKp=KPS.length,coreKp=KPS.filter(function(x){return x.core}).length;
  var chapters=PLL.KNOWLEDGE.map(function(k){
    var ks=KPS.filter(function(x){return x.chapter===k.id});
    var qs=PLL.QUESTIONS.filter(function(q){return q.chapter===k.id||(q.knowledge_points||[]).indexOf(k.id)>=0});
    return {k:k,ks:ks,core:ks.filter(function(x){return x.core}),rest:ks.filter(function(x){return !x.core}),qn:qs.length};
  });

  function itemText(s){return esc(String(s).toLowerCase())}
  function kpItem(x){
    var n=(PLL.questionsOfKp?PLL.questionsOfKp(x.id):[]).filter(function(q){return q.status!=="REVIEW"}).length;
    return '<li class="ko-item" data-text="'+itemText(x.id+" "+x.title+" "+x.summary)+'">'+
      '<div class="ko-kp-head"><span class="ko-kp-id">'+esc(x.id)+'</span><b>'+esc(x.title)+'</b>'+
      (n?'<a class="ko-kp-link" href="#/exam/intro?bp=kp:'+esc(x.id)+'">'+n+' 题</a>':'')+'</div>'+
      '<p>'+esc(x.summary)+'</p></li>';
  }
  function block(title,cls,body,count){
    if(!body)return "";
    return '<div class="ko-block '+cls+'"><h3>'+esc(title)+(count?'<span class="ko-count">'+count+'</span>':'')+'</h3>'+body+'</div>';
  }

  var secs=chapters.map(function(c){
    var k=c.k;
    var coreList=c.core.length?'<ul class="ko-kps">'+c.core.map(kpItem).join("")+'</ul>':'';
    var restList=c.rest.length?'<ul class="ko-kps">'+c.rest.map(kpItem).join("")+'</ul>':'';
    var defs=k.definitions&&k.definitions.length?'<dl class="ko-defs">'+k.definitions.map(function(d){
      return '<div class="ko-item" data-text="'+itemText(d.term+" "+d.def)+'"><dt>'+esc(d.term)+'</dt><dd>'+esc(d.def)+'</dd></div>';
    }).join("")+'</dl>':'';
    var mis=k.misconceptions&&k.misconceptions.length?'<ul class="ko-mis">'+k.misconceptions.map(function(m){
      return '<li class="ko-item" data-text="'+itemText(m.wrong+" "+m.right)+'">'+
        '<p class="ko-mis-w"><span>常见说法</span>'+esc(m.wrong)+'</p>'+
        '<p class="ko-mis-r"><span>更正</span>'+esc(m.right)+'</p></li>';
    }).join("")+'</ul>':'';
    var rel=k.relations&&k.relations.nodes&&k.relations.nodes.length?
      '<p class="ko-chain"><span class="ko-rel-label">'+esc(k.relations.label)+'</span>'+
       k.relations.nodes.map(function(n){return '<b>'+esc(n)+'</b>'}).join('<i aria-hidden="true">·</i>')+'</p>':'';
    var body=block("核心知识点","ko-core",coreList,c.core.length)+
      block("其他知识点","ko-rest",restList,c.rest.length)+
      block("必背定义","ko-def",defs)+block("常见误区","ko-mis-blk",mis);
    return '<section class="ko-ch" id="ko-'+esc(k.id)+'" data-ch="'+esc(k.id)+'" data-text="'+itemText(k.id+" "+k.title+" "+k.en+" "+(k.summaryText||k.summary))+'">'+
      '<header class="ko-head"><div class="ko-title"><span class="ch-id">'+esc(k.id)+'</span><h2>'+esc(k.title)+'</h2></div>'+
       '<p class="ko-meta">'+c.ks.length+' 个知识点 · '+c.core.length+' 个核心 · '+c.qn+' 题</p></header>'+
      '<p class="ko-sum">'+esc(k.summaryText||k.summary)+'</p>'+rel+
      '<div class="ko-blocks">'+body+'</div>'+
      '<footer class="ko-foot">'+
       '<a class="chip" href="#/learn/'+esc(k.id)+'">'+PLL.icon("book")+'章节正文</a>'+
       '<a class="chip" href="#/practice?chapter='+esc(k.id)+'">'+PLL.icon("quiz")+'本章练习 · '+c.qn+' 题</a>'+
       '<a class="chip" href="#/exam/intro?bp=chapter:'+esc(k.id)+'">'+PLL.icon("check")+'章节考试</a>'+
      '</footer></section>';
  }).join("");

  var chips='<button type="button" class="ko-chip" data-ch="all" aria-pressed="true">全部 '+chapters.length+' 章</button>'+
    chapters.map(function(c){return '<button type="button" class="ko-chip" data-ch="'+esc(c.k.id)+'" aria-pressed="false">'+esc(c.k.id)+'</button>'}).join("");

  root.innerHTML='<div class="page ko-page">'+U.pageHead("KNOWLEDGE · REVIEW","知识总览","十二章的复习提纲：一句话结论、知识点、必背定义、常见误区与关系链。可按章节或关键词筛选。")+
   '<div class="ko-bar">'+
    '<div class="ko-chips" role="group" aria-label="按章节筛选">'+chips+'</div>'+
    '<label class="ko-search"><input type="search" id="koQ" aria-label="筛选知识总览" placeholder="筛选：光圈、景深、白平衡…" autocomplete="off"></label>'+
   '</div>'+
   '<p class="ko-stat" id="koStat" role="status" aria-live="polite"></p>'+
   '<p class="ko-empty" id="koEmpty" hidden>没有匹配的内容，换一个关键词试试。</p>'+
   '<div class="ko-list" id="koList">'+secs+'</div>'+
   '</div>';

  var q=$("#koQ",root),stat=$("#koStat",root),empty=$("#koEmpty",root),list=$("#koList",root);
  var activeCh="all";
  function apply(){
    var kw=(q.value||"").trim().toLowerCase();
    var shownCh=0,shownItem=0;
    $$(".ko-ch",list).forEach(function(sec){
      var okCh=activeCh==="all"||activeCh===sec.getAttribute("data-ch");
      if(!okCh){sec.hidden=true;return}
      var chapHit=kw!==""&&sec.getAttribute("data-text").indexOf(kw)>=0;
      var vis=0;
      $$(".ko-item",sec).forEach(function(it){
        var hit=!kw||chapHit||it.getAttribute("data-text").indexOf(kw)>=0;
        it.hidden=!hit;if(hit)vis++;
      });
      $$(".ko-block",sec).forEach(function(b){
        var items=$$(".ko-item",b);
        b.hidden=items.length>0&&$$(".ko-item",b).filter(function(x){return !x.hidden}).length===0;
      });
      var show=!kw||chapHit||vis>0;
      sec.hidden=!show;
      if(show){shownCh++;shownItem+=vis}
    });
    stat.textContent="显示 "+shownCh+" / "+chapters.length+" 章 · 共 "+totalKp+" 个知识点（"+coreKp+" 个核心）"+(kw?" · 匹配 "+shownItem+" 条":"");
    empty.hidden=shownCh>0;
  }
  $$(".ko-chip",root).forEach(function(b){
    on(b,"click",function(){
      activeCh=b.getAttribute("data-ch");
      $$(".ko-chip",root).forEach(function(x){x.setAttribute("aria-pressed",x===b?"true":"false")});
      apply();
    });
  });
  on(q,"input",apply);
  /* 深链接：#/learn/overview?ch=PH-04 直接定位到某一章 */
  var ch=(r&&r.query&&r.query.ch)||"";
  if(ch&&chapters.some(function(c){return c.k.id===ch})){
    activeCh=ch;
    $$(".ko-chip",root).forEach(function(x){x.setAttribute("aria-pressed",x.getAttribute("data-ch")===ch?"true":"false")});
  }
  apply();
}
PLL.Learn={render:render};
}());
