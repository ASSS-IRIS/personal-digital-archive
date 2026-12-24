/* V1.2 扩充题库（PH-01 至 PH-07）：为 81 个知识点补齐「基础理解 + 应用／辨析」覆盖
   原则：
     1. 全部为扩展题（origin:"extended"），不改动、不替代任何原始题；
     2. 每道题的答案与解析都必须能在对应章节正文中找到依据；
     3. kps 字段直接写知识点 ID，与 js/data/kpoints.js 的定义一一对应；
     4. 客观题答案为确定项；主观题只给参考答案与量表，不配自动评分。
   命名：EX-V12-nn
   量表字段：{dim, pts, desc}，与 js/data/questions.js 的 rubric() 一致。 */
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

/* ═══════════════ PH-01 摄影史与摄影流派 ═══════════════ */

ADD.push({id:"EX-V12-01",original_id:null,origin:"extended",type:"short",
 question_original:"简述题：说明银版摄影法与卡罗式摄影法在成像载体、影像唯一性与可复制性上的区别，并说明这一区别对摄影术发展的意义。",
 chapter:"PH-01",knowledge_points:["PH-01"],kps:["PH01-K01","PH01-K03"],difficulty:3,status:"VERIFIED",
 explanation:"考查两条早期工艺路线的实质差别，以及负—正工艺为什么成为现代摄影的基础。",
 grading_rubric:rubric(
  "银版摄影法在镀银铜板上直接得到唯一正像，影像不可复制，要复制只能翻拍原件；卡罗式摄影法用纸基碘化银负片拍摄，再由负片印制正像，一张负片可印多张正像。银版法影像精细、层次好，但唯一性限制了传播；卡罗式虽然初期画质较粗，却奠定了负—正工艺与可复制性，使摄影得以走向大众与出版传播。",
  ["银版法：镀银铜板、唯一正像、不可复制","卡罗式法：纸基负片、负—正工艺、可印多张","可复制性是现代摄影的基础"],
  [{dim:"知识准确性",pts:4,desc:"两条工艺的载体与成像方式是否说对"},
   {dim:"内容完整性",pts:3,desc:"是否同时说明唯一性与可复制性"},
   {dim:"逻辑结构",pts:2,desc:"是否把工艺差别与历史意义连起来"},
   {dim:"专业表达",pts:1,desc:"术语使用是否准确"}],
  ["也可以从「正像唯一 vs 负片可复制」这一对立切入，只要两条工艺的实质不混淆即可。"]),
 reference_sources:[] });

ADD.push({id:"EX-V12-02",original_id:null,origin:"extended",type:"single",
 question_original:"区域曝光法（Zone System）通常认为由谁共同整理提出？（ ）",
 options:["A、安塞尔·亚当斯独自提出","B、安塞尔·亚当斯与弗雷德·阿彻共同提出","C、阿尔弗雷德·斯蒂格利茨与爱德华·韦斯顿","D、亨利·卡蒂埃-布列松与布列松基金会"],
 answer:"B",chapter:"PH-01",knowledge_points:["PH-01"],kps:["PH01-K07"],difficulty:2,status:"VERIFIED",
 explanation:"区域曝光法由安塞尔·亚当斯与弗雷德·阿彻约 1939—1940 年共同整理提出。把它只归于亚当斯一人是常见的简化说法，本章要求表述完整。",
 perOptionExplanation:["归属不完整：阿彻是共同提出者","符合本章表述","这两位与区域曝光法无关","布列松提出的是决定性瞬间"],
 reference_sources:[] });

ADD.push({id:"EX-V12-03",original_id:null,origin:"extended",type:"truefalse",
 question_original:"区域曝光法是安塞尔·亚当斯独自提出并以他个人名义发表的，与其他摄影师无关。",
 answer:false,chapter:"PH-01",knowledge_points:["PH-01"],kps:["PH01-K07"],difficulty:2,status:"VERIFIED",
 explanation:"错误。区域曝光法由亚当斯与弗雷德·阿彻共同整理提出；把它完全归于亚当斯一人属于表述不完整。",
 perOptionExplanation:[],reference_sources:[] });

ADD.push({id:"EX-V12-04",original_id:null,origin:"extended",type:"single",
 question_original:"下列哪项最符合「负—正工艺」对摄影术的意义？（ ）",
 options:["A、让单张照片的分辨率大幅提高","B、使一张负片可以印制多张正像，奠定了摄影的可复制性","C、让曝光时间缩短到一秒以内","D、使彩色摄影成为可能"],
 answer:"B",chapter:"PH-01",knowledge_points:["PH-01"],kps:["PH01-K03"],difficulty:2,status:"VERIFIED",
 explanation:"卡罗式摄影法的关键突破是纸基负片可印多张正像，这奠定了现代摄影可复制性的基础；银版法影像唯一，只能翻拍原件复制。",
 perOptionExplanation:["分辨率不是负—正工艺的核心意义","符合本章表述","曝光时间与负—正工艺无关","彩色摄影另有其技术路径"],
 reference_sources:[] });

/* ═══════════════ PH-02 好摄影作品的基本要求 ═══════════════ */

ADD.push({id:"EX-V12-05",original_id:null,origin:"extended",type:"single",
 question_original:"「作品要有明确的表达对象与意图，观众能辨认出它在说什么」，这对应本章四个维度中的（ ）。",
 options:["A、主题性","B、审美性","C、情感价值","D、视觉表达"],
 answer:"A",chapter:"PH-02",knowledge_points:["PH-02"],kps:["PH02-K01"],difficulty:1,status:"VERIFIED",
 explanation:"主题性指作品有明确的表达对象与意图，观众能辨认出「在说什么」。审美性指构图、影调、色彩与节奏形成有秩序的视觉结构；情感价值指能引发情绪或思考；视觉表达指用摄影自身的语言完成表达。",
 perOptionExplanation:["符合主题性的定义","审美性说的是视觉结构的秩序","情感价值说的是观看者的反应","视觉表达说的是表达手段"],
 reference_sources:[] });

