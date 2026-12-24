# LICENSE NOTICES｜许可与署名说明（V1.2）

本文件区分四类不同的权利对象，避免把「代码许可」与「视觉素材 / 文档许可」混为一谈。
逐张图片的完整字段（作者、来源、原始页面、许可、授权依据、核查日期、目视确认）见 `ASSET-REGISTER.md` 与 `js/data/assets.js`。

---

## 1. 本项目代码

| 对象 | 范围 | 说明 |
|---|---|---|
| 站点源码 | `index.html`、`css/*.css`、`js/*.js`、`src/camera3d.js` | 由 Ebi 为本项目编写。相机 3D 模型为**程序化建模**，几何体、材质与贴图均由 `src/camera3d.js` 代码生成，未使用任何外部 3D 模型文件、贴图或 HDRI 资源 |
| 测试代码 | `tests/*.cjs` | 由 Ebi 为本项目编写，仅开发时使用，不随页面加载 |

本项目未声明开源许可。如需复用代码，请联系项目负责人。

---

## 2. 第三方组件

| 组件 | 版本 | 许可 | 使用方式 |
|---|---|---|---|
| Three.js | 0.187.0 | MIT | 用于相机页程序化 3D 单反；经 esbuild 打包为 `js/camera3d.js` 随包交付。许可全文见 `docs/three-LICENSE.txt` |
| esbuild | — | MIT | 仅用于一次性打包，运行时不依赖，不随包交付 |

运行时**不加载任何第三方脚本、字体或样式**：页面无外部请求，可完全离线运行（测试 D-08 已验证）。

---

## 3. 图片素材（共 10 条，全部 VERIFIED）

所有图片均**本地存储**于 `assets/`，页面不使用外部热链。站内不使用任何 `PENDING` 或 `BLOCKED` 状态的图片。

### 3.1 作品赏析（`assets/works/`，4 张，沿用 V1.1 已核查结论）

| 文件 | 作品 | 来源 | 许可状态 |
|---|---|---|---|
| `migrant-mother.jpg` | 多萝西娅·兰格《移民母亲》1936 | 美国国会图书馆 FSA/OWI 摄影集（数字 ID `fsa 8b29516`），经 Wikimedia Commons 获取 | 美国国会图书馆 Rights Advisory：No known restrictions on publication；Commons 标注公有领域。作者 1965 年去世，中国大陆保护期已于 2015-12-31 届满 |
| `pepper30.jpg` | 爱德华·韦斯顿《青椒第 30 号》1930 | Wikimedia Commons `File:Pepper No. 30.jpg` | Commons 标注 Public domain（1931 年 1 月 1 日前发表）。作者 1958 年去世，中国大陆保护期已于 2008-12-31 届满。**⚠ 存在机构标注冲突，见下方说明** |
| `steerage.jpg` | 阿尔弗雷德·施蒂格利茨《统舱》1907 | Wikimedia Commons `File:Alfred Stieglitz - The Steerage - Google Art Project.jpg` | Commons 标注 Public domain。作者 1946 年去世，中国大陆保护期已于 1996-12-31 届满 |
| `powerhouse.jpg` | 刘易斯·海因《发电厂机械师》1920 | Wikimedia Commons `File:Lewis Hine Power house mechanic working on steam pump.jpg`，原始来源为美国国家档案馆 | Commons 标注 Public domain。作者 1940 年去世，中国大陆保护期已于 1990-12-31 届满 |

### 3.2 经典作品图库（`assets/img/classics/`，6 张，V1.2 新增）

只收录**已进入公有领域的经典摄影作品**，来源均为 Wikimedia Commons，许可元数据取自 Commons API `extmetadata`，逐张下载后目视确认。

