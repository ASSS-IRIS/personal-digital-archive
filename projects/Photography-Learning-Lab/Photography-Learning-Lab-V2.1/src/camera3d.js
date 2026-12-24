/* Photography Learning Lab · 程序化 3D 单反相机
   视觉与操作参考：Canon EOS 850D（部件名称与布局依据佳能官方说明书「部件名称」页）。
   声明：本模型是教学简化模拟，不是完整复刻；比例、材质与细节均为示意。
   建模思路参考 YHMX 的程序化几何（MIT），几何体与材质均为本项目原创。
   由 esbuild 打包为 js/camera3d.js（内含 three.js r187，MIT）。

   坐标约定：镜头朝 +z；摄影者站在 −z 一侧，因此 −x 是摄影者的右手边（手柄侧），+x 是左手边。 */
import * as T from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

const TAU = Math.PI * 2, DEG = Math.PI / 180;

/* 部件顺序即热点编号，必须与 js/camera.js 的 PARTS 顺序一致。
   锚点（模型空间）与选中时的观察视角 [方位角, 极角, 距离]。 */
const SPEC = {
  lens:        { anchor: [0.04, -0.02, 0.98],  view: [26, 82, 3.5] },
  aperture:    { anchor: [0.04, -0.02, 0.90],  view: [18, 84, 3.1] },
  shutter:     { anchor: [-0.5, 0.61, 0.12],   view: [-66, 42, 2.9] },
  iso:         { anchor: [-0.28, 0.53, -0.06], view: [-38, 40, 2.9] },
  dial:        { anchor: [0.5, 0.61, -0.02],   view: [62, 40, 2.9] },
  maindial:    { anchor: [-0.56, 0.52, 0.25],  view: [-72, 46, 2.8] },
  quickdial:   { anchor: [-0.52, -0.16, -0.28],view: [196, 78, 2.8] },
  focus:       { anchor: [0.04, 0.32, 0.66],   view: [-42, 66, 3.0] },
  viewfinder:  { anchor: [0, 0.56, -0.29],     view: [180, 68, 3.0] },
  metering:    { anchor: [-0.52, 0.18, -0.28], view: [204, 72, 2.8] },
  whitebalance:{ anchor: [-0.52, 0.02, -0.28], view: [156, 72, 2.8] },
  flash:       { anchor: [0, 0.68, 0.3],       view: [0, 38, 2.9] }
};
const HOME_VIEW = [32, 72, 3.7];

/* ── 材质：按部件隔离，便于单独高亮 ── */
function materialFactory(part) {
  const cache = {};
  const DEFS = {
    body:   { color: 0x2b3035, roughness: 0.58, metalness: 0.3 },
    rubber: { color: 0x17191c, roughness: 0.94, metalness: 0.04 },
    metal:  { color: 0xa4aab0, roughness: 0.3,  metalness: 1 },
    dark:   { color: 0x2d3237, roughness: 0.45, metalness: 0.85 },
    knurl:  { color: 0x1c1f22, roughness: 0.5,  metalness: 0.55, flatShading: true },
    glass:  { color: 0x0f151a, roughness: 0.06, metalness: 0.25, transparent: true, opacity: 0.4 },
    mark:   { color: 0xffef00, roughness: 0.4,  metalness: 0.1, emissive: 0xffef00, emissiveIntensity: 0.3 }
  };
  return function M(key) {
    if (cache[key]) return cache[key];
    const m = new T.MeshStandardMaterial(DEFS[key]);
    m.userData.part = part;
    m.userData.baseEmissive = m.emissive.getHex();
    m.userData.baseIntensity = m.emissiveIntensity;
    cache[key] = m;
    return m;
  };
}

/* 沿 z 轴的圆柱 */
function zCyl(r, len, seg, open) {
  const g = new T.CylinderGeometry(r, r, len, seg || 64, 1, !!open);
  g.rotateX(Math.PI / 2);
  return g;
}

