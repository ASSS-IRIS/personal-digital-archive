/* 图片资源候选检索：从 Wikimedia Commons 读取真实授权元数据。
   只做「检索 + 列出候选」，不下载、不写清单；人工挑选后再由 fetch-assets.cjs 下载并登记。
   用法：node tests/tools/commons-search.cjs <输出json> */
const { execFileSync } = require('child_process');
const fs = require('fs');

const UA = 'PLL-edu-asset-check/1.0 (educational photography learning project)';

function api(params) {
  const qs = Object.keys(params).map(k => encodeURIComponent(k) + '=' + encodeURIComponent(params[k])).join('&');
  const url = 'https://commons.wikimedia.org/w/api.php?' + qs;
  let lastErr = null;
  for (let i = 0; i < 8; i++) {
    try {
      const out = execFileSync('curl', ['-s', '-m', '45', '--retry', '2', '--retry-delay', '2', '--retry-all-errors', '-A', UA, url],
        { maxBuffer: 32 * 1024 * 1024, encoding: 'utf8' });
      const j = JSON.parse(out);
      if (j.error) { lastErr = new Error(j.error.code); if (j.error.code === 'cirrussearch-too-busy-error') { sleep(2500); continue; } throw lastErr; }
      return j;
    } catch (e) { lastErr = e; sleep(1500 + i * 1500); }
  }
  throw lastErr;
}
function sleep(ms) { Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms); }

function plain(html) { return String(html || '').replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/&quot;/g, '"').trim(); }

const TOPICS = [
  { topic: 'exposure', q: 'long exposure night photograph' },
  { topic: 'exposure', q: 'overexposed photograph washed out' },
  { topic: 'dof', q: 'shallow depth of field bokeh' },
  { topic: 'dof', q: 'deep depth of field landscape sharp' },
  { topic: 'focal', q: 'fisheye lens photograph wide angle' },
  { topic: 'focal', q: 'telephoto lens compression photograph' },
  { topic: 'focus', q: 'out of focus blurred photograph' },
  { topic: 'motion', q: 'motion blur photograph' },
  { topic: 'motion', q: 'high shutter speed frozen water splash' },
  { topic: 'whitebalance', q: 'white balance tungsten indoor light' },
  { topic: 'colortemp', q: 'colour temperature kelvin light source' },
  { topic: 'lightdir', q: 'backlight silhouette photograph' },
  { topic: 'lightdir', q: 'side lighting portrait photograph' },
  { topic: 'lightqual', q: 'hard light harsh shadows midday' },
  { topic: 'lightqual', q: 'overcast soft light portrait' },
  { topic: 'tone', q: 'high key photograph' },
  { topic: 'tone', q: 'low key photograph dark' },
  { topic: 'drange', q: 'high dynamic range hdr photograph' },
  { topic: 'composition', q: 'rule of thirds photograph' },
  { topic: 'composition', q: 'leading lines photograph' },
  { topic: 'framing', q: 'extreme close up portrait photograph' },
  { topic: 'framing', q: 'wide establishing shot landscape' },
  { topic: 'angle', q: 'low angle view photograph building' },
  { topic: 'angle', q: 'aerial view photograph city' },
  { topic: 'flash', q: 'flash photography portrait' },
  { topic: 'flash', q: 'softbox studio lighting photograph' },
  { topic: 'history', q: 'daguerreotype portrait' },
  { topic: 'history', q: 'calotype photograph Talbot' }
];

const out = {};
const outFile = process.argv[2];
if (fs.existsSync(outFile)) { try { Object.assign(out, JSON.parse(fs.readFileSync(outFile, 'utf8'))); } catch (e) {} }
TOPICS.forEach(t => {
  const key = t.topic + '|' + t.q;
  if (out[key]) { console.error('skip ' + key); return; }
  let list = [];
  try {
    const j = api({
      action: 'query', format: 'json', generator: 'search',
      gsrsearch: 'filetype:bitmap ' + t.q,
      gsrnamespace: '6', gsrlimit: '30',
      prop: 'imageinfo', iiprop: 'url|size|mime|extmetadata', iiurlwidth: '1280'
    });
    const pages = (j.query && j.query.pages) || {};
    list = Object.keys(pages).map(k => {
      const p = pages[k], ii = p.imageinfo && p.imageinfo[0];
      if (!ii) return null;
      const em = ii.extmetadata || {};
      return {
        title: p.title,
        mime: ii.mime, w: ii.width, h: ii.height,
        license: (em.LicenseShortName || {}).value || '',
        licenseUrl: (em.LicenseUrl || {}).value || '',
        artist: plain((em.Artist || {}).value),
        credit: plain((em.Credit || {}).value).slice(0, 120),
        date: plain((em.DateTimeOriginal || {}).value).slice(0, 40),
        desc: plain((em.ImageDescription || {}).value).slice(0, 160),
        page: ii.descriptionurl,
        thumb: (ii.thumburl || ii.url || '').split('?')[0]
      };
    }).filter(Boolean);
  } catch (e) { console.error('FAIL ' + key + ' :: ' + e.message); }
  out[key] = list;
  console.error(key + ' -> ' + list.length);
  fs.writeFileSync(outFile, JSON.stringify(out, null, 1), 'utf8');
});

console.log('written ' + outFile);
