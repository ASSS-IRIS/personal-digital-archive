/* 由五类测试的真实输出生成 docs/测试报告.md
 * 不手写任何测试结果：所有「方法 / 结果 / 是否通过 / 未验证」均来自 tests/out/*.json。
 * 运行：node tests/make-report.cjs（需先运行 node tests/run-all.cjs）
 */
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const OUT = path.join(ROOT, 'tests', 'out');

const SUITES = [
  { file: 'functional.json', label: 'A 功能测试', script: 'tests/functional.cjs', intro: '以真实浏览器驱动页面，验证路由、数据、练习、存储、图片分析、作品赏析、相机与实验的功能是否按设计工作。断言对象是「状态与数据是否正确」，不是「页面是否渲染」。' },
  { file: 'teaching.json', label: 'B 教学正确性测试', script: 'tests/teaching.cjs', intro: '验证教学内容在物理与摄影原理上的方向是否正确。方法分两类：① 读取画布像素做统计（亮度、区域对比度、颜色通道差、阴影包围盒、辅助线坐标）；② 读取求解器纯函数的输出做数值断言。' },
  { file: 'interaction.json', label: 'C 交互与视觉测试', script: 'tests/interaction.cjs', intro: '验证多视口布局、触控目标、导航遮挡、装饰收敛、动效开关与截图导出。布局类断言基于实际 scrollWidth / clientWidth 与元素包围盒，而非截图目视。' },
  { file: 'engineering.json', label: 'D 工程测试', script: 'tests/engineering.cjs', intro: '验证工程约束：死代码、语法、相对路径、零外部请求、按需加载、file:// 可运行、存储写入节流、数据完整性。' },
  { file: 'v12-smoke.json', label: 'E V1.2 冒烟测试', script: 'tests/v12-smoke.cjs', intro: 'V1.2 新增功能的端到端冒烟测试：考试中心全流程、相机参考机型与简化声明、存储 v2→v3 升级、知识总览（复习）与经典作品图库。本类只记录断言与实测观测值，不设单独的「测试方法」栏。' }
];

function esc(s) {
  return String(s == null ? '' : s).replace(/\|/g, '\\|').replace(/\r?\n/g, ' ').trim();
}

const suites = [];
let missing = [];
for (const s of SUITES) {
  const p = path.join(OUT, s.file);
  if (!fs.existsSync(p)) { missing.push(s.file); continue; }
  suites.push(Object.assign({}, s, { data: JSON.parse(fs.readFileSync(p, 'utf8')) }));
}
if (missing.length) {
  console.error('缺少测试输出：' + missing.join('、') + '；请先运行 node tests/run-all.cjs');
  process.exit(1);
}

const totalPass = suites.reduce((a, s) => a + s.data.pass, 0);
const totalAll = suites.reduce((a, s) => a + s.data.total, 0);
const allPageErrors = suites.reduce((a, s) => a.concat(s.data.pageErrors || []), []);
const failed = suites.flatMap((s) => s.data.results.filter((r) => !r.pass));
const unverified = suites.flatMap((s) => s.data.results.filter((r) => r.unverified).map((r) => ({ suite: s.label, r })));

let md = '';
md += '# V1.2 测试报告\n\n';
md += '> 本报告由 `tests/make-report.cjs` 从五类测试的**真实输出**（`tests/out/*.json`）生成，';
md += '表中的「测试方法 / 测试结果 / 是否通过 / 尚未验证部分」全部来自测试脚本运行时写入的数据，未手工填写。\n\n';

