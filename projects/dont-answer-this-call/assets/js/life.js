/* 极简生命周期作用域
   解决的问题：场景重置或切屏后，旧的 setTimeout / 等待链仍在执行。
   用法：
     var scope = Life.scope();
     await scope.wait(600);          // 作用域取消时立即返回 false
     scope.later(fn, 800);
     scope.cancel();                 // 清空本作用域全部计时器
     if (!scope.alive) return;       // 每次 await 后检查
   不做状态管理，不接管业务逻辑。 */
window.Life = (function () {
  'use strict';

  function scope() {
    var alive = true;
    var timers = [];
    var waiters = [];
    var hooks = [];

    function drop(id) {
      var i = timers.indexOf(id);
      if (i > -1) timers.splice(i, 1);
    }

    function clearTimers() {
      timers.forEach(function (id) { window.clearTimeout(id); });
      timers = [];
    }

    function clearWaiters() {
      waiters.forEach(function (fn) { fn(false); });
      waiters = [];
    }

    function later(fn, ms) {
      if (!alive) return null;
      var id = window.setTimeout(function () {
        drop(id);
        if (alive) fn();
      }, ms);
      timers.push(id);
      return id;
    }

    function wait(ms) {
      if (!alive) return Promise.resolve(false);
      return new Promise(function (resolve) {
        var id = window.setTimeout(function () {
          drop(id);
          var i = waiters.indexOf(resolve);
          if (i > -1) waiters.splice(i, 1);
          resolve(alive);
        }, ms);
        timers.push(id);
        waiters.push(resolve);
      });
    }

    function cancel() {
      if (!alive) return;
      alive = false;
      clearTimers();
      clearWaiters();
      hooks.forEach(function (fn) {
        try { fn(); } catch (e) { /* 业务清理失败不影响其他任务 */ }
      });
      hooks = [];
    }

    function onCancel(fn) {
      if (!alive) { fn(); return; }
      hooks.push(fn);
    }

    return {
      get alive() { return alive; },
      wait: wait,
      later: later,
      onCancel: onCancel,
      cancel: cancel
    };
  }

  return { scope: scope };
})();
