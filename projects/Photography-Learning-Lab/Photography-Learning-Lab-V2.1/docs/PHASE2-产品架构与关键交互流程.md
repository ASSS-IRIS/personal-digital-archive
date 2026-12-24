# Phase 2 · 产品信息架构与关键交互流程

**输入**：Phase 1 资料分析报告
**原则**：三大模块不合并、共享同一套知识数据；移动端优先；原生 HTML/CSS/JS，站点运行无构建、无框架、无后端（仅 3D 相机包由 `src/camera3d.js` 经 esbuild 一次性打包生成，产物已随包交付）。

---

## 1. 页面结构与路由

采用 **hash 路由**（`location.hash`），静态托管下刷新不 404，支持 GitHub Pages 子目录与本地 `file://` 直接打开。所有资源使用**相对路径**，不硬编码域名。

| 路由 | 页面 | 职责 |
|---|---|---|
| `#/home` | 首页 | 理念、三大模块入口、学习进度概览、相机入口 |
| `#/camera` | 相机交互入口 | DSLR 部件探索 → 跳转知识章节 / 实验 / 参数面板 |
| `#/learn` | 文本学习索引 | PH-01…PH-12 章节卡片与完成状态 |
| `#/learn/PH-04` | 章节详情 | 核心概念、定义、原理、参数关系、场景、案例、误区、总结、关联知识点 |
| `#/lab` | 理解学习索引 | 7 个视觉实验卡片与完成状态 |
| `#/lab/exposure` | 实验页 | 六步教学流程 + 参数控制 + 视觉反馈 + 原因解释 |
| `#/practice` | 练习中心 | 按题型 / 按章节 / 随机 / 错题 / 历史 / 进度 |
| `#/practice/session?...` | 答题页 | 六种题型渲染、判分或自评、反馈与解析、回链章节 |
| `#/gallery` | 经典作品赏析 | 6 件作品，作者/年代/背景/画面分析/摄影语言/艺术价值/对应知识点/来源 |
| `#/about` | Credits & About | 项目介绍、设计参考署名、Ebi 归属、返回主站、联系、源码入口、教育用途声明 |

**实验路由**：`exposure` 曝光、`depth` 景深、`focal` 焦距、`whitebalance` 白平衡、`light` 光线、`composition` 构图、`framing` 景别。

---

## 2. 导航关系

- **桌面**（≥761px）：顶部横向导航（7 项，当前项荧光黄高亮）+ 居中主内容区（最大 1240px）。不设置竖向侧边栏。
- **移动**（≤ 760px）：顶部精简标题栏（品牌 + 菜单按钮）+ **底部标签栏** 5 项（首页、相机、文本学习、理解学习、练习），赏析与 About 收进菜单抽屉；抽屉为底部上滑面板，含遮罩与关闭按钮；次要内容用 `<details>` 折叠。
- **交叉跳转**（学习闭环的关键）：
  `相机部件 → 知识章节 → 视觉实验 → 练习题目 → 错题 → 回到知识章节`，任一节点都能回到知识数据主索引。

---

## 3. 三大模块关系与共享数据

单一数据源 `js/data/knowledge.js` 导出 `KNOWLEDGE`（12 章），每章：
```
{ id:'PH-04', title, en, summary, concepts[], definitions[], principles[],
  relations[], scenes[], cases[], misconceptions[], summaryText,
  related:['PH-05',...], parts:['aperture','shutter','iso','dial','metering'],
  labs:['exposure'], questionIds:[...] }
```
- **TEXT LEARNING** 直接渲染该章各字段为知识卡片 / 参数关系图 / 对比示例 / 重点提示。
- **VISUAL LEARNING** 的每个实验声明 `chapter` 与 `knowledgePoints`，解释文本引用同一章的 `principles` / `relations`，避免内容矛盾。
- **PRACTICE** 每题的 `knowledge_points[]` 指向章节 id，答题反馈提供"回到相关知识章节"链接；错题按章节聚合。
- **相机部件** 通过 `parts` 映射到章节，点击部件可进入章节或打开对应实验。

## 4. 相机交互结构

| 部件 id | 名称 | 跳转章节 | 关联实验 |
|---|---|---|---|
| lens | 镜头 | PH-03, PH-05 | focal, depth |
| aperture | 光圈控制 | PH-04, PH-05 | exposure, depth |
| shutter | 快门控制 | PH-04 | exposure |
| iso | ISO 控制 | PH-04, PH-09 | exposure |
| dial | 模式转盘 | PH-04 | exposure |
| focus | 对焦系统 | PH-05 | depth |
| viewfinder | 取景器 | PH-10, PH-11 | composition, framing |
| metering | 测光系统 | PH-04 | exposure |
| whitebalance | 白平衡设置 | PH-07 | whitebalance |
| flash | 闪光灯 | PH-08, PH-12 | light |

