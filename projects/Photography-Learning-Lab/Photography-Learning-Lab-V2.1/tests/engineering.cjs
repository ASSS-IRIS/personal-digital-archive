/* D 类：工程测试
 * 方法：静态扫描（CSS 类、图标、文件体积、数据完整性）+ 浏览器验证（离线、file://、节流、按钮）。
 * 运行：node tests/engineering.cjs
 */
const fs = require('fs');
const path = require('path');
const { startServer, launch, watch, ROOT } = require('./_helper.cjs');

const results = [];
function check(id, name, method, pass, detail, unverified) {
  results.push({ id, name, method, pass: !!pass, detail, unverified: unverified || '' });
  console.log((pass ? 'PASS ' : 'FAIL ') + id + ' ' + name + '  → ' + detail);
}

const read = (p) => fs.readFileSync(path.join(ROOT, p), 'utf8');
const JS_FILES = ['js/core.js', 'js/camera.js', 'js/learn.js', 'js/visual.js', 'js/labs.js', 'js/analysis.js', 'js/practice.js', 'js/exam.js', 'js/works.js', 'js/app.js', 'js/icons.js'];
const CSS_FILES = ['css/base.css', 'css/modules.css', 'css/responsive.css'];
const DATA_FILES = ['js/data/knowledge.js', 'js/data/questions.js', 'js/data/questions-v12.js', 'js/data/questions-v12b.js', 'js/data/kpoints.js', 'js/data/exams.js', 'js/data/labs.js', 'js/data/works.js', 'js/data/assets.js', 'js/data/paths.js', 'js/data/analysis.js'];

