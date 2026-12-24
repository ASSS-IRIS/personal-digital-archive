/* 经典摄影作品赏析数据
   图片策略：仅嵌入已核实「在中国大陆与美国均已进入公有领域」的作品图片。
   逐件核查结论见 docs/内容来源与授权记录.md。
   basis 字段区分两种内容性质：
     "image"      —— 页面嵌入了图片，画面分析基于对该图片的直接观察
     "literature" —— 未嵌入图片，文字为文献记述，不得当作对原作的直接画面观察 */
window.PLL = window.PLL || {};
PLL.WORKS = [
{
 id:"moonrise", no:"01", author:"安塞尔·亚当斯 Ansel Adams", title:"月升，赫尔南德斯，新墨西哥州",
 en:"Moonrise, Hernandez, New Mexico", year:"1941 年 11 月 1 日拍摄",
 background:"亚当斯在美国西部长期拍摄自然景观。据 Wikimedia Commons 文件页整理，此作摄于 1941 年 11 月 1 日傍晚（后有天文爱好者推算出约当地 16:49），1942 年首次以印相形式公开、1943 年刊于《U.S. Camera》，后成为其最广为人知的作品之一。",
 analysis:"地平线被压得很低：上方是月亮与云层占据的大面积天空，下方是小镇、教堂、墓园中的白色十字架与远山。前景深暗、中景受光、远处高光形成丰富的影调层次，明暗对照强烈而仍有细节。",
 language:"以分区控制影调（区域曝光法）配合预视化：拍摄前已预期各亮度在最终影像中的落点；低地平线与大面积天空构成构图上的主次关系，实体细节保持清晰，呼应 f/64 小组追求最大景深、接触印相与如实呈现的主张。",
 value:"把技术控制与情感表达结合，成为现代风景摄影与区域曝光法的标志性案例；也说明「清晰」本身可以是一种表达，而非只是技术指标。",
 knowledge:["PH-01","PH-02","PH-06","PH-09","PH-10"],
 image:null,
 basis:"literature",
 rights:"未嵌入图片。Wikimedia Commons 标注 PD-US-not renewed（未发现续展登记），但该依据属编辑查证结论；按中国大陆著作权法，作者 1984 年去世，财产权保护期至 2034 年 12 月 31 日，站内展示需先取得 The Ansel Adams Publishing Rights Trust 授权。",
 external:[{label:"Wikimedia Commons 文件页与许可说明",url:"https://commons.wikimedia.org/wiki/File%3AMoonrise%2C%5FHernandez%2C%5FNew%5FMexico%5F%28cropped%29%2Ejpg"},{label:"史密森尼美国历史博物馆藏品页",url:"https://www.si.edu/object/moonrise-hernandez-new-mexico%3Anmah_906037"}]
},
{
 id:"pepper", no:"02", author:"爱德华·韦斯顿 Edward Weston", title:"青椒第 30 号",
 en:"Pepper No. 30", year:"1930 年",
 background:"韦斯顿是 f/64 小组与纯粹派代表。此作摄于 1930 年 8 月，属于他反复拍摄青椒的一组静物实验；1930 年 12 月刊于《Theatre Arts Monthly》（p.1073），1932 年 6 月再刊于《The School Arts Magazine》（p.604），两处均未以著作权人名义附加版权声明。",
 analysis:"以特写把一只青椒从日常物中抽离，借助侧光与反射背景塑出饱满的体积与表面起伏。画面上半部的受光面与下半部沉入暗部，明暗交界处形成清晰的轮廓转折；右上方的弧形隆起与左下方下沉的褶皱彼此呼应，使物体像一只被拉长的、正在扭转的形体。背景几乎全黑，没有环境信息。",
 language:"放大特写 + 光影塑造，把物体本身的形态美感作为唯一主题；焦点、纹理与全域清晰优先，反对柔焦与人为修饰，是纯粹派摄影语言的典型。",
 value:"说明摄影可以不依赖叙事与题材，仅凭观察方式、光线与印相品质成立；也常被用来讨论「如实呈现」与「形式抽象」之间的张力。",
 knowledge:["PH-01","PH-02","PH-11","PH-08"],
 image:{src:"assets/works/pepper30.jpg",alt:"《青椒第 30 号》黑白照片：一只青椒在深黑背景前被侧光照亮，呈现饱满的体积与起伏的轮廓",caption:"Edward Weston, Pepper No. 30, 1930。来源：Wikimedia Commons（File:Pepper No. 30.jpg），标注 Public domain。"},
 basis:"image",
 rights:"已嵌入。作者 1958 年 1 月 1 日去世，按中国大陆著作权法（作者终生及死后 50 年）保护期已于 2008 年 12 月 31 日届满；Wikimedia Commons 以「1931 年 1 月 1 日前发表」标注美国公有领域。署名权不受保护期限制，页面已完整署名。⚠ 需注意：The Met 对其收藏的印相（藏品号 57.519.11）标注 © Center for Creative Photography, Arizona Board of Regents，与 Commons 的公有领域判定不一致。本站采用 Commons 的判定并嵌入其文件，如需用于商业或再分发，请自行向 Center for Creative Photography 核实。",
 external:[{label:"Wikimedia Commons 文件页（含许可依据）",url:"https://commons.wikimedia.org/wiki/File:Pepper_No._30.jpg"},{label:"The Met 藏品页（权利声明）",url:"https://www.metmuseum.org/art/collection/search/269902"}]
},
{
 id:"saint-lazare", no:"03", author:"亨利·卡蒂埃-布列松 Henri Cartier-Bresson", title:"圣拉扎尔车站后方",
 en:"Behind the Gare Saint-Lazare", year:"1932 年",
 background:"布列松早期街头摄影的代表作，摄于巴黎圣拉扎尔车站后方；后成为他「决定性瞬间」观念最广为引用的图像之一。MoMA 等机构藏有该作印相。",
 analysis:"画面中一名男子正跃过积水，倒影、围栏的几何线条与背景海报共同构成严整的结构；人物姿态恰好停在将落未落的瞬间，水面的反射把静态环境与动态主体连在一起。",
 language:"以平实视角等待并抓拍，让形式秩序与事件意义在同一瞬间重合；不摆布、不裁切重构，依赖取景时机而非后期加工——这正是决定性瞬间的方法论。",
 value:"确立了现代纪实／街头摄影对「时机」与「几何秩序」的双重追求，说明瞬间不是随便一按，而是观察与结构判断的结果。",
 knowledge:["PH-01","PH-02","PH-10","PH-04"],
 image:null,
 basis:"literature",
 rights:"未嵌入图片。作者 2004 年去世，权利声明为 © Henri Cartier-Bresson / Magnum Photos；按中国大陆著作权法保护期至 2054 年 12 月 31 日，Wikimedia Commons 亦不收录该作。",
 external:[{label:"明尼阿波利斯美术馆藏品页（权利声明）",url:"https://collections.artsmia.org/art/4844/behind-the-gare-saint-lazare-henri-cartier-bresson"},{label:"Wikimedia Commons 作者类别页",url:"https://commons.wikimedia.org/wiki/Category:Henri_Cartier-Bresson"}]
},
{
 id:"migrant-mother", no:"04", author:"多萝西娅·兰格 Dorothea Lange", title:"移民母亲",
 en:"Migrant Mother", year:"1936 年 3 月，加利福尼亚州尼波莫",
 background:"兰格为美国安置署／农业安全局（FSA/OWI）项目拍摄的六张系列之一，对象为 Florence Owens Thompson。美国国会图书馆 FSA/OWI 摄影集藏有原始底片（数字 ID fsa 8b29516，索书号 LC-USF34-009058-C），权利咨询栏为「No known restrictions on publication」。",
 analysis:"近景特写中，母亲的手托住面颊，眉头与视线透出焦虑；两个孩子背对镜头依偎在两侧，既交代处境，又把注意力收回到面部表情。衣料褶皱与手部的质感在黑白影调中被强化，画面没有多余的环境信息。",
 language:"用近景/特写压缩环境、放大神态，依靠平拍与自然光保持客观，不做戏剧化布光；构图紧凑、主陪关系明确，使观者的视线必然落在面部。",
 value:"纪实摄影社会意义的典型案例：影像被报刊传播后推动了对移民劳工处境的公共关注与救济；也提醒我们讨论作品时可分「记录社会事件以推动公共议题」与「个人化视觉表达」两种价值路径。",
 knowledge:["PH-02","PH-11","PH-01","PH-09"],
 image:{src:"assets/works/migrant-mother.jpg",alt:"《移民母亲》黑白照片：一位母亲手托面颊凝视前方，两名孩子依偎在她两侧背对镜头",caption:"Dorothea Lange, Migrant Mother, Nipomo, California, 1936。来源：美国国会图书馆 FSA/OWI 摄影集（数字 ID fsa 8b29516），经 Wikimedia Commons 获取。Rights Advisory: No known restrictions on publication。"},
 basis:"image",
 rights:"已嵌入。作者 1965 年去世，按中国大陆著作权法保护期已于 2015 年 12 月 31 日届满；美国国会图书馆 Rights Advisory 标注 No known restrictions on publication（联邦政府作品），Wikimedia Commons 据此标注公有领域。注：被摄者的肖像／人格权等非版权限制仍须自行评估。",
 external:[{label:"美国国会图书馆藏品记录",url:"https://www.loc.gov/item/2017762891"},{label:"Wikimedia Commons 文件页",url:"https://commons.wikimedia.org/w/index.php?title=File:Lange-MigrantMother02.jpg&oldid=862591829"}]
},
{
 id:"cunningham", no:"05", author:"伊莫金·坎宁安 Imogen Cunningham", title:"花卉摄影系列",
 en:"Floral Studies（如 Magnolia Flower / Two Callas）", year:"约 1925 年前后",
 background:"坎宁安是 f/64 小组创始成员之一。1920 年代起她以木兰花、马蹄莲等植物作近距离研究；史密森尼美国历史博物馆藏有 1925 年的《Magnolia Flower》（PG.69.77.1）。",
 analysis:"花瓣与花蕊被放大成近乎抽象的几何结构，重复的弧线与放射状纹理在明暗过渡中形成秩序；背景被压到最简，观看重点落在形式与光影本身。",
 language:"特写与大特写、硬朗的清晰度、对光比与纹理的控制，把植物从「题材」转化为「形状与明度的构成」；与 f/64 小组强调全域清晰、如实呈现的主张一致。",
 value:"在纯粹派与现代主义形式探索之间搭桥，说明摄影的抽象性可以来自观察与取景，而不必依赖暗房加工或绘画式柔焦。",
 knowledge:["PH-01","PH-06","PH-11","PH-10"],
 image:null,
 basis:"literature",
 rights:"未嵌入图片。Imogen Cunningham Trust 明确声明持有其影像版权并负责许可。按中国大陆著作权法，作者 1976 年去世，保护期至 2026 年 12 月 31 日，在本次交付时仍未届满；Wikimedia Commons 虽有 PD-US 标注，但其文件页同时提示须在来源国亦属公有领域方可托管。",
 external:[{label:"Imogen Cunningham Trust 版权与许可说明",url:"https://imogencunningham.com/contact"},{label:"Wikimedia Commons 文件页",url:"https://commons.wikimedia.org/wiki/File:Magnolia_Blossom,_1925,_by_Imogen_Cunningham.jpg"}]
},
{
 id:"violon", no:"06", author:"曼·雷 Man Ray", title:"安格尔的小提琴",
 en:"Le Violon d'Ingres", year:"1924 年",
 background:"曼·雷受安格尔《瓦平松的浴女》启发，以模特 Kiki de Montparnasse 为对象拍摄，并在印相上绘制小提琴的 f 孔后重新翻拍；1924 年首次刊于超现实主义刊物《Littérature》。Getty 藏有该作印相（86.XM.626.10）。",
 analysis:"背面视角的裸体被头巾与 f 孔改写成乐器轮廓，手臂被画面裁去；幽默的标题与冷静的黑白影调并置，让「欣赏」与「物化」之间的张力成为画面内容。",
 language:"超现实主义的拼贴／再拍摄手法：先拍、再绘、再翻拍，用摄影的可复制性制造图像转义；标题作为语义机关，把视觉双关变成作品结构的一部分。",
 value:"现代摄影中「摄影可被改写」的早期范例，连接达达／超现实主义实验与后来的观念摄影，也提示赏析时要区分原始拍摄与后期再制作。",
 knowledge:["PH-01","PH-02","PH-09","PH-11"],
 image:null,
 basis:"literature",
 rights:"未嵌入图片。Getty 藏品页标注 In Copyright — © Man Ray Trust ARS-ADAGP；按中国大陆著作权法，作者 1976 年 11 月 18 日去世，保护期至 2026 年 12 月 31 日，在本次交付时仍未届满；法国／欧盟按死后 70 年计算更晚届满。",
 external:[{label:"J. Paul Getty Museum 藏品页",url:"https://www.getty.edu/art/collection/object/104E4A"},{label:"Man Ray Trust 授权说明",url:"http://www.manraytrust.com/pages/reproduction_rights_05.html"}]
},
{
 id:"steerage", no:"07", author:"阿尔弗雷德·施蒂格利茨 Alfred Stieglitz", title:"统舱",
 en:"The Steerage", year:"1907 年",
 background:"施蒂格利茨是现代摄影的推动者，也是《Camera Work》与 291 画廊的主持人。1907 年 6 月他乘船从纽约前往欧洲，在头等舱甲板上看到下层统舱里准备移民美国的乘客，用一台 4×5 英寸干版相机拍下这一画面。他后来在回忆中称，这是他第一张「先在脑中成形、再按下快门」的照片。",
 analysis:"画面被一条斜向的跳板与上层建筑分成上下两个区域：上方是站在栏杆后的头等舱乘客，下方是统舱里的人群与晾晒的白色衣物。左侧粗大的烟囱与右侧的梯子构成垂直支撑，中间的缆绳、栏杆与圆形舱门形成重复的几何线条。人物被组织在这些直线与弧线之间，个体表情退居次位。",
 language:"以形式秩序组织社会题材：斜线分割、重复的几何图形、明暗分区，共同构成一个近乎抽象的画面结构。施蒂格利茨自述他在此看到的是「形状的抽象关系」——这正是现代主义摄影把日常观察提升为形式构成的核心方法。",
 value:"现代主义摄影的里程碑之一。它说明摄影的「现代性」不必依赖题材的猎奇，而可以来自观察方式与画面结构的自觉；同时它也是移民史的视觉记录，两种价值在同一张图片里并存。",
 knowledge:["PH-01","PH-02","PH-10","PH-11"],
 image:{src:"assets/works/steerage.jpg",alt:"《统舱》黑白照片：上层甲板栏杆后站着一排乘客，下层甲板是人群与晾晒的衣物，中间被斜向的跳板与缆绳分割",caption:"Alfred Stieglitz, The Steerage, 1907。来源：Wikimedia Commons（File:Alfred Stieglitz - The Steerage - Google Art Project.jpg），标注 Public domain。"},
 basis:"image",
 rights:"已嵌入。作者 1946 年去世，按中国大陆著作权法保护期已于 1996 年 12 月 31 日届满；Wikimedia Commons 标注 Public domain（美国，1907 年发表）。署名权不受保护期限制，页面已完整署名。",
 external:[{label:"Wikimedia Commons 文件页（含许可依据）",url:"https://commons.wikimedia.org/wiki/File:Alfred_Stieglitz_-_The_Steerage_-_Google_Art_Project.jpg"}]
},
{
 id:"powerhouse", no:"08", author:"刘易斯·海因 Lewis Hine", title:"发电厂机械师",
 en:"Powerhouse Mechanic", year:"1920 年",
 background:"海因是美国社会纪实摄影的先驱，长期为美国国家童工委员会（National Child Labor Committee）工作，记录工厂与矿场的劳动条件。1920 年他在纽约一座发电厂拍下这一画面。他自称「社会摄影师」，主张照片应当成为推动社会改革的证据。",
 analysis:"一名工人倚靠在巨大的蒸汽泵与管道之间，身体与机械沿着同一条对角线展开：左下是他的手臂与躯干，右上是阀轮与管道，两者形成形状上的呼应。工人的脸部处在画面中上部偏左，被侧光照亮，神情专注；机器表面的高光与工人衣服的暗部形成对比，但两者并未彼此压倒。",
 language:"以平视角度拍摄劳动者，不俯视也不同情式地渲染；用人体与机械的形状呼应表达「人与机器」的并列关系。自然光、单次曝光、不摆布，保持记录的客观性——这是社会纪实摄影的基本方法。",
 value:"它把劳动者呈现为有尊严的主体，而不是被同情的对象；同时也是「摄影作为社会证据」这一传统的代表作。分析这类作品时，需要同时看到画面形式与拍摄者的社会立场。",
 knowledge:["PH-01","PH-02","PH-08","PH-10","PH-11"],
 image:{src:"assets/works/powerhouse.jpg",alt:"《发电厂机械师》黑白照片：一名工人倚靠在巨大的蒸汽泵与管道之间，手臂与机械沿对角线呼应",caption:"Lewis Hine, Powerhouse Mechanic, 1920。来源：Wikimedia Commons（File:Lewis Hine Power house mechanic working on steam pump.jpg），标注 Public domain；原始来源为美国国家档案馆。"},
 basis:"image",
 rights:"已嵌入。作者 1940 年去世，按中国大陆著作权法保护期已于 1990 年 12 月 31 日届满；Wikimedia Commons 标注 Public domain（美国）。署名权不受保护期限制，页面已完整署名。",
 external:[{label:"Wikimedia Commons 文件页（含许可依据）",url:"https://commons.wikimedia.org/wiki/File:Lewis_Hine_Power_house_mechanic_working_on_steam_pump.jpg"}]
}
];

PLL.WORK_BY_ID = {};
PLL.WORKS.forEach(function(w){PLL.WORK_BY_ID[w.id]=w});