ADD.push({id:"EX-V12-06",original_id:null,origin:"extended",type:"single",
 question_original:"一张照片准确记录了某个场景的全部信息，但看完之后观众没有任何情绪或思考上的反应。按本章的四个维度，它最明显缺少的是（ ）。",
 options:["A、主题性","B、审美性","C、情感价值","D、器材档次"],
 answer:"C",chapter:"PH-02",knowledge_points:["PH-02"],kps:["PH02-K03"],difficulty:2,status:"VERIFIED",
 explanation:"情感价值指作品能引发观看者的情绪或思考，超越信息层面的复述。题干说信息完整但没有引发任何反应，缺的正是这一维度。器材档次不属于本章的评价维度。",
 perOptionExplanation:["题干已说明表达对象明确","题干未涉及视觉结构是否有序","符合情感价值的定义","器材档次不是本章的评价维度"],
 reference_sources:[] });

ADD.push({id:"EX-V12-07",original_id:null,origin:"extended",type:"truefalse",
 question_original:"「视觉表达」是指在照片下方配一段文字说明，把作者的想法讲清楚。",
 answer:false,chapter:"PH-02",knowledge_points:["PH-02"],kps:["PH02-K04"],difficulty:1,status:"VERIFIED",
 explanation:"错误。本章对视觉表达的定义是：用摄影自身的语言（景别、角度、光线、瞬间、景深）完成表达，而不是依赖文字说明。",
 perOptionExplanation:[],reference_sources:[] });

ADD.push({id:"EX-V12-08",original_id:null,origin:"extended",type:"short",
 question_original:"简述题：为什么「技术正确」不等于「作品成立」？请结合本章的评价维度说明。",
 chapter:"PH-02",knowledge_points:["PH-02"],kps:["PH02-K05","PH02-K01","PH02-K02"],difficulty:3,status:"VERIFIED",
 explanation:"考查技术完成度与作品成立之间的关系，以及是否会把基础条件误当成充分条件。",
 grading_rubric:rubric(
  "曝光准确、对焦清晰、噪点可控只是技术完成度，属于基础条件。作品是否成立还要看主题是否明确（主题性）、视觉结构是否有序（审美性）、能否引发情绪或思考（情感价值），以及是否用摄影自身的语言完成表达（视觉表达）。技术正确是必要的基础，但不是充分条件；把技术指标当成唯一标准会漏掉评价的核心。",
  ["技术正确是基础条件而非充分条件","主题性、审美性、情感价值、视觉表达四个维度","技术完成度仍是评价维度之一，只是不能作为唯一标准"],
  [{dim:"知识准确性",pts:4,desc:"是否说清基础条件与充分条件的区别"},
   {dim:"内容完整性",pts:3,desc:"是否结合四个评价维度展开"},
   {dim:"逻辑结构",pts:2,desc:"论证是否连贯"},
   {dim:"专业表达",pts:1,desc:"术语使用是否准确"}],
  ["也可以举具体例子说明（如技术完美但主题不明的照片），只要不把技术说成与评价无关即可。"]),
 reference_sources:[] });

ADD.push({id:"EX-V12-09",original_id:null,origin:"extended",type:"case",
 question_original:"案例分析：一组记录城市老街区拆迁的照片，曝光准确、构图整齐、画质很好，但每张都只是把街道拍成清单式的记录，没有任何取舍与立场。另一位摄影师在同一地点拍了一组照片，刻意保留了即将消失的门牌与居民的生活痕迹。请分别评价两组照片在四个维度上的表现，并说明第二组为什么更容易成立。",
 chapter:"PH-02",knowledge_points:["PH-02"],kps:["PH02-K01","PH02-K04","PH02-K05","PH02-K06"],difficulty:3,status:"VERIFIED",
 explanation:"考查能否把四个评价维度用于具体作品，并区分技术完成度与表达。",
 grading_rubric:rubric(
  "第一组：技术完成度高，主题性偏弱（只有对象没有意图），审美性停留在整齐而非有秩序的视觉结构，情感价值与视觉表达都较弱——技术正确但作品成立度低。第二组：主题性明确（要留下即将消失的生活痕迹），视觉表达用门牌、生活痕迹等摄影自身的语言说话而不依赖文字，情感价值更强；纪实价值与艺术价值在此可以并存但仍需分别讨论。结论：第二组在技术之外补上了表达，所以更容易成立。",
  ["技术正确只是基础条件","主题性、审美性、情感价值、视觉表达四个维度","视觉表达不等于配文字说明","纪实价值与艺术价值不是同一把尺"],
  [{dim:"问题识别",pts:3,desc:"是否识别出第一组缺的是表达而非技术"},
   {dim:"维度应用",pts:5,desc:"四个维度是否都用上且用对"},
   {dim:"分析逻辑",pts:4,desc:"比较是否成立、结论是否由依据推出"},
   {dim:"结论与方案",pts:3,desc:"是否给出可操作的改进方向"}],
  ["也可以从「记录 vs 表达」的角度切入，只要不把技术完成度说成与评价无关即可。"]),
 reference_sources:[] });

/* ═══════════════ PH-03 相机与镜头基础 ═══════════════ */

ADD.push({id:"EX-V12-10",original_id:null,origin:"extended",type:"single",
 question_original:"以 135 画幅为基准，全画幅感光面的尺寸是（ ）。",
 options:["A、24×36mm","B、36×24mm","C、18×24mm","D、43.3×32mm"],
 answer:"B",chapter:"PH-03",knowledge_points:["PH-03"],kps:["PH03-K01"],difficulty:1,status:"VERIFIED",
 explanation:"135 画幅（全画幅）的感光面尺寸是 36×24mm。画幅指感光面尺寸，是讨论视角与焦段划分的基准。",
 perOptionExplanation:["长宽写反了","符合本章数据","这是半画幅一类的尺寸","这是中画幅的常见尺寸"],
 reference_sources:[] });

