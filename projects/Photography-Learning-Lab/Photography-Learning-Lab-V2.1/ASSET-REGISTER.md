# 图片资源清单（ASSET-REGISTER）

**版本**：V1.2　**核查日期**：2026-12-23
**清单文件**：本文件（人类可读）与 `js/data/assets.js`（页面读取），两者一一对应。

> 站内所有图片均**本地存储**于 `assets/`，页面不使用外部热链。每条记录都写明作者、来源、原始页面、许可与授权依据；查不到可核查许可的图片不会被写成「已核查」，也不会用「非商业 / 学习用途」代替许可依据。

---

## 1. 总览

| 分组 | 条数 | 本地目录 | 状态 |
|---|---|---|---|
| 作品赏析（沿用 V1.1 已核查结论） | 4 | `assets/works/` | 4 条 VERIFIED |
| 教学图库 · 经典作品（V1.2 新增） | 6 | `assets/img/classics/` | 6 条 VERIFIED |
| **合计** | **10** | — | **10 条 VERIFIED / 0 条 PENDING / 0 条 BLOCKED** |

`assets/favicon.svg` 为本项目自绘图标，不属于第三方图片，不列入本清单。

---

## 2. 教学主题覆盖（16 个主题 → 经典作品）

V1.2 的图片资源按「**只收录经典作品**」的原则建设：一件经典作品往往同时说明多个原理，因此按作品登记、再按主题索引。**16 个主题中 12 个有对应的经典作品，4 个没有合适的公有领域经典作品，如实留空，不硬凑图片。**

| 主题 | 对应经典作品 | 说明 |
|---|---|---|
| 摄影史 history | 尼埃普斯《窗外风景》、达盖尔《巴黎寺院街》、迈布里奇《运动中的马》 | 摄影术诞生与早期工艺、连续摄影 |
| 曝光 exposure | 尼埃普斯《窗外风景》、达盖尔《巴黎寺院街》 | 数小时级与数分钟级长曝光的直接证据 |
| 运动凝固 motion | 迈布里奇《运动中的马》、达盖尔《巴黎寺院街》 | 极短曝光凝固奔马；长曝光让移动物体消失 |
| 光线质量 lightqual | 卡梅隆《约翰·赫歇尔爵士》、沃特金斯《大教堂岩》、阿杰《斯特拉斯堡大道》 | 柔光 / 硬光 / 散射光的对照 |
| 光线方向 lightdir | 卡梅隆《约翰·赫歇尔爵士》 | 窗光的方向与面部明暗过渡 |
| 影调 tone | 卡梅隆《约翰·赫歇尔爵士》 | 暗背景 + 亮发丝的低调影调 |
| 景别 framing | 卡梅隆《约翰·赫歇尔爵士》、阿杰《斯特拉斯堡大道》 | 近景特写与环境式中景 |
| 对焦 focus | 卡梅隆《约翰·赫歇尔爵士》 | 柔焦与清晰度的取舍 |
| 景深 dof | 沃特金斯《大教堂岩》 | 大画幅深景深：前景到远景同时清晰 |
| 构图 composition | 沃特金斯《大教堂岩》、阿杰《斯特拉斯堡大道》 | 前中远景层次；框架中的框架、重复与节奏 |
| 拍摄角度 angle | 阿杰《斯特拉斯堡大道》 | 正面平拍 |
| 动态范围 drange | 沃特金斯《大教堂岩》 | 直射日光下亮部岩壁与暗部树影并存 |
| 焦距与视角 focal | — | **未覆盖**：没有合适的公有领域经典作品，由「焦距与视角」参数实验演示 |
| 白平衡 whitebalance | — | **未覆盖**：同上，由「白平衡」实验演示 |
| 色温 colortemp | — | **未覆盖**：同上，由「白平衡 / 色温」实验演示 |
| 闪光灯与布光 flash | — | **未覆盖**：早期经典作品早于电子闪光灯普及，找不到可核查许可的经典布光作品，由「光线」实验演示 |

