/* PRACTICE：六种题型、客观题自动判分、主观题对照量表自评、错题、历史、进度
   纪律：主观题不做关键词命中提示，不伪装语义阅卷；提交后锁定答案，不重复记录。 */
window.PLL = window.PLL || {};
(function(){
"use strict";
var U=PLL.util,esc=U.esc,$=U.$,$$=U.$$,on=U.on;
var TYPES=[
 {id:"single",zh:"单选题",en:"SINGLE",hint:"只有一个正确答案"},
 {id:"multiple",zh:"多选题",en:"MULTIPLE",hint:"严格全选判定，错选漏选均不得分"},
 {id:"truefalse",zh:"判断题",en:"TRUE / FALSE",hint:"判断陈述是否成立"},
 {id:"definition",zh:"名词解释",en:"DEFINITION",hint:"参考答案 + 评分量表 + 自评"},
 {id:"short",zh:"简述题",en:"SHORT ANSWER",hint:"分项评分标准 + 自评"},
 {id:"case",zh:"案例分析",en:"CASE ANALYSIS",hint:"多维度评价标准，允许多种有依据的路径"}
];
var TYPE_BY={};TYPES.forEach(function(t){TYPE_BY[t.id]=t});
function isSubjective(q){return q.type==="definition"||q.type==="short"||q.type==="case"}
function pool(){return PLL.QUESTIONS.filter(function(q){return q.status==="VERIFIED"||q.status==="CORRECTED"})}
function byChapter(ch){return PLL.QUESTIONS.filter(function(q){return q.chapter===ch||q.knowledge_points.indexOf(ch)>=0})}
function shuffle(a){var b=a.slice();for(var i=b.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1));var t=b[i];b[i]=b[j];b[j]=t}return b}
function makeList(opt){
  var src=opt.qids?opt.qids.map(function(id){return PLL.QUESTIONS_BY_ID[id]}).filter(Boolean):(opt.review===true?PLL.QUESTIONS.slice():pool());
  if(opt.review===false)src=src.filter(function(q){return q.status==="VERIFIED"||q.status==="CORRECTED"});
  if(opt.type)src=src.filter(function(q){return q.type===opt.type});
  if(opt.chapter)src=src.filter(function(q){return q.chapter===opt.chapter||q.knowledge_points.indexOf(opt.chapter)>=0});
  if(opt.random!==false)src=shuffle(src);
  return src.slice(0,opt.size||10);
}
function goSession(opt){
  var list=makeList(opt);
  if(!list.length){U.ui.toast("当前条件下没有可练习的题目");return}
  location.hash="#/practice/session?q="+list.map(function(q){return q.id}).join(",")+"&mode="+encodeURIComponent(opt.mode||"random");
}

/* ── 练习考核（统一模块首页） ──
   练习与考试同属一个模块：练习是抽题训练，不计入考试成绩；
   完整覆盖的章节考试、专项考试与综合模拟考试在考试中心（#/exam）。 */