ADD.push({id:"EX-V12-11",original_id:null,origin:"extended",type:"truefalse",
 question_original:"画幅指感光面的尺寸；同一支镜头装在不同画幅的机身上，视角会不同。",
 answer:true,chapter:"PH-03",knowledge_points:["PH-03"],kps:["PH03-K01","PH03-K02"],difficulty:2,status:"VERIFIED",
 explanation:"正确。视角大小同时与焦距和画幅（底片对角线）有关，所以同一焦距在不同画幅上的视角不同。",
 perOptionExplanation:[],reference_sources:[] });

ADD.push({id:"EX-V12-12",original_id:null,origin:"extended",type:"single",
 question_original:"微距镜头「1:1 放大倍率」的含义是（ ）。",
 options:["A、成像与实物大小相同，传感器上的影像高度等于被摄体实际高度","B、可以把被摄体放大到原物的 10 倍","C、镜头最近对焦距离为 1 厘米","D、只能拍摄 1 厘米以内的物体"],
 answer:"A",chapter:"PH-03",knowledge_points:["PH-03"],kps:["PH03-K04"],difficulty:2,status:"VERIFIED",
 explanation:"1:1 表示成像与实物等大，即传感器上影像的高度等于被摄体的实际高度。微距镜头适合昆虫、花卉等微小物体细节。",
 perOptionExplanation:["符合 1:1 的定义","1:1 不是 10 倍放大","放大倍率与最近对焦距离是两个不同指标","与拍摄尺寸范围无关"],
 reference_sources:[] });

ADD.push({id:"EX-V12-13",original_id:null,origin:"extended",type:"multiple",
 question_original:"【多选题】关于「夸大前景」，下列说法正确的有（ ）。",
 options:["A、常用超广角镜头贴近拍摄","B、可以夸张近大远小的关系，强化前景存在感","C、决定画面比例关系的是拍摄距离","D、只要换用更广的镜头，在同一机位也能改变透视关系"],
 answer:["A","B","C"],chapter:"PH-03",knowledge_points:["PH-03"],kps:["PH03-K05","PH03-K08"],difficulty:3,status:"VERIFIED",
 explanation:"夸大前景靠超广角贴近拍摄，夸张近大远小关系；决定画面比例关系的是拍摄距离。同一机位换不同焦距只改变取景范围与主体大小，不改变透视关系。",
 perOptionExplanation:["符合本章表述","符合本章表述","比例关系由拍摄距离决定","同一机位换焦距不改变透视"],
 reference_sources:[] });

ADD.push({id:"EX-V12-14",original_id:null,origin:"extended",type:"truefalse",
 question_original:"透视变化由拍摄距离决定，是被摄体空间关系的真实反映；镜头畸变是成像形状的偏差。二者不是同一个现象。",
 answer:true,chapter:"PH-03",knowledge_points:["PH-03"],kps:["PH03-K08"],difficulty:2,status:"VERIFIED",
 explanation:"正确。透视变化由拍摄距离决定；镜头畸变（如桶形、枕形）是成像形状的偏差。把透视压缩说成畸变的结果，属于把两个概念混为因果。",
 perOptionExplanation:[],reference_sources:[] });

ADD.push({id:"EX-V12-15",original_id:null,origin:"extended",type:"single",
 question_original:"在同一机位分别用 24mm 和 85mm 镜头拍摄同一场景，两张画面中被摄体之间的相对大小比例（透视关系）会（ ）。",
 options:["A、随焦距变长而明显改变","B、保持不变，只是取景范围与主体大小不同","C、24mm 透视更压缩","D、85mm 透视更夸张"],
 answer:"B",chapter:"PH-03",knowledge_points:["PH-03"],kps:["PH03-K08","PH03-K02"],difficulty:3,status:"VERIFIED",
 explanation:"透视关系由拍摄距离决定。同一机位换不同焦距，只改变取景范围与主体在画面中的大小，不改变被摄体之间的相对比例关系。",
 perOptionExplanation:["同一机位下焦距不改变透视","符合本章原理","透视压缩与焦距无直接因果","同理"],
 reference_sources:[] });

ADD.push({id:"EX-V12-16",original_id:null,origin:"extended",type:"case",
 question_original:"案例分析：有人用 16mm 超广角在近距离拍人像，结果人脸鼻子显得很大、下巴显得很尖，于是说「这是广角镜头的桶形畸变造成的」。请判断这个说法是否成立，并说明原因；如果要拍出更自然的人像，应如何调整。",
 chapter:"PH-03",knowledge_points:["PH-03"],kps:["PH03-K05","PH03-K08","PH03-K03"],difficulty:3,status:"VERIFIED",
 explanation:"考查能否区分透视变化与镜头畸变，并给出可执行的调整方案。",
 grading_rubric:rubric(
  "这个说法不成立。桶形畸变是成像形状的偏差，表现为画面边缘的直线向外鼓出，属于镜头像差；而近距离用超广角拍人脸造成的鼻子变大、下巴变尖，是拍摄距离过近带来的透视变化，是近大远小关系的真实反映，两者不是同一个现象。要得到更自然的人像，应拉开拍摄距离并换用中长焦（如 85—135mm），让透视关系回到接近人眼观察的状态；单纯换一支同焦段的镜头不能改变透视。",
  ["桶形畸变是成像形状偏差，表现为边缘直线外鼓","近距离广角人脸变形属于透视变化","透视由拍摄距离决定","人像常用 85—135mm"],
  [{dim:"问题识别",pts:4,desc:"是否准确指出概念混淆"},
   {dim:"原理应用",pts:5,desc:"是否说清畸变与透视的区别"},
   {dim:"分析逻辑",pts:3,desc:"论证是否由原理推出结论"},
   {dim:"结论与方案",pts:3,desc:"调整方案是否可执行且正确"}],
  ["也可以从「同一机位换焦距不改变透视」这一角度反证，只要两类现象不被混为一谈即可。"]),
 reference_sources:[] });

