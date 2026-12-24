/* 统一运行五类测试并汇总结果
 * 运行：node tests/run-all.cjs
 * 依赖：playwright-core（开发机本地安装；项目本身运行不依赖它）
 *   可用环境变量指定位置：
 *     PLL_PW_PATH   playwright-core 所在目录
 *     PLL_CHROMIUM  Chromium 可执行文件路径
 */
const { spawnSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const SUITES = [
  ['functional.cjs', 'A 功能测试', 'functional.json'],
  ['teaching.cjs', 'B 教学正确性测试', 'teaching.json'],
  ['interaction.cjs', 'C 交互与视觉测试', 'interaction.json'],
  ['engineering.cjs', 'D 工程测试', 'engineering.json'],
  ['v12-smoke.cjs', 'E V1.2 冒烟测试', 'v12-smoke.json']
];

let allPass = true;
const summary = [];

for (const [file, label, json] of SUITES) {
  console.log('\n──────── ' + label + ' (' + file + ') ────────');
  const r = spawnSync(process.execPath, [path.join(__dirname, file)], { cwd: ROOT, encoding: 'utf8', shell: false });
  const out = (r.stdout || '') + (r.stderr || '');
  /* 只打印 FAIL 行与汇总，避免刷屏 */
  out.split('\n').forEach((l) => {
    if (/^FAIL /.test(l) || /^=== /.test(l) || /^FATAL/.test(l) || /页面错误/.test(l)) console.log(l);
  });
  let data = null;
  try { data = JSON.parse(fs.readFileSync(path.join(ROOT, 'tests', 'out', json), 'utf8')); } catch (e) { /* 未生成 */ }
  const pass = data ? data.pass : 0, total = data ? data.total : 0;
  const ok = r.status === 0 && data && pass === total;
  if (!ok) allPass = false;
  summary.push({ label, file, pass, total, ok, exit: r.status });
}

console.log('\n════════ 汇总 ════════');
summary.forEach((s) => {
  console.log((s.ok ? '通过' : '未通过').padEnd(6) + s.label.padEnd(18) + s.pass + ' / ' + s.total);
});
const tp = summary.reduce((a, s) => a + s.pass, 0), tt = summary.reduce((a, s) => a + s.total, 0);
console.log('合计 ' + tp + ' / ' + tt + (allPass ? '，全部通过' : '，存在未通过项'));

const outDir = path.join(ROOT, 'tests', 'out');
if (!fs.existsSync(outDir)) fs.mkdirSync(outDir, { recursive: true });
fs.writeFileSync(path.join(outDir, 'summary.json'), JSON.stringify({ suites: summary, pass: tp, total: tt, allPass }, null, 2));

process.exit(allPass ? 0 : 1);