function irisTexture() {
  const c = document.createElement('canvas');
  c.width = c.height = 512;
  const tex = new T.CanvasTexture(c);
  tex.colorSpace = T.SRGBColorSpace;
  return { canvas: c, tex: tex };
}
function drawIris(c, open) {
  const x = c.getContext('2d'), S = 512, R = S / 2, n = 9;
  x.clearRect(0, 0, S, S);
  const bg = x.createRadialGradient(R, R, R * 0.1, R, R, R);
  bg.addColorStop(0, '#1c2024'); bg.addColorStop(1, '#0f1215');
  x.fillStyle = bg; x.beginPath(); x.arc(R, R, R, 0, TAU); x.fill();
  const r = R * (0.14 + 0.64 * open), off = -0.35, pts = [];
  for (let i = 0; i < n; i++) {
    const a = off + (i / n) * TAU;
    pts.push([R + r * Math.cos(a), R + r * Math.sin(a)]);
  }
  x.strokeStyle = 'rgba(255,255,255,.13)'; x.lineWidth = 2;
  for (let i = 0; i < n; i++) {
    const p = pts[i], q = pts[(i + n - 1) % n];
    const dx = p[0] - q[0], dy = p[1] - q[1], L = Math.hypot(dx, dy) || 1;
    x.beginPath(); x.moveTo(p[0], p[1]);
    x.lineTo(p[0] + (dx / L) * R * 1.7, p[1] + (dy / L) * R * 1.7); x.stroke();
  }
  x.fillStyle = '#030405';
  x.beginPath(); pts.forEach((p, i) => (i ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1]))); x.closePath(); x.fill();
  x.strokeStyle = 'rgba(255,255,255,.2)'; x.lineWidth = 1.5; x.stroke();
}

function shadowTexture() {
  const c = document.createElement('canvas'); c.width = 256; c.height = 256;
  const x = c.getContext('2d');
  const g = x.createRadialGradient(128, 128, 10, 128, 128, 128);
  g.addColorStop(0, 'rgba(0,0,0,.5)'); g.addColorStop(0.55, 'rgba(0,0,0,.18)'); g.addColorStop(1, 'rgba(0,0,0,0)');
  x.fillStyle = g; x.fillRect(0, 0, 256, 256);
  return new T.CanvasTexture(c);
}