> 页面呈现：视觉学习 →「经典作品图库」（`#/visual/classics`）。图库页开头同样如实列出上述 4 个未覆盖主题。

---

## 3. 经典作品明细（6 条）

字段与 `js/data/assets.js` 一一对应：图片 ID、名称、本地路径、主题、作者、年代、来源、原始页面链接、教学用途、关联章节、关联知识点、格式、使用说明、许可、许可链接、授权依据、核查状态、核查日期。

### 3.1 CLASSIC-niepce｜窗外风景

| 字段 | 内容 |
|---|---|
| 图片 ID | `CLASSIC-niepce` |
| 名称 | 窗外风景（View from the Window at Le Gras） |
| 本地路径 | `assets/img/classics/niepce-window.jpg` |
| 主题 | `history`、`exposure` |
| 作者 | Joseph Nicéphore Niépce（约瑟夫·尼塞福尔·尼埃普斯） |
| 年代 | 约 1826—1827 |
| 来源 | Wikimedia Commons（原件藏 Harry Ransom Center，得克萨斯大学奥斯汀分校） |
| 原始页面 | <https://commons.wikimedia.org/wiki/File:View_from_the_Window_at_Le_Gras,_Joseph_Nic%C3%A9phore_Ni%C3%A9pce.jpg> |
| 教学用途 | 摄影史起点：日光蚀刻法（héliographie）的现存最早暗箱影像；数小时级的超长曝光解释了画面低反差、边缘模糊的成因，用来讲曝光时间对成像的影响。 |
| 关联章节 | PH-01、PH-04 |
| 关联知识点 | PH01-K02 尼埃普斯与日光蚀刻法、PH01-K01 摄影术诞生与银版摄影法、PH04-K02 快门速度 |
| 格式 | JPEG 1280×890（原图 2597×1805），286 KB |
| 使用说明 | 原样使用，未裁切、未改色。页面 caption 署名并标注年代。 |
| 许可 | Public domain |
| 许可链接 | <https://commons.wikimedia.org/wiki/File:View_from_the_Window_at_Le_Gras,_Joseph_Nic%C3%A9phore_Ni%C3%A9pce.jpg#Licensing> |
| 授权依据 | 作者 1833 年去世，中国大陆著作权保护期早已届满；Commons 标注 Public domain。⚠ 该文件是 1952 年 Helmut Gersheim 制作的增强版本，增强部分本身的权属在不同法域可能有争议；本项目仅用于教学展示并注明来源，再分发前请自行核实。 |
| 核查状态 | VERIFIED · 2026-12-23 |
| 目视确认 | 黑白、低反差、颗粒明显的窗外屋顶与建筑轮廓，与尼埃普斯《窗外风景》一致，适合讲摄影史与超长曝光。 |

### 3.2 CLASSIC-daguerre｜巴黎寺院街

| 字段 | 内容 |
|---|---|
| 图片 ID | `CLASSIC-daguerre` |
| 名称 | 巴黎寺院街（Boulevard du Temple） |
| 本地路径 | `assets/img/classics/daguerre-boulevard.jpg` |
| 主题 | `history`、`exposure`、`motion` |
| 作者 | Louis Daguerre（路易·达盖尔） |
| 年代 | 1838 |
| 来源 | Wikimedia Commons（银版照片，扫描自 The Photography Book, Phaidon Press） |
| 原始页面 | <https://commons.wikimedia.org/wiki/File:Boulevard_du_Temple_by_Daguerre.jpg> |
| 教学用途 | 银版摄影法：镀银铜板上的唯一正像。数分钟的长曝光让移动的马车与行人没有留下影像，只有停在路边擦鞋的男子被记录下来——用来说明快门时间与运动物体能否成像。 |
| 关联章节 | PH-01、PH-04 |
| 关联知识点 | PH01-K01 摄影术诞生与银版摄影法、PH04-K02 快门速度 |
| 格式 | JPEG 1280×920（原图 3441×2472），378 KB |
| 使用说明 | 原样使用，未裁切、未改色。页面 caption 署名并标注年代。 |
| 许可 | Public domain |
| 许可链接 | <https://commons.wikimedia.org/wiki/File:Boulevard_du_Temple_by_Daguerre.jpg#Licensing> |
| 授权依据 | 作者 1851 年去世，中国大陆著作权保护期早已届满；Commons 标注 Public domain。 |
| 核查状态 | VERIFIED · 2026-12-23 |
| 目视确认 | 俯瞰的林荫大道几乎空无一人，左下角可见停留的人影与擦鞋摊；银版特有的边缘腐蚀与划痕可见，与达盖尔《巴黎寺院街》一致。 |

