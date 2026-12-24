/* 图片资源清单（V1.2 新增）
   每条记录都对应 assets/ 目录下的一个本地文件，页面不使用外部热链。
   字段：
     id            图片 ID（唯一）
     name          名称
     file          本地相对路径
     topic         教学主题（exposure / dof / focal / focus / motion / whitebalance / colortemp /
                   lightdir / lightqual / tone / drange / composition / framing / angle / flash / history / works）
     topics        一张作品可对应多个主题时的完整列表（topic 取第一个）
     year          作品年代
     author        作者
     source        来源机构或平台
     sourcePage    原始页面链接
     usage         教学用途（这张图在页面上用来讲什么）
     chapters      关联章节
     kps           关联知识点 ID
     format        格式与尺寸
     notes         使用说明（裁切、压缩、署名位置等）
     license       许可名称
     licenseUrl    许可全文链接
     licenseBasis  授权依据（为什么可以这样用）
     checkStatus   核查状态：VERIFIED 已核查 / PENDING 待核查 / BLOCKED 不可用
     checkDate     核查日期
   纪律：
     1. 不因为版权工作量而删除必要教学图片——先找可核查的替代来源；
     2. 不把「非商业 / 学习用途」当作可无条件使用的依据；
     3. 不伪造许可信息：查不到就写 PENDING 或 BLOCKED，并说明原因。 */
