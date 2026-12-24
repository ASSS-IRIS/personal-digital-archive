/* 知识点体系（V1.2 新增）
   作用：把十二章拆成可核查的知识点，并让每道题都能追溯到具体知识点。
   原则：
     1. 知识点全部从各章正文（concepts / definitions / principles / scenes / misconceptions）拆分而来，
        不为了凑数量虚构知识点；
     2. 原始 47 题与扩展题都通过 PLL.Q_KP 映射到知识点，映射依据写在 mapNote 里；
     3. core:true 表示重要知识点，按任务书要求需配案例题或综合题。
   命名：PHxx-Knn，xx 为章节序号，nn 为章内序号。 */
window.PLL = window.PLL || {};
(function () {
"use strict";

/* ── 知识点定义 ── */
var KP = [
/* PH-01 摄影史与摄影流派 */
{id:"PH01-K01",chapter:"PH-01",title:"摄影术诞生与银版摄影法",core:true,
 summary:"1839 年 8 月 19 日法国科学院与研究院联席会议公布达盖尔银版摄影法，摄影史通常以此为摄影术正式诞生之年；银版法在镀银铜板上得到唯一正像。"},
{id:"PH01-K02",chapter:"PH-01",title:"尼埃普斯与日光蚀刻法",core:false,
 summary:"尼埃普斯用沥青涂白镴板经长时间曝光完成《窗外风景》，属日光蚀刻法（héliographie）；达盖尔 1829 年才与其合作。"},
{id:"PH01-K03",chapter:"PH-01",title:"卡罗式摄影法与负—正工艺",core:true,
 summary:"塔尔博特 1841 年取得卡罗式摄影法专利，纸基碘化银负片可印多张正像，奠定现代摄影可复制性的基础。"},
{id:"PH01-K04",chapter:"PH-01",title:"画意摄影与摄影分离派",core:false,
 summary:"画意摄影追求绘画般的柔焦与人为修饰；斯蒂格利茨创办的摄影分离派推动摄影由画意转向现代摄影。"},
{id:"PH01-K05",chapter:"PH-01",title:"f/64 小组与纯粹派",core:false,
 summary:"f/64 小组得名于当时大画幅镜头可达到的最小光圈；纯粹派主张回到媒介自身的清晰与如实记录，韦斯顿《青椒第 30 号》是其代表。"},
{id:"PH01-K06",chapter:"PH-01",title:"决定性瞬间",core:false,
 summary:"布列松提出的摄影观念：在事件展开的瞬间同时完成形式与意义的把握。"},
{id:"PH01-K07",chapter:"PH-01",title:"区域曝光法的提出与归属",core:false,
 summary:"区域曝光法由安塞尔·亚当斯与弗雷德·阿彻约 1939—1940 年共同整理提出，归属表述须完整。"},

/* PH-02 好摄影作品的基本要求 */
{id:"PH02-K01",chapter:"PH-02",title:"主题性",core:false,
 summary:"作品要有明确的表达对象与意图，观众能辨认出「在说什么」。"},
{id:"PH02-K02",chapter:"PH-02",title:"审美性",core:false,
 summary:"构图、影调、色彩与节奏形成有秩序的视觉结构，而非单纯记录。"},
{id:"PH02-K03",chapter:"PH-02",title:"情感价值",core:false,
 summary:"作品能引发观看者的情绪或思考，超越信息层面的复述。"},
{id:"PH02-K04",chapter:"PH-02",title:"视觉表达与视觉语言",core:true,
 summary:"用摄影自身的语言（景别、角度、光线、瞬间、景深）完成表达，而不是依赖文字说明或后期重绘。"},
{id:"PH02-K05",chapter:"PH-02",title:"技术正确与作品成立",core:true,
 summary:"曝光准确、画面清晰只是基础条件，不等于作品成立；主题、形式与表达才是评价核心。"},
{id:"PH02-K06",chapter:"PH-02",title:"纪实价值与艺术价值",core:false,
 summary:"记录社会事件以推动公共议题的纪实价值，与追求个人化视觉表达的艺术价值，不是同一把尺。"},

/* PH-03 相机与镜头基础 */
{id:"PH03-K01",chapter:"PH-03",title:"相机分类与画幅",core:false,
 summary:"按取景与结构分单反、无反、旁轴、大画幅等；画幅指感光面尺寸，135（全画幅 36×24mm）是常见基准。"},
{id:"PH03-K02",chapter:"PH-03",title:"焦距与视角",core:true,
 summary:"焦距越短视角越广；视角大小同时由焦距与画幅（底片对角线）决定，不能只归因于焦距。"},
{id:"PH03-K03",chapter:"PH-03",title:"镜头类型与焦段划分",core:false,
 summary:"以 135 画幅为参照：广角约 17—35mm、标准约 50mm、中长焦 85—135mm、长焦 200mm 以上；定焦与变焦的区别在于焦距是否可变。"},
{id:"PH03-K04",chapter:"PH-03",title:"放大倍率与微距",core:false,
 summary:"微距镜头可实现 1:1 放大倍率，适合昆虫、花卉等微小物体细节。"},
{id:"PH03-K05",chapter:"PH-03",title:"夸大前景与拍摄距离",core:false,
 summary:"用超广角贴近拍摄可夸张近大远小关系；决定画面比例关系的是拍摄距离，不是焦距本身。"},
{id:"PH03-K06",chapter:"PH-03",title:"桶形畸变",core:false,
 summary:"画面边缘向外鼓出，常见于广角镜头；是镜头像差造成的形状改变。"},
{id:"PH03-K07",chapter:"PH-03",title:"枕形畸变",core:false,
 summary:"画面边缘向内收缩，长焦镜头更易出现；广角与长焦的畸变类型不是绝对对应，复合畸变与镜头设计都会影响结果。"},
{id:"PH03-K08",chapter:"PH-03",title:"透视与畸变的区别",core:true,
 summary:"透视变化由拍摄距离决定，是被摄体空间关系的真实反映；镜头畸变是成像形状的偏差。二者不可混为因果。"},

/* PH-04 曝光系统 */
{id:"PH04-K01",chapter:"PH-04",title:"光圈与光圈系数",core:true,
 summary:"光圈系数 f/N 是焦距与入瞳直径之比，进光量与 1/N² 成正比；整档序列 f/1.4、2、2.8、4、5.6、8、11、16，每档 f 值乘 √2、进光量减半。"},
{id:"PH04-K02",chapter:"PH-04",title:"快门速度",core:true,
 summary:"快门控制进光时间与运动表现：高速快门凝固动作，低速快门产生拖影；慢门需配合三脚架。"},
{id:"PH04-K03",chapter:"PH-04",title:"ISO",core:true,
 summary:"ISO 控制感光度：提高 ISO 画面变亮，但噪点与细节损失增加；ISO 与光圈、快门共同构成曝光组合。"},
{id:"PH04-K04",chapter:"PH-04",title:"曝光三角",core:true,
 summary:"光圈控制进光孔径与景深，快门控制进光时间与运动表现，ISO 控制感光度与噪点；三者共同决定画面亮度。"},
{id:"PH04-K05",chapter:"PH-04",title:"EV 与曝光档位",core:false,
 summary:"档（stop）是曝光量加倍或减半的单位；EV 用对数刻度描述曝光量。"},
{id:"PH04-K06",chapter:"PH-04",title:"等效曝光",core:true,
 summary:"改变一个参数若干档，可用另外两个参数反向补偿相同档数以保持曝光量不变；等效曝光不等于等效画面。"},
{id:"PH04-K07",chapter:"PH-04",title:"P / Av / Tv / M 模式",core:true,
 summary:"P 程序自动由相机给出光圈与快门；Av 光圈优先由用户定光圈、相机定快门；Tv 快门优先由用户定快门、相机定光圈；M 手动三者皆由用户决定。"},
{id:"PH04-K08",chapter:"PH-04",title:"测光方式",core:true,
 summary:"测光模式决定以画面哪部分为基准；评价测光为通用模式，主体与背景亮度差异极大时宜改局部或点测光。"},
{id:"PH04-K09",chapter:"PH-04",title:"曝光补偿",core:false,
 summary:"曝光补偿是在测光结果上按档数人为偏移；它是测光偏移，不是成像参数，在手动模式下不改变参数。"},

/* PH-05 对焦与景深 */
{id:"PH05-K01",chapter:"PH-05",title:"对焦方式",core:false,
 summary:"自动对焦分单次 AF-S（静态）与连续 AF-C（运动）；手动对焦在微距、弱光与需要精确控制焦平面时更可靠。"},
{id:"PH05-K02",chapter:"PH-05",title:"景深",core:true,
 summary:"画面中可接受清晰的前后距离范围；由容许弥散圆决定清晰区的边界。"},
{id:"PH05-K03",chapter:"PH-05",title:"景深三要素",core:true,
 summary:"光圈越小（f 值越大）、焦距越短、拍摄距离越远，景深越大；反之景深越浅。"},
{id:"PH05-K04",chapter:"PH-05",title:"超焦距",core:false,
 summary:"对焦到某一距离使远景深恰好延伸到无穷远，常用于风光与街拍以获得最大清晰范围。"},
{id:"PH05-K05",chapter:"PH-05",title:"背景虚化",core:false,
 summary:"大光圈、长焦、近距离拍摄更容易得到朦胧虚化的背景。"},
{id:"PH05-K06",chapter:"PH-05",title:"弥散圆",core:false,
 summary:"焦点前后的光点在成像面上形成的模糊圆；容许弥散圆的大小决定了「可接受清晰」的判定标准。"},
{id:"PH05-K07",chapter:"PH-05",title:"景深预览",core:false,
 summary:"收小光圈到实际拍摄值后预览景深范围；注意取景器会因此变暗。"},

/* PH-06 滤镜与影调 */
{id:"PH06-K01",chapter:"PH-06",title:"UV 滤镜",core:false,
 summary:"早期用于吸收紫外线、减少胶片远景雾霭；数码时代多作镜头前组保护，廉价滤镜可能带来眩光。"},
{id:"PH06-K02",chapter:"PH-06",title:"偏振滤镜（CPL）",core:false,
 summary:"选择性抑制偏振光，可压暗蓝天、消除水面与玻璃反光、提升色彩饱和度。"},
{id:"PH06-K03",chapter:"PH-06",title:"中灰密度滤镜（ND）",core:true,
 summary:"均匀减少进光量而不改变色彩，用于在强光下使用慢门或大光圈。"},
{id:"PH06-K04",chapter:"PH-06",title:"渐变中灰滤镜（GND）",core:false,
 summary:"一半减光、一半透明，用于在不改变整体色调的前提下压暗天空、平衡天地光比。"},
{id:"PH06-K05",chapter:"PH-06",title:"影调与情绪",core:true,
 summary:"高调关联纯洁清新，低调关联神秘庄严，硬调表达冲突与戏剧性，软调带来柔和梦幻；影调是画面整体明暗分布的倾向。"},
{id:"PH06-K06",chapter:"PH-06",title:"黑白摄影与滤色镜",core:false,
 summary:"黑白摄影把颜色转换为明度；彩色滤色镜透过同色光、吸收互补色光，用于改变各颜色在黑白画面中的明暗关系。"},

/* PH-07 白平衡与色温 */
{id:"PH07-K01",chapter:"PH-07",title:"色温",core:true,
 summary:"以开尔文（K）表示光源的颜色特性；色温值越低越偏红黄（暖调），越高越偏蓝（冷调）。"},
{id:"PH07-K02",chapter:"PH-07",title:"常见光源色温",core:false,
 summary:"钨丝灯约 3200K，低于日光约 5500K；阴天与阴影色温更高，画面更偏冷。"},
{id:"PH07-K03",chapter:"PH-07",title:"白平衡",core:true,
 summary:"相机为纠正不同光源造成的色偏、使白色物体还原为白色而进行的色彩调整。"},
{id:"PH07-K04",chapter:"PH-07",title:"色彩偏移与创意使用",core:false,
 summary:"手动升高 K 值会使画面偏暖；这种偏移可用于营造氛围，但会偏离客观色彩还原。"},
{id:"PH07-K05",chapter:"PH-07",title:"自动白平衡（AWB）",core:false,
 summary:"相机自动估计光源色温并校正；并非任何场景都能准确还原，混合光源与单色主体容易误判。"},

/* PH-08 光线基础 */
{id:"PH08-K01",chapter:"PH-08",title:"光质：硬光与柔光",core:true,
 summary:"硬光（直射光）产生边缘清晰的投影与强烈明暗对比；柔光（散射光）投影边缘模糊、明暗过渡柔和。"},
{id:"PH08-K02",chapter:"PH-08",title:"光比",core:false,
 summary:"主体亮面与暗面的亮度比，决定画面的明暗反差与情绪强度。"},
{id:"PH08-K03",chapter:"PH-08",title:"光位",core:true,
 summary:"光源相对被摄体与相机的方向：顺光、前侧光、侧光、侧逆光、逆光、顶光；阴影落在背光侧。"},
{id:"PH08-K04",chapter:"PH-08",title:"基础光型",core:true,
 summary:"主光塑造形体、辅助光控制阴影、轮廓光分离主体与背景；此外还有修饰光与背景光。"},
{id:"PH08-K05",chapter:"PH-08",title:"质感表现",core:false,
 summary:"侧光与逆光常强调物体纹理和轮廓；顺光受光均匀但立体感较弱。"},
{id:"PH08-K06",chapter:"PH-08",title:"散射光",core:false,
 summary:"经云层、柔光箱或反射面扩散后的光，发光面积大、阴影柔和；阴天透过云层的光优于正午直射阳光。"},
{id:"PH08-K07",chapter:"PH-08",title:"轮廓光",core:false,
 summary:"从被摄体后方投射的光，用于把主体从背景中分离出来并强化轮廓。"},

/* PH-09 动态范围 */
{id:"PH09-K01",chapter:"PH-09",title:"动态范围",core:true,
 summary:"场景或传感器能同时记录的最亮与最暗亮度之比；超出范围会出现高光溢出或阴影死黑。"},
{id:"PH09-K02",chapter:"PH-09",title:"曝光宽容度",core:false,
 summary:"曝光偏离标准值后仍能获得可用影像的余量；负片与 RAW 通常大于 JPEG。"},
{id:"PH09-K03",chapter:"PH-09",title:"RAW",core:true,
 summary:"各厂商的相机原始数据格式（CR2/NEF/ARW 等，DNG 为较开放的归档变体），保存未去马赛克、未经白平衡与色彩空间转换的传感器数据；不是网页浏览格式。"},
{id:"PH09-K04",chapter:"PH-09",title:"文件格式与网页发布",core:false,
 summary:"网页浏览的标准格式是 JPEG、PNG、WebP（以及 GIF、AVIF 等）；发布前需从 RAW 导出并控制压缩质量与体积。"},
{id:"PH09-K05",chapter:"PH-09",title:"区域曝光法的应用",core:false,
 summary:"把亮度划区并预先决定各区在最终影像中的落点，是控制动态范围的系统方法。"},
{id:"PH09-K06",chapter:"PH-09",title:"PSD 与图层",core:false,
 summary:"PSD 保留图层与效果，是图像编辑软件的工程文件；不支持图层的是 Photoshop Raw；PSD 不是相机存储格式也不是网页格式。"},

/* PH-10 构图 */
{id:"PH10-K01",chapter:"PH-10",title:"对称与平衡",core:true,
 summary:"对称带来稳定庄重；非对称平衡靠视觉重量（大小、明暗、色彩、位置）达成。"},
{id:"PH10-K02",chapter:"PH-10",title:"统一与变化",core:false,
 summary:"重复的形与节奏建立秩序，局部变化避免呆板。"},
{id:"PH10-K03",chapter:"PH-10",title:"对比与调和",core:false,
 summary:"明暗、大小、冷暖、疏密对比制造重点；调和让画面不割裂。"},
{id:"PH10-K04",chapter:"PH-10",title:"主体与陪体",core:true,
 summary:"主体承载表达，陪体补充信息与空间关系，不应喧宾夺主；主体的朝向与留白方向影响画面是否失衡。"},
{id:"PH10-K05",chapter:"PH-10",title:"视觉引导",core:true,
 summary:"利用线条、方向、明暗与视线把观看路径引向主体；道路、栏杆、河流常被用作引导结构。"},
{id:"PH10-K06",chapter:"PH-10",title:"三分法",core:false,
 summary:"把画面横竖各三等分，把主体放在交点或分线上；三分法是常用经验而非必须严格遵守的法则。"},
{id:"PH10-K07",chapter:"PH-10",title:"构图辅助线",core:false,
 summary:"三分线、中心十字、对角线、黄金分割等取景参考线，用于辅助判断主体位置与视线流动，不改变画面内容。"},

/* PH-11 景别与拍摄角度 */
{id:"PH11-K01",chapter:"PH-11",title:"景别序列",core:true,
 summary:"由远到近：远景（环境为主）、全景（人物全身与环境）、中景（腰部以上）、近景（胸部以上）、特写（面部或局部）、大特写（极局部细节）。"},
{id:"PH11-K02",chapter:"PH-11",title:"景别的表达作用",core:true,
 summary:"远景／全景建立空间联系，中景平衡人物与环境，近景突出神态，特写与大特写强化情绪与质感；边界存在交叠，需说明取舍理由。"},
{id:"PH11-K03",chapter:"PH-11",title:"平拍",core:false,
 summary:"平拍符合正常视觉习惯，画面显得客观稳定；突发新闻等需要避免主观视角干扰时常优先选择。"},
{id:"PH11-K04",chapter:"PH-11",title:"仰拍",core:false,
 summary:"仰拍使被摄体显得高大有力，也可能带来压迫感。"},
{id:"PH11-K05",chapter:"PH-11",title:"俯拍",core:false,
 summary:"俯拍展现广阔场景，也可能使人物显得渺小弱势。"},
{id:"PH11-K06",chapter:"PH-11",title:"景别术语的语境",core:false,
 summary:"景别术语源于影视拍摄实践，同样可用于摄影画面分析；讨论时需明确语境，影视与摄影的边界存在交叠。"},

/* PH-12 闪光灯与布光 */
{id:"PH12-K01",chapter:"PH-12",title:"直射闪光",core:false,
 summary:"闪光直接照向被摄体，光质硬、阴影清晰，易产生红眼与油光。"},
{id:"PH12-K02",chapter:"PH-12",title:"跳闪",core:true,
 summary:"把闪光灯头转向天花板或墙面，经大面积反射后成为柔和的散射光。"},
{id:"PH12-K03",chapter:"PH-12",title:"柔光附件",core:false,
 summary:"柔光箱、柔光伞、扩散片等增大有效发光面积，使阴影边缘变柔和；到达主体的总光量会减少。"},
{id:"PH12-K04",chapter:"PH-12",title:"材质与光线",core:false,
 summary:"光滑／金属表面对硬光敏感，粗糙表面更适合侧光表现纹理；半透明材质适合逆光或侧逆光。"},
{id:"PH12-K05",chapter:"PH-12",title:"基础布光",core:true,
 summary:"以主光定调，辅助光控制阴影，轮廓光分离主体，再用修饰光与背景光补充；五类光型各有分工。"},
{id:"PH12-K06",chapter:"PH-12",title:"闪光指数 GN",core:false,
 summary:"衡量闪光灯输出强度的指标，与光圈、拍摄距离共同决定曝光；GN 越大输出越强。"},
{id:"PH12-K07",chapter:"PH-12",title:"闪光同步速度",core:false,
 summary:"使用闪光灯时快门速度的上限；超过同步速度会导致画面出现未受光的部分。"}
];

var BY = {}, BY_CH = {};
KP.forEach(function (k) {
  BY[k.id] = k;
  (BY_CH[k.chapter] = BY_CH[k.chapter] || []).push(k);
});

/* ── 现有 74 题 → 知识点映射 ──
   映射依据：逐题核对题干、解析与对应章节正文后确定；一道题可关联多个知识点。 */
var Q_KP = {
  /* 原始判断题 1–11 */
  Q01:["PH01-K01","PH01-K02"],
  Q02:["PH01-K02"],
  Q03:["PH01-K01","PH01-K03"],
  Q04:["PH01-K03"],
  Q05:["PH09-K03","PH09-K04"],
  Q06:["PH09-K06"],
  Q07:["PH01-K07","PH01-K05"],
  Q08:["PH03-K06","PH03-K07"],
  Q09:["PH03-K04"],
  Q10:["PH04-K07","PH04-K02"],
  Q11:["PH01-K05","PH02-K02"],
  /* 原始单选题 12–40 */
  Q12:["PH09-K04"],
  Q13:["PH01-K06"],
  Q14:["PH01-K04"],
  Q15:["PH01-K05"],
  Q16:["PH02-K06"],
  Q17:["PH02-K06","PH01-K04"],
  Q18:["PH07-K01","PH07-K03","PH07-K05"],
  Q19:["PH03-K06","PH03-K07","PH05-K03"],
  Q20:["PH09-K03","PH09-K06"],
  Q21:["PH03-K05"],
  Q22:["PH04-K03"],
  Q23:["PH03-K03"],
  Q24:["PH03-K03"],
  Q25:["PH03-K02"],
  Q26:["PH04-K07"],
  Q27:["PH05-K03"],
  Q28:["PH05-K05","PH04-K01"],
  Q29:["PH04-K09","PH04-K03","PH04-K02","PH04-K01"],
  Q30:["PH04-K02"],
  Q31:["PH04-K02","PH04-K07","PH06-K03"],
  Q32:["PH04-K08"],
  Q33:["PH08-K01","PH08-K06"],
  Q34:["PH08-K07","PH08-K04"],
  Q35:["PH11-K01","PH11-K02"],
  Q36:["PH11-K02"],
  Q37:["PH11-K03"],
  Q38:["PH08-K01"],
  Q39:["PH03-K03","PH03-K02"],
  Q40:["PH03-K07","PH03-K08"],
  /* 原始多选题 41–47 */
  Q41:["PH12-K05","PH08-K04"],
  Q42:["PH08-K03","PH08-K07"],
  Q43:["PH11-K01","PH11-K02"],
  Q44:["PH11-K03","PH11-K04","PH11-K05"],
  Q45:["PH06-K05"],
  Q46:["PH07-K01","PH07-K02","PH07-K03"],
  Q47:["PH04-K01","PH04-K06","PH04-K07"],
  /* 扩展主观题 */
  "EX-D01":["PH04-K04"],
  "EX-D02":["PH05-K02"],
  "EX-D03":["PH07-K01","PH07-K03"],
  "EX-D04":["PH01-K06"],
  "EX-S01":["PH04-K04","PH04-K06"],
  "EX-S02":["PH03-K02","PH03-K03","PH03-K08","PH05-K03"],
  "EX-S03":["PH09-K03","PH09-K04","PH09-K06"],
  "EX-C01":["PH04-K02","PH04-K07","PH05-K03","PH06-K03"],
  "EX-C02":["PH05-K02","PH05-K05","PH07-K04","PH09-K01"],
  "EX-C03":["PH01-K05","PH02-K02","PH08-K03","PH11-K02"],
  /* 扩展客观题 */
  "EX-P10-01":["PH10-K06"],
  "EX-P10-02":["PH10-K01"],
  "EX-P10-03":["PH10-K05"],
  "EX-P10-04":["PH10-K06","PH10-K07"],
  "EX-P10-05":["PH10-K04"],
  "EX-S04":["PH10-K04","PH10-K05"],
  "EX-P12-01":["PH12-K02"],
  "EX-P12-02":["PH12-K02","PH12-K03"],
  "EX-P12-03":["PH12-K03"],
  "EX-P06-01":["PH06-K06"],
  "EX-P06-02":["PH06-K04"],
  "EX-P07-01":["PH07-K02","PH07-K04"],
  "EX-P02-01":["PH02-K01","PH02-K02","PH02-K03","PH02-K04"],
  "EX-P02-02":["PH02-K05"],
  "EX-P02-03":["PH02-K04"],
  "EX-P02-04":["PH02-K06"],
  "EX-P02-05":["PH02-K05"]
};

/* 把映射挂到题目对象上：q.kps 为知识点 ID 数组。
   V1.2 新增题（js/data/questions-v12.js）自带 kps 字段，这里不覆盖。 */
if (PLL.QUESTIONS) {
  PLL.QUESTIONS.forEach(function (q) {
    if (!Array.isArray(q.kps)) q.kps = Q_KP[q.id] || [];
  });
}

PLL.KPOINTS = KP;
PLL.KP_BY_ID = BY;
PLL.KPS_BY_CHAPTER = BY_CH;
PLL.Q_KP = Q_KP;

PLL.kpById = function (id) { return BY[id] || null; };
PLL.kpsOfChapter = function (cid) { return BY_CH[cid] || []; };
PLL.questionsOfKp = function (kpid) {
  return (PLL.QUESTIONS || []).filter(function (q) { return (q.kps || []).indexOf(kpid) >= 0; });
};

/* 正式题池：REVIEW 题不进入考试与随机练习 */
PLL.examPool = function () {
  return (PLL.QUESTIONS || []).filter(function (q) {
    return q.status === "VERIFIED" || q.status === "CORRECTED";
  });
};
}());