/* ═══════════════ PH-04 曝光系统 ═══════════════ */

ADD.push({id:"EX-V12-17",original_id:null,origin:"extended",type:"single",
 question_original:"曝光中的「档」（stop）指的是（ ）。",
 options:["A、曝光量加倍或减半的单位","B、镜头光圈环上的刻度数量","C、相机菜单的层级","D、感光度的最小可调步长"],
 answer:"A",chapter:"PH-04",knowledge_points:["PH-04"],kps:["PH04-K05"],difficulty:1,status:"VERIFIED",
 explanation:"档（stop）是曝光量加倍或减半的单位。整档光圈序列 f/1.4、2、2.8、4、5.6、8、11、16，每档 f 值乘 √2，进光量减半。",
 perOptionExplanation:["符合档的定义","刻度数量与档不是同一概念","与菜单层级无关","ISO 步长是另一回事"],
 reference_sources:[] });

ADD.push({id:"EX-V12-18",original_id:null,origin:"extended",type:"truefalse",
 question_original:"光圈从 f/4 收到 f/5.6，进光量减半，相当于减少 1 档。",
 answer:true,chapter:"PH-04",knowledge_points:["PH-04"],kps:["PH04-K05","PH04-K01"],difficulty:2,status:"VERIFIED",
 explanation:"正确。整档光圈序列中相邻两档 f 值相差 √2，进光量减半；f/4 → f/5.6 正好是 1 档。",
 perOptionExplanation:[],reference_sources:[] });

ADD.push({id:"EX-V12-19",original_id:null,origin:"extended",type:"short",
 question_original:"简述题：说明光圈系数 f/N 的含义，以及为什么 f 值越大光圈反而越小、进光越少。",
 chapter:"PH-04",knowledge_points:["PH-04"],kps:["PH04-K01"],difficulty:2,status:"VERIFIED",
 explanation:"考查光圈系数的定义与进光量关系。",
 grading_rubric:rubric(
  "光圈系数 f/N 是焦距与入瞳直径之比，N 就是标在镜头上的 f 值。因为 N 在分母上，N 越大表示入瞳直径越小，也就是光圈孔径越小；进光量与 1/N² 成正比，所以 f 值越大进光越少。整档序列 f/1.4、2、2.8、4、5.6、8、11、16 中，相邻两档 f 值相差 √2，进光量减半。",
  ["f/N 是焦距与入瞳直径之比","N 在分母，N 越大孔径越小","进光量与 1/N² 成正比","相邻整档 f 值相差 √2"],
  [{dim:"知识准确性",pts:4,desc:"定义与关系是否正确"},
   {dim:"内容完整性",pts:3,desc:"是否解释清楚「f 值大 = 光圈小」的原因"},
   {dim:"逻辑结构",pts:2,desc:"推导是否连贯"},
   {dim:"专业表达",pts:1,desc:"术语是否准确"}],
  ["也可以直接用整档序列的数值关系说明，只要不把 f 值与孔径大小说反即可。"]),
 reference_sources:[] });

ADD.push({id:"EX-V12-20",original_id:null,origin:"extended",type:"single",
 question_original:"关于 ISO 与曝光的关系，下列说法正确的是（ ）。",
 options:["A、提高 ISO 会增加进光量","B、ISO 是放大传感器信号，ISO 越高画面越亮，但噪点与细节损失越多","C、ISO 越高画质越好","D、ISO 与光圈、快门互不影响"],
 answer:"B",chapter:"PH-04",knowledge_points:["PH-04"],kps:["PH04-K03"],difficulty:2,status:"VERIFIED",
 explanation:"ISO 控制感光度，本质是放大传感器信号：ISO 越高画面越亮，但噪点与细节损失增加。ISO 不改变进光量，它与光圈、快门共同构成曝光组合。",
 perOptionExplanation:["ISO 不改变进光量","符合本章表述","高 ISO 会带来噪点与细节损失","三者共同决定曝光量"],
 reference_sources:[] });

ADD.push({id:"EX-V12-21",original_id:null,origin:"extended",type:"truefalse",
 question_original:"提高 ISO 不会改变进入镜头的光量，它只是放大传感器信号。",
 answer:true,chapter:"PH-04",knowledge_points:["PH-04"],kps:["PH04-K03"],difficulty:2,status:"VERIFIED",
 explanation:"正确。进光量由光圈与快门决定；ISO 是对传感器信号的放大，因此提高 ISO 会让画面变亮并带来噪点，但不改变实际进光量。",
 perOptionExplanation:[],reference_sources:[] });

ADD.push({id:"EX-V12-22",original_id:null,origin:"extended",type:"single",
 question_original:"拍摄主体与背景亮度差异极大的强逆光人像时，为避免主体严重欠曝，更合适的测光方式是（ ）。",
 options:["A、评价测光","B、局部测光或点测光","C、关闭测光","D、平均测光"],
 answer:"B",chapter:"PH-04",knowledge_points:["PH-04"],kps:["PH04-K08"],difficulty:2,status:"VERIFIED",
 explanation:"评价测光是通用模式，甚至适用于一般逆光；但主体与背景亮度差异极大（强逆光、聚光灯）时宜改用局部或点测光，对主体测光。",
 perOptionExplanation:["差异极大时评价测光容易被亮背景带偏","符合本章与官方手册的说明","测光不能关闭","平均测光同样会被亮背景带偏"],
 reference_sources:[] });