window.PLL = window.PLL || {};
(function () {
"use strict";

var ASSETS = [
/* ── 作品赏析（沿用 V1.1 已核查结论） ── */
{id:"WORK-pepper30", name:"青椒第 30 号", file:"assets/works/pepper30.jpg", topic:"works",
 author:"Edward Weston（爱德华·韦斯顿）", source:"Wikimedia Commons",
 sourcePage:"https://commons.wikimedia.org/wiki/File:Pepper_No._30.jpg",
 usage:"作品赏析 02 的画面分析依据：侧光塑形、明暗交界、背景全黑与全域清晰。",
 chapters:["PH-01","PH-02","PH-11","PH-08"], kps:["PH01-K05","PH02-K04","PH11-K01","PH08-K02"],
 format:"JPEG", notes:"原样使用，未裁切、未改色。页面 caption 中完整署名。",
 license:"Public domain", licenseUrl:"https://commons.wikimedia.org/wiki/File:Pepper_No._30.jpg#Licensing",
 licenseBasis:"作者 1958 年去世，中国大陆著作权保护期已于 2008 年 12 月 31 日届满；Commons 以 1931 年前发表标注美国公有领域。⚠ The Met 对其藏印相标注 © Center for Creative Photography，与 Commons 判定不一致，如需商业或再分发请自行核实。",
 checkStatus:"VERIFIED", checkDate:"2026-12-23"},

{id:"WORK-migrant-mother", name:"移民母亲", file:"assets/works/migrant-mother.jpg", topic:"works",
 author:"Dorothea Lange（多萝西娅·兰格）", source:"美国国会图书馆 FSA/OWI 摄影集（经 Wikimedia Commons 获取）",
 sourcePage:"https://www.loc.gov/item/2017762891",
 usage:"作品赏析 04 的画面分析依据：近景压缩环境、手部与衣料质感、黑白影调。",
 chapters:["PH-02","PH-11","PH-01","PH-09"], kps:["PH02-K06","PH11-K01","PH01-K01","PH09-K02"],
 format:"JPEG", notes:"原样使用，未裁切、未改色。页面 caption 中完整署名并注明来源。",
 license:"Public domain（美国联邦政府作品）", licenseUrl:"https://www.loc.gov/item/2017762891",
 licenseBasis:"作者 1965 年去世，中国大陆保护期已于 2015 年 12 月 31 日届满；美国国会图书馆 Rights Advisory 为 No known restrictions on publication。被摄者肖像／人格权等非版权限制仍须自行评估。",
 checkStatus:"VERIFIED", checkDate:"2026-12-23"},

{id:"WORK-steerage", name:"统舱", file:"assets/works/steerage.jpg", topic:"works",
 author:"Alfred Stieglitz（阿尔弗雷德·施蒂格利茨）", source:"Wikimedia Commons",
 sourcePage:"https://commons.wikimedia.org/wiki/File:Alfred_Stieglitz_-_The_Steerage_-_Google_Art_Project.jpg",
 usage:"作品赏析 07 的画面分析依据：斜向分割线、上下层甲板的对照、几何结构。",
 chapters:["PH-01","PH-02","PH-10","PH-11"], kps:["PH01-K04","PH02-K02","PH10-K01","PH11-K03"],
 format:"JPEG", notes:"原样使用，未裁切、未改色。",
 license:"Public domain", licenseUrl:"https://commons.wikimedia.org/wiki/File:Alfred_Stieglitz_-_The_Steerage_-_Google_Art_Project.jpg#Licensing",
 licenseBasis:"作者 1946 年去世，中国大陆保护期已于 1996 年 12 月 31 日届满；Commons 标注美国公有领域。",
 checkStatus:"VERIFIED", checkDate:"2026-12-23"},

{id:"WORK-powerhouse", name:"发电厂机械师", file:"assets/works/powerhouse.jpg", topic:"works",
 author:"Lewis Hine（刘易斯·海因）", source:"Wikimedia Commons（原始来源为美国国家档案馆）",
 sourcePage:"https://commons.wikimedia.org/wiki/File:Lewis_Hine_Power_house_mechanic_working_on_steam_pump.jpg",
 usage:"作品赏析 08 的画面分析依据：对角线呼应、机械与人体比例、纪实价值。",
 chapters:["PH-02","PH-10","PH-01"], kps:["PH02-K06","PH10-K02","PH01-K01"],
 format:"JPEG", notes:"原样使用，未裁切、未改色。",
 license:"Public domain", licenseUrl:"https://commons.wikimedia.org/wiki/File:Lewis_Hine_Power_house_mechanic_working_on_steam_pump.jpg#Licensing",
 licenseBasis:"作者 1940 年去世，中国大陆保护期已于 1990 年 12 月 31 日届满；Commons 标注美国公有领域。",
 checkStatus:"VERIFIED", checkDate:"2026-12-23"},

/* ── 教学图库：经典作品（V1.2 新增，6 件，均为已进入公有领域的摄影史经典） ──
   选题原则：只收录经典作品；一张作品可讲多个主题，主题字段如实对应它真正能说明的原理。
   未覆盖的 4 个主题（焦距与视角 / 白平衡 / 色温 / 闪光灯与布光）没有合适的公有领域经典作品，
   不硬凑，改由对应的参数实验演示，详见 ASSET-REGISTER.md。 */
{id:"CLASSIC-niepce", name:"窗外风景", file:"assets/img/classics/niepce-window.jpg", topic:"history", topics:["history","exposure"],
 year:"约 1826—1827",
 author:"Joseph Nicéphore Niépce（约瑟夫·尼塞福尔·尼埃普斯）", source:"Wikimedia Commons（原件藏 Harry Ransom Center，得克萨斯大学奥斯汀分校）",
 sourcePage:"https://commons.wikimedia.org/wiki/File:View_from_the_Window_at_Le_Gras,_Joseph_Nic%C3%A9phore_Ni%C3%A9pce.jpg",
 usage:"摄影史起点：日光蚀刻法（héliographie）的现存最早暗箱影像；数小时级的超长曝光解释了画面低反差、边缘模糊的成因，用来讲曝光时间对成像的影响。",
 chapters:["PH-01","PH-04"], kps:["PH01-K02","PH01-K01","PH04-K02"],
 format:"JPEG 1280×890（原图 2597×1805）", notes:"原样使用，未裁切、未改色。页面 caption 署名并标注年代。",
 license:"Public domain", licenseUrl:"https://commons.wikimedia.org/wiki/File:View_from_the_Window_at_Le_Gras,_Joseph_Nic%C3%A9phore_Ni%C3%A9pce.jpg#Licensing",
 licenseBasis:"作者 1833 年去世，中国大陆著作权保护期早已届满；Commons 标注 Public domain。⚠ 该文件是 1952 年 Helmut Gersheim 制作的增强版本，增强部分本身的权属在不同法域可能有争议；本项目仅用于教学展示并注明来源，再分发前请自行核实。",
 checkStatus:"VERIFIED", checkDate:"2026-12-23"},

{id:"CLASSIC-daguerre", name:"巴黎寺院街", file:"assets/img/classics/daguerre-boulevard.jpg", topic:"history", topics:["history","exposure","motion"],
 year:"1838",
 author:"Louis Daguerre（路易·达盖尔）", source:"Wikimedia Commons（银版照片，扫描自 The Photography Book, Phaidon Press）",
 sourcePage:"https://commons.wikimedia.org/wiki/File:Boulevard_du_Temple_by_Daguerre.jpg",
 usage:"银版摄影法：镀银铜板上的唯一正像。数分钟的长曝光让移动的马车与行人没有留下影像，只有停在路边擦鞋的男子被记录下来——用来说明快门时间与运动物体能否成像。",
 chapters:["PH-01","PH-04"], kps:["PH01-K01","PH04-K02"],
 format:"JPEG 1280×920（原图 3441×2472）", notes:"原样使用，未裁切、未改色。页面 caption 署名并标注年代。",
 license:"Public domain", licenseUrl:"https://commons.wikimedia.org/wiki/File:Boulevard_du_Temple_by_Daguerre.jpg#Licensing",
 licenseBasis:"作者 1851 年去世，中国大陆著作权保护期早已届满；Commons 标注 Public domain。",
 checkStatus:"VERIFIED", checkDate:"2026-12-23"},

{id:"CLASSIC-muybridge", name:"运动中的马", file:"assets/img/classics/muybridge-horse.jpg", topic:"motion", topics:["motion","history"],
 year:"1878",
 author:"Eadweard Muybridge（埃德韦德·迈布里奇）", source:"Wikimedia Commons（美国国会图书馆版画与照片部）",
 sourcePage:"https://commons.wikimedia.org/wiki/File:The_Horse_in_Motion.jpg",
 usage:"运动凝固：用约 1/2000 秒的极短曝光把奔跑的马逐帧定格，第一次证明马在奔跑时四蹄同时离地；也说明连续摄影如何把时间拆成可比较的帧。",
 chapters:["PH-04","PH-01"], kps:["PH04-K02"],
 format:"JPEG 1280×793（原图 1536×952）", notes:"原样使用，未裁切、未改色。页面 caption 署名并标注年代。",
 license:"Public domain", licenseUrl:"https://commons.wikimedia.org/wiki/File:The_Horse_in_Motion.jpg#Licensing",
 licenseBasis:"作者 1904 年去世，中国大陆著作权保护期早已届满；Commons 标注 Public domain，原始来源为美国国会图书馆。",
 checkStatus:"VERIFIED", checkDate:"2026-12-23"},

{id:"CLASSIC-cameron", name:"约翰·赫歇尔爵士", file:"assets/img/classics/cameron-herschel.jpg", topic:"lightqual", topics:["lightqual","lightdir","tone","framing","focus"],
 year:"1867",
 author:"Julia Margaret Cameron（朱莉娅·玛格丽特·卡梅隆）", source:"Wikimedia Commons（大都会艺术博物馆开放获取，CC0）",
 sourcePage:"https://commons.wikimedia.org/wiki/File:Sir_John_Herschel_MET_DT2539.jpg",
 usage:"柔光与柔焦：窗光经散射后在面部形成柔和的明暗过渡；近景特写压缩环境、把注意力集中到眼神与发丝；暗背景与亮发丝构成低调影调。",
 chapters:["PH-08","PH-06","PH-11","PH-05"], kps:["PH08-K01","PH08-K03","PH06-K05","PH11-K02"],
 format:"JPEG 1280×1647（原图 2893×3722）", notes:"原样使用，未裁切、未改色。页面 caption 署名并标注年代。",
 license:"CC0 1.0", licenseUrl:"https://creativecommons.org/publicdomain/zero/1.0/",
 licenseBasis:"作者 1879 年去世，中国大陆著作权保护期早已届满；大都会艺术博物馆以 CC0 开放获取捐赠给 Commons。",
 checkStatus:"VERIFIED", checkDate:"2026-12-23"},

{id:"CLASSIC-watkins", name:"大教堂岩，约塞米蒂", file:"assets/img/classics/watkins-cathedral.jpg", topic:"dof", topics:["dof","composition","lightqual","drange"],
 year:"1861",
 author:"Carleton Watkins（卡尔顿·沃特金斯）", source:"Wikimedia Commons（大都会艺术博物馆开放获取，CC0）",
 sourcePage:"https://commons.wikimedia.org/wiki/File:Cathedral_Rock_by_Carleton_Watkins,_1861.jpg",
 usage:"深景深与层次：大画幅相机让前景树木、中景岩壁与远山同时清晰；直射日光下岩壁亮部与树影暗部并存，用来讲硬光、画面层次与动态范围。",
 chapters:["PH-05","PH-10","PH-08","PH-09"], kps:["PH05-K02","PH05-K03","PH10-K04","PH08-K01","PH09-K01"],
 format:"JPEG 1280×1082（原图 2638×2230）", notes:"原样使用，未裁切、未改色。页面 caption 署名并标注年代。",
 license:"CC0 1.0", licenseUrl:"https://creativecommons.org/publicdomain/zero/1.0/",
 licenseBasis:"作者 1916 年去世，中国大陆著作权保护期早已届满；大都会艺术博物馆以 CC0 开放获取捐赠给 Commons。",
 checkStatus:"VERIFIED", checkDate:"2026-12-23"},

{id:"CLASSIC-atget", name:"斯特拉斯堡大道（束胸衣店）", file:"assets/img/classics/atget-strasbourg.jpg", topic:"angle", topics:["angle","composition","framing","lightqual"],
 year:"1912",
 author:"Eugène Atget（欧仁·阿杰）", source:"Wikimedia Commons（大都会艺术博物馆开放获取，CC0）",
 sourcePage:"https://commons.wikimedia.org/wiki/File:Boulevard_de_Strasbourg,_Corsets,_Paris_MET_DP124588.jpg",
 usage:"正面平拍：镜头与橱窗正对，画框内再套一层画框；重复的人台形成节奏与对称。阴天散射光让明暗反差柔和，细节都留在中间调里。",
 chapters:["PH-11","PH-10","PH-08"], kps:["PH11-K03","PH10-K01","PH10-K05","PH08-K06"],
 format:"JPEG 1280×1621（原图 2733×3461）", notes:"原样使用，未裁切、未改色。页面 caption 署名并标注年代。",
 license:"CC0 1.0", licenseUrl:"https://creativecommons.org/publicdomain/zero/1.0/",
 licenseBasis:"作者 1927 年去世，中国大陆著作权保护期早已届满；大都会艺术博物馆以 CC0 开放获取捐赠给 Commons。",
 checkStatus:"VERIFIED", checkDate:"2026-12-23"}
];

var BY = {}, BY_TOPIC = {};
ASSETS.forEach(function (a) {
  BY[a.id] = a;
  (a.topics || [a.topic]).forEach(function (t) {
    (BY_TOPIC[t] || (BY_TOPIC[t] = [])).push(a);
  });
});

PLL.ASSETS = ASSETS;
PLL.ASSET_BY_ID = BY;
PLL.ASSETS_BY_TOPIC = BY_TOPIC;
PLL.assetById = function (id) { return BY[id] || null; };
PLL.assetsOfTopic = function (t) { return BY_TOPIC[t] || []; };
}());