| 文件 | 作品 | 作者 / 年代 | 许可 | 原始页面 |
|---|---|---|---|---|
| `niepce-window.jpg` | 《窗外风景》 | 尼埃普斯，约 1826—1827 | Public domain ⚠ 见下 | [Commons](https://commons.wikimedia.org/wiki/File:View_from_the_Window_at_Le_Gras,_Joseph_Nic%C3%A9phore_Ni%C3%A9pce.jpg) |
| `daguerre-boulevard.jpg` | 《巴黎寺院街》 | 达盖尔，1838 | Public domain | [Commons](https://commons.wikimedia.org/wiki/File:Boulevard_du_Temple_by_Daguerre.jpg) |
| `muybridge-horse.jpg` | 《运动中的马》 | 迈布里奇，1878 | Public domain（美国国会图书馆） | [Commons](https://commons.wikimedia.org/wiki/File:The_Horse_in_Motion.jpg) |
| `cameron-herschel.jpg` | 《约翰·赫歇尔爵士》 | 卡梅隆，1867 | **CC0 1.0**（大都会艺术博物馆开放获取） | [Commons](https://commons.wikimedia.org/wiki/File:Sir_John_Herschel_MET_DT2539.jpg) |
| `watkins-cathedral.jpg` | 《大教堂岩，约塞米蒂》 | 沃特金斯，1861 | **CC0 1.0**（大都会艺术博物馆开放获取） | [Commons](https://commons.wikimedia.org/wiki/File:Cathedral_Rock_by_Carleton_Watkins,_1861.jpg) |
| `atget-strasbourg.jpg` | 《斯特拉斯堡大道（束胸衣店）》 | 阿杰，1912 | **CC0 1.0**（大都会艺术博物馆开放获取） | [Commons](https://commons.wikimedia.org/wiki/File:Boulevard_de_Strasbourg,_Corsets,_Paris_MET_DP124588.jpg) |

- 图片为 Commons 提供的 1280px 缩略图，原样使用，未裁切、未改色；页面标注作者、年代与来源。
- CC0 1.0 许可全文：<https://creativecommons.org/publicdomain/zero/1.0/>
- **⚠ 尼埃普斯《窗外风景》**：该文件是 1952 年 Helmut Gersheim 制作的增强版本，增强部分本身的权属在不同法域可能有争议。已在 `js/data/assets.js`、图库页面与 `ASSET-REGISTER.md` 中披露；再分发前请自行核实。
- **未覆盖的 4 个主题**（焦距与视角、白平衡、色温、闪光灯与布光）：没有合适的公有领域经典作品，不硬凑图片，由对应参数实验演示。

`assets/favicon.svg` 为本项目自绘图标。

### ⚠ 关于《青椒第 30 号》的机构标注冲突

- **Wikimedia Commons** 标注该文件为 Public domain，依据是「1931 年 1 月 1 日前发表」。
- **The Metropolitan Museum of Art** 对其收藏的印相（藏品号 57.519.11）标注 **© Center for Creative Photography, Arizona Board of Regents**。

两方结论不一致。本站采用 Commons 的判定并嵌入其文件，页面、作品数据与 `ASSET-REGISTER.md` 中已如实披露该冲突。

**如果你需要将这张图片用于商业用途或再分发，请自行向 Center for Creative Photography 核实授权。** 本项目仅在教育与非商业范围内展示。

### 未嵌入图片的作品（4 件）

以下四件作品的图片版权仍在保护期内或无法确认授权，**本站不嵌入其图片**，只提供文字史料介绍，页面明确标注「图片未嵌入」与「画面记述（据文献）」：

- 安塞尔·亚当斯《月升，赫尔南德斯》1941
- 亨利·卡蒂埃-布列松《圣拉扎尔车站后方》1932
- 伊莫金·坎宁安《花卉摄影系列》约 1925
- 曼·雷《安格尔的小提琴》1924

逐件的版权判断依据见 `docs/内容来源与授权记录.md` 第 2 节。

### 其他限制

除著作权外，被摄者的肖像权、人格权等非版权限制仍须使用者自行评估。本项目不对此作出判断。

---

## 4. 知识内容与题库

| 对象 | 说明 |
|---|---|
| PH-01…PH-12 知识内容 | 由 Ebi 为本项目组织撰写，参考公开的摄影史与技术资料，核查来源见 `docs/内容来源与授权记录.md` 第 4 节 |
| 81 个知识点（`js/data/kpoints.js`） | 由本项目组织，是对既有章节内容的索引与归纳，不改变章节原文 |
| 47 道原始题 | 逐字导入自 `摄影期末复习题.pdf`，题干与选项顺序保留；原始文件未附答案与解析，审核答案由本项目另行给出并逐题记录核查依据 |
| 114 道扩展题 | 由本项目原创，明确标注 `origin: "extended"`，不计入 47 道原题；题库合计 161 题（VERIFIED 154 / CORRECTED 4 / REVIEW 3） |
| 知识总览、考试蓝图、评分量表 | 由本项目编写，仅用于教学与自测 |

---

## 5. 设计参考

**YHMX** — 部分视觉设计、交互组织和信息展示方式参考 YHMX。

- 站点：<https://yhmx6.github.io/YHMX/>
- 仓库：<https://github.com/Yhmx6/YHMX>

YHMX 是设计参考，**不是共同开发者，也不是本项目品牌**。本项目**未复用** YHMX 的代码文件、视觉素材、海报、模型渲染、截图、影片静帧、字体或文档正文。

| YHMX 的对象 | 许可 | 本项目使用方式 |
|---|---|---|
| 源码 | MIT | 零复用 |
| 视觉素材、海报、模型渲染、截图、影片静帧 | CC BY-NC 4.0 | 零复用 |
| README 与导览正文 | CC BY-NC 4.0 | 零复用 |
| 字体（Anybody / Martian Mono / Noto Sans SC） | SIL OFL 1.1 | 零复用，改用系统字体栈 |
| 名称、字标、标识 | 标识原作者 | 仅作为 DESIGN REFERENCE 署名提及 |

---

## 6. 署名

**CREATED & DEVELOPED BY** — Ebi：项目策划、知识体系、内容组织、设计调整与开发实现。

本项目是 Ebi Personal Digital Archive 的独立数字实践作品（Digital Practice｜数字实践）。

---

## 7. 教育用途声明

**EDUCATIONAL PURPOSE ONLY｜仅供学习与教学使用**

All learning materials and interactive experiments are intended for educational and non-commercial purposes. Third-party photographs, artworks, texts, and other materials remain subject to their respective copyright and licensing terms.

本项目所有学习材料与交互实验仅用于教育与非商业目的。第三方照片、作品、文字及其他材料仍受各自版权与许可条款约束。

**教育用途声明不代表所有图片、字体、代码和其他素材均可自由复制或传播。**
