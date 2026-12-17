/* 场景三：兼职刷单（虚构演示） */
(function () {
  'use strict';

  var SC = window.JOB_SCENARIO;
  var box = document.getElementById('jobBox');
  var resultBox = document.getElementById('jobResult');
  if (!SC || !box) return;

  var msgEl = document.getElementById('jobMsg');
  var askEl = document.getElementById('jobAsk');
  var bodyEl = box.querySelector('.job__body');
  var choicesEl = document.getElementById('jobChoices');
  var fbEl = document.getElementById('jobFeedback');
  var stepEl = document.getElementById('jobStep');

  var index = 0;
  var sceneHits = [];
  var unbindSpeak = null;
  var active = false;

  var KIND_LABEL = { safe: '稳妥', warn: '险过', risk: '踩中陷阱' };

  function nudge(el, limit) {
    if (!el || !el.getBoundingClientRect) return;
    var r = el.getBoundingClientRect();
    var vh = window.innerHeight || document.documentElement.clientHeight;
    if (r.bottom > vh - 8) {
      var delta = Math.min(r.bottom - vh + 24, limit || 240);
      var top = (window.scrollY || window.pageYOffset || 0) + delta;
      try { window.scrollTo({ top: top, behavior: 'smooth' }); }
      catch (e) { window.scrollTo(0, top); }
    }
  }

  function syncSpeak(step) {
    if (unbindSpeak) { unbindSpeak(); unbindSpeak = null; }
    msgEl.innerHTML = '';
    var text = document.createElement('span');
    text.textContent = step.msg;
    msgEl.appendChild(text);

    if (!window.TTS || !window.TTS.supported) return;

    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'speakMini';
    btn.setAttribute('aria-label', '朗读这条兼职消息');
    msgEl.appendChild(btn);
    unbindSpeak = window.TTS.attach(btn, {
      id: 'job-step-' + index,
      label: '兼职消息',
      text: step.msg
    });
  }

  function autoSpeak(step) {
    if (!active || !step || !window.TTS || !window.TTS.supported || !window.TTS.isOn()) return;
    window.TTS.speak(step.msg, { id: 'job-step-' + index, label: '兼职消息' });
  }

  function render() {
    var step = SC.steps[index];
    if (!step) return;

    stepEl.textContent = '环节 ' + (index + 1) + ' / ' + SC.steps.length;
    syncSpeak(step);
    autoSpeak(step);
    askEl.textContent = step.ask;
    fbEl.hidden = true;
    fbEl.className = 'job__feedback';
    fbEl.innerHTML = '';
    choicesEl.innerHTML = '';
    choicesEl.dataset.locked = '0';

    step.options.forEach(function (opt) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'jobopt';
      btn.textContent = opt.label;
      btn.addEventListener('click', function () { pick(btn, opt); });
      choicesEl.appendChild(btn);
    });

    nudge(choicesEl, 220);
    if (bodyEl) bodyEl.scrollTop = 0;
  }

  function pick(btn, opt) {
    if (choicesEl.dataset.locked === '1') return;
    choicesEl.dataset.locked = '1';

    Array.prototype.forEach.call(choicesEl.children, function (c) {
      c.disabled = true;
      c.classList.add('is-dim');
    });
    btn.classList.remove('is-dim');
    btn.classList.add('is-picked', 'is-' + opt.kind);

    var verdict = document.createElement('span');
    verdict.className = 'choice__verdict';
    verdict.textContent = KIND_LABEL[opt.kind];
    btn.appendChild(verdict);

    if (opt.kind === 'risk' && opt.trap) {
      sceneHits.push(opt.trap);
      window.Traps.hit({
        scene: '场景 03 · 兼职',
        name: opt.trap,
        label: opt.label,
        feedback: opt.fb
      });
    } else if (opt.kind === 'safe' && window.Sfx) {
      window.Sfx.ok();
    }

    fbEl.hidden = false;
    fbEl.className = 'job__feedback job__feedback--' + opt.kind;
    fbEl.innerHTML =
      '<span class="jobfb__label is-' + opt.kind + '">' + KIND_LABEL[opt.kind] + '</span>' +
      window.esc(opt.fb);

    var next = document.createElement('button');
    next.type = 'button';
    next.className = 'job__next';
    next.textContent = index === SC.steps.length - 1 ? '查看结果' : '下一步';    next.addEventListener('click', function () {
      if (next.disabled) return;
      next.disabled = true;
      index += 1;
      if (index >= SC.steps.length) {
        finish();
      } else {
        render();
      }
    });
    fbEl.appendChild(next);
    if (bodyEl) bodyEl.scrollTop = bodyEl.scrollHeight;
    nudge(fbEl, 200);
  }

  function finish() {
    if (window.TTS) window.TTS.stop();
    box.style.display = 'none';
    if (!resultBox) return;

    resultBox.hidden = false;
    resultBox.innerHTML = '' +
      '<h3>' + (sceneHits.length === 0
        ? '五个环节，你每一步都停了'
        : '五个环节，你踩了 ' + sceneHits.length + ' 个陷阱') + '</h3>' +
      '<p>刷单诈骗的结构是固定的：<strong>撒网引流 → 小利诱惑 → 层层加码 → 提现受阻 → 要求缴费</strong>。' +
      '只要在"先垫钱"这一步停下来，后面都不会发生。</p>' +
      '<p class="result-card__fix">刷单本身是违法行为，不存在合法的刷单兼职。凡要求先垫付、先充值、先买商品的兼职，一律拒绝。</p>' +
      '<div class="result-card__actions">' +
        '<button class="btn btn--ghost btn--sm" type="button" id="jobAgain">重来一次</button>' +
        '<button class="btn btn--primary btn--sm" type="button" id="jobSummary">继续：短信</button>' +
      '</div>';

    document.getElementById('jobAgain').addEventListener('click', reset);
    document.getElementById('jobSummary').addEventListener('click', function () {
      if (window.App) window.App.go('scene4');
    });

    if (window.Traps) window.Traps.markDone('job');
    nudge(resultBox, 260);
  }

  function reset() {
    if (window.TTS) window.TTS.stop();
    index = 0;
    sceneHits = [];
    choicesEl.dataset.locked = '0';
    box.style.display = '';
    if (resultBox) {
      resultBox.hidden = true;
      resultBox.innerHTML = '';
    }
    render();
  }

  choicesEl.dataset.locked = '0';
  window.JobDemo = { reset: reset };
  render();

  document.addEventListener('fanzha:screen', function (e) {
    if (e.detail === 'scene3') {
      active = true;
      if (window.TTS) {
        window.TTS.stop();
        window.TTS.prime();
        autoSpeak(SC.steps[index]);
      }
      return;
    }
    active = false;
    if (window.TTS) window.TTS.stop();
  });
})();