### 3.3 CLASSIC-muybridge｜运动中的马

| 字段 | 内容 |
|---|---|
| 图片 ID | `CLASSIC-muybridge` |
| 名称 | 运动中的马（The Horse in Motion） |
| 本地路径 | `assets/img/classics/muybridge-horse.jpg` |
| 主题 | `motion`、`history` |
| 作者 | Eadweard Muybridge（埃德韦德·迈布里奇） |
| 年代 | 1878 |
| 来源 | Wikimedia Commons（美国国会图书馆版画与照片部） |
| 原始页面 | <https://commons.wikimedia.org/wiki/File:The_Horse_in_Motion.jpg> |
| 教学用途 | 运动凝固：用约 1/2000 秒的极短曝光把奔跑的马逐帧定格，第一次证明马在奔跑时四蹄同时离地；也说明连续摄影如何把时间拆成可比较的帧。 |
| 关联章节 | PH-04、PH-01 |
| 关联知识点 | PH04-K02 快门速度 |
| 格式 | JPEG 1280×793（原图 1536×952），216 KB |
| 使用说明 | 原样使用，未裁切、未改色。页面 caption 署名并标注年代。 |
| 许可 | Public domain |
| 许可链接 | <https://commons.wikimedia.org/wiki/File:The_Horse_in_Motion.jpg#Licensing> |
| 授权依据 | 作者 1904 年去世，中国大陆著作权保护期早已届满；Commons 标注 Public domain，原始来源为美国国会图书馆。 |
| 核查状态 | VERIFIED · 2026-12-23 |
| 目视确认 | 3 行 12 格赛马连续影像，底部印有 "THE HORSE IN MOTION"、"MUYBRIDGE" 与 1878 年版权行，与迈布里奇《运动中的马》一致。 |

### 3.4 CLASSIC-cameron｜约翰·赫歇尔爵士

| 字段 | 内容 |
|---|---|
| 图片 ID | `CLASSIC-cameron` |
| 名称 | 约翰·赫歇尔爵士（Sir John Herschel） |
| 本地路径 | `assets/img/classics/cameron-herschel.jpg` |
| 主题 | `lightqual`、`lightdir`、`tone`、`framing`、`focus` |
| 作者 | Julia Margaret Cameron（朱莉娅·玛格丽特·卡梅隆） |
| 年代 | 1867 |
| 来源 | Wikimedia Commons（大都会艺术博物馆开放获取，CC0） |
| 原始页面 | <https://commons.wikimedia.org/wiki/File:Sir_John_Herschel_MET_DT2539.jpg> |
| 教学用途 | 柔光与柔焦：窗光经散射后在面部形成柔和的明暗过渡；近景特写压缩环境、把注意力集中到眼神与发丝；暗背景与亮发丝构成低调影调。 |
| 关联章节 | PH-08、PH-06、PH-11、PH-05 |
| 关联知识点 | PH08-K01 光质：硬光与柔光、PH08-K03 光位、PH06-K05 影调与情绪、PH11-K02 景别的表达作用 |
| 格式 | JPEG 1280×1647（原图 2893×3722），370 KB |
| 使用说明 | 原样使用，未裁切、未改色。页面 caption 署名并标注年代。 |
| 许可 | CC0 1.0 |
| 许可链接 | <https://creativecommons.org/publicdomain/zero/1.0/> |
| 授权依据 | 作者 1879 年去世，中国大陆著作权保护期早已届满；大都会艺术博物馆以 CC0 开放获取捐赠给 Commons。 |
| 核查状态 | VERIFIED · 2026-12-23 |
| 目视确认 | 深褐调半身肖像，白发与面部受光柔和、背景深暗，底部有手写题记；与卡梅隆 1867 年《约翰·赫歇尔爵士》一致。 |