/* ── 建模 ── */
function build(root) {
  const parts = {}, anchors = {};
  const group = (id) => {
    const g = new T.Group(); g.userData.part = id; root.add(g); parts[id] = g;
    anchors[id] = new T.Vector3().fromArray(SPEC[id].anchor);
    return g;
  };
  const add = (parent, geo, mat, pos, rot) => {
    const m = new T.Mesh(geo, mat);
    if (pos) m.position.set(pos[0], pos[1], pos[2]);
    if (rot) m.rotation.set(rot[0], rot[1], rot[2]);
    parent.add(m); return m;
  };

  /* 机身外壳（不可选） */
  const shell = new T.Group(); shell.userData.part = 'shell'; root.add(shell);
  const SM = materialFactory('shell');
  add(shell, new RoundedBoxGeometry(1.5, 0.98, 0.5, 6, 0.11), SM('body'), [0, 0, 0]);
  add(shell, new RoundedBoxGeometry(0.3, 0.9, 0.3, 6, 0.12), SM('rubber'), [-0.55, -0.02, 0.16]);
  add(shell, new RoundedBoxGeometry(1.5, 0.05, 0.5, 3, 0.02), SM('dark'), [0, -0.5, 0]);
  const shape = new T.Shape();
  shape.moveTo(-0.3, 0); shape.lineTo(0.3, 0); shape.lineTo(0.22, 0.26); shape.lineTo(-0.22, 0.26); shape.closePath();
  const hump = new T.ExtrudeGeometry(shape, { depth: 0.46, bevelEnabled: true, bevelSize: 0.02, bevelThickness: 0.02, bevelSegments: 3 });
  hump.translate(0, 0.49, -0.2);
  add(shell, hump, SM('body'));
  add(shell, new RoundedBoxGeometry(0.26, 0.035, 0.24, 2, 0.01), SM('dark'), [0, 0.775, -0.03]);
  add(shell, new T.CylinderGeometry(0.34, 0.34, 0.05, 72), SM('metal'), [0.04, -0.02, 0.255], [Math.PI / 2, 0, 0]);
  /* 背屏 */
  add(shell, new RoundedBoxGeometry(0.86, 0.6, 0.02, 2, 0.02), SM('dark'), [0.14, -0.06, -0.25]);

  /* 镜头：卡口段 + 变焦环（EF-S 镜头没有光圈环，光圈由机身设定） */
  const lens = group('lens'), LM = materialFactory('lens');
  add(lens, zCyl(0.3, 0.16), LM('body'), [0.04, -0.02, 0.33]);
  add(lens, zCyl(0.315, 0.12, 72, true), LM('body'), [0.04, -0.02, 0.9]);
  add(lens, new T.TorusGeometry(0.28, 0.013, 12, 72), LM('metal'), [0.04, -0.02, 0.962]);
  add(lens, zCyl(0.318, 0.09, 96, true), LM('knurl'), [0.04, -0.02, 0.455]);
  const glass = add(lens, new T.CircleGeometry(0.275, 64), LM('glass'), [0.04, -0.02, 0.958]);
  glass.renderOrder = 2;

  /* 光圈：镜头内部的光阑。850D 上光圈值由机身拨盘设定，镜头上没有光圈环。 */
  const ap = group('aperture'), AM = materialFactory('aperture');
  const iris = irisTexture();
  drawIris(iris.canvas, 0.6);
  const irisMesh = add(ap, new T.CircleGeometry(0.275, 64),
    new T.MeshBasicMaterial({ map: iris.tex }), [0.04, -0.02, 0.88]);
  irisMesh.userData.part = 'aperture';
  add(ap, new T.TorusGeometry(0.272, 0.008, 10, 72), AM('metal'), [0.04, -0.02, 0.884]);

  /* 对焦环 */
  const fo = group('focus'), FM = materialFactory('focus');
  add(fo, zCyl(0.328, 0.2, 96, true), FM('knurl'), [0.04, -0.02, 0.66]);
  add(fo, new T.BoxGeometry(0.018, 0.012, 0.05), FM('mark'), [0.04, 0.308, 0.58]);

  /* 快门按钮 */
  const sh = group('shutter'), SH = materialFactory('shutter');
  add(sh, new T.CylinderGeometry(0.105, 0.105, 0.03, 48), SH('metal'), [-0.5, 0.505, 0.12]);
  const shBtn = add(sh, new T.CylinderGeometry(0.072, 0.072, 0.07, 48), SH('metal'), [-0.5, 0.555, 0.12]);

  /* ISO 感光度设置按钮：850D 的 ISO 是机顶按钮，不是旋钮 */
  const iso = group('iso'), IM = materialFactory('iso');
  add(iso, new T.CylinderGeometry(0.062, 0.062, 0.02, 40), IM('dark'), [-0.28, 0.5, -0.06]);
  const isoBtn = add(iso, new T.CylinderGeometry(0.046, 0.046, 0.03, 36), IM('metal'), [-0.28, 0.512, -0.06]);

  /* 模式转盘（机顶左侧，850D 的创意拍摄区为 P / Tv / Av / M） */
  const dial = group('dial'), DM = materialFactory('dial');
  const dialSpin = new T.Group(); dialSpin.position.set(0.5, 0.535, -0.02); dial.add(dialSpin);
  add(dialSpin, new T.CylinderGeometry(0.16, 0.16, 0.09, 72), DM('knurl'));
  add(dialSpin, new T.CylinderGeometry(0.13, 0.13, 0.094, 48), DM('dark'));
  add(dialSpin, new T.BoxGeometry(0.022, 0.012, 0.07), DM('mark'), [0, 0.05, 0.09]);

  /* 主拨盘：手柄顶前方的横向滚轮，设定快门速度与光圈值 */
  const md = group('maindial'), MDM = materialFactory('maindial');
  const mainDial = new T.Group(); mainDial.position.set(-0.56, 0.5, 0.25); md.add(mainDial);
  const mdWheel = new T.CylinderGeometry(0.11, 0.11, 0.07, 48);
  mdWheel.rotateZ(Math.PI / 2);
  add(mainDial, mdWheel, MDM('knurl'));
  add(mainDial, new T.BoxGeometry(0.074, 0.02, 0.05), MDM('mark'), [0, 0.106, 0]);

  /* 速控转盘：机背右侧的圆盘，设定曝光补偿量与手动曝光的光圈值 */
  const qd = group('quickdial'), QDM = materialFactory('quickdial');
  const quickDial = new T.Group(); quickDial.position.set(-0.52, -0.16, -0.268); qd.add(quickDial);
  const qdWheel = new T.CylinderGeometry(0.13, 0.13, 0.03, 56);
  qdWheel.rotateX(Math.PI / 2);
  add(quickDial, qdWheel, QDM('knurl'));
  add(quickDial, new T.CylinderGeometry(0.085, 0.085, 0.034, 40), QDM('dark'));
  add(quickDial, new T.BoxGeometry(0.02, 0.05, 0.012), QDM('mark'), [0, 0.1, -0.018]);

  /* 取景器 */
  const vf = group('viewfinder'), VM = materialFactory('viewfinder');
  add(vf, new RoundedBoxGeometry(0.32, 0.21, 0.08, 3, 0.03), VM('rubber'), [0, 0.56, -0.24]);
  add(vf, new T.CircleGeometry(0.075, 40), VM('glass'), [0, 0.56, -0.282], [0, Math.PI, 0]);

  /* 测光 */
  const me = group('metering'), MM = materialFactory('metering');
  add(me, new T.CylinderGeometry(0.052, 0.052, 0.03, 36), MM('dark'), [-0.52, 0.18, -0.255], [Math.PI / 2, 0, 0]);
  add(me, new T.CylinderGeometry(0.03, 0.03, 0.036, 28), MM('metal'), [-0.52, 0.18, -0.258], [Math.PI / 2, 0, 0]);

  /* 白平衡 */
  const wb = group('whitebalance'), WM = materialFactory('whitebalance');
  add(wb, new T.CylinderGeometry(0.052, 0.052, 0.03, 36), WM('dark'), [-0.52, 0.02, -0.255], [Math.PI / 2, 0, 0]);
  add(wb, new T.CylinderGeometry(0.03, 0.03, 0.036, 28), WM('metal'), [-0.52, 0.02, -0.258], [Math.PI / 2, 0, 0]);

  /* 闪光灯 */
  const fl = group('flash'), FL = materialFactory('flash');
  add(fl, new RoundedBoxGeometry(0.32, 0.1, 0.06, 2, 0.02), FL('dark'), [0, 0.66, 0.26]);
  add(fl, new RoundedBoxGeometry(0.26, 0.06, 0.02, 2, 0.01), FL('glass'), [0, 0.66, 0.293]);

  /* 背屏画面（由外部预览画布驱动） */
  const screen = { mesh: null, tex: null };
  const sm = new T.MeshBasicMaterial({ color: 0x0c0f12 });
  screen.mesh = add(shell, new T.PlaneGeometry(0.78, 0.5), sm, [0.14, -0.06, -0.262], [0, Math.PI, 0]);
  screen.mesh.userData.part = 'shell';

  /* 接触阴影 */
  const shadow = new T.Mesh(new T.PlaneGeometry(3.4, 2.0),
    new T.MeshBasicMaterial({ map: shadowTexture(), transparent: true, depthWrite: false }));
  shadow.rotation.x = -Math.PI / 2; shadow.position.set(0, -0.55, 0.1);
  root.add(shadow);

  return { parts, anchors, iris, dialSpin, shBtn, isoBtn, mainDial, quickDial, screen };
}

