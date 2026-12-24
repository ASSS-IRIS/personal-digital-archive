/* 学习路径：把 PH-01…PH-12 组织为五个阶段。
   只做教学组织，不改变任何知识内容的事实与专业关系。
   labs / analysis / works 均按「确实存在且有教学依据」填写，没有就留空数组。 */
window.PLL = window.PLL || {};
(function(){
"use strict";

PLL.PATHS = [
 {
  no:"阶段一",
  id:"stage-1",
  title:"相机与曝光基础",
  en:"CAMERA & EXPOSURE",
  goal:"先弄清相机怎么把光变成图像：镜头与焦距决定视角，曝光三要素决定亮度，对焦决定清晰范围。",
  chapters:["PH-03","PH-04","PH-05"],
  labs:["focal","exposure","depth"],
  cameraParts:["lens","aperture","shutter","iso","dial","focus"],
  analysisFocus:"观察并描述一张图片的清晰范围与视角：哪些地方清楚、哪些地方模糊。",
  outcome:"能说出曝光三角的互相补偿关系，并解释为什么等效曝光不等于等效画面。"
 },
 {
  no:"阶段二",
  id:"stage-2",
  title:"光线、色彩与影调",
  en:"LIGHT, COLOR & TONE",
  goal:"理解光线是摄影的原料：方向与光质决定形状，色温决定色彩倾向，影调与动态范围决定层次。",
  chapters:["PH-08","PH-07","PH-06","PH-09","PH-12"],
  labs:["light","whitebalance"],
  cameraParts:["whitebalance","flash","metering"],
  analysisFocus:"识别一张图片的光线方向、光质、冷暖倾向与明暗层次。",
  outcome:"能判断一张图片用了什么光、偏暖还是偏冷、亮部与暗部是否还有细节。"
 },
 {
  no:"阶段三",
  id:"stage-3",
  title:"构图、景别与摄影表达",
  en:"COMPOSITION & FRAMING",
  goal:"从「拍清楚」走向「有表达」：构图组织视觉关系，景别与角度决定叙述立场。",
  chapters:["PH-10","PH-11","PH-02"],
  labs:["composition","framing"],
  cameraParts:["viewfinder"],
  analysisFocus:"识别构图方式、景别与拍摄角度，并解释它们如何引导视线。",
  outcome:"能说明一张图片的视觉中心在哪里、视线怎么走、景别为什么这样选。"
 },
 {
  no:"阶段四",
  id:"stage-4",
  title:"图片观察与分析",
  en:"OBSERVING & ANALYZING",
  goal:"把前面学到的技术语言变成一套可重复的分析方法：观察 → 描述 → 识别 → 解释 → 评价。",
  chapters:["PH-01"],
  labs:[],
  cameraParts:[],
  analysisFocus:"用五步流程完整分析一张图片，并对照经典作品检验自己的判断。",
  outcome:"能独立写出一份结构完整的图片分析，而不是只说「好看」。",
  note:"本阶段不设新实验：分析能力靠真实图片训练，工具在图片分析模块中提供。"
 },
 {
  no:"阶段五",
  id:"stage-5",
  title:"综合练习与作品评价",
  en:"INTEGRATION & EVALUATION",
  goal:"回到整体：把知识、观察与判断合并使用，通过练习与作品评价检验掌握程度。",
  chapters:[],
  labs:[],
  cameraParts:[],
  analysisFocus:"对经典作品做完整分析，并与自己的判断对照。",
  outcome:"能对一件作品给出有依据的评价，包括优点、局限与改进方向。",
  note:"本阶段不再引入新知识，全部由练习中心与作品赏析支撑。"
 }
];

/* 阶段 → 入口路由 */
PLL.PATHS.forEach(function(p){
  p.chapterList=p.chapters.map(function(id){return PLL.knowledgeById?PLL.knowledgeById(id):null}).filter(Boolean);
});
}());