ADD.push({id:"EX-V12-23",original_id:null,origin:"extended",type:"multiple",
 question_original:"【多选题】关于测光方式，下列说法正确的有（ ）。",
 options:["A、测光模式决定以画面哪部分为基准","B、评价测光是通用模式，适用于多数场景","C、主体与背景亮度差异极大时宜改用局部或点测光","D、测光模式一旦选定就不能再改"],
 answer:["A","B","C"],chapter:"PH-04",knowledge_points:["PH-04"],kps:["PH04-K08"],difficulty:2,status:"VERIFIED",
 explanation:"测光模式决定以画面哪部分为基准；评价测光为通用模式；主体与背景亮度差异极大时宜改局部或点测光。测光模式可以随时更改。",
 perOptionExplanation:["符合本章表述","符合本章表述","符合本章与官方手册的说明","测光模式可以更改"],
 reference_sources:[] });

ADD.push({id:"EX-V12-24",original_id:null,origin:"extended",type:"single",
 question_original:"在手动（M）模式下，曝光补偿滑块的作用是（ ）。",
 options:["A、自动改变光圈值","B、自动改变快门速度","C、不改变任何参数，曝光结果完全由你设定的光圈、快门与 ISO 决定","D、自动提高 ISO"],
 answer:"C",chapter:"PH-04",knowledge_points:["PH-04"],kps:["PH04-K09","PH04-K07"],difficulty:2,status:"VERIFIED",
 explanation:"曝光补偿是在测光结果上按档数人为偏移，它告诉相机把自动结果调亮或调暗。在手动模式下三个参数都由用户决定，曝光补偿不改变参数。",
 perOptionExplanation:["手动模式下光圈由用户决定","手动模式下快门由用户决定","符合本章表述","手动模式下 ISO 由用户决定"],
 reference_sources:[] });

ADD.push({id:"EX-V12-25",original_id:null,origin:"extended",type:"truefalse",
 question_original:"曝光补偿是测光偏移，不是成像参数；它只在自动曝光模式下生效。",
 answer:true,chapter:"PH-04",knowledge_points:["PH-04"],kps:["PH04-K09"],difficulty:2,status:"VERIFIED",
 explanation:"正确。曝光补偿是在测光结果上按档数人为偏移，属于测光偏移而不是成像参数；它只在相机自动给出曝光的模式下生效。",
 perOptionExplanation:[],reference_sources:[] });

ADD.push({id:"EX-V12-26",original_id:null,origin:"extended",type:"case",
 question_original:"案例分析：在雪地拍摄，相机自动给出的曝光让雪看起来是灰的；在逆光拍摄人像时，相机自动给出的曝光让人脸偏暗。请分别说明这是测光方式的什么问题，并给出你的处理方案（测光方式与曝光补偿都可以使用），说明每一步的理由。",
 chapter:"PH-04",knowledge_points:["PH-04"],kps:["PH04-K08","PH04-K09"],difficulty:3,status:"VERIFIED",
 explanation:"考查测光基准与曝光补偿的关系，以及能否在具体场景中给出可执行方案。",
 grading_rubric:rubric(
  "雪地偏灰：测光以画面平均亮度为基准，而雪地整体很亮，相机按「标准亮度」给出的曝光会把雪压暗成灰。处理办法是对雪测光后增加曝光补偿（约 +1 至 +2 档），或改用点测光对雪测光。逆光人脸偏暗：测光被明亮的背景主导，主体落在暗部。处理办法是改用局部或点测光对人物面部测光，或在评价测光下增加曝光补偿；也可以用反光板、闪光灯补光。核心是：测光决定基准，曝光补偿在基准上按档数偏移。",
  ["测光模式决定以画面哪部分为基准","曝光补偿是在测光结果上按档数偏移","主体与背景亮度差异极大时宜改局部或点测光","曝光补偿只在自动曝光模式下生效"],
  [{dim:"问题识别",pts:4,desc:"是否说清两类问题的测光成因"},
   {dim:"原理应用",pts:5,desc:"测光与曝光补偿的关系是否用对"},
   {dim:"分析逻辑",pts:3,desc:"方案与理由是否对应"},
   {dim:"结论与方案",pts:3,desc:"方案是否可执行"}],
  ["也可以提出用包围曝光或 RAW 后期处理，但必须说明测光基准这一核心原因。"]),
 reference_sources:[] });

/* ═══════════════ PH-05 对焦与景深 ═══════════════ */

ADD.push({id:"EX-V12-27",original_id:null,origin:"extended",type:"single",
 question_original:"拍摄一个持续向镜头移动的跑步者时，更合适的自动对焦方式是（ ）。",
 options:["A、单次自动对焦（AF-S）","B、连续自动对焦（AF-C）","C、手动对焦","D、关闭对焦"],
 answer:"B",chapter:"PH-05",knowledge_points:["PH-05"],kps:["PH05-K01"],difficulty:1,status:"VERIFIED",
 explanation:"连续自动对焦（AF-C）适合运动主体，会持续跟踪对焦；单次自动对焦（AF-S）适合静态主体。",
 perOptionExplanation:["AF-S 适合静态主体，运动主体容易脱焦","符合本章表述","手动对焦难以跟踪快速运动","对焦不能关闭"],
 reference_sources:[] });

ADD.push({id:"EX-V12-28",original_id:null,origin:"extended",type:"truefalse",
 question_original:"在微距、弱光以及需要精确控制焦平面的时候，手动对焦往往比自动对焦更可靠。",
 answer:true,chapter:"PH-05",knowledge_points:["PH-05"],kps:["PH05-K01"],difficulty:2,status:"VERIFIED",
 explanation:"正确。手动对焦在微距、弱光与需要精确控制焦平面时更可靠。",
 perOptionExplanation:[],reference_sources:[] });

