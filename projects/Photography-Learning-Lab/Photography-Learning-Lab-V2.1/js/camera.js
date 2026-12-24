/* VISUAL / CAMERA：相机交互教具
   视觉与操作参考：Canon EOS 850D（部件名称、模式与拨盘分工依据佳能官方说明书）。
   备选对照机型：Pentax K-30（仅作对照说明，不与 850D 混用任何按键、拨盘或操作逻辑）。

   纪律：
     1. 模式只用 P / Av / Tv / M，不使用 A / S 代替；
     2. ISO 是独立参数，并说明它与曝光、噪点、参数组合、自动 ISO 的关系；
     3. 所有「自动」参数都按页面写明的简化规则计算，不包装成佳能或宾得的真实测光算法；
     4. 页面必须声明教学简化模拟，不代表完整复刻真实设备。 */
window.PLL = window.PLL || {};
(function () {
"use strict";
var U = PLL.util, esc = U.esc, $ = U.$, $$ = U.$$, on = U.on;

/* ── 参考机型 ── */
var DEVICES = {
  "canon-850d": {
    id: "canon-850d", role: "主参考机型", name: "Canon EOS 850D", en: "CANON EOS 850D",
    modes: ["P", "Tv", "Av", "M"],
    dialNote: "模式转盘分基本拍摄区（场景智能自动、特殊场景 SCN、创意滤镜）与创意拍摄区（P 程序自动曝光、Tv 快门优先自动曝光、Av 光圈优先自动曝光、M 手动曝光）。",
    controlNote: "主拨盘设定快门速度与光圈值；速控转盘设定曝光补偿量与手动曝光的光圈值；ISO 由机顶的 ISO 感光度设置按钮设定。",
    programShift: "P 模式下半按快门后转动主拨盘可更改光圈与快门组合（程序偏移）；测光定时器结束后自动取消，使用闪光灯时无法使用。",
    sources: [
      { label: "佳能官方说明书 · 部件名称", url: "https://cam.start.canon/zh/C002/manual/html/UG-00_Before_0090.html" },
      { label: "佳能官方说明书 · 基本操作", url: "https://cam.start.canon/zh/C002/manual/html/UG-01_Preparations_0080.html" }
    ]
  },
  "pentax-k30": {
    id: "pentax-k30", role: "备选对照机型", name: "Pentax K-30", en: "PENTAX K-30",
    modes: ["P", "Sv", "Tv", "Av", "TAv", "M", "B", "X"],
    dialNote: "模式转盘提供 P 程序自动、Sv 感光度优先、Tv 快门优先、Av 光圈优先、TAv 快门与光圈优先、M 手动、B 门与 X 闪光同步。",
    controlNote: "前拨盘与后拨盘配合：P 模式下前拨盘直接改快门、后拨盘直接改光圈（Hyper Program），绿键复位到程序线；M 模式下配合绿键为 Hyper Manual。",
    programShift: "K-30 的 Hyper Program 与 850D 的程序偏移不是同一个功能：前者是拨盘直接接管某个参数，后者是在程序线附近平移组合。",
    sources: [
      { label: "RICOH IMAGING · K-30 产品页", url: "https://www.ricoh-imaging.co.jp/english/products/k-30/feature/page04.html" },
      { label: "RICOH IMAGING · Hyper Control 说明", url: "https://www.ricoh-imaging.co.jp/english/explore/technic/002/" }
    ]
  }
};
var DEVICE_ORDER = ["canon-850d", "pentax-k30"];

/* ── 部件（顺序即 3D 热点编号，必须与 src/camera3d.js 的 SPEC 顺序一致） ── */
var PARTS = [
 {id:"lens",no:"01",name:"镜头",en:"LENS",official:"EF / EF-S 镜头卡口",chapters:["PH-03","PH-05"],labs:["focal","depth"],
  role:"决定视角与成像范围。焦距越长，视角越窄、主体越大；焦距也影响景深与透视。",
  dynamic:"模型上不可动：换镜头才能改焦距，本页不演示。850D 使用 EF / EF-S 卡口，镜头上没有光圈环。"},
 {id:"aperture",no:"02",name:"光圈",en:"APERTURE",official:"镜头内部光阑",chapters:["PH-04","PH-05"],labs:["exposure","depth"],
  role:"控制进光量与景深。f 值越小光圈越大，进光越多、景深越浅。",
  dynamic:"拖动光圈滑块，镜头内部的光阑随之开合。850D 的光圈值由机身拨盘设定，不是转动镜头上的光圈环。"},
 {id:"shutter",no:"03",name:"快门按钮",en:"SHUTTER BUTTON",official:"快门按钮",chapters:["PH-04"],labs:["exposure"],
  role:"控制曝光时间。时间越长进光越多，但运动物体会拖影。",
  dynamic:"拖动快门滑块，机顶快门按钮会有一次按下再回弹的动作。"},
 {id:"iso",no:"04",name:"ISO 按钮",en:"ISO BUTTON",official:"ISO 感光度设置按钮",chapters:["PH-04","PH-09"],labs:["exposure"],
  role:"ISO 是感光度设置：它放大传感器信号，不改变进光量。ISO 越高画面越亮，但噪点与细节损失越多。",
  dynamic:"拖动 ISO 滑块，机顶的 ISO 感光度设置按钮会有一次按下再回弹的动作。850D 的 ISO 是按钮，不是旋钮。"},
 {id:"dial",no:"05",name:"模式转盘",en:"MODE DIAL",official:"模式转盘",chapters:["PH-04"],labs:["exposure"],
  role:"决定哪些参数由你决定、哪些由相机决定。创意拍摄区为 P / Tv / Av / M。",
  dynamic:"切换 P / Tv / Av / M，转盘转动到对应档位，参数面板的锁定状态同步变化。"},
 {id:"maindial",no:"06",name:"主拨盘",en:"MAIN DIAL",official:"主拨盘",chapters:["PH-04"],labs:["exposure"],
  role:"设定快门速度与光圈值。半按快门后转动它，在 P 模式下做程序偏移。",
  dynamic:"改动光圈或快门时滚轮转动。转动方向只是示意，不逐格复刻真机。"},
 {id:"quickdial",no:"07",name:"速控转盘",en:"QUICK CONTROL DIAL",official:"速控转盘",chapters:["PH-04","PH-09"],labs:["exposure"],
  role:"设定曝光补偿量，以及手动曝光下的光圈值。",
  dynamic:"改动曝光补偿时圆盘转动。850D 的速控转盘在机背右侧。"},
 {id:"focus",no:"08",name:"对焦",en:"FOCUS",official:"对焦环 / 自动对焦点选择按钮",chapters:["PH-05"],labs:["depth"],
  role:"决定哪一层是清晰的。对焦点之外的区域会逐渐模糊，模糊范围即景深。",
  dynamic:"模型上不可动：对焦需要实时画面，本页不模拟。"},
 {id:"viewfinder",no:"09",name:"取景器",en:"VIEWFINDER",official:"取景器目镜",chapters:["PH-10","PH-11"],labs:["composition","framing"],
  role:"决定画框：景别、角度与构图都在取景时完成，后期裁切无法补回。",
  dynamic:"模型上不可动：取景是一个持续判断的过程，无法用静态模型演示。"},
 {id:"metering",no:"10",name:"测光与曝光",en:"METERING & AE LOCK",official:"自动曝光锁 / 闪光曝光锁按钮",chapters:["PH-04","PH-09"],labs:["exposure"],
  role:"相机判断画面亮度并给出曝光建议。曝光补偿就是在测光结果上做加减。",
  dynamic:"模型上不可动：测光依赖真实画面亮度，本页只提供曝光补偿滑块。"},
 {id:"whitebalance",no:"11",name:"白平衡",en:"WHITE BALANCE",official:"上 / 白平衡选择按钮",chapters:["PH-07"],labs:["whitebalance"],
  role:"校正光源色温带来的偏色。设定值高于光源色温画面偏暖，低于则偏冷。",
  dynamic:"模型上不可动：色温变化在实验页演示更清楚。850D 的白平衡在机背十字键的上键。"},
 {id:"flash",no:"12",name:"闪光灯",en:"FLASH",official:"内置闪光灯 / 热靴",chapters:["PH-08","PH-12"],labs:["light"],
  role:"提供可控的人造光。直闪偏硬、跳闪与柔光附件更柔。",
  dynamic:"模型上不可动：闪光效果需要真实布光环境。"}
];
var BY = {}; PARTS.forEach(function (p) { BY[p.id] = p; });
var LABELS = {}; PARTS.forEach(function (p) { LABELS[p.id] = p.name; });

/* ── 曝光模型（教学简化，不是任何品牌的测光算法） ──
   基准组合（偏移 0）：f/5.6 · 1/60s · ISO 200。
   每一档 = 光量 2 倍。
   光圈索引越大 = f 值越大 = 进光越少 → 负；
   快门索引越大 = 时间越长 = 进光越多 → 正；
   ISO 索引越大 = 信号放大越多 → 正。 */
var AP = [1.4, 2, 2.8, 4, 5.6, 8, 11, 16, 22];
var SH = ["1/1000", "1/500", "1/250", "1/125", "1/60", "1/30", "1/15", "1/8", "1/4"];
var ISO = [50, 100, 200, 400, 800, 1600, 3200];
/* 顺序与官方创意拍摄区一致；索引含义：0 手动 1 光圈优先 2 快门优先 3 程序自动 */
var MODES = ["M", "Av", "Tv", "P"];
var MODE_NAME = { M: "手动曝光", Av: "光圈优先自动曝光", Tv: "快门优先自动曝光", P: "程序自动曝光" };
var MODE_RULE = {
  M: "三个参数都由你决定，相机不干预。真实机身上你参考取景器里的曝光量指示标尺判断偏差。",
  Av: "你设定光圈与 ISO，相机按场景亮度自动给出快门速度。真实机身上光圈值闪烁表示曝光不足或过度。",
  Tv: "你设定快门与 ISO，相机按场景亮度自动给出光圈值。真实机身上光圈值闪烁表示曝光不足或过度。",
  P: "你设定 ISO，相机同时给出光圈与快门。真实机身上半按快门后转动主拨盘可做程序偏移。"
};
var DEFS = [
 {id:"aperture", label:"光圈", stops:AP, fmt:function (v) { return "f/" + AP[v]; }},
 {id:"shutter",  label:"快门", stops:SH, fmt:function (v) { return SH[v]; }},
 {id:"iso",      label:"ISO",  stops:ISO, fmt:function (v) { return "ISO " + ISO[v]; }}
];
var CTRL_DEFAULT = { aperture: 4, shutter: 4, iso: 2, mode: 0, ev: 0 };
var EV_MIN = -2, EV_MAX = 2;

function exposureOffset(p) { return (4 - p.aperture) + (p.shutter - 4) + (p.iso - 2); }
function clampIdx(v, n) { return Math.max(0, Math.min(n - 1, v)); }

/* 按模式把「相机负责的参数」算出来。返回 {params, locked, outOfRange}
   简化规则：场景亮度恒定为基准水平，Av / Tv / P 只是按上面那条档位等式反解另一个参数。 */
function solve(p) {
  var q = { aperture: p.aperture, shutter: p.shutter, iso: p.iso };
  var locked = { aperture: false, shutter: false, iso: false }, out = false, max = {};
  DEFS.forEach(function (d) { max[d.id] = d.stops.length - 1; });

  if (p.mode === 1) {                       // Av：相机算快门
    locked.shutter = true;
    q.shutter = p.ev + p.aperture - p.iso + 2;
    if (q.shutter < 0 || q.shutter > max.shutter) { out = true; q.shutter = clampIdx(q.shutter, SH.length); }
  } else if (p.mode === 2) {                // Tv：相机算光圈
    locked.aperture = true;
    q.aperture = p.shutter + p.iso - 2 - p.ev;
    if (q.aperture < 0 || q.aperture > max.aperture) { out = true; q.aperture = clampIdx(q.aperture, AP.length); }
  } else if (p.mode === 3) {                // P：相机同时算光圈与快门
    locked.aperture = true; locked.shutter = true;
    q.aperture = Math.round(4 + (p.iso - 2) / 2);
    q.aperture = clampIdx(q.aperture, AP.length);
    q.shutter = p.ev + q.aperture - p.iso + 2;
    if (q.shutter < 0 || q.shutter > max.shutter) { out = true; q.shutter = clampIdx(q.shutter, SH.length); }
  }
  return { params: q, locked: locked, outOfRange: out };
}

/* 取景画面：相对曝光档位 → 亮度（教学示意） */
function drawFrame(canvas, offset) {
  if (!canvas) return;
  var c = canvas.getContext("2d"); if (!c) return;
  var w = canvas.width, h = canvas.height;
  var k = Math.max(.16, Math.min(1.95, Math.pow(2, offset / 1.7)));
  function L(v) { return Math.max(0, Math.min(255, Math.round(v * k))); }
  var sky = c.createLinearGradient(0, 0, 0, h * .64);
  sky.addColorStop(0, "rgb(" + L(92) + "," + L(120) + "," + L(140) + ")");
  sky.addColorStop(1, "rgb(" + L(196) + "," + L(190) + "," + L(166) + ")");
  c.fillStyle = sky; c.fillRect(0, 0, w, h * .64);
  c.fillStyle = "rgb(" + L(78) + "," + L(96) + "," + L(88) + ")";
  c.beginPath(); c.moveTo(0, h * .64); c.lineTo(w * .20, h * .40); c.lineTo(w * .46, h * .64); c.fill();
  c.beginPath(); c.moveTo(w * .36, h * .64); c.lineTo(w * .74, h * .32); c.lineTo(w, h * .64); c.fill();
  c.fillStyle = "rgb(" + L(116) + "," + L(110) + "," + L(92) + ")"; c.fillRect(0, h * .64, w, h * .36);
  c.fillStyle = "rgb(" + L(214) + "," + L(202) + "," + L(164) + ")"; c.fillRect(w * .60, h * .26, 22, 22);
  c.fillStyle = "rgb(" + L(168) + "," + L(158) + "," + L(138) + ")"; c.fillRect(w * .10, h * .48, 52, 72);
  c.fillStyle = "rgb(" + L(42) + "," + L(48) + "," + L(52) + ")";
  c.beginPath(); c.arc(w * .46, h * .50, 18, 0, Math.PI * 2); c.fill();
  c.fillRect(w * .425, h * .53, 44, 66); c.fillRect(w * .43, h * .72, 16, 42); c.fillRect(w * .48, h * .72, 16, 42);
}

var cam = null, params = null, canvas = null, loadToken = 0, loading = null;
var cur = null;      // solve() 的结果

/* 3D 打包文件约 579 KB，仅在进入相机页时按需加载 */
function load3D(cb) {
  if (window.PLL.Camera3D) return cb(true);
  if (!loading) {
    loading = new Promise(function (resolve) {
      var s = document.createElement("script");
      s.src = "js/camera3d.js";
      s.onload = function () { resolve(!!window.PLL.Camera3D); };
      s.onerror = function () { resolve(false); };
      document.head.appendChild(s);
    });
  }
  loading.then(cb);
}

function currentDevice() {
  var id = PLL.store.get("camera.device") || "canon-850d";
  return DEVICES[id] ? id : "canon-850d";
}

function render(root, r) {
  var last = PLL.store.get("camera.lastPart") || "aperture";
  if (!BY[last]) last = "aperture";
  var want = (r && r.query && r.query.part) || "";
  if (BY[want]) last = want;
  var saved = PLL.store.get("camera.params") || {};
  params = Object.assign({}, CTRL_DEFAULT, saved);
  if (params.mode < 0 || params.mode > 3) params.mode = 0;
  if (!(params.ev >= EV_MIN && params.ev <= EV_MAX)) params.ev = 0;
  DEFS.forEach(function (d) {
    var v = params[d.id];
    if (typeof v !== "number" || v < 0 || v > d.stops.length - 1) params[d.id] = CTRL_DEFAULT[d.id];
  });
  var devId = currentDevice();

  root.innerHTML =
   '<div class="page cam-page">' +
    '<div class="lab-top">' + U.ui.backLink("#/visual", "视觉学习") + '<span class="tag">CAMERA</span></div>' +
    '<header class="page-head cam-head"><div class="kicker">视觉教具</div><h1>相机交互教具</h1>' +
     '<p class="lead">转动模型、点选部件，看它对应哪一章知识与哪个实验；再用曝光参数面板体会 M / Av / Tv / P 的分工。</p>' +
     '<p class="cam-disclaimer"><b>本交互模型以指定相机为视觉与操作参考，部分功能为教学简化模拟，不代表完整复刻真实设备。</b>' +
      '主参考机型为 Canon EOS 850D；Pentax K-30 只作备选对照，两者不混用任何按键、拨盘或操作逻辑。</p></header>' +
    '<div class="cam-layout">' +
     '<div class="cam-stage" id="camStage">' +
      '<div class="cam3d" id="cam3d"><p class="cam-fallback">正在加载模型…</p></div>' +
      '<div class="cam-bar"><button class="btn ghost small" id="camHome">' + '复位视角</button>' +
       '<span class="cam-hint">拖动旋转 · 点选圆点</span></div>' +
      '<div class="cam-parts" id="partStrip" role="group" aria-label="相机部件"></div>' +
     '</div>' +
     '<div class="cam-side">' +
      '<section class="part-panel" id="partPanel" aria-live="polite"></section>' +
      '<section class="cam-params">' +
       '<div class="cam-params-head"><h2>曝光参数</h2><span class="cam-mode" id="camMode"></span></div>' +
       '<div class="mode-row" id="modeRow" role="group" aria-label="曝光模式"></div>' +
       '<p class="cam-rule" id="camRule"></p>' +
       '<div id="camCtrls"></div>' +
       '<div class="ctrl"><div class="ctrl-head"><label for="cc_ev">曝光补偿</label><output id="co_ev">0 EV</output></div>' +
        '<input type="range" id="cc_ev" min="' + EV_MIN + '" max="' + EV_MAX + '" step="1" value="' + params.ev + '">' +
        '<div class="scale"><span>−2 EV</span><span>+2 EV</span></div>' +
        '<p class="ctrl-note" id="evNote">曝光补偿只在 Av / Tv / P 档生效：它告诉相机把自动结果调亮或调暗。</p></div>' +
       '<div class="cam-readout" id="camReadout" aria-live="polite"></div>' +
      '</section>' +
      '<figure class="cam-frame"><canvas id="camCanvas" width="640" height="400" aria-label="取景画面示意，随曝光参数变亮或变暗"></canvas>' +
       '<figcaption>取景画面示意 · 亮度随曝光参数变化</figcaption></figure>' +
     '</div>' +
    '</div>' +

    '<section class="cam-iso"><h2>ISO 是什么</h2>' +
     '<p>ISO 是<b>感光度设置</b>：它放大传感器读出的信号，<b>不改变进光量</b>。光圈与快门决定有多少光进来，ISO 决定这些光被放大多少。</p>' +
     '<dl class="cam-iso-dl">' +
      '<dt>与曝光</dt><dd>ISO 每升高一档，画面亮度相当于多一档曝光；在本页的档位模型里，它与光圈、快门按同一单位互相折算。</dd>' +
      '<dt>与噪点</dt><dd>ISO 越高，信号被放大得越多，噪点与细节损失越明显。提高 ISO 换来的亮度是有代价的。</dd>' +
      '<dt>与参数组合</dt><dd>提高 ISO 可以换更快的快门或更小的光圈。等效曝光成立，但景深、动态效果与噪点并不相同——这三项不能靠 ISO 互相抵消。</dd>' +
      '<dt>与自动 ISO</dt><dd>自动 ISO 由相机在你设定的范围内自动选择。本教具<b>不模拟自动 ISO</b>：这里的 ISO 始终由你手动设定，850D 上的自动 ISO 需要在菜单里另设。</dd>' +
     '</dl></section>' +

    '<section class="lab-scope"><h2>教学模拟的范围与限制</h2><dl>' +
     '<dt>性质</dt><dd>程序化 3D 模型 + 参数驱动的示意画面。部件名称与布局以 Canon EOS 850D 官方说明书为参考，比例、材质与细节均为示意。</dd>' +
     '<dt>简化规则</dt><dd>场景亮度恒定为基准水平；基准组合 f/5.6 · 1/60s · ISO 200 为 0 档；每一档等于光量 2 倍；偏移量 =（4 − 光圈索引）+（快门索引 − 4）+（ISO 索引 − 2）。Av / Tv / P 档的「自动」只是按这条等式反解另一个参数。</dd>' +
     '<dt>不是真实算法</dt><dd>上面的计算是本项目自定的教学简化，<b>不是佳能或宾得的测光与曝光算法</b>，也不代表任何机型的实际曝光结果。</dd>' +
     '<dt>演示范围</dt><dd>光阑、快门按钮、ISO 按钮、模式转盘、主拨盘与速控转盘随参数联动；12 个部件均可点选并给出作用说明与关联内容。</dd>' +
     '<dt>不包含</dt><dd>真实测光系统与测光模式、安全快门、镜头最大光圈限制、自动 ISO、程序偏移、场景亮度变化、闪光灯效果。越界时取最近档位并在读数区提示。</dd>' +
    '</dl></section>' +

    '<section class="cam-devices"><h2>参考机型与备选对照</h2>' +
     '<div class="dev-tabs" role="tablist">' + DEVICE_ORDER.map(function (id) {
       var d = DEVICES[id];
       return '<button type="button" role="tab" data-dev="' + id + '" aria-pressed="' + (id === devId) + '">' +
         '<span class="dev-role">' + esc(d.role) + '</span><b>' + esc(d.name) + '</b></button>';
     }).join("") + '</div>' +
     '<div class="dev-panel" id="devPanel"></div>' +
     '<p class="hint">切换标签只改变这块说明文字。上方的机身模型、部件与参数面板始终以 Canon EOS 850D 为准；Pentax K-30 的按键、拨盘与操作逻辑不会出现在 850D 机身上。</p>' +
    '</section>' +
   '</div>';

  canvas = $("#camCanvas");
  buildStrip(last);
  buildControls();
  buildModes();
  paint();
  select(last, false);
  paintDevice(devId);

  var token = ++loadToken;
  load3D(function (ok) {
    if (token !== loadToken) return;
    var host = $("#cam3d");
    if (!host) return;
    if (!ok || !PLL.Camera3D.supported()) return fallback();
    host.innerHTML = "";
    try {
      cam = PLL.Camera3D.create(host, { labels: LABELS, onSelect: function (id) { select(id, false); } });
      cam.setScreen(canvas);
      pushTo3D(false);
      cam.select(last, false);
    } catch (e) { cam = null; fallback(); }
  });

  on($("#camHome"), "click", function () { if (cam) cam.home(); });
  $$("[data-dev]").forEach(function (b) {
    on(b, "click", function () {
      var id = b.dataset.dev;
      PLL.store.set("camera.device", id);
      $$("[data-dev]").forEach(function (x) { x.setAttribute("aria-pressed", String(x.dataset.dev === id)); });
      paintDevice(id);
    });
  });
}

function paintDevice(id) {
  var d = DEVICES[id], host = $("#devPanel");
  if (!d || !host) return;
  host.innerHTML =
    '<div class="dev-head"><span class="mono">' + esc(d.en) + '</span><h3>' + esc(d.name) + '</h3>' +
     '<span class="tag">' + esc(d.role) + '</span></div>' +
    '<dl class="dev-dl">' +
     '<dt>模式转盘</dt><dd><span class="dev-modes">' + d.modes.map(function (m) { return '<span class="mono">' + esc(m) + '</span>'; }).join("") + '</span><p>' + esc(d.dialNote) + '</p></dd>' +
     '<dt>拨盘与按钮</dt><dd>' + esc(d.controlNote) + '</dd>' +
     '<dt>程序偏移</dt><dd>' + esc(d.programShift) + '</dd>' +
     '<dt>官方资料</dt><dd>' + d.sources.map(function (s) {
       return '<a href="' + esc(s.url) + '" target="_blank" rel="noopener noreferrer">' + esc(s.label) + '</a>';
     }).join(" · ") + '</dd>' +
    '</dl>' +
    (id === "pentax-k30"
      ? '<p class="note warn"><b>备选对照</b><p>K-30 的 Sv、TAv、B 门、X 闪光同步与 Hyper Program / Hyper Manual 都不在 850D 上，本页也不模拟它们。</p></p>'
      : '');
}

function fallback() {
  var s = $("#cam3d");
  if (s) s.innerHTML = '<p class="cam-fallback">当前设备不支持 WebGL，3D 模型不可用。仍可通过下方部件条与参数面板学习。</p>';
}
function apertureOpen() { return 1 - cur.params.aperture / (AP.length - 1); }
function pushTo3D(pulse) {
  if (!cam) return;
  cam.setParams({
    aperture: apertureOpen(),
    mode: params.mode,
    iso: cur.params.iso / (ISO.length - 1),
    shutter: cur.params.shutter / (SH.length - 1),
    ev: params.ev,
    shutterPulse: !!pulse
  });
}

function buildStrip(id) {
  $("#partStrip").innerHTML = PARTS.map(function (x) {
    return '<button type="button" data-strip="' + x.id + '" aria-pressed="' + (x.id === id) + '">' + x.no + ' ' + esc(x.name) + '</button>';
  }).join("");
  $$("[data-strip]").forEach(function (b) { on(b, "click", function () { select(b.dataset.strip, true); }); });
}
function buildControls() {
  $("#camCtrls").innerHTML = DEFS.map(function (d) {
    return '<div class="ctrl" data-ctrlbox="' + d.id + '"><div class="ctrl-head"><label for="cc_' + d.id + '">' + d.label + '</label>' +
      '<output id="co_' + d.id + '">' + d.fmt(params[d.id]) + '</output></div>' +
      '<input type="range" id="cc_' + d.id + '" data-ctrl="' + d.id + '" min="0" max="' + (d.stops.length - 1) + '" step="1" value="' + params[d.id] + '">' +
      '<div class="scale"><span>' + d.fmt(0) + '</span><span>' + d.fmt(d.stops.length - 1) + '</span></div>' +
      '<p class="ctrl-note" id="cn_' + d.id + '" hidden></p></div>';
  }).join("");
  $$("[data-ctrl]").forEach(function (inp) {
    on(inp, "input", function () {
      params[inp.dataset.ctrl] = Number(inp.value);
      paint(inp.dataset.ctrl === "shutter");
    });
  });
  on($("#cc_ev"), "input", function () { params.ev = Number($("#cc_ev").value); paint(false); });
}
function buildModes() {
  $("#modeRow").innerHTML = MODES.map(function (m, i) {
    return '<button type="button" data-mode="' + i + '" aria-pressed="' + (params.mode === i) + '">' + m + '</button>';
  }).join("");
  $$("[data-mode]").forEach(function (b) {
    on(b, "click", function () { params.mode = Number(b.dataset.mode); paint(false); });
  });
}
function paint(pulseShutter) {
  cur = solve(params);
  var p = cur.params;

  DEFS.forEach(function (d) {
    var i = $("#cc_" + d.id), o = $("#co_" + d.id), n = $("#cn_" + d.id), box = $('[data-ctrlbox="' + d.id + '"]');
    var locked = cur.locked[d.id];
    /* 自动档：把相机算出的值写回，滑块与读数保持一致（切回手动档时沿用当前值） */
    if (locked) params[d.id] = p[d.id];
    if (i) { i.value = params[d.id]; i.disabled = locked; }
    if (o) o.textContent = d.fmt(p[d.id]);
    if (box) box.classList.toggle("is-auto", locked);
    if (n) {
      if (locked) { n.hidden = false; n.textContent = "由相机按本页简化规则自动给出"; }
      else { n.hidden = true; }
    }
  });
  var ev = $("#cc_ev"), evOut = $("#co_ev");
  if (ev) { ev.value = params.ev; ev.disabled = params.mode === 0; }
  if (evOut) evOut.textContent = (params.ev > 0 ? "+" : "") + params.ev + " EV";
  var evNote = $("#evNote");
  if (evNote) evNote.textContent = params.mode === 0
    ? "手动曝光下曝光补偿不起作用：你直接控制全部三个参数。"
    : "曝光补偿只在 Av / Tv / P 档生效：它告诉相机把自动结果调亮或调暗。";

  $$("[data-mode]").forEach(function (b) {
    b.setAttribute("aria-pressed", String(Number(b.dataset.mode) === params.mode));
  });
  var md = $("#camMode");
  if (md) md.textContent = MODES[params.mode] + " · " + MODE_NAME[MODES[params.mode]];
  var rule = $("#camRule");
  if (rule) rule.textContent = MODE_RULE[MODES[params.mode]];

  var off = exposureOffset(p);
  drawFrame(canvas, off);
  var ro = $("#camReadout");
  if (ro) {
    ro.innerHTML =
      '<div class="ro-line"><span>相对基准曝光</span><b>' + (off > 0 ? "+" : "") + off + ' 档</b></div>' +
      '<div class="ro-line"><span>当前组合</span><b>f/' + AP[p.aperture] + ' · ' + SH[p.shutter] + 's · ISO ' + ISO[p.iso] + '</b></div>' +
      (cur.outOfRange ? '<p class="ro-warn">目标值超出可用范围，相机只能取到最近的档位，实际曝光与目标不完全一致。</p>' : '') +
      (params.mode === 0 ? '' : '<p class="ro-note">基准组合为 f/5.6 · 1/60s · ISO 200（偏移 0 档）。这是本项目的教学基准，不是任何机型的测光结果。</p>');
  }
  pushTo3D(pulseShutter);
  PLL.store.set("camera.params", params);
}

function select(id, fromUser) {
  if (!BY[id]) id = "aperture";
  var p = BY[id];
  $$("[data-strip]").forEach(function (b) { b.setAttribute("aria-pressed", String(b.dataset.strip === id)); });
  var chapters = p.chapters.map(function (cid) {
    var k = PLL.knowledgeById(cid);
    return k ? '<a class="chip" href="#/learn/' + cid + '"><span class="mono">' + cid + '</span>' + esc(k.title) + '</a>' : '';
  }).join("");
  var labs = p.labs.map(function (lid) {
    var l = PLL.LABS_BY_ID[lid];
    return l ? '<a class="chip" href="#/lab/' + lid + '">' + PLL.icon("eye") + esc(l.title) + '</a>' : '';
  }).join("");
  $("#partPanel").innerHTML =
    '<div class="part-no">' + p.no + ' / ' + p.en + '</div>' +
    '<h2>' + esc(p.name) + '</h2>' +
    '<p class="part-official">850D 官方部件名：' + esc(p.official) + '</p>' +
    '<p class="part-role">' + esc(p.role) + '</p>' +
    '<p class="part-dyn">' + esc(p.dynamic) + '</p>' +
    '<div class="part-links"><span class="part-links-label">相关知识</span>' + chapters + '</div>' +
    '<div class="part-links"><span class="part-links-label">相关实验</span>' + labs + '</div>';
  PLL.store.set("camera.lastPart", id);
  if (cam && fromUser) cam.select(id, true);
  if (fromUser) {
    var st = $("#partStrip [data-strip='" + id + "']");
    if (st && st.scrollIntoView) st.scrollIntoView({ block: "nearest", inline: "nearest" });
    /* 移动端：点选后把部件说明滚到可见区域，避免被底部导航遮住 */
    var panel = $("#partPanel");
    if (panel && window.innerWidth <= 760) {
      var b = panel.getBoundingClientRect();
      var tabTop = window.innerHeight - 84;
      if (b.top > tabTop - 40 || b.bottom > tabTop) {
        window.scrollTo({ top: window.scrollY + b.top - 76, behavior: U.sb() });
      }
    }
  }
}

function dispose() { loadToken++; if (cam) { cam.dispose(); cam = null; } }

PLL.Camera = {
  render: render, parts: PARTS, devices: DEVICES, dispose: dispose,
  drawFrame: drawFrame, exposureOffset: exposureOffset, solve: solve
};
}());
