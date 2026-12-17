/* 场景一：模拟来电（不调用任何通话能力）
   所有等待都由 Life.scope 管理：重置、切屏、拒接后旧循环立即失效。 */
(function () {
  'use strict';

  var SC = window.PHONE_SCENARIO;
  var screen = document.getElementById('phoneScreen');
  var resultBox = document.getElementById('phoneResult');
  if (!SC || !screen) return;

  var logEl = null;
  var choicesEl = null;
  var timerEl = null;
  var timerHandle = null;
  var seconds = 0;
  var sceneHits = [];
  var isIncoming = false;
  var autoMuted = false;
  var scope = null;
  var lineId = 0;

  var KIND_LABEL = { safe: '稳妥', warn: '险过', risk: '踩中陷阱' };

  function statusBar() {
    return '' +
      '<div class="statusbar statusbar--dark">' +
        '<span>21:47</span>' +
        '<span class="statusbar__icons"><i class="ic-signal"></i><i class="ic-wifi"></i><i class="ic-battery"></i></span>' +
      '</div>';
  }

  function phoneIcon() {
    return '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">' +
      '<path d="M6.6 10.8c1.4 2.8 3.8 5.1 6.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.1.4 2.3.6 3.5.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1C10.6 21 3 13.4 3 4c0-.6.4-1 1-1h3.4c.6 0 1 .4 1 1 0 1.2.2 2.4.6 3.5.1.4 0 .8-.2 1l-2.2 2.3z"/>' +
      '</svg>';
  }

  function scrollLog() {
    if (!screen) return;
    var log = screen.querySelector('.call__log');
    if (log) log.scrollTop = log.scrollHeight;
    else screen.scrollTop = screen.scrollHeight;
  }

  function nudge(el, limit) {
    if (!el || !el.getBoundingClientRect) return;
    var r = el.getBoundingClientRect();
    var vh = window.innerHeight || document.documentElement.clientHeight;
    if (r.bottom > vh - 8) {
      var delta = Math.min(r.bottom - vh + 24, limit || 220);
      var top = (window.scrollY || window.pageYOffset || 0) + delta;
      try { window.scrollTo({ top: top, behavior: 'smooth' }); }
      catch (e) { window.scrollTo(0, top); }
    }
  }

  function clearTimer() {
    if (timerHandle) {
      window.clearInterval(timerHandle);
      timerHandle = null;
    }
  }

  function dropScope() {
    if (scope) {
      scope.cancel();
      scope = null;
    }
    clearTimer();
  }

  function renderIncoming() {
    dropScope();
    if (window.TTS) window.TTS.stop();
    sceneHits = [];
    lineId = 0;

    screen.innerHTML = '' +
      statusBar() +
      '<div class="incoming">' +
        '<p class="incoming__note">来电 · 号码未标记</p>' +
        '<div class="incoming__avatar">?</div>' +
        '<p class="incoming__name">陌生号码</p>' +
        '<p class="incoming__num">' + window.esc(SC.number) + '</p>' +
        '<p class="incoming__sub">虚构演示号码 · 不拨出真实电话</p>' +
        '<div class="incoming__actions">' +
          '<button class="callbtn callbtn--reject" type="button" data-act="reject" aria-label="拒接">' +
            '<span class="callbtn__ico">' + phoneIcon() + '</span>' +
            '<span class="callbtn__label">拒绝</span>' +
          '</button>' +
          '<button class="callbtn callbtn--answer" type="button" data-act="answer" aria-label="接听">' +
            '<span class="callbtn__ico">' + phoneIcon() + '</span>' +
            '<span class="callbtn__label">接听</span>' +
          '</button>' +
        '</div>' +
      '</div>';

    screen.querySelector('[data-act="reject"]').addEventListener('click', onReject);
    screen.querySelector('[data-act="answer"]').addEventListener('click', startCall);

    isIncoming = true;
    screen.scrollTop = 0;
  }

  function onReject() {
    isIncoming = false;
    dropScope();
    if (window.Sfx) window.Sfx.ringStop();
    if (window.Traps) window.Traps.markDone('phone');

    screen.innerHTML = '' +
      statusBar() +
      '<div class="call__end">' +
        '<div class="call__endIcon">✕</div>' +
        '<p class="call__endText">已拒接</p>' +
        '<p>拒接不会造成任何损失，也不用向对方解释。</p>' +
      '</div>';
    showResult({
      hits: [],
      title: '最好的处理，是不进入这个情境',
      text: '你没有给对方任何推进的机会。如果真想确认，可以打开App查订单，或从官方客服入口回拨。',
      peek: true
    });
  }

  function startCall() {
    isIncoming = false;
    if (window.Sfx) window.Sfx.ringStop();
    dropScope();
    if (window.TTS) {
      window.TTS.stop();
      window.TTS.prime();
    }
    autoMuted = false;

    seconds = 0;
    sceneHits = [];
    lineId = 0;
    if (resultBox) {
      resultBox.hidden = true;
      resultBox.innerHTML = '';
    }

    screen.innerHTML = '' +
      statusBar() +
      '<div class="call">' +
        '<div class="call__top">' +
          '<span class="call__tag">通话中</span>' +
          '<span class="call__topRight">' +
            '<button class="call__voiceStop" id="callVoiceStop" type="button" hidden>停止朗读</button>' +
            '<span id="callTimer">00:00</span>' +
          '</span>' +
        '</div>' +
        '<div class="call__who">' +
          '<span class="call__avatar">?</span>' +
          '<strong>' + window.esc(SC.callerLabel) + '</strong>' +
          '<small>' + window.esc(SC.number) + '</small>' +
        '</div>' +
        '<p class="call__live">实时转写</p>' +
        '<div class="call__log" id="callLog"></div>' +
        '<div class="call__choices" id="callChoices"></div>' +
      '</div>';

    logEl = document.getElementById('callLog');
    choicesEl = document.getElementById('callChoices');
    timerEl = document.getElementById('callTimer');

    var voiceStop = document.getElementById('callVoiceStop');
    if (voiceStop) {
      voiceStop.addEventListener('click', function () {
        autoMuted = true;
        if (window.TTS) window.TTS.stop();
      });
    }

    timerHandle = window.setInterval(function () {
      seconds += 1;
      if (!timerEl) return;
      var m = Math.floor(seconds / 60);
      var s = seconds % 60;
      timerEl.textContent = (m < 10 ? '0' + m : m) + ':' + (s < 10 ? '0' + s : s);
    }, 1000);

    scope = window.Life.scope();
    run('start');
  }

  function addBubble(cls, text, speakable) {
    var el = document.createElement('div');
    el.className = 'cb ' + cls;
    el.textContent = text;
    var spoke = false;

    if (speakable && window.TTS && window.TTS.supported) {
      var id = 'phone-line-' + (++lineId);
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'speakMini';
      btn.setAttribute('aria-label', '朗读这句话');
      btn.hidden = false;
      window.TTS.attach(btn, {
        id: id,
        label: '来电话术',
        text: text
      });
      el.appendChild(btn);
      if (window.TTS.isOn() && !autoMuted) {
        spoke = window.TTS.speak(text, { id: id, label: '来电话术' });
      }
    }

    logEl.appendChild(el);
    scrollLog();
    return spoke;
  }

  async function run(nodeId) {
    while (nodeId && scope && scope.alive) {
      var node = SC.nodes[nodeId];
      if (!node) break;

      if (node.type === 'line') {
        if (!(await scope.wait(420))) return;
        var spoke = addBubble(node.who === 'caller' ? 'cb--caller' : 'cb--you', node.text, node.who === 'caller');
        /* 自动朗读时按文本长度留出语音时间；没有语音则保持原节奏 */
        if (!(await scope.wait(spoke ? Math.min(2800, 500 + node.text.length * 55) : 700))) return;
        nodeId = node.next;
      } else if (node.type === 'note') {
        if (!(await scope.wait(380))) return;
        addBubble('cb--note', node.text);
        if (!(await scope.wait(160))) return;
        nodeId = node.next;
      } else if (node.type === 'choice') {
        nodeId = await choose(node);
      } else if (node.type === 'end') {
        finish();
        nodeId = null;
      } else {
        nodeId = null;
      }
    }
  }

  function choose(node) {
    return new Promise(function (resolve) {
      if (scope) scope.onCancel(function () { resolve(null); });

      addBubble('cb--note', node.prompt);
      choicesEl.innerHTML = '';
      var callEl = screen.querySelector('.call');
      if (callEl) callEl.classList.add('is-choosing');

      var locked = false;

      node.options.forEach(function (opt) {
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'cchoice';
        btn.textContent = opt.label;
        btn.addEventListener('click', function () {
          if (locked || !scope || !scope.alive) return;
          locked = true;

          Array.prototype.forEach.call(choicesEl.querySelectorAll('.cchoice'), function (b) {
            b.disabled = true;
            b.classList.add('is-dim');
          });
          btn.classList.remove('is-dim');
          btn.classList.add('is-picked', 'is-' + opt.kind);
          btn.appendChild(verdict(opt.kind));

          addBubble('cb--you', opt.label);

          if (opt.kind === 'risk' && opt.trap) {
            sceneHits.push(opt.trap);
            window.Traps.hit({
              scene: '场景 01 · 来电',
              name: opt.trap,
              label: opt.label,
              feedback: opt.feedback
            });
          } else if (opt.kind === 'safe' && window.Sfx) {
            window.Sfx.ok();
          }

          var fb = document.createElement('div');
          fb.className = 'cfb cfb--' + opt.kind;
          fb.innerHTML = '<span class="cfb__label">' + KIND_LABEL[opt.kind] + '</span>' + window.esc(opt.feedback);
          logEl.appendChild(fb);
          scrollLog();

          var next = document.createElement('button');
          next.type = 'button';
          next.className = 'cnext';
          next.textContent = '继续';
          next.addEventListener('click', function () {
            if (next.disabled) return;
            next.disabled = true;
            choicesEl.innerHTML = '';
            resolve(opt.next);
          });
          choicesEl.appendChild(next);
          scrollLog();
        });
        choicesEl.appendChild(btn);
      });
      scrollLog();
      nudge(choicesEl, 220);
    });
  }

  function verdict(kind) {
    var span = document.createElement('span');
    span.className = 'choice__verdict';
    span.textContent = KIND_LABEL[kind];
    return span;
  }

  function finish() {
    isIncoming = false;
    dropScope();
    if (window.TTS) window.TTS.stop();

    screen.innerHTML = '' +
      statusBar() +
      '<div class="call__end">' +
        '<div class="call__endIcon">✕</div>' +
        '<p class="call__endText">通话已结束</p>' +
        '<p>这是模拟推演，没有拨出电话，也没有向任何人透露信息。</p>' +
      '</div>';

    showResult({
      hits: sceneHits,
      title: sceneHits.length === 0
        ? '这通电话，你一个陷阱都没踩'
        : '这通电话，你踩了 ' + sceneHits.length + ' 个陷阱',
      text: sceneHits.length === 0
        ? '你没有被"今晚扣费"推着走。这类电话的核心不是话术多高明，而是让你在核实之前先配合一次。'
        : '注意看你在哪一步开始配合：一旦接受了他给的前提，后面的每一步都会显得"顺理成章"。'
    });

    if (window.Traps) window.Traps.markDone('phone');
  }

  function showResult(opt) {
    if (!resultBox) return;
    resultBox.hidden = false;

    var hitList = '';
    if (opt.hits && opt.hits.length) {
      hitList = '<ul class="result-card__hits">' + opt.hits.map(function (h) {
        return '<li>' + window.esc(h) + '</li>';
      }).join('') + '</ul>';
    }

    resultBox.innerHTML = '' +
      '<h3>' + window.esc(opt.title) + '</h3>' +
      '<p>' + window.esc(opt.text) + '</p>' +
      hitList +
      '<p class="result-card__fix">正确应对：挂断 → 用自己打开的App或官方客服核实 → 任何要求共享屏幕、给验证码的，一律拒绝。</p>' +
      '<div class="result-card__actions">' +
        (opt.peek ? '<button class="btn btn--ghost btn--sm" type="button" id="peekBtn">如果接了会怎样</button>' : '') +
        '<button class="btn btn--ghost btn--sm" type="button" id="phoneAgain">重来一次</button>' +
        '<button class="btn btn--primary btn--sm" type="button" id="phoneNext">下一场景</button>' +
      '</div>';

    if (opt.peek) {
      document.getElementById('peekBtn').addEventListener('click', startCall);
    }
    document.getElementById('phoneAgain').addEventListener('click', resetAll);
    document.getElementById('phoneNext').addEventListener('click', function () {
      if (window.App) window.App.go('scene2');
    });

    var r = resultBox.getBoundingClientRect();
    var vh = window.innerHeight || document.documentElement.clientHeight;
    if (r.bottom > vh - 8) {
      var delta = Math.min(r.bottom - vh + 24, 280);
      var top = (window.scrollY || window.pageYOffset || 0) + delta;
      try { window.scrollTo({ top: top, behavior: 'smooth' }); }
      catch (e) { window.scrollTo(0, top); }
    }
  }

  function resetAll() {
    if (window.TTS) window.TTS.stop();
    if (resultBox) {
      resultBox.hidden = true;
      resultBox.innerHTML = '';
    }
    renderIncoming();
    var thisScreen = document.getElementById('screenScene1');
    if (thisScreen && !thisScreen.hidden && window.Sfx) window.Sfx.ringStart();
  }

  window.PhoneDemo = { reset: resetAll };

  /* 离开本屏立即停铃、停计时器、停朗读 */
  document.addEventListener('fanzha:screen', function (e) {
    if (e.detail === 'scene1') {
      // 极端情况下从结算清单跳回一通未结束的模拟通话：回到来电界面
      if (!isIncoming && !scope && screen.querySelector('.call')) renderIncoming();
      if (isIncoming && window.Sfx) window.Sfx.ringStart();
      return;
    }
    isIncoming = false;
    dropScope();
    if (window.Sfx) window.Sfx.ringStop();
    if (window.TTS) window.TTS.stop();
  });

  /* 来电话术朗读时，标题栏出现“停止朗读” */
  document.addEventListener('fanzha:tts', function (e) {
    var btn = document.getElementById('callVoiceStop');
    if (!btn) return;
    var d = e.detail;
    var mine = /^phone-/.test(d.id) && (d.state === 'playing' || d.state === 'paused');
    btn.hidden = !mine;
  });

  renderIncoming();
})();
