/* VISUAL / IMAGE ANALYSIS：图片分析训练
   目的：训练用户自己观察、描述、识别、解释、评价一张图片。
   原则：只提问不给标准答案；不虚构自动评分；图片全程在本地处理，不上传。 */
window.PLL = window.PLL || {};
(function () {
"use strict";
var U = PLL.util, esc = U.esc, $ = U.$, $$ = U.$$, on = U.on;

var MAX_SIDE = 1600;          // 超过此边长则等比缩小
var THUMB_SIDE = 240;         // 历史记录缩略图边长
var MAX_RECORDS = 30;
var ACCEPT = ["image/jpeg", "image/png", "image/webp"];
var GUIDE_NAMES = ["无", "三分线", "中心十字", "对角线", "黄金分割"];

var st = null;                // 当前会话
var draftTimer = null;

function blank() {
  return {
    img: null,                // {url,w,h,name,size,source}
    step: 0,
    text: { observe: "", describe: "", explain: "", evaluate: "" },
    fields: {},
    startedAt: U.now()
  };
}
function steps() { return PLL.ANALYSIS_STEPS; }

/* ── 图片处理 ── */
function loadFile(file) {
  if (!file) return;
  if (ACCEPT.indexOf(file.type) < 0) {
    U.ui.toast("仅支持 JPG、PNG、WebP 图片");
    return;
  }
  var url = URL.createObjectURL(file);
  var im = new Image();
  im.onload = function () {
    var w = im.naturalWidth, h = im.naturalHeight;
    var scale = Math.min(1, MAX_SIDE / Math.max(w, h));
    var cw = Math.round(w * scale), ch = Math.round(h * scale);
    var outUrl = url;
    if (scale < 1) {
      var c = document.createElement("canvas");
      c.width = cw; c.height = ch;
      c.getContext("2d").drawImage(im, 0, 0, cw, ch);
      c.toBlob(function (blob) {
        if (!blob) return finishLoad(url, cw, ch, file, "已按原始比例缩小至 " + cw + "×" + ch);
        URL.revokeObjectURL(url);
        finishLoad(URL.createObjectURL(blob), cw, ch, file, "已按原始比例缩小至 " + cw + "×" + ch);
      }, "image/jpeg", 0.9);
      return;
    }
    finishLoad(outUrl, w, h, file, "");
  };
  im.onerror = function () { URL.revokeObjectURL(url); U.ui.toast("这张图片无法读取，请换一张试试"); };
  im.src = url;
}
function finishLoad(url, w, h, file, note) {
  st.img = { url: url, w: w, h: h, name: file.name, size: file.size, source: "upload" };
  st.step = 0;
  st.startedAt = U.now();
  U.ui.toast(note || "图片已载入");
  draw();
}
function loadWork(id) {
  var w = PLL.WORK_BY_ID && PLL.WORK_BY_ID[id];
  if (!w || !w.image) { U.ui.toast("该作品没有可用的图片"); return; }
  st = blank();
  st.img = { url: w.image.src, w: 0, h: 0, name: w.title, size: 0, source: "work", workId: w.id };
  st.step = 0;
  var im = new Image();
  im.onload = function () { st.img.w = im.naturalWidth; st.img.h = im.naturalHeight; draw(); };
  im.onerror = function () { U.ui.toast("作品图片加载失败"); };
  im.src = w.image.src;
}
function clearImage() {
  if (st && st.img && st.img.source === "upload") URL.revokeObjectURL(st.img.url);
  st = blank();
  PLL.store.set("analysis.draft", null);
  draw();
}

/* ── 记录 ── */
function saveDraft() {
  clearTimeout(draftTimer);
  draftTimer = setTimeout(function () {
    if (!st) return;
    var d = { step: st.step, text: st.text, fields: st.fields, startedAt: st.startedAt,
      img: st.img ? { name: st.img.name, w: st.img.w, h: st.img.h, source: st.img.source, workId: st.img.workId } : null };
    PLL.store.set("analysis.draft", d);
  }, 500);
}
function stepDone(s, state) {
  if (s.id === "identify") return Object.keys(state.fields).length > 0;
  return String(state.text[s.id] || "").trim().length >= 10;
}
function doneCount() { return steps().filter(function (s) { return stepDone(s, st); }).length; }

function finish() {
  var rec = {
    id: "an-" + U.now(),
    ts: U.now(),
    image: { name: st.img.name, w: st.img.w, h: st.img.h, source: st.img.source, workId: st.img.workId || null },
    text: Object.assign({}, st.text),
    fields: Object.assign({}, st.fields),
    completed: steps().map(function (s) { return { id: s.id, zh: s.zh, done: stepDone(s, st) }; })
  };
  PLL.store.push("analysis.records", rec, MAX_RECORDS);
  PLL.store.set("analysis.draft", null);
  clearTimeout(draftTimer);
  st = null;                    /* 记录已保存，本次会话结束：回到入口时不残留旧图片 */
  U.ui.toast("分析记录已保存");
  location.hash = "#/analysis/record/" + rec.id;
}

/* ── 渲染 ── */
function render(root, r) {
  var parts = r.path.split("/");
  if (parts[1] === "record" && parts[2]) return recordPage(root, parts[2]);
  if (r.query.work) { st = blank(); loadWork(r.query.work); }
  if (!st) st = blank();
  draw();
}

function draw() {
  var root = $("#main");
  if (!root) return;
  if (!st.img) return pickPage(root);
  root.innerHTML =
   '<div class="page an-page">' +
    '<div class="lab-top">' + U.ui.backLink("#/analysis", "图片分析") +
     '<span class="tag">已载入 ' + esc(st.img.name) + '</span></div>' +
    '<div class="an-layout">' +
     '<div class="an-view" id="anView">' +
      '<div class="an-imgwrap" id="anImgWrap">' +
       '<img id="anImg" src="' + esc(st.img.url) + '" alt="待分析的图片：' + esc(st.img.name) + '">' +
       '<svg class="an-guides" id="anGuides" aria-hidden="true"></svg>' +
      '</div>' +
      '<div class="an-tools">' +
       '<button type="button" class="btn ghost small" id="anZoom">' + PLL.icon("search") + '局部放大</button>' +
       '<button type="button" class="btn ghost small" id="anGuide">' + PLL.icon("grid") + '构图辅助线：<b id="anGuideName">' + GUIDE_NAMES[0] + '</b></button>' +
       '<button type="button" class="btn ghost small" id="anReplace">' + PLL.icon("image") + '更换图片</button>' +
       '<button type="button" class="btn ghost small" id="anClear">' + PLL.icon("cross") + '清除</button>' +
      '</div>' +
      '<p class="an-meta">' + esc(st.img.w + "×" + st.img.h) + ' · 图片仅在本地浏览器中处理，不会上传到任何服务器。</p>' +
     '</div>' +
     '<div class="an-steps">' + stepNav() + stepBody() + stepNavBottom() + '</div>' +
    '</div>' +
    '<div class="an-lightbox" id="anLightbox" hidden></div>' +
   '</div>';
  bind();
}

function pickPage(root) {
  var recs = PLL.store.get("analysis.records") || [];
  root.innerHTML =
   '<div class="page">' +
    U.pageHead("IMAGE ANALYSIS", "图片分析", "训练自己看图的能力：观察 · 描述 · 识别 · 解释 · 评价。") +
    '<div class="an-intro">' +
    '<section class="an-pick">' +
     '<label class="an-drop" id="anDrop" for="anFile">' +
      '<input type="file" id="anFile" accept="image/jpeg,image/png,image/webp" hidden>' +
      '<span class="an-drop-title">选择一张图片开始分析</span>' +
      '<span class="an-drop-sub">点击此处选择或拖入图片 · 支持 JPG / PNG / WebP · 手机可直接从相册选择</span>' +
     '</label>' +
     '<p class="an-privacy">图片只在本机浏览器中读取与显示，不会上传到任何服务器，也不写入本地存储；关闭页面即释放。</p>' +
    '</section>' +
    '<section class="an-how"><h2>这五个步骤在训练什么</h2>' +
     '<ol class="an-howlist">' + steps().map(function (s) {
       return '<li><b>' + s.no + ' ' + esc(s.zh) + '</b><span>' + esc(s.intent) + '</span></li>';
     }).join("") + '</ol>' +
     '<p class="an-note">这里没有标准答案，也不提供自动评分。系统只负责把问题问清楚，记录你写下的内容，并推荐可以对照的知识与作品。</p>' +
    '</section>' +
    '</div>' +
    (recs.length ? '<section class="an-history"><h2>我的分析记录（' + recs.length + '）</h2>' +
      recs.slice().reverse().slice(0, 8).map(function (x) {
        return '<a class="an-rec" href="#/analysis/record/' + esc(x.id) + '"><b>' + esc(x.image.name) + '</b>' +
          '<span>' + new Date(x.ts).toLocaleString("zh-CN") + ' · 完成 ' +
          x.completed.filter(function (c) { return c.done; }).length + '/5 步</span></a>';
      }).join("") + '</section>' : '') +
   '</div>';

  var input = $("#anFile");
  on(input, "change", function () { if (input.files && input.files[0]) { st = blank(); loadFile(input.files[0]); } });
  var drop = $("#anDrop");
  ["dragenter", "dragover"].forEach(function (ev) {
    on(drop, ev, function (e) { e.preventDefault(); drop.classList.add("over"); });
  });
  ["dragleave", "drop"].forEach(function (ev) {
    on(drop, ev, function (e) { e.preventDefault(); drop.classList.remove("over"); });
  });
  on(drop, "drop", function (e) {
    var f = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
    if (f) { st = blank(); loadFile(f); }
  });
}

function stepNav() {
  return '<nav class="an-nav" aria-label="分析步骤">' + steps().map(function (s, i) {
    return '<button type="button" data-step="' + i + '"' + (i === st.step ? ' aria-current="step"' : '') + '>' +
      '<span class="an-nav-no">' + s.no + '</span><span class="an-nav-zh">' + esc(s.zh) + '</span>' +
      (stepDone(s, st) ? '<span class="an-nav-ok" aria-label="已完成">' + PLL.icon("check") + '</span>' : '') + '</button>';
  }).join("") + '</nav>';
}
function stepNavBottom() {
  var n = steps().length, last = st.step === n - 1;
  return '<div class="an-pager">' +
    (st.step > 0 ? '<button type="button" class="btn ghost small" data-step="' + (st.step - 1) + '">上一步</button>' : '<span></span>') +
    (last ? '<button type="button" class="btn" id="anFinish">完成并保存记录' + PLL.icon("check") + '</button>'
          : '<button type="button" class="btn" data-step="' + (st.step + 1) + '">下一步' + '</button>') +
   '</div>';
}
function stepBody() {
  var s = steps()[st.step];
  var prompts = '<ul class="an-prompts">' + s.prompts.map(function (p) { return '<li>' + esc(p) + '</li>'; }).join("") + '</ul>';
  var fields = "";
  if (s.fields) {
    fields = '<div class="an-fields">' + s.fields.map(function (f) {
      var v = st.fields[f.id] || "";
      return '<div class="an-field"><span class="an-field-label">' + esc(f.label) + '</span>' +
        '<div class="an-opts" role="group" aria-label="' + esc(f.label) + '">' +
        f.options.map(function (o) {
          return '<button type="button" data-field="' + f.id + '" data-val="' + esc(o) + '" aria-pressed="' + (v === o) + '">' + esc(o) + '</button>';
        }).join("") + '</div></div>';
    }).join("") + '</div>';
  }
  var val = st.text[s.id] || "";
  return '<section class="an-step">' +
    '<header class="an-step-head"><span class="an-step-no">STEP ' + s.no + ' / ' + esc(s.en) + '</span>' +
     '<h2>' + esc(s.zh) + '</h2><p>' + esc(s.intent) + '</p></header>' +
    '<div class="an-guide"><span class="an-guide-label">带着这些问题去看图</span>' + prompts + '</div>' +
    fields +
    (s.id !== "identify" || true ? '<label class="an-ta-label" for="anTa">你的' + esc(s.zh) + '</label>' +
     '<textarea class="an-ta" id="anTa" placeholder="' + esc(s.placeholder) + '">' + esc(val) + '</textarea>' : '') +
    '<p class="an-tip">' + esc(s.tip) + '</p>' +
   '</section>';
}

function bind() {
  $$("[data-step]").forEach(function (b) {
    on(b, "click", function () { st.step = Number(b.dataset.step); saveDraft(); draw(); });
  });
  $$("[data-field]").forEach(function (b) {
    on(b, "click", function () {
      var f = b.dataset.field, v = b.dataset.val;
      if (st.fields[f] === v) delete st.fields[f]; else st.fields[f] = v;
      saveDraft(); draw();
    });
  });
  var ta = $("#anTa");
  if (ta) {
    on(ta, "input", function () {
      st.text[steps()[st.step].id] = ta.value;
      saveDraft();
      var nav = $(".an-nav");
      if (nav) { var html = stepNav(); var tmp = document.createElement("div"); tmp.innerHTML = html; nav.replaceWith(tmp.firstChild); rebindNav(); }
    });
  }
  on($("#anFinish"), "click", finish);
  on($("#anGuide"), "click", function () {
    st.guide = ((st.guide || 0) + 1) % GUIDE_NAMES.length;
    paintGuides();
  });
  on($("#anReplace"), "click", function () {
    var inp = document.createElement("input");
    inp.type = "file"; inp.accept = "image/jpeg,image/png,image/webp";
    inp.onchange = function () { if (inp.files && inp.files[0]) loadFile(inp.files[0]); };
    inp.click();
  });
  on($("#anClear"), "click", clearImage);
  on($("#anZoom"), "click", openLightbox);
  on($("#anImgWrap"), "click", openLightbox);
  paintGuides();
}
function rebindNav() {
  $$(".an-nav [data-step]").forEach(function (b) {
    on(b, "click", function () { st.step = Number(b.dataset.step); saveDraft(); draw(); });
  });
}

/* ── 构图辅助线 ── */
function paintGuides() {
  var g = (st && st.guide) || 0;
  var el = $("#anGuides"), nm = $("#anGuideName");
  if (nm) nm.textContent = GUIDE_NAMES[g];
  if (!el || !st.img) return;
  if (!g) { el.innerHTML = ""; return; }
  var W = 100, H = 100, s = "";
  var line = function (x1, y1, x2, y2) { s += '<line x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 + '"/>'; };
  if (g === 1) { [33.33, 66.67].forEach(function (v) { line(v, 0, v, H); line(0, v, W, v); }); }
  else if (g === 2) { line(50, 0, 50, H); line(0, 50, W, 50); }
  else if (g === 3) { line(0, 0, W, H); line(W, 0, 0, H); }
  else if (g === 4) {
    var a = 38.2, b = 61.8;
    [a, b].forEach(function (v) { line(v, 0, v, H); line(0, v, W, v); });
  }
  el.setAttribute("viewBox", "0 0 " + W + " " + H);
  el.setAttribute("preserveAspectRatio", "none");
  el.innerHTML = s;
}

/* ── 大图查看与局部放大 ── */
function openLightbox() {
  var lb = $("#anLightbox");
  if (!lb || !st.img) return;
  lb.hidden = false;
  lb.innerHTML =
    '<div class="an-lb-bar">' +
     '<span class="an-lb-name">' + esc(st.img.name) + '</span>' +
     '<span class="an-lb-tools">' +
      '<button type="button" class="btn ghost small" id="lbZoomOut">缩小</button>' +
      '<button type="button" class="btn ghost small" id="lbZoomIn">放大</button>' +
      '<button type="button" class="btn ghost small" id="lbGuide">辅助线：<b id="lbGuideName">' + GUIDE_NAMES[(st.guide || 0)] + '</b></button>' +
      '<button type="button" class="btn ghost small" id="lbClose">' + PLL.icon("cross") + '返回分析</button>' +
     '</span>' +
    '</div>' +
    '<div class="an-lb-scroll" id="lbScroll"><div class="an-lb-inner" id="lbInner">' +
     '<img id="lbImg" src="' + esc(st.img.url) + '" alt="放大查看：' + esc(st.img.name) + '">' +
     '<svg class="an-guides" id="lbGuides" aria-hidden="true"></svg>' +
    '</div></div>' +
    '<p class="an-lb-tip">点击图片可在放大与原始大小之间切换；滚动查看局部。</p>';
  var z = 1;
  function apply() { $("#lbInner").style.width = (z * 100) + "%"; }
  apply();
  on($("#lbZoomIn"), "click", function () { z = Math.min(4, z + 0.5); apply(); });
  on($("#lbZoomOut"), "click", function () { z = Math.max(1, z - 0.5); apply(); });
  on($("#lbImg"), "click", function () { z = z > 1 ? 1 : 2.5; apply(); });
  on($("#lbGuide"), "click", function () {
    st.guide = ((st.guide || 0) + 1) % GUIDE_NAMES.length;
    $("#lbGuideName").textContent = GUIDE_NAMES[st.guide];
    var a = $("#anGuides"), b = $("#lbGuides");
    paintGuides();
    if (a && b) b.innerHTML = a.innerHTML;
    if (b && a) { b.setAttribute("viewBox", a.getAttribute("viewBox")); b.setAttribute("preserveAspectRatio", "none"); }
  });
  on($("#lbClose"), "click", closeLightbox);
  document.addEventListener("keydown", escClose);
}
function escClose(e) { if (e.key === "Escape") closeLightbox(); }
function closeLightbox() {
  var lb = $("#anLightbox");
  if (!lb) return;
  lb.hidden = true; lb.innerHTML = "";
  document.removeEventListener("keydown", escClose);
  paintGuides();
}

/* ── 记录页 ── */
function recordPage(root, id) {
  var recs = PLL.store.get("analysis.records") || [];
  var rec = recs.filter(function (x) { return x.id === id; })[0];
  if (!rec) {
    root.innerHTML = '<div class="page">' + U.pageHead("ERROR", "记录不存在", "这条分析记录可能已被清除。") +
      U.ui.backLink("#/analysis", "返回图片分析") + '</div>';
    return;
  }
  var doneN = rec.completed.filter(function (c) { return c.done; }).length;
  var chs = {};
  steps().forEach(function (s) {
    if (s.fields) s.fields.forEach(function (f) { if (rec.fields[f.id]) chs[f.id] = 1; });
  });
  var focusKey = "full";
  if (rec.fields.lightDir || rec.fields.lightQuality) focusKey = "light";
  if (rec.fields.composition || rec.fields.shot || rec.fields.angle) focusKey = "focus";
  if (rec.fields.tone) focusKey = "color";
  if (rec.fields.depth || rec.fields.focal) focusKey = "depth";
  var focus = PLL.ANALYSIS_FOCUS[focusKey];
  var relChapters = focus.chapters.slice();
  (rec.fields ? Object.keys(rec.fields) : []).forEach(function () {});
  var works = PLL.WORKS.filter(function (w) {
    return w.image && w.knowledge.some(function (k) { return relChapters.indexOf(k) >= 0; });
  }).slice(0, 3);

  var fieldRows = "";
  steps().forEach(function (s) {
    if (!s.fields) return;
    var rows = s.fields.filter(function (f) { return rec.fields[f.id]; });
    if (!rows.length) return;
    fieldRows += '<div class="rec-fields"><h3>' + esc(s.zh) + '阶段识别到的摄影语言</h3><dl>' +
      rows.map(function (f) { return '<dt>' + esc(f.label) + '</dt><dd>' + esc(rec.fields[f.id]) + '</dd>'; }).join("") + '</dl></div>';
  });

  root.innerHTML =
   '<div class="page an-recpage">' +
    '<div class="lab-top">' + U.ui.backLink("#/analysis", "图片分析") + '<span class="tag">' + new Date(rec.ts).toLocaleString("zh-CN") + '</span></div>' +
    U.pageHead("分析记录", rec.image.name, "完成 " + doneN + " / 5 步" + (rec.image.w ? " · 原图 " + rec.image.w + "×" + rec.image.h : "")) +
    '<div class="rec-status">' + rec.completed.map(function (c) {
      return '<span class="rec-chip' + (c.done ? " on" : "") + '">' + (c.done ? PLL.icon("check") : "") + esc(c.zh) + '</span>';
    }).join("") + '</div>' +
    (rec.image.source === "work" && rec.image.workId ? '<p class="rec-src">分析对象为站内作品：<a href="#/works/' + esc(rec.image.workId) + '">查看该作品赏析</a></p>' : '') +
    '<div class="rec-body">' +
     steps().map(function (s) {
       var t = rec.text[s.id] || "";
       if (!t.trim()) return "";
       return '<section class="rec-sec"><h2>' + s.no + ' ' + esc(s.zh) + '</h2><p>' + esc(t) + '</p></section>';
     }).join("") +
     fieldRows +
    '</div>' +
    '<section class="rec-next"><h2>可以对照什么</h2>' +
     '<p class="rec-focus">你这次重点识别的是：<b>' + esc(focus.zh) + '</b>——' + esc(focus.text) + '。</p>' +
     '<div class="chips">' + relChapters.map(U.ui.chapterChip).join("") + '</div>' +
     (works.length ? '<h3>对照经典作品</h3><div class="rec-works">' + works.map(function (w) {
       return '<a class="rec-work" href="#/works/' + esc(w.id) + '"><b>' + esc(w.title) + '</b><span>' + esc(w.author) + '</span></a>';
     }).join("") + '</div>' : '') +
     '<p class="an-note">以上只是内容关联，不代表对你分析的判断。系统不会自动评价你的分析是否正确。</p>' +
    '</section>' +
    '<div class="btn-row"><button type="button" class="btn ghost small" id="recDel">' + PLL.icon("cross") + '删除这条记录</button>' +
     '<a class="btn ghost small" href="#/analysis">开始新的分析</a></div>' +
   '</div>';
  on($("#recDel"), "click", function () {
    var rest = (PLL.store.get("analysis.records") || []).filter(function (x) { return x.id !== id; });
    PLL.store.set("analysis.records", rest);
    U.ui.toast("记录已删除");
    location.hash = "#/analysis";
  });
}

PLL.Analysis = { render: render, reset: function () { st = null; }, loadWork: loadWork };
}());