/* ── 实例 ── */
function create(container, opts) {
  opts = opts || {};
  const reduced = () =>
    (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) ||
    document.documentElement.getAttribute('data-motion') === 'off';

  const scene = new T.Scene();
  const camera = new T.PerspectiveCamera(32, 1, 0.1, 40);
  const renderer = new T.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.toneMapping = T.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.domElement.className = 'cam3d-canvas';
  renderer.domElement.setAttribute('aria-hidden', 'true');
  container.appendChild(renderer.domElement);

  const pmrem = new T.PMREMGenerator(renderer);
  const envScene = new RoomEnvironment();
  scene.environment = pmrem.fromScene(envScene, 0.04).texture;
  pmrem.dispose();
  const key = new T.DirectionalLight(0xffffff, 1.9); key.position.set(2.4, 3.2, 4); scene.add(key);
  const rim = new T.DirectionalLight(0xcfdcff, 1.1); rim.position.set(-3, 2.2, -3.5); scene.add(rim);

  const pivot = new T.Group(); scene.add(pivot);
  const model = new T.Group(); model.position.set(0, -0.05, -0.1); pivot.add(model);
  const M = build(model);

  const target = new T.Vector3(0, 0, 0);
  const cur = { az: HOME_VIEW[0] * DEG, pol: HOME_VIEW[1] * DEG, dist: HOME_VIEW[2] };
  const goal = { az: cur.az, pol: cur.pol, dist: cur.dist };
  let dirty = true, raf = 0, disposed = false, selected = null;

  /* 热点标记：触摸与键盘可达，不依赖 hover */
  const layer = document.createElement('div');
  layer.className = 'cam3d-hot';
  container.appendChild(layer);
  const hot = {};
  Object.keys(SPEC).forEach((id, i) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'hot';
    b.dataset.part = id;
    b.setAttribute('aria-pressed', 'false');
    b.setAttribute('aria-label', String(i + 1).padStart(2, '0') + ' ' + (opts.labels && opts.labels[id] ? opts.labels[id] : id));
    b.innerHTML = '<span>' + String(i + 1).padStart(2, '0') + '</span>';
    layer.appendChild(b);
    hot[id] = b;
  });

  const ray = new T.Raycaster();
  const pick = (clientX, clientY) => {
    const r = renderer.domElement.getBoundingClientRect();
    const p = new T.Vector2(((clientX - r.left) / r.width) * 2 - 1, -((clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(p, camera);
    const hit = ray.intersectObjects(model.children, true)[0];
    if (!hit) return null;
    let o = hit.object;
    while (o && !(o.userData && o.userData.part)) o = o.parent;
    return o && o.userData.part !== 'shell' ? o.userData.part : null;
  };

  function highlight(id) {
    selected = id;
    Object.keys(M.parts).forEach((pid) => {
      const on = pid === id;
      M.parts[pid].traverse((o) => {
        const mats = o.material ? (Array.isArray(o.material) ? o.material : [o.material]) : [];
        mats.forEach((m) => {
          if (!m.emissive || m.userData.baseEmissive === undefined) return;
          if (on) { m.emissive.setHex(0xffef00); m.emissiveIntensity = 0.16; }
          else { m.emissive.setHex(m.userData.baseEmissive); m.emissiveIntensity = m.userData.baseIntensity; }
        });
      });
      hot[pid].setAttribute('aria-pressed', String(on));
      hot[pid].classList.toggle('on', on);
    });
    dirty = true; request();
  }

  function shortest(from, to) {
    let d = (to - from) % TAU;
    if (d > Math.PI) d -= TAU; else if (d < -Math.PI) d += TAU;
    return from + d;
  }
  function look(view) {
    goal.az = shortest(cur.az, view[0] * DEG);
    goal.pol = view[1] * DEG;
    goal.dist = view[2];
    if (reduced()) { cur.az = goal.az; cur.pol = goal.pol; cur.dist = goal.dist; }
    dirty = true; request();
  }

  function select(id, focus) {
    if (!SPEC[id]) return;
    highlight(id);
    if (focus !== false) look(SPEC[id].view);
    if (opts.onSelect) opts.onSelect(id);
  }

  /* 拖拽旋转（鼠标 / 触摸），点击拾取 */
  const ptrs = new Map();
  let moved = 0, pinch = 0;
  const el = renderer.domElement;
  el.style.touchAction = 'pan-y';
  el.addEventListener('pointerdown', (e) => {
    ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (ptrs.size === 1) moved = 0;
    if (ptrs.size === 2) { const [a, b] = [...ptrs.values()]; pinch = Math.hypot(a.x - b.x, a.y - b.y); }
    if (e.pointerType === 'mouse') el.setPointerCapture(e.pointerId);
  });
  el.addEventListener('pointermove', (e) => {
    const p = ptrs.get(e.pointerId);
    if (!p) return;
    const dx = e.clientX - p.x, dy = e.clientY - p.y;
    p.x = e.clientX; p.y = e.clientY;
    if (ptrs.size === 1) {
      moved += Math.abs(dx) + Math.abs(dy);
      if (moved < 6) return;
      goal.az -= dx * 0.008; goal.pol = Math.max(14 * DEG, Math.min(104 * DEG, goal.pol - dy * 0.008));
      if (reduced()) { cur.az = goal.az; cur.pol = goal.pol; }
      dirty = true; request();
    } else if (ptrs.size === 2) {
      const [a, b] = [...ptrs.values()];
      const d = Math.hypot(a.x - b.x, a.y - b.y);
      if (pinch > 0) { goal.dist = Math.max(2.3, Math.min(5, goal.dist * (pinch / d))); dirty = true; request(); }
      pinch = d; moved = 99;
    }
  });
  const up = (e) => {
    if (!ptrs.has(e.pointerId)) return;
    ptrs.delete(e.pointerId);
    if (moved < 6 && e.type === 'pointerup') {
      const id = pick(e.clientX, e.clientY);
      if (id) select(id, true);
    }
    pinch = 0;
  };
  el.addEventListener('pointerup', up);
  el.addEventListener('pointercancel', up);
  layer.addEventListener('click', (e) => {
    const b = e.target.closest('.hot');
    if (b) select(b.dataset.part, true);
  });

  function layout() {
    const w = container.clientWidth || 1, h = container.clientHeight || 1;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.fov = w / h < 0.8 ? 40 : 32;
    camera.updateProjectionMatrix();
    dirty = true; request();
  }
  const ro = window.ResizeObserver ? new ResizeObserver(layout) : null;
  if (ro) ro.observe(container);

  const v = new T.Vector3(), proj = new T.Vector3();
  function frame() {
    raf = 0;
    if (disposed) return;
    const k = reduced() ? 1 : 0.14;
    const daz = goal.az - cur.az, dpol = goal.pol - cur.pol, dd = goal.dist - cur.dist;
    const moving = Math.abs(daz) > 0.0008 || Math.abs(dpol) > 0.0008 || Math.abs(dd) > 0.002;
    cur.az += daz * k; cur.pol += dpol * k; cur.dist += dd * k;
    const sp = Math.sin(cur.pol);
    camera.position.set(cur.dist * sp * Math.sin(cur.az), cur.dist * Math.cos(cur.pol), cur.dist * sp * Math.cos(cur.az));
    camera.lookAt(target);

    /* 快门按钮与 ISO 按钮按下后回弹；减少动态效果时直接复位 */
    if (state.shutterPulse > 0) {
      M.shBtn.position.y = SH_BTN_Y - 0.032 * state.shutterPulse;
      state.shutterPulse = reduced() ? 0 : Math.max(0, state.shutterPulse - 0.09);
      dirty = true;
    } else if (M.shBtn.position.y !== SH_BTN_Y) {
      M.shBtn.position.y = SH_BTN_Y;
    }
    if (state.isoPulse > 0) {
      M.isoBtn.position.y = ISO_BTN_Y - 0.018 * state.isoPulse;
      state.isoPulse = reduced() ? 0 : Math.max(0, state.isoPulse - 0.12);
      dirty = true;
    } else if (M.isoBtn.position.y !== ISO_BTN_Y) {
      M.isoBtn.position.y = ISO_BTN_Y;
    }

    renderer.render(scene, camera);

    const w = el.clientWidth, h = el.clientHeight;
    const occ = new T.Raycaster();
    Object.keys(SPEC).forEach((id) => {
      v.copy(M.anchors[id]); model.localToWorld(v);
      proj.copy(v).project(camera);
      const x = (proj.x * 0.5 + 0.5) * w, y = (-proj.y * 0.5 + 0.5) * h;
      hot[id].style.transform = 'translate(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px)';
      const dir = v.clone().sub(camera.position);
      const dist = dir.length();
      occ.set(camera.position, dir.normalize());
      const hit = occ.intersectObjects(model.children, true)[0];
      hot[id].classList.toggle('behind', !!hit && hit.distance < dist - 0.06);
    });
    if (moving || state.shutterPulse > 0 || state.isoPulse > 0) { dirty = true; request(); }
  }
  function request() { if (!raf && !disposed) raf = requestAnimationFrame(frame); }

  /* 参数联动：光阑、模式转盘、快门按钮、ISO 按钮、主拨盘、速控转盘
     拨盘按「本次变化量」转动，与真实机身的操作方向只是示意对应，不是逐格复刻。 */
  const state = { aperture: 0.6, mode: 0, iso: 0, shutter: 0, ev: 0, shutterPulse: 0, isoPulse: 0 };
  const SH_BTN_Y = M.shBtn.position.y;
  const ISO_BTN_Y = M.isoBtn.position.y;
  function setParams(p) {
    if (!p) return;
    if (typeof p.aperture === 'number') {
      state.aperture = p.aperture;
      drawIris(M.iris.canvas, p.aperture);
      M.iris.tex.needsUpdate = true;
    }
    if (typeof p.mode === 'number') {
      state.mode = p.mode;
      M.dialSpin.rotation.y = -p.mode * 0.85;
    }
    if (typeof p.iso === 'number') {
      if (p.iso !== state.iso) state.isoPulse = 1;
      state.iso = p.iso;
    }
    if (typeof p.shutter === 'number') {
      const d = p.shutter - state.shutter;
      if (d) M.mainDial.rotation.x += d * 0.5;
      state.shutter = p.shutter;
    }
    if (typeof p.ev === 'number') {
      const d = p.ev - state.ev;
      if (d) M.quickDial.rotation.z -= d * 0.45;
      state.ev = p.ev;
    }
    if (p.shutterPulse) { state.shutterPulse = 1; }
    dirty = true; request();
  }
  function setScreen(canvas) {
    if (!canvas) return;
    const tex = new T.CanvasTexture(canvas);
    tex.colorSpace = T.SRGBColorSpace;
    M.screen.mesh.material = new T.MeshBasicMaterial({ map: tex });
    M.screen.tex = tex;
    dirty = true; request();
  }
  function refreshScreen() { if (M.screen.tex) { M.screen.tex.needsUpdate = true; dirty = true; request(); } }

  function reset() {
    M.mainDial.rotation.x = 0; M.quickDial.rotation.z = 0;
    state.shutter = 0; state.ev = 0;
    setParams({ aperture: 0.6, mode: 0, iso: 0, shutter: 0, ev: 0, shutterPulse: true });
    look(HOME_VIEW);
  }

  function dispose() {
    disposed = true;
    if (raf) cancelAnimationFrame(raf);
    if (ro) ro.disconnect();
    scene.traverse((o) => {
      if (o.geometry) o.geometry.dispose();
      const mats = o.material ? (Array.isArray(o.material) ? o.material : [o.material]) : [];
      mats.forEach((m) => { if (m.map) m.map.dispose(); m.dispose(); });
    });
    renderer.dispose();
    if (renderer.forceContextLoss) renderer.forceContextLoss();
    if (renderer.domElement.parentNode) renderer.domElement.parentNode.removeChild(renderer.domElement);
    if (layer.parentNode) layer.parentNode.removeChild(layer);
  }

  layout();
  look(HOME_VIEW);
  request();

  return {
    select, setParams, setScreen, refreshScreen, reset, dispose, look,
    home: () => look(HOME_VIEW),
    ids: Object.keys(SPEC),
    get selected() { return selected; }
  };
}

window.PLL = window.PLL || {};
window.PLL.Camera3D = {
  create,
  supported: function () {
    try {
      const c = document.createElement('canvas');
      return !!(window.WebGLRenderingContext && (c.getContext('webgl2') || c.getContext('webgl')));
    } catch (e) { return false; }
  }
};