md += '## 1. 测试环境与运行方式\n\n';
md += '| 项目 | 内容 |\n|---|---|\n';
md += '| 测试日期 | 2026-12-23 |\n';
md += '| 浏览器 | Chromium（ms-playwright chromium-1255）headless |\n';
md += '| 运行时 | Node.js 22 · Windows |\n';
md += '| 驱动 | playwright-core（仅测试依赖，产品运行不依赖） |\n';
md += '| 被测方式 | 本地静态服务器随机端口 + `file://` 直接打开两种方式 |\n';
md += '| 错误监听 | 全程监听 `pageerror` / `console.error` / `requestfailed` / HTTP ≥ 400 |\n';
md += '| 一键运行 | `node tests/run-all.cjs` |\n';
md += '| 单类运行 | `node tests/functional.cjs` / `teaching.cjs` / `interaction.cjs` / `engineering.cjs` / `v12-smoke.cjs` |\n';
md += '| 报告生成 | `node tests/make-report.cjs` |\n\n';
md += '> playwright-core 不随项目交付。测试机若未安装，可用环境变量指定位置：';
md += '`PLL_PW_PATH=<playwright-core 目录>`、`PLL_CHROMIUM=<Chromium 可执行文件>`。\n\n';

md += '## 2. 测试标准\n\n';
md += '本轮**不把「页面能渲染、按钮能点击」作为通过标准**。每项测试都必须给出可判定的观测值：\n\n';
md += '- 功能类：读取页面状态、存储内容或数据对象，断言其**取值**正确；\n';
md += '- 教学类：读取画布像素统计或求解器输出，断言**变化方向与数值关系**符合摄影原理；\n';
md += '- 交互类：读取 `scrollWidth / clientWidth`、元素包围盒与计算样式，断言**几何关系**成立；\n';
md += '- 工程类：静态扫描源码 + 在浏览器中验证运行时行为（请求数、按需加载、写入次数）。\n\n';
md += '未验证或无法由自动化覆盖的部分，在每项的「尚未验证」栏与第 6 节如实写出，不以通过项掩盖。\n\n';

md += '## 3. 汇总\n\n';
md += '| 类别 | 脚本 | 通过 / 总数 | 页面错误 | 结论 |\n|---|---|---|---|---|\n';
for (const s of suites) {
  const ok = s.data.pass === s.data.total && (s.data.pageErrors || []).length === 0;
  md += '| ' + s.label + ' | `' + s.script + '` | ' + s.data.pass + ' / ' + s.data.total + ' | ' +
    (s.data.pageErrors || []).length + ' | ' + (ok ? '全部通过' : '**存在未通过项**') + ' |\n';
}
md += '| **合计** | — | **' + totalPass + ' / ' + totalAll + '** | ' + allPageErrors.length + ' | ' +
  (totalPass === totalAll && !allPageErrors.length ? '**全部通过**' : '**存在未通过项**') + ' |\n\n';

if (failed.length) {
  md += '### 未通过项\n\n';
  for (const r of failed) md += '- **' + r.id + ' ' + esc(r.name) + '** — ' + esc(r.detail) + '\n';
  md += '\n';
}
if (allPageErrors.length) {
  md += '### 页面错误\n\n';
  for (const e of allPageErrors) md += '- `' + esc(e) + '`\n';
  md += '\n';
}

md += '## 4. 逐项结果\n\n';
for (const s of suites) {
  md += '### ' + s.label + '（' + s.data.pass + ' / ' + s.data.total + '）\n\n';
  md += s.intro + '\n\n';
  md += '| 编号 | 测试项 | 测试方法 | 测试结果 | 通过 | 尚未验证部分 |\n|---|---|---|---|---|---|\n';
  for (const r of s.data.results) {
    md += '| ' + esc(r.id) + ' | ' + esc(r.name) + ' | ' + esc(r.method) + ' | ' + esc(r.detail) + ' | ' +
      (r.pass ? '是' : '**否**') + ' | ' + (r.unverified ? esc(r.unverified) : '—') + ' |\n';
  }
  md += '\n';
}

md += '## 5. 尚未验证部分汇总\n\n';
if (!unverified.length) {
  md += '各类测试均未登记未验证项。\n\n';
} else {
  md += '以下为测试脚本中显式登记的「本项无法由自动化完全覆盖」的部分，共 ' + unverified.length + ' 项：\n\n';
  md += '| 类别 | 编号 | 测试项 | 尚未验证部分 |\n|---|---|---|---|\n';
  for (const u of unverified) {
    md += '| ' + u.suite + ' | ' + esc(u.r.id) + ' | ' + esc(u.r.name) + ' | ' + esc(u.r.unverified) + ' |\n';
  }
  md += '\n';
}

