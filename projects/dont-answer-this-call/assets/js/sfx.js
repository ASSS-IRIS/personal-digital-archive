/* 声音与震动反馈
   全部用 WebAudio 实时合成，不加载任何音频文件。
   浏览器要求先有一次用户操作才能发声，因此首次点击时调用 unlock()。 */
window.Sfx = (function () {
  'use strict';

  var Ctx = window.AudioContext || window.webkitAudioContext;
  var ctx = null;
  var enabled = true;
  var ringTimer = null;
  var ringOn = false;

  try {
    var saved = window.sessionStorage.getItem('fanzha_sound');
    if (saved === '0') enabled = false;
  } catch (e) { /* 忽略 */ }

  function ensure() {
    if (!enabled || !Ctx) return null;
    if (!ctx) {
      try { ctx = new Ctx(); } catch (e) { return null; }
    }
    if (ctx.state === 'suspended' && ctx.resume) {
      ctx.resume();
    }
    return ctx;
  }

  function tone(freq, dur, vol, type, delay) {
    var c = ensure();
    if (!c) return;
    var t0 = c.currentTime + (delay || 0);
    var osc = c.createOscillator();
    var gain = c.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, t0);
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.exponentialRampToValueAtTime(vol || 0.05, t0 + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(gain);
    gain.connect(c.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.03);
  }

  function sweep(from, to, dur, vol) {
    var c = ensure();
    if (!c) return;
    var t0 = c.currentTime;
    var osc = c.createOscillator();
    var gain = c.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(from, t0);
    osc.frequency.exponentialRampToValueAtTime(to, t0 + dur);
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.exponentialRampToValueAtTime(vol, t0 + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(gain);
    gain.connect(c.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.03);
  }

  function vibrate(pattern) {
    try {
      if (navigator.vibrate) navigator.vibrate(pattern);
    } catch (e) { /* 部分浏览器不支持 */ }
  }

  function unlock() {
    ensure();
  }

  function ringTick() {
    tone(880, 0.16, 0.05, 'sine', 0);
    tone(1046, 0.16, 0.05, 'sine', 0.2);
  }

  function ringStart() {
    if (!enabled || ringOn) return;
    ringOn = true;
    ringTick();
    ringTimer = window.setInterval(ringTick, 1700);
    vibrate([120, 80, 120]);
  }

  function ringStop() {
    ringOn = false;
    if (ringTimer) {
      window.clearInterval(ringTimer);
      ringTimer = null;
    }
  }

  function trap() {
    sweep(300, 110, 0.26, 0.06);
    vibrate([35, 55, 35]);
  }

  function ok() {
    tone(660, 0.09, 0.035, 'sine', 0);
    tone(880, 0.11, 0.03, 'sine', 0.08);
    vibrate(18);
  }

  function msg() {
    tone(1180, 0.045, 0.018, 'sine', 0);
    tone(940, 0.05, 0.014, 'sine', 0.06);
  }

  function success() {
    tone(523, 0.12, 0.04, 'sine', 0);
    tone(659, 0.12, 0.04, 'sine', 0.12);
    tone(784, 0.2, 0.045, 'sine', 0.24);
    vibrate([20, 40, 20]);
  }

  function news() {
    tone(392, 0.16, 0.035, 'sine', 0);
    tone(523, 0.16, 0.035, 'sine', 0.14);
    tone(659, 0.26, 0.04, 'sine', 0.28);
    vibrate([15, 30, 15]);
  }

  function tap() {
    tone(520, 0.05, 0.02, 'sine', 0);
  }

  function toggle() {
    enabled = !enabled;
    try { window.sessionStorage.setItem('fanzha_sound', enabled ? '1' : '0'); } catch (e) { /* 忽略 */ }
    if (!enabled) ringStop();
    else ensure();
    return enabled;
  }

  return {
    unlock: unlock,
    toggle: toggle,
    isOn: function () { return enabled; },
    ringStart: ringStart,
    ringStop: ringStop,
    trap: trap,
    ok: ok,
    msg: msg,
    success: success,
    news: news,
    tap: tap
  };
})();
