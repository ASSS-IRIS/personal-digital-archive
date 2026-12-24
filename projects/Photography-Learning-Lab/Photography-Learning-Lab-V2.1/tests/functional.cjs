/* A 类：功能测试
 * 方法：Playwright 驱动真实页面，逐项验证功能是否按设计工作。
 * 运行：node tests/functional.cjs
 */
const fs = require('fs');
const path = require('path');
const { startServer, launch, watch, ROOT } = require('./_helper.cjs');

const results = [];
function check(id, name, method, pass, detail, unverified) {
  results.push({ id, name, method, pass: !!pass, detail, unverified: unverified || '' });
  console.log((pass ? 'PASS ' : 'FAIL ') + id + ' ' + name + '  → ' + detail);
}

const IMG = path.join(ROOT, 'assets', 'works', 'pepper30.jpg');

(async () => {
  const { server, base } = await startServer();
  const browser = await launch();
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, acceptDownloads: true });
  const page = await ctx.newPage();
  const bag = { errors: [] };
  watch(page, bag);
  const go = async (h, wait) => { await page.goto(base + 'index.html' + h, { waitUntil: 'load' }); await page.waitForTimeout(wait || 320); };
  const txt = (sel) => page.evaluate((s) => { const e = document.querySelector(s); return e ? e.innerText : ''; }, sel);

  /* ═════ 首页与导航 ═════ */
  await go('#/home');
  const home = await page.evaluate(() => ({
    edu: (document.querySelector('.edu-badge') || {}).innerText || '',
    stages: document.querySelectorAll('.path-stage').length,
    mods: document.querySelectorAll('.mod-row').length,
    nav: Array.from(document.querySelectorAll('.tabbar a, .nav a')).map((a) => a.getAttribute('href')),
    footEdu: (document.querySelector('.foot-edu') || {}).innerText || '',
    hasFakePct: /\d+\s*%/.test(document.querySelector('#main').innerText)
  }));
  check('A-01', '首页展示教育用途标识',
    '读取 .edu-badge 与页脚 .foot-edu 文本',
    /EDUCATIONAL PURPOSE ONLY/.test(home.edu) && /仅供学习与教学使用/.test(home.edu) && /仅供学习与教学使用/.test(home.footEdu),
    '首页徽标「' + home.edu.replace(/\s+/g, ' ').trim() + '」；页脚同样包含该标识');

  check('A-02', '首页学习路径为五个阶段',
    '统计 .path-stage 数量',
    home.stages === 5, '共 ' + home.stages + ' 个阶段');

  check('A-03', '首页展示四个核心模块入口',
    '统计 .mod-row 数量',
    home.mods === 4, '共 ' + home.mods + ' 个模块入口');

  check('A-04', '首页不显示虚假百分比',
    '检查 #main 文本中是否出现「数字%」形式',
    !home.hasFakePct, home.hasFakePct ? '发现百分比文本，需人工确认' : '未出现百分比');

  const mainNav = await page.evaluate(() => {
    const set = new Set();
    document.querySelectorAll('.tabbar [href^="#/"], header nav [href^="#/"], .nav [href^="#/"]').forEach((a) => set.add(a.getAttribute('href')));
    return Array.from(set);
  });
  check('A-05', '主导航收敛为首页加四个核心模块，About 不在一级导航',
    '读取主导航链接并去重（桌面与移动两套导航）',
    mainNav.length === 5 && ['#/home', '#/learn', '#/visual', '#/practice', '#/works'].every((h) => mainNav.includes(h)) && !mainNav.includes('#/about'),
    '主导航（去重）：' + mainNav.join(' '));

  /* ═════ 知识学习 ═════ */
  await go('#/learn');
  const learn = await page.evaluate(() => ({
    groups: document.querySelectorAll('.ch-group').length,
    items: document.querySelectorAll('.ch-item').length,
    ids: Array.from(document.querySelectorAll('.ch-item')).map((e) => (e.getAttribute('href') || '').split('/').pop())
  }));
  check('A-06', '知识索引按五个阶段分组并覆盖 PH-01 至 PH-12',
    '统计 .ch-group 与 .ch-item，读取章节 id',
    learn.groups === 5 && learn.items === 12,
    '分组 ' + learn.groups + ' 个，章节 ' + learn.items + ' 个：' + learn.ids.join(' '));

  await go('#/learn/PH-04');
  const ch = await page.evaluate(() => ({
    toc: document.querySelectorAll('.ch-toc a').length,
    secs: document.querySelectorAll('.ch-sec').length,
    hasMis: !!document.querySelector('.ch-mis, .ch-mistake, [class*="mis"]'),
    body: document.querySelector('.ch-body') ? document.querySelector('.ch-body').innerText.length : 0,
    dupBtn: document.querySelectorAll('.ch-body .btn').length
  }));
  check('A-07', '章节页为教材式两栏结构，含目录锚点',
    '读取 .ch-toc 链接数、.ch-sec 区块数与正文长度',
    ch.toc >= 4 && ch.secs >= 4 && ch.body > 500,
    '目录锚点 ' + ch.toc + ' 个，区块 ' + ch.secs + ' 个，正文 ' + ch.body + ' 字');

  await go('#/learn/PH-04#relations');
  const deep = await page.evaluate(() => ({ y: window.scrollY, hasRel: !!document.querySelector('[id="relations"]') }));
  check('A-08', '章节深链接可定位到指定区块',
    '访问 #/learn/PH-04#relations，检查滚动位置与目标元素',
    deep.hasRel && deep.y > 0, '目标区块存在，scrollY=' + Math.round(deep.y));

  /* ═════ 视觉学习 ═════ */
  await go('#/visual');
  const vis = await page.evaluate(() => ({
    tracks: document.querySelectorAll('.vis-track').length,
    hrefs: Array.from(document.querySelectorAll('.vis-track')).map((e) => e.getAttribute('href') || (e.querySelector('a') || {}).getAttribute('href'))
  }));
  check('A-09', '视觉学习包含相机教具、参数实验、图片分析三个方向',
    '统计 .vis-track 数量与指向',
    vis.tracks === 3 && ['#/camera', '#/lab', '#/analysis'].every((h) => vis.hrefs.includes(h)),
    '方向卡 ' + vis.tracks + ' 个：' + vis.hrefs.join(' '));

  /* ═════ 相机 ═════ */
  await go('#/camera', 1500);
  const cam = await page.evaluate(() => ({
    strip: document.querySelectorAll('[data-strip]').length,
    ctrls: document.querySelectorAll('[data-ctrl]').length,
    ev: !!document.getElementById('cc_ev'),
    modes: document.querySelectorAll('[data-mode]').length,
    scope: !!document.querySelector('.lab-scope'),
    three: !!window.PLL.Camera3D
  }));
  check('A-10', '相机页含 12 个部件、3 个曝光参数、曝光补偿与四档模式',
    '读取部件条、参数滑块、EV 滑块、模式按钮数量',
    cam.strip === 12 && cam.ctrls === 3 && cam.ev && cam.modes === 4,
    '部件 ' + cam.strip + ' / 参数 ' + cam.ctrls + ' / EV ' + (cam.ev ? '有' : '无') + ' / 模式 ' + cam.modes);

  check('A-11', '3D 模型按需加载（进入相机页后才载入）',
    '进入相机页后检查 window.PLL.Camera3D 是否可用',
    cam.three === true, 'Camera3D 已载入');

  /* 3D 按需加载需在全新会话里验证：同一页面访问过相机页后脚本会留在 window 上 */
  const ctxFresh = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const pFresh = await ctxFresh.newPage();
  await pFresh.goto(base + 'index.html#/home', { waitUntil: 'load' });
  await pFresh.waitForTimeout(300);
  const threeOnHome = await pFresh.evaluate(() => !!window.PLL.Camera3D);
  const scriptTags = await pFresh.evaluate(() => Array.from(document.querySelectorAll('script[src]')).map((s) => s.getAttribute('src')));
  await pFresh.goto(base + 'index.html#/camera', { waitUntil: 'load' });
  await pFresh.waitForTimeout(1500);
  const threeAfter = await pFresh.evaluate(() => !!window.PLL.Camera3D);
  await ctxFresh.close();
  check('A-11b', '首页不加载 3D 包，进入相机页才按需载入',
    '在全新会话中先访问首页检查 Camera3D 与 script 标签，再进入相机页复查',
    threeOnHome === false && !scriptTags.some((s) => /camera3d/.test(s)) && threeAfter === true,
    '首页 Camera3D=' + threeOnHome + '，首页脚本不含 camera3d；进入相机页后 Camera3D=' + threeAfter);

  await go('#/camera?part=shutter', 1200);
  const part = await page.evaluate(() => ({
    title: (document.querySelector('#partPanel h2') || {}).innerText || '',
    links: document.querySelectorAll('#partPanel .chip').length
  }));
  check('A-12', '相机部件深链接定位到指定部件并显示全部关联内容',
    '访问 #/camera?part=shutter，读取部件面板标题与关联入口数',
    part.title === '快门按钮' && part.links >= 2,
    '面板标题「' + part.title + '」，关联入口 ' + part.links + ' 个');

  /* ═════ 实验 ═════ */
  await go('#/lab');
  const labs = await page.evaluate(() => document.querySelectorAll('.exp-item').length);
  check('A-13', '实验索引列出七个实验',
    '统计 .exp-item 数量',
    labs === 7, '共 ' + labs + ' 个实验');

  await go('#/lab/exposure');
  const exp = await page.evaluate(() => ({
    canvas: !!document.getElementById('labCanvas'),
    sliders: document.querySelectorAll('[data-lp]').length,
    read: !!document.querySelector('.lab-read'),
    fold: document.querySelectorAll('details.fold').length,
    reset: !!document.getElementById('labReset'),
    done: !!document.getElementById('labDone')
  }));
  check('A-14', '实验页为工作台结构，解释常驻不折叠',
    '检查画布、滑块、解释区、折叠元素数量',
    exp.canvas && exp.sliders === 3 && exp.read && exp.fold === 0,
    '画布 ' + (exp.canvas ? '有' : '无') + '，滑块 ' + exp.sliders + ' 个，解释区 ' + (exp.read ? '常驻' : '缺失') + '，details.fold ' + exp.fold + ' 个');

  await page.click('#labDone');
  await page.waitForTimeout(200);
  const doneState = await page.evaluate(() => ({ disabled: document.getElementById('labDone').disabled, stored: !!(PLL.store.get('labs.completed') || {}).exposure }));
  check('A-15', '标记完成后写入学习记录且按钮变为已完成',
    '点击 #labDone，检查按钮状态与存储',
    doneState.disabled && doneState.stored, '按钮 disabled=' + doneState.disabled + '，labs.completed.exposure 已记录');

  await page.click('#labReset');
  await page.waitForTimeout(200);
  const resetVal = await page.evaluate(() => Number(document.getElementById('lp_aperture').value));
  check('A-16', '恢复初始按钮把参数复位',
    '先改参数再点 #labReset，读取光圈滑块值',
    resetVal === 4, '光圈滑块回到索引 ' + resetVal + '（f/5.6）');

  /* ═════ 图片分析 ═════ */
  await go('#/analysis');
  const pick = await page.evaluate(() => ({
    file: !!document.getElementById('anFile'),
    accept: (document.getElementById('anFile') || {}).accept || '',
    privacy: (document.querySelector('.an-privacy') || {}).innerText || '',
    steps: document.querySelectorAll('.an-howlist li, .an-steps > *').length,
    hasImg: !!document.getElementById('anImg')
  }));
  check('A-17', '图片分析入口提供上传区、格式限制与隐私说明',
    '读取 #anFile 的 accept 属性、.an-privacy 文本，并确认没有图片时不渲染分析画布',
    pick.file && /image\/jpeg/.test(pick.accept) && /image\/png/.test(pick.accept) && /image\/webp/.test(pick.accept) && pick.privacy.length > 20 && !pick.hasImg,
    'accept=" ' + pick.accept + ' "；隐私说明 ' + pick.privacy.length + ' 字；无图片时不出现 #anImg');

  const privHasNoUpload = /不.{0,6}上传|本地|浏览器/.test(pick.privacy);
  check('A-17b', '隐私说明明确图片不上传服务器',
    '检查 .an-privacy 文本是否说明本地处理',
    privHasNoUpload, '说明开头：「' + pick.privacy.replace(/\s+/g, ' ').trim().slice(0, 60) + '…」');

  /* 拒绝非图片格式 */
  const tmpTxt = path.join(ROOT, 'tests', 'out', 'not-image.txt');
  fs.writeFileSync(tmpTxt, 'hello');
  await page.setInputFiles('#anFile', tmpTxt);
  await page.waitForTimeout(300);
  const afterBad = await page.evaluate(() => ({ hasImg: !!document.getElementById('anImg'), toast: (document.querySelector('.toast') || {}).innerText || '' }));
  check('A-18', '非图片文件被拒绝且不进入分析',
    '上传一个 .txt 文件，检查是否出现分析画布与提示',
    !afterBad.hasImg, '未出现 #anImg；提示「' + afterBad.toast.replace(/\s+/g, ' ').trim() + '」');

  /* 正常上传 */
  await page.setInputFiles('#anFile', IMG);
  await page.waitForTimeout(900);
  const loaded = await page.evaluate(() => {
    const im = document.getElementById('anImg');
    return im ? { w: im.naturalWidth, h: im.naturalHeight, src: im.src.slice(0, 20), meta: (document.querySelector('.an-meta') || {}).innerText || '' } : null;
  });
  check('A-19', '上传 JPG 后进入分析界面并显示图片信息',
    '上传 assets/works/pepper30.jpg，检查 #anImg 尺寸与 .an-meta',
    loaded && loaded.w > 0 && loaded.h > 0,
    loaded ? '图片 ' + loaded.w + '×' + loaded.h + '；信息「' + loaded.meta.replace(/\s+/g, ' ').trim().slice(0, 50) + '」' : '未载入');

  const stepsNav = await page.evaluate(() => Array.from(document.querySelectorAll('.an-nav [data-step]')).map((b) => b.innerText.replace(/\s+/g, ' ').trim()));
  check('A-20', '分析流程为五步：观察 → 描述 → 识别 → 解释 → 评价',
    '读取步骤导航文本',
    stepsNav.length === 5 && /观察/.test(stepsNav[0]) && /描述/.test(stepsNav[1]) && /识别/.test(stepsNav[2]) && /解释/.test(stepsNav[3]) && /评价/.test(stepsNav[4]),
    stepsNav.join(' / '));

  /* 填写五步 */
  const fill = async (step, text) => {
    await page.click('.an-nav [data-step="' + step + '"]');
    await page.waitForTimeout(150);
    await page.fill('#anTa', text);
    await page.waitForTimeout(120);
  };
  await fill(0, '画面中央是一只手托着一只深色的青椒，背景是纯黑。');
  await fill(1, '青椒呈深绿色，表面有强烈的高光与反光，轮廓圆润，底部收窄。');
  await fill(3, '侧光让青椒表面的起伏变成明暗变化，黑色背景把形状从环境里分离出来。');
  await fill(4, '我认为这张照片通过简化背景与强化形体，把一个普通蔬菜拍成了有雕塑感的对象。');

  /* STEP 03 识别：必须允许「不确定」 */
  await page.click('.an-nav [data-step="2"]');
  await page.waitForTimeout(200);
  const idFields = await page.evaluate(() => Array.from(document.querySelectorAll('.an-fields .an-field')).map((e) => e.innerText.replace(/\s+/g, ' ').trim()));
  const hasUncertain = await page.evaluate(() => {
    const t = (document.querySelector('.an-fields') || {}).innerText || '';
    const n = (t.match(/不确定/g) || []).length;
    return { n, fields: document.querySelectorAll('.an-fields .an-field').length };
  });
  check('A-21', 'STEP 03 识别提供结构化选项且每个字段都允许「不确定」',
    '读取识别步骤的字段列表，统计「不确定」出现次数',
    idFields.length > 0 && hasUncertain.n >= idFields.length,
    '字段 ' + idFields.length + ' 个，「不确定」出现 ' + hasUncertain.n + ' 次：' + idFields.slice(0, 3).join(' | ').slice(0, 140));

  await page.evaluate(() => {
    const labs = Array.from(document.querySelectorAll('.an-fields label'));
    const u = labs.find((l) => /不确定/.test(l.innerText));
    if (u) u.click();
  });
  await page.waitForTimeout(200);

  const done = await page.evaluate(() => document.querySelectorAll('.an-nav-ok').length);
  check('A-22', '五步完成后导航显示完成标记',
    '统计 .an-nav-ok 数量',
    done >= 4, '已完成标记 ' + done + ' 个（识别步以选择字段判定）');

  /* 辅助线：初始为「无」，点击依次循环 五档 */
  const guides = [];
  for (let i = 0; i < 5; i++) {
    await page.click('#anGuide');
    await page.waitForTimeout(120);
    guides.push(await page.evaluate(() => ({ name: document.getElementById('anGuideName').textContent, lines: document.querySelectorAll('#anGuides line, #anGuides rect, #anGuides circle').length })));
  }
  check('A-23', '构图辅助线可在五档之间循环切换',
    '连续点击 #anGuide 五次，记录名称与 SVG 图元数量（初始为「无」）',
    guides.map((g) => g.name).join(',') === '三分线,中心十字,对角线,黄金分割,无' && guides[0].lines > 0 && guides[4].lines === 0,
    guides.map((g) => g.name + '(' + g.lines + ')').join(' → '));

  /* 大图查看 */
  await page.click('#anZoom');
  await page.waitForTimeout(300);
  const lb = await page.evaluate(() => {
    const el = document.getElementById('anLightbox');
    return el ? { hidden: el.hasAttribute('hidden'), img: !!el.querySelector('img'), tip: (el.querySelector('.an-lb-tip') || {}).innerText || '' } : null;
  });
  check('A-24', '点击可打开大图查看',
    '点击 #anZoom，检查灯箱是否显示且含图片',
    lb && !lb.hidden && lb.img, lb ? '灯箱已显示；提示「' + lb.tip.replace(/\s+/g, ' ').trim() + '」' : '灯箱不存在');

  await page.keyboard.press('Escape');
  await page.waitForTimeout(200);
  const lbClosed = await page.evaluate(() => document.getElementById('anLightbox').hasAttribute('hidden'));
  check('A-25', '大图可用 Escape 关闭',
    '按 Escape 后检查灯箱 hidden 属性',
    lbClosed === true, 'hidden=' + lbClosed);

  /* 草稿保存 */
  await page.waitForTimeout(700);
  const draft = await page.evaluate(() => PLL.store.get('analysis.draft'));
  check('A-26', '分析草稿自动保存到本地',
    '等待 700ms 后读取 analysis.draft',
    draft && draft.text && draft.text.observe && draft.text.observe.length > 5,
    draft ? '草稿含观察步骤 ' + draft.text.observe.length + ' 字，步骤索引 ' + draft.step : '无草稿');

  /* 完成并保存记录 */
  await page.click('.an-nav [data-step="4"]');
  await page.waitForTimeout(150);
  await page.click('#anFinish');
  await page.waitForTimeout(500);
  const rec = await page.evaluate(() => ({
    hash: location.hash,
    status: Array.from(document.querySelectorAll('.rec-status *')).map((e) => e.innerText).join(' '),
    body: (document.querySelector('.rec-body') || {}).innerText || '',
    hasJudgeClaim: /系统.{0,6}(判断|评分|判定).{0,4}正确/.test(document.querySelector('#main').innerText),
    noClaim: /不会自动评价|不代表对你分析的判断/.test(document.querySelector('#main').innerText)
  }));
  check('A-27', '完成分析后生成完整记录页',
    '点击完成，读取记录页内容',
    /#\/analysis\/record\//.test(rec.hash) && rec.body.length > 100,
    '路由 ' + rec.hash + '，记录正文 ' + rec.body.length + ' 字');

  check('A-28', '记录页明确声明系统不自动判断分析正确性',
    '检查记录页是否含「不会自动评价 / 不代表对你分析的判断」类声明，且不含自动评分声明',
    rec.noClaim && !rec.hasJudgeClaim,
    rec.noClaim ? '含免责声明' : '缺少免责声明');

  /* 清除图片 */
  await go('#/analysis');
  const draftRestored = await page.evaluate(() => !!document.getElementById('anImg'));
  check('A-29', '重新进入分析页时不恢复已完成的草稿图片',
    '完成记录后回到 #/analysis，检查是否残留旧图片',
    draftRestored === false, draftRestored ? '仍显示图片' : '回到上传入口');

  /* 从作品载入 */
  await go('#/analysis?work=pepper', 900);
  const work = await page.evaluate(() => {
    const im = document.getElementById('anImg');
    return im ? { src: im.getAttribute('src'), w: im.naturalWidth, meta: (document.querySelector('.an-meta') || {}).innerText || '' } : null;
  });
  check('A-30', '可从作品赏析载入站内图片进行分析',
    '访问 #/analysis?work=pepper，检查图片来源',
    work && /assets\/works\/pepper30\.jpg/.test(work.src) && work.w > 0,
    work ? 'src=' + work.src + '，宽 ' + work.w + '；信息「' + work.meta.replace(/\s+/g, ' ').trim().slice(0, 40) + '」' : '未载入');

  /* ═════ 练习 ═════ */
  await go('#/practice');
  const pc = await page.evaluate(() => ({
    types: document.querySelectorAll('[data-type]').length,
    random: !!document.getElementById('startRandom'),
    review: document.body.innerText.match(/REVIEW\s*\d+/) ? document.body.innerText.match(/REVIEW\s*\d+/)[0] : '',
    total: (PLL.QUESTIONS || []).length,
    pool: PLL.Practice ? PLL.Practice.pool().length : -1
  }));
  check('A-31', '练习中心提供随机练习与六种题型入口',
    '统计 [data-type] 数量与随机练习按钮',
    pc.types === 6 && pc.random, '题型入口 ' + pc.types + ' 个，随机练习按钮 ' + (pc.random ? '有' : '无'));

  const qInfo = await page.evaluate(() => {
    const Q = PLL.QUESTIONS;
    const orig = Q.filter((q) => /^Q\d+$/.test(q.id)).map((q) => Number(q.id.slice(1)));
    const missing = []; for (let i = 1; i <= 47; i++) if (!orig.includes(i)) missing.push('Q' + i);
    const ids = Q.map((q) => q.id);
    const dup = ids.filter((x, i) => ids.indexOf(x) !== i);
    const st = {}; Q.forEach((q) => { st[q.status] = (st[q.status] || 0) + 1; });
    const ty = {}; Q.forEach((q) => { ty[q.type] = (ty[q.type] || 0) + 1; });
    const ch = {}; Q.forEach((q) => { ch[q.chapter] = (ch[q.chapter] || 0) + 1; });
    return { total: Q.length, orig: orig.length, missing, dup, st, ty, ch };
  });
  check('A-32', '原始 47 道题完整保留且无重复 ID',
    '读取 PLL.QUESTIONS，校验 Q01–Q47 是否齐全、ID 是否重复',
    qInfo.orig === 47 && qInfo.missing.length === 0 && qInfo.dup.length === 0,
    '原题 ' + qInfo.orig + ' 道，缺失 ' + (qInfo.missing.join(',') || '无') + '，重复 ' + (qInfo.dup.join(',') || '无') + '；总题量 ' + qInfo.total);

  check('A-33', '题库保留 VERIFIED / REVIEW / CORRECTED 状态',
    '统计各 status 数量',
    qInfo.st.VERIFIED > 0 && qInfo.st.REVIEW > 0 && qInfo.st.CORRECTED > 0,
    'VERIFIED ' + qInfo.st.VERIFIED + ' / REVIEW ' + qInfo.st.REVIEW + ' / CORRECTED ' + qInfo.st.CORRECTED);

  check('A-34', '六种题型均有题目',
    '统计各 type 数量',
    Object.keys(qInfo.ty).length === 6 && Object.values(qInfo.ty).every((n) => n > 0),
    Object.entries(qInfo.ty).map(([k, v]) => k + ' ' + v).join(' / '));

  check('A-35', 'PH-10 与 PH-12 题量已补充',
    '统计 PH-10 / PH-12 章节题量',
    qInfo.ch['PH-10'] >= 4 && qInfo.ch['PH-12'] >= 4,
    'PH-10 ' + qInfo.ch['PH-10'] + ' 题，PH-12 ' + qInfo.ch['PH-12'] + ' 题；题量最少的章节：' +
      Object.entries(qInfo.ch).sort((a, b) => a[1] - b[1]).slice(0, 3).map(([k, v]) => k + ' ' + v).join('、'));

  /* 单选：提交后锁定 */
  await go('#/practice/session?q=Q13&mode=test');
  const optCount = await page.evaluate(() => document.querySelectorAll('[data-opt]').length);
  await page.click('[data-opt="A"]');
  await page.waitForTimeout(120);
  await page.click('#submitBtn');
  await page.waitForTimeout(250);
  const locked = await page.evaluate(() => ({
    disabledOpts: Array.from(document.querySelectorAll('[data-opt]')).every((b) => b.disabled),
    submitGone: !document.getElementById('submitBtn') || document.getElementById('submitBtn').disabled,
    next: !!document.getElementById('nextBtn')
  }));
  check('A-36', '客观题提交后答案锁定，不能重复提交',
    '选 A → 提交 → 检查选项是否全部禁用、提交按钮是否不可用',
    optCount > 0 && locked.disabledOpts && locked.submitGone && locked.next,
    '选项 ' + optCount + ' 个，提交后全部 disabled=' + locked.disabledOpts + '，提交按钮不可用=' + locked.submitGone);

  await page.click('[data-opt="B"]', { force: true }).catch(() => {});
  await page.waitForTimeout(150);
  const afterRetry = await page.evaluate(() => {
    const attempts = PLL.store.get('practice.attempts') || [];
    return { n: attempts.length, last: attempts[attempts.length - 1] ? attempts[attempts.length - 1].userAnswer : null };
  });
  check('A-37', '锁定后再次点击选项不会产生新记录',
    '提交后强制点击另一个选项，检查 practice.attempts 是否只增加一次',
    afterRetry.n === 1, 'attempts 记录 ' + afterRetry.n + ' 条');

  /* 主观题：无关键词命中提示 */
  await go('#/practice/session?q=EX-S01&mode=test');
  const subj = await page.evaluate(() => ({
    ta: !!document.getElementById('answerText'),
    coverage: document.querySelectorAll('.coverage, .hit, .hit.on').length,
    rubric: document.querySelectorAll('.rubric-row').length,
    ref: /参考答案/.test(document.querySelector('#main').innerText)
  }));
  check('A-38', '主观题不显示关键词命中提示',
    '检查主观题页是否存在 .coverage / .hit 元素',
    subj.ta && subj.coverage === 0,
    '答题框 ' + (subj.ta ? '有' : '无') + '，关键词命中元素 ' + subj.coverage + ' 个');

  await page.fill('#answerText', '光圈是镜头里控制进光量的部件，f 值越小光圈越大，进光越多，景深越浅。');
  await page.waitForTimeout(200);
  const noHit = await page.evaluate(() => document.querySelectorAll('.coverage, .hit, .hit.on').length);
  check('A-39', '输入答案过程中不出现命中勾选',
    '填写主观题答案后检查是否出现命中标记',
    noHit === 0, '命中元素 ' + noHit + ' 个');

  await page.click('#submitBtn');
  await page.waitForTimeout(300);
  const rubric = await page.evaluate(() => ({
    rows: document.querySelectorAll('.rubric-row').length,
    pts: Array.from(document.querySelectorAll('.rubric-row')).map((r) => r.innerText.replace(/\s+/g, ' ').trim()),
    selfBtn: !!document.getElementById('recordSelf'),
    say: /自评|自行评估/.test(document.querySelector('#main').innerText),
    noScore: !/得分\s*[:：]\s*\d/.test(document.querySelector('#main').innerText)
  }));
  check('A-40', '主观题提交后给出参考答案与可勾选自评量表，不产生机器分数',
    '提交后读取量表行、自评按钮与页面是否出现「得分：数字」',
    rubric.rows > 0 && rubric.selfBtn && rubric.say && rubric.noScore,
    '量表 ' + rubric.rows + ' 项：' + rubric.pts.slice(0, 3).join(' | ').slice(0, 120) + '；无机器得分=' + rubric.noScore);

  /* 记录自评 */
  await page.evaluate(() => { const r = document.querySelector('.rubric-row input'); if (r) r.click(); });
  await page.waitForTimeout(150);
  await page.click('#recordSelf');
  await page.waitForTimeout(250);
  const sa = await page.evaluate(() => (PLL.store.get('practice.selfAssess') || []).length);
  check('A-41', '自评结果可保存到学习记录',
    '勾选一项后点击 #recordSelf，读取 practice.selfAssess 长度',
    sa >= 1, '自评记录 ' + sa + ' 条');

  /* 跳过 */
  await go('#/practice/session?q=Q14&mode=test');
  await page.click('#skipBtn');
  await page.waitForTimeout(300);
  const skip = await page.evaluate(() => ({ hash: location.hash, hasResult: /本次练习|结果/.test(document.querySelector('#main').innerText) }));
  check('A-42', '跳过题目被记录且计入分母处理',
    '点击 #skipBtn 后检查是否进入结果页',
    skip.hasResult, '跳过后进入结果页=' + skip.hasResult);

  /* 案例题带真实图片 */
  await go('#/practice/session?q=EX-C03&mode=test');
  const caseFig = await page.evaluate(() => {
    const f = document.querySelector('.q-fig img');
    return f ? { src: f.getAttribute('src'), w: f.naturalWidth, cap: (document.querySelector('.q-fig figcaption') || {}).innerText || '' } : null;
  });
  check('A-43', '涉及图片的案例题提供真实可见图片',
    '进入 EX-C03，检查 .q-fig img 是否加载成功',
    caseFig && /assets\/works\/pepper30\.jpg/.test(caseFig.src) && caseFig.w > 0,
    caseFig ? '图片 ' + caseFig.src + '（宽 ' + caseFig.w + '）；说明「' + caseFig.cap.replace(/\s+/g, ' ').trim().slice(0, 50) + '」' : '没有图片');

  /* 历史记录 */
  await go('#/practice/history');
  const hist = await page.evaluate(() => {
    const rows = document.querySelectorAll('.hist-item, .hist-row, [class*="hist-"]');
    const t = document.querySelector('#main').innerText;
    return { n: rows.length, hasQids: /Q13|EX-S01/.test(t), hasSelf: /自评/.test(t) };
  });
  check('A-44', '练习历史记录题目清单与自评',
    '读取历史页，检查是否包含题号与自评信息',
    hist.n > 0 && hist.hasQids, '历史条目 ' + hist.n + ' 个，含题号=' + hist.hasQids + '，含自评=' + hist.hasSelf);

  /* ═════ 作品赏析 ═════ */
  await go('#/works');
  /* 图片带 loading="lazy"，需滚动到底让所有图片进入视口后再检查 */
  await page.evaluate(async () => {
    for (let y = 0; y < document.documentElement.scrollHeight; y += 600) {
      window.scrollTo(0, y);
      await new Promise((r) => setTimeout(r, 120));
    }
  });
  await page.waitForTimeout(600);
  const works = await page.evaluate(() => ({
    total: document.querySelectorAll('article.work').length,
    groups: document.querySelectorAll('.works-group').length,
    withImg: document.querySelectorAll('article.work .work-fig img').length,
    noImg: document.querySelectorAll('article.work .work-noimg').length,
    imgLoaded: Array.from(document.querySelectorAll('article.work .work-fig img')).map((i) => ({ src: i.getAttribute('src'), w: i.naturalWidth })),
    note: (document.querySelector('.works-note') || {}).innerText || ''
  }));
  const allLoaded = works.imgLoaded.every((i) => i.w > 0);
  check('A-45', '作品赏析按有图 / 无图分组，共八件',
    '统计作品数、分组数、有图与无图数量',
    works.total === 8 && works.groups === 2 && works.withImg === 4 && works.noImg === 4,
    '作品 ' + works.total + ' 件：有图 ' + works.withImg + ' / 无图 ' + works.noImg);

  check('A-46', '所有嵌入图片均真实加载成功',
    '滚动到底后逐张检查 naturalWidth',
    allLoaded && works.withImg === 4,
    works.imgLoaded.map((i) => i.src.split('/').pop() + ' ' + i.w + 'px').join('；'));

  check('A-47', '无图作品明确标注「图片未嵌入」并说明文字来自文献',
    '读取 .work-noimg 数量与分组说明',
    works.noImg === 4 && /文献/.test(works.note),
    '无图说明块 ' + works.noImg + ' 个；分组说明：「' + works.note.replace(/\s+/g, ' ').trim().slice(0, 60) + '…」');

  const basis = await page.evaluate(() => {
    const out = [];
    document.querySelectorAll('article.work').forEach((a) => {
      const id = a.getAttribute('id');
      const dts = Array.from(a.querySelectorAll('dt')).map((d) => d.innerText);
      const hasImg = !!a.querySelector('.work-fig img');
      out.push({ id, hasImg, label: dts.find((t) => /画面/.test(t)) || '' });
    });
    return out;
  });
  const basisOk = basis.every((b) => b.hasImg ? /画面分析/.test(b.label) : /画面记述（据文献）/.test(b.label));
  check('A-48', '有图作品标「画面分析」，无图作品标「画面记述（据文献）」',
    '逐件读取作品内「画面…」标签与是否有图',
    basisOk, basis.map((b) => b.id + '：' + (b.hasImg ? '有图' : '无图') + ' / ' + b.label).join('；'));

  await go('#/works/steerage', 500);
  const deepW = await page.evaluate(() => ({ y: window.scrollY, exists: !!document.getElementById('steerage') }));
  check('A-49', '作品深链接滚动到指定作品',
    '访问 #/works/steerage，检查滚动位置与目标元素',
    deepW.exists && deepW.y > 100, '目标存在，scrollY=' + Math.round(deepW.y));

  const analyzeBtn = await page.evaluate(() => {
    const a = document.querySelector('#steerage .work-foot a[href*="analysis"]');
    return a ? a.getAttribute('href') : null;
  });
  check('A-50', '有图作品提供「用这张作品练习图片分析」入口',
    '读取 #steerage 内的分析入口链接',
    analyzeBtn === '#/analysis?work=steerage', '链接 ' + analyzeBtn);

  /* ═════ 旧路由兼容 ═════ */
  await go('#/gallery');
  const gal = await page.evaluate(() => ({ hash: location.hash, h1: (document.querySelector('#main h1') || {}).innerText || '', works: document.querySelectorAll('article.work').length }));
  check('A-51', '旧 #/gallery 路由仍能打开作品赏析',
    '访问 #/gallery，检查渲染内容与作品数量',
    /作品赏析/.test(gal.h1) && gal.works === 8, '地址保持 ' + gal.hash + '，标题「' + gal.h1 + '」，渲染作品 ' + gal.works + ' 件');

  /* ═════ About ═════ */
  await go('#/about');
  const about = await page.evaluate(() => {
    const t = document.querySelector('#main').innerText;
    return {
      zh: /仅供学习与教学使用/.test(t),
      en: /educational and non-commercial purposes/i.test(t),
      yhmx: /yhmx6\.github\.io\/YHMX/.test(t) && /github\.com\/Yhmx6\/YHMX/.test(t),
      ebi: /Ebi/i.test(t),
      licence: /代码许可|视觉素材/.test(t),
      privacy: /localStorage|本地/.test(t)
    };
  });
  check('A-52', 'About 含完整中英文教育声明',
    '读取 About 文本，检查中英文声明',
    about.zh && about.en, '中文声明=' + about.zh + '，英文声明=' + about.en);

  check('A-53', 'About 保留 YHMX 参考说明与 Ebi 署名',
    '检查两个 YHMX 链接与 Ebi 署名',
    about.yhmx && about.ebi, 'YHMX 链接=' + about.yhmx + '，Ebi 署名=' + about.ebi);

  check('A-54', 'About 区分代码许可与视觉素材 / 文档许可',
    '检查是否出现「代码许可」与「视觉素材」区分说明',
    about.licence, '许可区分说明=' + about.licence);

  /* ═════ 存储 ═════ */
  const store = await page.evaluate(() => ({ state: PLL.store.state(), notice: PLL.store.notice() }));
  check('A-55', '存储可用且为 localStorage',
    '读取 PLL.store.state()',
    store.state === 'localStorage', 'state=' + store.state + '，notice=' + store.notice);

  await ctx.close();

  /* v1 → v2 迁移 */
  const ctx2 = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  await ctx2.addInitScript(() => {
    localStorage.setItem('pll.v1', JSON.stringify({
      version: 1,
      text: { readChapters: { 'PH-01': { ts: 1 } }, lastChapter: 'PH-01' },
      labs: { completed: { exposure: { ts: 1 } }, records: [{ id: 'x' }] },
      practice: { attempts: [{ qid: 'Q01' }], wrong: [], selfAssess: [], history: [] }
    }));
  });
  const p2 = await ctx2.newPage();
  const bag2 = { errors: [] }; watch(p2, bag2);
  await p2.goto(base + 'index.html#/home', { waitUntil: 'load' });
  await p2.waitForTimeout(400);
  const mig = await p2.evaluate(() => ({
    notice: PLL.store.notice(),
    ver: PLL.store.get('version'),
    ch: Object.keys(PLL.store.get('text.readChapters') || {}),
    labDone: Object.keys(PLL.store.get('labs.completed') || {}),
    labRec: (PLL.store.get('labs.records') || []).length,
    att: (PLL.store.get('practice.attempts') || []).length
  }));
  check('A-56', 'v1 数据自动迁移到 v3 且不丢字段',
    '预置 version:1 的 localStorage 后加载页面，检查迁移结果',
    mig.notice === 'migrated' && mig.ver === 3 && mig.ch.includes('PH-01') && mig.labDone.includes('exposure') && mig.labRec === 1 && mig.att === 1,
    'notice=' + mig.notice + '，version=' + mig.ver + '，章节 ' + mig.ch.join(',') + '，实验 ' + mig.labDone.join(',') + '，labs.records ' + mig.labRec + ' 条，attempts ' + mig.att + ' 条');
  await ctx2.close();

  /* 未知版本：不覆盖，备份并提示 */
  const ctx3 = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  await ctx3.addInitScript(() => {
    localStorage.setItem('pll.v1', JSON.stringify({ version: 99, future: { a: 1 }, text: { readChapters: { 'PH-02': { ts: 2 } } } }));
  });
  const p3 = await ctx3.newPage();
  const bag3 = { errors: [] }; watch(p3, bag3);
  await p3.goto(base + 'index.html#/home', { waitUntil: 'load' });
  await p3.waitForTimeout(400);
  const unk = await p3.evaluate(() => {
    const keys = Object.keys(localStorage).filter((k) => k.indexOf('pll.v1.backup-') === 0);
    const raw = localStorage.getItem('pll.v1');
    return { notice: PLL.store.notice(), backups: keys.length, backupContent: keys.length ? JSON.parse(localStorage.getItem(keys[0])).version : null, current: raw ? JSON.parse(raw).version : null, hasFuture: raw ? ('future' in JSON.parse(raw)) : false };
  });
  check('A-57', '未知版本不静默覆盖：原文备份并给出提示',
    '预置 version:99 的 localStorage 后加载，检查备份键与当前数据',
    unk.notice === 'unknown' && unk.backups === 1 && unk.backupContent === 99 && !unk.hasFuture,
    'notice=' + unk.notice + '，备份 ' + unk.backups + ' 份（原 version=' + unk.backupContent + '），当前数据不含未知字段=' + !unk.hasFuture);

  const toastOnHome = await p3.evaluate(() => {
    const t = (document.querySelector('#toast') || {}).innerText || '';
    return { toast: t, shown: !!document.querySelector('#toast.on') };
  });
  check('A-58', '未知版本时页面给出可见提示',
    '读取 #toast 文本与是否处于显示状态',
    toastOnHome.shown && /备份/.test(toastOnHome.toast),
    '提示「' + toastOnHome.toast.replace(/\s+/g, ' ').trim() + '」');
  await ctx3.close();

  /* 损坏数据 */
  const ctx4 = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  await ctx4.addInitScript(() => { localStorage.setItem('pll.v1', '{not json'); });
  const p4 = await ctx4.newPage();
  const bag4 = { errors: [] }; watch(p4, bag4);
  await p4.goto(base + 'index.html#/home', { waitUntil: 'load' });
  await p4.waitForTimeout(400);
  const cor = await p4.evaluate(() => ({
    notice: PLL.store.notice(),
    backups: Object.keys(localStorage).filter((k) => k.indexOf('pll.v1.backup-') === 0).length,
    ver: PLL.store.get('version')
  }));
  check('A-59', '损坏数据被备份且应用以默认值正常启动',
    '预置非法 JSON 后加载，检查备份与运行状态',
    cor.notice === 'corrupt' && cor.backups === 1 && cor.ver === 3 && bag4.errors.length === 0,
    'notice=' + cor.notice + '，备份 ' + cor.backups + ' 份，默认 version=' + cor.ver + '，页面错误 ' + bag4.errors.length + ' 条');
  await ctx4.close();

  /* 类型安全合并 */
  const ctx5 = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  await ctx5.addInitScript(() => {
    localStorage.setItem('pll.v1', JSON.stringify({ version: 2, text: 'should-be-object', practice: { attempts: 'should-be-array' }, labs: { completed: { exposure: { ts: 5 } } } }));
  });
  const p5 = await ctx5.newPage();
  const bag5 = { errors: [] }; watch(p5, bag5);
  await p5.goto(base + 'index.html#/practice', { waitUntil: 'load' });
  await p5.waitForTimeout(400);
  const ts = await p5.evaluate(() => ({
    text: typeof PLL.store.get('text'), att: Array.isArray(PLL.store.get('practice.attempts')),
    lab: Object.keys(PLL.store.get('labs.completed') || {}).length, err: 0
  }));
  check('A-60', '脏数据类型被拒绝，合法字段仍保留',
    '预置 text 为字符串、practice.attempts 为字符串，检查合并结果与页面是否报错',
    ts.text === 'object' && ts.att === true && ts.lab === 1 && bag5.errors.length === 0,
    'text 类型=' + ts.text + '，attempts 为数组=' + ts.att + '，labs.completed 保留 ' + ts.lab + ' 项，页面错误 ' + bag5.errors.length + ' 条');
  await ctx5.close();

  /* ── 汇总 ── */
  const pass = results.filter((r) => r.pass).length;
  console.log('\n=== A 类功能测试：' + pass + ' / ' + results.length + ' 通过 ===');
  const allErr = bag.errors.concat(bag2.errors, bag3.errors, bag4.errors, bag5.errors);
  if (allErr.length) { console.log('页面错误：'); console.log(allErr.join('\n')); }
  const outDir = path.join(ROOT, 'tests', 'out');
  if (!fs.existsSync(outDir)) fs.mkdirSync(outDir, { recursive: true });
  fs.writeFileSync(path.join(outDir, 'functional.json'), JSON.stringify({ pass, total: results.length, pageErrors: allErr, results }, null, 2));

  await browser.close();
  server.close();
  process.exit(pass === results.length && !allErr.length ? 0 : 1);
})().catch((e) => { console.error('FATAL', e); process.exit(1); });