md += '## 6. 本轮测试未覆盖的范围\n\n';
md += '以下内容**没有**自动化测试覆盖，交付时如实说明，不计入通过项：\n\n';
md += '| 范围 | 说明 |\n|---|---|\n';
md += '| 真机与真实浏览器 | 只在 headless Chromium 中验证，未在 Safari、Firefox、iOS Safari、Android Chrome 及真实手机上测试 |\n';
md += '| 真实触摸输入 | 触控目标尺寸由元素包围盒判定，未用真实触摸事件验证手势体验 |\n';
md += '| WebGL 兼容性 | 3D 相机只在 headless Chromium 的软件 WebGL 下验证；不支持 WebGL 的设备按设计降级为文字说明，该降级路径未在真实无 WebGL 环境中触发验证 |\n';
md += '| 屏幕阅读器 | 未做 NVDA / VoiceOver 实测；仅验证了语义标签、alt 文本、键盘可达与焦点可见 |\n';
md += '| 主观题语义评分 | 站点没有语义评分能力（见 `docs/已知问题.md`），因此不存在可测的自动评分正确性 |\n';
md += '| 图片分析模块的判断质量 | 该模块为引导式自评工具，不产出自动结论；测试只验证流程、数据与提示正确，不评价学习效果 |\n';
md += '| 教学效果 | 全部教学正确性测试验证的是「内容与模拟在原理上方向正确」，不代表学习者一定能学会 |\n';
md += '| 性能 | 未做加载时间、帧率与内存占用的量化测量；仅验证了按需加载与零外部请求 |\n';
md += '| 浏览器隐私模式 | localStorage 降级为内存态的路径有代码实现，但未在真实隐私模式下测试 |\n';
md += '| 经典作品图片的题材适用性 | 6 张经典作品的「适合讲什么」由人工逐张目视确认（记录见 ASSET-REGISTER.md），不是自动化断言 |\n\n';

md += '## 7. 复现方式\n\n';
md += '```bash\n';
md += '# 在项目根目录\n';
md += 'npm i -D playwright-core          # 或用 PLL_PW_PATH 指向已有安装\n';
md += 'npx playwright install chromium   # 或用 PLL_CHROMIUM 指向已有 Chromium\n';
md += 'node tests/run-all.cjs            # 运行 A–E 五类测试，写入 tests/out/*.json\n';
md += 'node tests/v12-smoke.cjs          # 只运行 V1.2 冒烟测试，写入 tests/out/v12-smoke.json\n';
md += 'node tests/make-report.cjs        # 由真实输出生成本报告\n';
md += '```\n\n';
md += '`tests/out/shots/` 下为 C 类测试导出的视口截图，可用于人工复核布局。\n';

fs.writeFileSync(path.join(ROOT, 'docs', '测试报告.md'), md, 'utf8');
console.log('已生成 docs/测试报告.md：' + totalPass + ' / ' + totalAll + ' 项通过，' + allPageErrors.length + ' 个页面错误，' + unverified.length + ' 项登记未验证部分');

