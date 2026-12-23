'use strict';
// ===== ウィンドウ / メッセージ / メニュー =====
// 画面は 480x416 の仮想座標。CSS で拡大縮小する。
const UI = (() => {
  const stack = []; // 入力を受け取るハンドラ（いちばん上が有効）
  let root;
  const wait = (ms) => new Promise(r => setTimeout(r, ms));

  function init() { root = document.getElementById('ui'); }
  function push(h) { stack.push(h); if (typeof Game !== 'undefined') Game.uiShown = true; }
  function pop(h) { const i = stack.lastIndexOf(h); if (i >= 0) stack.splice(i, 1); }
  function top() { return stack[stack.length - 1]; }
  function handle(k) { const h = top(); if (!h) return false; h.key(k); return true; }
  function busy() { return stack.length > 0; }

  function box(x, y, w, h, cls) {
    const el = document.createElement('div');
    el.className = 'win' + (cls ? ' ' + cls : '');
    el.style.left = x + 'px'; el.style.top = y + 'px'; el.style.width = w + 'px';
    if (h) el.style.height = h + 'px';
    root.appendChild(el);
    return el;
  }

  // ---------- メッセージ ----------
  let msgEl = null, msgTextEl = null, lines = [];
  function msgOpen() {
    if (msgEl) return;
    msgEl = box(12, 282, 456, 124, 'msg');
    msgTextEl = document.createElement('div'); msgTextEl.className = 'msgtext';
    msgEl.appendChild(msgTextEl);
    lines = [];
  }
  function msgClose() { if (msgEl) { msgEl.remove(); msgEl = null; lines = []; } }
  // さいごの 4ぎょうを だす。ながくて おりかえした ぶんは うえから けずる
  function render() {
    if (!msgTextEl) return;
    const all = lines.join('\n').split('\n');
    for (let n = Math.min(4, all.length); n > 0; n--) {
      msgTextEl.textContent = all.slice(-n).join('\n');
      if (msgTextEl.offsetHeight <= 4 * 27) break;
    }
  }

  // say(text, {append, auto(ms), wait:false})
  function say(text, opt = {}) {
    msgOpen();
    if (!opt.append) lines = [''];
    else lines.push('');
    const chars = [...String(text)];
    return new Promise((resolve) => {
      let i = 0, done = false, timer = null;
      const h = {
        msg: true,
        key(k) {
          if (k !== 'a' && k !== 'b') return;
          if (!done) { finishTyping(); }
          else if (!opt.auto) close();
          else close();
        },
      };
      const close = () => {
        clearTimeout(timer);
        msgEl && msgEl.classList.remove('more');
        pop(h); resolve();
      };
      const finishTyping = () => {
        while (i < chars.length) addChar(chars[i++]);
        render(); afterType();
      };
      const addChar = (c) => { if (c === '\n') lines.push(''); else lines[lines.length - 1] += c; };
      const afterType = () => {
        if (done) return;
        done = true; clearTimeout(timer);
        if (opt.wait === false) { pop(h); resolve(); return; }
        if (opt.auto) timer = setTimeout(close, opt.auto);
        else msgEl.classList.add('more');
      };
      const speed = Game.settings.textSpeed;
      const step = () => {
        if (done) return;
        if (speed === 0) return finishTyping();
        for (let n = 0; n < (speed >= 2 ? 1 : 2) && i < chars.length; n++) addChar(chars[i++]);
        render();
        if (i >= chars.length) afterType();
        else timer = setTimeout(step, speed >= 2 ? 30 : 16);
      };
      push(h);
      step();
    });
  }

  // ---------- メニュー ----------
  // items: 文字列 または {label, right, disabled}
  // tapSelect: タップ1かいめは カーソルいどう、2かいめで けってい（せつめいを よめるように）
  function menu(opts) {
    const { x, y, w, title, cols = 1 } = opts;
    const el = box(x, y, w, opts.h || null, 'menu' + (opts.cls ? ' ' + opts.cls : ''));
    if (title) { const t = document.createElement('div'); t.className = 'title'; t.textContent = title; el.appendChild(t); }
    const list = document.createElement('div'); list.className = 'list';
    list.style.gridTemplateColumns = `repeat(${cols}, 1fr)`;
    el.appendChild(list);
    let items = [], idx = opts.initial || 0, resolver = null, h = null;
    const m = {
      el,
      get index() { return idx; },
      setItems(arr) {
        items = arr.map(it => typeof it === 'string' ? { label: it } : it);
        list.innerHTML = '';
        items.forEach((it, i) => {
          const d = document.createElement('div');
          d.className = 'mi' + (it.disabled ? ' dis' : '');
          const l = document.createElement('span'); l.textContent = it.label; d.appendChild(l);
          if (it.right != null) { const r = document.createElement('span'); r.className = 'r'; r.textContent = it.right; d.appendChild(r); }
          d.addEventListener('click', (e) => {
            e.stopPropagation();
            if (!resolver || top() !== h) return;
            const moved = idx !== i;
            idx = i; draw();
            if (opts.tapSelect && moved) { if (opts.onMove) opts.onMove(i); return; }
            pick(i);
          });
          list.appendChild(d);
        });
        if (idx >= items.length) idx = Math.max(0, items.length - 1);
        draw();
      },
      choose() {
        el.classList.add('active');
        return new Promise((res) => {
          resolver = res;
          h = {
            key(k) {
              const n = items.length; if (!n) { if (k === 'b' && opts.cancel !== false) pick(-1); return; }
              if (k === 'up') idx = (idx - cols + n) % n;
              else if (k === 'down') idx = (idx + cols) % n;
              else if (k === 'left' && cols > 1) idx = (idx - 1 + n) % n;
              else if (k === 'right' && cols > 1) idx = (idx + 1) % n;
              else if (k === 'a') return pick(idx);
              else if (k === 'b' && opts.cancel !== false) return pick(-1);
              draw();
              if (opts.onMove) opts.onMove(idx);
            },
          };
          push(h);
          draw();
          if (opts.onMove) opts.onMove(idx);
        });
      },
      close() { if (h) pop(h); el.remove(); },
    };
    function pick(i) {
      if (!resolver) return;
      const r = resolver; resolver = null;
      pop(h); el.classList.remove('active');
      r(i);
    }
    function draw() {
      [...list.children].forEach((c, i) => c.classList.toggle('sel', i === idx && !!resolver));
    }
    m.setItems(opts.items || []);
    return m;
  }

  async function pick(opts) {
    const m = menu(opts);
    const i = await m.choose();
    m.close();
    return i;
  }
  // じゅもん・とくぎの せんたく。カーソルの あっている ものの せつめいを したに だす
  async function pickAbility(title, list, mp, place) {
    const info = box(12, 324, 456, 84, 'ability');
    const show = (i) => {
      const a = list[i], d = abilityInfo(a);
      info.innerHTML = `<div class="row"><span class="kind">${d.kind}</span><span>MP ${a.mp}/${mp}</span></div><div>${d.desc}</div>`;
    };
    const i = await pick({
      x: 12, y: 132, w: 456, h: 188, cols: 2, title, tapSelect: true, onMove: show,
      items: list.map(a => ({ label: a.name, right: a.mp, disabled: !a[place] || a.mp > mp })),
    });
    info.remove();
    return i;
  }
  async function yesno(x = 340, y = 190) {
    return (await pick({ x, y, w: 120, items: ['はい', 'いいえ'] })) === 0;
  }

  // ---------- フォーム（名前入力・じゅもん）----------
  function form(build) {
    return new Promise((resolve) => {
      const el = box(20, 20, 440, null, 'form');
      const h = { form: true, key(k) { if (el.formKey) el.formKey(k); } };
      push(h);
      const done = (v) => { pop(h); el.remove(); resolve(v); };
      build(el, done);
    });
  }

  function clearAll() {
    stack.length = 0;
    root.innerHTML = '';
    msgEl = null; lines = [];
  }

  // キー or タップで閉じる。onDir(方向) が true を返したときも閉じる
  function waitKey(el, onDir) {
    return new Promise((res) => {
      const h = { key(k) { if (k === 'a' || k === 'b' || (onDir && onDir(k))) { pop(h); res(); } } };
      push(h);
      if (el) el.addEventListener('click', (e) => { e.stopPropagation(); if (top() === h) h.key('a'); });
    });
  }

  // 画面タップ = A（メッセージ送り）
  function tapToAdvance() { const h = top(); if (h && h.msg) h.key('a'); }

  return { init, box, say, waitKey, pushHandler: push, handleRemove: pop, msgClose, menu, pick, pickAbility, yesno, form, handle, busy, clearAll, wait, tapToAdvance, top };
})();
