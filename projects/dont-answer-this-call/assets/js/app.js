/* 页面逻辑：分屏流程、声音开关、语音朗读、新闻解锁、分享 */
(function () {
  'use strict';

  var DATA = window.SITE_DATA || {};
  var newsUnlocked = false;
  var current = 'intro';
  var statTimer = null;
  var progressTick = false;

  var SCREENS = {
    intro: 'screenIntro',
    scene1: 'screenScene1',
    scene2: 'screenScene2',
    scene3: 'screenScene3',
    scene4: 'screenScene4',
    summary: 'screenSummary',
    news: 'screenNews'
  };

  function el(id) { return document.getElementById(id); }

  function esc(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }
  window.esc = esc;

  function sourceById(id) {
    var list = DATA.sources || [];
    for (var i = 0; i < list.length; i++) {
      if (list[i].id === id) return list[i];
    }
    return null;
  }

  function sourceIndex(id) {
    var list = DATA.sources || [];
    for (var i = 0; i < list.length; i++) {
      if (list[i].id === id) return i + 1;
    }
    return 0;
  }

  function cite(id) {
    var n = sourceIndex(id);
    if (!n) return '';
    return ' <a class="cite" href="#src-' + n + '">[' + n + ']</a>';
  }

  /* ---------- 提示条 ---------- */
  var toastTimer = null;
  function toast(text) {
    var box = el('toast');
    if (!box) return;
    box.textContent = text;
    box.classList.add('is-on');
    if (toastTimer) window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () { box.classList.remove('is-on'); }, 2400);
  }

  /* ---------- 分屏 ---------- */
  function go(key) {
    var target = SCREENS[key];
    if (!target) return;

    if (window.TTS) window.TTS.stop();

    Object.keys(SCREENS).forEach(function (k) {
      var node = el(SCREENS[k]);
      if (node) node.hidden = SCREENS[k] !== target;
    });

    // 已解锁时，结算屏下方继续保留新闻
    if (key === 'summary' && newsUnlocked) {
      var news = el('screenNews');
      if (news) news.hidden = false;
    }

    current = key;
    window.scrollTo(0, 0);

    if (key === 'summary' && window.Traps) window.Traps.renderSummary();

    document.dispatchEvent(new CustomEvent('fanzha:screen', { detail: key }));
    if (key === 'summary') updateReadingProgress();
  }
  window.App = { go: go };

  /* ---------- 声音（Sfx，与 TTS 独立） ---------- */
  function initSound() {
    var btn = el('soundBtn');
    var label = el('soundLabel');

    if (btn && label) {
      if (window.Sfx && !window.Sfx.isOn()) {
        label.textContent = '声音 关';
        btn.setAttribute('aria-pressed', 'false');
      }
      btn.addEventListener('click', function () {
        var on = window.Sfx ? window.Sfx.toggle() : false;
        label.textContent = on ? '声音 开' : '声音 关';
        btn.setAttribute('aria-pressed', on ? 'true' : 'false');
        if (on && window.Sfx) window.Sfx.tap();
      });
    }

    document.addEventListener('click', function () {
      if (window.Sfx) window.Sfx.unlock();
    }, { once: true });

    var start = el('startBtn');
    if (start) {
      start.addEventListener('click', function () {
        if (window.Sfx) { window.Sfx.unlock(); window.Sfx.tap(); }
        go('scene1');
      });
    }
  }

  /* ---------- 新闻解锁：结算滑到底 ---------- */
  function gateInView() {
    var gate = el('newsGate');
    if (!gate || el('screenSummary').hidden) return false;
    var rect = gate.getBoundingClientRect();
    var vh = window.innerHeight || document.documentElement.clientHeight;
    return rect.top < vh * 0.94;
  }

  function unlockNews() {
    if (newsUnlocked) return;
    if (!window.Traps || !window.Traps.allDone()) return;

    var part = el('screenNews');
    if (!part) return;

    newsUnlocked = true;
    part.hidden = false;
    window.requestAnimationFrame(function () {
      part.classList.add('is-on');
      updateReadingProgress();
    });
    if (window.Sfx) window.Sfx.news();
  }

  function lockNews() {
    if (!newsUnlocked) return;
    newsUnlocked = false;
    var news = el('screenNews');
    if (news) {
      news.hidden = true;
      news.classList.remove('is-on');
    }
    var bar = el('readProgress');
    if (bar) bar.style.width = '0%';
  }

  function checkUnlock() {
    if (newsUnlocked) return;
    if (!window.Traps || !window.Traps.allDone()) return;
    if (gateInView()) unlockNews();
  }

  function initNewsGate() {
    window.addEventListener('scroll', checkUnlock, { passive: true });
    window.addEventListener('resize', checkUnlock);
    document.addEventListener('fanzha:progress', function () {
      // 重新体验后重新上锁
      if (window.Traps && !window.Traps.allDone()) {
        lockNews();
        if (window.TTS) window.TTS.stop();
      }
      checkUnlock();
    });
    document.addEventListener('fanzha:screen', function (e) {
      if (e.detail === 'summary') window.setTimeout(checkUnlock, 120);
    });
  }

  /* ---------- 阅读进度 ---------- */
  function updateReadingProgress() {
    var bar = el('readProgress');
    var news = el('screenNews');
    if (!bar || !news || news.hidden) return;

    var rect = news.getBoundingClientRect();
    var total = rect.height - (window.innerHeight || document.documentElement.clientHeight);
    var ratio = total > 0 ? (-rect.top) / total : 1;
    ratio = Math.max(0, Math.min(1, ratio));
    bar.style.width = (ratio * 100).toFixed(1) + '%';
  }

  function initReadingProgress() {
    window.addEventListener('scroll', function () {
      if (progressTick) return;
      progressTick = true;
      window.requestAnimationFrame(function () {
        progressTick = false;
        updateReadingProgress();
      });
    }, { passive: true });
    window.addEventListener('resize', updateReadingProgress);
  }

  /* ---------- 新闻渲染 ---------- */
  function renderStats() {
    var box = el('statGrid');
    if (!box || !DATA.stats) return;
    box.innerHTML = DATA.stats.map(function (s) {
      return '' +
        '<div class="stat">' +
          '<span class="stat__num">' + esc(s.value) + '<span class="stat__unit">' + esc(s.unit) + '</span></span>' +
          '<p class="stat__label">' + esc(s.label) + '</p>' +
          '<p class="stat__note">' + esc(s.note) + cite(s.source) + '</p>' +
          '<div class="stat__bar" style="--w:' + (s.bar || 0) + '%"><i></i></div>' +
        '</div>';
    }).join('');

    if (statTimer) window.clearTimeout(statTimer);
    statTimer = window.setTimeout(function () {
      Array.prototype.forEach.call(box.querySelectorAll('.stat'), function (item) {
        item.classList.add('is-in');
      });
    }, 260);
  }

  function renderCases() {
    var box = el('caseList');
    if (!box || !DATA.cases) return;
    box.innerHTML = DATA.cases.map(function (c) {
      var src = sourceById(c.source);
      var n = sourceIndex(c.source);
      var meta = src
        ? '来源：' + esc(src.org) + '《' + esc(src.title) + '》，' + esc(c.date || src.date) +
          ' · <a href="' + esc(src.url) + '" target="_blank" rel="noopener noreferrer">原文</a>' +
          (n ? ' · <a class="cite" href="#src-' + n + '">[' + n + ']</a>' : '')
        : '来源待核实';
      return '' +
        '<details class="acc acc--case">' +
          '<summary>' +
            '<span class="case__tag">' + esc(c.tag) + '</span>' +
            '<span class="case__title">' + esc(c.title) + '</span>' +
            '<span class="case__sum">' + esc(c.summary) + '</span>' +
            '<span class="acc__more" aria-hidden="true"></span>' +
          '</summary>' +
          '<div class="case__body">' +
            '<p>' + esc(c.body) + '</p>' +
            '<button class="speakInline" type="button" hidden data-case="' + esc(c.source) + '">朗读这个案例</button>' +
            '<p class="case__meta">' + meta + '</p>' +
          '</div>' +
        '</details>';
    }).join('');
  }

  function renderSources() {
    var box = el('sourceList');
    if (!box || !DATA.sources) return;
    box.innerHTML = DATA.sources.map(function (s, i) {
      return '<li id="src-' + (i + 1) + '"><em>' + esc(s.org) + '，' + esc(s.date) + '</em>' +
        '<a href="' + esc(s.url) + '" target="_blank" rel="noopener noreferrer">' + esc(s.title) + '</a></li>';
    }).join('');
  }

  /* ---------- 语音朗读 ---------- */
  function articleItems() {
    var items = [];
    var lead = el('leadText');
    if (lead) items.push({ text: lead.textContent.trim(), el: lead, label: '导语' });

    if (DATA.stats && DATA.stats.length) {
      items.push({
        text: DATA.stats.map(function (s) {
          return s.value + s.unit + '，' + s.label + '。' + s.note + '。';
        }).join(''),
        el: el('statGrid'),
        label: '数据'
      });
    }

    (DATA.cases || []).forEach(function (c, i) {
      items.push({
        text: c.title + '。' + c.summary + c.body,
        el: document.querySelectorAll('#caseList details')[i] || null,
        label: c.tag
      });
    });

    var actions = el('actionList');
    if (actions) {
      items.push({
        text: Array.prototype.map.call(actions.querySelectorAll('li'), function (li) {
          return li.querySelector('strong').textContent + '。' + li.querySelector('p').textContent;
        }).join(''),
        el: actions,
        label: '三步应对'
      });
    }

    var numbers = el('numberList');
    if (numbers) {
      items.push({
        text: Array.prototype.map.call(numbers.children, function (box) {
          return box.querySelector('strong').textContent + '。' + box.querySelector('p').textContent;
        }).join(''),
        el: numbers,
        label: '求助方式'
      });
    }

    return items.filter(function (it) { return it.text; });
  }

  var readingItems = [];

  function clearReadingMark() {
    Array.prototype.forEach.call(document.querySelectorAll('.is-reading'), function (node) {
      node.classList.remove('is-reading');
    });
  }

  function markReading(index, follow) {
    clearReadingMark();
    var it = readingItems[index];
    if (!it || !it.el || !it.el.classList) return;
    if (it.el.tagName === 'DETAILS') it.el.open = true;
    it.el.classList.add('is-reading');
    if (follow && it.el.scrollIntoView) {
      try { it.el.scrollIntoView({ block: 'center', behavior: 'smooth' }); }
      catch (e) { /* 旧浏览器忽略 */ }
    }
  }

  function initNewsSpeech() {
    var readAll = el('readAll');
    var stopBtn = el('readStop');
    var toggleBtn = el('ttsToggle');
    var stateEl = el('readerState');
    var allLabel = el('readAllLabel');

    var supported = !!(window.TTS && window.TTS.supported);

    function setReaderState(text) {
      if (stateEl && stateEl.textContent !== text) stateEl.textContent = text;
    }

    if (!supported) {
      setReaderState('此浏览器不支持语音合成');
      if (readAll) readAll.hidden = true;
      if (stopBtn) stopBtn.hidden = true;
      if (toggleBtn) toggleBtn.hidden = true;
      Array.prototype.forEach.call(document.querySelectorAll('.speakInline'), function (b) { b.hidden = true; });
      return;
    }

    if (readAll) readAll.hidden = false;
    if (toggleBtn) {
      toggleBtn.hidden = false;
      toggleBtn.setAttribute('aria-pressed', window.TTS.isOn() ? 'true' : 'false');
      toggleBtn.textContent = window.TTS.isOn() ? '朗读 开' : '朗读 关';
      toggleBtn.addEventListener('click', function () {
        var on = window.TTS.toggle();
        toggleBtn.setAttribute('aria-pressed', on ? 'true' : 'false');
        toggleBtn.textContent = on ? '朗读 开' : '朗读 关';
        if (!on) setReaderState('朗读已关闭');
      });
    }

    if (readAll) {
      readAll.addEventListener('click', function () {
        if (window.TTS.state === 'playing' && window.TTS.current === 'news-all') {
          window.TTS.pause();
          return;
        }
        if (window.TTS.state === 'paused' && window.TTS.current === 'news-all') {
          window.TTS.resume();
          return;
        }
        readingItems = articleItems();
        window.TTS.speakList(readingItems, { id: 'news-all', label: '全文' });
      });
    }

    if (stopBtn) {
      stopBtn.addEventListener('click', function () {
        window.TTS.stop();
        clearReadingMark();
      });
    }

    // 分段朗读入口
    var lead = el('leadText');
    if (lead) {
      window.TTS.attach(el('speakLead'), {
        id: 'news-lead', label: '导语', text: function () { return lead.textContent.trim(); }
      });
    }

    var stats = el('statGrid');
    if (stats && DATA.stats) {
      window.TTS.attach(el('speakStats'), {
        id: 'news-stats', label: '数据',
        text: function () {
          return DATA.stats.map(function (s) {
            return s.value + s.unit + '，' + s.label + '。' + s.note + '。';
          }).join('');
        }
      });
    }

    var actions = el('actionList');
    if (actions) {
      window.TTS.attach(el('speakActions'), {
        id: 'news-actions', label: '三步应对',
        text: function () {
          return Array.prototype.map.call(actions.querySelectorAll('li'), function (li) {
            return li.querySelector('strong').textContent + '。' + li.querySelector('p').textContent;
          }).join('');
        }
      });
    }

    var numbers = el('numberList');
    if (numbers) {
      window.TTS.attach(el('speakNumbers'), {
        id: 'news-numbers', label: '求助方式',
        text: function () {
          return Array.prototype.map.call(numbers.children, function (box) {
            return box.querySelector('strong').textContent + '。' + box.querySelector('p').textContent;
          }).join('');
        }
      });
    }

    Array.prototype.forEach.call(document.querySelectorAll('#caseList .case__body'), function (body, i) {
      var caseData = (DATA.cases || [])[i];
      if (!caseData) return;
      var btn = body.querySelector('.speakInline');
      window.TTS.attach(btn, {
        id: 'news-case-' + i,
        label: '案例：' + caseData.tag,
        text: caseData.title + '。' + caseData.summary + caseData.body
      });
    });

    document.addEventListener('fanzha:tts', function (e) {
      var d = e.detail;
      if (!stateEl) return;

      if (window.TTS.isOn() && toggleBtn) {
        toggleBtn.setAttribute('aria-pressed', 'true');
        toggleBtn.textContent = '朗读 开';
      }

      var isNews = d.id && d.id.indexOf('news') === 0;

      if (d.state === 'playing' || d.state === 'paused') {
        if (isNews) {
          setReaderState((d.state === 'paused' ? '已暂停 · ' : '正在朗读 · ') + (d.label || '正文'));
          if (stopBtn) stopBtn.hidden = false;
          if (readAll) readAll.setAttribute('aria-pressed', d.id === 'news-all' && d.state === 'playing' ? 'true' : 'false');
          if (d.id === 'news-all') markReading(d.item, d.state === 'playing');
        }
        if (allLabel) {
          allLabel.textContent = d.id === 'news-all'
            ? (d.state === 'paused' ? '继续' : '暂停')
            : '朗读全文';
        }
      } else {
        setReaderState(window.TTS.isOn() ? '未开始' : '朗读已关闭');
        if (stopBtn) stopBtn.hidden = true;
        if (readAll) readAll.setAttribute('aria-pressed', 'false');
        if (allLabel) allLabel.textContent = '朗读全文';
        if (d.state === 'idle') clearReadingMark();
      }
    });

    document.addEventListener('fanzha:tts-off', function () {
      toast('朗读已关闭，可在阅读工具条重新开启');
    });

    if (stateEl) {
      setReaderState(window.TTS.isOn() ? '未开始' : '朗读已关闭');
    }
  }

  /* ---------- 分享 ---------- */
  function copyText(text) {
    function fallback() {
      try {
        var ta = document.createElement('textarea');
        ta.value = text;
        ta.setAttribute('readonly', '');
        ta.style.position = 'fixed';
        ta.style.left = '-9999px';
        document.body.appendChild(ta);
        ta.select();
        ta.setSelectionRange(0, text.length);
        var ok = document.execCommand('copy');
        document.body.removeChild(ta);
        return ok;
      } catch (e) {
        return false;
      }
    }

    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(text).then(function () { return true; }, fallback);
    }
    return Promise.resolve(fallback());
  }

  function resultText() {
    var t = el('shareText');
    if (t) return t.textContent;
    var total = window.Traps ? window.Traps.total : 15;
    var hits = window.Traps ? window.Traps.hits.length : 0;
    return '我在《别接这通电话》的 ' + total + ' 个陷阱里避开了 ' + (total - hits) + ' 个。你试试？';
  }

  function shareOrCopy(text, url) {
    if (navigator.share) {
      navigator.share({ title: '别接这通电话', text: text, url: url }).then(function () {
        toast('已唤起分享');
      }).catch(function (err) {
        if (err && err.name === 'AbortError') return;
        copyText(text + ' ' + url).then(function (ok) {
          toast(ok ? '分享不可用，链接已复制' : '复制失败，请长按地址栏复制');
        });
      });
      return;
    }
    copyText(text + ' ' + url).then(function (ok) {
      toast(ok ? '链接已复制，去粘给同学吧' : '复制失败，请长按地址栏复制');
    });
  }

  function initShare() {
    document.addEventListener('click', function (e) {
      var shareBtn = e.target.closest('#shareResult');
      var copyBtn = e.target.closest('#copyResult');
      if (!shareBtn && !copyBtn) return;

      var url = window.location.href.split('#')[0];
      var text = resultText();

      if (shareBtn) {
        shareOrCopy(text, url);
        return;
      }

      copyText(text + ' ' + url).then(function (ok) {
        toast(ok ? '链接已复制，去粘给同学吧' : '复制失败，请长按地址栏复制');
      });
    });
  }

  /* ---------- 结算清单跳转（真实按钮，不用 hash 死链） ---------- */
  function initChecklist() {
    document.addEventListener('click', function (e) {
      var btn = e.target.closest('[data-go]');
      if (!btn) return;
      var key = btn.getAttribute('data-go');
      if (key) go(key);
    });
  }

  /* ---------- 陷阱总数：以场景数据为唯一来源 ---------- */
  function syncTrapTotal() {
    var total = window.Traps ? window.Traps.total : 0;
    if (!total) return;
    Array.prototype.forEach.call(document.querySelectorAll('[data-trap-total]'), function (node) {
      node.textContent = total;
    });
  }

  function boot() {
    renderStats();
    renderCases();
    renderSources();
    initSound();
    initNewsGate();
    initReadingProgress();
    initNewsSpeech();
    initShare();
    initChecklist();
    syncTrapTotal();
    updateReadingProgress();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