### 3.5 CLASSIC-watkins｜大教堂岩，约塞米蒂

| 字段 | 内容 |
|---|---|
| 图片 ID | `CLASSIC-watkins` |
| 名称 | 大教堂岩，约塞米蒂（Cathedral Rock, Yosemite） |
| 本地路径 | `assets/img/classics/watkins-cathedral.jpg` |
| 主题 | `dof`、`composition`、`lightqual`、`drange` |
| 作者 | Carleton Watkins（卡尔顿·沃特金斯） |
| 年代 | 1861 |
| 来源 | Wikimedia Commons（大都会艺术博物馆开放获取，CC0） |
| 原始页面 | <https://commons.wikimedia.org/wiki/File:Cathedral_Rock_by_Carleton_Watkins,_1861.jpg> |
| 教学用途 | 深景深与层次：大画幅相机让前景树木、中景岩壁与远山同时清晰；直射日光下岩壁亮部与树影暗部并存，用来讲硬光、画面层次与动态范围。 |
| 关联章节 | PH-05、PH-10、PH-08、PH-09 |
| 关联知识点 | PH05-K02 景深、PH05-K03 景深三要素、PH10-K04 主体与陪体、PH08-K01 光质：硬光与柔光、PH09-K01 动态范围 |
| 格式 | JPEG 1280×1082（原图 2638×2230），338 KB |
| 使用说明 | 原样使用，未裁切、未改色。页面 caption 署名并标注年代。 |
| 许可 | CC0 1.0 |
| 许可链接 | <https://creativecommons.org/publicdomain/zero/1.0/> |
| 授权依据 | 作者 1916 年去世，中国大陆著作权保护期早已届满；大都会艺术博物馆以 CC0 开放获取捐赠给 Commons。 |
| 核查状态 | VERIFIED · 2026-12-23 |
| 目视确认 | 蛋白印相色调的巨岩正面，前景针叶树与岩壁细节同时清晰，天空留白；与沃特金斯 1861 年《大教堂岩》一致。 |

### 3.6 CLASSIC-atget｜斯特拉斯堡大道（束胸衣店）

| 字段 | 内容 |
|---|---|
| 图片 ID | `CLASSIC-atget` |
| 名称 | 斯特拉斯堡大道（束胸衣店）（Boulevard de Strasbourg, Corsets） |
| 本地路径 | `assets/img/classics/atget-strasbourg.jpg` |
| 主题 | `angle`、`composition`、`framing`、`lightqual` |
| 作者 | Eugène Atget（欧仁·阿杰） |
| 年代 | 1912 |
| 来源 | Wikimedia Commons（大都会艺术博物馆开放获取，CC0） |
| 原始页面 | <https://commons.wikimedia.org/wiki/File:Boulevard_de_Strasbourg,_Corsets,_Paris_MET_DP124588.jpg> |
| 教学用途 | 正面平拍：镜头与橱窗正对，画框内再套一层画框；重复的人台形成节奏与对称。阴天散射光让明暗反差柔和，细节都留在中间调里。 |
| 关联章节 | PH-11、PH-10、PH-08 |
| 关联知识点 | PH11-K03 平拍、PH10-K01 对称与平衡、PH10-K05 视觉引导、PH08-K06 散射光 |
| 格式 | JPEG 1280×1621（原图 2733×3461），491 KB |
| 使用说明 | 原样使用，未裁切、未改色。页面 caption 署名并标注年代。 |
| 许可 | CC0 1.0 |
| 许可链接 | <https://creativecommons.org/publicdomain/zero/1.0/> |
| 授权依据 | 作者 1927 年去世，中国大陆著作权保护期早已届满；大都会艺术博物馆以 CC0 开放获取捐赠给 Commons。 |
| 核查状态 | VERIFIED · 2026-12-23 |
| 目视确认 | 正面拍摄的橱窗，上方 "CORSETS" 字样、成排人台与左侧斜挂的白色束胸衣清晰可见；与阿杰 1912 年该作一致。 |