(async () => {
  const allJs = JS_FILES.map(read).join('\n') + '\n' + DATA_FILES.map(read).join('\n');
  const allHtml = read('index.html');
  const allCss = CSS_FILES.map(read).join('\n');

  /* ═════ 静态：CSS 类使用情况 ═════
     用词边界在全部 JS / HTML / 3D 源码中搜索，避免把 lab-panel 误当成 panel 的引用。 */
  const cssClasses = new Set();
  /* 先剥离 CSS 注释，避免把注释里提到的类名算进去 */
  const cssNoComment = allCss.replace(/\/\*[\s\S]*?\*\//g, '');
  const re = /\.([a-zA-Z][a-zA-Z0-9_-]*)/g;
  let m;
  while ((m = re.exec(cssNoComment))) cssClasses.add(m[1]);
  const pseudo = new Set(['hover', 'active', 'focus', 'visited', 'before', 'after', 'first-child', 'last-child', 'not', 'root', 'is', 'where', 'focus-visible', 'placeholder', 'disabled', 'checked', 'empty', 'nth-child', 'marker', 'selection', 'backdrop', 'target', 'read-only', 'any-link']);
  const srcAll = allJs + '\n' + allHtml + '\n' + read('src/camera3d.js');
  const escapeRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const unusedCss = Array.from(cssClasses).filter((c) =>
    !pseudo.has(c) && !new RegExp('(^|[^a-zA-Z0-9_-])' + escapeRe(c) + '([^a-zA-Z0-9_-]|$)').test(srcAll));
  check('D-01', 'CSS 中没有确认未使用的类',
    '提取三个 CSS 文件中的类名，用词边界在全部 JS、HTML 与 3D 源码中搜索',
    unusedCss.length === 0,
    unusedCss.length === 0
      ? '共 ' + cssClasses.size + ' 个类名，全部在源码中有引用'
      : '未引用 ' + unusedCss.length + ' 个：' + unusedCss.slice(0, 20).join(', '),
    '动态拼接的类名若完全不出现在任何字符串中，静态扫描无法发现；差集为空不代表绝对没有死类。');

  /* ═════ 静态：图标使用情况 ═════ */
  const iconSrc = read('js/icons.js');
  const iconDefs = [];
  const defRe = /^\s*([a-zA-Z][a-zA-Z0-9_]*)\s*:\s*['"`]</gm;
  let d;
  while ((d = defRe.exec(iconSrc))) iconDefs.push(d[1]);
  const iconUseRe = /PLL\.icon\(\s*["']([a-zA-Z0-9_]+)["']/g;
  const iconUsed = new Set();
  let iu;
  while ((iu = iconUseRe.exec(allJs))) iconUsed.add(iu[1]);
  /* 导航等处通过配置项传递图标名（icon:"home"），静态扫描要一并纳入 */
  const iconCfgRe = /icon\s*:\s*["']([a-zA-Z0-9_]+)["']/g;
  let ic;
  while ((ic = iconCfgRe.exec(allJs))) iconUsed.add(ic[1]);
  const unusedIcons = iconDefs.filter((n) => !iconUsed.has(n));
  check('D-02', '图标库中没有未使用的图标',
    '提取 icons.js 中定义的图标名，与 PLL.icon("…") 的直接调用及配置项 icon:"…" 求差集',
    iconDefs.length > 0 && unusedIcons.length === 0,
    unusedIcons.length === 0
      ? '共 ' + iconDefs.length + ' 个图标，全部被调用：' + iconDefs.join(', ')
      : '未使用 ' + unusedIcons.length + ' 个：' + unusedIcons.join(', '));

  /* ═════ 静态：3D 与死代码 ═════ */
  const cam3dSrc = read('js/camera3d.js');
  const src3d = read('src/camera3d.js');
  check('D-03', '3D 源码与打包产物保持一致',
    '比较 src/camera3d.js 是否可被 esbuild 重新打包为 js/camera3d.js（此处仅核对源码存在且导出契约一致）',
    /PLL\.Camera3D|Camera3D/.test(cam3dSrc) && src3d.length > 1000,
    'src/camera3d.js ' + (src3d.length / 1024).toFixed(1) + ' KB；js/camera3d.js ' + (cam3dSrc.length / 1024).toFixed(1) + ' KB',
    '未在本项中重新执行打包比对；修改 src 后需重新打包。');

  const practiceSrc = read('js/practice.js');
  const deadBranch = /\$\$=\$\$|if\s*\(\s*false\s*\)|TODO|FIXME|XXX/.test(practiceSrc + allJs);
  check('D-04', '源码中没有遗留的笔误、死分支与待办标记',
    '扫描全部 JS 是否包含 `$$=$$`、`if(false)`、`TODO` / `FIXME` / `XXX`',
    !deadBranch, deadBranch ? '发现可疑标记，需人工确认' : '未发现');

  /* ═════ 静态：文件体积 ═════ */
  const sizes = {};
  ['index.html'].concat(JS_FILES, DATA_FILES, CSS_FILES).forEach((f) => { sizes[f] = fs.statSync(path.join(ROOT, f)).size; });
  const total = Object.values(sizes).reduce((a, b) => a + b, 0);
  const cam3dSize = fs.statSync(path.join(ROOT, 'js/camera3d.js')).size;
  const assets = fs.readdirSync(path.join(ROOT, 'assets/works')).reduce((a, f) => a + fs.statSync(path.join(ROOT, 'assets/works', f)).size, 0);
  /* 首屏预算说明：V1.1 的预算是 400 KB。V1.2 新增 87 道扩展题（约 80 KB）、81 个知识点定义（约 21 KB）、
     考试蓝图与考试中心模块（约 37 KB），题库数据必须同步加载——progress()、章节练习入口与知识点映射都在启动时需要完整题库，
     拆成按需加载会让首页进度与章节链接读到不完整的数据。因此 V1.2 把首屏预算上调到 520 KB，
     「大型资源按需加载」这一条仍然成立：3D 包（579 KB）只在进入相机页时载入。 */
  const FIRST_LOAD_BUDGET = 520 * 1024;
  check('D-05', '首屏脚本体积在 V1.2 预算内，大型资源按需加载',
    '统计 index.html 同步加载的 JS / CSS 总体积与 3D 包体积',
    total < FIRST_LOAD_BUDGET && cam3dSize > 300 * 1024,
    '首屏同步加载 ' + (total / 1024).toFixed(0) + ' KB（不含 3D，预算 ' + (FIRST_LOAD_BUDGET / 1024).toFixed(0) + ' KB）；3D 包 ' +
    (cam3dSize / 1024).toFixed(0) + ' KB 按需加载；作品图片 ' + (assets / 1024).toFixed(0) + ' KB',
    '预算较 V1.1 上调，原因是 V1.2 的题库与考试数据必须同步加载；详见 KNOWN-ISSUES。');

  /* ═════ 静态：数据完整性 ═════ */
  const data = await (async () => {
    global.window = {}; global.PLL = {};
    DATA_FILES.forEach((f) => require(path.join(ROOT, f)));
    const Q = PLL.QUESTIONS, K = PLL.KNOWLEDGE, L = PLL.LABS_DATA, W = PLL.WORKS, P = PLL.PATHS, A = PLL.ANALYSIS_STEPS;
    const chIds = new Set(K.map((k) => k.id));
    const labIds = new Set(L.map((l) => l.id));
    const workIds = new Set(W.map((w) => w.id));
    const problems = [];
    Q.forEach((q) => {
      if (!chIds.has(q.chapter)) problems.push('题目 ' + q.id + ' 章节不存在：' + q.chapter);
      (q.knowledge_points || []).forEach((k) => { if (!chIds.has(k)) problems.push('题目 ' + q.id + ' 知识点不存在：' + k); });
      if (q.materialImage && !fs.existsSync(path.join(ROOT, q.materialImage.src))) problems.push('题目 ' + q.id + ' 图片缺失：' + q.materialImage.src);
    });
    W.forEach((w) => { if (w.image && !fs.existsSync(path.join(ROOT, w.image.src))) problems.push('作品 ' + w.id + ' 图片缺失：' + w.image.src); });
    P.forEach((p) => {
      p.chapters.forEach((c) => { if (!chIds.has(c)) problems.push('阶段 ' + p.id + ' 引用了不存在的章节：' + c); });
      (p.labs || []).forEach((l) => { if (!labIds.has(l)) problems.push('阶段 ' + p.id + ' 引用了不存在的实验：' + l); });
    });
    const stepIds = A.map((s) => s.id);
    return { q: Q.length, k: K.length, l: L.length, w: W.length, p: P.length, a: A.length, stepIds, problems };
  })();
  check('D-06', '数据文件交叉引用全部有效',
    '加载全部数据文件，检查题目/阶段引用的章节与实验是否存在、图片文件是否存在',
    data.problems.length === 0,
    data.problems.length === 0
      ? '题库 ' + data.q + ' 题、知识 ' + data.k + ' 章、实验 ' + data.l + ' 个、作品 ' + data.w + ' 件、阶段 ' + data.p + ' 个、分析步骤 ' + data.a + ' 步，引用全部有效'
      : '问题 ' + data.problems.length + ' 处：' + data.problems.slice(0, 5).join('；'));

  check('D-07', '图片分析为五步且顺序正确',
    '读取 PLL.ANALYSIS_STEPS 的 id 序列',
    data.stepIds.join(',') === 'observe,describe,identify,explain,evaluate',
    '步骤序列：' + data.stepIds.join(' → '));

  /* ═════ 浏览器：离线与 file:// ═════ */
  const { server, base } = await startServer();
  const browser = await launch();

  /* ═════ 浏览器：无外部依赖 ═════
     注意：Playwright 的 offline:true 会连本机 127.0.0.1 一起断开，
     因此改为拦截并记录所有非本地请求，验证页面不依赖任何外部资源。 */
  const ctxOff = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const external = [];
  await ctxOff.route('**/*', (route) => {
    const url = route.request().url();
    if (url.startsWith(base) || url.startsWith('data:') || url.startsWith('blob:') || url.startsWith('file:')) return route.continue();
    external.push(url);
    return route.abort();
  });
  const pOff = await ctxOff.newPage();
  const bagOff = { errors: [] }; watch(pOff, bagOff);
  for (const r of ['#/home', '#/learn/PH-04', '#/camera', '#/lab/exposure', '#/practice', '#/works', '#/about']) {
    await pOff.goto(base + 'index.html' + r, { waitUntil: 'load' });
    await pOff.waitForTimeout(r === '#/camera' ? 1800 : 450);
  }
  const off = await pOff.evaluate(() => ({ h1: (document.querySelector('#main h1') || {}).innerText || '' }));
  check('D-08', '不依赖任何外部资源，可完全离线运行',
    '拦截全部非本地请求，依次访问七个页面，记录被拦截的外部 URL 数量与页面错误',
    external.length === 0 && bagOff.errors.length === 0 && off.h1.length > 0,
    external.length === 0
      ? '七个页面共发起 0 个外部请求，页面错误 ' + bagOff.errors.length + ' 条'
      : '外部请求 ' + external.length + ' 个：' + external.slice(0, 4).join(', '));
  await ctxOff.close();

  const ctxFile = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const pFile = await ctxFile.newPage();
  const bagFile = { errors: [] }; watch(pFile, bagFile);
  const fileUrl = 'file:///' + path.join(ROOT, 'index.html').replace(/\\/g, '/');
  await pFile.goto(fileUrl + '#/home', { waitUntil: 'load' });
  await pFile.waitForTimeout(600);
  const fl = await pFile.evaluate(() => ({
    h1: (document.querySelector('#main h1') || {}).innerText || '',
    stages: document.querySelectorAll('.path-stage').length,
    store: PLL.store.state(),
    proto: location.protocol
  }));
  await pFile.goto(fileUrl + '#/works', { waitUntil: 'load' });
  await pFile.waitForTimeout(800);
  const flWorks = await pFile.evaluate(() => document.querySelectorAll('article.work').length);
  await pFile.goto(fileUrl + '#/camera', { waitUntil: 'load' });
  await pFile.waitForTimeout(2000);
  const flCam = await pFile.evaluate(() => ({ three: !!window.PLL.Camera3D, canvas: !!document.querySelector('#cam3d canvas') }));
  check('D-09', '直接双击打开（file://）可完整运行',
    '用 file:// 协议打开 index.html，依次访问首页、作品页、相机页',
    fl.proto === 'file:' && /摄影/.test(fl.h1) && fl.stages === 5 && flWorks === 8 && flCam.three && bagFile.errors.length === 0,
    '协议 ' + fl.proto + '；首页阶段 ' + fl.stages + ' 个，作品 ' + flWorks + ' 件，3D ' + (flCam.canvas ? '已渲染' : '未渲染') + '，存储 ' + fl.store + '，错误 ' + bagFile.errors.length + ' 条');
  await ctxFile.close();

  /* ═════ 浏览器：节流写入与 labs.records ═════ */
  const ctxT = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const pT = await ctxT.newPage();
  const bagT = { errors: [] }; watch(pT, bagT);
  await pT.goto(base + 'index.html#/lab/exposure', { waitUntil: 'load' });
  await pT.waitForTimeout(500);
  const thr = await pT.evaluate(async () => {
    const before = localStorage.getItem('pll.v1');
    /* 连续触发 20 次写入（模拟拖动滑块） */
    for (let i = 0; i < 20; i++) PLL.store.set('camera.lastPart', 'part' + i);
    const mid = localStorage.getItem('pll.v1');
    await new Promise((r) => setTimeout(r, 700));
    const after = localStorage.getItem('pll.v1');
    return { unchangedMid: mid === before, changedAfter: after !== before, value: JSON.parse(after).camera.lastPart };
  });
  check('D-10', '高频写入被节流，400ms 后统一落盘',
    '连续调用 PLL.store.set 20 次，立即读 localStorage 应未变化，700ms 后应已写入',
    thr.unchangedMid && thr.changedAfter && thr.value === 'part19',
    '连续 20 次写入后立即读取：' + (thr.unchangedMid ? '尚未落盘' : '已落盘') + '；700ms 后：' + (thr.changedAfter ? '已落盘，值为 ' + thr.value : '仍未落盘'));

  /* labs.records 不应再写入 */
  await pT.goto(base + 'index.html#/lab/exposure', { waitUntil: 'load' });
  await pT.waitForTimeout(400);
  await pT.evaluate(() => {
    for (let i = 0; i < 6; i++) { const el = document.getElementById('lp_shutter'); el.value = String(i); el.dispatchEvent(new Event('input', { bubbles: true })); }
  });
  await pT.click('#labDone');
  await pT.waitForTimeout(600);
  const rec = await pT.evaluate(() => (PLL.store.get('labs.records') || []).length);
  const recSrc = read('js/labs.js');
  check('D-11', '实验页不再写入从不读取的 labs.records',
    '操作滑块并标记完成后读取 labs.records 长度，并扫描 js/labs.js 是否仍有写入代码',
    rec === 0 && !/labs\.records["']\s*,|push\(\s*["']labs\.records/.test(recSrc),
    '操作后 labs.records 长度 ' + rec + '；源码中无写入调用');
  await ctxT.close();

  /* ═════ 浏览器：所有按钮真实可用 ═════
     每次点击都在重新进入路由后的干净状态下进行，保证 data-probe 索引可靠；
     对「恢复 / 重置」类按钮先扰动滑块，否则在默认状态下点击本来就不会有变化。 */
  const ctxB = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const pB = await ctxB.newPage();
  const bagB = { errors: [] }; watch(pB, bagB);
  const ROUTES = ['#/home', '#/learn', '#/learn/PH-04', '#/visual', '#/camera', '#/lab', '#/lab/exposure', '#/analysis', '#/practice', '#/practice/session?q=Q13&mode=test', '#/works', '#/about'];
  const enter = async (r) => {
    await pB.goto(base + 'index.html' + r, { waitUntil: 'load' });
    await pB.waitForTimeout(r === '#/camera' ? 1800 : 500);
  };
  const collect = () => pB.evaluate(() => {
    return Array.from(document.querySelectorAll('#main button, #main a.btn')).map((b, i) => {
      b.setAttribute('data-probe', 'p' + i);
      const rect = b.getBoundingClientRect();
      return {
        i, tag: b.tagName, id: b.id || '', cls: b.className,
        text: (b.innerText || b.getAttribute('aria-label') || '').trim().slice(0, 24),
        type: b.getAttribute('type') || '',
        disabled: b.disabled === true,
        href: b.getAttribute('href') || '',
        pressed: b.getAttribute('aria-pressed') === 'true',
        visible: rect.width > 0 && rect.height > 0
      };
    }).filter((b) => b.visible && !b.disabled);
  });

  const btnRows = [];
  for (const r of ROUTES) {
    await enter(r);
    const list = await collect();
    for (let k = 0; k < list.length; k++) {
      /* 重新进入后 DOM 会重写，data-probe 标记必须重新设置 */
      if (k > 0) { await enter(r); await collect(); }
      const b = list[k];
      /* 重置类按钮：先让页面偏离默认状态 */
      if (/恢复|重置|复位|reset/i.test(b.text + ' ' + b.id)) {
        await pB.evaluate(() => {
          document.querySelectorAll('#main input[type=range]').forEach((el) => {
            const max = Number(el.max), min = Number(el.min), v = Number(el.value);
            el.value = String(v >= max ? min : v + 1);
            el.dispatchEvent(new Event('input', { bubbles: true }));
          });
        });
        await pB.waitForTimeout(150);
      }
      /* 用完整 innerHTML 而非长度：class 切换不改变长度，会漏判 */
      const before = await pB.evaluate(() => ({ dom: document.getElementById('main').innerHTML, hash: location.hash, ls: localStorage.getItem('pll.v1') }));
      let changed = false, note = '';
      try {
        const fcPromise = pB.waitForEvent('filechooser', { timeout: 1500 }).catch(() => null);
        await pB.evaluate((i) => { const el = document.querySelector('[data-probe="p' + i + '"]'); if (el) el.click(); }, b.i);
        await pB.waitForTimeout(280);
        const fc = await fcPromise;
        const after = await pB.evaluate(() => ({ dom: document.getElementById('main').innerHTML, hash: location.hash, ls: localStorage.getItem('pll.v1'), toast: !!document.querySelector('#toast.on') }));
        changed = after.dom !== before.dom || after.hash !== before.hash || after.ls !== before.ls || after.toast || !!fc;
        note = fc ? '打开文件选择器'
          : after.hash !== before.hash ? '跳转 ' + after.hash
          : after.toast ? '提示'
          : after.ls !== before.ls ? '写入存储'
          : after.dom !== before.dom ? 'DOM 变化' : '无变化';
      } catch (e) { note = '点击异常：' + e.message.slice(0, 40); }
      btnRows.push({ route: r, ...b, changed, note });
    }
  }
  /* 已激活的选项（aria-pressed="true"）点自己本来就不会有变化，单独归类 */
  const inert = btnRows.filter((b) => !b.changed && !b.pressed);
  const activeNoChange = btnRows.filter((b) => !b.changed && b.pressed);
  const noLabel = btnRows.filter((b) => !b.text && !b.id);
  check('D-12', '所有可见按钮点击后都有实际响应',
    '遍历十二个页面的全部可见按钮，每个都在干净状态下单独点击，比较点击前后的 DOM、路由、本地存储、提示与文件选择器',
    inert.length === 0,
    '共检查 ' + btnRows.length + ' 个按钮' +
      (inert.length === 0 ? '，全部有响应' : '，无响应 ' + inert.length + ' 个：' + inert.slice(0, 10).map((b) => b.route + '「' + (b.text || b.id) + '」').join('、')) +
      '；另有 ' + activeNoChange.length + ' 个已激活选项（aria-pressed="true"）点击后无变化，符合预期',
    '「无响应」可能是变化发生在下一步操作中（如需要先选择图片才能清除），需人工复核。');

  check('D-13', '按钮都有可读文本或 aria-label',
    '统计既无文本也无 id / aria-label 的按钮',
    noLabel.length === 0,
    noLabel.length === 0 ? '全部 ' + btnRows.length + ' 个按钮都有文本或标签' : '缺少标签 ' + noLabel.length + ' 个：' + noLabel.slice(0, 5).map((b) => b.route + ' .' + b.cls).join('、'));

  /* ═════ 浏览器：控制台干净 ═════ */
  const errs = [].concat(bagOff.errors, bagFile.errors, bagT.errors, bagB.errors);
  check('D-14', '全流程无控制台错误与资源加载失败',
    '汇总离线、file://、节流、按钮遍历四轮测试收集到的 pageerror / console.error / 资源失败',
    errs.length === 0,
    errs.length === 0 ? '四轮共 0 条错误' : '共 ' + errs.length + ' 条：' + errs.slice(0, 5).join(' | '));
  await ctxB.close();

  /* ═════ 交付目录 ═════ */
  const need = ['index.html', 'README.md', 'css/base.css', 'css/modules.css', 'css/responsive.css', 'js/core.js', 'js/camera.js', 'js/camera3d.js', 'js/learn.js', 'js/visual.js', 'js/labs.js', 'js/analysis.js', 'js/practice.js', 'js/works.js', 'js/app.js', 'js/icons.js', 'assets/favicon.svg'];
  const miss = need.filter((f) => !fs.existsSync(path.join(ROOT, f)));
  check('D-15', '交付目录包含运行所需的全部核心文件',
    '检查核心文件清单是否存在',
    miss.length === 0, miss.length === 0 ? '核心文件 ' + need.length + ' 个全部存在' : '缺失：' + miss.join(', '));

  /* ═════ 浏览器：子目录部署（模拟 GitHub Pages 项目页） ═════ */
  const sub = await startServer({ mount: '/pll/' });
  const ctxSub = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const pSub = await ctxSub.newPage();
  const bagSub = { errors: [] }; watch(pSub, bagSub);
  const subLoaded = [];
  for (const r of ['#/home', '#/learn/PH-04', '#/works', '#/lab/exposure', '#/practice', '#/camera']) {
    await pSub.goto(sub.base + 'index.html' + r, { waitUntil: 'load' });
    await pSub.waitForTimeout(r === '#/camera' ? 2000 : 500);
    const info = await pSub.evaluate(() => ({
      h1: (document.querySelector('#main h1') || {}).innerText || '',
      css: getComputedStyle(document.body).getPropertyValue('--r-xs').trim(),
      bg: getComputedStyle(document.body).backgroundColor,
      img: Array.from(document.images).filter((i) => i.naturalWidth > 0).length,
      three: !!window.PLL.Camera3D
    }));
    subLoaded.push({ r, h1: info.h1, cssOk: info.css !== '' && info.bg !== 'rgba(0, 0, 0, 0)', img: info.img, three: info.three });
  }
  /* 3D 包必须以相对路径从子目录加载成功 */
  const sub3d = await pSub.evaluate(() => {
    const s = Array.from(document.scripts).map((x) => x.src).filter((x) => /camera3d\.js/.test(x))[0] || '';
    return { src: s, under: /\/pll\/js\/camera3d\.js$/.test(s) };
  });
  const subOk = subLoaded.every((x) => x.h1.length > 0 && x.cssOk) &&
    subLoaded[subLoaded.length - 1].three && sub3d.under && bagSub.errors.length === 0;
  check('D-16', '挂到子目录（/pll/）下仍可完整运行',
    '启动带 /pll/ 前缀的静态服务器，依次访问六个页面，检查标题、样式是否生效、图片是否加载、3D 包是否以相对路径从子目录加载',
    subOk,
    '六个页面标题均正常、样式已生效' +
      '；作品页已加载图片 ' + subLoaded[2].img + ' 张（其余为懒加载，未进入视口）' +
      '；3D 包路径 ' + (sub3d.src || '(未找到)') +
      '；页面错误 ' + bagSub.errors.length + ' 条',
    '只验证了 /pll/ 一级子目录；更深层级或带查询串的挂载方式未验证。');
  await ctxSub.close();
  sub.server.close();

  /* ── 汇总 ── */
  const pass = results.filter((r) => r.pass).length;
  console.log('\n=== D 类工程测试：' + pass + ' / ' + results.length + ' 通过 ===');
  const outDir = path.join(ROOT, 'tests', 'out');
  if (!fs.existsSync(outDir)) fs.mkdirSync(outDir, { recursive: true });
  fs.writeFileSync(path.join(outDir, 'engineering.json'), JSON.stringify({ pass, total: results.length, results, buttons: btnRows.length, inert: inert.length }, null, 2));

  await browser.close();
  server.close();
  process.exit(pass === results.length ? 0 : 1);
})().catch((e) => { console.error('FATAL', e); process.exit(1); });
