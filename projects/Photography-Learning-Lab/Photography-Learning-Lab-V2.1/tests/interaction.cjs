/* C 类：交互与视觉测试
 * 方法：Playwright 在移动端（360/375/390/430）与桌面端（1280/1440/1920）视口下
 *       逐页检查溢出、遮挡、触控目标、装饰收敛，并导出截图供人工复核。
 * 运行：node tests/interaction.cjs
 */
const fs = require('fs');
const path = require('path');
const { startServer, launch, watch, ROOT } = require('./_helper.cjs');

const results = [];
function check(id, name, method, pass, detail, unverified) {
  results.push({ id, name, method, pass: !!pass, detail, unverified: unverified || '' });
  console.log((pass ? 'PASS ' : 'FAIL ') + id + ' ' + name + '  → ' + detail);
}

const MOBILE = [360, 375, 390, 430];
const DESKTOP = [1280, 1440, 1920];
const PAGES = [
  ['#/home', '首页'], ['#/learn', '知识索引'], ['#/learn/PH-04', '章节页'],
  ['#/visual', '视觉入口'], ['#/camera', '相机教具'], ['#/lab/exposure', '曝光实验'],
  ['#/analysis', '图片分析入口'], ['#/practice', '练习考核'],
  ['#/practice/session?q=Q13&mode=test', '练习答题页'], ['#/works', '作品赏析'],
  ['#/about', '关于'],
  ['#/visual/classics', '经典作品图库'],
  ['#/learn/overview', '知识总览'],
  ['#/exam', '考试中心'], ['#/exam/intro?bp=exam-exposure', '考试说明（专项）'],
  ['#/exam/intro?bp=chapter:PH-04', '考试说明（章节）'], ['#/exam/intro?bp=exam-comprehensive', '考试说明（综合）'],
  ['#/exam/records', '考试记录'], ['#/exam/wrong', '错题复习']
];
/* 答题页 / 提交前检查 / 成绩报告需要真实的进行中试卷与已提交记录，
   在每个视口的上下文里用应用自身的接口生成，不伪造数据。 */
async function seedExam(page) {
  return page.evaluate(() => {
    const bp = PLL.Exam.resolve('exam-exposure');
    const p1 = PLL.Exam.generate(bp, 'exam-exposure');
    p1.startedAt = Date.now() - 60000;
    p1.items.forEach((it, i) => {
      const q = PLL.QUESTIONS_BY_ID[it.qid];
      if (q.type === 'single') p1.answers[it.qid] = q.answer;
      else if (q.type === 'multiple') p1.answers[it.qid] = q.answer.slice();
      else if (q.type === 'truefalse') p1.answers[it.qid] = q.answer;
      else p1.answers[it.qid] = '测试作答';
    });
    const rec = PLL.Exam.submit(p1);
    const p2 = PLL.Exam.generate(PLL.Exam.resolve('exam-exposure'), 'exam-exposure');
    p2.startedAt = Date.now() - 30000;
    p2.flags[p2.items[0].qid] = true;
    PLL.store.set('exam.active', p2);
    PLL.store.flush();
    return rec.id;
  });
}
const IMG = path.join(ROOT, 'assets', 'works', 'pepper30.jpg');

const overflow = () => {
  const de = document.documentElement;
  const offenders = [];
  document.querySelectorAll('body *').forEach((el) => {
    const r = el.getBoundingClientRect();
    if (r.width > 0 && r.right > de.clientWidth + 1) offenders.push(el.className || el.tagName);
  });
  return { sw: de.scrollWidth, cw: de.clientWidth, offenders: offenders.slice(0, 4) };
};

