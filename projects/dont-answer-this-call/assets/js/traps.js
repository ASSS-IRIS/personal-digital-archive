/* 进度、陷阱记录与结算报告 */
window.Traps = (function () {
  'use strict';

  var hits = [];
  var total = 0;
  var done = { phone: false, chat: false, job: false, sms: false };

  var SCENE_LABEL = {
    phone: '场景 01 · 来电',
    chat: '场景 02 · 借钱',
    job: '场景 03 · 兼职',
    sms: '场景 04 · 短信'
  };

  function el(id) { return document.getElementById(id); }

  function countChoices(nodes) {
    var n = 0;
    Object.keys(nodes || {}).forEach(function (k) {
      if (nodes[k].type === 'choice') n += 1;
    });
    return n;
  }

  function computeTotal() {
    var n = 0;
    if (window.PHONE_SCENARIO) n += countChoices(window.PHONE_SCENARIO.nodes);
    if (window.CHAT_SCENARIO) n += countChoices(window.CHAT_SCENARIO.nodes);
    if (window.JOB_SCENARIO) n += window.JOB_SCENARIO.steps.length;
    if (window.SMS_SCENARIO) n += countChoices(window.SMS_SCENARIO.nodes);
    return n;
  }

  function allDone() {
    return done.phone && done.chat && done.job && done.sms;
  }

  function announce() {
    document.dispatchEvent(new CustomEvent('fanzha:progress'));
  }

  function renderHud() {
    var tag = el('topCount');
    if (!tag) return;
    tag.textContent = '陷阱 ' + hits.length + ' / ' + total;
    if (hits.length > 0) {
      tag.classList.remove('is-hit');
      void tag.offsetWidth;
      tag.classList.add('is-hit');
      window.setTimeout(function () { tag.classList.remove('is-hit'); }, 700);
    }
  }

  function hit(item) {
    hits.push(item);
    renderHud();
    if (window.Sfx) window.Sfx.trap();
    if (allDone()) renderSummary();
    announce();
  }

  function markDone(key) {
    if (!done.hasOwnProperty(key) || done[key]) return;
    done[key] = true;
    renderSummary();
    announce();
    if (allDone() && window.Sfx) window.Sfx.success();
  }

  function reset() {
    hits.length = 0;
    done = { phone: false, chat: false, job: false, sms: false };
    renderHud();
    renderSummary();
    announce();
  }

  function checklist() {
    var items = [
      { key: 'phone', go: 'scene1', name: '来电：不关就要扣 800' },
      { key: 'chat', go: 'scene2', name: '借钱：头像对了，声音也对了' },
      { key: 'job', go: 'scene3', name: '兼职：日结 150，先垫 50' },
      { key: 'sms', go: 'scene4', name: '短信：学籍补录，今晚截止' }
    ];

    var left = items.filter(function (i) { return !done[i.key]; }).length;

    return '' +
      '<p class="summary__desc">还差 ' + left + ' 个场景。走完四段话术，生成报告并解锁案例。</p>' +
      '<ul class="checklist">' + items.map(function (i) {
        var ok = done[i.key];
        return '<li class="' + (ok ? 'is-done' : '') + '">' +
          '<span class="checklist__mark">' + (ok ? '✓' : '') + '</span>' +
          '<span class="checklist__name">' + i.name + '</span>' +
          (ok ? '<span class="checklist__state">已完成</span>'
              : '<button class="checklist__go" type="button" data-go="' + i.go + '">去完成</button>') +
          '</li>';
      }).join('') + '</ul>';
  }

  function trapList() {
    if (!hits.length) return '';
    return '<ul class="trap-details">' + hits.map(function (h, i) {
      return '' +
        '<li>' +
          '<details class="trap-item">' +
            '<summary>' +
              '<span class="trap-item__idx">' + (i + 1) + '</span>' +
              '<span class="trap-item__name">' + window.esc(h.name) + '</span>' +
              '<span class="trap-item__scene">' + window.esc(h.scene.replace('场景 ', '')) + '</span>' +
              '<i class="trap-item__more" aria-hidden="true"></i>' +
            '</summary>' +
            '<div class="trap-item__body">' +
              (h.label ? '<p class="trap-item__pick">你当时选的是："' + window.esc(h.label) + '"</p>' : '') +
              '<p>' + window.esc(h.feedback || '') + '</p>' +
            '</div>' +
          '</details>' +
        '</li>';
    }).join('') + '</ul>';
  }

  function renderSummary() {
    var box = el('summaryBody');
    if (!box) return;

    if (!allDone()) {
      box.innerHTML = checklist();
      return;
    }

    var avoided = total - hits.length;
    var head;
    var desc;

    if (hits.length === 0) {
      head = '你没有被推着走';
      desc = '四段话术分别从紧迫感、身份信任、沉没成本和好奇心进攻。你每一次都停在“先核实”这一步——这不是运气，是习惯。';
    } else if (hits.length <= 2) {
      head = '避开了 ' + avoided + ' 个，踩中 ' + hits.length + ' 个';
      desc = '大方向是对的，但有一步你按对方说的做了。骗子不需要你全信，只需要你"配合一次"。';
    } else {
      head = '避开了 ' + avoided + ' 个，踩中 ' + hits.length + ' 个';
      desc = '这不是粗心。四段话术都设计成"每一步都有一点道理"，让人很难在中间停下来。下次只要记住一个动作：挂断电话、关掉页面、退出对话。';
    }

    var scoreBlock = hits.length === 0
      ? '<div class="badge">' +
          '<span class="badge__mark">✓</span>' +
          '<div><strong>全避让</strong><small>' + total + ' 个陷阱，一个都没踩</small></div>' +
        '</div>'
      : '<div class="summary__score">' + avoided + '<small>/ ' + total + ' 避开</small></div>';

    box.innerHTML = '' +
      scoreBlock +
      '<h3 class="summary__title">' + head + '</h3>' +
      '<p class="summary__desc">' + desc + '</p>' +
      (hits.length ? '<p class="summary__hint">点开每一条，回看当时的选择。</p>' : '') +
      trapList() +
      '<div class="sharebox">' +
        '<p class="sharebox__title">发给同学，看他们能避开几个</p>' +
        '<p class="sharebox__text" id="shareText">我在《别接这通电话》的 ' + total + ' 个陷阱里避开了 ' + avoided + ' 个。你试试？</p>' +
        '<div class="sharebox__actions">' +
          '<button class="btn btn--primary btn--sm" type="button" id="shareResult">分享结果</button>' +
          '<button class="btn btn--ghost btn--sm" type="button" id="copyResult">复制链接</button>' +
        '</div>' +
      '</div>' +
      '<div class="summary__actions">' +
        '<button class="btn btn--ghost btn--sm" type="button" id="resetAll">重新体验</button>' +
      '</div>';
  }

  function syncTotal() {
    Array.prototype.forEach.call(document.querySelectorAll('[data-trap-total]'), function (node) {
      node.textContent = total;
    });
  }

  function boot() {
    total = computeTotal();
    syncTotal();
    renderHud();
    renderSummary();

    document.addEventListener('click', function (e) {
      var btn = e.target.closest('#resetAll');
      if (!btn) return;
      if (btn.disabled) return;
      btn.disabled = true;
      Traps.reset();
      if (window.PhoneDemo) window.PhoneDemo.reset();
      if (window.ChatDemo) window.ChatDemo.reset();
      if (window.JobDemo) window.JobDemo.reset();
      if (window.SmsDemo) window.SmsDemo.reset();
      if (window.App) window.App.go('scene1');
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }

  return {
    hit: hit,
    markDone: markDone,
    reset: reset,
    allDone: allDone,
    renderSummary: renderSummary,
    get hits() { return hits.slice(); },
    get total() { return total; }
  };
})();