ADD.push({id:"EX-V12-29",original_id:null,origin:"extended",type:"single",
 question_original:"「超焦距」的含义是（ ）。",
 options:["A、镜头能对焦的最远距离","B、对焦到某一距离，使远景深恰好延伸到无穷远","C、景深最浅时的对焦距离","D、微距镜头的最近对焦距离"],
 answer:"B",chapter:"PH-05",knowledge_points:["PH-05"],kps:["PH05-K04"],difficulty:2,status:"VERIFIED",
 explanation:"超焦距指对焦到某一距离使远景深恰好延伸到无穷远，常用于风光与街拍以获得最大清晰范围。",
 perOptionExplanation:["不是镜头的最远对焦距离","符合本章定义","超焦距追求的是最大清晰范围","与微距无关"],
 reference_sources:[] });

ADD.push({id:"EX-V12-30",original_id:null,origin:"extended",type:"truefalse",
 question_original:"使用超焦距对焦时，画面中从超焦距距离一直到无穷远都是清晰的，但近处会落在景深之外。",
 answer:true,chapter:"PH-05",knowledge_points:["PH-05"],kps:["PH05-K04","PH05-K02"],difficulty:3,status:"VERIFIED",
 explanation:"正确。超焦距让远景深延伸到无穷远，代价是近景深变浅，超焦距距离以内的景物会落在景深之外。",
 perOptionExplanation:[],reference_sources:[] });

ADD.push({id:"EX-V12-31",original_id:null,origin:"extended",type:"single",
 question_original:"「弥散圆」在景深讨论中的作用是（ ）。",
 options:["A、决定镜头的放大倍率","B、焦点前后的光点在成像面上形成的模糊圆，容许弥散圆的大小决定了「可接受清晰」的判定标准","C、决定传感器的像素数","D、决定光圈的最大值"],
 answer:"B",chapter:"PH-05",knowledge_points:["PH-05"],kps:["PH05-K06","PH05-K02"],difficulty:2,status:"VERIFIED",
 explanation:"弥散圆是焦点前后的光点在成像面上形成的模糊圆；容许弥散圆的大小决定了「可接受清晰」的判定标准，也就决定了景深范围。",
 perOptionExplanation:["放大倍率是另一指标","符合本章定义","与像素数无关","与光圈最大值无关"],
 reference_sources:[] });

ADD.push({id:"EX-V12-32",original_id:null,origin:"extended",type:"truefalse",
 question_original:"景深的边界是绝对的：只要超出景深范围，画面就一定完全模糊。",
 answer:false,chapter:"PH-05",knowledge_points:["PH-05"],kps:["PH05-K06","PH05-K02"],difficulty:3,status:"VERIFIED",
 explanation:"错误。景深是「可接受清晰」的范围，其边界由容许弥散圆决定，是一个渐变的、依赖观看条件的判定，不是绝对的分界线。",
 perOptionExplanation:[],reference_sources:[] });

ADD.push({id:"EX-V12-33",original_id:null,origin:"extended",type:"single",
 question_original:"按下景深预览按钮时，取景器画面通常会变暗，原因是（ ）。",
 options:["A、相机自动降低了屏幕亮度","B、镜头光圈被收小到实际拍摄值，进光量减少","C、测光系统停止工作","D、镜头被遮住"],
 answer:"B",chapter:"PH-05",knowledge_points:["PH-05"],kps:["PH05-K07"],difficulty:2,status:"VERIFIED",
 explanation:"景深预览会把光圈收小到实际拍摄值，因此进光量减少，取景器画面会变暗；这是正常现象。",
 perOptionExplanation:["与屏幕亮度无关","符合本章原理","测光系统仍在工作","镜头没有被遮挡"],
 reference_sources:[] });

ADD.push({id:"EX-V12-34",original_id:null,origin:"extended",type:"truefalse",
 question_original:"景深预览看到的是实际拍摄光圈下的景深范围，而平时透过取景器看到的是最大光圈下的画面。",
 answer:true,chapter:"PH-05",knowledge_points:["PH-05"],kps:["PH05-K07"],difficulty:2,status:"VERIFIED",
 explanation:"正确。平时取景时镜头处于最大光圈，景深最浅；按下景深预览后光圈收到实际拍摄值，才能看到真实的景深范围。",
 perOptionExplanation:[],reference_sources:[] });

ADD.push({id:"EX-V12-35",original_id:null,origin:"extended",type:"case",
 question_original:"案例分析：你要拍一张背景虚化明显的人像。已知可用镜头为 50mm f/1.8 与 85mm f/4，拍摄距离可以自由调整。请给出方案并说明理由；同时说明如果背景虚化已经足够但人物眼部不够锐利，应该排查哪些环节。",
 chapter:"PH-05",knowledge_points:["PH-05"],kps:["PH05-K03","PH05-K05","PH05-K02","PH05-K01"],difficulty:3,status:"VERIFIED",
 explanation:"考查景深三要素的综合应用，以及对焦准确性的排查顺序。",
 grading_rubric:rubric(
  "背景虚化由景深三要素共同决定：光圈越大（f 值越小）、焦距越长、拍摄距离越近，景深越浅。50mm f/1.8 光圈更大，85mm f/4 焦距更长；综合来看，用 50mm f/1.8 并尽量靠近人物，通常能同时获得大光圈与近距离两项优势；也可以用 85mm f/4 并进一步拉近，但 f/4 的光圈较小，需要更近的距离补偿。若背景虚化已足够而人物眼部不锐利，应排查：对焦点是否落在眼睛上（是否误对到睫毛、鼻子或背景）、对焦方式是否适合（静态用 AF-S，运动用 AF-C）、是否用了手动对焦但焦平面判断有误、快门速度是否过慢导致抖动、以及光圈是否过大导致景深过浅使眼睛前后落在景深之外。",
  ["景深三要素：光圈、焦距、拍摄距离","大光圈 + 长焦 + 近距离更容易虚化背景","对焦点应落在眼睛上","景深过浅也会让眼睛前后落在景深之外"],
  [{dim:"问题识别",pts:3,desc:"是否识别出虚化与对焦是两个问题"},
   {dim:"原理应用",pts:5,desc:"景深三要素是否用对"},
   {dim:"分析逻辑",pts:4,desc:"排查顺序是否合理"},
   {dim:"结论与方案",pts:3,desc:"方案是否可执行"}],
  ["也可以选择 85mm f/4 并拉近距离，只要说清三要素的取舍即可。"]),
 reference_sources:[] });