function index(root,r){
  var p=PLL.progress();
  var ch=r.query.chapter||"";
  var wrong=PLL.store.get("practice.wrong")||[];
  var hist=PLL.store.get("practice.history")||[];
  var openWrong=wrong.filter(function(w){return !w.resolved}).length;
  var reviewCount=PLL.QUESTIONS.filter(function(q){return q.status==="REVIEW"}).length;
  var extCount=PLL.QUESTIONS.filter(function(q){return q.origin==="extended"}).length;
  var origCount=PLL.QUESTIONS.filter(function(q){return q.origin==="original"}).length;
  var examRecs=PLL.store.get("exam.records")||[];

  root.innerHTML='<div class="page practice-index">'+
   U.pageHead("PRACTICE & EXAM","练习考核","练习是抽题训练，不计入考试成绩；考试按蓝图生成，覆盖范围如实报告。主观题由你对照评分量表自评。")+

   '<div class="prac-main">'+
    '<div class="prac-primary">'+
     '<a class="btn" href="#/exam">进入考试中心'+'</a>'+
     '<button type="button" class="btn ghost" id="startRandom">随机练习 10 题</button>'+
     '<span class="prac-note">随机练习不含存在争议的题，不计入考试成绩。</span></div>'+
    '<div class="prac-stats">'+
     '<div class="stat"><b>'+p.attempts+'</b><span>练习作答</span></div>'+
     '<div class="stat"><b>'+p.correct+'</b><span>客观题答对</span></div>'+
     '<div class="stat"><b>'+openWrong+'</b><span>待解决错题</span></div>'+
     '<div class="stat"><b>'+examRecs.length+'</b><span>已提交考试</span></div>'+
    '</div>'+
   '</div>'+

   (ch?'<div class="resume"><span><b>'+esc(ch)+'</b> '+esc((PLL.knowledgeById(ch)||{}).title||"")+' · 本章 '+byChapter(ch).length+' 题</span>'+
     '<span class="resume-actions"><button type="button" class="btn ghost small" id="quickCh">抽 10 题练习</button>'+
     '<a class="btn small" href="#/exam/intro?bp=chapter:'+esc(ch)+'">完整章节考试</a>'+
     '<a class="btn ghost small" href="#/learn/'+esc(ch)+'">回到章节</a></span></div>':'')+

   '<section class="prac-sec"><h2>按题型练习</h2><div class="type-list">'+
    TYPES.map(function(t){
      var all=PLL.QUESTIONS.filter(function(q){return q.type===t.id});
      var rv=all.filter(function(q){return q.status==="REVIEW"}).length;
      return '<button type="button" data-type="'+t.id+'"><b>'+t.zh+'</b><i>'+t.hint+'</i>'+
        '<span class="type-meta">'+all.length+' 题'+(rv?' · 含 '+rv+' 道 REVIEW':'')+'</span></button>';
    }).join("")+'</div></section>'+

   '<section class="prac-sec"><h2>按章节练习</h2>'+
    '<p class="sec-note">这里是抽题练习；<b>完整章节考试</b>在考试中心，使用该章全部已审核题目。</p>'+
    '<div class="chips">'+
    PLL.KNOWLEDGE.map(function(k){
      var n=byChapter(k.id).length;
      return '<a class="chip'+(n?'':' chip-empty')+'" href="#/practice?chapter='+k.id+'"><span class="mono">'+k.id+'</span>'+esc(k.title)+' · '+n+'</a>';
    }).join("")+'</div></section>'+

   '<section class="prac-sec"><h2>练习记录</h2><div class="chips">'+
    '<a class="chip" href="#/practice/wrong">'+PLL.icon("quiz")+'练习错题 '+wrong.length+'</a>'+
    '<a class="chip" href="#/practice/history">'+PLL.icon("book")+'练习历史 '+hist.length+'</a></div>'+
    '<p class="sec-note">考试记录与考试错题在考试中心查看。</p></section>'+

   '<section class="prac-sec prac-source"><h2>题库构成</h2>'+
    '<p>原始题库 <b>'+origCount+'</b> 题，逐字保留题干与选项顺序；扩展题 <b>'+extCount+'</b> 题，为补齐六种题型与薄弱章节由本项目编制，页面上以「扩展题」标注。</p>'+
    '<p>'+reviewCount+' 道题存在争议或多解，不进入随机练习与考试，页面单独标注。</p>'+
    '<p>每道题都关联到具体知识点（PHxx-Knn）。知识点体系与覆盖情况见 <a href="#/exam">考试中心</a>。</p></section>'+
   '</div>';

  on($("#startRandom"),"click",function(){goSession({mode:"random",size:10,review:false})});
  $$("[data-type]").forEach(function(b){on(b,"click",function(){goSession({mode:"type:"+b.dataset.type,type:b.dataset.type,size:10,review:true})})});
  on($("#quickCh"),"click",function(){goSession({mode:"chapter:"+ch,chapter:ch,size:10,review:true})});
}

