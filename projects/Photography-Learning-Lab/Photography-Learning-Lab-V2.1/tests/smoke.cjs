/* 冒烟测试：遍历全部路由，收集错误，确认关键节点渲染 */
const { startServer, launch, watch } = require('./_helper.cjs');

const ROUTES = [
  ['#/home', '首页'],
  ['#/learn', '知识索引'],
  ['#/learn/PH-04', '章节页'],
  ['#/learn/PH-10', '章节页 PH-10'],
  ['#/visual', '视觉学习总入口'],
  ['#/camera', '相机教具'],
  ['#/lab', '实验索引'],
  ['#/lab/exposure', '曝光实验'],
  ['#/analysis', '图片分析入口'],
  ['#/practice', '练习中心'],
  ['#/works', '作品赏析'],
  ['#/works/pepper', '作品详情'],
  ['#/works/steerage', '作品详情 2'],
  ['#/about', '关于']
];

(async () => {
  const { server, base } = await startServer();
  const browser = await launch();
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  const bag = { errors: [] };
  watch(page, bag);

  const rows = [];
  for (const [hash, label] of ROUTES) {
    const before = bag.errors.length;
    await page.goto(base + 'index.html' + hash, { waitUntil: 'load' });
    await page.waitForTimeout(700);
    const info = await page.evaluate(() => {
      const main = document.querySelector('#view') || document.querySelector('main');
      const txt = main ? main.innerText : '';
      return {
        len: txt.length,
        head: (main && main.querySelector('h1') ? main.querySelector('h1').innerText : '').slice(0, 40),
        nodes: main ? main.querySelectorAll('*').length : 0,
        overflowX: document.documentElement.scrollWidth - document.documentElement.clientWidth
      };
    });
    const errs = bag.errors.slice(before);
    rows.push({ label, hash, ...info, errs: errs.length, firstErr: errs[0] || '' });
  }

  console.log('route'.padEnd(26), 'len'.padStart(6), 'nodes'.padStart(6), 'ovf'.padStart(4), 'err', ' h1');
  for (const r of rows) {
    console.log(r.hash.padEnd(26), String(r.len).padStart(6), String(r.nodes).padStart(6), String(r.overflowX).padStart(4), String(r.errs).padStart(3), ' ', r.head, r.firstErr ? '  !! ' + r.firstErr.slice(0, 120) : '');
  }
  console.log('\n--- all errors ---');
  console.log(bag.errors.length ? bag.errors.join('\n') : '(none)');

  await browser.close();
  server.close();
})().catch((e) => { console.error('FATAL', e); process.exit(1); });