---

## 4. 作品赏析图片（4 条，沿用 V1.1 结论）

| 图片 ID | 作品 | 本地路径 | 作者 | 许可 | 状态 |
|---|---|---|---|---|---|
| `WORK-pepper30` | 青椒第 30 号（1930） | `assets/works/pepper30.jpg` | Edward Weston | Public domain ⚠ 存在机构标注冲突 | VERIFIED |
| `WORK-migrant-mother` | 移民母亲（1936） | `assets/works/migrant-mother.jpg` | Dorothea Lange | Public domain（美国联邦政府作品） | VERIFIED |
| `WORK-steerage` | 统舱（1907） | `assets/works/steerage.jpg` | Alfred Stieglitz | Public domain | VERIFIED |
| `WORK-powerhouse` | 发电厂机械师（1920） | `assets/works/powerhouse.jpg` | Lewis Hine | Public domain | VERIFIED |

逐件的授权依据、机构标注冲突说明见 `js/data/assets.js` 对应条目与 `docs/内容来源与授权记录.md` 第 2 节。**《青椒第 30 号》的机构标注冲突在数据、页面与本清单中均如实披露，商业使用前须自行核实。**

---

## 5. 未覆盖主题与原因（如实记录）

| 主题 | 为什么没有配图 | 替代教学方式 |
|---|---|---|
| 焦距与视角 focal | 需要同一场景的广角 / 长焦对照，公有领域经典作品中找不到成对且可核查许可的样本 | 「焦距与视角」实验（同一画面切换焦距）与 PH-03 正文 |
| 白平衡 whitebalance | 白平衡是数码时代概念，经典胶片作品不涉及 | 「白平衡」实验（钨丝灯 / 日光 / 阴天预设对比） |
| 色温 colortemp | 同上；彩色经典作品（如早期三色法）授权与题材均不适合 | 「白平衡」实验与 PH-07 正文 |
| 闪光灯与布光 flash | 电子闪光灯 1930 年代后才普及，其经典作品仍在保护期；19 世纪影室布光作品授权难以逐件核查 | 「光线」实验与 PH-12 正文 |

> 处理原则：**不以版权困难为由取消必要教学**——上述主题仍由参数实验与章节正文完整覆盖；同时**不伪造许可、不用非经典图片冒充经典作品**。

---

## 6. 复现与维护

- **新增图片**：先确认许可可核查（优先 Public domain / CC0，其次 CC BY / CC BY-SA 并记录署名与许可链接）→ 下载到 `assets/img/` → 人工目视确认题材适用 → 在 `js/data/assets.js` 登记 → 同步更新本文件 → 重跑 `node tests/run-all.cjs` 与 `node tests/v12-smoke.cjs`。
- **禁止**：使用外部热链；把「非商业 / 学习用途」当作许可依据；把 PENDING / BLOCKED 写成 VERIFIED；删除未覆盖主题的说明。
- **检查**：`tests/v12-smoke.cjs` 的 S-38～S-41 会校验清单条数、图片本地加载、字段齐全与未覆盖主题的如实列出。
- **检索工具**：`tests/tools/commons-search.cjs`（Wikimedia Commons 候选检索，可断点续跑）。V1.2 建设期间该接口常返回 `cirrussearch-too-busy-error`，实际改用 Commons REST 搜索与分类接口取候选，再逐张人工确认。