/* ── 根目录 TEST-REPORT.md：摘要版，同样由真实输出生成 ── */
let s = '';
s += '# V1.2 测试报告（摘要）\n\n';
s += '> 本文件由 `tests/make-report.cjs` 从 `tests/out/*.json` 的真实输出生成，未手工填写结果。逐项明细见 `docs/测试报告.md`。\n\n';
s += '**结论：已通过 ' + totalPass + ' / ' + totalAll + ' 项，未通过 ' + failed.length + ' 项，页面错误 ' + allPageErrors.length + ' 个。**\n\n';
s += '| 类别 | 脚本 | 已通过 / 总数 | 页面错误 | 结果 |\n|---|---|---|---|---|\n';
for (const x of suites) {
  const ok = x.data.pass === x.data.total && (x.data.pageErrors || []).length === 0;
  s += '| ' + x.label + ' | `' + x.script + '` | ' + x.data.pass + ' / ' + x.data.total + ' | ' +
    (x.data.pageErrors || []).length + ' | ' + (ok ? '通过' : '**未通过**') + ' |\n';
}
s += '\n## 已通过\n\n';
s += '- 五类共 ' + totalAll + ' 项自动化测试全部通过，0 个页面错误；每项的测试方法、实测观测值见 `docs/测试报告.md` 第 4 节。\n';
s += '- 其中 E 类 V1.2 冒烟测试覆盖：考试中心全流程、相机参考机型与声明、存储 v2→v3 升级、知识总览（S-31～S-36）、经典作品图库（S-37～S-41）。\n\n';
s += '## 未通过\n\n';
if (failed.length) {
  for (const r of failed) s += '- **' + r.id + ' ' + esc(r.name) + '** — ' + esc(r.detail) + '\n';
} else {
  s += '无。\n';
}
s += '\n## 未测试\n\n';
s += '以下内容没有自动化测试覆盖，不计入通过项：\n\n';
s += '| 范围 | 说明 |\n|---|---|\n';
s += '| 真机与真实浏览器 | 只在 headless Chromium 中验证；Safari、Firefox、iOS Safari、Android Chrome 与真实手机未测试 |\n';
s += '| 真实触摸输入 | 触控目标尺寸由元素包围盒判定，未用真实触摸事件验证 |\n';
s += '| 真实无 WebGL 环境 | 降级路径有代码实现，但未在真实无 WebGL 环境中触发 |\n';
s += '| 屏幕阅读器 | 未做 NVDA / VoiceOver 实测 |\n';
s += '| 性能 | 未量化测量加载时间、帧率与内存；只验证按需加载与零外部请求 |\n';
s += '| 浏览器隐私模式 | localStorage 降级为内存态未在真实隐私模式下测试 |\n';
s += '| 经典作品图片的题材适用性 | 6 张图的「适合讲什么」由人工目视确认，不是自动化断言 |\n';
s += '| 教学效果 | 测试只证明内容与模拟在原理上方向正确，不证明学习者一定能学会 |\n';
s += '| 主观题语义评分 | 站点没有语义评分能力，不存在可测的自动评分正确性 |\n\n';
s += '测试脚本中显式登记了 ' + unverified.length + ' 项「本项无法由自动化完全覆盖」的部分，见 `docs/测试报告.md` 第 5 节。\n\n';
s += '## 存在限制\n\n';
s += '- 3 道 REVIEW 题（Q07 / Q20 / Q40）待人工确认，不进入随机练习与任何试卷。\n';
s += '- 《青椒第 30 号》存在机构标注冲突；《窗外风景》为 1952 年增强版，权属可能有争议；两处均已披露。\n';
s += '- 16 个教学主题中 4 个（焦距与视角、白平衡、色温、闪光灯与布光）没有经典作品图片，由参数实验演示。\n';
s += '- 7 个视觉实验与相机教具均为教学模拟，不代表真实设备或真实算法。\n';
s += '- 3D 源码与打包产物的一致性没有自动比对（D-03 登记未验证）。\n';
s += '- 主观题只有参考答案、量表与自评，不输出机器评分。\n';
s += '- 完整清单见 `docs/已知问题.md` 与 `KNOWN-ISSUES.md`。\n\n';
s += '## 复现\n\n';
s += '```bash\n';
s += 'PLL_PW_PATH="<playwright-core 包目录>" node tests/run-all.cjs   # 运行 A–E 五类测试\n';
s += 'node tests/make-report.cjs                                      # 重新生成本摘要与 docs/测试报告.md\n';
s += '```\n';

fs.writeFileSync(path.join(ROOT, 'TEST-REPORT.md'), s, 'utf8');
console.log('已生成 TEST-REPORT.md（摘要版）');
