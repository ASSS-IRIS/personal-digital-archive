/* 启动、首页（学习路径）、Credits & About、路由分发 */
window.PLL = window.PLL || {};
(function(){
"use strict";
var U=PLL.util,esc=U.esc,$=U.$,$$=U.$$,on=U.on;

/* ── 首页：学习路径式布局 ── */
function home(root){
  var p=PLL.progress();
  var read=PLL.store.get("text.readChapters")||{};
  var labsDone=PLL.store.get("labs.completed")||{};
  var recs=PLL.store.get("analysis.records")||[];
  var lastCh=PLL.store.get("text.lastChapter");
  var hist=PLL.store.get("practice.history")||[];
  var anyRecord=p.read>0||p.labs>0||recs.length>0||hist.length>0;

  /* 当前阶段：第一个未完成的阶段 */
  var current=null;
  PLL.PATHS.forEach(function(st){
    if(current)return;
    var undone=st.chapters.filter(function(id){return !read[id]});
    if(undone.length)current=st;
  });
  if(!current)current=PLL.PATHS[PLL.PATHS.length-1];

  var stageHtml=PLL.PATHS.map(function(st){
    var chs=st.chapters.map(function(id){
      var k=PLL.knowledgeById(id);
      if(!k)return "";
      var done=!!read[id];
      return '<li class="path-ch'+(done?" done":"")+'"><a href="#/learn/'+id+'">'+
        '<span class="path-ch-id">'+id+'</span>'+
        '<span class="path-ch-title">'+esc(k.title)+'</span>'+
        '<span class="path-ch-state">'+(done?PLL.icon("check")+"已学完":"未开始")+'</span></a></li>';
    }).join("");
    var labs=st.labs.map(function(lid){
      var l=PLL.LABS_BY_ID[lid];
      return l?'<a class="path-link" href="#/lab/'+lid+'">'+PLL.icon("eye")+esc(l.title)+(labsDone[lid]?" · 已完成":"")+'</a>':'';
    }).join("");
    var isCur=st.id===current.id;
    return '<section class="path-stage'+(isCur?" is-current":"")+'" id="'+st.id+'">'+
      '<div class="path-rail"><span class="path-no">'+esc(st.no)+'</span></div>'+
      '<div class="path-body">'+
       '<header class="path-head"><h2>'+esc(st.title)+'</h2><span class="path-en">'+esc(st.en)+'</span>'+
        (isCur?'<span class="path-badge">当前阶段</span>':'')+'</header>'+
       '<p class="path-goal">'+esc(st.goal)+'</p>'+
       (chs?'<ul class="path-chs">'+chs+'</ul>':'')+
       (labs?'<div class="path-links"><span class="path-links-label">视觉实验</span>'+labs+'</div>':'')+
       (st.analysisFocus?'<div class="path-links"><span class="path-links-label">图片分析</span>'+
         '<a class="path-link" href="#/analysis">'+PLL.icon("image")+esc(st.analysisFocus)+'</a></div>':'')+
       (st.note?'<p class="path-note">'+esc(st.note)+'</p>':'')+
       '<p class="path-outcome"><span>学完应能</span>'+esc(st.outcome)+'</p>'+
      '</div>'+
     '</section>';
  }).join("");

  root.innerHTML='<div class="page home-page">'+
   '<section class="hero">'+
    '<div class="hero-copy">'+
     '<p class="hero-motto">Learn to See. Learn to Photograph.</p>'+
     '<h1>摄影基础学习与<em>视觉分析实验室</em></h1>'+
     '<p class="hero-intro">这是一个摄影基础教育与视觉分析训练产品。它教你三件事：摄影的技术原理、怎么用眼睛看一张图片、以及怎么把判断说清楚。</p>'+
     '<p class="edu-badge"><span class="mono">EDUCATIONAL PURPOSE ONLY</span><span class="edu-sep">|</span><span>仅供学习与教学使用</span></p>'+
    '</div>'+
    '<figure class="hero-fig"><img src="assets/img/classics/muybridge-horse.jpg" alt="迈布里奇《运动中的马》（1878）连续摄影图版" width="1280" height="793">'+
     '<figcaption><span class="hero-plate">PLATE 01 · PUBLIC DOMAIN ARCHIVE</span>迈布里奇《运动中的马》· 1878 · 连续摄影与运动分解 · <a href="#/visual/classics">经典作品图库</a></figcaption></figure>'+
   '</section>'+

   '<section class="home-start">'+
    '<h2>'+(anyRecord?'继续学习':'从哪里开始')+'</h2>'+
    (anyRecord
      ? '<p class="start-text">已学完 <b>'+p.read+'</b>/'+p.totalChapters+' 章 · 完成 <b>'+p.labs+'</b>/'+p.totalLabs+' 个实验 · 图片分析 <b>'+recs.length+'</b> 条 · 练习 <b>'+hist.length+'</b> 次</p>'+
        '<div class="btn-row">'+
         (lastCh?'<a class="btn" href="#/learn/'+esc(lastCh)+'">继续 '+esc(lastCh)+' '+esc((PLL.knowledgeById(lastCh)||{}).title||"")+'</a>':'')+
         '<a class="btn ghost" href="#/visual">进入视觉学习</a>'+
         '<a class="btn ghost" href="#/practice">继续练习</a>'+
         '<a class="btn ghost" href="#/learn/overview">知识总览 · 复习</a>'+
        '</div>'
      : '<p class="start-text">建议从<b>阶段一</b>开始：先读 PH-03 相机与镜头基础，再做曝光实验，把三个参数的方向搞清楚，然后进入图片分析。</p>'+
        '<div class="btn-row">'+
         '<a class="btn" href="#/learn/PH-03">从 PH-03 开始'+'</a>'+
         '<a class="btn ghost" href="#/lab/exposure">直接做曝光实验</a>'+
         '<a class="btn ghost" href="#/analysis">分析一张自己的图</a>'+
         '<a class="btn ghost" href="#/learn/overview">知识总览 · 复习</a>'+
        '</div>')+
   '</section>'+

   '<section class="home-path">'+
    '<h2>学习路径</h2>'+
    '<p class="path-intro">十二个知识模块按五个阶段组织。阶段只是教学顺序，不改变任何知识内容本身。</p>'+
    stageHtml+
   '</section>'+

   '<section class="home-modules">'+
    '<h2>四个核心模块</h2>'+
    '<div class="mod-list">'+
     '<a class="mod-row" href="#/learn"><span class="mod-no">01</span><span class="mod-main"><b>知识学习</b><i>KNOWLEDGE</i></span><span class="mod-desc">PH-01 至 PH-12 十二章，系统知识与参数关系</span>'+'</a>'+
     '<a class="mod-row" href="#/visual"><span class="mod-no">02</span><span class="mod-main"><b>视觉学习</b><i>VISUAL</i></span><span class="mod-desc">相机教具 · 参数实验 · 图片分析</span>'+'</a>'+
     '<a class="mod-row" href="#/practice"><span class="mod-no">03</span><span class="mod-main"><b>练习考核</b><i>PRACTICE &amp; EXAM</i></span><span class="mod-desc">六种题型练习 · 章节 / 专项 / 综合模拟考试 · 成绩报告</span>'+'</a>'+
     '<a class="mod-row" href="#/works"><span class="mod-no">04</span><span class="mod-main"><b>作品赏析</b><i>WORKS</i></span><span class="mod-desc">经典摄影作品的分析范本</span>'+'</a>'+
    '</div>'+
   '</section>'+
   '</div>';
}

/* ── About ── */
function about(root){
  var reduce=PLL.store.get("settings.reduce")||false;
  var notice=PLL.store.notice();
  var assetCount=(PLL.ASSETS||[]).length;
  var verified=(PLL.ASSETS||[]).filter(function(a){return a.checkStatus==="VERIFIED"}).length;
  root.innerHTML='<div class="page about-page">'+U.pageHead("ABOUT","关于与版权","项目归属、设计参考、内容来源与使用声明。")+
   '<section class="about-block"><h2>项目介绍</h2>'+
    '<p>Photography Learning Lab｜摄影基础学习与视觉分析实验室 是 Ebi Personal Digital Archive 的独立数字实践作品，归入 <b>Digital Practice｜数字实践</b>，而非摄影栏目。</p>'+
    '<p>核心成果是一个交互式摄影学习产品：知识学习、视觉学习、练习考核三个模块通过同一套 PH-01 至 PH-12 知识数据关联，另有经典作品赏析作为分析范本。</p></section>'+

   '<section class="about-block"><h2>EDUCATIONAL PURPOSE ONLY｜仅供学习与教学使用</h2>'+
    '<p><b>Photography Learning Lab is an independent educational project designed for photography learning, visual exploration, and foundational knowledge development.</b></p>'+
    '<p><b>All learning materials and interactive experiments are intended for educational and non-commercial purposes. Third-party photographs, artworks, texts, and other materials remain subject to their respective copyright and licensing terms.</b></p>'+
    '<p>本项目为独立摄影教育实践项目，所有学习材料与交互实验仅用于学习和教学，不构成专业摄影认证或商业摄影服务；第三方素材仍受其各自版权与许可条款约束。</p>'+
    '<p class="about-warn"><b>请注意：教育用途声明不代表所有图片、字体、代码和其他素材均可自由复制或传播。</b>'+
    '本页的声明只说明本项目的用途，不构成对任何第三方素材的授权。站内每一张图片的许可依据都单独记录在图片资源清单里；'+
    '需要转载、再分发或商用时，请按该条记录中的许可条款自行判断，必要时向权利人取得授权。</p></section>'+

   '<section class="about-block"><h2>相机教具的参考机型与简化声明</h2>'+
    '<p>相机交互教具以 <b>Canon EOS 850D</b> 为视觉与操作参考，部件名称与布局依据佳能官方说明书「部件名称」页；<b>Pentax K-30</b> 只作备选对照说明。</p>'+
    '<p><b>本交互模型以指定相机为视觉与操作参考，部分功能为教学简化模拟，不代表完整复刻真实设备。</b></p>'+
    '<p>两款相机不混用：K-30 的按键、拨盘与操作逻辑不会出现在 850D 机身上，「参考机型与备选对照」只切换说明文字，不改变机身模型与参数面板。相机页的模式为 <b>P / Tv / Av / M</b>，Av / Tv / P 档按页面写明的档位等式反解另一个参数，<b>不是佳能或宾得的测光与曝光算法</b>，也不模拟测光模式、安全快门、镜头最大光圈限制与自动 ISO。</p>'+
    '<p>官方资料：<a href="https://cam.start.canon/zh/C002/manual/html/UG-00_Before_0090.html" target="_blank" rel="noopener noreferrer">佳能 EOS 850D 说明书 · 部件名称</a> · '+
     '<a href="https://cam.start.canon/zh/C002/manual/html/UG-01_Preparations_0080.html" target="_blank" rel="noopener noreferrer">基本操作</a> · '+
     '<a href="https://www.ricoh-imaging.co.jp/english/products/k-30/feature/page04.html" target="_blank" rel="noopener noreferrer">RICOH IMAGING · K-30</a> · '+
     '<a href="https://www.ricoh-imaging.co.jp/english/explore/technic/002/" target="_blank" rel="noopener noreferrer">Hyper Control 说明</a></p></section>'+

   '<section class="about-block"><h2>视觉实验属于教学模拟</h2>'+
    '<p>站内所有参数实验与相机教具都是<b>教学模拟</b>，用简化的相对关系演示摄影原理，不能替代真实摄影操作；每个实验页都写明演示范围与不包含的内容。</p></section>'+

   '<section class="about-block"><h2>练习与考试</h2>'+
    '<p>练习是抽题训练，不计入成绩；考试按<b>蓝图</b>生成，生成后核对实际覆盖并报告缺口。</p>'+
    '<p>章节考试使用该章全部已审核题目（含少量跨章关联题），不抽取、不截断。综合模拟考试按「每个知识点至少 1 题」生成，覆盖 PH-01 至 PH-12 全部知识点。</p>'+
    '<p>客观题由系统判分；<b>主观题没有自动评分</b>，只提供参考答案与评分量表，分数为考生自评。</p>'+
    '<p>存在争议或多解的题不进入任何试卷；未提交的考试只保存在本机，不记为成绩。</p></section>'+

   '<section class="about-block"><h2>DESIGN REFERENCE</h2>'+
    '<p>YHMX — 部分视觉设计、交互组织和信息展示方式参考 YHMX。YHMX 是设计参考，不是共同开发者，也不是本项目品牌。</p>'+
    '<p>参考站：<a href="https://yhmx6.github.io/YHMX/" target="_blank" rel="noopener noreferrer">yhmx6.github.io/YHMX</a> · 源码：<a href="https://github.com/Yhmx6/YHMX" target="_blank" rel="noopener noreferrer">github.com/Yhmx6/YHMX</a></p>'+
    '<p class="hint">许可区分：YHMX 的<b>代码</b>以 MIT 许可发布；其<b>视觉素材与文档正文</b>为 CC BY-NC 4.0。本项目未复用 YHMX 的任何代码、图片、字体或文档正文，仅借鉴设计语言与程序化建模思路。</p></section>'+

   '<section class="about-block"><h2>CREATED &amp; DEVELOPED BY</h2>'+
    '<p>Ebi — 项目策划、知识体系、内容组织、设计调整与开发实现。</p>'+
    '<p><a href="https://asss-iris.github.io/personal-digital-archive/" target="_blank" rel="noopener noreferrer">返回 Ebi Personal Digital Archive</a> · <a href="https://github.com/asss-iris" target="_blank" rel="noopener noreferrer">联系 Ebi（GitHub）</a></p></section>'+

   '<section class="about-block"><h2>内容与题库来源</h2>'+
    '<p>原始题库为《摄影期末复习题》PDF（47 题），逐字导入并逐题核查；答案与解析为审核后建立（原始文件未附答案与解析）。扩展题由本项目编制，页面上明确标注「扩展题」，不计入 47 道原题。</p>'+
    '<p>题库建立知识点 ID 体系（PHxx-Knn），每道题都关联到具体知识点。详见 <a href="docs/题库校订记录.md">题库校订记录</a> 与 <a href="docs/内容来源与授权记录.md">内容来源与授权记录</a>。</p></section>'+

   '<section class="about-block"><h2>图片来源与版权</h2>'+
    '<p>站内图片全部<b>本地化存储</b>，不使用外部热链。图片资源清单共 <b>'+assetCount+'</b> 条（<b>'+verified+'</b> 条已核查），逐条记录作者、来源、许可依据与教学用途。</p>'+
    '<p>作品赏析页只在<b>中国大陆与美国均已进入公有领域</b>的作品上嵌入图片；其余作品保留文字史料，并标注「图片未嵌入」。</p>'+
    '<p>清单文件：<a href="ASSET-REGISTER.md">ASSET-REGISTER.md</a>（人类可读）与 <code>js/data/assets.js</code>（页面读取）。逐件核查结论见 <a href="docs/内容来源与授权记录.md">内容来源与授权记录</a>。</p>'+
    '<p>图片分析模块由用户自行选择本地图片，全程在浏览器内处理，不上传、不写入本地存储。</p></section>'+

   '<section class="about-block"><h2>第三方组件</h2>'+
    '<p>相机页的 3D 模型使用 Three.js 0.187.0（MIT 许可）程序化建模，未使用任何外部 3D 模型或贴图素材；许可全文见 <a href="docs/three-LICENSE.txt">three-LICENSE.txt</a>。其余界面、图标、实验画面与知识内容均为本项目原创。</p></section>'+

   '<section class="about-block"><h2>学习记录与隐私</h2>'+
    '<p>学习进度、练习记录、考试记录与图片分析记录保存在本机浏览器的 localStorage 中，不上传服务器。清除浏览器数据会一并清除这些记录。</p>'+
    '<p>练习记录与考试记录分开存放：<code>practice.*</code> 是练习，<code>exam.records</code> 是已提交的考试，<code>exam.active</code> 是未完成的考试。升级存储版本时会先把原文备份到本机，再迁移；任何升级都不清空旧数据。</p>'+
    (notice==="unknown"||notice==="corrupt"
      ? '<p class="about-warn">检测到本地记录版本无法识别，已把原始数据备份到本机（键名以 <code>pll.v1.backup-</code> 开头），未覆盖。当前页面使用全新记录。</p>'
      : (notice==="migrated"?'<p class="hint">已把 V1.0 的本地学习记录自动迁移到 V1.2，未丢失数据。</p>':
         (notice==="migrated-v3"?'<p class="hint">已把 V1.1 的本地学习记录升级到 V1.2（新增考试记录），原有记录全部保留。</p>':'')))+
   '</section>'+

   '<section class="about-block"><h2>界面设置</h2>'+
    '<p><label class="switch-row"><input type="checkbox" id="reduceToggle" '+(reduce?"checked":"")+'> 减少动态效果（同时尊重系统 prefers-reduced-motion）</label></p></section>'+

   '<div class="btn-row"><a class="btn ghost" href="#/home">返回首页</a></div></div>';
  on($("#reduceToggle"),"change",function(e){
    PLL.store.set("settings.reduce",e.target.checked);
    document.documentElement.setAttribute("data-motion",e.target.checked?"off":"on");
  });
}

function render(r){
  var root=$("#main"),first=r.path.split("/")[0];
  try{
    if(first==="home"||!first)home(root);
    else if(first==="learn")PLL.Learn.render(root,r);
    else if(first==="visual")PLL.Visual.render(root,r);
    else if(first==="camera")PLL.Camera.render(root,r);
    else if(first==="lab")PLL.Labs.render(root,r);
    else if(first==="analysis")PLL.Analysis.render(root,r);
    else if(first==="practice")PLL.Practice.render(root,r);
    else if(first==="exam")PLL.Exam.render(root,r);
    else if(first==="works"||first==="gallery")PLL.Works.render(root,r);
    else if(first==="about")about(root);
    else home(root);
  }catch(e){
    root.innerHTML='<div class="page">'+U.pageHead("ERROR","页面渲染出错","请返回首页重试。")+U.ui.backLink("#/home","返回首页")+'<p class="hint">'+esc(e&&e.message?e.message:String(e))+'</p></div>';
    if(window.console)console.error("[PLL]",e);
  }
}
function init(){
  on($("#menuBtn"),"click",function(){
    var d=$("#drawer");
    if(d.hidden)PLL.nav.openDrawer();else PLL.nav.closeDrawer();
  });
  on($("#drawerClose"),"click",PLL.nav.closeDrawer);
  on($("#drawerShade"),"click",PLL.nav.closeDrawer);
  document.addEventListener("keydown",function(e){if(e.key==="Escape")PLL.nav.closeDrawer()});
  var reduce=PLL.store.get("settings.reduce");
  document.documentElement.setAttribute("data-motion",reduce?"off":"on");
  /* 存储异常必须可见：不能静默丢弃用户记录 */
  var nt=PLL.store.notice();
  if(nt==="unknown")U.ui.toast("检测到无法识别的本地记录版本。原始数据已另存备份，未被覆盖；本次使用默认设置。",9000);
  else if(nt==="corrupt")U.ui.toast("本地记录损坏，已另存备份并使用默认设置。",9000);
  else if(nt==="migrated")U.ui.toast("已把 V1.0 的本地学习记录自动迁移到 V1.2，未丢失数据。",5000);
  else if(nt==="migrated-v3")U.ui.toast("已把 V1.1 的本地学习记录升级到 V1.2（新增考试记录），原有记录保留。",5000);
  PLL.router.start(render);
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init);else init();
}());
