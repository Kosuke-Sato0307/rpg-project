'use strict';
// ===== 入力（キーボード / タッチ）=====
const Input = (() => {
  const held = { up: false, down: false, left: false, right: false };
  const order = [];
  const timers = {};
  let onPress = () => {};
  const KEYMAP = {
    ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right',
    w: 'up', s: 'down', a: 'left', d: 'right', W: 'up', S: 'down', A: 'left', D: 'right',
    z: 'a', Z: 'a', Enter: 'a', ' ': 'a',
    x: 'b', X: 'b', Escape: 'b', Backspace: 'b', c: 'b', C: 'b',
  };

  function setDir(d, on) {
    if (held[d] === on) return;
    held[d] = on;
    const i = order.indexOf(d);
    if (i >= 0) order.splice(i, 1);
    clearTimeout(timers[d]); clearInterval(timers[d]);
    if (on) {
      order.push(d);
      onPress(d);
      timers[d] = setTimeout(() => {
        timers[d] = setInterval(() => { if (held[d]) onPress(d); }, 110);
      }, 300);
    }
  }
  // けっていボタンは おしっぱなしで れんだに なる（repeat = true で つたえる）
  function holdA(on) {
    clearTimeout(timers.a); clearInterval(timers.a);
    if (!on) return;
    onPress('a');
    timers.a = setTimeout(() => {
      timers.a = setInterval(() => onPress('a', true), 110);
    }, 300);
  }
  function releaseAll() { for (const d of Object.keys(held)) setDir(d, false); holdA(false); }

  function isTyping(e) {
    const t = e.target;
    return t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA');
  }
  window.addEventListener('keydown', (e) => {
    if (isTyping(e)) return;
    const k = KEYMAP[e.key];
    if (!k) return;
    e.preventDefault();
    if (k === 'a') { if (!e.repeat) holdA(true); }
    else if (k === 'b') { if (!e.repeat) onPress(k); }
    else setDir(k, true);
  });
  window.addEventListener('keyup', (e) => {
    const k = KEYMAP[e.key];
    if (k === 'a') holdA(false);
    else if (k && k !== 'b') setDir(k, false);
  });
  window.addEventListener('blur', releaseAll);
  document.addEventListener('visibilitychange', releaseAll);

  // ---- タッチ: 十字キー（指をすべらせても方向が変わる）----
  function bindDpad(el) {
    let pid = null, cur = null;
    const update = (e) => {
      const r = el.getBoundingClientRect();
      const dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2);
      let d = null;
      if (Math.hypot(dx, dy) > r.width * 0.12) d = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up');
      if (d !== cur) { if (cur) setDir(cur, false); cur = d; if (d) setDir(d, true); }
      el.dataset.dir = d || '';
    };
    el.addEventListener('pointerdown', (e) => { e.preventDefault(); pid = e.pointerId; el.setPointerCapture(pid); update(e); });
    el.addEventListener('pointermove', (e) => { if (e.pointerId === pid) update(e); });
    const end = (e) => { if (e.pointerId !== pid) return; pid = null; if (cur) setDir(cur, false); cur = null; el.dataset.dir = ''; };
    el.addEventListener('pointerup', end);
    el.addEventListener('pointercancel', end);
  }
  function bindButton(el, key) {
    el.addEventListener('pointerdown', (e) => { e.preventDefault(); el.classList.add('on'); if (key === 'a') holdA(true); else onPress(key); });
    const off = () => { el.classList.remove('on'); if (key === 'a') holdA(false); };
    el.addEventListener('pointerup', off); el.addEventListener('pointercancel', off); el.addEventListener('pointerleave', off);
  }

  return {
    held,
    dir() { return order.length ? order[order.length - 1] : null; },
    setHandler(fn) { onPress = fn; },
    bindDpad, bindButton, releaseAll,
  };
})();
