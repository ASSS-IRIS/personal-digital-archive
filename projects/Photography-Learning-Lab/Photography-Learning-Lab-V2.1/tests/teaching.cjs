/* B 类：教学正确性测试
 * 方法：Playwright 驱动真实页面，用画布像素统计与纯函数断言验证物理方向。
 * 每项输出：方法 / 结果 / 是否通过 / 未验证部分。
 * 运行：node tests/teaching.cjs
 */
const fs = require('fs');
const path = require('path');
const { startServer, launch, watch, ROOT } = require('./_helper.cjs');

const results = [];
function check(id, name, method, pass, detail, unverified) {
  results.push({ id, name, method, pass: !!pass, detail, unverified: unverified || '' });
  console.log((pass ? 'PASS ' : 'FAIL ') + id + ' ' + name + '  → ' + detail);
}

/* ── 页面内测量工具 ──
   注意：模糊度量用「区域对比度标准差」而不是拉普拉斯能量。
   canvas filter 输出的 dithering 噪声会让拉普拉斯能量随模糊上升，方向相反。 */
const MEASURE = `
window.__m = {
  lum(cid, r){
    const c=document.getElementById(cid), x=c.getContext('2d');
    const R=r||[0,0,c.width,c.height];
    const d=x.getImageData(R[0],R[1],R[2],R[3]).data;
    let s=0; for(let i=0;i<d.length;i+=4) s+=0.2126*d[i]+0.7152*d[i+1]+0.0722*d[i+2];
    return s/(d.length/4);
  },
  /* 区域对比度标准差：越模糊越低 */
  contrast(cid, r){
    const c=document.getElementById(cid), x=c.getContext('2d');
    const d=x.getImageData(r[0],r[1],r[2],r[3]).data;
    const g=(i)=>0.2126*d[i]+0.7152*d[i+1]+0.0722*d[i+2];
    let s=0,n=0;
    for(let i=0;i<d.length;i+=4){s+=g(i);n++;}
    const mean=s/n;
    let s2=0; for(let i=0;i<d.length;i+=4){const v=g(i)-mean;s2+=v*v;}
    return Math.sqrt(s2/n);
  },
  /* 特定颜色像素的包围盒宽度（用于取景框 / 辅助线） */
  bboxW(cid, test){
    const c=document.getElementById(cid), x=c.getContext('2d');
    const d=x.getImageData(0,0,c.width,c.height).data;
    let minX=1e9,maxX=-1,minY=1e9,maxY=-1;
    for(let y=0;y<c.height;y++) for(let xx=0;xx<c.width;xx++){
      const i=(y*c.width+xx)*4;
      if(test(d[i],d[i+1],d[i+2])){ if(xx<minX)minX=xx; if(xx>maxX)maxX=xx; if(y<minY)minY=y; if(y>maxY)maxY=y; }
    }
    return {w:maxX-minX, h:maxY-minY, minX, maxX, minY, maxY};
  },
  /* 某一行的亮度剖面 */
  rowLum(cid, y, x0, x1){
    const c=document.getElementById(cid), x=c.getContext('2d');
    const d=x.getImageData(x0,y,x1-x0,1).data;
    const out=[]; for(let i=0;i<d.length;i+=4) out.push(0.2126*d[i]+0.7152*d[i+1]+0.0722*d[i+2]);
    return out;
  },
  rgbAt(cid, x0, y0, w, h){
    const c=document.getElementById(cid), x=c.getContext('2d');
    const d=x.getImageData(x0,y0,w,h).data;
    let r=0,g=0,b=0,n=d.length/4;
    for(let i=0;i<d.length;i+=4){r+=d[i];g+=d[i+1];b+=d[i+2];}
    return [r/n,g/n,b/n];
  },
  /* 地面阴影包围盒：统计 y>=y0 区间内明显暗于该行中位数的像素。
     排除左下角标签区域（exY 以下、exX 以左），它本身是深色底。 */
  shadowBox(cid, y0, exX, exY){
    const c=document.getElementById(cid), x=c.getContext('2d');
    const hh=c.height-y0;
    const d=x.getImageData(0,y0,c.width,hh).data;
    let minX=1e9,maxX=-1,n=0;
    for(let yy=0;yy<hh;yy++){
      const row=new Float64Array(c.width);
      for(let xx=0;xx<c.width;xx++){const i=(yy*c.width+xx)*4; row[xx]=0.2126*d[i]+0.7152*d[i+1]+0.0722*d[i+2];}
      const sorted=Array.from(row).sort((a,b)=>a-b), med=sorted[Math.floor(c.width/2)];
      for(let xx=0;xx<c.width;xx++){
        if(yy+y0>exY && xx<exX) continue;
        if(row[xx]<med-18){ n++; if(xx<minX)minX=xx; if(xx>maxX)maxX=xx; }
      }
    }
    return {n, minX, maxX, cx: n?(minX+maxX)/2:-1};
  }
};`;