/* ═══════════════ PH-06 滤镜与影调 ═══════════════ */

ADD.push({id:"EX-V12-36",original_id:null,origin:"extended",type:"single",
 question_original:"数码时代 UV 滤镜的主要作用通常是（ ）。",
 options:["A、吸收紫外线、减少远景雾霭","B、保护镜头前组","C、改变画面色温","D、延长曝光时间"],
 answer:"B",chapter:"PH-06",knowledge_points:["PH-06"],kps:["PH06-K01"],difficulty:1,status:"VERIFIED",
 explanation:"UV 滤镜早期用于吸收紫外线、减少胶片远景雾霭；数码时代多作镜头前组保护，需注意廉价滤镜可能带来眩光。",
 perOptionExplanation:["这是胶片时代的主要用途","符合本章表述","改变色温是白平衡与滤镜的另一个话题","延长曝光是 ND 镜的作用"],
 reference_sources:[] });

ADD.push({id:"EX-V12-37",original_id:null,origin:"extended",type:"truefalse",
 question_original:"UV 滤镜一定能提升画质，装得越多越好。",
 answer:false,chapter:"PH-06",knowledge_points:["PH-06"],kps:["PH06-K01"],difficulty:1,status:"VERIFIED",
 explanation:"错误。数码时代 UV 滤镜多作镜头前组保护，但廉价滤镜可能带来眩光，并非一定提升画质。",
 perOptionExplanation:[],reference_sources:[] });

ADD.push({id:"EX-V12-38",original_id:null,origin:"extended",type:"single",
 question_original:"下列哪项是偏振滤镜（CPL）的典型作用？（ ）",
 options:["A、均匀减少进光量","B、选择性抑制偏振光，可压暗蓝天、消除水面与玻璃反光","C、平衡天空与地面的亮度差","D、吸收紫外线"],
 answer:"B",chapter:"PH-06",knowledge_points:["PH-06"],kps:["PH06-K02"],difficulty:2,status:"VERIFIED",
 explanation:"偏振滤镜选择性抑制偏振光，可压暗蓝天、消除水面与玻璃反光、提升色彩饱和度。均匀减光是 ND 镜的作用，平衡天地光比是 GND 的作用。",
 perOptionExplanation:["这是 ND 镜的作用","符合本章表述","这是 GND 的作用","这是 UV 滤镜的早期用途"],
 reference_sources:[] });

ADD.push({id:"EX-V12-39",original_id:null,origin:"extended",type:"truefalse",
 question_original:"偏振滤镜可以消除水面与玻璃表面的反光，但效果会随滤镜旋转角度变化。",
 answer:true,chapter:"PH-06",knowledge_points:["PH-06"],kps:["PH06-K02"],difficulty:2,status:"VERIFIED",
 explanation:"正确。偏振滤镜选择性抑制偏振光，抑制程度随滤镜旋转角度变化，需要转动滤镜找到效果最强的位置。",
 perOptionExplanation:[],reference_sources:[] });

ADD.push({id:"EX-V12-40",original_id:null,origin:"extended",type:"short",
 question_original:"简述题：说明中灰密度滤镜（ND）的作用与适用场景，并说明它与渐变中灰滤镜（GND）的区别。",
 chapter:"PH-06",knowledge_points:["PH-06"],kps:["PH06-K03","PH06-K04"],difficulty:2,status:"VERIFIED",
 explanation:"考查 ND 与 GND 的功能区别与适用场景。",
 grading_rubric:rubric(
  "ND 镜均匀减少进光量而不改变色彩，用于在强光下使用慢门或大光圈，例如晴天拍丝绸般柔滑的水流时，在小光圈之外再叠加 ND 防止曝光过度。GND 镜一半是灰镜、一半透明，用于在不改变画面整体色调的前提下压暗天空、平衡天地光比，适用于大光比风光。区别在于：ND 整片均匀减光、作用于整个画面；GND 只减一半、用于平衡上下或左右两部分的光比。",
  ["ND 均匀减光且不改变色彩","ND 用于强光下的慢门或大光圈","GND 一半减光一半透明","GND 用于平衡天空与地面光比"],
  [{dim:"知识准确性",pts:4,desc:"两类滤镜的作用是否说对"},
   {dim:"内容完整性",pts:3,desc:"是否说明适用场景与区别"},
   {dim:"逻辑结构",pts:2,desc:"对比是否清楚"},
   {dim:"专业表达",pts:1,desc:"术语是否准确"}],
  ["也可以举具体拍摄例子说明，只要不把 ND 与 GND 的作用说反即可。"]),
 reference_sources:[] });

ADD.push({id:"EX-V12-41",original_id:null,origin:"extended",type:"single",
 question_original:"关于影调与情绪的对应关系，下列说法正确的是（ ）。",
 options:["A、高调常关联神秘、庄严、孤独","B、低调常关联纯洁、清新、轻松","C、高调常关联纯洁、清新、轻松；低调常关联神秘、庄严、孤独","D、影调与情绪之间没有任何关联"],
 answer:"C",chapter:"PH-06",knowledge_points:["PH-06"],kps:["PH06-K05"],difficulty:1,status:"VERIFIED",
 explanation:"高调常关联纯洁、清新、轻松；低调常关联神秘、庄严、孤独；硬调表达冲突与戏剧性；软调带来柔和、梦幻、宁静。这是常规对应，不是绝对规则。",
 perOptionExplanation:["这是低调的常见关联","这是高调的常见关联","符合本章表述","影调与情绪存在常规对应关系"],
 reference_sources:[] });

