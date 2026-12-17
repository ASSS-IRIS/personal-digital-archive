/* 场景四：短信 + 木马链接
   界面按短信/浏览器两层切换；所有表单均为静态示意，不接收真实输入。 */
(function () {
  'use strict';

  var SC = window.SMS_SCENARIO;
  var screen = document.getElementById('smsScreen');
  var resultBox = document.getElementById('smsResult');
  if (!SC || !screen) return;

  var PAGES = {
    login: {
      url: 'http://jw-secure.cn/verify',
      brand: '教务处',
      title: '学籍信息补录',
      sub: '请登录后完成学籍信息核验，逾期影响选课与考试。',
      fields: ['学号', '密码'],
      action: '登录并补录',
      clue: 'http:// · 域名不是学校官方的 edu.cn'
    },
    bank: {
      url: 'http://jw-secure.cn/verify/bind',
      brand: '身份核验',
      title: '绑定银行卡',
      sub: '系统检测到你的账号异常，请绑定本人银行卡完成核验。',
      fields: ['银行卡号', '短信验证码'],
      action: '提交核验',
      clue: '学校核验学籍，不会索要银行卡和验证码。'
    },
    install: {
      url: 'http://jw-secure.cn/verify/helper',
      brand: '安全控件',
      title: '安装安全控件',
      sub: '当前浏览器版本过低，请下载安全控件后继续。',
      fields: [],
      action: '下载并安装',
      clue: '陌生网页要求安装的控件，可能是木马或屏幕共享程序。'
    }
  };

  var nodeId = null;
  var smsNode = null;
  var pageKey = null;
  var sceneHits = [];
  var started = false;
  var locked = false;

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

  function statusBar() {
    return '' +
      '<div class="statusbar statusbar--light">' +
        '<span>21:47</span>' +
        '<span class="statusbar__icons"><i class="ic-signal"></i><i class="ic-wifi"></i><i class="ic-battery"></i></span>' +
      '</div>';
  }

  function smsApp(inner) {
    return statusBar() +
      '<div class="sms__app">' +
        '<div class="sms__bar sms__bar--conv">' +
          '<span class="sms__back" aria-hidden="true">‹</span>' +
          '<div class="sms__conv">' +
            '<strong>' + window.esc(SC.sender) + '</strong>' +
            '<small>' + window.esc(SC.number) + '</small>' +
          '</div>' +
          '<span class="sms__barMore" aria-hidden="true">···</span>' +
        '</div>' +
        inner +
      '</div>';
  }

  function webApp(page) {
    return statusBar() +
      '<div class="sms__app sms__app--web">' +
        '<div class="webview__bar">' +
          '<span class="webview__close" aria-hidden="true">×</span>' +
          '<span class="webview__url">' + window.esc(page.url) + '</span>' +
          '<span class="webview__more" aria-hidden="true">···</span>' +
        '</div>' +
        '<div class="webview">' +
          '<p class="webview__brand">' + window.esc(page.brand) + '</p>' +
          '<h3 class="webview__title">' + window.esc(page.title) + '</h3>' +
          '<p class="webview__sub">' + window.esc(page.sub) + '</p>' +
          (page.fields.length
            ? '<div class="fakeform">' + page.fields.map(function (f) {
                return '<div class="fakefield"><span>' + window.esc(f) + '</span><b>请输入</b></div>';
              }).join('') + '</div>'
            : '<div class="fakeform fakeform--empty"><div class="fakefile"><span>安全控件.apk</span><b>1.8 MB</b></div></div>') +
          '<button class="fakebtn" type="button" tabindex="-1">' + window.esc(page.action) + '</button>' +
          '<p class="webview__clue">' + window.esc(page.clue) + '</p>' +
        '</div>' +
      '</div>';
  }

  function choicePanel(node, feedback) {
    if (!node) return '';
    var html = '<div class="sms__choices" id="smsChoices">' +
      '<p class="sms__prompt">' + window.esc(node.prompt) +
        '<span class="sms__hint">上下滑动</span></p>';
    node.options.forEach(function (opt, i) {
      html += '<button class="smschoice" type="button" data-i="' + i + '">' + window.esc(opt.label) + '</button>';
    });
    html += '</div>';
    if (feedback) html += feedback;
    return html;
  }

  function feedbackBlock(opt, nextLabel) {
    var kind = opt.kind === 'risk' ? 'risk' : (opt.kind === 'warn' ? 'warn' : 'safe');
    var label = kind === 'risk' ? '踩中陷阱' : (kind === 'warn' ? '险过' : '稳妥');
    return '<div class="sms__fb sms__fb--' + kind + '">' +
      '<span class="sms__fbLabel">' + label + '</span>' +
      '<p>' + window.esc(opt.feedback || '') + '</p>' +
      '<button class="sms__next" type="button" id="smsNext">' + (nextLabel || '继续') + '</button>' +
    '</div>';
  }

  function showInbox(node, choiceNode, feedback) {
    var msgText = node.text || SC.text;
    var linkHtml = '<a class="sms__link" href="#" data-sms-link>' + window.esc(SC.link) + '</a>';
    var text = window.esc(msgText).replace('jw-secure.cn', linkHtml);
    screen.innerHTML = smsApp(
      '<div class="sms__thread">' +
        '<div class="sms__bubble">' + text +
          '<button class="speakMini" type="button" aria-label="朗读这条短信" data-sms-speak></button>' +
        '</div>' +
      '</div>' +
      choicePanel(choiceNode, feedback)
    );

    var btn = screen.querySelector('[data-sms-speak]');
    if (btn && window.TTS && window.TTS.supported) {
      var id = 'sms-message';
      window.TTS.attach(btn, { id: id, label: '短信内容', text: msgText });
      var scene = document.getElementById('screenScene4');
      if (window.TTS.isOn() && scene && !scene.hidden) {
        window.TTS.speak(msgText, { id: id, label: '短信内容' });
      }
    }

    var link = screen.querySelector('[data-sms-link]');
    if (link) {
      link.addEventListener('click', function (e) {
        e.preventDefault();
        var first = screen.querySelector('.smschoice[data-i="0"]');
        if (first) first.click();
      });
    }
    bindChoices(choiceNode);
    screen.scrollTop = 0;
    nudge(screen.querySelector('.sms__choices'), 220);
  }

  function showWeb(page, choiceNode, feedback) {
    screen.innerHTML = webApp(page) + choicePanel(choiceNode, feedback);
    bindChoices(choiceNode);
    screen.scrollTop = 0;
    nudge(screen.querySelector('.sms__choices'), 220);
  }

  function showNote(node) {
    screen.innerHTML = smsApp(
      '<div class="sms__note">' +
        '<p class="sms__noteKick">推演</p>' +
        '<p>' + window.esc(node.text) + '</p>' +
        '<button class="sms__next" type="button" id="smsNext">继续推演</button>' +
      '</div>'
    );
    var next = document.getElementById('smsNext');
    if (next) {
      next.addEventListener('click', function () {
        nodeId = node.next;
        advance();
      });
    }
    screen.scrollTop = 0;
  }

  function bindChoices(node) {
    if (!node) return;
    var wrap = document.getElementById('smsChoices');
    if (!wrap) return;

    wrap.querySelectorAll('.smschoice').forEach(function (btn) {
      btn.addEventListener('click', function () {
        if (locked) return;
        locked = true;
        var opt = node.options[Number(btn.dataset.i)];
        if (!opt) return;

        wrap.querySelectorAll('.smschoice').forEach(function (b) {
          b.disabled = true;
          b.classList.add('is-dim');
        });
        btn.classList.remove('is-dim');
        btn.classList.add('is-picked', 'is-' + opt.kind);

        if (opt.kind === 'risk' && opt.trap) {
          sceneHits.push(opt.trap);
          if (window.Traps) {
            window.Traps.hit({
              scene: '场景 04 · 短信',
              name: opt.trap,
              label: opt.label,
              feedback: opt.feedback
            });
          }
          if (window.Sfx) window.Sfx.trap();
        } else if (opt.kind === 'safe' && window.Sfx) {
          window.Sfx.ok();
        }

        var isLast = !!SC.nodes[opt.next] && SC.nodes[opt.next].type === 'end';
        var fb = feedbackBlock(opt, isLast ? '查看结果' : '继续');
        var target = document.getElementById('smsChoices');
        if (target) {
          target.insertAdjacentHTML('beforeend', fb);
          target.scrollTop = target.scrollHeight;
        }

        var next = document.getElementById('smsNext');
        if (next) {
          next.addEventListener('click', function () {
            if (next.disabled) return;
            next.disabled = true;
            nodeId = opt.next;
            advance();
          });
          try { next.focus(); } catch (e) { /* 忽略 */ }
        }
      });
    });
  }

  function advance() {
    locked = false;
    var node = SC.nodes[nodeId];
    if (!node) return;

    if (node.type === 'sms') {
      smsNode = node;
      pageKey = null;
      showInbox(node, SC.nodes[node.next], '');
      nodeId = node.next;
    } else if (node.type === 'note') {
      showNote(node);
    } else if (node.type === 'web') {
      pageKey = node.page;
      showWeb(PAGES[pageKey], SC.nodes[node.next], '');
      nodeId = node.next;
    } else if (node.type === 'choice') {
      if (pageKey) showWeb(PAGES[pageKey], node, '');
      else showInbox(smsNode, node, '');
    } else if (node.type === 'end') {
      finish();
    }
  }

  function start(forceSpeak) {
    if (started && nodeId) {
      if (forceSpeak && !pageKey && smsNode && window.TTS && window.TTS.isOn()) {
        window.TTS.prime();
        window.TTS.speak(smsNode.text || SC.text, { id: 'sms-message', label: '短信内容' });
      }
      return;
    }
    started = true;
    nodeId = 'start';
    smsNode = null;
    pageKey = null;
    sceneHits = [];
    locked = false;
    if (resultBox) {
      resultBox.hidden = true;
      resultBox.innerHTML = '';
    }
    if (window.TTS) {
      window.TTS.stop();
      var scene = document.getElementById('screenScene4');
      if (scene && !scene.hidden) window.TTS.prime();
    }
    advance();
  }

  function finish() {
    if (window.TTS) window.TTS.stop();
    screen.innerHTML = smsApp(
      '<div class="sms__note">' +
        '<p class="sms__noteKick">短信已关闭</p>' +
        '<p>' + (sceneHits.length
          ? '这是一次模拟，刚才填写的内容没有提交到任何服务器。'
          : '你没有在陌生页面留下信息。') + '</p>' +
      '</div>'
    );
    screen.scrollTop = 0;
    if (window.Traps) window.Traps.markDone('sms');
    if (!resultBox) return;

    var n = sceneHits.length;
    resultBox.hidden = false;
    resultBox.innerHTML = '' +
      '<h3>' + (n === 0
        ? '这条短信，你没有点开'
        : '这条短信，你踩了 ' + n + ' 个陷阱') + '</h3>' +
      '<p>冒充学校、快递、银行的短信，最后都会落到同一个动作上：让你点进一个陌生页面，填账号、密码、银行卡或验证码。</p>' +
      '<p class="result-card__fix">收到带链接的“通知”，不要点。自己从学校官网、官方App或公开电话核实；任何页面索要验证码，立即关闭。</p>' +
      '<div class="result-card__actions">' +
        '<button class="btn btn--ghost btn--sm" type="button" id="smsAgain">重来一次</button>' +
        '<button class="btn btn--primary btn--sm" type="button" id="smsSummary">进入结算</button>' +
      '</div>';

    var again = document.getElementById('smsAgain');
    if (again) again.addEventListener('click', reset);
    var summary = document.getElementById('smsSummary');
    if (summary) summary.addEventListener('click', function () {
      if (window.App) window.App.go('summary');
    });
    if (again) { try { again.focus(); } catch (e) { /* 忽略 */ } }
  }

  function reset() {
    if (window.TTS) window.TTS.stop();
    started = false;
    nodeId = null;
    if (resultBox) {
      resultBox.hidden = true;
      resultBox.innerHTML = '';
    }
    start();
  }

  document.addEventListener('fanzha:screen', function (e) {
    if (e.detail === 'scene4') {
      start(true);
      return;
    }
    if (window.TTS) window.TTS.stop();
  });

  window.SmsDemo = { reset: reset, start: start };
})();
