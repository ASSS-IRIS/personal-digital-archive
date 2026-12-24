/* 测试公共设施：静态服务器 + Playwright 启动
 * 依赖：playwright-core（开发机本地安装，非交付运行依赖）
 */
const http = require('http');
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.txt': 'text/plain; charset=utf-8',
  '.md': 'text/markdown; charset=utf-8'
};

/* opts.mount：形如 "/pll/" 的子目录前缀；省略则从根目录提供 */
function startServer(opts) {
  const mount = (opts && opts.mount) || '';
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      let url = decodeURIComponent(req.url.split('?')[0]);
      /* mount：把站点挂到子目录下（模拟 GitHub Pages 项目页），用于验证相对路径 */
      if (mount) {
        if (url === mount.slice(0, -1)) { res.writeHead(302, { Location: mount }); res.end(); return; }
        if (url.indexOf(mount) !== 0) { res.writeHead(404); res.end('outside mount'); return; }
        url = url.slice(mount.length - 1);
      }
      let file = path.join(ROOT, url === '/' ? 'index.html' : url);
      if (!file.startsWith(ROOT)) { res.writeHead(403); res.end(); return; }
      fs.readFile(file, (err, buf) => {
        if (err) { res.writeHead(404); res.end('not found'); return; }
        res.writeHead(200, { 'Content-Type': MIME[path.extname(file).toLowerCase()] || 'application/octet-stream', 'Cache-Control': 'no-store' });
        res.end(buf);
      });
    });
    server.listen(0, '127.0.0.1', () => {
      resolve({ server, base: 'http://127.0.0.1:' + server.address().port + '/' + (mount ? mount.replace(/^\//, '') : '') });
    });
  });
}

async function launch() {
  let pw;
  try { pw = require('playwright-core'); } catch (e) {
    const alt = process.env.PLL_PW_PATH;
    if (!alt) throw new Error('playwright-core not found; set PLL_PW_PATH to its directory');
    pw = require(alt);
  }
  const executablePath = findChromium();
  const browser = await pw.chromium.launch({ executablePath, args: ['--allow-file-access-from-files'] });
  return browser;
}

/* 查找可用的 Chromium：优先环境变量，其次扫描本机 ms-playwright 缓存目录。
   不同 playwright 版本对应的目录结构不同（chrome-win / chrome-win64），所以做两种尝试。 */
function findChromium() {
  const env = process.env.PLL_CHROMIUM;
  if (env && fs.existsSync(env)) return env;

  const cacheRoots = [
    process.env.PLAYWRIGHT_BROWSERS_PATH,
    path.join(process.env.LOCALAPPDATA || '', 'ms-playwright'),
    path.join(process.env.HOME || '', 'AppData', 'Local', 'ms-playwright'),
    path.join(process.env.HOME || '', '.cache', 'ms-playwright')
  ].filter((p) => p && fs.existsSync(p));

  const rel = [
    path.join('chrome-win64', 'chrome.exe'),
    path.join('chrome-win', 'chrome.exe'),
    path.join('chrome-linux', 'chrome'),
    path.join('chrome-mac', 'Chromium.app', 'Contents', 'MacOS', 'Chromium')
  ];

  for (const root of cacheRoots) {
    let dirs = [];
    try { dirs = fs.readdirSync(root).filter((d) => /^chromium-\d+$/.test(d)).sort().reverse(); } catch (e) { continue; }
    for (const d of dirs) {
      for (const r of rel) {
        const p = path.join(root, d, r);
        if (fs.existsSync(p)) return p;
      }
    }
  }
  return undefined; /* 交给 playwright 自行解析 */
}

/* 收集页面错误 */
function watch(page, bag) {
  page.on('pageerror', (e) => bag.errors.push('pageerror: ' + e.message));
  page.on('console', (m) => { if (m.type() === 'error') bag.errors.push('console.error: ' + m.text()); });
  page.on('requestfailed', (r) => bag.errors.push('requestfailed: ' + r.url() + ' ' + (r.failure() && r.failure().errorText)));
  page.on('response', (r) => { if (r.status() >= 400) bag.errors.push('http ' + r.status() + ': ' + r.url()); });
}

module.exports = { ROOT, startServer, launch, watch };