/* ── 答题页 ── */
var session={list:[],i:0,answered:{},skipped:{},mode:"random"};
function sessionPage(root,r){
  var ids=(r.query.q||"").split(",").filter(Boolean);
  session.list=ids.map(function(id){return PLL.QUESTIONS_BY_ID[id]}).filter(Boolean);
  session.i=0;session.answered={};session.skipped={};session.mode=r.query.mode||"random";
  if(!session.list.length){
    root.innerHTML='<div class="page">'+U.pageHead("ERROR","题目无效","请从练习考核重新选择。")+U.ui.backLink("#/practice","返回练习中心")+'</div>';
    return;
  }
  draw(root);
}
function draw(root){
  var q=session.list[session.i],n=session.list.length;
  if(!q)return finish(root);
  var t=TYPE_BY[q.type]||TYPES[0];
  var originNote=q.origin==="extended"
    ?'<span class="origin-note">扩展题 · 非原始题库（本项目为补齐题型与薄弱章节而编制）</span>'
    :'<span class="origin-note">原始题库第 '+esc(q.original_id)+' 题 · 题干与选项逐字保留</span>';
  var body="";
  if(q.type==="truefalse"){
    body='<div class="opts" id="opts">'+
      '<button type="button" class="opt" data-opt="true" aria-pressed="false"><span class="key">T</span><span>正确 / TRUE</span></button>'+
      '<button type="button" class="opt" data-opt="false" aria-pressed="false"><span class="key">F</span><span>错误 / FALSE</span></button></div>';
  }else if(q.type==="single"||q.type==="multiple"){
    body='<div class="opts" id="opts">'+q.options.map(function(o,i){
      return '<button type="button" class="opt" data-opt="'+String.fromCharCode(65+i)+'" aria-pressed="false">'+
        '<span class="key">'+String.fromCharCode(65+i)+'</span><span>'+esc(o.replace(/^[A-E][\.、]\s*/,""))+'</span></button>';
    }).join("")+'</div>'+(q.type==="multiple"?'<p class="q-hint">多选题：严格全选判定，漏选或错选均不得分。</p>':'');
  }else{
    body='<label class="q-label" for="answerText">你的作答</label>'+
      '<textarea class="answer-area" id="answerText" placeholder="用自己的语言作答。提交后对照参考答案与评分量表自评。"></textarea>';
  }
  var revised=q.question_revised
    ?'<div class="note warn"><b>修订版题干（CORRECTED）</b><p>'+esc(q.question_revised)+'</p><p class="hint">上方是原始题干；修订版用于说明歧义如何消解，两者始终可区分。</p></div>'
    :"";
  var material="";
  if(q.materialImage){
    material+='<figure class="q-fig"><img src="'+esc(q.materialImage.src)+'" alt="'+esc(q.materialImage.alt||"案例材料图片")+'" loading="lazy" decoding="async">'+
      '<figcaption>'+esc(q.materialImage.caption||"")+'</figcaption></figure>';
  }
  if(q.material)material+='<div class="q-material"><b>案例材料</b><p>'+esc(q.material)+'</p></div>';

  root.innerHTML='<div class="page q-page">'+
   '<div class="q-top">'+U.ui.backLink("#/practice","练习考核")+
    '<span class="q-progress">第 '+(session.i+1)+' / '+n+' 题</span>'+
    '<span class="tag">'+esc(t.zh)+'</span>'+U.ui.statusTag(q.status)+'</div>'+
   (q.status==="REVIEW"?'<div class="note warn"><b>存在争议或多解</b><p>本题不进入随机练习与考试，可对照解析理解。</p></div>':'')+
   '<h1 class="q-title">'+esc(t.hint)+'</h1>'+
   '<div class="q-card">'+
    material+
    '<div class="q-text">'+esc(q.question_original)+'</div>'+originNote+revised+body+
    '<div class="q-actions">'+
     '<button type="button" class="btn" id="submitBtn">提交作答'+PLL.icon("check")+'</button>'+
     '<button type="button" class="btn ghost" id="skipBtn">跳过本题</button>'+
    '</div>'+
   '</div>'+
   '<div id="feedback"></div>'+
   '</div>';

  var chosen=(q.type==="multiple"?[]:null);
  $$("[data-opt]").forEach(function(b){on(b,"click",function(){
    if(session.answered[q.id]!==undefined)return;
    var v=b.dataset.opt;
    if(q.type==="multiple"){
      var i=chosen.indexOf(v);if(i>=0)chosen.splice(i,1);else chosen.push(v);
      b.setAttribute("aria-pressed",String(chosen.indexOf(v)>=0));
    }else{chosen=v;$$("[data-opt]").forEach(function(x){x.setAttribute("aria-pressed",String(x===b))})}
  })});
  on($("#submitBtn"),"click",function(){
    var ans=isSubjective(q)?(($("#answerText")||{}).value||""):(q.type==="multiple"?chosen.slice().sort():chosen);
    if(ans==null||(Array.isArray(ans)&&!ans.length)||ans===""){U.ui.toast("请先作答再提交");return}
    judge(root,q,ans);
  });
  on($("#skipBtn"),"click",function(){
    session.skipped[q.id]=true;
    session.i++;draw(root);
  });
}
function eq(a,b){
  if(Array.isArray(b)){var x=Array.isArray(a)?a.slice().sort():[];var y=b.slice().sort();return x.length===y.length&&x.every(function(v,i){return v===y[i]})}
  if(b===true||b===false)return String(a)===String(b);
  return a===b;
}
function judge(root,q,ans){
  /* 提交后锁定：同一题只记录一次 */
  if(session.answered[q.id]!==undefined)return;
  var subjective=isSubjective(q);
  var correct=subjective?null:eq(ans,q.answer);
  session.answered[q.id]=correct;

  $$("[data-opt]").forEach(function(b){
    var v=b.dataset.opt;
    b.disabled=true;
    if(q.type==="single"||q.type==="truefalse"){
      if(v===String(q.answer))b.classList.add("correct");
      else if(String(ans)===v)b.classList.add("wrong");
    }else if(q.type==="multiple"){
      if(q.answer.indexOf(v)>=0)b.classList.add("correct");
      else if((ans||[]).indexOf(v)>=0)b.classList.add("wrong");
    }
  });
  var sb=$("#submitBtn"),kb=$("#skipBtn"),ta=$("#answerText");
  if(sb){sb.disabled=true;sb.textContent="已提交";}
  if(kb)kb.hidden=true;
  if(ta)ta.readOnly=true;

  var answerText=q.answer===true?"正确 / TRUE":q.answer===false?"错误 / FALSE":Array.isArray(q.answer)?q.answer.join("、"):String(q.answer);
  var html='<div class="feedback'+(correct===false?" bad":"")+'">'+
   (subjective
     ?'<div class="verdict">'+PLL.icon("info")+'主观题 · 无自动判分，请对照评分量表自评</div>'
     :'<div class="verdict '+(correct?"ok":"no")+'">'+PLL.icon(correct?"check":"cross")+(correct?"回答正确":"回答错误")+'</div>')+
   (!subjective?'<p class="exp"><b>正确答案：</b>'+esc(answerText)+'</p>':'')+
   '<p class="exp">'+esc(q.explanation)+'</p>';
  if(q.perOptionExplanation&&q.perOptionExplanation.length){
    html+='<div class="per-opts">'+q.perOptionExplanation.map(function(x,i){
      return '<p class="per-opt"><b>'+String.fromCharCode(65+i)+'.</b> '+esc(x)+'</p>';
    }).join("")+'</div>';
  }
  if(q.correction_note)html+='<div class="note warn"><b>校订记录</b><p>'+esc(q.correction_note)+'</p></div>';
  if(q.reference_sources&&q.reference_sources.length){
    html+='<div class="q-sources"><b>事实核查依据</b>'+q.reference_sources.map(function(s){
      return '<a href="'+esc(s)+'" target="_blank" rel="noopener noreferrer">'+esc(s)+'</a>';
    }).join("")+'</div>';
  }
  html+='<div class="chips">'+q.knowledge_points.map(U.ui.chapterChip).join("")+'</div>';
  if(subjective)html+=rubricHtml(q,ans);
  html+='<div class="q-actions"><button type="button" class="btn" id="nextBtn">'+
    (session.i+1<session.list.length?"下一题":"查看本次总结")+'</button></div></div>';
  var fb=$("#feedback");
  fb.innerHTML=html;

  /* 记录 */
  PLL.store.push("practice.attempts",{qid:q.id,ts:U.now(),correct:correct,
    userAnswer:subjective?String(ans).slice(0,500):ans,mode:session.mode},400);
  if(correct===false){
    var wrong=PLL.store.get("practice.wrong")||[];
    var ex=wrong.filter(function(w){return w.qid===q.id})[0];
    if(ex){ex.count++;ex.lastTs=U.now();ex.resolved=false}
    else wrong.push({qid:q.id,ts:U.now(),count:1,lastTs:U.now(),resolved:false});
    PLL.store.set("practice.wrong",wrong);
  }else if(correct===true){
    var wr=PLL.store.get("practice.wrong")||[];
    wr.forEach(function(w){if(w.qid===q.id)w.resolved=true});
    PLL.store.set("practice.wrong",wr);
  }
  on($("#nextBtn"),"click",function(){session.i++;draw(root)});
  var rb=$("#recordSelf");
  on(rb,"click",function(){
    var checks=$$("[data-crit]").filter(function(c){return c.checked});
    var pts=checks.reduce(function(s,c){return s+Number(c.dataset.crit)},0);
    PLL.store.push("practice.selfAssess",{qid:q.id,ts:U.now(),scores:checks.map(function(c){return c.dataset.cr}),points:pts},200);
    rb.innerHTML=PLL.icon("check")+"已记录自评（"+pts+" 分，自评结果）";
    rb.disabled=true;
    U.ui.toast("自评已记入练习历史");
  });
  if(fb.scrollIntoView)fb.scrollIntoView({behavior:U.sb(),block:"nearest"});
}
function rubricHtml(q,ans){
  var g=q.grading_rubric;
  if(!g)return "";
  var total=g.criteria.reduce(function(s,c){return s+c.pts},0);
  return '<section class="rubric-wrap">'+
    '<h2>参考答案与评分量表</h2>'+
    '<div class="kcard"><p>'+esc(g.referenceAnswer)+'</p></div>'+
    '<div class="rubric">'+g.criteria.map(function(c){
      return '<label class="rubric-row"><span class="dim">'+esc(c.dim)+'</span>'+
       '<span class="pts">'+c.pts+' 分</span>'+
       '<span class="desc">'+esc(c.desc)+'</span>'+
       '<span class="rb-check"><input type="checkbox" data-crit="'+c.pts+'" data-cr="'+esc(c.dim)+'"> 达成</span></label>';
    }).join("")+'</div>'+
    '<p class="hint">勾选已达成项可记录一次自评（满分 '+total+' 分）。这是<b>你对照量表的自我评估</b>，不是机器阅卷：本项目没有语义评分模型，无法判断你的表述是否正确。</p>'+
    '<div class="rb-points"><b>核心知识点</b><ul class="bullets">'+
      g.keyPoints.map(function(k){return '<li>'+esc(k)+'</li>'}).join("")+'</ul></div>'+
    '<details class="fold"><summary>可接受的合理表达 / 其他分析路径</summary>'+
      '<div class="fold-body"><ul class="bullets">'+g.acceptableVariants.map(function(v){return '<li>'+esc(v)+'</li>'}).join("")+'</ul></div></details>'+
    '<p class="hint">'+esc(g.limitations)+'</p>'+
    '<div class="q-actions"><button type="button" class="btn ghost small" id="recordSelf">'+PLL.icon("check")+'记录本次自评</button></div>'+
   '</section>';
}
function finish(root){
  var total=session.list.length;
  var obj=session.list.filter(function(q){return !isSubjective(q)});
  var answeredObj=obj.filter(function(q){return session.answered[q.id]!==undefined});
  var right=obj.filter(function(q){return session.answered[q.id]===true}).length;
  var wrongIds=obj.filter(function(q){return session.answered[q.id]===false}).map(function(q){return q.id});
  var skipped=session.list.filter(function(q){return session.skipped[q.id]}).length;
  var subj=session.list.filter(isSubjective).length;

  PLL.store.push("practice.history",{
    mode:session.mode,ts:U.now(),total:total,correct:right,skipped:skipped,
    answered:Object.keys(session.answered).length,
    qids:session.list.map(function(q){return q.id}),
    wrongIds:wrongIds,
    selfAssess:(PLL.store.get("practice.selfAssess")||[]).filter(function(a){
      return session.list.some(function(q){return q.id===a.qid});
    }).map(function(a){return {qid:a.qid,points:a.points}})
  },100);

  root.innerHTML='<div class="page">'+
   U.pageHead("RESULT","本次练习","共 "+total+" 题，已作答 "+Object.keys(session.answered).length+" 题，跳过 "+skipped+" 题。")+
   '<div class="stat-row">'+
    '<div class="stat"><b>'+total+'</b><span>题目</span></div>'+
    '<div class="stat"><b>'+right+'/'+answeredObj.length+'</b><span>客观题答对（分母为已作答）</span></div>'+
    '<div class="stat"><b>'+wrongIds.length+'</b><span>本次错题</span></div>'+
    '<div class="stat"><b>'+subj+'</b><span>主观题（自评）</span></div>'+
   '</div>'+
   '<div class="btn-row">'+
    '<a class="btn" href="#/practice">返回练习考核</a>'+
    (wrongIds.length?'<a class="btn ghost" href="#/practice/session?q='+wrongIds.join(",")+'&mode=wrong">重做本次错题</a>':'')+
    '<a class="btn ghost" href="#/practice/history">查看练习历史</a>'+
   '</div></div>';
}

