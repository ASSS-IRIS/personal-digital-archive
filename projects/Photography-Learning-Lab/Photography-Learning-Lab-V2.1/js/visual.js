/* VISUAL：视觉学习总入口
   三个方向各有明确职责：相机教具认识器材，实验理解参数，图片分析训练观察。 */
window.PLL = window.PLL || {};
(function(){
"use strict";
var U=PLL.util,esc=U.esc,$=U.$,$$=U.$$,on=U.on;

function countDone(){return Object.keys(PLL.store.get("labs.completed")||{}).length}

var TOPIC_ZH={history:"摄影史",exposure:"曝光",motion:"运动凝固",lightqual:"光线质量",lightdir:"光线方向",tone:"影调",framing:"景别",focus:"对焦",dof:"景深",composition:"构图",angle:"拍摄角度",drange:"动态范围",focal:"焦距与视角",whitebalance:"白平衡",colortemp:"色温",flash:"闪光灯与布光"};

/* 经典作品图库：只展示 js/data/assets.js 中已核查的 CLASSIC-* 条目。
   图片全部本地存储，许可、来源与「它讲什么」逐条对应，未覆盖的主题如实列出。 */
function classics(root){
  var list=(PLL.ASSETS||[]).filter(function(a){return a.id.indexOf("CLASSIC-")===0});
  var covered={}; list.forEach(function(a){(a.topics||[a.topic]).forEach(function(t){covered[t]=1})});
  var missing=Object.keys(TOPIC_ZH).filter(function(t){return !covered[t]});
  var items=list.map(function(a,i){
    var kps=(a.kps||[]).map(function(id){var k=PLL.kpById(id);return k?'<a class="cl-kp" href="#/exam/intro?bp=kp:'+esc(id)+'"><span class="mono">'+esc(id)+'</span>'+esc(k.title)+'</a>':''}).join("");
    var chs=(a.chapters||[]).map(U.ui.chapterChip).join("");
    return '<article class="cl-item" id="'+esc(a.id)+'">'+
      '<figure class="cl-fig"><img src="'+esc(a.file)+'" alt="'+esc(a.name+"，" + a.author)+'" loading="lazy" decoding="async">'+
        '<figcaption>'+esc(a.name)+' · '+esc(a.year)+' · '+esc(a.author)+'</figcaption></figure>'+
      '<div class="cl-body">'+
        '<header class="cl-head"><span class="cl-no">'+String(i+1).padStart(2,"0")+'</span><h2>'+esc(a.name)+'</h2><span class="cl-year">'+esc(a.year)+'</span></header>'+
        '<p class="cl-author">'+esc(a.author)+'</p>'+
        '<p class="cl-use">'+esc(a.usage)+'</p>'+
        '<div class="cl-tags">'+(a.topics||[a.topic]).map(function(t){return '<span class="tag">'+esc(TOPIC_ZH[t]||t)+'</span>'}).join("")+'</div>'+
        '<p class="cl-kps-label">关联知识点</p><div class="cl-kps">'+kps+'</div>'+
        '<div class="cl-links"><span class="cl-kps-label">关联章节</span><div class="chips">'+chs+'</div></div>'+
        '<p class="cl-src">许可：'+esc(a.license)+' · <a href="'+esc(a.sourcePage)+'" target="_blank" rel="noopener noreferrer">原始页面</a> · 来源：'+esc(a.source)+'</p>'+
      '</div></article>';
  }).join("");
  root.innerHTML='<div class="page classics-page">'+
   U.pageHead("VISUAL · CLASSICS","经典作品图库","只收录已进入公有领域的经典摄影作品，按它们最能说明的摄影原理排列。图片全部本地存储，来源与许可逐条登记。")+
   '<p class="cl-lead">一张经典作品往往同时说明好几件事：光线、影调、景别与瞬间。下面 '+list.length+' 件作品覆盖了 '+Object.keys(covered).length+' 个主题；'+
    (missing.length?'<b>'+missing.map(function(t){return TOPIC_ZH[t]}).join("、")+'</b> 没有合适的公有领域经典作品，不硬凑图片，改由对应的参数实验演示。':'')+
    '完整清单与核查记录见 <a href="ASSET-REGISTER.md">ASSET-REGISTER.md</a>。</p>'+
   '<div class="cl-list">'+items+'</div>'+
   '<div class="btn-row"><a class="btn ghost" href="#/visual">'+'返回视觉学习</a></div>'+
   '</div>';
}

function render(root,r){
  if(r&&r.path==="visual/classics")return classics(root);
  var p=PLL.progress();
  var recs=PLL.store.get("analysis.records")||[];
  var lastPart=PLL.store.get("camera.lastPart");
  var part=lastPart&&PLL.Camera.parts.filter(function(x){return x.id===lastPart})[0];

  root.innerHTML='<div class="page visual-page">'+
   U.pageHead("VISUAL LEARNING","视觉学习","从三个方向理解摄影：先认识器材，再动手调参数，最后训练自己看图。")+

   '<div class="vis-tracks">'+
    '<article class="vis-track">'+
     '<div class="vis-track-head"><span class="vis-letter">A</span><div><h2>相机交互教具</h2><span class="vis-en">CAMERA</span></div></div>'+
     '<p>认识一台单反的十二个部件：每个部件管什么、对应哪一章知识、能在哪个实验里验证。模型以 Canon EOS 850D 为视觉与操作参考，随光圈、快门、ISO 与模式转盘联动。</p>'+
     '<p class="vis-state">'+(part?'上次停在：'+esc(part.no+" "+part.name):'尚未开始')+'</p>'+
     '<a class="btn" href="#/camera">进入相机教具'+'</a>'+
    '</article>'+

    '<article class="vis-track">'+
     '<div class="vis-track-head"><span class="vis-letter">B</span><div><h2>摄影参数实验</h2><span class="vis-en">EXPERIMENTS</span></div></div>'+
     '<p>七个可操作实验，每个只演示一个原理：曝光、景深、焦距、白平衡、光线、构图、景别。调参数、看画面、读原因。</p>'+
     '<p class="vis-state">已完成 '+countDone()+" / "+PLL.LABS_DATA.length+' 个</p>'+
     '<a class="btn" href="#/lab">进入实验'+'</a>'+
    '</article>'+

    '<article class="vis-track">'+
     '<div class="vis-track-head"><span class="vis-letter">C</span><div><h2>图片分析</h2><span class="vis-en">IMAGE ANALYSIS</span></div></div>'+
     '<p>用五步流程分析一张你自己的图片：观察 · 描述 · 识别 · 解释 · 评价。系统只提问、只记录，不给标准答案，也不做自动评分。</p>'+
     '<p class="vis-state">'+(recs.length?'已保存 '+recs.length+' 条分析记录':'尚未保存记录')+'</p>'+
     '<a class="btn" href="#/analysis">开始分析一张图'+'</a>'+
    '</article>'+
   '</div>'+

   '<section class="vis-order"><h2>建议顺序（与上方 A / B / C 一一对应）</h2>'+
    '<ol><li><b>先认识器材</b>：在相机教具上找到光圈、快门与模式转盘，理解部件分工（A）。</li>'+
    '<li><b>再动手调参</b>：做曝光等参数实验，把三个参数的方向与联动搞清楚（B）。</li>'+
    '<li><b>最后独立看图</b>：用图片分析的五步流程，检验你能不能把判断与理由说清楚（C）。</li></ol>'+
    '<p class="hint">这个顺序不是强制的，三条方向也可以单独进入。已学过的章节会显示在首页的学习路径里。</p>'+
   '</section>'+

   '<section class="vis-classics"><h2>经典作品图库</h2>'+
    '<p>用 '+((PLL.ASSETS||[]).filter(function(a){return a.id.indexOf("CLASSIC-")===0}).length)+' 件公有领域经典作品对照原理：尼埃普斯《窗外风景》、达盖尔《巴黎寺院街》、迈布里奇《运动中的马》、卡梅隆《约翰·赫歇尔爵士》、沃特金斯《大教堂岩》、阿杰《斯特拉斯堡大道》。</p>'+
    '<a class="btn ghost" href="#/visual/classics">进入经典作品图库'+'</a>'+
   '</section>'+
   '</div>';
}

PLL.Visual={render:render};
}());
