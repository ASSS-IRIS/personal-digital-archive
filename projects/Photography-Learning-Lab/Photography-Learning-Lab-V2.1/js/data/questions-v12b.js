/* V1.2 扩充题库（PH-08 至 PH-12）
   原则与命名同 js/data/questions-v12.js。
   量表字段：{dim, pts, desc}。 */
window.PLL = window.PLL || {};
(function () {
"use strict";

function rubric(ref, key, criteria, variants) {
  return {
    referenceAnswer: ref, keyPoints: key, criteria: criteria, acceptableVariants: variants || [],
    limitations: "本项目没有后端与语义评分模型，无法判断你的表述是否正确。请对照参考答案与评分量表自行评估；系统只记录你的自评结果，不产出任何机器分数。"
  };
}

var ADD = [];

/* ═══════════════ PH-08 光线基础 ═══════════════ */

ADD.push({id:"EX-V12-47",original_id:null,origin:"extended",type:"single",
 question_original:"「光比」指的是（ ）。",
 options:["A、光源与被摄体之间的距离","B、主体亮面与暗面的亮度比","C、镜头的最大光圈与最小光圈之比","D、环境光与闪光灯的功率比"],
 answer:"B",chapter:"PH-08",knowledge_points:["PH-08"],kps:["PH08-K02"],difficulty:1,status:"VERIFIED",
 explanation:"光比是主体亮面与暗面的亮度比，决定画面的明暗反差与情绪强度。",
 perOptionExplanation:["这是物距，不是光比","符合本章定义","这是光圈范围，不是光比","与光比不是同一概念"],
 reference_sources:[] });

ADD.push({id:"EX-V12-48",original_id:null,origin:"extended",type:"truefalse",
 question_original:"光比越大，画面的明暗反差通常越强；光比越小，明暗过渡越平缓。",
 answer:true,chapter:"PH-08",knowledge_points:["PH-08"],kps:["PH08-K02"],difficulty:2,status:"VERIFIED",
 explanation:"正确。光比是主体亮面与暗面的亮度比，光比越大明暗反差越强，光比越小过渡越平缓。",
 perOptionExplanation:[],reference_sources:[] });

ADD.push({id:"EX-V12-49",original_id:null,origin:"extended",type:"short",
 question_original:"简述题：如何判断现场光是硬光还是柔光？请给出可观察的判断依据，并各举一个典型场景。",
 chapter:"PH-08",knowledge_points:["PH-08"],kps:["PH08-K01","PH08-K06"],difficulty:2,status:"VERIFIED",
 explanation:"考查光质的可观察判据。",
 grading_rubric:rubric(
  "判断光质主要看投影与明暗过渡：硬光（直射光）投影边缘清晰、明暗对比强烈；柔光（散射光）投影边缘模糊、明暗过渡柔和。典型硬光场景是正午直射阳光、未加柔光附件的裸灯；典型柔光场景是阴天透过云层的散射光、加了柔光箱或经天花板反射的跳闪。发光面积越小越接近点光源、越硬；有效发光面积越大越柔。",
  ["硬光：投影边缘清晰、明暗对比强烈","柔光：投影边缘模糊、过渡柔和","发光面积决定光质","阴天散射光与柔光箱属于柔光"],
  [{dim:"知识准确性",pts:4,desc:"判据是否正确"},
   {dim:"内容完整性",pts:3,desc:"是否给出两类典型场景"},
   {dim:"逻辑结构",pts:2,desc:"是否由判据推到场景"},
   {dim:"专业表达",pts:1,desc:"术语是否准确"}],
  ["也可以从「有效发光面积」这一角度解释，只要判据与结论一致即可。"]),
 reference_sources:[] });

ADD.push({id:"EX-V12-50",original_id:null,origin:"extended",type:"single",
 question_original:"要表现一件粗糙陶器表面的纹理，最合适的光位是（ ）。",
 options:["A、顺光","B、侧光","C、顶光","D、正面平光"],
 answer:"B",chapter:"PH-08",knowledge_points:["PH-08"],kps:["PH08-K05"],difficulty:2,status:"VERIFIED",
 explanation:"侧光与逆光常强调物体纹理和轮廓；顺光受光均匀但立体感较弱。粗糙表面更适合用侧光表现纹理。",
 perOptionExplanation:["顺光受光均匀，立体感较弱","符合本章表述","顶光会在物体上方形成阴影，但不是表现纹理的首选","正面平光同样削弱立体感"],
 reference_sources:[] });

ADD.push({id:"EX-V12-51",original_id:null,origin:"extended",type:"truefalse",
 question_original:"顺光受光均匀、色彩还原好，但画面立体感通常较弱。",
 answer:true,chapter:"PH-08",knowledge_points:["PH-08"],kps:["PH08-K05"],difficulty:1,status:"VERIFIED",
 explanation:"正确。顺光受光均匀但立体感较弱；侧光与逆光更能强调纹理和轮廓。",
 perOptionExplanation:[],reference_sources:[] });

ADD.push({id:"EX-V12-52",original_id:null,origin:"extended",type:"single",
 question_original:"下列哪种光线属于典型的散射光（柔光）？（ ）",
 options:["A、正午直射阳光","B、阴天透过云层的光","C、未加柔光附件的裸灯","D、低角度直射侧光"],
 answer:"B",chapter:"PH-08",knowledge_points:["PH-08"],kps:["PH08-K06","PH08-K01"],difficulty:1,status:"VERIFIED",
 explanation:"阴天透过云层的散射光优于正午直射阳光、低角度直射侧光与未加柔光箱的裸灯，是典型的柔光来源。",
 perOptionExplanation:["正午直射阳光是硬光","符合本章表述","裸灯是硬光","直射侧光是硬光"],
 reference_sources:[] });

ADD.push({id:"EX-V12-53",original_id:null,origin:"extended",type:"case",
 question_original:"案例分析：你要在室内拍一张人物从深色背景中清晰分离的半身照。现场只有一盏可移动的灯和一面浅色墙。请给出一套基础布光方案，说明每盏灯（或每个反光面）承担的角色，以及如果只有一盏灯时如何取舍。",
 chapter:"PH-08",knowledge_points:["PH-08"],kps:["PH08-K04","PH08-K07","PH08-K01"],difficulty:3,status:"VERIFIED",
 explanation:"考查基础光型的分工与取舍。",
 grading_rubric:rubric(
  "基础布光以主光定调、辅助光控制阴影、轮廓光分离主体，再用修饰光与背景光补充。方案：把灯作为主光放在前侧方塑造形体；用浅色墙反射主光或加一盏弱灯作为辅助光，控制面部阴影；再从人物后方打一盏轮廓光把主体从深色背景中分离出来。只有一盏灯时，优先保证主光塑造形体，并用浅色墙反射补出辅助光；若背景很深、主体贴不出来了，再把灯移到侧后方兼作轮廓光，代价是面部会偏暗、需要靠反光面补光。",
  ["主光塑造形体、辅助光控制阴影、轮廓光分离主体","修饰光与背景光为补充","只有一盏灯时优先保证主光","浅色墙可作反光面提供辅助光"],
  [{dim:"问题识别",pts:3,desc:"是否识别出分离主体是核心需求"},
   {dim:"原理应用",pts:5,desc:"各光型分工是否用对"},
   {dim:"分析逻辑",pts:4,desc:"取舍理由是否成立"},
   {dim:"结论与方案",pts:3,desc:"方案是否可执行"}],
  ["也可以提出用跳闪或柔光箱改善光质，只要说明各光型角色即可。"]),
 reference_sources:[] });

/* ═══════════════ PH-09 动态范围 ═══════════════ */

ADD.push({id:"EX-V12-54",original_id:null,origin:"extended",type:"single",
 question_original:"「动态范围」指的是（ ）。",
 options:["A、镜头能覆盖的焦段范围","B、场景或传感器能同时记录的最亮与最暗亮度之比","C、画面中运动物体的速度范围","D、相机可用的 ISO 范围"],
 answer:"B",chapter:"PH-09",knowledge_points:["PH-09"],kps:["PH09-K01"],difficulty:1,status:"VERIFIED",
 explanation:"动态范围是场景或传感器能同时记录的最亮与最暗亮度之比；超出范围会出现高光溢出或阴影死黑。",
 perOptionExplanation:["这是变焦范围","符合本章定义","与运动速度无关","这是感光度范围"],
 reference_sources:[] });

ADD.push({id:"EX-V12-55",original_id:null,origin:"extended",type:"truefalse",
 question_original:"当场景的亮度范围超出传感器的动态范围时，画面会出现高光溢出或阴影死黑，细节无法恢复。",
 answer:true,chapter:"PH-09",knowledge_points:["PH-09"],kps:["PH09-K01"],difficulty:2,status:"VERIFIED",
 explanation:"正确。超出动态范围的部分无法被同时记录，会出现高光溢出或阴影死黑，细节在后期也无法恢复。",
 perOptionExplanation:[],reference_sources:[] });

ADD.push({id:"EX-V12-56",original_id:null,origin:"extended",type:"short",
 question_original:"简述题：说明「动态范围」与「曝光宽容度」的区别，以及它们对拍摄与后期处理的影响。",
 chapter:"PH-09",knowledge_points:["PH-09"],kps:["PH09-K01","PH09-K02","PH09-K03"],difficulty:3,status:"VERIFIED",
 explanation:"考查两个常被混用的概念的差别。",
 grading_rubric:rubric(
  "动态范围是场景或传感器能同时记录的最亮与最暗亮度之比，描述的是「能同时装下多少」；曝光宽容度是曝光偏离标准值后仍能获得可用影像的余量，描述的是「偏了还能救回多少」。动态范围主要由场景与传感器决定；宽容度与文件格式、感光材料有关，负片与 RAW 通常大于 JPEG。拍摄高反差场景时，优先用 RAW 保留更多宽容度，并配合合理测光或包围曝光，为后期留余地。",
  ["动态范围：能同时记录的最亮与最暗之比","曝光宽容度：偏离标准后仍可用的余量","负片与 RAW 的宽容度通常大于 JPEG","高反差场景优先 RAW 并配合测光或包围曝光"],
  [{dim:"知识准确性",pts:4,desc:"两个概念是否区分正确"},
   {dim:"内容完整性",pts:3,desc:"是否说明对拍摄与后期的影响"},
   {dim:"逻辑结构",pts:2,desc:"对比是否清楚"},
   {dim:"专业表达",pts:1,desc:"术语是否准确"}],
  ["也可以用具体场景举例说明，只要不把两者说成同一个指标即可。"]),
 reference_sources:[] });

ADD.push({id:"EX-V12-57",original_id:null,origin:"extended",type:"single",
 question_original:"「曝光宽容度」的含义是（ ）。",
 options:["A、相机允许的最大曝光时间","B、曝光偏离标准值后仍能获得可用影像的余量","C、传感器能记录的最亮与最暗之比","D、镜头光圈的可调范围"],
 answer:"B",chapter:"PH-09",knowledge_points:["PH-09"],kps:["PH09-K02"],difficulty:2,status:"VERIFIED",
 explanation:"曝光宽容度是曝光偏离标准值后仍能获得可用影像的余量；负片与 RAW 通常大于 JPEG。",
 perOptionExplanation:["与最大曝光时间无关","符合本章定义","这是动态范围","这是光圈范围"],
 reference_sources:[] });

ADD.push({id:"EX-V12-58",original_id:null,origin:"extended",type:"truefalse",
 question_original:"RAW 文件的曝光宽容度通常大于 JPEG，因此高反差场景更适合用 RAW 拍摄。",
 answer:true,chapter:"PH-09",knowledge_points:["PH-09"],kps:["PH09-K02","PH09-K03"],difficulty:2,status:"VERIFIED",
 explanation:"正确。RAW 保存未去马赛克、未经白平衡与色彩空间转换的传感器数据，曝光宽容度通常大于 JPEG；高反差场景优先 RAW 并配合合理测光或包围曝光。",
 perOptionExplanation:[],reference_sources:[] });

ADD.push({id:"EX-V12-59",original_id:null,origin:"extended",type:"single",
 question_original:"区域曝光法作为控制动态范围的方法，其核心做法是（ ）。",
 options:["A、把画面平均分成若干区域并全部曝光相同","B、把亮度划区并预先决定各区在最终影像中的落点","C、用滤镜压暗整个画面","D、只拍摄画面中最亮的部分"],
 answer:"B",chapter:"PH-09",knowledge_points:["PH-09"],kps:["PH09-K05"],difficulty:2,status:"VERIFIED",
 explanation:"区域曝光法把亮度划区并预先决定各区在最终影像中的落点，是控制动态范围的系统方法。",
 perOptionExplanation:["区域曝光法不是平均曝光","符合本章表述","滤镜不是区域曝光法的核心","区域曝光法关注的是各区落点而非只拍亮部"],
 reference_sources:[] });

ADD.push({id:"EX-V12-60",original_id:null,origin:"extended",type:"truefalse",
 question_original:"区域曝光法要求在拍摄前就预先决定画面各亮度区域在最终影像中的落点，而不是拍完再补救。",
 answer:true,chapter:"PH-09",knowledge_points:["PH-09"],kps:["PH09-K05"],difficulty:2,status:"VERIFIED",
 explanation:"正确。区域曝光法的核心是预先决定各亮度区在最终影像中的落点，属于拍摄前的系统控制方法。",
 perOptionExplanation:[],reference_sources:[] });

/* ═══════════════ PH-10 构图 ═══════════════ */

ADD.push({id:"EX-V12-61",original_id:null,origin:"extended",type:"single",
 question_original:"关于「对称与平衡」，下列说法正确的是（ ）。",
 options:["A、只有完全对称的构图才能达到平衡","B、对称带来稳定庄重；非对称平衡靠视觉重量（大小、明暗、色彩、位置）达成","C、非对称构图一定不稳定","D、平衡只与主体大小有关"],
 answer:"B",chapter:"PH-10",knowledge_points:["PH-10"],kps:["PH10-K01"],difficulty:2,status:"VERIFIED",
 explanation:"对称带来稳定庄重；非对称平衡靠视觉重量（大小、明暗、色彩、位置）达成，平衡不只取决于对称。",
 perOptionExplanation:["非对称同样可以平衡","符合本章表述","非对称可以通过视觉重量达成平衡","视觉重量还涉及明暗、色彩与位置"],
 reference_sources:[] });

ADD.push({id:"EX-V12-62",original_id:null,origin:"extended",type:"short",
 question_original:"简述题：说明「对称」与「非对称平衡」的区别，并各举一个适合的拍摄题材。",
 chapter:"PH-10",knowledge_points:["PH-10"],kps:["PH10-K01","PH10-K04"],difficulty:2,status:"VERIFIED",
 explanation:"考查两种平衡方式的差别与适用题材。",
 grading_rubric:rubric(
  "对称是画面左右或上下在形、明暗、色彩上基本镜像对应，带来稳定、庄重、秩序感，适合建筑正面、宗教或纪念性场景、正式合影。非对称平衡不追求镜像，而是靠视觉重量达成平衡——一个较大的暗色主体可以与一个较小但明亮的陪体相互制衡；它更灵活，适合街拍、风光与需要动感的画面。关键在于主体与陪体的重量分配，而不是是否镜像。",
  ["对称带来稳定庄重","非对称平衡靠视觉重量达成","视觉重量包括大小、明暗、色彩、位置","主体与陪体不应喧宾夺主"],
  [{dim:"知识准确性",pts:4,desc:"两种平衡方式是否区分正确"},
   {dim:"内容完整性",pts:3,desc:"是否各举出合适题材"},
   {dim:"逻辑结构",pts:2,desc:"对比是否清楚"},
   {dim:"专业表达",pts:1,desc:"术语是否准确"}],
  ["也可以从「视觉重量」的角度解释非对称平衡，只要不把平衡说成只能靠对称实现即可。"]),
 reference_sources:[] });

ADD.push({id:"EX-V12-63",original_id:null,origin:"extended",type:"single",
 question_original:"「统一与变化」在构图中的含义是（ ）。",
 options:["A、画面中所有元素必须完全相同","B、重复的形与节奏建立秩序，局部变化避免呆板","C、画面必须包含多种完全不同的元素","D、主体必须放在画面正中"],
 answer:"B",chapter:"PH-10",knowledge_points:["PH-10"],kps:["PH10-K02"],difficulty:2,status:"VERIFIED",
 explanation:"统一与变化指重复的形与节奏建立秩序，局部变化避免呆板；两者需要并存。",
 perOptionExplanation:["完全相同会呆板","符合本章表述","过多不同元素会割裂画面","与主体位置无关"],
 reference_sources:[] });

ADD.push({id:"EX-V12-64",original_id:null,origin:"extended",type:"truefalse",
 question_original:"构图中的「统一」与「变化」需要并存：只有统一会呆板，只有变化会割裂。",
 answer:true,chapter:"PH-10",knowledge_points:["PH-10"],kps:["PH10-K02","PH10-K03"],difficulty:2,status:"VERIFIED",
 explanation:"正确。重复的形与节奏建立秩序（统一），局部变化避免呆板（变化）；对比制造重点，调和让画面不割裂。",
 perOptionExplanation:[],reference_sources:[] });

ADD.push({id:"EX-V12-65",original_id:null,origin:"extended",type:"single",
 question_original:"下列哪项最能说明「对比与调和」的关系？（ ）",
 options:["A、对比制造重点，调和让画面不割裂","B、对比越多越好，不需要调和","C、调和会削弱对比，所以应当避免","D、对比与调和是同一个意思"],
 answer:"A",chapter:"PH-10",knowledge_points:["PH-10"],kps:["PH10-K03"],difficulty:2,status:"VERIFIED",
 explanation:"明暗、大小、冷暖、疏密对比制造重点；调和让画面不割裂。二者配合使用。",
 perOptionExplanation:["符合本章表述","对比过多会让画面割裂","调和与对比配合使用","两者含义不同"],
 reference_sources:[] });

ADD.push({id:"EX-V12-66",original_id:null,origin:"extended",type:"truefalse",
 question_original:"构图中的对比（如明暗、大小、冷暖、疏密）可以制造视觉重点，但对比过多会让画面割裂，需要用调和来平衡。",
 answer:true,chapter:"PH-10",knowledge_points:["PH-10"],kps:["PH10-K03"],difficulty:2,status:"VERIFIED",
 explanation:"正确。对比制造重点，调和让画面不割裂；两者需要平衡。",
 perOptionExplanation:[],reference_sources:[] });

ADD.push({id:"EX-V12-67",original_id:null,origin:"extended",type:"single",
 question_original:"关于取景器或相机内的构图辅助线，下列说法正确的是（ ）。",
 options:["A、辅助线会改变画面内容","B、辅助线是取景参考，用于辅助判断主体位置与视线流动","C、打开辅助线后拍摄的照片会带上线条","D、辅助线只能用于三分法"],
 answer:"B",chapter:"PH-10",knowledge_points:["PH-10"],kps:["PH10-K07"],difficulty:1,status:"VERIFIED",
 explanation:"构图辅助线（三分线、中心十字、对角线、黄金分割等）是取景参考，用于辅助判断主体位置与视线流动，不改变画面内容，也不会被拍进照片。",
 perOptionExplanation:["辅助线不改变画面内容","符合本章表述","辅助线不会被拍进照片","辅助线有多种类型"],
 reference_sources:[] });

ADD.push({id:"EX-V12-68",original_id:null,origin:"extended",type:"truefalse",
 question_original:"构图辅助线只是取景参考，开启后拍摄的照片不会带上这些线条。",
 answer:true,chapter:"PH-10",knowledge_points:["PH-10"],kps:["PH10-K07"],difficulty:1,status:"VERIFIED",
 explanation:"正确。辅助线是取景参考，不改变画面内容，也不会被记录进照片。",
 perOptionExplanation:[],reference_sources:[] });

ADD.push({id:"EX-V12-69",original_id:null,origin:"extended",type:"case",
 question_original:"案例分析：你拍了一张风光照，画面中有一条道路从左下角延伸向远处的房子，但房子很小、几乎看不见，观众看完不知道该看哪里。请分析问题所在，并给出至少两种改进方案，说明每种方案如何利用视觉引导。",
 chapter:"PH-10",knowledge_points:["PH-10"],kps:["PH10-K05","PH10-K04","PH10-K06"],difficulty:3,status:"VERIFIED",
 explanation:"考查视觉引导与主体关系的综合应用。",
 grading_rubric:rubric(
  "问题在于视觉引导线（道路）把视线带向了一个不明确、且视觉重量不足的终点，主体（房子）没有被有效强调。改进方案一：改变机位或焦距，让房子在画面中更大、更亮或与背景形成明暗对比，道路仍然作为引导线把视线带向它。方案二：把房子放在三分线交点附近，并用前景或暗部压住画面边缘，使道路的线条更明确地指向主体。方案三：裁掉或避开与道路无关的杂乱区域，减少分散注意力的陪体。核心是：引导线的终点必须是明确的主体，主体要有足够的视觉重量。",
  ["视觉引导利用线条、方向、明暗与视线把观看路径引向主体","主体承载表达，陪体不应喧宾夺主","三分法可作为主体位置的参考","引导线的终点必须是明确的主体"],
  [{dim:"问题识别",pts:4,desc:"是否准确指出引导线终点不明确"},
   {dim:"原理应用",pts:5,desc:"视觉引导与主体关系是否用对"},
   {dim:"分析逻辑",pts:3,desc:"方案与理由是否对应"},
   {dim:"结论与方案",pts:3,desc:"方案是否可执行"}],
  ["也可以提出等待光线或改变拍摄时间以突出主体，只要说清引导线与主体的关系即可。"]),
 reference_sources:[] });

/* ═══════════════ PH-11 景别与拍摄角度 ═══════════════ */

ADD.push({id:"EX-V12-70",original_id:null,origin:"extended",type:"single",
 question_original:"下列哪种拍摄角度会使被摄体显得高大有力，也可能带来压迫感？（ ）",
 options:["A、平拍","B、仰拍","C、俯拍","D、正侧拍"],
 answer:"B",chapter:"PH-11",knowledge_points:["PH-11"],kps:["PH11-K04"],difficulty:1,status:"VERIFIED",
 explanation:"仰拍使被摄体显得高大有力，也可能带来压迫感；平拍客观稳定；俯拍展现广阔场景或使人物显得渺小弱势。",
 perOptionExplanation:["平拍客观稳定","符合本章表述","俯拍使人物显得渺小弱势","正侧拍是方向而不是这里讨论的高度角"],
 reference_sources:[] });

ADD.push({id:"EX-V12-71",original_id:null,origin:"extended",type:"single",
 question_original:"要展现广阔场景，或让画面中的人物显得渺小弱势，更合适的拍摄角度是（ ）。",
 options:["A、平拍","B、仰拍","C、俯拍","D、低机位仰拍"],
 answer:"C",chapter:"PH-11",knowledge_points:["PH-11"],kps:["PH11-K05"],difficulty:1,status:"VERIFIED",
 explanation:"俯拍展现广阔场景，也可能使人物显得渺小弱势。",
 perOptionExplanation:["平拍客观稳定","仰拍使被摄体高大有力","符合本章表述","低机位仰拍与俯拍方向相反"],
 reference_sources:[] });

ADD.push({id:"EX-V12-72",original_id:null,origin:"extended",type:"single",
 question_original:"关于景别术语的来源与使用，下列说法正确的是（ ）。",
 options:["A、景别术语是摄影独有的，与影视无关","B、景别术语源于影视拍摄实践，同样可用于摄影画面分析，讨论时需明确语境","C、景别术语只适用于视频，不能用于照片","D、景别术语没有统一划分，各人理解不同"],
 answer:"B",chapter:"PH-11",knowledge_points:["PH-11"],kps:["PH11-K06"],difficulty:2,status:"VERIFIED",
 explanation:"景别术语源于影视拍摄实践，同样可用于摄影画面分析；讨论时需明确语境，影视与摄影的边界存在交叠。",
 perOptionExplanation:["景别术语源于影视实践","符合本章表述","同样可用于照片分析","景别有相对稳定的序列划分"],
 reference_sources:[] });

ADD.push({id:"EX-V12-73",original_id:null,origin:"extended",type:"truefalse",
 question_original:"景别术语源于影视拍摄实践，但同样可以用于摄影画面分析；由于影视与摄影的景别边界存在交叠，讨论时需要说明取舍理由。",
 answer:true,chapter:"PH-11",knowledge_points:["PH-11"],kps:["PH11-K06","PH11-K02"],difficulty:2,status:"VERIFIED",
 explanation:"正确。景别术语源于影视实践，可用于摄影分析；由于边界存在交叠（例如中景与全景），讨论时应说明取舍理由。",
 perOptionExplanation:[],reference_sources:[] });

ADD.push({id:"EX-V12-87",original_id:null,origin:"extended",type:"short",
 question_original:"简述题：按由远到近的顺序列出景别序列，并说明每一档在画面表达上的主要作用；最后说明为什么同一画面在不同人眼中可能被归入相邻两档。",
 chapter:"PH-11",knowledge_points:["PH-11"],kps:["PH11-K01","PH11-K02","PH11-K06"],difficulty:3,status:"VERIFIED",
 explanation:"考查景别序列的完整记忆与表达作用，以及对边界交叠的理解。",
 grading_rubric:rubric(
  "由远到近：远景（环境为主）、全景（人物全身与环境）、中景（腰部以上或人物与环境平衡）、近景（胸部以上）、特写（面部或局部）、大特写（极局部细节）。表达作用：远景与全景建立空间联系，中景平衡人物与环境，近景突出神态，特写与大特写强化情绪与质感。相邻两档之间没有绝对分界，景别术语源于影视实践、同样用于摄影分析，同一画面在不同人眼中可能归入相邻两档，讨论时应说明取舍理由。",
  ["远景、全景、中景、近景、特写、大特写","远景与全景建立空间联系","近景突出神态，特写强化情绪与质感","相邻景别边界存在交叠"],
  [{dim:"知识准确性",pts:4,desc:"序列与作用是否正确"},
   {dim:"内容完整性",pts:3,desc:"是否说明边界交叠的原因"},
   {dim:"逻辑结构",pts:2,desc:"叙述是否有序"},
   {dim:"专业表达",pts:1,desc:"术语是否准确"}],
  ["也可以按「环境—人物—局部」的三段式归纳，只要序列不颠倒、作用不说错即可。"]),
 reference_sources:[] });

/* ═══════════════ PH-12 闪光灯与布光 ═══════════════ */

ADD.push({id:"EX-V12-74",original_id:null,origin:"extended",type:"single",
 question_original:"关于直射闪光的特点，下列说法正确的是（ ）。",
 options:["A、光质柔和、阴影不明显","B、光质硬、阴影清晰，易产生红眼与油光","C、不会产生任何阴影","D、一定能得到最自然的人像"],
 answer:"B",chapter:"PH-12",knowledge_points:["PH-12"],kps:["PH12-K01"],difficulty:1,status:"VERIFIED",
 explanation:"直射闪光把闪光直接照向被摄体，光质硬、阴影清晰，易产生红眼与油光。",
 perOptionExplanation:["直射闪光是硬光","符合本章表述","直射闪光会产生清晰阴影","直射闪光通常需要跳闪或柔光附件改善"],
 reference_sources:[] });

ADD.push({id:"EX-V12-75",original_id:null,origin:"extended",type:"truefalse",
 question_original:"机顶闪光灯直接对着被摄体闪光，容易产生生硬阴影、红眼与面部油光。",
 answer:true,chapter:"PH-12",knowledge_points:["PH-12"],kps:["PH12-K01"],difficulty:1,status:"VERIFIED",
 explanation:"正确。直射闪光光质硬、阴影清晰，易产生红眼与油光；室内人像常用跳闪或柔光箱替代机顶直射闪光。",
 perOptionExplanation:[],reference_sources:[] });

ADD.push({id:"EX-V12-76",original_id:null,origin:"extended",type:"short",
 question_original:"简述题：说明「跳闪」的作用原理与适用场景，并说明它与加装柔光箱在效果上的共同点与差别。",
 chapter:"PH-12",knowledge_points:["PH-12"],kps:["PH12-K02","PH12-K03"],difficulty:2,status:"VERIFIED",
 explanation:"考查跳闪与柔光附件的原理与差别。",
 grading_rubric:rubric(
  "跳闪是把闪光灯头转向天花板或墙面，经大面积反射后成为柔和的散射光；适用场景是室内有浅色天花板或墙面的人像拍摄，可避免机顶直射闪光的生硬阴影。共同点：两者都增大了有效发光面积，使阴影边缘变柔和，同时到达主体的总光量都会减少。差别：跳闪依赖反射面，反射率、距离与表面颜色会影响光量与色温，房间条件不合适时效果不稳定；柔光箱是直接安装在灯上的附件，可控性更好、方向更明确，但需要额外器材。",
  ["跳闪经天花板或墙面反射成为柔和散射光","增大有效发光面积使阴影边缘变柔和","总光量会减少","跳闪依赖反射面，柔光箱可控性更好"],
  [{dim:"知识准确性",pts:4,desc:"原理是否正确"},
   {dim:"内容完整性",pts:3,desc:"是否说明共同点与差别"},
   {dim:"逻辑结构",pts:2,desc:"对比是否清楚"},
   {dim:"专业表达",pts:1,desc:"术语是否准确"}],
  ["也可以从「有效发光面积」的角度统一解释，只要不把跳闪说成直射即可。"]),
 reference_sources:[] });

ADD.push({id:"EX-V12-77",original_id:null,origin:"extended",type:"single",
 question_original:"下列哪种材质最适合用侧光表现纹理？（ ）",
 options:["A、光滑的金属表面","B、粗糙的陶器或石材表面","C、镜面","D、抛光玻璃"],
 answer:"B",chapter:"PH-12",knowledge_points:["PH-12"],kps:["PH12-K04"],difficulty:2,status:"VERIFIED",
 explanation:"粗糙表面更适合侧光表现纹理；光滑／金属表面对硬光敏感，容易出现高光反射；半透明材质适合逆光或侧逆光。",
 perOptionExplanation:["光滑金属对硬光敏感","符合本章表述","镜面会直接反射光源","抛光玻璃同样对硬光敏感"],
 reference_sources:[] });

ADD.push({id:"EX-V12-78",original_id:null,origin:"extended",type:"truefalse",
 question_original:"半透明材质（如薄纱、半透明纸张）更适合用逆光或侧逆光来表现。",
 answer:true,chapter:"PH-12",knowledge_points:["PH-12"],kps:["PH12-K04"],difficulty:2,status:"VERIFIED",
 explanation:"正确。半透明材质适合逆光或侧逆光，光线穿过材质可以表现通透感。",
 perOptionExplanation:[],reference_sources:[] });

ADD.push({id:"EX-V12-79",original_id:null,origin:"extended",type:"single",
 question_original:"在基础布光中，用来「分离主体与背景」的光型是（ ）。",
 options:["A、主光","B、辅助光","C、轮廓光","D、背景光"],
 answer:"C",chapter:"PH-12",knowledge_points:["PH-12"],kps:["PH12-K05","PH08-K04"],difficulty:2,status:"VERIFIED",
 explanation:"主光塑造形体、辅助光控制阴影、轮廓光分离主体与背景；修饰光与背景光为补充。",
 perOptionExplanation:["主光负责塑造形体","辅助光负责控制阴影","符合本章表述","背景光用于处理背景本身"],
 reference_sources:[] });

ADD.push({id:"EX-V12-80",original_id:null,origin:"extended",type:"multiple",
 question_original:"【多选题】下列关于基础布光中各光型分工的说法，正确的有（ ）。",
 options:["A、主光负责塑造形体","B、辅助光负责控制阴影","C、轮廓光负责分离主体与背景","D、修饰光与背景光不属于基础光型序列，不应使用"],
 answer:["A","B","C"],chapter:"PH-12",knowledge_points:["PH-12"],kps:["PH12-K05"],difficulty:2,status:"VERIFIED",
 explanation:"主光塑造形体、辅助光控制阴影、轮廓光分离主体与背景；修饰光与背景光同属基础光型序列，用于补充。",
 perOptionExplanation:["符合本章表述","符合本章表述","符合本章表述","修饰光与背景光也属于基础光型序列"],
 reference_sources:[] });

ADD.push({id:"EX-V12-81",original_id:null,origin:"extended",type:"single",
 question_original:"「闪光指数 GN」是用来（ ）。",
 options:["A、衡量闪光灯输出强度的指标","B、表示闪光灯的充电时间","C、表示镜头的最大光圈","D、表示闪光灯的色温"],
 answer:"A",chapter:"PH-12",knowledge_points:["PH-12"],kps:["PH12-K06"],difficulty:2,status:"VERIFIED",
 explanation:"闪光指数 GN 是衡量闪光灯输出强度的指标，与光圈、拍摄距离共同决定曝光；GN 越大输出越强。",
 perOptionExplanation:["符合本章定义","充电时间是另一指标","与镜头光圈无关","与色温无关"],
 reference_sources:[] });

ADD.push({id:"EX-V12-82",original_id:null,origin:"extended",type:"truefalse",
 question_original:"闪光指数 GN 越大，表示闪光灯的输出越强。",
 answer:true,chapter:"PH-12",knowledge_points:["PH-12"],kps:["PH12-K06"],difficulty:1,status:"VERIFIED",
 explanation:"正确。GN 越大输出越强；它与光圈、拍摄距离共同决定闪光曝光。",
 perOptionExplanation:[],reference_sources:[] });

ADD.push({id:"EX-V12-83",original_id:null,origin:"extended",type:"single",
 question_original:"「闪光同步速度」指的是（ ）。",
 options:["A、闪光灯的充电速度","B、使用闪光灯时快门速度的上限；超过同步速度会导致画面出现未受光的部分","C、闪光灯可以连续闪光的次数","D、闪光灯与相机通信的速率"],
 answer:"B",chapter:"PH-12",knowledge_points:["PH-12"],kps:["PH12-K07"],difficulty:2,status:"VERIFIED",
 explanation:"闪光同步速度是使用闪光灯时快门速度的上限；超过同步速度会导致画面出现未受光的部分。",
 perOptionExplanation:["充电速度是另一指标","符合本章定义","与连续闪光次数无关","与通信速率无关"],
 reference_sources:[] });

ADD.push({id:"EX-V12-84",original_id:null,origin:"extended",type:"truefalse",
 question_original:"使用闪光灯时如果快门速度超过闪光同步速度，画面会出现一部分未被闪光照亮的区域。",
 answer:true,chapter:"PH-12",knowledge_points:["PH-12"],kps:["PH12-K07"],difficulty:2,status:"VERIFIED",
 explanation:"正确。超过同步速度时，快门帘幕无法让整个画幅同时受光，画面会出现未受光的部分。",
 perOptionExplanation:[],reference_sources:[] });

ADD.push({id:"EX-V12-85",original_id:null,origin:"extended",type:"case",
 question_original:"案例分析：你要为一件小型金属饰品拍广告静物。金属表面反光很强，直接用机顶闪光拍摄时画面出现刺眼高光与杂乱反光。请给出一套布光与器材方案，说明每个环节如何对应金属材质的特点，并说明如果只有一盏灯和一个柔光箱时如何取舍。",
 chapter:"PH-12",knowledge_points:["PH-12"],kps:["PH12-K04","PH12-K03","PH12-K05","PH12-K01"],difficulty:3,status:"VERIFIED",
 explanation:"考查材质与光线、柔光附件与基础布光的综合应用。",
 grading_rubric:rubric(
  "金属表面光滑、对硬光敏感，直射闪光会在表面形成刺眼高光与杂乱反光。方案：避免直射，改用大面积柔光——用柔光箱或经白色反光板反射的间接光，让金属表面反射的是均匀的亮面而不是光源本身；主光从前侧方塑造形体，辅助光用反光板控制暗部，轮廓光从后方勾出边缘。金属反射的是环境，所以要清理环境中的杂乱反射，必要时用黑卡挡掉不需要的反光。只有一盏灯与一个柔光箱时，优先把灯装柔光箱作为主光，并用白纸或反光板补出辅助光；轮廓光可以暂时放弃，代价是主体与背景的分离度下降。",
  ["光滑金属表面对硬光敏感","柔光附件增大有效发光面积使阴影边缘变柔和","主光塑造形体、辅助光控制阴影、轮廓光分离主体","金属反射环境，需清理杂乱反射"],
  [{dim:"问题识别",pts:4,desc:"是否识别出高光来自硬光直射"},
   {dim:"原理应用",pts:5,desc:"材质、柔光与光型分工是否用对"},
   {dim:"分析逻辑",pts:3,desc:"取舍理由是否成立"},
   {dim:"结论与方案",pts:3,desc:"方案是否可执行"}],
  ["也可以提出用硫酸纸或半透明材质包裹光源，只要说明有效发光面积与材质反射的关系即可。"]),
 reference_sources:[] });

ADD.push({id:"EX-V12-86",original_id:null,origin:"extended",type:"short",
 question_original:"简述题：说明 ISO 在曝光三角中的角色，并解释「提高 ISO 换快门」这一做法能换来什么、又要付出什么代价；在什么情况下你会选择提高 ISO，什么情况下不会。",
 chapter:"PH-04",knowledge_points:["PH-04"],kps:["PH04-K03","PH04-K04","PH04-K02"],difficulty:3,status:"VERIFIED",
 explanation:"考查 ISO 的作用、代价与取舍判断。",
 grading_rubric:rubric(
  "ISO 控制感光度，本质是放大传感器信号，它不改变进入镜头的光量，只改变信号被放大的倍数，因此与光圈、快门共同构成曝光三角。提高 ISO 可以在保持光圈不变的前提下换用更快的快门速度，从而凝固运动、减少抖动；代价是噪点增加、细节与动态范围损失。在弱光且必须手持拍摄、或必须用高速快门凝固运动时，会选择提高 ISO；在可以使用三脚架慢门、或画面需要大景深但光线充足时，优先用光圈与快门解决，避免不必要的高 ISO。",
  ["ISO 是放大传感器信号，不改变进光量","ISO 与光圈、快门共同构成曝光三角","提高 ISO 的代价是噪点与细节损失","取舍取决于是否必须提高快门速度"],
  [{dim:"知识准确性",pts:4,desc:"ISO 的角色与代价是否说对"},
   {dim:"内容完整性",pts:3,desc:"是否给出取舍判断与场景"},
   {dim:"逻辑结构",pts:2,desc:"论证是否连贯"},
   {dim:"专业表达",pts:1,desc:"术语是否准确"}],
  ["也可以从「进光量 vs 信号放大」的角度解释，只要不把 ISO 说成改变进光量即可。"]),
 reference_sources:[] });

PLL.QUESTIONS = PLL.QUESTIONS || [];
ADD.forEach(function (x) { PLL.QUESTIONS.push(x); });
PLL.QUESTIONS_BY_ID = {};
PLL.QUESTIONS.forEach(function (x) { PLL.QUESTIONS_BY_ID[x.id] = x; });
PLL.V12_QUESTIONS_B = ADD;
}());