async function setRange(page, id, val) {
  await page.evaluate(([i, v]) => {
    const el = document.getElementById(i);
    el.value = String(v);
    el.dispatchEvent(new Event('input', { bubbles: true }));
  }, [id, val]);
}
async function setLab(page, vals) {
  for (const k of Object.keys(vals)) await setRange(page, 'lp_' + k, vals[k]);
}
async function lum(page, cid, region) {
  return page.evaluate(([c, r]) => window.__m.lum(c, r), [cid, region || null]);
}
async function sharp(page, cid, region) {
  return page.evaluate(([c, r]) => window.__m.contrast(c, r), [cid, region || null]);
}

(async () => {
  const { server, base } = await startServer();
  const browser = await launch();
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  const bag = { errors: [] };
  watch(page, bag);
  const go = async (h) => { await page.goto(base + 'index.html' + h, { waitUntil: 'load' }); await page.waitForTimeout(350); await page.evaluate(MEASURE); };

  /* ═════ 曝光实验 ═════ */
  await go('#/lab/exposure');

  const L0 = await lum(page, 'labCanvas');
  await setLab(page, { aperture: 5 }); const La = await lum(page, 'labCanvas');
  await setLab(page, { aperture: 4 });
  await setLab(page, { shutter: 5 }); const Ls = await lum(page, 'labCanvas');
  await setLab(page, { shutter: 4 });
  await setLab(page, { iso: 2 }); const Li = await lum(page, 'labCanvas');
  await setLab(page, { iso: 1 });

  check('B-01', '光圈方向：f 值变大 → 画面变暗',
    '曝光实验页，把光圈滑块从 f/5.6(4) 调到 f/8(5)，统计整幅画布平均亮度',
    La < L0 - 3, 'f/5.6 亮度 ' + L0.toFixed(2) + ' → f/8 亮度 ' + La.toFixed(2) + '（变暗 ' + (L0 - La).toFixed(2) + '）');

  check('B-02', '快门方向：时间变长 → 画面变亮',
    '快门滑块从 1/60s(4) 调到 1/30s(5)，统计整幅画布平均亮度',
    Ls > L0 + 3, '1/60s 亮度 ' + L0.toFixed(2) + ' → 1/30s 亮度 ' + Ls.toFixed(2) + '（变亮 ' + (Ls - L0).toFixed(2) + '）');

  check('B-03', 'ISO 方向：感光度提高 → 画面变亮',
    'ISO 滑块从 100(1) 调到 200(2)，统计整幅画布平均亮度',
    Li > L0 + 3, 'ISO100 亮度 ' + L0.toFixed(2) + ' → ISO200 亮度 ' + Li.toFixed(2) + '（变亮 ' + (Li - L0).toFixed(2) + '）');

  /* 等效曝光：光圈开大 1 档 + 快门加快 1 档 = 基准 */
  await setLab(page, { aperture: 3, shutter: 3, iso: 1 });
  const Leq = await lum(page, 'labCanvas');
  check('B-04', '等效曝光组合：f/4 + 1/125s ≈ 基准 f/5.6 + 1/60s',
    '把光圈开大 1 档同时快门加快 1 档，比较与基准组合的画布平均亮度',
    Math.abs(Leq - L0) < 2.5, '基准 ' + L0.toFixed(2) + ' vs 等效组合 ' + Leq.toFixed(2) + '（差 ' + Math.abs(Leq - L0).toFixed(2) + '）',
    '仅验证 1 档互换；未验证更大跨度的互换误差。');

  /* exposureOff 纯函数 */
  const offs = await page.evaluate(() => {
    const f = PLL.Labs.exposureOff;
    return {
      base: f({ aperture: 4, shutter: 4, iso: 1 }),
      apPlus: f({ aperture: 5, shutter: 4, iso: 1 }),
      shPlus: f({ aperture: 4, shutter: 5, iso: 1 }),
      isoPlus: f({ aperture: 4, shutter: 4, iso: 2 }),
      f5_6: f({ aperture: 4, shutter: 4, iso: 1 })
    };
  });
  check('B-05', '曝光偏移函数：基准为 0，三项符号正确',
    '直接调用 PLL.Labs.exposureOff 断言数值',
    offs.base === 0 && offs.apPlus === -1 && offs.shPlus === 1 && offs.isoPlus === 1,
    '基准 ' + offs.base + ' / 光圈收小 1 档 ' + offs.apPlus + ' / 快门放慢 1 档 ' + offs.shPlus + ' / ISO 提高 1 档 ' + offs.isoPlus);

  /* 动态文字方向 */
  await setLab(page, { aperture: 6, shutter: 2, iso: 1 });
  const dynDark = await page.evaluate(() => document.getElementById('labDyn').innerText);
  await setLab(page, { aperture: 2, shutter: 6, iso: 4 });
  const dynBright = await page.evaluate(() => document.getElementById('labDyn').innerText);
  await setLab(page, { aperture: 4, shutter: 4, iso: 1 });
  const dynBase = await page.evaluate(() => document.getElementById('labDyn').innerText);
  check('B-06', '实验文字说明与画面方向一致',
    '分别调到偏暗 / 偏亮 / 基准，读取 #labDyn 文本',
    /偏暗/.test(dynDark) && /偏亮/.test(dynBright) && /接近基准/.test(dynBase),
    '偏暗档：「' + dynDark.replace(/\s+/g, ' ').trim() + '」；偏亮档：「' + dynBright.replace(/\s+/g, ' ').trim() + '」；基准档：「' + dynBase.replace(/\s+/g, ' ').trim() + '」');

  /* 解释区常驻 */
  const explainVisible = await page.evaluate(() => {
    const el = document.querySelector('.lab-read');
    if (!el) return null;
    const cs = getComputedStyle(el);
    return { display: cs.display, hidden: el.hasAttribute('hidden'), text: el.innerText.slice(0, 60) };
  });
  check('B-07', '实验解释默认展开，不需点击',
    '检查 .lab-read 的计算样式与可见性',
    explainVisible && explainVisible.display !== 'none' && !explainVisible.hidden,
    explainVisible ? 'display=' + explainVisible.display + '，开头「' + explainVisible.text.replace(/\s+/g, ' ').trim() + '…」' : '.lab-read 不存在');

  const scopeText = await page.evaluate(() => {
    const el = document.querySelector('.lab-scope');
    return el ? el.innerText : '';
  });
  check('B-08', '实验页声明教学模拟范围与限制',
    '读取 .lab-scope 文本，确认包含性质 / 演示范围 / 不包含',
    /性质/.test(scopeText) && /演示范围/.test(scopeText) && /不包含/.test(scopeText),
    '共 ' + scopeText.length + ' 字，含「性质」「演示范围」「不包含」三段');

  /* ═════ 景深实验 ═════ */
  await go('#/lab/depth');
  const BG = [150, 168, 90, 80];   // 远山区域，避开主体与焦平面框
  await setLab(page, { aperture: 0, focal: 2, distance: 2 }); const sWide = await sharp(page, 'labCanvas', BG);
  await setLab(page, { aperture: 6, focal: 2, distance: 2 }); const sNarrow = await sharp(page, 'labCanvas', BG);
  check('B-09', '景深：光圈越大（f 值越小）背景越虚',
    '景深实验，固定焦距与距离，光圈从 f/1.4(0) 调到 f/16(6)，统计远山区域对比度标准差（越低越模糊）',
    sWide < sNarrow * 0.8, 'f/1.4 对比度 ' + sWide.toFixed(2) + ' → f/16 对比度 ' + sNarrow.toFixed(2));

  await setLab(page, { aperture: 3, focal: 0, distance: 2 }); const sShort = await sharp(page, 'labCanvas', BG);
  await setLab(page, { aperture: 3, focal: 4, distance: 2 }); const sLong = await sharp(page, 'labCanvas', BG);
  check('B-10', '景深：焦距越长背景越虚',
    '固定光圈 f/4 与距离，焦距从最短(0)调到最长(4)，统计远山区域对比度',
    sLong < sShort * 0.9, '短焦对比度 ' + sShort.toFixed(2) + ' → 长焦对比度 ' + sLong.toFixed(2));

  await setLab(page, { aperture: 3, focal: 2, distance: 0 }); const sNear = await sharp(page, 'labCanvas', BG);
  await setLab(page, { aperture: 3, focal: 2, distance: 4 }); const sFar = await sharp(page, 'labCanvas', BG);
  check('B-11', '景深：拍摄距离越远背景越清晰',
    '固定光圈 f/4 与焦距，距离从最近(0)调到最远(4)，统计远山区域对比度',
    sFar > sNear * 1.1, '近距离对比度 ' + sNear.toFixed(2) + ' → 远距离对比度 ' + sFar.toFixed(2));

  /* 景深实验边缘暗角回归：大光圈时画面四边不应发暗 */
  await setLab(page, { aperture: 0, focal: 2, distance: 2 });
  const edge = await page.evaluate(() => {
    const c = document.getElementById('labCanvas'), x = c.getContext('2d');
    const band = (rx, ry, rw, rh) => {
      const d = x.getImageData(rx, ry, rw, rh).data;
      let s = 0; for (let i = 0; i < d.length; i += 4) s += 0.2126 * d[i] + 0.7152 * d[i + 1] + 0.0722 * d[i + 2];
      return s / (d.length / 4);
    };
    return { outer: band(0, 0, 640, 10), inner: band(0, 14, 640, 10), left: band(0, 0, 10, 400), leftIn: band(14, 0, 10, 400) };
  });
  check('B-11b', '景深实验：大光圈虚化时画面边缘不出现假暗角',
    'f/1.4 下比较最外 10px 与内侧 10px 的平均亮度（模糊若取到画布外透明像素，外圈会明显偏暗）',
    edge.outer > edge.inner * 0.82 && edge.left > edge.leftIn * 0.82,
    '上边缘 ' + edge.outer.toFixed(1) + ' vs 内侧 ' + edge.inner.toFixed(1) + '；左边缘 ' + edge.left.toFixed(1) + ' vs 内侧 ' + edge.leftIn.toFixed(1));

  /* ═════ 焦距实验 ═════ */
  await go('#/lab/focal');
  const isYellow = '(r,g,b)=>r>200&&g>180&&b<100';
  await setLab(page, { focal: 0, distance: 1 });
  const bw0 = await page.evaluate(([t]) => window.__m.bboxW('labCanvas', eval(t)), [isYellow]);
  await setLab(page, { focal: 5, distance: 1 });
  const bw5 = await page.evaluate(([t]) => window.__m.bboxW('labCanvas', eval(t)), [isYellow]);
  check('B-12', '焦距与视角：焦距越长取景范围越窄',
    '焦距实验，统计黄色取景框的包围盒宽度，焦距从最短(0)调到最长(5)',
    bw5.w < bw0.w * 0.7, '短焦取景框宽 ' + bw0.w + 'px → 长焦取景框宽 ' + bw5.w + 'px');

  /* ═════ 白平衡实验 ═════ */
  await go('#/lab/whitebalance');
  const PATCH = [460, 300, 48, 28];  // 白色参照块内部
  await setLab(page, { temp: 1, wb: 4 }); const warm = await page.evaluate(([r]) => window.__m.rgbAt('labCanvas', r[0], r[1], r[2], r[3]), [PATCH]);
  await setLab(page, { temp: 4, wb: 1 }); const cool = await page.evaluate(([r]) => window.__m.rgbAt('labCanvas', r[0], r[1], r[2], r[3]), [PATCH]);
  await setLab(page, { temp: 3, wb: 3 }); const neutral = await page.evaluate(([r]) => window.__m.rgbAt('labCanvas', r[0], r[1], r[2], r[3]), [PATCH]);
  check('B-13', '白平衡：设定色温高于光源色温 → 画面偏暖',
    '白平衡实验，读取白色参照块平均色，设定 6500K / 光源 3200K',
    warm[0] - warm[2] > 25, '参照块 R-B = ' + (warm[0] - warm[2]).toFixed(1) + '（R=' + warm[0].toFixed(0) + ' B=' + warm[2].toFixed(0) + '）');
  check('B-14', '白平衡：设定色温低于光源色温 → 画面偏冷',
    '同上，设定 3200K / 光源 6500K',
    cool[0] - cool[2] < -25, '参照块 R-B = ' + (cool[0] - cool[2]).toFixed(1) + '（R=' + cool[0].toFixed(0) + ' B=' + cool[2].toFixed(0) + '）');
  check('B-15', '白平衡：设定与光源一致 → 接近中性',
    '同上，设定与光源均为 5500K',
    Math.abs(neutral[0] - neutral[2]) < 6, '参照块 R-B = ' + (neutral[0] - neutral[2]).toFixed(1));

  /* ═════ 构图实验 ═════ */
  await go('#/lab/composition');
  await setLab(page, { guide: 0, position: 2 });
  const row = await page.evaluate(() => window.__m.rowLum('labCanvas', 100, 180, 460));
  const peak = (arr, center) => arr.reduce((b, v, i) => (Math.abs(i + 180 - center) <= 3 && v > b.v ? { v, i: i + 180 } : b), { v: -1, i: -1 });
  const p1 = peak(row, 213), p2 = peak(row, 427);
  check('B-16', '构图辅助线：三分线落在画幅 1/3 与 2/3 处',
    '构图实验选三分线，读取第 100 行的亮度剖面，定位两条竖线位置',
    Math.abs(p1.i - 213) <= 3 && Math.abs(p2.i - 427) <= 3 && p1.v > 0 && p2.v > 0,
    '竖线位置 x=' + p1.i + ' 与 x=' + p2.i + '（理论值 213.3 / 426.7，画布宽 640）');

  const guideLabels = [];
  for (let g = 0; g < 4; g++) {
    await setLab(page, { guide: g });
    guideLabels.push(await page.evaluate(() => document.getElementById('labDyn').innerText.replace(/\s+/g, ' ').trim()));
  }
  const expectGuide = ['三分线', '中心对称', '对角引导', '黄金分割'];
  check('B-17', '构图辅助线：四种类型均可切换且标注正确',
    '依次切换 guide 0–3，读取 #labDyn 文本',
    expectGuide.every((n, i) => guideLabels[i].indexOf(n) >= 0),
    guideLabels.join(' / '));

  /* ═════ 光线实验 ═════ */
  await go('#/lab/light');
  /* 主体 x = W*0.46 ≈ 294。阴影应落在背光一侧（光统一从右侧来） */
  const shadowAt = async (ang) => {
    await setLab(page, { angle: ang, quality: 0 });
    return page.evaluate(() => window.__m.shadowBox('labCanvas', 334, 260, 355));
  };
  const sFront = await shadowAt(0), sSide = await shadowAt(2), sBack = await shadowAt(4);

  check('B-18', '光线方向：侧光时阴影落在背光一侧',
    '光线实验硬光下取侧光(2)，统计脚底以下地面阴影的 x 范围中心，应明显偏离主体（主体 x≈294）到左侧',
    sSide.n > 200 && sSide.cx < 294 - 40,
    '侧光阴影 x 范围 ' + sSide.minX + '–' + sSide.maxX + '，中心 ' + sSide.cx.toFixed(0) + '（主体 x≈294）');

  check('B-18b', '光线方向：逆光时阴影落在主体正前方',
    '逆光(4)下阴影 x 中心应回到主体正下方附近',
    sBack.n > 200 && Math.abs(sBack.cx - 294) < 40,
    '逆光阴影 x 范围 ' + sBack.minX + '–' + sBack.maxX + '，中心 ' + sBack.cx.toFixed(0));

  check('B-18c', '光线方向：顺光时阴影被主体挡在身后',
    '顺光(0)下脚底以下（y≥334）地面不应出现大块阴影',
    sFront.n < sSide.n * 0.4,
    '顺光可见阴影像素 ' + sFront.n + '，侧光 ' + sSide.n);

  /* 主体明暗：侧光应右亮左暗，逆光应整体偏暗 */
  const bodyLum = async (ang) => {
    await setLab(page, { angle: ang, quality: 0 });
    return page.evaluate(() => {
      const c = document.getElementById('labCanvas'), x = c.getContext('2d');
      const g = (rx, ry, rw, rh) => {
        const d = x.getImageData(rx, ry, rw, rh).data;
        let s = 0; for (let i = 0; i < d.length; i += 4) s += 0.2126 * d[i] + 0.7152 * d[i + 1] + 0.0722 * d[i + 2];
        return s / (d.length / 4);
      };
      /* 躯干：x 272–316, y 214–282；左右各取 12px */
      return { left: g(274, 220, 12, 56), right: g(302, 220, 12, 56) };
    });
  };
  const bSide = await bodyLum(2), bBack = await bodyLum(4), bFront = await bodyLum(0);
  check('B-18d', '光线方向：侧光下主体受光侧亮、背光侧暗',
    '侧光(2)下读取躯干左右两侧平均亮度',
    bSide.right > bSide.left + 12,
    '躯干左 ' + bSide.left.toFixed(1) + ' / 右 ' + bSide.right.toFixed(1) + '（光从右侧来）');

  check('B-18e', '光线方向：逆光主体最暗，顺光主体最亮',
    '比较顺光(0)与逆光(4)躯干平均亮度',
    bFront.left > bBack.left + 20 && bFront.right > bBack.right + 20,
    '顺光 左/右 ' + bFront.left.toFixed(1) + ' / ' + bFront.right.toFixed(1) + '；逆光 左/右 ' + bBack.left.toFixed(1) + ' / ' + bBack.right.toFixed(1));

  const lightNames = [];
  for (let a = 0; a < 6; a++) { await setLab(page, { angle: a }); lightNames.push(await page.evaluate(() => document.getElementById('labDyn').innerText.replace(/\s+/g, ' ').trim())); }
  check('B-19', '光线实验：六个角度名称与光质标注完整',
    '依次切换 angle 0–5，读取 #labDyn',
    ['顺光', '前侧光', '侧光', '侧逆光', '逆光', '顶光'].every((n, i) => lightNames[i].indexOf(n) >= 0),
    lightNames.join(' / '));

  /* ═════ 相机曝光模型 ═════ */
  await go('#/camera');
  const model = await page.evaluate(() => {
    const C = PLL.Camera, r = {};
    r.base = C.exposureOffset({ aperture: 4, shutter: 4, iso: 2 });
    r.ap = C.exposureOffset({ aperture: 5, shutter: 4, iso: 2 });
    r.sh = C.exposureOffset({ aperture: 4, shutter: 5, iso: 2 });
    r.iso = C.exposureOffset({ aperture: 4, shutter: 4, iso: 3 });
    /* A 档：目标偏移 = ev */
    r.A = [0, 1, -1, 2].map((ev) => {
      const s = C.solve({ aperture: 4, shutter: 4, iso: 2, mode: 1, ev });
      return { ev, shutter: s.params.shutter, locked: s.locked, out: s.outOfRange, off: C.exposureOffset(s.params) };
    });
    /* S 档 */
    r.S = [0, 1, -1].map((ev) => {
      const s = C.solve({ aperture: 4, shutter: 4, iso: 2, mode: 2, ev });
      return { ev, aperture: s.params.aperture, locked: s.locked, out: s.outOfRange, off: C.exposureOffset(s.params) };
    });
    /* P 档 */
    r.P = [0, 1, -1].map((ev) => {
      const s = C.solve({ aperture: 4, shutter: 4, iso: 2, mode: 3, ev });
      return { ev, a: s.params.aperture, sh: s.params.shutter, locked: s.locked, out: s.outOfRange, off: C.exposureOffset(s.params) };
    });
    /* 越界：A 档要求快门 = ev + 光圈 − ISO + 2，取一组必然越界的组合 */
    r.oob = C.solve({ aperture: 0, shutter: 4, iso: 6, mode: 1, ev: -2 });
    r.oob2 = C.solve({ aperture: 8, shutter: 4, iso: 0, mode: 1, ev: 2 });
    /* M 档不锁定 */
    r.M = C.solve({ aperture: 4, shutter: 4, iso: 2, mode: 0, ev: 0 });
    return r;
  });

  check('B-20', '相机曝光模型：基准 f/5.6·1/60s·ISO200 偏移为 0，三项符号正确',
    '调用 PLL.Camera.exposureOffset 断言',
    model.base === 0 && model.ap === -1 && model.sh === 1 && model.iso === 1,
    '基准 ' + model.base + ' / 光圈收小 1 档 ' + model.ap + ' / 快门放慢 1 档 ' + model.sh + ' / ISO 提高 1 档 ' + model.iso);

  check('B-21', 'Av 档（光圈优先）：相机算快门，结果偏移等于曝光补偿',
    'solve(mode=1) 在 ev = 0/+1/−1/+2 下验证锁定项与偏移',
    model.A.every((x) => x.locked.shutter === true && !x.locked.aperture && (x.out || x.off === x.ev)),
    model.A.map((x) => 'ev' + x.ev + '→快门索引' + x.shutter + '，偏移' + x.off + (x.out ? '(越界)' : '')).join('；'));

  check('B-22', 'Tv 档（快门优先）：相机算光圈，结果偏移等于曝光补偿',
    'solve(mode=2) 在 ev = 0/+1/−1 下验证',
    model.S.every((x) => x.locked.aperture === true && !x.locked.shutter && (x.out || x.off === x.ev)),
    model.S.map((x) => 'ev' + x.ev + '→光圈索引' + x.aperture + '，偏移' + x.off + (x.out ? '(越界)' : '')).join('；'));

  check('B-23', 'P 档（程序自动）：相机同时算光圈与快门',
    'solve(mode=3) 验证两项锁定与偏移',
    model.P.every((x) => x.locked.aperture && x.locked.shutter && (x.out || x.off === x.ev)),
    model.P.map((x) => 'ev' + x.ev + '→光圈' + x.a + '/快门' + x.sh + '，偏移' + x.off).join('；'));

  check('B-24', 'M 档（手动）：三个参数都不锁定',
    'solve(mode=0) 验证锁定项全为 false',
    !model.M.locked.aperture && !model.M.locked.shutter && !model.M.locked.iso,
    'locked = ' + JSON.stringify(model.M.locked));

  check('B-25', '越界处理：目标超出档位时取最近档并标记',
    'solve(mode=1) 取两组必然越界的参数：光圈 f/1.4 + ISO3200 + ev−2（需求快门 −6）与 f/22 + ISO50 + ev+2（需求快门 12）',
    model.oob.outOfRange === true && model.oob.params.shutter === 0 &&
    model.oob2.outOfRange === true && model.oob2.params.shutter === 8,
    '下越界：标记 ' + model.oob.outOfRange + '，快门夹到索引 ' + model.oob.params.shutter +
    '；上越界：标记 ' + model.oob2.outOfRange + '，快门夹到索引 ' + model.oob2.params.shutter);

  /* 相机 UI 层：A 档锁定与滑块读数一致 */
  await page.evaluate(() => document.querySelector('[data-mode="1"]').click());
  await page.waitForTimeout(120);
  const aState = await page.evaluate(() => {
    const s = document.getElementById('cc_shutter'), o = document.getElementById('co_shutter');
    return { disabled: s.disabled, value: Number(s.value), text: o.textContent, mode: document.getElementById('camMode').textContent };
  });
  check('B-26', 'A 档 UI：快门滑块被禁用且位置与读数一致',
    '点击 A 档后读取 #cc_shutter 的 disabled / value 与 #co_shutter 文本',
    aState.disabled === true && ['1/1000', '1/500', '1/250', '1/125', '1/60', '1/30', '1/15', '1/8', '1/4'][aState.value] === aState.text,
    'disabled=' + aState.disabled + '，滑块索引 ' + aState.value + '，读数「' + aState.text + '」，模式「' + aState.mode + '」');

  /* A 档：改光圈 → 快门自动变化。光圈收小 2 档，为保持曝光，快门必须放慢 2 档 */
  await setRange(page, 'cc_aperture', 6);
  const after = await page.evaluate(() => ({ sh: Number(document.getElementById('cc_shutter').value), txt: document.getElementById('co_shutter').textContent }));
  check('B-27', 'A 档 UI：改光圈后相机自动给出新的快门',
    'A 档下把光圈从 f/5.6(4) 调到 f/11(6)，读取快门滑块与读数；光圈收小 2 档 → 快门应放慢 2 档',
    after.sh === 6 && after.txt === '1/15',
    '光圈收小 2 档 → 快门索引 4 → ' + after.sh + '（「' + after.txt + '」），曝光量保持不变');

  /* 取景画面亮度方向 */
  await page.evaluate(() => document.querySelector('[data-mode="0"]').click());
  await setRange(page, 'cc_aperture', 4); await setRange(page, 'cc_shutter', 4); await setRange(page, 'cc_iso', 2);
  const f0 = await lum(page, 'camCanvas');
  await setRange(page, 'cc_shutter', 5); const f1 = await lum(page, 'camCanvas');
  await setRange(page, 'cc_shutter', 4); await setRange(page, 'cc_aperture', 5); const f2 = await lum(page, 'camCanvas');
  check('B-28', '相机取景画面：亮度方向与曝光模型一致',
    'M 档下分别只加快门、只收光圈，统计 #camCanvas 平均亮度',
    f1 > f0 + 2 && f2 < f0 - 2,
    '基准 ' + f0.toFixed(2) + ' → 快门放慢 1 档 ' + f1.toFixed(2) + ' → 光圈收小 1 档 ' + f2.toFixed(2));

  /* 曝光补偿在 A 档生效 */
  await page.evaluate(() => document.querySelector('[data-mode="1"]').click());
  await setRange(page, 'cc_aperture', 4); await setRange(page, 'cc_iso', 2); await setRange(page, 'cc_ev', 0);
  const e0 = await lum(page, 'camCanvas');
  await setRange(page, 'cc_ev', 2); const e2 = await lum(page, 'camCanvas');
  const evDisabledInM = await page.evaluate(() => { document.querySelector('[data-mode="0"]').click(); return document.getElementById('cc_ev').disabled; });
  check('B-29', '曝光补偿：A 档 +2 EV 画面变亮；M 档下该滑块禁用',
    'A 档把 EV 从 0 调到 +2 比较画布亮度；切回 M 档检查 #cc_ev.disabled',
    e2 > e0 + 2 && evDisabledInM === true,
    'A 档 EV0 ' + e0.toFixed(2) + ' → EV+2 ' + e2.toFixed(2) + '；M 档 EV 滑块 disabled=' + evDisabledInM);

  /* 部件关联完整性 */
  const parts = await page.evaluate(() => {
    const P = PLL.Camera.parts;
    return P.map((p) => ({ id: p.id, ch: p.chapters.length, lb: p.labs.length, role: !!p.role, dyn: !!p.dynamic, name: p.name }));
  });
  check('B-30', '相机部件：12 个部件都有作用说明、联动说明与关联内容',
    '读取 PLL.Camera.parts，检查 chapters / labs / role / dynamic',
    parts.length === 12 && parts.every((p) => p.role && p.dyn && p.ch > 0 && p.lb > 0),
    parts.map((p) => p.name + '(章' + p.ch + '/实验' + p.lb + ')').join('、'));

  const partPanel = await page.evaluate(() => {
    const chips = document.querySelectorAll('#partPanel .chip');
    return { n: chips.length, txt: document.getElementById('partPanel').innerText.replace(/\s+/g, ' ').slice(0, 80) };
  });
  check('B-31', '部件面板：渲染全部关联章节与实验（不只第一条）',
    '进入相机页读取 #partPanel 内 .chip 数量',
    partPanel.n >= 2, '当前部件面板共 ' + partPanel.n + ' 个关联入口；开头「' + partPanel.txt + '…」');

  /* ── 汇总 ── */
  const pass = results.filter((r) => r.pass).length;
  console.log('\n=== B 类教学正确性：' + pass + ' / ' + results.length + ' 通过 ===');
  if (bag.errors.length) { console.log('页面错误：'); console.log(bag.errors.join('\n')); }
  const outDir = path.join(ROOT, 'tests', 'out');
  if (!fs.existsSync(outDir)) fs.mkdirSync(outDir, { recursive: true });
  fs.writeFileSync(path.join(outDir, 'teaching.json'), JSON.stringify({ pass, total: results.length, pageErrors: bag.errors, results }, null, 2));

  await browser.close();
  server.close();
  process.exit(pass === results.length && !bag.errors.length ? 0 : 1);
})().catch((e) => { console.error('FATAL', e); process.exit(1); });
