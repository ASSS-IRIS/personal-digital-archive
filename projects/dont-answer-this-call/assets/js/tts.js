/* 语音朗读（Web Speech API）
   职责：只负责“把文字读出来”，不渲染界面、不管理场景。
   - 与 Sfx 音效系统完全独立：关闭提示音不会关闭朗读。
   - 同一时刻只有一个朗读任务；再次播放会取消上一条。
   - 长文本自动分段，规避部分 Android 浏览器截断。
   - 不支持 speechSynthesis 时返回 false，由调用方降级为文字。
   事件：document 上派发 fanzha:tts，detail:
     { supported, enabled, state: idle|playing|paused|unsupported, id, label, index, total } */
window.TTS = (function () {
  'use strict';

  var synth = window.speechSynthesis;
  var Utter = window.SpeechSynthesisUtterance;
  var supported = !!(synth && Utter);

  var enabled = true;
  var state = supported ? 'idle' : 'unsupported';
  var job = null;          // { id, label, items, segs, index, rate }
  var voice = null;
  var watchdog = null;
  var watchdogTries = 0;

  try {
    if (window.sessionStorage.getItem('fanzha_tts') === '0') enabled = false;
  } catch (e) { /* 忽略隐私模式异常 */ }

  function emit() {
    var seg = (job && job.segs.length)
      ? job.segs[Math.min(job.index, job.segs.length - 1)]
      : null;
    document.dispatchEvent(new CustomEvent('fanzha:tts', {
      detail: {
        supported: supported,
        enabled: enabled,
        state: state,
        id: job ? job.id : '',
        label: job ? job.label : '',
        index: job ? job.index : 0,
        item: seg ? seg.item : 0,
        total: job ? job.segs.length : 0
      }
    }));
  }

  function clearWatchdog() {
    if (watchdog) {
      window.clearTimeout(watchdog);
      watchdog = null;
    }
  }

  function voices() {
    if (!supported) return [];
    try { return synth.getVoices() || []; } catch (e) { return []; }
  }

  function ensureVoice() {
    var list = voices();
    if (!list.length) return null;
    if (voice && list.indexOf(voice) > -1) return voice;

    var zh = list.filter(function (v) { return /^zh/i.test(v.lang || ''); });
    var pool = zh.length ? zh : list;

    /* 微软免费音色优先，成熟女声优先：
       慧慧 / 晓伊 / 瑶瑶 / 晓涵，其次晓晓；男声只在没有女声时使用。
       没有微软音色时，再退回系统中文语音。 */
    function score(v) {
      var n = v.name || '';
      var s = 0;
      if (/microsoft/i.test(n)) s += 100;
      if (/online|natural/i.test(n)) s += 30;
      if (/huihui|慧慧/i.test(n)) s += 60;
      else if (/xiaoyi|晓伊|xiao.?yi/i.test(n)) s += 55;
      else if (/yaoyao|瑶瑶|xiaohan|晓涵|xiaomeng|晓梦|tingting|婷婷/i.test(n)) s += 45;
      else if (/xiaoxiao|晓晓/i.test(n)) s += 15;
      if (/female|女/i.test(n)) s += 10;
      if (/kangkang|yunxi|yunyang|yunjian|male|男/i.test(n)) s -= 35;
      if (/^zh[-_]?(cn|hans)/i.test(v.lang || '')) s += 6;
      if (v.localService) s += 3;
      return s;
    }

    voice = pool.slice().sort(function (a, b) { return score(b) - score(a); })[0];
    return voice;
  }

  /* 按标点切句，再按 90 字合并；超长句硬切。 */
  function splitText(text) {
    var clean = String(text == null ? '' : text).replace(/\s+/g, ' ').trim();
    if (!clean) return [];

    var parts = clean.match(/[^。！？!?；;\n]+[。！？!?；;]?/g) || [clean];
    var out = [];
    var buf = '';

    function flush() {
      if (buf) { out.push(buf); buf = ''; }
    }

    parts.forEach(function (part) {
      part = part.trim();
      if (!part) return;

      if (part.length > 90) {
        flush();
        for (var i = 0; i < part.length; i += 80) {
          out.push(part.slice(i, i + 80));
        }
        return;
      }

      if ((buf + part).length > 90) flush();
      buf += part;
    });
    flush();
    return out;
  }

  function finish() {
    clearWatchdog();
    job = null;
    state = 'idle';
    emit();
  }

  function stop() {
    if (!supported) return;
    clearWatchdog();
    job = null;
    if (state !== 'idle') state = 'idle';
    try { synth.cancel(); } catch (e) { /* 忽略 */ }
    emit();
  }

  function speakNext() {
    if (!job || !enabled) return;

    if (job.index >= job.segs.length) {
      finish();
      return;
    }

    var seg = job.segs[job.index];
    var utter = new Utter(seg.text);
    utter.lang = 'zh-CN';
    utter.rate = job.rate;
    utter.pitch = 0.97;
    utter.volume = 1;
    var v = ensureVoice();
    if (v) utter.voice = v;

    var settled = false;
    var myJob = job;

    function next(ok) {
      if (settled) return;
      settled = true;
      clearWatchdog();
      if (!job || job !== myJob) return;
      watchdogTries = 0;
      job.index += 1;
      if (job.index >= job.segs.length) finish();
      else { emit(); speakNext(); }
    }

    utter.onend = function () { next(true); };
    utter.onerror = function (e) {
      var err = e && e.error;
      if (err === 'interrupted' || err === 'canceled') return;
      next(false);
    };

    emit();

    try {
      synth.speak(utter);
    } catch (e) {
      next(false);
      return;
    }

    /* 看门狗：少数浏览器不派发 end，避免整段朗读卡死 */
    var estimate = Math.max(5000, seg.text.length * 280 + 2600);
    function guard() {
      watchdog = window.setTimeout(function () {
        if (!job || job !== myJob || settled) return;
        watchdogTries += 1;

        if (watchdogTries === 1 && synth.speaking && !synth.paused) {
          guard();
          return;
        }
        try { synth.cancel(); } catch (e) { /* 忽略 */ }
        next(false);
      }, estimate);
    }
    guard();
  }

  function speakList(items, opts) {
    opts = opts || {};
    if (!supported) { emit(); return false; }
    if (!enabled) {
      document.dispatchEvent(new CustomEvent('fanzha:tts-off'));
      emit();
      return false;
    }

    var list = (items || []).filter(function (it) { return it && it.text; });
    if (!list.length) return false;

    stop();

    var segs = [];
    list.forEach(function (it, itemIndex) {
      splitText(it.text).forEach(function (piece) {
        segs.push({ text: piece, item: itemIndex });
      });
    });
    if (!segs.length) return false;

    job = {
      id: opts.id || 'tts',
      label: opts.label || '',
      items: list,
      segs: segs,
      index: 0,
      rate: opts.rate || 0.94
    };
    state = 'playing';
    watchdogTries = 0;
    emit();
    speakNext();
    return true;
  }

  function speak(text, opts) {
    opts = opts || {};
    return speakList([{ text: text, key: opts.key || '' }], opts);
  }

  function pause() {
    if (!supported || !job) return;
    try { synth.pause(); } catch (e) { return; }
    state = 'paused';
    clearWatchdog();
    emit();
  }

  function resume() {
    if (!supported || !job) return;
    try { synth.resume(); } catch (e) { return; }
    state = 'playing';
    emit();

    /* 部分 Android 浏览器 resume 无效：换一个任务对象重播当前段，
       旧语音的 end/error 回调会因 job 不匹配而失效，避免重复推进。 */
    window.setTimeout(function () {
      if (!job || state !== 'playing' || synth.speaking || synth.pending) return;
      var old = job;
      job = {
        id: old.id, label: old.label, items: old.items,
        segs: old.segs, index: old.index, rate: old.rate
      };
      try { synth.cancel(); } catch (e) { /* 忽略 */ }
      watchdogTries = 0;
      speakNext();
    }, 420);
  }

  function togglePlay() {
    if (state === 'playing') pause();
    else if (state === 'paused') resume();
  }

  function setOn(on) {
    enabled = !!on;
    try { window.sessionStorage.setItem('fanzha_tts', enabled ? '1' : '0'); } catch (e) { /* 忽略 */ }
    if (!enabled) stop();
    emit();
    return enabled;
  }

  function toggle() {
    return setOn(!enabled);
  }

  function syncButton(btn, detail) {
    var id = btn.dataset.ttsId;
    var active = !!id && id === detail.id;
    var playing = active && detail.state === 'playing';
    var paused = active && detail.state === 'paused';
    btn.classList.toggle('is-speaking', playing);
    btn.classList.toggle('is-paused', paused);
    btn.setAttribute('aria-pressed', active ? 'true' : 'false');
    btn.setAttribute('aria-label', playing
      ? '暂停朗读'
      : (paused ? '继续朗读' : (btn.dataset.ttsLabel || '朗读')));
  }

  /* 所有朗读按钮共用一个事件监听，避免逐按钮重复绑定 */
  var attached = [];
  document.addEventListener('fanzha:tts', function (e) {
    attached = attached.filter(function (btn) { return btn.isConnected; });
    attached.forEach(function (btn) { syncButton(btn, e.detail); });
  });

  /* 把一个按钮绑定为朗读/暂停开关；返回解绑函数 */
  function attach(btn, opts) {
    if (!btn) return function () {};
    opts = opts || {};
    var text = opts.text;

    if (!supported) {
      btn.hidden = true;
      return function () {};
    }

    btn.dataset.ttsId = opts.id || ('tts-' + Math.random().toString(36).slice(2, 8));
    btn.dataset.ttsLabel = opts.label || '朗读';
    btn.setAttribute('aria-pressed', 'false');
    btn.setAttribute('aria-label', opts.label ? '朗读：' + opts.label : '朗读');
    btn.hidden = false;

    if (attached.indexOf(btn) === -1) attached.push(btn);

    function onClick(e) {
      e.preventDefault();
      e.stopPropagation();
      var body = typeof text === 'function' ? text() : text;
      if (state === 'playing' && btn.dataset.ttsId === (job && job.id)) { pause(); return; }
      if (state === 'paused' && btn.dataset.ttsId === (job && job.id)) { resume(); return; }
      speak(body, { id: btn.dataset.ttsId, label: opts.label, rate: opts.rate });
    }

    btn.addEventListener('click', onClick);

    return function () {
      btn.removeEventListener('click', onClick);
      var i = attached.indexOf(btn);
      if (i > -1) attached.splice(i, 1);
    };
  }

  /* 在用户手势里“解锁”语音：用一条静音短句激活引擎，
     之后场景里的自动朗读才不会被移动端拦截。 */
  var primeTimer = 0;
  function prime() {
    if (!supported || !enabled || job) return false;
    try {
      var u = new Utter('。');
      u.lang = 'zh-CN';
      u.volume = 0;
      u.rate = 1.6;
      var v = ensureVoice();
      if (v) u.voice = v;
      synth.speak(u);
      window.clearTimeout(primeTimer);
      primeTimer = window.setTimeout(function () {
        if (!job) { try { synth.cancel(); } catch (e) { /* 忽略 */ } }
      }, 140);
      return true;
    } catch (e) {
      return false;
    }
  }

  if (supported && synth.addEventListener) {
    synth.addEventListener('voiceschanged', function () { voice = null; });
  }
  window.addEventListener('pagehide', stop);

  return {
    supported: supported,
    isOn: function () { return enabled; },
    setOn: setOn,
    toggle: toggle,
    speak: speak,
    speakList: speakList,
    pause: pause,
    resume: resume,
    togglePlay: togglePlay,
    stop: stop,
    attach: attach,
    prime: prime,
    voiceName: function () { var v = ensureVoice(); return v ? v.name : ''; },
    get state() { return state; },
    get current() { return job ? job.id : ''; },
    _split: splitText
  };
})();