/* ── 错题 / 历史 ── */
function wrongPage(root){
  var w=PLL.store.get("practice.wrong")||[];
  var open=w.filter(function(x){return !x.resolved});
  root.innerHTML='<div class="page">'+U.pageHead("WRONG","错题记录",w.length+" 条，其中 "+open.length+" 条待解决")+
   U.ui.backLink("#/practice","练习中心")+
   (w.length?'<div class="wrong-list">'+w.map(function(x){
      var q=PLL.QUESTIONS_BY_ID[x.qid];if(!q)return "";
      return '<div class="wrong-item"><div class="wrong-main">'+
       '<span class="wrong-q">'+esc(q.question_original.slice(0,110))+(q.question_original.length>110?"…":"")+'</span>'+
       '<span class="wrong-meta"><span class="tag">'+esc(q.chapter)+'</span>'+
        '<span class="tag '+(x.resolved?"verified":"review")+'">'+(x.resolved?"已解决":"错 "+x.count+" 次")+'</span>'+
        (x.lastTs?'<span class="hint">最近 '+new Date(x.lastTs).toLocaleDateString("zh-CN")+'</span>':'')+'</span></div>'+
       '<div class="wrong-actions">'+
        '<a class="btn ghost small" href="#/learn/'+esc(q.chapter)+'">回链章节</a>'+
        '<a class="btn small" href="#/practice/session?q='+q.id+'&mode=wrong">重做</a></div></div>';
    }).join("")+'</div>'+
    '<div class="btn-row"><button type="button" class="btn ghost small" id="clearWrong">'+'清空已解决项</button></div>':
    '<div class="note">还没有错题记录。答错客观题后会自动记入这里。</div>')+'</div>';
  on($("#clearWrong"),"click",function(){
    var rest=(PLL.store.get("practice.wrong")||[]).filter(function(x){return !x.resolved});
    PLL.store.set("practice.wrong",rest);
    U.ui.toast("已清空已解决项");
    wrongPage(root);
  });
}
function historyPage(root){
  var h=(PLL.store.get("practice.history")||[]).slice().reverse();
  var sa=PLL.store.get("practice.selfAssess")||[];
  root.innerHTML='<div class="page">'+U.pageHead("HISTORY","练习历史",h.length+" 次会话 · 自评记录 "+sa.length+" 条")+
   U.ui.backLink("#/practice","练习中心")+
   (h.length?h.map(function(x){
      var d=new Date(x.ts);
      var qs=(x.qids||[]).map(function(id){return PLL.QUESTIONS_BY_ID[id]}).filter(Boolean);
      var names=qs.slice(0,8).map(function(q){return q.id}).join("、")+(qs.length>8?" 等 "+qs.length+" 题":"");
      var saLine=(x.selfAssess&&x.selfAssess.length)
        ?'<span class="hist-sa">自评 '+x.selfAssess.map(function(a){return a.qid+" "+a.points+" 分"}).join(" · ")+'</span>'
        :"";
      return '<div class="hist-item">'+
        '<div class="hist-main"><b>'+esc(modeLabel(x.mode))+'</b>'+
         '<span class="hint">'+d.toLocaleString("zh-CN")+'</span>'+
         '<span class="hist-q">题目：'+esc(names||"（未记录）")+'</span>'+saLine+'</div>'+
        '<div class="hist-stats"><span class="tag">'+x.total+' 题</span>'+
         '<span class="tag">作答 '+(x.answered!=null?x.answered:x.total-x.skipped)+'</span>'+
         '<span class="tag">答对 '+x.correct+'</span>'+
         (x.skipped?'<span class="tag">跳过 '+x.skipped+'</span>':'')+'</div>'+
       '</div>';
    }).join(""):'<div class="note">还没有练习记录。</div>')+
   (sa.length?'<section class="prac-sec"><h2>主观题自评记录</h2><div class="sa-list">'+sa.slice().reverse().slice(0,30).map(function(a){
      var q=PLL.QUESTIONS_BY_ID[a.qid];
      return '<div class="sa-item"><b>'+esc(a.qid)+'</b><span>'+esc(q?q.question_original.slice(0,60)+"…":"")+'</span>'+
       '<span class="tag">自评 '+(a.points!=null?a.points:"—")+' 分</span></div>';
    }).join("")+'</div><p class="hint">自评分数是你对照量表勾选的结果，不代表系统判分。</p></section>':'')+
   '</div>';
}
function modeLabel(m){
  if(!m)return "练习";
  if(m==="random")return "随机练习";
  if(m==="wrong")return "错题重做";
  if(m.indexOf("type:")===0)return "题型 · "+(TYPE_BY[m.slice(5)]||{}).zh;
  if(m.indexOf("chapter:")===0)return "章节 · "+m.slice(8);
  return m;
}
function render(root,r){
  var sub=r.path.split("/")[1];
  if(sub==="session")return sessionPage(root,r);
  if(sub==="wrong")return wrongPage(root);
  if(sub==="history")return historyPage(root);
  index(root,r);
}
PLL.Practice={render:render,types:TYPES,pool:pool};
}());