- **桌面与移动共用同一套结构**：暗场 3D 舞台（可拖拽旋转、点击拾取）+ 10 个部件热点（真实 `<button>`，键盘可达）+ 舞台下方部件条（桌面换行、移动端横向滚动）+ 右侧/下方"部件说明面板"（名称、对应知识、进入章节/实验按钮）。
- 选中部件时：材质高亮、热点高亮、相机视角平滑过渡到该部件的最佳观察角；参数滑块变化会直接作用在机身上（光圈叶片开合、模式转盘转动）。
- 所有核心功能点击可达，不依赖 hover；提供"复位"（参数与视角同时回到初始）；参数变化有数值读数 + 取景画面 + 部件说明三者同步。
- 3D 包在进入相机页时按需加载；不支持 WebGL 时舞台显示降级说明，部件条与参数面板照常可用。

## 5. 六种题型统一数据结构

```
{
  id, original_id, origin:'original'|'extended',
  type:'single'|'multiple'|'truefalse'|'definition'|'short'|'case',
  question_original, question_revised(nullable), options[], 
  original_answer:null, original_explanation:null,   // 原始题库未附
  answer, explanation, perOptionExplanation[],      // 审核后
  knowledge_points:['PH-04'], chapter:'PH-04',
  difficulty:1..3, status:'VERIFIED'|'REVIEW'|'CORRECTED',
  correction_note, reference_sources:[], grading_rubric:{...}|null
}
```
判分分支：
- `single` / `truefalse`：严格相等自动判分。
- `multiple`：**严格全选判定**（错选、漏选均不得分），逐项解析。
- `definition` / `short` / `case`：**参考答案 + 分项评分量表 + 自评 + 关键知识点覆盖提示**；关键词命中只提示"可能覆盖的要点"，明确说明不是语义评分、不输出伪装成机器阅卷的分数。`grading_rubric` 含 `criteria[]`（维度、分值、要点）、`referenceAnswer`、`keyPoints[]`、`acceptableVariants[]`、`limitations`。

**练习池过滤**：随机练习只取 `status ∈ {VERIFIED, CORRECTED}`；REVIEW 题在"按题型/章节"浏览中可见，但带显式"待人工确认"警示且不参与随机。

## 6. localStorage 结构

单一命名空间键 `pll.v1`，避免模块冲突：
```
{
  version:1,
  text:{ readChapters:{ 'PH-04':{ts,scroll} }, lastChapter:'PH-04' },
  labs:{ completed:{ exposure:{ts,lastParams} }, records:[{lab,ts,params}] },
  practice:{
    attempts:[{qid,ts,correct,userAnswer,mode}],
    wrong:[{qid,ts,count,lastTs,resolved:false}],
    selfAssess:[{qid,ts,scores{},note}],
    history:[{mode,ts,total,correct}]
  },
  camera:{ lastPart:'aperture', params:{} },
  recent:{ route:'#/learn/PH-04', ts }
}
```
统一 `storage.js` 提供 `load/save/update(path, value)`，写入 `try/catch`（隐私模式下静默降级为内存态），不做跨模块直接读写。每次写入更新 `recent`，首页显示"继续上次学习"。

## 7. 移动端交互方案

- 断点：`≤760px` 移动、`761–1100px` 平板、`>1100px` 桌面；测试 360/375/390/430px。
- `overflow-x:hidden` + 全局 `box-sizing:border-box` + 长表格/代码改卡片化，杜绝非预期横向溢出。
- 触控目标 ≥44×44px；滑块使用原生 `<input type="range">`（触屏友好）+ 数值读数 + 加减按钮；不用复杂手势。
- 参数变化用 `input` 事件即时反馈；实验画面用容器查询/百分比自适应。
- 尊重 `prefers-reduced-motion` 与站内"减少动态效果"开关；动画 ≤ 220ms 且仅用于状态过渡。
- 图片 `loading="lazy"` + 明确 `alt`；按钮有 `aria-label`；焦点可见；支持 Tab / Enter / 方向键基本操作。

## 8. 关键交互流程

**流程 A：相机 → 知识 → 实验 → 练习**
1. 点击相机「光圈」部件 → 读数面板说明"光圈控制进光量并影响景深" + 两个出口（PH-04 曝光系统 / PH-05 对焦与景深）。
2. 进入章节 → 章节底部"关联实验：曝光实验 / 景深实验"与"相关练习"。
3. 实验页按六步流程操作 → 结束给出"对应知识：PH-04 / PH-05"回链。
4. 练习答题 → 反馈页提供"回到相关知识章节"。

**流程 B：练习 → 错题 → 章节**
错题记录按 `chapter` 聚合；点击错题可重做，反馈页始终带"回链章节"。

**流程 C：视觉实验六步**
提出问题 → 初始画面 → 可操作参数 → 视觉变化 → 原因解释（引用共享知识数据）→ 知识总结 + 回链。每个实验页顶部固定"教学模拟"标注与适用条件/简化范围说明。

---

## 9. 技术边界
- 普通 `<script>` 顺序加载 + 全局 `window.PLL` 命名空间（**不用 ES modules / fetch**），保证 `file://` 双击可运行。
- 数据以 `.js` 文件内嵌对象，不依赖 JSON 请求。
- 实验画面为 Canvas 2D 自绘；相机为 Three.js 程序化建模（`src/camera3d.js` 经 esbuild 打包为 `js/camera3d.js`，运行时按需加载），无外部 CDN、无外部字体、无后端。Three.js 许可见 `docs/three-LICENSE.txt`。
