/* EXAM：考试中心
   纪律：
     1. 考试中不反馈对错，提交后才判分；
     2. 客观题由系统判分；主观题只给参考答案与量表，分数是考生自评，系统不产出机器分数；
     3. 未提交的考试只存在 exam.active 里，不写入 exam.records，绝不当作成绩；
     4. REVIEW 题不进入任何试卷；
     5. 试卷由蓝图确定性生成：同一蓝图 + 同一题库 = 同一份试卷，说明页预览的题量与缺口就是实际结果。 */
window.PLL = window.PLL || {};
(function(){
"use strict";
var U=PLL.util,esc=U.esc,$=U.$,$$=U.$$,on=U.on;

var TYPE_ZH={single:"单选题",multiple:"多选题",truefalse:"判断题",definition:"名词解释",short:"简述题",case:"案例分析"};
/* 客观题分值：按题型难度定分，判分规则唯一（单选/判断精确匹配，多选严格全选）。 */
var OBJ_POINTS={single:2,multiple:3,truefalse:1};

function isSubjective(q){return PLL.EXAM_SUBJECTIVE.indexOf(q.type)>=0}
function objPoints(q){return OBJ_POINTS[q.type]||0}
function subjPoints(q){
  var g=q.grading_rubric;if(!g||!Array.isArray(g.criteria))return 0;
  return g.criteria.reduce(function(s,c){return s+(Number(c.pts)||0)},0);
}
function pointsOf(q){return isSubjective(q)?subjPoints(q):objPoints(q)}
function hasAnswer(v){
  if(v===undefined||v===null)return false;
  if(Array.isArray(v))return v.length>0;
  return String(v).length>0;
}
function fmtAnswer(q,v){
  if(!hasAnswer(v))return "（未作答）";
  if(q.type==="truefalse")return v===true||v==="true"?"正确 / TRUE":"错误 / FALSE";
  if(Array.isArray(v))return v.slice().sort().join("、");
  return String(v);
}
function correctText(q){
  if(isSubjective(q))return "";
  if(q.answer===true)return "正确 / TRUE";
  if(q.answer===false)return "错误 / FALSE";
  if(Array.isArray(q.answer))return q.answer.join("、");
  return String(q.answer);
}
function eq(a,b){
  if(Array.isArray(b)){var x=Array.isArray(a)?a.slice().sort():[];var y=b.slice().sort();
    return x.length===y.length&&x.every(function(v,i){return v===y[i]})}
  if(b===true||b===false)return String(a)===String(b);
  return a===b;
}
function fmtTime(ms){
  var s=Math.max(0,Math.floor(ms/1000)),m=Math.floor(s/60),r=s%60;
  return (m<10?"0":"")+m+":"+(r<10?"0":"")+r;
}
function fmtDate(ts){return new Date(ts).toLocaleString("zh-CN")}

/* ── 蓝图解析：静态蓝图 + 动态蓝图 + 错题重做 ── */
function resolve(bpId){
  if(!bpId)return null;
  if(bpId.indexOf("qids:")===0){
    var ids=bpId.slice(5).split(",").filter(Boolean);
    if(!ids.length)return null;
    return {id:bpId,kind:"wrong",mode:"all",qids:ids,title:"错题重做",en:"WRONG REDO",
      desc:"只包含指定的错题，逐题重做。",chapters:[],kps:[],typeWeights:PLL.EXAM_TYPE_WEIGHTS,durationMin:0};
  }
  return PLL.resolveBlueprint(bpId);
}

/* ── 试卷生成（确定性） ── */
function scopeKps(bp){return PLL.blueprintScope(bp)}
function candidates(bp){
  var pool=PLL.examPool();
  if(bp.qids&&bp.qids.length){
    var byId={};pool.forEach(function(q){byId[q.id]=q});
    return bp.qids.map(function(id){return byId[id]}).filter(Boolean);
  }
  var kps=scopeKps(bp),kpSet={};kps.forEach(function(id){kpSet[id]=1});
  var chs=bp.chapters||[];
  return pool.filter(function(q){
    if(bp.types&&bp.types.indexOf(q.type)<0)return false;
    var kpHit=kps.length&&(q.kps||[]).some(function(id){return kpSet[id]});
    var chHit=chs.length&&chs.indexOf(q.chapter)>=0;
    /* 章节蓝图同时声明章节与知识点：两者命中其一即入选，保证「该章全部题目」与「该章知识点全覆盖」同时成立 */
    if(kps.length&&chs.length)return kpHit||chHit;
    if(kps.length)return !!kpHit;
    if(chs.length)return !!chHit;
    return true;
  });
}
function generate(bp,bpId){
  var kps=scopeKps(bp),kpSet={};kps.forEach(function(id){kpSet[id]=1});
  var cand=candidates(bp);
  var items=[],used={},covered={},warnings=[];
  var total=kps.length||cand.length;
  var desired={};
  Object.keys(bp.typeWeights||{}).forEach(function(t){desired[t]=Math.round((bp.typeWeights[t]/100)*total)});
  var count={};

  if(bp.mode==="all"){
    items=cand.slice();
    items.forEach(function(q){(q.kps||[]).forEach(function(id){if(kpSet[id])covered[id]=1})});
    if(!items.length)warnings.push("当前范围内没有已审核题目，无法生成试卷。");
  }else{
    kps.forEach(function(kpid){
      if(covered[kpid])return;
      var list=cand.filter(function(q){return !used[q.id]&&(q.kps||[]).indexOf(kpid)>=0});
      if(!list.length){
        var k=PLL.kpById(kpid);
        warnings.push("知识点 "+(k?kpid+"「"+k.title+"」":kpid)+" 在题库中没有可用的已审核题目，本卷未覆盖。");
        return;
      }
      list.sort(function(a,b){
        var da=(desired[a.type]||0)-(count[a.type]||0),db=(desired[b.type]||0)-(count[b.type]||0);
        if(db!==da)return db-da;                       /* 先补题型缺口 */
        var ea=(a.kps||[]).filter(function(id){return kpSet[id]&&!covered[id]}).length;
        var eb=(b.kps||[]).filter(function(id){return kpSet[id]&&!covered[id]}).length;
        if(ea!==eb)return ea-eb;                       /* 再避免一题顶掉多个知识点 */
        return a.id<b.id?-1:1;                         /* 最后按题号，保证可复现 */
      });
      var pick=list[0];
      used[pick.id]=1;items.push(pick);
      (pick.kps||[]).forEach(function(id){if(kpSet[id])covered[id]=1});
      count[pick.type]=(count[pick.type]||0)+1;
    });
    var idx={};cand.forEach(function(q,i){idx[q.id]=i});
    items.sort(function(a,b){return idx[a.id]-idx[b.id]});
  }

  var coveredKps=kps.filter(function(id){return covered[id]});
  var missingKps=kps.filter(function(id){return !covered[id]});
  var typeActual={};items.forEach(function(q){typeActual[q.type]=(typeActual[q.type]||0)+1});
  var objTotal=0,subjTotal=0;
  items.forEach(function(q){if(isSubjective(q))subjTotal+=subjPoints(q);else objTotal+=objPoints(q)});

  return {
    id:"pp-"+U.now().toString(36)+"-"+Math.floor(Math.random()*46656).toString(36),
    blueprintId:bpId,blueprintVersion:PLL.EXAM_BLUEPRINT_VERSION,
    kind:bp.kind||"special",mode:bp.mode,
    title:bp.title,en:bp.en||"",desc:bp.desc||"",
    createdAt:U.now(),startedAt:null,
    durationMin:bp.durationMin||0,
    chapters:(bp.chapters||[]).slice(),scopeKps:kps,
    typeWeights:bp.typeWeights||{},
    items:items.map(function(q){
      return {qid:q.id,type:q.type,chapter:q.chapter,kps:(q.kps||[]).slice(),points:pointsOf(q)};
    }),
    coverage:{
      scopeCount:kps.length,coveredCount:coveredKps.length,
      coveredKps:coveredKps,missingKps:missingKps,
      typeActual:typeActual,typeTarget:desired
    },
    stats:{questionCount:items.length,objectivePoints:objTotal,subjectivePoints:subjTotal},
    warnings:warnings,
    answers:{},flags:{},selfAssess:{},cursor:0
  };
}

/* ── 存储 ── */
function active(){return PLL.store.get("exam.active")||null}
function setActive(p){PLL.store.set("exam.active",p)}
function clearActive(){PLL.store.set("exam.active",null)}
function records(){var r=PLL.store.get("exam.records");return Array.isArray(r)?r:[]}

/* ── 考试中心首页 ── */
function hub(root){
  var act=active();
  var recs=records().slice().reverse();
  var pool=PLL.examPool();
  var kps=PLL.KPOINTS;
  var reviewCount=PLL.QUESTIONS.filter(function(q){return q.status==="REVIEW"}).length;

  var kpGroups=PLL.KNOWLEDGE.map(function(k){
    var list=PLL.kpsOfChapter(k.id);
    return '<details class="kp-group"><summary><span class="mono">'+esc(k.id)+'</span>'+esc(k.title)+
      '<span class="kp-count">'+list.length+' 个知识点</span></summary>'+
      '<div class="kp-list">'+list.map(function(p){
        var n=PLL.questionsOfKp(p.id).filter(function(q){return q.status!=="REVIEW"}).length;
        return '<a class="kp-item'+(n?'':' is-empty')+'" href="#/exam/intro?bp=kp:'+esc(p.id)+'">'+
          '<span class="mono">'+esc(p.id)+'</span><span class="kp-title">'+esc(p.title)+
          (p.core?'<em>重点</em>':'')+'</span><span class="kp-n">'+n+' 题</span></a>';
      }).join("")+'</div></details>';
  }).join("");

  root.innerHTML='<div class="page exam-hub">'+
   U.pageHead("EXAM CENTER","考试中心","考试按蓝图生成：蓝图声明覆盖范围，生成后核对实际覆盖。考试中不显示对错，提交后出成绩报告。")+

   (act?'<section class="exam-resume"><div class="exam-resume-main">'+
     '<span class="tag review">未完成</span><b>'+esc(act.title)+'</b>'+
     '<span class="hint">已作答 '+Object.keys(act.answers||{}).filter(function(id){return hasAnswer(act.answers[id])}).length+
     ' / '+act.items.length+' 题 · 开始于 '+fmtDate(act.startedAt||act.createdAt)+'</span>'+
     '<p class="hint">未提交的考试不记入成绩，也不出现在考试记录里。</p></div>'+
     '<div class="exam-resume-actions"><a class="btn" href="#/exam/run">继续考试'+'</a>'+
     '<button type="button" class="btn ghost small" id="abandon">放弃本次考试</button></div></section>':'')+

   '<section class="exam-sec"><h2>综合模拟考试</h2>'+
    '<div class="exam-card exam-card-lead">'+
     '<div class="exam-card-main"><span class="exam-en">'+esc(PLL.EXAM_COMPREHENSIVE.en)+'</span>'+
      '<h3>'+esc(PLL.EXAM_COMPREHENSIVE.title)+'</h3>'+
      '<p>'+esc(PLL.EXAM_COMPREHENSIVE.desc)+'</p>'+
      '<p class="hint">覆盖范围：PH-01 至 PH-12 全部 '+kps.length+' 个知识点 · 建议时长 '+PLL.EXAM_COMPREHENSIVE.durationMin+' 分钟</p></div>'+
     '<a class="btn" href="#/exam/intro?bp='+esc(PLL.EXAM_COMPREHENSIVE.id)+'">查看蓝图'+'</a></div></section>'+

   '<section class="exam-sec"><h2>专项考试</h2><div class="exam-grid">'+
    PLL.EXAM_SPECIALS.map(function(s){
      var scope=PLL.blueprintScope(s);
      return '<a class="exam-card" href="#/exam/intro?bp='+esc(s.id)+'">'+
       '<span class="exam-en">'+esc(s.en)+'</span><h3>'+esc(s.title)+'</h3>'+
       '<p>'+esc(s.desc)+'</p>'+
       '<span class="exam-meta">'+scope.length+' 个知识点 · '+(s.durationMin?s.durationMin+" 分钟":"不限时")+'</span></a>';
    }).join("")+'</div></section>'+

   '<section class="exam-sec"><h2>章节考试</h2>'+
    '<p class="sec-note">章节考试使用该章<b>全部已审核题目</b>（含少量跨章关联题），不抽取、不截断。</p>'+
    '<div class="chips">'+PLL.KNOWLEDGE.map(function(k){
      var n=pool.filter(function(q){return q.chapter===k.id}).length;
      return '<a class="chip'+(n?'':' chip-empty')+'" href="#/exam/intro?bp=chapter:'+esc(k.id)+'">'+
        '<span class="mono">'+esc(k.id)+'</span>'+esc(k.title)+' · '+n+' 题</a>';
    }).join("")+'</div></section>'+

   '<section class="exam-sec"><h2>知识点练习</h2>'+
    '<p class="sec-note">按知识点逐点练。带「重点」标记的是核心知识点。</p>'+
    '<div class="kp-groups">'+kpGroups+'</div></section>'+

   '<section class="exam-sec"><h2>错题复习与考试记录</h2><div class="chips">'+
    '<a class="chip" href="#/exam/wrong">'+PLL.icon("quiz")+'错题复习</a>'+
    '<a class="chip" href="#/exam/records">'+PLL.icon("book")+'考试记录 '+recs.length+'</a></div>'+
    '<p class="hint">题库共 '+PLL.QUESTIONS.length+' 题，其中 '+pool.length+' 题进入正式题池；'+
    reviewCount+' 道 REVIEW 题不进入任何试卷。</p></section>'+
   '</div>';

  on($("#abandon"),"click",function(){
    if(!window.confirm("放弃后本次作答不会被记录为成绩，且无法恢复。确定放弃？"))return;
    clearActive();U.ui.toast("已放弃本次考试");hub(root);
  });
}

/* ── 考试说明（蓝图页） ── */
function intro(root,r){
  var bpId=r.query.bp||"";
  var bp=resolve(bpId);
  if(!bp){
    root.innerHTML='<div class="page">'+U.pageHead("ERROR","蓝图无效","请从考试中心重新选择。")+
      U.ui.backLink("#/exam","返回考试中心")+'</div>';
    return;
  }
  var paper=generate(bp,bpId);
  var cov=paper.coverage;
  var typeRows=Object.keys(bp.typeWeights||{}).map(function(t){
    var target=cov.typeTarget[t]||0,actual=cov.typeActual[t]||0;
    if(!target&&!actual)return "";
    return '<tr><td>'+esc(TYPE_ZH[t]||t)+'</td><td class="num">'+bp.typeWeights[t]+'%</td>'+
      '<td class="num">'+target+'</td><td class="num">'+actual+'</td></tr>';
  }).join("");
  var gapHtml=cov.missingKps.length
    ? '<div class="note warn"><b>题库覆盖缺口</b><p>本卷未能覆盖以下 '+cov.missingKps.length+' 个知识点：</p><ul class="bullets">'+
      cov.missingKps.map(function(id){var k=PLL.kpById(id);return '<li><span class="mono">'+esc(id)+'</span> '+esc(k?k.title:"")+'</li>'}).join("")+
      '</ul><p>缺口会保留在试卷记录与成绩报告中。</p></div>'
    : (cov.scopeCount?'<div class="note ok"><b>覆盖完整</b><p>范围内 '+cov.scopeCount+' 个知识点全部有题。</p></div>':'');
  var act=active();

  root.innerHTML='<div class="page exam-intro">'+
   '<div class="lab-top">'+U.ui.backLink("#/exam","考试中心")+'<span class="tag">'+esc(bp.en||"EXAM")+'</span></div>'+
   U.pageHead("BLUEPRINT",bp.title,bp.desc)+
   '<section class="bp-sec"><h2>覆盖范围</h2>'+
    (bp.chapters&&bp.chapters.length?'<div class="chips">'+bp.chapters.map(U.ui.chapterChip).join("")+'</div>':'')+
    '<div class="stat-row">'+
     '<div class="stat"><b>'+paper.items.length+'</b><span>题目</span></div>'+
     '<div class="stat"><b>'+cov.coveredCount+'/'+cov.scopeCount+'</b><span>知识点覆盖</span></div>'+
     '<div class="stat"><b>'+paper.stats.objectivePoints+'</b><span>客观题分值</span></div>'+
     '<div class="stat"><b>'+paper.stats.subjectivePoints+'</b><span>主观题分值（自评）</span></div>'+
     '<div class="stat"><b>'+(bp.durationMin?bp.durationMin+" 分钟":"不限时")+'</b><span>考试时长</span></div>'+
    '</div>'+gapHtml+
    (paper.warnings.length?'<div class="note warn"><b>生成提示</b><ul class="bullets">'+
      paper.warnings.map(function(w){return '<li>'+esc(w)+'</li>'}).join("")+'</ul></div>':'')+
   '</section>'+

   '<section class="bp-sec"><h2>题型权重</h2>'+
    '<table class="bp-table"><thead><tr><th>题型</th><th class="num">蓝图权重</th><th class="num">目标题数</th><th class="num">实际题数</th></tr></thead>'+
    '<tbody>'+typeRows+'</tbody></table>'+
    '<p class="hint">权重用于在「每个知识点至少 1 题」的前提下贴近题型分布；实际题数如实列出。</p></section>'+

   '<section class="bp-sec"><h2>生成规则</h2><ul class="bullets">'+
    '<li>'+(bp.mode==="all"?"使用范围内<b>全部</b>已审核题目，不抽取、不截断。":"按「每个知识点至少 1 题」生成；同一蓝图与同一题库生成结果固定，可复现。")+'</li>'+
    '<li>REVIEW 题不进入任何试卷。</li>'+
    '<li>考试过程中不显示对错，提交后统一判分。</li>'+
    '<li>客观题由系统判分：单选与判断精确匹配，多选严格全选。</li>'+
    '<li>主观题只提供参考答案与评分量表，分数由你对照量表自评，系统不产出机器分数。</li>'+
    '<li>作答进度自动保存在本机；未提交前不会记为成绩。</li>'+
   '</ul></section>'+

   '<div class="btn-row">'+
    (act?'<button type="button" class="btn" id="startNew">放弃未完成的考试并开始本卷</button>':
     '<button type="button" class="btn" id="startNew">生成试卷并开始'+'</button>')+
    '<a class="btn ghost" href="#/exam">返回考试中心</a></div>'+
   '</div>';

  on($("#startNew"),"click",function(){
    if(act&&!window.confirm("你有一次未完成的考试。开始本卷会放弃那次作答，且不会记为成绩。确定继续？"))return;
    paper.startedAt=U.now();
    setActive(paper);
    location.hash="#/exam/run";
  });
}

/* ── 答题页 ── */
var timer=null;
function stopTimer(){if(timer){clearInterval(timer);timer=null}}
function run(root){
  var p=active();
  if(!p){
    root.innerHTML='<div class="page">'+U.pageHead("NO ACTIVE EXAM","没有进行中的考试","考试记录里只有已提交的试卷。")+
      '<div class="btn-row"><a class="btn" href="#/exam">返回考试中心</a></div></div>';
    return;
  }
  if(!p.startedAt)p.startedAt=U.now();
  draw(root,p);
}
function draw(root,p){
  stopTimer();
  var q=PLL.QUESTIONS_BY_ID[p.items[p.cursor].qid];
  var n=p.items.length;
  var answeredCount=p.items.filter(function(it){return hasAnswer(p.answers[it.qid])}).length;
  var flaggedCount=p.items.filter(function(it){return p.flags[it.qid]}).length;
  var subj=isSubjective(q);

  var body="";
  if(q.type==="truefalse"){
    body='<div class="opts" id="opts">'+
      '<button type="button" class="opt" data-opt="true"><span class="key">T</span><span>正确 / TRUE</span></button>'+
      '<button type="button" class="opt" data-opt="false"><span class="key">F</span><span>错误 / FALSE</span></button></div>';
  }else if(q.type==="single"||q.type==="multiple"){
    body='<div class="opts" id="opts">'+q.options.map(function(o,i){
      return '<button type="button" class="opt" data-opt="'+String.fromCharCode(65+i)+'">'+
        '<span class="key">'+String.fromCharCode(65+i)+'</span><span>'+esc(o.replace(/^[A-E][\.、]\s*/,""))+'</span></button>';
    }).join("")+'</div>'+(q.type==="multiple"?'<p class="q-hint">多选题：严格全选判定，漏选或错选均不得分。</p>':'');
  }else{
    body='<label class="q-label" for="answerText">你的作答</label>'+
      '<textarea class="answer-area" id="answerText" placeholder="用自己的语言作答。提交后可在成绩报告里对照参考答案与评分量表自评。"></textarea>';
  }
  var material="";
  if(q.materialImage){
    material+='<figure class="q-fig"><img src="'+esc(q.materialImage.src)+'" alt="'+esc(q.materialImage.alt||"案例材料图片")+'" loading="lazy" decoding="async">'+
      '<figcaption>'+esc(q.materialImage.caption||"")+'</figcaption></figure>';
  }
  if(q.material)material+='<div class="q-material"><b>案例材料</b><p>'+esc(q.material)+'</p></div>';

  var nav=p.items.map(function(it,i){
    var st=hasAnswer(p.answers[it.qid])?" is-answered":"";
    var fl=p.flags[it.qid]?" is-flagged":"";
    return '<button type="button" class="nav-no'+st+fl+(i===p.cursor?" is-current":"")+'" data-i="'+i+'" '+
      'aria-label="第 '+(i+1)+' 题'+(hasAnswer(p.answers[it.qid])?"，已作答":"，未作答")+(p.flags[it.qid]?"，已标记待检查":"")+'">'+(i+1)+'</button>';
  }).join("");

  root.innerHTML='<div class="page exam-run">'+
   '<div class="exam-bar">'+
    '<div class="exam-bar-main"><b>'+esc(p.title)+'</b>'+
     '<span class="hint">第 '+(p.cursor+1)+' / '+n+' 题 · 已作答 '+answeredCount+' · 待检查 '+flaggedCount+'</span></div>'+
    '<div class="exam-bar-side"><span class="exam-timer" id="timer">--:--</span>'+
     '<button type="button" class="btn small" id="toCheck">提交试卷</button></div>'+
   '</div>'+

   '<div class="exam-body">'+
    '<div class="exam-q">'+
     '<div class="q-top"><span class="tag">'+esc(TYPE_ZH[q.type]||q.type)+'</span>'+
      '<span class="tag">'+esc(q.chapter)+'</span>'+
      '<span class="tag">'+(subj?"主观题 · 自评":("客观题 · "+p.items[p.cursor].points+" 分"))+'</span>'+
      (p.flags[q.id]?'<span class="tag review">已标记待检查</span>':'')+'</div>'+
     '<div class="q-card">'+material+
      '<div class="q-text">'+esc(q.question_original)+'</div>'+body+
      '<div class="q-actions">'+
       '<button type="button" class="btn ghost" id="prevBtn"'+(p.cursor===0?" disabled":"")+'>上一题</button>'+
       '<button type="button" class="btn ghost" id="flagBtn">'+(p.flags[q.id]?"取消标记":"标记待检查")+'</button>'+
       '<button type="button" class="btn" id="nextBtn"'+(p.cursor===n-1?" disabled":"")+'>下一题</button>'+
      '</div></div>'+
    '</div>'+
    '<aside class="exam-nav"><h2>题卡</h2><div class="nav-grid">'+nav+'</div>'+
     '<p class="hint">深色为已作答，描边为已标记待检查。作答自动保存，可随时离开后继续。</p></aside>'+
   '</div></div>';

  /* 还原当前题作答 */
  var cur=p.answers[q.id];
  if(q.type==="multiple"){
    (Array.isArray(cur)?cur:[]).forEach(function(v){
      var b=$('[data-opt="'+v+'"]');if(b)b.setAttribute("aria-pressed","true");
    });
  }else if(q.type==="single"||q.type==="truefalse"){
    if(hasAnswer(cur)){var b2=$('[data-opt="'+String(cur)+'"]');if(b2)b2.setAttribute("aria-pressed","true")}
  }else{
    var ta=$("#answerText");if(ta&&hasAnswer(cur))ta.value=String(cur);
  }

  function save(){setActive(p)}
  function go(i){if(i<0||i>=n)return;p.cursor=i;save();draw(root,p)}

  $$("[data-opt]").forEach(function(b){on(b,"click",function(){
    var v=b.dataset.opt;
    if(q.type==="multiple"){
      var arr=Array.isArray(p.answers[q.id])?p.answers[q.id].slice():[];
      var i=arr.indexOf(v);if(i>=0)arr.splice(i,1);else arr.push(v);
      p.answers[q.id]=arr.sort();
      b.setAttribute("aria-pressed",String(arr.indexOf(v)>=0));
    }else{
      p.answers[q.id]=q.type==="truefalse"?(v==="true"):v;
      $$("[data-opt]").forEach(function(x){x.setAttribute("aria-pressed",String(x===b))});
    }
    save();
    updateNavState();
  })});
  var taEl=$("#answerText");
  if(taEl)on(taEl,"input",function(){p.answers[q.id]=taEl.value;save();updateNavState()});

  function updateNavState(){
    var btns=$$(".nav-no");
    p.items.forEach(function(it,i){
      var b=btns[i];if(!b)return;
      b.classList.toggle("is-answered",hasAnswer(p.answers[it.qid]));
      b.classList.toggle("is-flagged",!!p.flags[it.qid]);
      b.setAttribute("aria-label","第 "+(i+1)+" 题"+(hasAnswer(p.answers[it.qid])?"，已作答":"，未作答")+(p.flags[it.qid]?"，已标记待检查":""));
    });
    var ac=p.items.filter(function(it){return hasAnswer(p.answers[it.qid])}).length;
    var fc=p.items.filter(function(it){return p.flags[it.qid]}).length;
    var hint=$(".exam-bar-main .hint");
    if(hint)hint.textContent="第 "+(p.cursor+1)+" / "+n+" 题 · 已作答 "+ac+" · 待检查 "+fc;
  }

  on($("#prevBtn"),"click",function(){go(p.cursor-1)});
  on($("#nextBtn"),"click",function(){go(p.cursor+1)});
  on($("#flagBtn"),"click",function(){
    if(p.flags[q.id])delete p.flags[q.id];else p.flags[q.id]=true;
    save();draw(root,p);
  });
  $$(".nav-no").forEach(function(b){on(b,"click",function(){go(Number(b.dataset.i))})});
  on($("#toCheck"),"click",function(){save();location.hash="#/exam/check"});

  /* 计时：超时只提示，不强制交卷，避免考生丢失作答 */
  var tEl=$("#timer");
  function tick(){
    if(!tEl||!tEl.isConnected){stopTimer();return}
    var elapsed=U.now()-p.startedAt;
    if(p.durationMin){
      var left=p.durationMin*60000-elapsed;
      tEl.textContent=fmtTime(left);
      tEl.classList.toggle("is-over",left<0);
      tEl.setAttribute("aria-label",left<0?"已超出考试时间":"剩余时间 "+fmtTime(left));
    }else{
      tEl.textContent=fmtTime(elapsed);
      tEl.setAttribute("aria-label","已用时间 "+fmtTime(elapsed));
    }
  }
  tick();timer=setInterval(tick,1000);
}

/* ── 提交前检查 ── */
function check(root){
  var p=active();
  if(!p){location.hash="#/exam";return}
  var unanswered=p.items.filter(function(it){return !hasAnswer(p.answers[it.qid])});
  var flagged=p.items.filter(function(it){return p.flags[it.qid]});
  var subjEmpty=p.items.filter(function(it){
    var q=PLL.QUESTIONS_BY_ID[it.qid];
    return q&&isSubjective(q)&&!hasAnswer(p.answers[it.qid]);
  });
  function listOf(arr){
    if(!arr.length)return '<p class="hint">无</p>';
    return '<div class="nav-grid">'+arr.map(function(it){
      return '<button type="button" class="nav-no" data-i="'+p.items.indexOf(it)+'">'+(p.items.indexOf(it)+1)+'</button>';
    }).join("")+'</div>';
  }
  root.innerHTML='<div class="page exam-check">'+
   '<div class="lab-top">'+U.ui.backLink("#/exam/run","返回继续作答")+'</div>'+
   U.pageHead("SUBMIT CHECK","提交前检查",p.title+" · 共 "+p.items.length+" 题")+
   '<div class="stat-row">'+
    '<div class="stat"><b>'+(p.items.length-unanswered.length)+'/'+p.items.length+'</b><span>已作答</span></div>'+
    '<div class="stat"><b>'+unanswered.length+'</b><span>未作答</span></div>'+
    '<div class="stat"><b>'+flagged.length+'</b><span>标记待检查</span></div>'+
    '<div class="stat"><b>'+subjEmpty.length+'</b><span>主观题未写</span></div>'+
   '</div>'+
   '<section class="bp-sec"><h2>未作答</h2>'+listOf(unanswered)+'</section>'+
   '<section class="bp-sec"><h2>标记待检查</h2>'+listOf(flagged)+'</section>'+
   '<section class="bp-sec"><h2>主观题未写</h2>'+listOf(subjEmpty)+
    '<p class="hint">主观题不写也能提交，但成绩报告里该题只会显示「未作答」，不会自动给分。</p></section>'+
   '<div class="note warn"><b>提交后不可修改</b><p>提交后本卷作答会被锁定并写入考试记录。未提交的考试不会记为成绩。</p></div>'+
   '<div class="btn-row"><button type="button" class="btn" id="submitBtn">确认提交'+PLL.icon("check")+'</button>'+
    '<a class="btn ghost" href="#/exam/run">返回继续作答</a></div></div>';

  $$(".nav-no").forEach(function(b){on(b,"click",function(){
    p.cursor=Number(b.dataset.i);setActive(p);location.hash="#/exam/run";
  })});
  on($("#submitBtn"),"click",function(){
    if(unanswered.length&&!window.confirm("还有 "+unanswered.length+" 题未作答，未作答题目按 0 分计。确定提交？"))return;
    var rec=submit(p);
    clearActive();
    location.hash="#/exam/report?rid="+encodeURIComponent(rec.id);
  });
}

/* ── 判分与记录 ── */
function submit(p){
  var byCh={},byKp={},wrong=[],objTotal=0,objEarned=0,objCount=0,objCorrect=0,objAnswered=0;
  var subjTotal=0,subjAnswered=0;
  p.items.forEach(function(it){
    var q=PLL.QUESTIONS_BY_ID[it.qid];if(!q)return;
    var subj=isSubjective(q),ans=p.answers[it.qid],has=hasAnswer(ans);
    var correct=null;
    if(!subj){
      objCount++;objTotal+=it.points;
      if(has){objAnswered++;correct=eq(ans,q.answer);if(correct){objEarned+=it.points;objCorrect++}else wrong.push(it.qid)}
      else wrong.push(it.qid);
    }else{
      subjTotal+=it.points;if(has)subjAnswered++;
    }
    var ch=byCh[q.chapter]||(byCh[q.chapter]={chapter:q.chapter,total:0,objTotal:0,objCorrect:0,objAnswered:0,subjTotal:0,subjAnswered:0});
    ch.total++;
    if(!subj){ch.objTotal++;if(has){ch.objAnswered++;if(correct)ch.objCorrect++}}
    else{ch.subjTotal++;if(has)ch.subjAnswered++}
    (q.kps||[]).forEach(function(id){
      var k=byKp[id]||(byKp[id]={kpid:id,total:0,objTotal:0,objCorrect:0,objAnswered:0,subjTotal:0,subjAnswered:0});
      k.total++;
      if(!subj){k.objTotal++;if(has){k.objAnswered++;if(correct)k.objCorrect++}}
      else{k.subjTotal++;if(has)k.subjAnswered++}
    });
  });
  var submittedAt=U.now();
  var rec={
    id:"er-"+submittedAt.toString(36)+"-"+Math.floor(Math.random()*46656).toString(36),
    schema:1,status:"submitted",
    paperId:p.id,blueprintId:p.blueprintId,blueprintVersion:p.blueprintVersion,
    kind:p.kind,mode:p.mode,title:p.title,en:p.en,
    startedAt:p.startedAt||p.createdAt,submittedAt:submittedAt,
    durationSec:Math.max(0,Math.round((submittedAt-(p.startedAt||p.createdAt))/1000)),
    durationMin:p.durationMin,
    items:p.items,answers:p.answers,flags:p.flags,
    coverage:p.coverage,warnings:p.warnings,
    objective:{total:objTotal,earned:objEarned,count:objCount,answered:objAnswered,correct:objCorrect},
    subjective:{total:subjTotal,answered:subjAnswered,selfAssess:{}},
    byChapter:Object.keys(byCh).sort().map(function(k){return byCh[k]}),
    byKp:Object.keys(byKp).sort().map(function(k){return byKp[k]}),
    wrong:wrong,
    selfAssess:{}
  };
  PLL.store.push("exam.records",rec,100);
  return rec;
}
function findRecord(rid){
  var rs=records();for(var i=0;i<rs.length;i++)if(rs[i].id===rid)return rs[i];
  return null;
}
function kpLevel(k){
  if(!k.objTotal)return {key:"subj",zh:"仅主观题",rate:null};
  if(!k.objAnswered)return {key:"none",zh:"未作答",rate:null};
  var rate=k.objCorrect/k.objTotal;
  if(rate>=0.8)return {key:"good",zh:"掌握",rate:rate};
  if(rate>=0.6)return {key:"mid",zh:"基本掌握",rate:rate};
  return {key:"weak",zh:"薄弱",rate:rate};
}

/* ── 成绩报告 ── */
function report(root,r){
  var rec=findRecord(r.query.rid||"");
  if(!rec){
    root.innerHTML='<div class="page">'+U.pageHead("NOT FOUND","找不到这份成绩记录","只有已提交的考试才会生成成绩报告。")+
      '<div class="btn-row"><a class="btn" href="#/exam/records">查看考试记录</a></div></div>';
    return;
  }
  var o=rec.objective,s=rec.subjective;
  var selfPts=0,selfCount=0;
  Object.keys(rec.selfAssess||{}).forEach(function(qid){selfPts+=Number(rec.selfAssess[qid].points)||0;selfCount++});
  var objRate=o.total?Math.round(o.earned/o.total*100):null;

  var chRows=rec.byChapter.map(function(c){
    var rate=c.objTotal?Math.round(c.objCorrect/c.objTotal*100):null;
    var k=PLL.knowledgeById(c.chapter);
    return '<tr><td><span class="mono">'+esc(c.chapter)+'</span> '+esc(k?k.title:"")+'</td>'+
      '<td class="num">'+c.total+'</td>'+
      '<td class="num">'+(c.objTotal?c.objCorrect+" / "+c.objTotal:"—")+'</td>'+
      '<td class="num">'+(rate==null?"—":rate+"%")+'</td>'+
      '<td class="num">'+(c.subjTotal?c.subjAnswered+" / "+c.subjTotal+" 已写":"—")+'</td></tr>';
  }).join("");

  var kpRows=rec.byKp.map(function(k){
    var lv=kpLevel(k),p=PLL.kpById(k.kpid);
    return '<tr><td><span class="mono">'+esc(k.kpid)+'</span> '+esc(p?p.title:"")+'</td>'+
      '<td class="num">'+k.total+'</td>'+
      '<td class="num">'+(k.objTotal?k.objCorrect+" / "+k.objTotal:"—")+'</td>'+
      '<td><span class="tag '+(lv.key==="weak"?"review":lv.key==="good"?"verified":lv.key==="mid"?"corrected":"")+'">'+lv.zh+'</span></td></tr>';
  }).join("");

  var weak=rec.byKp.filter(function(k){return kpLevel(k).key==="weak"}).sort(function(a,b){
    return (a.objCorrect/a.objTotal)-(b.objCorrect/b.objTotal);
  });
  var advice=[];
  weak.slice(0,6).forEach(function(k){
    var p=PLL.kpById(k.kpid);
    advice.push('<li><span class="mono">'+esc(k.kpid)+'</span> '+esc(p?p.title:"")+
      '（客观题 '+k.objCorrect+"/"+k.objTotal+'） · <a href="#/learn/'+esc(p?p.chapter:"")+'">回到章节</a> · '+
      '<a href="#/exam/intro?bp=kp:'+esc(k.kpid)+'">该知识点练习</a></li>');
  });
  if(!advice.length){
    advice.push('<li>本卷没有明显薄弱的知识点。可以提高难度：重做本卷，或直接做综合模拟考试。</li>');
  }
  if(rec.coverage.missingKps&&rec.coverage.missingKps.length){
    advice.push('<li>题库缺口：'+rec.coverage.missingKps.length+' 个知识点在本卷无题，报告不把它们计入掌握情况。</li>');
  }

  var wrongHtml=rec.wrong.length?rec.wrong.map(function(qid){
    var q=PLL.QUESTIONS_BY_ID[qid];if(!q)return "";
    var it=rec.items.filter(function(x){return x.qid===qid})[0];
    return '<div class="wrong-item"><div class="wrong-main">'+
      '<span class="wrong-q">'+esc(q.question_original.slice(0,120))+(q.question_original.length>120?"…":"")+'</span>'+
      '<span class="wrong-meta"><span class="tag">'+esc(q.chapter)+'</span>'+
       '<span class="tag">'+esc(TYPE_ZH[q.type]||q.type)+'</span>'+
       (it?'<span class="tag">'+it.points+' 分</span>':'')+
       (rec.answers[qid]===undefined?'<span class="tag review">未作答</span>':'<span class="tag review">答错</span>')+'</span>'+
      '<span class="wrong-ans">你的作答：'+esc(fmtAnswer(q,rec.answers[qid]))+' · 正确答案：'+esc(correctText(q))+'</span>'+
      '<span class="wrong-exp">'+esc(q.explanation||"")+'</span></div>'+
      '<div class="wrong-actions"><a class="btn ghost small" href="#/learn/'+esc(q.chapter)+'">回链章节</a></div></div>';
  }).join(""):'<div class="note ok"><b>客观题全部答对</b><p>本卷没有错题。</p></div>';

  var subjItems=rec.items.filter(function(it){
    var q=PLL.QUESTIONS_BY_ID[it.qid];return q&&isSubjective(q);
  });
  var subjHtml=subjItems.length?subjItems.map(function(it){
    var q=PLL.QUESTIONS_BY_ID[it.qid],g=q.grading_rubric;
    var saved=rec.selfAssess[q.id];
    var ans=rec.answers[q.id];
    var total=g?g.criteria.reduce(function(a,c){return a+(Number(c.pts)||0)},0):0;
    return '<section class="subj-item"><div class="q-top"><span class="tag">'+esc(TYPE_ZH[q.type]||q.type)+'</span>'+
      '<span class="tag">'+esc(q.chapter)+'</span><span class="tag">'+it.points+' 分</span>'+
      (saved?'<span class="tag verified">已自评 '+saved.points+' / '+total+'</span>':'<span class="tag review">未自评</span>')+'</div>'+
      '<div class="q-text">'+esc(q.question_original)+'</div>'+
      '<div class="subj-ans"><b>你的作答</b><p>'+(hasAnswer(ans)?esc(String(ans)):'<em>未作答</em>')+'</p></div>'+
      (g?'<div class="kcard"><b>参考答案</b><p>'+esc(g.referenceAnswer)+'</p></div>'+
        '<div class="rubric">'+g.criteria.map(function(c,i){
          var on=saved&&saved.criteria&&saved.criteria[i];
          return '<label class="rubric-row"><span class="dim">'+esc(c.dim)+'</span><span class="pts">'+c.pts+' 分</span>'+
            '<span class="desc">'+esc(c.desc)+'</span>'+
            '<span class="rb-check"><input type="checkbox" data-crit="'+c.pts+'" data-qid="'+esc(q.id)+'" data-i="'+i+'"'+(on?" checked":"")+'> 达成</span></label>';
        }).join("")+'</div>'+
        '<p class="hint">'+esc(g.limitations||"")+'</p>'+
        '<div class="q-actions"><button type="button" class="btn ghost small" data-self="'+esc(q.id)+'">'+
        (saved?"更新自评":"记录自评")+'</button></div>':'')+
      '</section>';
  }).join(""):'<p class="hint">本卷没有主观题。</p>';

  root.innerHTML='<div class="page exam-report">'+
   '<div class="lab-top">'+U.ui.backLink("#/exam/records","考试记录")+'<span class="tag verified">已提交</span></div>'+
   U.pageHead("REPORT",rec.title+" · 成绩报告","提交时间 "+fmtDate(rec.submittedAt)+" · 用时 "+fmtTime(rec.durationSec*1000))+

   '<section class="bp-sec"><h2>总成绩</h2><div class="stat-row">'+
    '<div class="stat"><b>'+(objRate==null?"—":objRate+"%")+'</b><span>客观题得分率（系统判分）</span></div>'+
    '<div class="stat"><b>'+o.earned+' / '+o.total+'</b><span>客观题得分</span></div>'+
    '<div class="stat"><b>'+o.correct+' / '+o.count+'</b><span>客观题答对 / 总题数</span></div>'+
    '<div class="stat"><b>'+selfPts+' / '+s.total+'</b><span>主观题自评得分（'+selfCount+' / '+subjItems.length+' 题已自评）</span></div>'+
   '</div>'+
   '<p class="hint">总成绩只由系统判分的客观题构成；主观题分数是你对照量表的自评结果，两者不合并成一个数字。</p></section>'+

   '<section class="bp-sec"><h2>各章节表现</h2>'+
    '<table class="bp-table"><thead><tr><th>章节</th><th class="num">题数</th><th class="num">客观题答对</th><th class="num">正确率</th><th class="num">主观题</th></tr></thead>'+
    '<tbody>'+chRows+'</tbody></table></section>'+

   '<section class="bp-sec"><h2>知识点掌握情况</h2>'+
    '<table class="bp-table"><thead><tr><th>知识点</th><th class="num">题数</th><th class="num">客观题答对</th><th>掌握程度</th></tr></thead>'+
    '<tbody>'+kpRows+'</tbody></table>'+
    (rec.coverage.missingKps&&rec.coverage.missingKps.length
      ?'<div class="note warn"><b>未覆盖的知识点</b><p>本卷范围内有 '+rec.coverage.missingKps.length+' 个知识点没有可用题目，未计入上表：</p><ul class="bullets">'+
        rec.coverage.missingKps.map(function(id){var p=PLL.kpById(id);return '<li><span class="mono">'+esc(id)+'</span> '+esc(p?p.title:"")+'</li>'}).join("")+'</ul></div>'
      :'')+
   '</section>'+

   '<section class="bp-sec"><h2>错题</h2>'+wrongHtml+'</section>'+

   '<section class="bp-sec"><h2>主观题自评</h2>'+subjHtml+'</section>'+

   '<section class="bp-sec"><h2>复习建议</h2><ul class="bullets">'+advice.join("")+'</ul></section>'+

   '<section class="bp-sec"><h2>试卷记录</h2><dl class="rec-dl">'+
    '<dt>试卷 ID</dt><dd class="mono">'+esc(rec.paperId)+'</dd>'+
    '<dt>蓝图</dt><dd class="mono">'+esc(rec.blueprintId)+' · v'+esc(rec.blueprintVersion)+'</dd>'+
    '<dt>题目</dt><dd>'+rec.items.length+' 题 · 客观题 '+o.count+' · 主观题 '+subjItems.length+'</dd>'+
    '<dt>知识点覆盖</dt><dd>'+rec.coverage.coveredCount+' / '+rec.coverage.scopeCount+'</dd>'+
    '<dt>开始 / 提交</dt><dd>'+fmtDate(rec.startedAt)+' 至 '+fmtDate(rec.submittedAt)+'</dd>'+
    '<dt>用时</dt><dd>'+fmtTime(rec.durationSec*1000)+(rec.durationMin?'（限时 '+rec.durationMin+' 分钟）':'（不限时）')+'</dd>'+
    '<dt>题目清单</dt><dd class="mono rec-qids">'+esc(rec.items.map(function(it){return it.qid}).join(", "))+'</dd>'+
   '</dl></section>'+

   '<div class="btn-row">'+
    (rec.wrong.length?'<button type="button" class="btn" id="redoWrong">重做本卷错题（'+rec.wrong.length+' 题）</button>':'')+
    '<a class="btn ghost" href="#/exam/intro?bp='+encodeURIComponent(rec.blueprintId)+'">按同一蓝图重新生成</a>'+
    '<a class="btn ghost" href="#/exam">返回考试中心</a></div>'+
   '</div>';

  $$("[data-self]").forEach(function(b){on(b,"click",function(){
    var qid=b.dataset.self;
    var checks=$$('[data-qid="'+qid+'"]');
    var pts=checks.reduce(function(a,c){return a+(c.checked?(Number(c.dataset.crit)||0):0)},0);
    var crit=checks.map(function(c){return c.checked});
    rec.selfAssess=rec.selfAssess||{};
    rec.selfAssess[qid]={points:pts,criteria:crit,ts:U.now()};
    var rs=records();
    for(var i=0;i<rs.length;i++)if(rs[i].id===rec.id){rs[i]=rec;break}
    PLL.store.set("exam.records",rs);
    U.ui.toast("自评已记入这份成绩记录");
    report(root,r);
  })});
  on($("#redoWrong"),"click",function(){
    location.hash="#/exam/intro?bp="+encodeURIComponent("qids:"+rec.wrong.join(","));
  });
}

/* ── 考试记录 ── */
function recordsPage(root){
  var rs=records().slice().reverse();
  var act=active();
  root.innerHTML='<div class="page exam-records">'+
   '<div class="lab-top">'+U.ui.backLink("#/exam","考试中心")+'</div>'+
   U.pageHead("RECORDS","考试记录",rs.length+" 份已提交试卷"+
     (act?" · 另有 1 份未完成的考试（不计入记录）":""))+
   (act?'<div class="note warn"><b>有未完成的考试</b><p>'+esc(act.title)+' · 已作答 '+
     Object.keys(act.answers||{}).filter(function(id){return hasAnswer(act.answers[id])}).length+' / '+act.items.length+
     ' 题。未提交前不会生成成绩记录。<a href="#/exam/run">继续考试</a></p></div>':'')+
   (rs.length?'<div class="rec-list">'+rs.map(function(x){
      var o=x.objective||{earned:0,total:0,count:0,correct:0};
      var rate=o.total?Math.round(o.earned/o.total*100):null;
      var selfPts=0;Object.keys(x.selfAssess||{}).forEach(function(qid){selfPts+=Number(x.selfAssess[qid].points)||0});
      return '<div class="rec-item"><div class="rec-main">'+
        '<b>'+esc(x.title)+'</b>'+
        '<span class="hint">'+fmtDate(x.submittedAt)+' · 用时 '+fmtTime((x.durationSec||0)*1000)+'</span>'+
        '<span class="rec-meta"><span class="tag verified">已提交</span>'+
         '<span class="tag">'+x.items.length+' 题</span>'+
         '<span class="tag">客观题 '+(rate==null?"—":rate+"%")+'</span>'+
         (x.subjective&&x.subjective.total?'<span class="tag">主观题自评 '+selfPts+' / '+x.subjective.total+'</span>':'')+
         (x.coverage?'<span class="tag">知识点 '+x.coverage.coveredCount+'/'+x.coverage.scopeCount+'</span>':'')+
        '</span></div>'+
       '<div class="rec-actions"><a class="btn small" href="#/exam/report?rid='+encodeURIComponent(x.id)+'">查看报告</a>'+
        '<a class="btn ghost small" href="#/exam/intro?bp='+encodeURIComponent(x.blueprintId)+'">重新练习</a></div></div>';
    }).join("")+'</div>':'<div class="note">还没有已提交的考试记录。</div>')+
   '</div>';
}

/* ── 错题复习：合并考试错题与练习错题 ── */
function wrongPage(root){
  var rs=records();
  var map={};
  rs.forEach(function(x){
    (x.wrong||[]).forEach(function(qid){
      var q=PLL.QUESTIONS_BY_ID[qid];if(!q)return;
      var e=map[qid]||(map[qid]={qid:qid,exam:0,lastTs:0});
      e.exam++;e.lastTs=Math.max(e.lastTs,x.submittedAt||0);
    });
  });
  var pw=PLL.store.get("practice.wrong")||[];
  pw.forEach(function(w){
    if(w.resolved)return;
    var q=PLL.QUESTIONS_BY_ID[w.qid];if(!q)return;
    var e=map[w.qid]||(map[w.qid]={qid:w.qid,exam:0,lastTs:0});
    e.practice=w.count||1;e.lastTs=Math.max(e.lastTs,w.lastTs||w.ts||0);
  });
  var list=Object.keys(map).map(function(k){return map[k]}).sort(function(a,b){return b.lastTs-a.lastTs});
  var pool=PLL.examPool();
  var usable=list.filter(function(e){return pool.some(function(q){return q.id===e.qid})});

  root.innerHTML='<div class="page exam-wrong">'+
   '<div class="lab-top">'+U.ui.backLink("#/exam","考试中心")+'</div>'+
   U.pageHead("WRONG REVIEW","错题复习",list.length+" 道错题 · 其中 "+usable.length+" 道可重做")+
   (usable.length?'<div class="btn-row"><button type="button" class="btn" id="redoAll">重做全部可重做错题（'+usable.length+' 题）'+'</button></div>':'')+
   (list.length?'<div class="wrong-list">'+list.map(function(e){
      var q=PLL.QUESTIONS_BY_ID[e.qid];
      var can=usable.some(function(u){return u.qid===e.qid});
      return '<div class="wrong-item"><div class="wrong-main">'+
       '<span class="wrong-q">'+esc(q.question_original.slice(0,120))+(q.question_original.length>120?"…":"")+'</span>'+
       '<span class="wrong-meta"><span class="tag">'+esc(q.chapter)+'</span>'+
        '<span class="tag">'+esc(TYPE_ZH[q.type]||q.type)+'</span>'+
        (e.exam?'<span class="tag review">考试错 '+e.exam+' 次</span>':'')+
        (e.practice?'<span class="tag review">练习错 '+e.practice+' 次</span>':'')+
        (e.lastTs?'<span class="hint">最近 '+new Date(e.lastTs).toLocaleDateString("zh-CN")+'</span>':'')+
        (can?'':'<span class="tag">REVIEW 题 · 不可重做</span>')+'</span></div>'+
       '<div class="wrong-actions"><a class="btn ghost small" href="#/learn/'+esc(q.chapter)+'">回链章节</a>'+
        (can?'<a class="btn small" href="#/exam/intro?bp='+encodeURIComponent("qids:"+e.qid)+'">重做</a>':'')+'</div></div>';
    }).join("")+'</div>':'<div class="note">还没有错题。考试或练习中答错的客观题会自动记入这里。</div>')+
   '</div>';
  on($("#redoAll"),"click",function(){
    location.hash="#/exam/intro?bp="+encodeURIComponent("qids:"+usable.map(function(e){return e.qid}).join(","));
  });
}

function render(root,r){
  var sub=r.path.split("/")[1];
  stopTimer();
  if(sub==="intro")return intro(root,r);
  if(sub==="run")return run(root);
  if(sub==="check")return check(root);
  if(sub==="report")return report(root,r);
  if(sub==="records")return recordsPage(root);
  if(sub==="wrong")return wrongPage(root);
  hub(root);
}
PLL.Exam={
  render:render,
  generate:generate,
  resolve:resolve,
  isSubjective:isSubjective,
  pointsOf:pointsOf,
  submit:submit,
  active:active,
  records:records
};
}());
