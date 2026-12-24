/* 考试蓝图（V1.2 新增）
   原则：
     1. 蓝图是「生成规则」，不是「随机抽题」：每个蓝图都声明覆盖范围（章节 / 知识点）与题型权重；
     2. 章节考试不抽题——直接使用该章全部已审核题目，避免用固定题量冒充完整考试；
     3. 综合模拟考试按「每个知识点 1 题」生成，生成后必须核对实际覆盖并如实报告缺口；
     4. REVIEW 题一律不进入任何考试。
   数据版本：EXAM_BLUEPRINT_VERSION，用于将来调整蓝图时识别旧试卷。 */
window.PLL = window.PLL || {};
(function () {
"use strict";

var VERSION = 1;

/* 题型权重（百分比）。用于在「每个知识点至少 1 题」的前提下尽量贴近题型分布。 */
var TYPE_WEIGHTS = {
  single: 40, multiple: 12, truefalse: 28, definition: 4, short: 10, case: 6
};

var OBJECTIVE = ["single", "multiple", "truefalse"];
var SUBJECTIVE = ["definition", "short", "case"];

/* ── 专项考试：声明覆盖的知识点范围 ──
   mode:"all"     使用范围内全部已审核题目，不抽取、不截断；
   mode:"per-kp"  按「每个知识点至少 1 题」生成，生成后核对实际覆盖并如实报告缺口。 */
var SPECIALS = [
 {id:"exam-exposure", title:"曝光专项", en:"EXPOSURE", mode:"per-kp", perKp:1,
  desc:"覆盖 PH-04 曝光系统的全部知识点：光圈与光圈系数、快门速度、ISO、曝光三角、EV 与档位、等效曝光、P/Av/Tv/M 模式、测光方式、曝光补偿。",
  chapters:["PH-04"], kps:[], typeWeights:TYPE_WEIGHTS, durationMin:35},
 {id:"exam-camera-lens", title:"相机与镜头专项", en:"CAMERA & LENS", mode:"per-kp", perKp:1,
  desc:"覆盖 PH-03 的全部知识点：相机分类与画幅、焦距与视角、镜头类型、放大倍率与微距、夸大前景、桶形与枕形畸变、透视与畸变的区别。",
  chapters:["PH-03"], kps:[], typeWeights:TYPE_WEIGHTS, durationMin:30},
 {id:"exam-focus-dof", title:"对焦与景深专项", en:"FOCUS & DEPTH OF FIELD", mode:"per-kp", perKp:1,
  desc:"覆盖 PH-05 的全部知识点：对焦方式、景深、景深三要素、超焦距、背景虚化、弥散圆、景深预览。",
  chapters:["PH-05"], kps:[], typeWeights:TYPE_WEIGHTS, durationMin:25},
 {id:"exam-light-color", title:"光线与色彩专项", en:"LIGHT & COLOR", mode:"per-kp", perKp:1,
  desc:"覆盖 PH-08 光线基础、PH-07 白平衡与色温、PH-06 滤镜与影调三个章节的全部知识点。",
  chapters:["PH-08","PH-07","PH-06"], kps:[], typeWeights:TYPE_WEIGHTS, durationMin:45},
 {id:"exam-composition", title:"构图专项", en:"COMPOSITION", mode:"per-kp", perKp:1,
  desc:"覆盖 PH-10 构图与 PH-11 景别与拍摄角度两个章节的全部知识点。",
  chapters:["PH-10","PH-11"], kps:[], typeWeights:TYPE_WEIGHTS, durationMin:35},
 {id:"exam-history", title:"摄影史专项", en:"HISTORY & CRITIQUE", mode:"per-kp", perKp:1,
  desc:"覆盖 PH-01 摄影史与摄影流派、PH-02 好摄影作品的基本要求两个章节的全部知识点。",
  chapters:["PH-01","PH-02"], kps:[], typeWeights:TYPE_WEIGHTS, durationMin:30},
 {id:"exam-case", title:"综合案例专项", en:"CASE ANALYSIS", mode:"all",
  desc:"全部案例分析题，训练从画面现象回到摄影原理的分析能力。题量取决于题库中案例题的总数。",
  chapters:[], kps:[], types:["case"], typeWeights:{case:100}, durationMin:45}
];

/* ── 综合模拟考试：PH-01 至 PH-12 全部章节，每个知识点 1 题 ── */
var COMPREHENSIVE = {
  id:"exam-comprehensive", title:"综合模拟考试", en:"COMPREHENSIVE MOCK", mode:"per-kp", perKp:1,
  desc:"覆盖 PH-01 至 PH-12 全部章节的每一个已审核知识点，每个知识点至少 1 题。题量由实际覆盖结果决定，不做固定题量抽取。",
  chapters:["PH-01","PH-02","PH-03","PH-04","PH-05","PH-06","PH-07","PH-08","PH-09","PH-10","PH-11","PH-12"],
  kps:[], typeWeights:TYPE_WEIGHTS, durationMin:90
};

/* ── 章节考试：由章节 ID 动态生成，不抽题 ──
   题目范围 = 章节字段属于该章的题目 ∪ 知识点落在该章的题目（少量跨章关联题）。
   跨章题会让同一道题出现在多个章节考试里，这是覆盖优先的取舍，说明页如实写明。 */
function chapterExam(cid) {
  var k = PLL.knowledgeById(cid);
  return {
    id:"exam-chapter-" + cid, kind:"chapter", mode:"all", title:(cid + " 章节考试"),
    en:"CHAPTER EXAM",
    desc:"覆盖 " + cid + " " + (k ? k.title : "") + " 的全部知识点，题目为与这些知识点相关的全部已审核题目（含少量跨章关联题），不抽取、不截断。",
    chapters:[cid], kps:[], typeWeights:TYPE_WEIGHTS, durationMin:0
  };
}

/* ── 知识点练习：由知识点 ID 动态生成 ── */
function kpExam(kpid) {
  var k = PLL.kpById(kpid);
  return {
    id:"exam-kp-" + kpid, kind:"kp", mode:"all", title:(kpid + " 知识点练习"),
    en:"KNOWLEDGE POINT",
    desc:"围绕「" + (k ? k.title : kpid) + "」的全部已审核题目。",
    chapters:k ? [k.chapter] : [], kps:[kpid], typeWeights:TYPE_WEIGHTS, durationMin:0
  };
}

PLL.EXAM_BLUEPRINT_VERSION = VERSION;
PLL.EXAM_TYPE_WEIGHTS = TYPE_WEIGHTS;
PLL.EXAM_OBJECTIVE = OBJECTIVE;
PLL.EXAM_SUBJECTIVE = SUBJECTIVE;
PLL.EXAM_SPECIALS = SPECIALS;
PLL.EXAM_COMPREHENSIVE = COMPREHENSIVE;
PLL.chapterExam = chapterExam;
PLL.kpExam = kpExam;

/* 按蓝图 ID 解析蓝图。支持 chapter:PH-04 与 kp:PH04-K01 两种动态蓝图。 */
PLL.resolveBlueprint = function (bpId) {
  if (!bpId) return null;
  if (bpId.indexOf("chapter:") === 0) {
    var cid = bpId.slice(8);
    return PLL.knowledgeById(cid) ? chapterExam(cid) : null;
  }
  if (bpId.indexOf("kp:") === 0) {
    var kpid = bpId.slice(3);
    return PLL.kpById(kpid) ? kpExam(kpid) : null;
  }
  if (bpId === COMPREHENSIVE.id) return COMPREHENSIVE;
  for (var i = 0; i < SPECIALS.length; i++) if (SPECIALS[i].id === bpId) return SPECIALS[i];
  return null;
};

/* 蓝图的知识点范围：显式 kps 优先，否则取声明章节下的全部知识点。 */
PLL.blueprintScope = function (bp) {
  var ids = [], seen = {};
  (bp.kps || []).forEach(function (id) { if (!seen[id]) { seen[id] = 1; ids.push(id); } });
  (bp.chapters || []).forEach(function (cid) {
    PLL.kpsOfChapter(cid).forEach(function (k) { if (!seen[k.id]) { seen[k.id] = 1; ids.push(k.id); } });
  });
  return ids;
};
}());