(async () => {
  const { server, base } = await startServer();
  const browser = await launch();
  const shotDir = path.join(ROOT, 'tests', 'out', 'shots');
  if (!fs.existsSync(shotDir)) fs.mkdirSync(shotDir, { recursive: true });
  const allErrors = [];

  /* ═════ 横向溢出 ═════ */
  const overflowRows = [];
  for (const w of MOBILE.concat(DESKTOP)) {
    const mobile = w < 800;
    const ctx = await browser.newContext({
      viewport: { width: w, height: mobile ? 780 : 900 },
      isMobile: mobile, hasTouch: mobile, deviceScaleFactor: mobile ? 2 : 1
    });
    const page = await ctx.newPage();
    const bag = { errors: [] }; watch(page, bag);
    await page.goto(base + 'index.html#/home', { waitUntil: 'load' });
    await page.waitForTimeout(300);
    const rid = await seedExam(page);
    const pages = PAGES.concat([
      ['#/exam/run', '考试答题页'],
      ['#/exam/check', '提交前检查'],
      ['#/exam/report?rid=' + encodeURIComponent(rid), '成绩报告']
    ]);
    for (const [hash, label] of pages) {
      await page.goto(base + 'index.html' + hash, { waitUntil: 'load' });
      await page.waitForTimeout(380);
      const o = await page.evaluate(overflow);
      overflowRows.push({ w, label, ok: o.sw <= o.cw + 1, sw: o.sw, cw: o.cw, offenders: o.offenders });
    }
    allErrors.push(...bag.errors.map((e) => 'w' + w + ' ' + e));
    await ctx.close();
  }
  const bad = overflowRows.filter((r) => !r.ok);
  check('C-01', '七个视口 × 全部页面均无横向溢出',
    '在 360/375/390/430（移动）与 1280/1440/1920（桌面）下逐页比较 scrollWidth 与 clientWidth；考试答题页、提交前检查与成绩报告用应用自身接口生成真实试卷后测量',
    bad.length === 0,
    bad.length === 0
      ? '共检查 ' + overflowRows.length + ' 个「视口 × 页面」组合，全部无溢出'
      : '溢出 ' + bad.length + ' 处：' + bad.slice(0, 5).map((r) => r.w + 'px ' + r.label + ' (' + r.sw + '>' + r.cw + ' ' + r.offenders.join(',') + ')').join('；'));

  /* ═════ 移动端：底部导航不遮挡内容 ═════ */
  const ctxM = await browser.newContext({ viewport: { width: 390, height: 780 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
  const pm = await ctxM.newPage();
  const bagM = { errors: [] }; watch(pm, bagM);
  const gotoM = async (h, wait) => { await pm.goto(base + 'index.html' + h, { waitUntil: 'load' }); await pm.waitForTimeout(wait || 400); };

  const occlusion = [];
  for (const [hash, label] of PAGES) {
    await gotoM(hash);
    /* 懒加载图片会改变页面高度，反复滚到底直到稳定 */
    for (let i = 0; i < 4; i++) {
      await pm.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
      await pm.waitForTimeout(350);
    }
    const r = await pm.evaluate(() => {
      const tb = document.querySelector('.tabbar');
      const tbTop = tb ? tb.getBoundingClientRect().top : window.innerHeight;
      const foot = document.querySelector('.site-foot');
      const last = foot ? foot.querySelector('.foot-links') : null;
      const lastBottom = last ? last.getBoundingClientRect().bottom : 0;
      return { tbTop, lastBottom, hidden: lastBottom > tbTop + 1, tabVisible: tb ? getComputedStyle(tb).display !== 'none' : false, atBottom: Math.abs(window.scrollY + window.innerHeight - document.documentElement.scrollHeight) < 2 };
    });
    occlusion.push({ label, ...r });
  }
  const occluded = occlusion.filter((o) => o.tabVisible && o.hidden);
  const notBottom = occlusion.filter((o) => !o.atBottom);
  check('C-02', '移动端滚到底时底部导航不遮挡页脚内容',
    '390px 视口逐页反复滚到底直到页面高度稳定，比较页脚最后一行底部与底部导航顶部位置',
    occluded.length === 0 && notBottom.length === 0,
    occluded.length === 0 && notBottom.length === 0
      ? '十一页全部滚到底且无遮挡；页脚底边高出导航顶部 ' + Math.round(occlusion[0].tbTop - occlusion[0].lastBottom) + 'px（' + occlusion[0].label + '）'
      : '遮挡：' + occluded.map((o) => o.label + '(' + Math.round(o.lastBottom - o.tbTop) + 'px)').join('、') + '；未滚到底：' + notBottom.map((o) => o.label).join('、'));

  /* ═════ 移动端：相机部件反馈可见 ═════ */
  await gotoM('#/camera', 1600);
  const beforeSel = await pm.evaluate(() => {
    const p = document.getElementById('partPanel');
    const tb = document.querySelector('.tabbar');
    return { top: p.getBoundingClientRect().top, bottom: p.getBoundingClientRect().bottom, tbTop: tb.getBoundingClientRect().top, vh: window.innerHeight };
  });
  await pm.evaluate(() => { window.scrollTo(0, 0); });
  await pm.waitForTimeout(200);
  await pm.evaluate(() => document.querySelector('[data-strip="flash"]').click());
  await pm.waitForTimeout(900);
  const afterSel = await pm.evaluate(() => {
    const p = document.getElementById('partPanel');
    const tb = document.querySelector('.tabbar');
    const r = p.getBoundingClientRect();
    return { top: r.top, bottom: r.bottom, tbTop: tb.getBoundingClientRect().top, vh: window.innerHeight, title: p.querySelector('h2').textContent, visibleH: Math.min(r.bottom, tb.getBoundingClientRect().top) - Math.max(r.top, 0) };
  });
  check('C-03', '移动端点选相机部件后部件说明滚入可见区域',
    '390px 视口滚到顶部后点选「闪光灯」，等待滚动完成，检查部件面板可见高度',
    afterSel.title === '闪光灯' && afterSel.visibleH > 120,
    '面板标题「' + afterSel.title + '」，可见高度 ' + Math.round(afterSel.visibleH) + 'px（面板 top=' + Math.round(afterSel.top) + '，导航 top=' + Math.round(afterSel.tbTop) + '）');

  /* ═════ 移动端：图片可全屏查看 ═════ */
  await gotoM('#/analysis');
  await pm.setInputFiles('#anFile', IMG);
  await pm.waitForTimeout(1000);
  await pm.click('#anZoom');
  await pm.waitForTimeout(400);
  const lb = await pm.evaluate(() => {
    const el = document.getElementById('anLightbox');
    if (!el || el.hasAttribute('hidden')) return null;
    const r = el.getBoundingClientRect();
    const im = el.querySelector('img');
    return { w: r.width, h: r.height, vw: window.innerWidth, vh: window.innerHeight, imgW: im ? im.getBoundingClientRect().width : 0, scrollable: !!el.querySelector('.an-lb-scroll') };
  });
  check('C-04', '移动端可打开全屏大图并滚动查看局部',
    '390px 视口上传图片后点击「局部放大」，检查灯箱尺寸与图片宽度',
    lb && lb.w >= lb.vw - 2 && lb.h >= lb.vh - 2 && lb.imgW > 0 && lb.scrollable,
    lb ? '灯箱 ' + Math.round(lb.w) + '×' + Math.round(lb.h) + '（视口 ' + lb.vw + '×' + lb.vh + '），图片宽 ' + Math.round(lb.imgW) + 'px，可滚动=' + lb.scrollable : '灯箱未打开');
  await pm.keyboard.press('Escape');
  await pm.waitForTimeout(200);

  /* ═════ 触控目标 ═════ */
  await gotoM('#/practice/session?q=Q13&mode=test');
  const coarse = await pm.evaluate(() => matchMedia('(pointer:coarse)').matches);
  const touch = await pm.evaluate(() => {
    const sel = ['.btn', '.opt', '.tabbar a', '.chip', '[data-strip]', '.an-opts button', '.mode-row button'];
    const out = [];
    sel.forEach((s) => {
      document.querySelectorAll(s).forEach((el) => {
        const r = el.getBoundingClientRect();
        if (r.width > 0 && r.height > 0) out.push({ sel: s, h: Math.round(r.height), w: Math.round(r.width) });
      });
    });
    return out;
  });
  const small = touch.filter((t) => t.h < 40);
  check('C-05', '移动端可点击目标高度不小于 40px',
    '390px 触控视口下测量按钮、选项、导航、部件条等元素的渲染高度',
    coarse && small.length === 0,
    'pointer:coarse=' + coarse + '；测量 ' + touch.length + ' 个元素，低于 40px 的 ' + small.length + ' 个' +
      (small.length ? '（' + small.slice(0, 4).map((s) => s.sel + ' ' + s.h + 'px').join('、') + '）' : ''));

  /* ═════ 视觉收敛 ═════ */
  await ctxM.close();
  const ctxD = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const pd = await ctxD.newPage();
  const bagD = { errors: [] }; watch(pd, bagD);
  const gotoD = async (h, wait) => { await pd.goto(base + 'index.html' + h, { waitUntil: 'load' }); await pd.waitForTimeout(wait || 400); };

  await gotoD('#/home');
  const deco = await pd.evaluate(() => {
    const all = Array.from(document.querySelectorAll('#main *'));
    let maxR = 0, maxEl = '', shadows = 0;
    const anims = [];
    const cardSel = '.panel,.surface,.card,.q-card,.feedback,.vis-track,.an-drop,.work,.ch-item,.lab-panel,.part-panel,.cam-params';
    let cardMaxR = 0, cardMaxEl = '';
    all.forEach((el) => {
      const cs = getComputedStyle(el);
      const r = parseFloat(cs.borderTopLeftRadius) || 0;
      if (r > maxR) { maxR = r; maxEl = el.className || el.tagName; }
      if (el.matches(cardSel) && r > cardMaxR) { cardMaxR = r; cardMaxEl = el.className || el.tagName; }
      if (cs.boxShadow && cs.boxShadow !== 'none') shadows++;
      if (cs.animationName && cs.animationName !== 'none') {
        anims.push({ el: el.className || el.tagName, name: cs.animationName, dur: cs.animationDuration, delay: cs.animationDelay, tf: cs.transform });
      }
    });
    /* 读取 keyframes 定义，判断是否含位移（错峰上浮的典型特征） */
    const kf = {};
    try {
      for (const sheet of document.styleSheets) {
        let rules; try { rules = sheet.cssRules; } catch (e) { continue; }
        for (const rule of rules) {
          if (rule.type === CSSRule.KEYFRAMES_RULE) {
            kf[rule.name] = Array.from(rule.cssRules).map((k) => k.cssText).join(' ');
          }
        }
      }
    } catch (e) { /* 忽略 */ }
    return {
      total: all.length, maxR, maxEl, cardMaxR, cardMaxEl, shadows, anims, kf,
      vars: {
        paper: getComputedStyle(document.documentElement).getPropertyValue('--paper').trim(),
        yellow: getComputedStyle(document.documentElement).getPropertyValue('--yellow').trim(),
        ink: getComputedStyle(document.documentElement).getPropertyValue('--ink').trim(),
        rLg: getComputedStyle(document.documentElement).getPropertyValue('--r-lg').trim()
      }
    };
  });
  check('C-06', '卡片类容器圆角不超过 20px',
    '遍历首页所有元素，统计卡片类选择器的最大 border-radius',
    deco.cardMaxR <= 20,
    '卡片最大圆角 ' + deco.cardMaxR + 'px' + (deco.cardMaxEl ? '（' + String(deco.cardMaxEl).slice(0, 30) + '）' : '（首页没有卡片类容器）') + '；全页最大圆角 ' + deco.maxR + 'px（' + String(deco.maxEl).slice(0, 30) + '，按钮与胶囊标签使用 --r-pill）');

  check('C-07', '阴影只用于需要浮起语义的对象',
    '统计首页使用 box-shadow 的元素数量占全部元素的比例',
    deco.shadows <= Math.max(3, deco.total * 0.02),
    '共 ' + deco.total + ' 个元素，使用阴影 ' + deco.shadows + ' 个（' + (deco.shadows / deco.total * 100).toFixed(1) + '%）');

  /* 错峰动画的典型特征：多个元素带不同 animation-delay，或 keyframes 含 transform 位移 */
  const delays = new Set(deco.anims.map((a) => a.delay));
  const withTranslate = deco.anims.filter((a) => /translate|matrix|scale/.test(deco.kf[a.name] || ''));
  const staggered = deco.anims.length > 1 && delays.size > 1;
  check('C-08', '无全局错峰上浮动画',
    '读取首页全部 animation 的名称、时长、延迟与 keyframes 定义，检查是否存在多个不同延迟或含位移的入场动画',
    !staggered && withTranslate.length === 0,
    '首页运行动画 ' + deco.anims.length + ' 个：' + (deco.anims.map((a) => a.name + ' ' + a.dur + '（' + String(a.el).slice(0, 24) + '）').join('、') || '无') +
      '；不同延迟数 ' + delays.size + '，含位移的 ' + withTranslate.length + ' 个',
    '保留的 page-in 为 140ms 整体淡入，不含位移与错峰；是否需要完全移除属于设计取舍，未在本项中断言。');

  check('C-09', '已确认的色彩方案未被改动',
    '读取 CSS 变量 --paper / --yellow / --ink',
    deco.vars.paper === '#f5f5f3' && deco.vars.yellow === '#ffef00' && deco.vars.ink === '#171819',
    '--paper=' + deco.vars.paper + '，--yellow=' + deco.vars.yellow + '，--ink=' + deco.vars.ink + '，--r-lg=' + deco.vars.rLg);

  /* ═════ 页面布局差异化 ═════ */
  const layouts = {};
  for (const [hash, label] of [['#/home', '首页'], ['#/learn/PH-04', '章节'], ['#/lab/exposure', '实验'], ['#/camera', '相机'], ['#/practice/session?q=Q13&mode=test', '答题'], ['#/works', '作品']]) {
    await gotoD(hash, 500);
    layouts[label] = await pd.evaluate(() => {
      const m = document.getElementById('main');
      const sig = Array.from(m.querySelectorAll(':scope > .page > *')).map((e) => e.className.split(' ')[0]).slice(0, 6).join('>');
      const grid = Array.from(m.querySelectorAll('*')).filter((e) => getComputedStyle(e).display === 'grid').length;
      return { sig, grid, h1: (m.querySelector('h1') || {}).innerText || '' };
    });
  }
  const sigs = Object.values(layouts).map((l) => l.sig);
  const uniq = new Set(sigs).size;
  check('C-10', '不同页面使用不同布局结构',
    '读取六个页面顶层容器类名序列，比较是否互不相同',
    uniq === sigs.length,
    Object.entries(layouts).map(([k, v]) => k + '：' + v.sig.slice(0, 46)).join(' ｜ '));

  /* ═════ 动效偏好 ═════ */
  const ctxR = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });
  const pr = await ctxR.newPage();
  await pr.goto(base + 'index.html#/home', { waitUntil: 'load' });
  await pr.waitForTimeout(300);
  const rm = await pr.evaluate(() => {
    const anims = Array.from(document.querySelectorAll('#main *')).map((e) => getComputedStyle(e)).filter((c) => c.animationName && c.animationName !== 'none');
    const durs = anims.map((c) => c.animationDuration);
    const trans = Array.from(document.querySelectorAll('#main *')).map((e) => getComputedStyle(e)).filter((c) => c.transitionDuration && c.transitionDuration !== '0s').map((c) => c.transitionDuration);
    return {
      attr: document.documentElement.getAttribute('data-motion'),
      match: matchMedia('(prefers-reduced-motion: reduce)').matches,
      animDurs: durs, transDurs: trans
    };
  });
  const toMs = (s) => parseFloat(s) * (s.indexOf('ms') >= 0 ? 1 : 1000);
  const maxAnim = Math.max(0, ...rm.animDurs.map(toMs));
  const maxTrans = Math.max(0, ...rm.transDurs.map(toMs));
  check('C-11', '系统开启「减少动态效果」时动画与过渡时长被压到不可见',
    '以 reducedMotion:reduce 启动浏览器，读取所有 animation-duration 与 transition-duration',
    rm.match && maxAnim <= 1 && maxTrans <= 1,
    'prefers-reduced-motion=' + rm.match + '；最长动画时长 ' + maxAnim + 'ms，最长过渡时长 ' + maxTrans + 'ms（CSS 兜底规则为 .01ms）');
  await ctxR.close();

  /* ═════ 截图导出（供人工复核） ═════
     相机页含 WebGL，headless 下首帧合成较慢，需额外等待，否则会截到未完成的过渡帧 */
  const waitFor = async (pg, hash, label) => {
    await pg.goto(base + 'index.html' + hash, { waitUntil: 'load' });
    await pg.waitForTimeout(/camera/.test(hash) ? 3200 : 900);
  };
  const shots = [];
  for (const [hash, label] of PAGES) {
    await waitFor(pd, hash, label);
    const f = path.join(shotDir, 'desk_' + label + '.png');
    await pd.screenshot({ path: f, fullPage: false });
    shots.push(path.basename(f));
  }
  const ctxS = await browser.newContext({ viewport: { width: 390, height: 780 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
  const ps = await ctxS.newPage();
  for (const [hash, label] of PAGES) {
    await waitFor(ps, hash, label);
    const f = path.join(shotDir, 'mob_' + label + '.png');
    await ps.screenshot({ path: f, fullPage: false });
    shots.push(path.basename(f));
  }
  await ctxS.close();
  check('C-12', '导出桌面与移动端截图供人工复核',
    '在 1440 与 390 两个视口逐页截图',
    shots.length === PAGES.length * 2,
    '共 ' + shots.length + ' 张，存于 tests/out/shots/（desktop ' + PAGES.length + ' / mobile ' + PAGES.length + '）',
    '配色对比度、字体层级、间距节奏等纯审美判断无法自动断言，需人工查看截图。');

  allErrors.push(...bagM.errors, ...bagD.errors);
  await ctxD.close();
  await ctxM.close().catch(() => {});

  /* ── 汇总 ── */
  const pass = results.filter((r) => r.pass).length;
  console.log('\n=== C 类交互与视觉：' + pass + ' / ' + results.length + ' 通过 ===');
  if (allErrors.length) { console.log('页面错误：'); console.log(allErrors.slice(0, 20).join('\n')); }
  const outDir = path.join(ROOT, 'tests', 'out');
  fs.writeFileSync(path.join(outDir, 'interaction.json'), JSON.stringify({ pass, total: results.length, pageErrors: allErrors, results }, null, 2));

  await browser.close();
  server.close();
  process.exit(pass === results.length && !allErrors.length ? 0 : 1);
})().catch((e) => { console.error('FATAL', e); process.exit(1); });
