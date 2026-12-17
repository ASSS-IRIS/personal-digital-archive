/* 场景二：模拟聊天（不连接任何社交账号）
   语音气泡由 TTS 真实朗读；TTS 不可用时保底显示文字转写。 */
(function () {
  'use strict';

  var SC = window.CHAT_SCENARIO;
  var chatEl = document.getElementById('chatBox');
  var body = document.getElementById('chatBody');
  var resultBox = document.getElementById('chatResult');
  if (!SC || !chatEl || !body) return;

  var choicesEl = document.getElementById('chatChoices');
  if (!choicesEl) {
    choicesEl = document.createElement('div');
    chatEl.appendChild(choicesEl);
  }
  choicesEl.className = 'chat__choices';

  var started = false;
  var finished = false;
  var sceneHits = [];
  var scope = null;
  var voiceId = 0;

  var KIND_LABEL = { safe: '稳妥', warn: '险过', risk: '踩中陷阱' };

  function scroll() {
    body.scrollTop = body.scrollHeight;
  }

  /* 选项/结果在视口外时，轻推页面，避免用户以为流程卡住 */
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

  function dropScope() {
    if (scope) {
      scope.cancel();
      scope = null;
    }
  }

  function addMsg(cls, text) {
    var el = document.createElement('div');
    el.className = 'msg ' + cls;
    el.textContent = text;
    body.appendChild(el);
    scroll();
    if (cls === 'msg--them' && window.Sfx) window.Sfx.msg();
    return el;
  }

  async function run(id) {
    while (id && scope && scope.alive) {
      var node = SC.nodes[id];
      if (!node) break;

      if (node.type === 'line') {
        if (!(await scope.wait(600))) return;
        addMsg(node.who === 'you' ? 'msg--you' : 'msg--them', node.text);
        if (!(await scope.wait(180))) return;
        id = node.next;
      } else if (node.type === 'note') {
        if (!(await scope.wait(460))) return;
        addMsg('msg--system', node.text);
        if (!(await scope.wait(180))) return;
        id = node.next;
      } else if (node.type === 'voice') {
        id = await voice(node);
      } else if (node.type === 'image') {
        if (!(await scope.wait(460))) return;
        addShot(node.text);
        if (!(await scope.wait(180))) return;
        id = node.next;
      } else if (node.type === 'choice') {
        id = await choose(node);
      } else if (node.type === 'end') {
        finish();
        id = null;
      } else {
        id = null;
      }
    }
  }

  function addShot(text) {
    var el = document.createElement('div');
    el.className = 'msg msg--them msg--shot';
    el.innerHTML = '' +
      '<div class="shot">' +
        '<div class="shot__row"><span>转账结果</span><span>已提交</span></div>' +
        '<div class="shot__amount">¥ 2,000.00</div>' +
        '<div class="shot__row"><span>到账时间</span><span>24 小时内</span></div>' +
        '<div class="shot__stamp">模拟截图 · 非真实交易凭证</div>' +
      '</div>' +
      '<div class="msg__shotNote">' + window.esc(text) + '</div>';
    body.appendChild(el);
    scroll();
  }

  function voice(node) {
    return new Promise(function (resolve) {
      if (scope) scope.onCancel(function () { resolve(null); });

      var ttsText = String(node.transcript || '').replace(/^["“]|["”]$/g, '');
      var id = 'chat-voice-' + (++voiceId);
      var supported = !!(window.TTS && window.TTS.supported);

      var el = document.createElement('div');
      el.className = 'msg msg--them msg--voice';
      el.innerHTML = '' +
        '<div class="voice__row">' +
          '<button class="voice__play" type="button" aria-label="播放语音">' +
            '<span class="voice__wave" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></span>' +
            '<span class="voice__sec">' + node.seconds + '″</span>' +
          '</button>' +
          '<button class="voice__stop" type="button" aria-label="停止播放">■</button>' +
        '</div>' +
        '<p class="msg__transcript" hidden></p>';

      var playBtn = el.querySelector('.voice__play');
      var stopBtn = el.querySelector('.voice__stop');
      var transcript = el.querySelector('.msg__transcript');
      transcript.textContent = '语音转写：' + node.transcript;

      body.appendChild(el);
      scroll();

      var revealed = false;
      var activated = false;
      var autoOff = false;

      function reveal() {
        if (revealed) return;
        revealed = true;
        transcript.hidden = false;
        scroll();
      }

      function start() {
        if (activated) return;
        activated = true;
        reveal();
        if (supported) {
          window.TTS.speak(ttsText, { id: id, label: '语音消息' });
        } else {
          addMsg('msg--system', '当前浏览器不支持语音播放，已显示文字转写。');
        }
        resolve(node.next);
      }

      playBtn.addEventListener('click', function () {
        if (!supported) { start(); return; }
        if (window.TTS.state === 'playing' && window.TTS.current === id) {
          window.TTS.pause();
          return;
        }
        if (window.TTS.state === 'paused' && window.TTS.current === id) {
          window.TTS.resume();
          return;
        }
        start();
      });

      stopBtn.addEventListener('click', function () {
        autoOff = true;
        if (window.TTS) window.TTS.stop();
        el.classList.remove('is-playing', 'is-paused');
      });

      function onTts(e) {
        var d = e.detail;
        if (d.id !== id) return;
        el.classList.toggle('is-playing', d.state === 'playing');
        el.classList.toggle('is-paused', d.state === 'paused');
        if (d.state === 'playing' || d.state === 'paused') reveal();
        playBtn.setAttribute('aria-label',
          d.state === 'playing' ? '暂停语音' : (d.state === 'paused' ? '继续播放' : '播放语音'));
      }
      document.addEventListener('fanzha:tts', onTts);

      if (scope) {
        scope.onCancel(function () {
          document.removeEventListener('fanzha:tts', onTts);
          resolve(null);
        });
      }

      if (!supported) {
        reveal();
        if (scope) scope.later(start, 400);
        return;
      }

      /* 场景朗读默认开启：语音消息出现后自动播放；
         用户关闭朗读时，8 秒后只展开转写，保持原本的阅读节奏。 */
      if (window.TTS.isOn()) {
        if (scope) scope.later(function () { if (!autoOff) start(); }, 500);
      } else if (scope) scope.later(function () {
        reveal();
        resolve(node.next);
      }, 8000);
    });
  }

  function choose(node) {
    return new Promise(function (resolve) {
      if (scope) scope.onCancel(function () { resolve(null); });

      var prompt = document.createElement('p');
      prompt.className = 'chat__prompt';
      prompt.textContent = node.prompt;

      choicesEl.innerHTML = '';
      choicesEl.appendChild(prompt);
      choicesEl.scrollTop = 0;
      scroll();

      var locked = false;

      node.options.forEach(function (opt) {
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'qchoice';
        btn.textContent = opt.label;
        btn.addEventListener('click', function () {
          if (locked || !scope || !scope.alive) return;
          locked = true;

          Array.prototype.forEach.call(choicesEl.querySelectorAll('.qchoice'), function (b) {
            b.disabled = true;
            b.classList.add('is-dim');
          });
          btn.classList.remove('is-dim');
          btn.classList.add('is-picked', 'is-' + opt.kind);
          btn.appendChild(verdict(opt.kind));

          addMsg('msg--you', opt.label);

          if (opt.kind === 'risk' && opt.trap) {
            sceneHits.push(opt.trap);
            window.Traps.hit({
              scene: '场景 02 · 借钱',
              name: opt.trap,
              label: opt.label,
              feedback: opt.feedback
            });
          } else if (opt.kind === 'safe' && window.Sfx) {
            window.Sfx.ok();
          }

          var fb = document.createElement('div');
          fb.className = 'chat__fb chat__fb--' + opt.kind;
          fb.innerHTML = '<span class="chat__fbLabel">' +
            KIND_LABEL[opt.kind] + '</span>' + window.esc(opt.feedback);
          choicesEl.appendChild(fb);

          var next = document.createElement('button');
          next.type = 'button';
          next.className = 'qchoice is-next';
          next.textContent = '继续';
          next.addEventListener('click', function () {
            if (next.disabled) return;
            next.disabled = true;
            choicesEl.innerHTML = '';
            resolve(opt.next);
          });
          choicesEl.appendChild(next);
          choicesEl.scrollTop = choicesEl.scrollHeight;
          nudge(next, 180);
        });
        choicesEl.appendChild(btn);
      });

      nudge(choicesEl, 240);
    });
  }

  function verdict(kind) {
    var span = document.createElement('span');
    span.className = 'choice__verdict';
    span.textContent = KIND_LABEL[kind];
    return span;
  }

  function finish() {
    finished = true;
    addMsg('msg--system', '—— 模拟对话结束 ——');

    if (!resultBox) return;
    resultBox.hidden = false;
    resultBox.innerHTML = '' +
      '<h3>' + (sceneHits.length === 0
        ? '三个选择，你都没有在聊天窗口里自证'
        : '你踩了 ' + sceneHits.length + ' 个陷阱') + '</h3>' +
      '<p>' + (sceneHits.length === 0
        ? '这是应对冒充熟人唯一可靠的方法：不在对方所在的渠道里验证对方。'
        : '骗子不需要你完全相信，只需要你在"不好意思核实"的那一刻转一次账。') + '</p>' +
      '<p class="result-card__fix"><strong>账号被盗：</strong>用的是真实账号，头像、昵称、历史聊天都在对方手里。<br>' +
      '<strong>身份仿冒：</strong>新建账号，头像昵称高度相似，通常要先加你好友。<br>' +
      '两者都无法靠聊天界面判断，办法只有一个——用你原本就有的联系方式找到本人。</p>' +
      '<div class="result-card__actions">' +
        '<button class="btn btn--ghost btn--sm" type="button" id="chatAgain">重来一次</button>' +
        '<button class="btn btn--primary btn--sm" type="button" id="chatNext">下一场景</button>' +
      '</div>';

    document.getElementById('chatAgain').addEventListener('click', reset);
    document.getElementById('chatNext').addEventListener('click', function () {
      if (window.App) window.App.go('scene3');
    });

    if (window.Traps) window.Traps.markDone('chat');
    nudge(resultBox, 260);
  }

  function reset() {
    dropScope();
    if (window.TTS) window.TTS.stop();
    body.innerHTML = '';
    choicesEl.innerHTML = '';
    sceneHits = [];
    started = false;
    finished = false;
    voiceId = 0;
    if (resultBox) {
      resultBox.hidden = true;
      resultBox.innerHTML = '';
    }
  }

  function startOnce() {
    if (started) return;
    started = true;
    finished = false;
    if (window.TTS) {
      window.TTS.stop();
      window.TTS.prime();
    }
    scope = window.Life.scope();
    run('start');
  }

  document.addEventListener('fanzha:screen', function (e) {
    if (e.detail === 'scene2') {
      // 未完成且作用域已取消时，重新开始，避免留下无法推进的画面
      if (started && !finished && !scope) {
        body.innerHTML = '';
        choicesEl.innerHTML = '';
        started = false;
      }
      startOnce();
      return;
    }
    if (!finished) dropScope();
    if (window.TTS) window.TTS.stop();
  });

  window.ChatDemo = { reset: reset };
})();
