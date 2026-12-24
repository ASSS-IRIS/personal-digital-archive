/* VISUAL LEARNING：七个教学模拟实验 */
window.PLL = window.PLL || {};
(function(){
"use strict";
var U=PLL.util,esc=U.esc,$=U.$,$$=U.$$,on=U.on;
var W=640,H=400;

/* ── 通用示意场景绘制 ── */
function rgb(v){return "rgb("+Math.max(0,Math.min(255,Math.round(v[0])))+","+Math.max(0,Math.min(255,Math.round(v[1])))+","+Math.max(0,Math.min(255,Math.round(v[2])))+")"}
function scale(c,a){return [c[0]*a,c[1]*a,c[2]*a]}
function blurFilter(ctx,px){try{ctx.filter=px>0?"blur("+px.toFixed(1)+"px)":"none"}catch(e){ctx.filter="none"}}
function sceneBase(c,light){
  light=light==null?1:light;
  var s=function(v){return rgb(scale(v,light))};
  var hz=H*.66;
  // 天空：上深下浅，带地平线暖光
  var g=c.createLinearGradient(0,0,0,hz);
  g.addColorStop(0,s([64,96,128]));g.addColorStop(.55,s([132,160,180]));g.addColorStop(1,s([214,204,176]));
  c.fillStyle=g;c.fillRect(0,0,W,hz);
  // 太阳光晕
  var sun=c.createRadialGradient(W*.72,H*.30,4,W*.72,H*.30,150);
  sun.addColorStop(0,s([255,246,214]));sun.addColorStop(.25,"rgba(255,238,200,.35)");sun.addColorStop(1,"rgba(255,238,200,0)");
  c.fillStyle=sun;c.fillRect(0,0,W,hz);
  // 云
  c.fillStyle="rgba(255,255,255,.22)";
  [[.18,.16,60,13],[.30,.20,44,9],[.52,.12,72,12],[.86,.22,52,10]].forEach(function(cl){
    roundRect(c,W*cl[0],H*cl[1],cl[2],cl[3],cl[3]/2);c.fill();
  });
  // 远山三层：越远越淡（空气透视）
  function ridge(base,amp,seed,col){
    c.fillStyle=s(col);c.beginPath();c.moveTo(0,hz);
    for(var x=0;x<=W;x+=16){
      var t=x/W;
      var y=hz-base-Math.sin(t*5.2+seed)*amp-Math.sin(t*13.7+seed*2.1)*amp*.32-Math.sin(t*29+seed*3.3)*amp*.12;
      c.lineTo(x,y);
    }
    c.lineTo(W,hz);c.closePath();c.fill();
  }
  ridge(H*.10,H*.055,1.2,[150,170,186]);
  ridge(H*.06,H*.075,2.6,[112,138,150]);
  ridge(H*.02,H*.09,4.1,[78,104,104]);
  // 地面
  var gg=c.createLinearGradient(0,hz,0,H);
  gg.addColorStop(0,s([128,124,100]));gg.addColorStop(1,s([84,82,64]));
  c.fillStyle=gg;c.fillRect(0,hz,W,H-hz);
  // 地平线雾气
  var mist=c.createLinearGradient(0,hz-26,0,hz+18);
  mist.addColorStop(0,"rgba(255,255,255,0)");mist.addColorStop(.5,"rgba(255,250,236,.26)");mist.addColorStop(1,"rgba(255,255,255,0)");
  c.fillStyle=mist;c.fillRect(0,hz-26,W,44);
  // 中景建筑
  c.fillStyle=s([172,160,138]);
  roundRect(c,W*.09,H*.47,58,78,4);c.fill();
  c.fillStyle=s([96,90,80]);
  roundRect(c,W*.105,H*.50,13,19,2);c.fill();roundRect(c,W*.145,H*.50,13,19,2);c.fill();
  c.fillStyle=s([120,110,96]);
  c.beginPath();c.moveTo(W*.09,H*.47);c.lineTo(W*.09+29,H*.42);c.lineTo(W*.09+58,H*.47);c.closePath();c.fill();
  // 树
  c.fillStyle=s([52,62,56]);roundRect(c,W*.815,H*.46,15,112,6);c.fill();
  c.fillStyle=s([58,74,62]);
  c.beginPath();c.arc(W*.83,H*.43,34,0,Math.PI*2);c.fill();
  c.beginPath();c.arc(W*.795,H*.47,24,0,Math.PI*2);c.fill();
  c.beginPath();c.arc(W*.862,H*.47,24,0,Math.PI*2);c.fill();
  // 主体：人物剪影
  person(c,W*.46,H*.50,s);
}
function person(c,x,y,s){
  c.fillStyle=s([40,46,50]);
  c.fill(personPath(x,y));
}
/* 人形路径（Path2D），供剪影填充与受光裁剪共用 */
function personPath(x,y){
  var p=new Path2D();
  p.arc(x,y,17,0,Math.PI*2);
  rr(p,x-22,y+14,44,68,12);
  rr(p,x-19,y+76,16,44,7);
  rr(p,x+3,y+76,16,44,7);
  return p;
}
function rr(p,x,y,w,h,r){
  p.moveTo(x+r,y);p.lineTo(x+w-r,y);p.arcTo(x+w,y,x+w,y+r,r);p.lineTo(x+w,y+h-r);
  p.arcTo(x+w,y+h,x+w-r,y+h,r);p.lineTo(x+r,y+h);p.arcTo(x,y+h,x,y+h-r,r);p.lineTo(x,y+r);p.arcTo(x,y,x+r,y,r);p.closePath();
}
function roundRect(c,x,y,w,h,r){c.beginPath();rr(c,x,y,w,h,r);c.closePath()}

/* 带模糊的场景绘制。
   canvas 的 filter 会把画布外的透明像素一起取样，直接模糊会让画面四周发暗（假暗角）。
   这里先在加边画布上把边缘像素向外钳制铺开，再模糊贴回。 */
var _baseCache=null;
function baseCanvas(){
  if(_baseCache)return _baseCache;
  var cv=document.createElement("canvas");cv.width=W;cv.height=H;
  sceneBase(cv.getContext("2d"),1);
  _baseCache=cv;return cv;
}
function blurredScene(c,blurPx){
  var src=baseCanvas();
  if(!(blurPx>0)){c.drawImage(src,0,0);return}
  var M=Math.ceil(blurPx)+3;
  var big=document.createElement("canvas");big.width=W+2*M;big.height=H+2*M;
  var b=big.getContext("2d");
  b.drawImage(src,M,M);
  b.drawImage(src,0,0,1,H,0,M,M,H);
  b.drawImage(src,W-1,0,1,H,M+W,M,M,H);
  b.drawImage(src,0,0,W,1,M,0,W,M);
  b.drawImage(src,0,H-1,W,1,M,M+H,W,M);
  b.drawImage(src,0,0,1,1,0,0,M,M);
  b.drawImage(src,W-1,0,1,1,M+W,0,M,M);
  b.drawImage(src,0,H-1,1,1,0,M+H,M,M);
  b.drawImage(src,W-1,H-1,1,1,M+W,M+H,M,M);
  c.save();blurFilter(c,blurPx);c.drawImage(big,-M,-M);c.restore();
}
function label(c,text,x,y){
  c.save();c.font="600 11px monospace";
  var w=c.measureText(text).width+18;
  c.fillStyle="rgba(18,22,26,.78)";roundRect(c,x,y-16,w,24,12);c.fill();
  c.fillStyle="#f5f5f3";c.fillText(text,x+9,y);
  c.restore();
}
function frameGuides(c,type){
  c.save();c.strokeStyle="rgba(245,245,243,.62)";c.lineWidth=1;
  if(type===0){[W/3,2*W/3].forEach(function(x){c.beginPath();c.moveTo(x,0);c.lineTo(x,H);c.stroke()});[H/3,2*H/3].forEach(function(y){c.beginPath();c.moveTo(0,y);c.lineTo(W,y);c.stroke()})}
  else if(type===1){c.beginPath();c.moveTo(W/2,0);c.lineTo(W/2,H);c.moveTo(0,H/2);c.lineTo(W,H/2);c.stroke()}
  else if(type===2){c.beginPath();c.moveTo(0,0);c.lineTo(W,H);c.moveTo(W,0);c.lineTo(0,H);c.stroke()}
  else {var a=W*0.382,b=H*0.382;roundRect(c,a,b,W-2*a,H-2*b,10);c.stroke();c.fillStyle="rgba(255,239,0,.9)";c.beginPath();c.arc(W/2,H/2,4,0,Math.PI*2);c.fill()}
  c.restore();
}
function noise(c,amount){
  if(amount<=0)return;
  var n=Math.round(amount*140);
  for(var i=0;i<n;i++){
    var x=Math.random()*W,y=Math.random()*H,v=Math.random()>.5?255:0;
    c.fillStyle="rgba("+(v?v:v)+","+v+","+v+","+(0.05+Math.random()*0.09)+")";
    c.fillRect(x,y,2,2);
  }
}

/* ── 光位配置表 ──
   光源绕主体一圈：0° 顺光（在相机一侧）→ 90° 侧光 → 180° 逆光（在主体后方），顶光单独一档。
   sd = 地面阴影相对主体脚底的偏移；sl = 阴影长度系数；
   lp = 主体亮区位置（0 左缘 → 1 右缘，光统一从右侧来）；lb = 主体受光强度；
   w = 明暗过渡宽度（越小交界越硬）；rim = 轮廓光强度；top = 顶光（上亮下暗）。 */
var LIGHT=[
 {n:"顺光",   sd:[0,-12],  sl:.5,  lp:.5,  lb:.78, w:.5,  rim:0,   top:false},
 {n:"前侧光", sd:[-56,-10], sl:.8,  lp:.8,  lb:.7,  w:.34, rim:0,   top:false},
 {n:"侧光",   sd:[-84,0],   sl:1,   lp:.72, lb:.72, w:.12, rim:0,   top:false},
 {n:"侧逆光", sd:[-56,12],  sl:.9,  lp:.9,  lb:.5,  w:.1,  rim:.6,  top:false},
 {n:"逆光",   sd:[0,24],    sl:.9,  lp:.5,  lb:.16, w:.5,  rim:1,   top:false},
 {n:"顶光",   sd:[0,5],     sl:.34, lp:.5,  lb:.66, w:.5,  rim:0,   top:true}
];
function personLit(c,x,y,L){
  var path=personPath(x,y);
  var dark=[26,30,34],lit=[190,178,150];
  function col(k){return "rgb("+dark.map(function(v,i){return Math.round(v+(lit[i]-v)*k)}).join(",")+")";}
  /* 逆光 / 侧逆光：先画带外发光的主体，轮廓光只露在主体外圈 */
  if(L.rim>0){
    c.save();
    c.shadowColor="rgba(255,238,200,"+(0.95*L.rim)+")";
    c.shadowBlur=18;
    c.fillStyle="rgb(26,30,34)";
    c.fill(path);
    c.restore();
  }
  c.save();
  c.clip(path);
  var g;
  if(L.top){
    g=c.createLinearGradient(x,y-20,x,y+124);
    g.addColorStop(0,col(L.lb));
    g.addColorStop(.42,col(L.lb*.52));
    g.addColorStop(1,col(L.lb*.14));
  }else{
    var t=L.lp,w=L.w;
    var edge=L.lb*(.28+(1-Math.abs(t-.5)*2)*.4);
    g=c.createLinearGradient(x-24,y,x+24,y);
    g.addColorStop(0,col(edge));
    if(t-w>.03)g.addColorStop(t-w,col(edge));
    g.addColorStop(Math.min(.97,t+w),col(L.lb));
    if(t+w<.97)g.addColorStop(1,col(edge));
  }
  c.fillStyle=g;c.fillRect(x-30,y-25,60,156);
  c.restore();
}

/* ── 各实验画面 ── */
/* 曝光方向：光圈索引越大=f 值越大=进光越少→负；快门索引越大=时间越长=进光越多→正；ISO 索引越大→正。
   三项方向必须与摄影原理一致，改动此处需同步 tests/teaching.test.mjs。 */
var SCENES={
 exposure:function(c,v){
   var off=(4-v.aperture)+(v.shutter-4)+(v.iso-1);
   var k=Math.max(.16,Math.min(1.95,Math.pow(2,off/1.7)));
   sceneBase(c,k);
   noise(c,Math.max(0,(v.iso-2)*0.32));
   if(Math.abs(off)>2)label(c,off>0?"高光溢出":"阴影死黑",14,H-16);
 },
 depth:function(c,v){
   // 光圈越小、焦距越短、距离越远 → 背景越清晰
   var blur=Math.max(0,Math.min(13,(6-v.aperture)*1.7+v.focal*1.1-v.distance*1.15));
   blurredScene(c,blur*1.5);
   // 前景压暗一层，让主体与背景分离
   c.fillStyle="rgba(88,96,88,.45)";c.fillRect(0,H*.80,W,H*.20);
   // 主体保持清晰
   c.save();person(c,W*.46,H*.50,function(v){return "rgb("+v[0]+","+v[1]+","+v[2]+")"});c.restore();
   c.save();c.strokeStyle="#ffef00";c.lineWidth=2;c.setLineDash([6,5]);
   roundRect(c,W*.38,H*.40,W*.22,H*.45,12);c.stroke();c.restore();
   label(c,"焦平面",14,H-16);
 },
 focal:function(c,v){
   var zoom=1+v.focal*.30-v.distance*.10;
   c.save();c.translate(W/2,H*.58);c.scale(zoom,zoom);c.translate(-W/2,-H*.58);
   sceneBase(c);c.restore();
   var fw=W/Math.max(1,zoom)*.78,fh=H/Math.max(1,zoom)*.78;
   c.save();c.strokeStyle="#ffef00";c.lineWidth=3;roundRect(c,(W-fw)/2,(H-fh)/2,fw,fh,12);c.stroke();
   c.strokeStyle="rgba(243,240,233,.5)";c.lineWidth=1;
   c.beginPath();c.moveTo(0,0);c.lineTo((W-fw)/2,(H-fh)/2);c.moveTo(W,0);c.lineTo((W+fw)/2,(H-fh)/2);
   c.moveTo(0,H);c.lineTo((W-fw)/2,(H+fh)/2);c.moveTo(W,H);c.lineTo((W+fw)/2,(H+fh)/2);c.stroke();c.restore();
   label(c,"取景范围",14,H-16);
 },
 whitebalance:function(c,v){
   sceneBase(c);
   var d=v.wb-v.temp; // 相机设定高于光源色温 → 补暖
   var warm=Math.max(-1,Math.min(1,d/3));
   c.save();c.globalAlpha=Math.min(.42,Math.abs(warm)*.34);
   c.fillStyle=warm>0?"rgb(226,140,70)":"rgb(70,140,220)";c.fillRect(0,0,W,H);c.restore();
   // 白色参照块
   c.fillStyle="rgb(240,240,240)";roundRect(c,W*.70,H*.72,72,52,10);c.fill();
   c.save();c.globalAlpha=Math.min(.5,Math.abs(warm)*.4);
   c.fillStyle=warm>0?"rgb(226,140,70)":"rgb(70,140,220)";roundRect(c,W*.70,H*.72,72,52,10);c.fill();c.restore();
   c.strokeStyle="rgba(245,245,243,.8)";c.lineWidth=1;roundRect(c,W*.70,H*.72,72,52,10);c.stroke();
   label(c,warm>0?"偏暖":warm<0?"偏冷":"中性",14,H-16);
 },
 light:function(c,v){
   var L=LIGHT[v.angle];
   sceneBase(c,.92);
   var cx=W*.46,y=H*.50,gy=y+126;      /* gy = 主体脚底 */
   // 地面阴影：落在背光一侧；硬光边缘清晰，柔光模糊扩散
   c.save();c.globalAlpha=.52;c.fillStyle="rgb(18,22,24)";
   blurFilter(c,v.quality===1?10:1.4);
   c.beginPath();c.ellipse(cx+L.sd[0],gy+L.sd[1],20+38*L.sl,6+9*L.sl,0,0,Math.PI*2);c.fill();
   c.restore();
   // 主体：受光侧亮、背光侧暗
   personLit(c,cx,y,L);
   // 光源轨道与光源标记
   var rad=[0,45,90,135,180][v.angle]*Math.PI/180;
   var sxp,syp;
   if(L.top){sxp=cx;syp=42}
   else{sxp=cx+175*Math.sin(rad);syp=200+140*Math.cos(rad)}
   if(!L.top){
     c.save();c.strokeStyle="rgba(245,245,243,.26)";c.lineWidth=1;c.setLineDash([3,5]);
     c.beginPath();c.ellipse(cx,200,175,140,0,0,Math.PI*2);c.stroke();c.restore();
   }else{
     c.save();c.strokeStyle="rgba(245,245,243,.26)";c.lineWidth=1;c.setLineDash([3,5]);
     c.beginPath();c.moveTo(cx,58);c.lineTo(cx,y-22);c.stroke();c.restore();
   }
   var ty=y+30,vx=cx-sxp,vy=ty-syp,vl=Math.sqrt(vx*vx+vy*vy)||1;
   var a0=19,a1=Math.max(26,vl-46);
   c.save();c.strokeStyle="#ffef00";c.lineWidth=2.5;c.lineCap="round";
   c.beginPath();c.moveTo(sxp+vx/vl*a0,syp+vy/vl*a0);c.lineTo(sxp+vx/vl*a1,syp+vy/vl*a1);c.stroke();
   c.restore();
   var sun=c.createRadialGradient(sxp,syp,1,sxp,syp,16);
   sun.addColorStop(0,"rgb(255,252,232)");sun.addColorStop(.45,"rgba(255,234,150,.9)");sun.addColorStop(1,"rgba(255,234,150,0)");
   c.fillStyle=sun;c.beginPath();c.arc(sxp,syp,16,0,Math.PI*2);c.fill();
   label(c,L.n+" / "+(v.quality===1?"柔光":"硬光"),14,H-16);
 },
 composition:function(c,v){
   sceneBase(c);frameGuides(c,v.guide);
   var pos=[[W*.33,H*.42],[W*.67,H*.33],[W*.5,H*.5],[W*.33,H*.67],[W*.86,H*.5]][v.position];
   c.save();c.fillStyle="#ffef00";c.beginPath();c.arc(pos[0],pos[1],13,0,Math.PI*2);c.fill();
   c.strokeStyle="rgba(23,24,25,.85)";c.lineWidth=2;c.stroke();c.restore();
   label(c,"主体",14,H-16);
 },
 framing:function(c,v){
   var z=[.42,.62,.9,1.35,2.2,3.2][v.shot];
   var tilt=[0,-.10,.10][v.angle];
   c.save();c.translate(W/2,H/2);c.rotate(tilt);c.scale(z,z);c.translate(-W*.46,-H*.55);
   sceneBase(c);c.restore();
   c.save();c.strokeStyle="#ffef00";c.lineWidth=3;roundRect(c,3,3,W-6,H-6,14);c.stroke();c.restore();
   label(c,["远景","全景","中景","近景","特写","大特写"][v.shot]+" / "+["平拍","仰拍","俯拍"][v.angle],14,H-16);
 }
};

/* 动态解释 */
function exposureOff(v){return (4-v.aperture)+(v.shutter-4)+(v.iso-1)}
function dynamic(lab,v){
  switch(lab.id){
   case"exposure":var off=(4-v.aperture)+(v.shutter-4)+(v.iso-1);return "相对基准 <b>"+(off>0?"+":"")+off+" 档</b>，"+(off>0?"画面偏亮。":off<0?"画面偏暗。":"接近基准曝光。");
   case"depth":var blur=Math.max(0,(6-v.aperture)*1.7+v.focal*1.1-v.distance*1.15);return blur>5?"背景<b>明显虚化</b>。":"前后景<b>都较清晰</b>。";
   case"focal":return "<b>"+[16,24,35,50,85,200][v.focal]+"mm</b> · 距离 <b>"+[1,2,4,8][v.distance]+"m</b>，取景框随焦距变窄。";
   case"whitebalance":var d=v.wb-v.temp;return "光源 <b>"+[2800,3200,4500,5500,6500,8000][v.temp]+"K</b> · 设定 <b>"+[2800,3200,4500,5500,6500,8000][v.wb]+"K</b>，"+(d>0?"画面偏暖。":d<0?"画面偏冷。":"接近中性。");
   case"light":return "<b>"+["顺光","前侧光","侧光","侧逆光","逆光","顶光"][v.angle]+"</b> · <b>"+(v.quality===1?"柔光":"硬光")+"</b>，"+(v.quality===1?"阴影边缘扩散。":"投影边缘清晰。");
   case"composition":return "<b>"+["三分线","中心对称","对角引导","黄金分割"][v.guide]+"</b> · 主体在 <b>"+["左三分","右上交点","正中","左下","右缘"][v.position]+"</b>。";
   case"framing":return "<b>"+["远景","全景","中景","近景","特写","大特写"][v.shot]+"</b> · <b>"+["平拍","仰拍","俯拍"][v.angle]+"</b>。";
  }
  return "";
}
function defaults(lab){var v={};lab.params.forEach(function(p){v[p.id]=p.value});return v}
function stopText(p,v){
  if(!p.unit)return String(p.stops[v]);
  var isNum=typeof p.stops[v]==="number";
  if(p.unit==="ISO")return "ISO "+p.stops[v];
  return isNum?p.unit+p.stops[v]:String(p.stops[v]);
}

function render(root,r){
  var parts=r.path.split("/");
  if(parts[1])return labPage(root,parts[1]);
  index(root);
}
function index(root){
  var done=PLL.store.get("labs.completed")||{};
  root.innerHTML='<div class="page">'+U.pageHead("EXPERIMENTS","摄影参数实验","七个可操作的视觉实验。每个实验只演示一个原理：调参数，看画面怎么变，再读原因。")+
   '<div class="exp-list">'+PLL.LABS_DATA.map(function(l){
     return '<a class="exp-item" href="#/lab/'+l.id+'"><span class="exp-no">'+l.no+'</span>'+
      '<span class="exp-body"><b>'+esc(l.title)+'</b><i>'+esc(l.question)+'</i></span>'+
      '<span class="exp-meta">'+esc(l.chapter)+(done[l.id]?' · 已完成':'')+'</span></a>';
   }).join("")+'</div></div>';
}function labPage(root,id){
  var lab=PLL.LABS_BY_ID[id];
  if(!lab){root.innerHTML='<div class="page">'+U.pageHead("ERROR","实验不存在","请从实验索引重新进入。")+U.ui.backLink("#/lab","返回实验索引")+'</div>';return}
  var v=defaults(lab);
  var done=PLL.store.get("labs.completed")||{};
  root.innerHTML='<div class="page lab-page">'+
   '<div class="lab-top">'+U.ui.backLink("#/lab","实验索引")+'<span class="tag">'+esc(lab.chapter)+'</span></div>'+
   U.pageHead("实验 "+lab.no,lab.title,lab.question)+
   '<div class="lab-bench">'+
    '<figure class="lab-stage"><canvas id="labCanvas" width="'+W+'" height="'+H+'" aria-label="教学模拟画面：'+esc(lab.title)+'"></canvas>'+
     '<figcaption id="labDyn" aria-live="polite"></figcaption></figure>'+
    '<div class="lab-panel">'+
     '<div class="lab-panel-head">当前参数</div>'+
     '<div id="labCtrls"></div>'+
     '<div class="lab-actions">'+
      '<button class="btn ghost small" id="labReset">'+'恢复初始</button>'+
      '<button class="btn small" id="labDone"'+(done[lab.id]?' disabled':'')+'>'+PLL.icon("check")+(done[lab.id]?'已完成':'标记已完成')+'</button>'+
     '</div>'+
    '</div>'+
   '</div>'+
   '<section class="lab-read"><h2>为什么会这样</h2><p>'+esc(lab.explain)+'</p>'+
    '<p class="lab-sum">'+esc(lab.summary)+'</p></section>'+
   '<section class="lab-scope"><h2>教学模拟的范围与限制</h2>'+
    '<dl><dt>性质</dt><dd>'+esc(lab.simulation.nature)+'</dd>'+
    '<dt>演示范围</dt><dd>'+esc(lab.simulation.scope)+'</dd>'+
    '<dt>不包含</dt><dd>'+esc(lab.simulation.limits)+'</dd></dl></section>'+
   '<div class="lab-foot"><div class="chips">'+lab.knowledge.map(U.ui.chapterChip).join("")+
    '<a class="chip" href="#/practice?chapter='+lab.chapter+'">'+PLL.icon("quiz")+'本章练习</a></div></div>'+
   '</div>';
  build(v);sync(v);
  on($("#labReset"),"click",function(){v=defaults(lab);build(v);sync(v)});
  on($("#labDone"),"click",function(){
    var d=PLL.store.get("labs.completed")||{};d[lab.id]={ts:U.now()};
    PLL.store.set("labs.completed",d);
    PLL.store.set("labs.lastLab",lab.id);
    var b=$("#labDone");b.innerHTML=PLL.icon("check")+"已完成";b.disabled=true;
    U.ui.toast("已记入学习记录");
  });
  function build(vals){
    $("#labCtrls").innerHTML=lab.params.map(function(p){
      return '<div class="ctrl"><div class="ctrl-head"><label for="lp_'+p.id+'">'+esc(p.label)+'</label><output id="lo_'+p.id+'">'+esc(stopText(p,vals[p.id]))+'</output></div>'+
       '<input type="range" id="lp_'+p.id+'" data-lp="'+p.id+'" min="'+p.min+'" max="'+p.max+'" step="1" value="'+vals[p.id]+'" aria-describedby="ls_'+p.id+'">'+
       '<div class="scale" id="ls_'+p.id+'"><span>'+esc(p.scale[0])+'</span><span>'+esc(p.scale[1])+'</span></div></div>';
    }).join("");
    $$("[data-lp]").forEach(function(inp){on(inp,"input",function(){v[inp.dataset.lp]=Number(inp.value);sync(v)})});
  }
  function sync(vals){
    lab.params.forEach(function(p){var o=$("#lo_"+p.id);if(o)o.textContent=stopText(p,vals[p.id])});
    var ctx=$("#labCanvas"),c=ctx.getContext("2d");
    c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,W,H);
    SCENES[lab.id](c,vals);
    var dyn=$("#labDyn");if(dyn)dyn.innerHTML=dynamic(lab,vals);
  }
}
PLL.Labs={render:render,scene:SCENES,exposureOff:exposureOff};
}());
