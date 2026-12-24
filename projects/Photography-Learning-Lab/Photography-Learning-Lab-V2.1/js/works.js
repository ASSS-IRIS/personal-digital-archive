/* WORKS：经典作品赏析
   与图片分析分工明确：这里提供专家分析范本；图片分析训练用户自己分析。
   作品按是否有图分组：只有真正嵌入图片的作品才写「画面分析」。 */
window.PLL = window.PLL || {};
(function(){
"use strict";
var U=PLL.util,esc=U.esc,$=U.$,$$=U.$$,on=U.on;

function workArticle(w){
  var img=w.image
    ? '<figure class="work-fig"><img src="'+esc(w.image.src)+'" alt="'+esc(w.image.alt)+'" loading="lazy" decoding="async"><figcaption>'+esc(w.image.caption)+'</figcaption></figure>'
    : '<div class="work-noimg"><b>图片未嵌入</b><span>本条为文字史料介绍。下面的「画面记述」来自文献与机构说明，不是对原作的直接观察。</span></div>';
  var analysisLabel=w.basis==="image"?"画面分析":"画面记述（据文献）";
  var analyzeBtn=w.image
    ? '<a class="btn ghost small" href="#/analysis?work='+esc(w.id)+'">'+PLL.icon("eye")+'用这张作品练习图片分析</a>'
    : '<span class="work-nolink">该作品暂无可用图片，无法进入图片分析训练。</span>';
  return '<article class="work" id="'+esc(w.id)+'">'+
    '<header class="work-head"><div class="work-no">'+esc(w.no)+'</div>'+
     '<div><h2>'+esc(w.title)+'</h2><p class="work-by">'+esc(w.author)+' · '+esc(w.year)+'</p></div></header>'+
    img+
    '<dl class="work-dl">'+
     '<dt>创作背景</dt><dd>'+esc(w.background)+'</dd>'+
     '<dt>'+analysisLabel+'</dt><dd>'+esc(w.analysis)+'</dd>'+
     '<dt>摄影语言</dt><dd>'+esc(w.language)+'</dd>'+
     '<dt>艺术价值</dt><dd>'+esc(w.value)+'</dd>'+
     '<dt>对应知识点</dt><dd><div class="chips">'+w.knowledge.map(U.ui.chapterChip).join("")+'</div></dd>'+
     '<dt>来源与授权状态</dt><dd>'+esc(w.rights)+
      (w.external.length?'<div class="work-ext">'+w.external.map(function(e){
        return '<a class="ext" href="'+esc(e.url)+'" target="_blank" rel="noopener noreferrer">'+esc(e.label)+'</a>';
      }).join("")+'</div>':'')+'</dd>'+
    '</dl>'+
    '<div class="work-foot">'+analyzeBtn+'</div>'+
   '</article>';
}

function render(root,r){
  var parts=r.path.split("/");
  var withImg=PLL.WORKS.filter(function(w){return w.image});
  var noImg=PLL.WORKS.filter(function(w){return !w.image});

  root.innerHTML='<div class="page works-page">'+
   U.pageHead("PHOTO APPRECIATION","作品赏析","八件经典摄影作品。这里提供专家的分析范本；想训练自己分析图片，请去图片分析模块。")+
   '<nav class="works-jump" aria-label="作品导航">'+
    withImg.concat(noImg).map(function(w){
      return '<a class="works-jump-item'+(w.image?" has-img":"")+'" href="#/works/'+esc(w.id)+'"><span class="mono">'+esc(w.no)+'</span>'+esc(w.title)+'</a>';
    }).join("")+
   '</nav>'+
   '<p class="works-legend"><span class="lg lg-img"></span>已嵌入图片，可直接进入图片分析训练'+
    '<span class="lg lg-txt"></span>仅文字史料，图片版权仍在保护期内或无法确认授权</p>'+
   '<section class="works-group"><div class="works-group-head"><h2>已嵌入图片的作品</h2>'+
    '<span class="works-count">'+withImg.length+' 件 · 可直接进入图片分析训练</span></div>'+
    withImg.map(workArticle).join("")+'</section>'+
   '<section class="works-group"><div class="works-group-head"><h2>仅文字史料的作品</h2>'+
    '<span class="works-count">'+noImg.length+' 件 · 图片版权仍在保护期内或无法确认授权</span></div>'+
    '<p class="works-note">这些作品没有嵌入图片，页面只提供创作背景、摄影语言与艺术价值的文献性介绍，不描述具体画面细节，避免把文献记述当作对原作的直接观察。</p>'+
    noImg.map(workArticle).join("")+'</section>'+
   '</div>';

  /* 深链接：#/works/{id} —— path 为 "works/pepper"，取 parts[1] */
  var target=parts[1];
  if(target){
    var t=document.getElementById(target);
    if(t&&t.scrollIntoView)setTimeout(function(){t.scrollIntoView({block:"start"})},40);
    else setTimeout(function(){
      var near=root.querySelector('.works-group');
      if(near&&near.scrollIntoView)near.scrollIntoView({block:"start"});
    },40);
  }
}
PLL.Works={render:render};
}());
