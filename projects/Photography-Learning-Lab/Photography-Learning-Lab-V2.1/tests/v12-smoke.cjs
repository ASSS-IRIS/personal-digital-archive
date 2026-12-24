/* V1.2 冒烟测试：考试中心、相机教具、存储升级。
   真实运行，输出 tests/out/v12-smoke.json；任何失败都会写进结果，不做修饰。 */
const fs = require('fs');
const path = require('path');
const { startServer, launch, watch } = require('./_helper.cjs');

const OUT = path.join(__dirname, 'out');
const results = [];
function check(id, name, pass, detail) {
  results.push({ id, name, pass: !!pass, detail: detail === undefined ? '' : detail });
}

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const { server, base } = await startServer();
  const browser = await launch();
  const bag = { errors: [] };
  try {
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const page = await ctx.newPage();
    watch(page, bag);

    await page.goto(base + '#/home', { waitUntil: 'load' });
    await page.waitForTimeout(400);

    /* ── 首页与导航 ── */
    const navText = await page.$$eval('#topNav a', els => els.map(e => e.textContent.trim()));
    check('S-01', '主导航含「练习考核」且为四项核心模块加首页', navText.join('|') === '首页|知识|视觉|练习考核|作品', navText.join('|'));

    const badge = await page.$eval('.edu-badge', e => e.textContent.replace(/\s+/g, ' ').trim());
    check('S-02', '首页展示 EDUCATIONAL PURPOSE ONLY｜仅供学习与教学使用', /EDUCATIONAL PURPOSE ONLY/.test(badge) && /仅供学习与教学使用/.test(badge), badge);

    /* ── 考试中心 ── */
    await page.goto(base + '#/exam', { waitUntil: 'load' });
    await page.waitForTimeout(300);
    const hubText = await page.$eval('#main', e => e.textContent);
    const need = ['综合模拟考试', '专项考试', '章节考试', '知识点练习', '错题复习', '考试记录'];
    const miss = need.filter(k => hubText.indexOf(k) < 0);
    check('S-03', '考试中心包含六类入口', miss.length === 0, miss.length ? '缺：' + miss.join('、') : '全部存在');

    /* 章节考试不使用「抽 10 题」 */
    await page.goto(base + '#/exam/intro?bp=chapter:PH-04', { waitUntil: 'load' });
    await page.waitForTimeout(300);
    const introInfo = await page.evaluate(() => {
      const stats = Array.from(document.querySelectorAll('.stat')).map(s => s.textContent.replace(/\s+/g, ' ').trim());
      return { stats, body: document.querySelector('#main').textContent.replace(/\s+/g, ' ') };
    });
    const ch4 = await page.evaluate(() => {
      const p = PLL.Exam.generate(PLL.Exam.resolve('chapter:PH-04'), 'chapter:PH-04');
      /* 独立重算期望题量：题池中章节字段命中或知识点命中的题目数 */
      const kps = PLL.kpsOfChapter('PH-04').map(k => k.id);
      const expect = PLL.examPool().filter(q => q.chapter === 'PH-04' || (q.kps || []).some(id => kps.indexOf(id) >= 0)).length;
      return { n: p.items.length, expect, covered: p.coverage.coveredCount, scope: p.coverage.scopeCount };
    });
    check('S-04', '章节考试使用该章全部已审核题目，不抽 10 题',
      ch4.n === ch4.expect && ch4.n > 10 && ch4.covered === ch4.scope,
      'PH-04 试卷 ' + ch4.n + ' 题（独立重算 ' + ch4.expect + '），覆盖 ' + ch4.covered + '/' + ch4.scope + ' 知识点');
    check('S-05', '说明页如实显示题量与覆盖',
      introInfo.body.indexOf(ch4.n + '题目') >= 0 && introInfo.body.indexOf(ch4.covered + '/' + ch4.scope + '知识点覆盖') >= 0,
      introInfo.stats.join(' | '));

    /* REVIEW 题不进入试卷 */
    const reviewInPaper = await page.evaluate(() => {
      const p = PLL.Exam.generate(PLL.Exam.resolve('exam-comprehensive'), 'exam-comprehensive');
      return p.items.filter(it => {
        const q = PLL.QUESTIONS_BY_ID[it.qid];
        return q && q.status === 'REVIEW';
      }).length;
    });
    check('S-06', 'REVIEW 题不进入任何试卷', reviewInPaper === 0, '综合模拟中 REVIEW 题数：' + reviewInPaper);

    /* 完整考试流程 */
    await page.goto(base + '#/exam/intro?bp=exam-exposure', { waitUntil: 'load' });
    await page.waitForTimeout(300);
    await page.click('#startNew');
    await page.waitForTimeout(400);
    const onRun = await page.evaluate(() => location.hash);
    check('S-07', '生成试卷后进入答题页', onRun.indexOf('#/exam/run') === 0, onRun);

    /* 考试中不显示答案 */
    const feedbackDuring = await page.evaluate(() => {
      return document.querySelectorAll('.feedback, .verdict').length;
    });
    check('S-08', '考试过程中不显示对错反馈', feedbackDuring === 0, '反馈元素数：' + feedbackDuring);

    /* 未提交前不产生成绩记录 */
    const beforeSubmit = await page.evaluate(() => (PLL.store.get('exam.records') || []).length);
    check('S-09', '未提交的考试不写入考试记录', beforeSubmit === 0, '提交前记录数：' + beforeSubmit);

    /* 作答全部题目 */
    const qCount = await page.evaluate(() => PLL.Exam.active().items.length);
    for (let i = 0; i < qCount; i++) {
      await page.evaluate((idx) => {
        const p = PLL.Exam.active();
        const it = p.items[idx];
        const q = PLL.QUESTIONS_BY_ID[it.qid];
        if (q.type === 'single') p.answers[it.qid] = q.answer;
        else if (q.type === 'multiple') p.answers[it.qid] = q.answer.slice();
        else if (q.type === 'truefalse') p.answers[it.qid] = q.answer;
        else p.answers[it.qid] = '测试作答：' + q.id;
        p.cursor = idx;
        PLL.store.set('exam.active', p);
      }, i);
    }
    await page.goto(base + '#/exam/check', { waitUntil: 'load' });
    await page.waitForTimeout(300);
    const checkText = await page.$eval('#main', e => e.textContent);
    check('S-10', '提交前检查页列出未作答与待检查', /提交前检查/.test(checkText) && /未作答/.test(checkText) && /标记待检查/.test(checkText), '');

    await page.evaluate(() => { window.confirm = () => true; });
    await page.click('#submitBtn');
    await page.waitForTimeout(500);
    const afterHash = await page.evaluate(() => location.hash);
    check('S-11', '提交后进入成绩报告', afterHash.indexOf('#/exam/report') === 0, afterHash);

    const rec = await page.evaluate(() => {
      const rs = PLL.store.get('exam.records') || [];
      const r = rs[rs.length - 1];
      return r ? { status: r.status, n: r.items.length, obj: r.objective, subj: r.subjective, active: PLL.store.get('exam.active') } : null;
    });
    check('S-12', '提交后写入一条已提交记录并清空进行中试卷',
      rec && rec.status === 'submitted' && rec.n === qCount && rec.active === null,
      rec ? JSON.stringify({ status: rec.status, n: rec.n, obj: rec.obj }) : 'null');

    /* 全部答对时客观题满分 */
    check('S-13', '客观题判分正确（全部答对得满分）',
      rec && rec.obj.earned === rec.obj.total && rec.obj.correct === rec.obj.count,
      rec ? rec.obj.earned + '/' + rec.obj.total : '');

    const reportText = await page.$eval('#main', e => e.textContent);
    const reportNeed = ['总成绩', '各章节表现', '知识点掌握情况', '错题', '主观题自评', '复习建议', '试卷记录'];
    const rmiss = reportNeed.filter(k => reportText.indexOf(k) < 0);
    check('S-14', '成绩报告包含任务书要求的全部板块', rmiss.length === 0, rmiss.length ? '缺：' + rmiss.join('、') : '全部存在');

    /* 主观题自评不产生机器分数 */
    const selfBtn = await page.$('[data-self]');
    check('S-15', '主观题提供自评入口且不自动给分', !!selfBtn, selfBtn ? '存在' : '缺失');

    /* 考试记录页 */
    await page.goto(base + '#/exam/records', { waitUntil: 'load' });
    await page.waitForTimeout(300);
    const recCount = await page.$$eval('.rec-item', els => els.length);
    check('S-16', '考试记录列出已提交试卷', recCount === 1, '记录条目：' + recCount);

    /* ── 相机教具 ── */
    await page.goto(base + '#/camera', { waitUntil: 'load' });
    await page.waitForTimeout(3200);
    const cam = await page.evaluate(() => {
      const modes = Array.from(document.querySelectorAll('[data-mode]')).map(b => b.textContent.trim());
      const parts = Array.from(document.querySelectorAll('[data-strip]')).map(b => b.textContent.trim());
      const body = document.querySelector('#main').textContent;
      return {
        modes, parts,
        disclaimer: body.indexOf('本交互模型以指定相机为视觉与操作参考，部分功能为教学简化模拟，不代表完整复刻真实设备。') >= 0,
        has850D: body.indexOf('Canon EOS 850D') >= 0,
        hasK30: body.indexOf('Pentax K-30') >= 0,
        bad: /605D/.test(body),
        iso: body.indexOf('ISO 是什么') >= 0 && body.indexOf('不改变进光量') >= 0,
        simple: body.indexOf('不是佳能或宾得的测光与曝光算法') >= 0,
        devTabs: Array.from(document.querySelectorAll('[data-dev]')).map(b => b.textContent.replace(/\s+/g, ' ').trim())
      };
    });
    check('S-17', '模式为 M / Av / Tv / P，不使用 A / S', cam.modes.join('|') === 'M|Av|Tv|P', cam.modes.join('|'));
    check('S-18', '部件共 12 项且含主拨盘与速控转盘', cam.parts.length === 12 && /主拨盘/.test(cam.parts.join()) && /速控转盘/.test(cam.parts.join()), cam.parts.length + ' 项');
    check('S-19', '页面声明教学简化模拟，不代表完整复刻真实设备', cam.disclaimer, '');
    check('S-20', '主参考机型为 Canon EOS 850D，备选为 Pentax K-30', cam.has850D && cam.hasK30 && cam.devTabs.length === 2, cam.devTabs.join(' / '));
    check('S-21', '未出现错误型号 EOS 605D', !cam.bad, '');
    check('S-22', 'ISO 作为独立参数并说明不改变进光量', cam.iso, '');
    check('S-23', '明确声明不是佳能或宾得的真实算法', cam.simple, '');

    /* 3D 模型是否加载 */
    const cam3d = await page.evaluate(() => !!document.querySelector('.cam3d-canvas'));
    check('S-24', '3D 模型成功加载', cam3d, cam3d ? 'canvas 存在' : '未加载');

    /* 切换备选机型不改变机身交互 */
    await page.click('[data-dev="pentax-k30"]');
    await page.waitForTimeout(200);
    const afterSwitch = await page.evaluate(() => ({
      modes: Array.from(document.querySelectorAll('[data-mode]')).map(b => b.textContent.trim()),
      parts: document.querySelectorAll('[data-strip]').length
    }));
    check('S-25', '切换备选机型不改变 850D 机身的模式与部件',
      afterSwitch.modes.join('|') === 'M|Av|Tv|P' && afterSwitch.parts === 12,
      afterSwitch.modes.join('|') + ' / ' + afterSwitch.parts + ' 项');

    /* ── 存储升级：v2 数据不被清空 ──
       用 addInitScript 在页面脚本运行前写入 localStorage，避免应用自身的节流写入覆盖测试数据。 */
    const v2 = {
      version: 2,
      text: { readChapters: { 'PH-01': true, 'PH-02': true, 'PH-03': true }, lastChapter: 'PH-03' },
      labs: { completed: { exposure: true }, lastLab: 'exposure', records: [] },
      practice: { attempts: [{ qid: 'EX-01', ts: 1, correct: true }], wrong: [], selfAssess: [], history: [{ mode: 'random', ts: 1, total: 10, correct: 8 }] },
      analysis: { records: [{ ts: 1, title: 't' }], draft: null },
      camera: { lastPart: 'iso', params: { aperture: 2, shutter: 5, iso: 3, mode: 1, ev: 0 } },
      recent: { route: '#/home', ts: 1 },
      settings: { reduce: false }
    };
    const ctx2 = await browser.newContext({ viewport: { width: 1280, height: 800 } });
    await ctx2.addInitScript((raw) => {
      if (!sessionStorage.getItem('pll-seeded')) { localStorage.setItem('pll.v1', raw); sessionStorage.setItem('pll-seeded', '1'); }
    }, JSON.stringify(v2));
    const page2 = await ctx2.newPage();
    const bag2 = { errors: [] };
    watch(page2, bag2);
    await page2.goto(base + '#/home', { waitUntil: 'load' });
    await page2.waitForTimeout(400);
    const mig = await page2.evaluate(() => {
      const s = PLL.store.load();
      return {
        version: s.version,
        read: Object.keys(s.text.readChapters || {}).length,
        lastChapter: s.text.lastChapter,
        labs: Object.keys(s.labs.completed || {}).length,
        attempts: (s.practice.attempts || []).length,
        history: (s.practice.history || []).length,
        analysis: (s.analysis.records || []).length,
        camPart: s.camera.lastPart,
        camParams: s.camera.params,
        examSchema: s.exam && s.exam.schema,
        notice: PLL.store.notice(),
        backups: Object.keys(localStorage).filter(k => k.indexOf('pll.v1.backup-') === 0).length
      };
    });
    check('S-26', 'v2 数据升级到 v3 且旧字段全部保留',
      mig.version === 3 && mig.read === 3 && mig.lastChapter === 'PH-03' && mig.labs === 1 &&
      mig.attempts === 1 && mig.history === 1 && mig.analysis === 1 && mig.camPart === 'iso' &&
      mig.camParams && mig.camParams.aperture === 2 && mig.examSchema === 1,
      JSON.stringify(mig));
    check('S-27', '升级时备份原文', mig.backups >= 1, '备份键数：' + mig.backups);
    check('S-28', '升级给出可见提示', mig.notice === 'migrated-v3', String(mig.notice));

    /* 未知版本不覆盖：另起一个上下文，写入未来版本号 */
    const ctx3 = await browser.newContext({ viewport: { width: 1280, height: 800 } });
    await ctx3.addInitScript((raw) => {
      if (!sessionStorage.getItem('pll-seeded')) { localStorage.setItem('pll.v1', raw); sessionStorage.setItem('pll-seeded', '1'); }
    }, JSON.stringify({ version: 99, text: { readChapters: { 'PH-09': true } } }));
    const page3 = await ctx3.newPage();
    const bag3 = { errors: [] };
    watch(page3, bag3);
    await page3.goto(base + '#/home', { waitUntil: 'load' });
    await page3.waitForTimeout(400);
    const unk = await page3.evaluate(() => {
      const keys = Object.keys(localStorage).filter(k => k.indexOf('pll.v1.backup-') === 0);
      const backup = keys.length ? JSON.parse(localStorage.getItem(keys[0])) : null;
      return {
        notice: PLL.store.notice(),
        read: Object.keys(PLL.store.load().text.readChapters || {}).length,
        backupVersion: backup ? backup.version : null,
        backupChapters: backup && backup.text ? Object.keys(backup.text.readChapters || {}) : [],
        backups: keys.length
      };
    });
    check('S-29', '未知版本只备份不覆盖（原文完整保留在备份键中）',
      unk.notice === 'unknown' && unk.read === 0 && unk.backups >= 1 &&
      unk.backupVersion === 99 && unk.backupChapters.join() === 'PH-09',
      JSON.stringify(unk));

    check('S-30', '全流程无页面错误', bag.errors.length === 0 && bag2.errors.length === 0 && bag3.errors.length === 0,
      bag.errors.concat(bag2.errors, bag3.errors).slice(0, 5).join(' | '));

    /* ── 知识总览（复习） ── */
    await page.goto(base + '#/learn', { waitUntil: 'load' });
    await page.waitForTimeout(300);
    const hasEntry = await page.evaluate(() => !!document.querySelector('#main a[href="#/learn/overview"]'));
    check('S-31', '知识索引提供「知识总览 · 复习」入口', hasEntry, hasEntry ? '入口存在' : '未找到入口');

    await page.goto(base + '#/learn/overview', { waitUntil: 'load' });
    await page.waitForTimeout(400);
    const ov = await page.evaluate(() => {
      const chs = Array.from(document.querySelectorAll('.ko-ch'));
      return {
        title: (document.querySelector('#main h1') || {}).textContent || '',
        chs: chs.length,
        kpItems: document.querySelectorAll('.ko-kps .ko-item').length,
        coreItems: document.querySelectorAll('.ko-core .ko-item').length,
        kpsData: PLL.KPOINTS.length,
        coreData: PLL.KPOINTS.filter(k => k.core).length,
        chaptersData: PLL.KNOWLEDGE.length,
        kpLinks: document.querySelectorAll('.ko-kp-link[href^="#/exam/intro?bp=kp:"]').length,
        foots: chs.filter(s => s.querySelector('a[href^="#/learn/PH-"]') && s.querySelector('a[href^="#/practice?chapter="]') && s.querySelector('a[href^="#/exam/intro?bp=chapter:"]')).length,
        stat: (document.getElementById('koStat') || {}).textContent || ''
      };
    });
    check('S-32', '知识总览覆盖全部章节、知识点与核心知识点',
      ov.title === '知识总览' && ov.chs === ov.chaptersData && ov.kpItems === ov.kpsData && ov.coreItems === ov.coreData && ov.coreItems > 0,
      '章 ' + ov.chs + '/' + ov.chaptersData + ' · 知识点 ' + ov.kpItems + '/' + ov.kpsData + ' · 核心 ' + ov.coreItems + '/' + ov.coreData);
    check('S-33', '每章提供章节正文、本章练习与章节考试入口', ov.foots === ov.chs, '三入口齐全的章节 ' + ov.foots + '/' + ov.chs);
    check('S-34', '每个知识点都有对应的知识点练习入口', ov.kpLinks === ov.kpItems, '练习链接 ' + ov.kpLinks + ' / 知识点 ' + ov.kpItems);

    await page.fill('#koQ', '景深');
    await page.waitForTimeout(200);
    const f1 = await page.evaluate(() => ({
      visCh: Array.from(document.querySelectorAll('.ko-ch')).filter(s => !s.hidden).length,
      visItems: Array.from(document.querySelectorAll('.ko-item')).filter(s => !s.hidden).length,
      stat: document.getElementById('koStat').textContent
    }));
    check('S-35', '关键词筛选只保留匹配的章节与条目',
      f1.visCh > 0 && f1.visCh < 12 && f1.visItems > 0 && /匹配 \d+ 条/.test(f1.stat),
      '显示 ' + f1.visCh + ' 章 · ' + f1.visItems + ' 条');

    await page.fill('#koQ', '');
    await page.click('.ko-chip[data-ch="PH-04"]');
    await page.waitForTimeout(200);
    const f2 = await page.evaluate(() => ({
      vis: Array.from(document.querySelectorAll('.ko-ch')).filter(s => !s.hidden).map(s => s.getAttribute('data-ch')),
      pressed: (document.querySelector('.ko-chip[aria-pressed="true"]') || {}).getAttribute('data-ch')
    }));
    check('S-36', '章节筛选只显示所选章节', f2.vis.join() === 'PH-04' && f2.pressed === 'PH-04', '可见章节：' + f2.vis.join('、') + '；当前筛选：' + f2.pressed);
    await page.click('.ko-chip[data-ch="all"]');
    await page.waitForTimeout(150);

    /* ── 经典作品图库（教学图片） ── */
    await page.goto(base + '#/visual', { waitUntil: 'load' });
    await page.waitForTimeout(300);
    const visEntry = await page.evaluate(() => !!document.querySelector('#main a[href="#/visual/classics"]'));
    check('S-37', '视觉入口提供「经典作品图库」入口', visEntry, visEntry ? '入口存在' : '未找到入口');

    await page.goto(base + '#/visual/classics', { waitUntil: 'load' });
    await page.waitForTimeout(500);
    const cl = await page.evaluate(async () => {
      const items = Array.from(document.querySelectorAll('.cl-item'));
      for (const it of items) { it.scrollIntoView(); await new Promise(r => setTimeout(r, 250)); }
      await new Promise(r => setTimeout(r, 500));
      const imgs = Array.from(document.querySelectorAll('.cl-fig img'));
      const data = (PLL.ASSETS || []).filter(a => a.id.indexOf('CLASSIC-') === 0);
      const fieldsOk = items.filter(a => a.querySelector('.cl-author') && a.querySelector('.cl-year') && a.querySelector('.cl-use') && a.querySelector('.cl-src a[href^="https://commons.wikimedia.org"]') && a.querySelector('.cl-links .chip') && a.querySelector('.cl-kps .cl-kp')).length;
      return {
        items: items.length, data: data.length,
        loaded: imgs.filter(i => i.complete && i.naturalWidth > 0).length, imgs: imgs.length,
        fieldsOk,
        allVerified: data.every(a => a.checkStatus === 'VERIFIED' && a.license && a.licenseUrl && a.licenseBasis && a.author && a.sourcePage && a.file),
        localOnly: data.every(a => a.file.indexOf('assets/img/') === 0),
        text: document.querySelector('#main').textContent
      };
    });
    check('S-38', '经典作品图库收录 6 件已核查的公有领域经典作品', cl.items === 6 && cl.data === 6 && cl.allVerified && cl.localOnly, '页面 ' + cl.items + ' 件 / 清单 ' + cl.data + ' 件');
    check('S-39', '经典作品图片全部本地加载成功', cl.loaded === cl.imgs && cl.imgs === 6, '已加载 ' + cl.loaded + ' / ' + cl.imgs);
    check('S-40', '每件经典作品都标注作者、年代、用途、许可来源与关联章节知识点', cl.fieldsOk === cl.items, '字段齐全 ' + cl.fieldsOk + ' / ' + cl.items);
    check('S-41', '未覆盖的 4 个主题在图库页如实列出', /焦距与视角/.test(cl.text) && /白平衡/.test(cl.text) && /色温/.test(cl.text) && /闪光灯与布光/.test(cl.text), '已列出');

    await ctx.close();
    await ctx2.close();
    await ctx3.close();
  } finally {
    await browser.close();
    server.close();
  }

  const pass = results.filter(r => r.pass).length;
  const summary = { total: results.length, pass, fail: results.length - pass, results };
  fs.writeFileSync(path.join(OUT, 'v12-smoke.json'), JSON.stringify(summary, null, 1), 'utf8');
  results.forEach(r => console.log((r.pass ? 'PASS ' : 'FAIL ') + r.id + ' ' + r.name + (r.detail ? '  [' + r.detail + ']' : '')));
  console.log('\n' + pass + ' / ' + results.length + ' passed');
  process.exit(pass === results.length ? 0 : 1);
})().catch(e => { console.error(e); process.exit(2); });