ADD.push({id:"EX-V12-42",original_id:null,origin:"extended",type:"truefalse",
 question_original:"影调与情绪的对应是绝对规则：只要用了高调，作品就一定表达轻松愉快的情绪。",
 answer:false,chapter:"PH-06",knowledge_points:["PH-06"],kps:["PH06-K05"],difficulty:2,status:"VERIFIED",
 explanation:"错误。高调常与纯洁、清新、轻松相关联，但这只是常规对应；具体情绪还取决于主体、题材与内容，不能当作绝对规则。",
 perOptionExplanation:[],reference_sources:[] });

ADD.push({id:"EX-V12-43",original_id:null,origin:"extended",type:"single",
 question_original:"在黑白摄影中使用红色滤色镜，会使画面中（ ）。",
 options:["A、红色物体变暗","B、红色物体变亮，蓝色与绿色物体变暗","C、所有颜色明度不变","D、蓝色物体变亮"],
 answer:"B",chapter:"PH-06",knowledge_points:["PH-06"],kps:["PH06-K06"],difficulty:2,status:"VERIFIED",
 explanation:"黑白摄影把颜色转换为明度；彩色滤色镜透过同色光、吸收互补色光。红色滤色镜透过红光（并部分透过黄光），吸收绿光与蓝光，因此红色与黄色物体变亮，绿色与蓝色物体变暗。",
 perOptionExplanation:["红色被透过，因此变亮","符合本章原理","各色明度会改变","蓝色被吸收，因此变暗"],
 reference_sources:[] });

ADD.push({id:"EX-V12-44",original_id:null,origin:"extended",type:"case",
 question_original:"案例分析：你要拍一组表现工业车间沉重感的照片。现场光线为顶部直射的硬光，画面整体偏亮、对比强烈。请说明你会如何利用影调与滤镜来控制画面情绪，并说明每一步的理由与代价。",
 chapter:"PH-06",knowledge_points:["PH-06"],kps:["PH06-K05","PH06-K06","PH06-K03"],difficulty:3,status:"VERIFIED",
 explanation:"考查影调选择、滤镜作用与代价的综合应用。",
 grading_rubric:rubric(
  "要表现沉重感，应把整体影调压向低调：控制曝光使画面以暗部为主、保留少量高光勾勒轮廓，硬调本身有利于表达冲突与戏剧性，可保留但要避免高光溢出。若拍黑白，可用橙色或红色滤色镜压暗天空与蓝色区域、提亮暖色金属，使画面更沉；代价是色彩信息丢失、且各色明暗关系被改变。若要在硬光下保留细节，可用 ND 镜减少进光以便放慢快门或开大光圈，但 ND 只减光不改变光质，影调仍需靠曝光与构图控制。",
  ["低调常关联神秘、庄严、孤独","硬调表达冲突与戏剧性","滤色镜透过同色光、吸收互补色光","ND 只均匀减光，不改变光质"],
  [{dim:"问题识别",pts:3,desc:"是否识别出影调方向与情绪目标"},
   {dim:"原理应用",pts:5,desc:"影调、滤镜与光质的关系是否用对"},
   {dim:"分析逻辑",pts:4,desc:"理由与代价是否对应"},
   {dim:"结论与方案",pts:3,desc:"方案是否可执行"}],
  ["也可以选择保留硬调并靠构图与主体控制情绪，只要说清影调与情绪的常规对应及取舍即可。"]),
 reference_sources:[] });

/* ═══════════════ PH-07 白平衡与色温 ═══════════════ */

ADD.push({id:"EX-V12-45",original_id:null,origin:"extended",type:"single",
 question_original:"关于自动白平衡（AWB），下列说法正确的是（ ）。",
 options:["A、任何场景下都能准确还原色彩","B、相机自动估计光源色温并校正，但在混合光源与单色主体场景下容易误判","C、AWB 会改变画面的曝光量","D、AWB 只能用于日光环境"],
 answer:"B",chapter:"PH-07",knowledge_points:["PH-07"],kps:["PH07-K05"],difficulty:2,status:"VERIFIED",
 explanation:"自动白平衡由相机自动估计光源色温并校正，但并非任何场景都能准确还原；混合光源与大面积单色主体容易让相机误判。白平衡不改变曝光量。",
 perOptionExplanation:["AWB 并非任何场景都准确","符合本章表述","白平衡只调整色彩，不改变曝光量","AWB 可用于各种光源环境"],
 reference_sources:[] });

ADD.push({id:"EX-V12-46",original_id:null,origin:"extended",type:"truefalse",
 question_original:"在混合光源（例如室内同时有钨丝灯与窗户进来的日光）场景下，自动白平衡可能无法同时把两种光源都还原为中性色。",
 answer:true,chapter:"PH-07",knowledge_points:["PH-07"],kps:["PH07-K05","PH07-K03"],difficulty:2,status:"VERIFIED",
 explanation:"正确。自动白平衡只能给出一个整体校正值，混合光源下两种色温无法同时被还原为中性色，需要用手动白平衡或后期分别处理。",
 perOptionExplanation:[],reference_sources:[] });

PLL.QUESTIONS = PLL.QUESTIONS || [];
ADD.forEach(function (x) { PLL.QUESTIONS.push(x); });
PLL.QUESTIONS_BY_ID = {};
PLL.QUESTIONS.forEach(function (x) { PLL.QUESTIONS_BY_ID[x.id] = x; });
PLL.V12_QUESTIONS = ADD;
}());
