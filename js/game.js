'use strict';
// ===== メイン =====
const VW = 240, VH = 208;     // 画面（ドット）
const CX = 7, CY = 6;         // 主人公の表示位置（タイル）
const MOVE_MS = 150;
const DV = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
const OPP = { up: 'down', down: 'up', left: 'right', right: 'left' };
const BAG_MAX = 12;
const GAME_TITLE = 'ひかりの ゆうしゃ';

function heroStats(H) {
  const lv = levelForExp(H.exp);
  const b = H.flags.cheatStats ? MAX_STATS : heroBase(lv);
  return {
    lv, ...b,
    atk: b.str + (H.weapon ? ITEMS[H.weapon].atk : 0),
    def: Math.floor(b.agi / 2) + (H.armor ? ITEMS[H.armor].def : 0) + (H.shield ? ITEMS[H.shield].def : 0),
  };
}

const Game = {
  settings: Object.assign({ textSpeed: 1, sound: true }, JSON.parse(localStorage.getItem('rpg-settings') || '{}')),
  mode: 'title',
  H: null,
  map: null, mapId: null, npcs: [],
  mv: null,           // 移動中の情報
  busy: 0,
  cooldown: 0,
  fade: 0,
  grace: 0,
  idleMs: 0,
  flash: 0,
  statusEl: null,

  saveSettings() { localStorage.setItem('rpg-settings', JSON.stringify(this.settings)); },

  // ---------- 持ち物 ----------
  addGold(n) { this.H.gold = Math.min(MAX_GOLD, this.H.gold + n); },
  count(id) { const it = this.H.items.find(i => i.id === id); return it ? it.n : 0; },
  addItem(id, n = 1) {
    const it = this.H.items.find(i => i.id === id);
    if (it) { it.n = Math.min(99, it.n + n); return true; }
    if (this.H.items.length >= BAG_MAX) return false;
    this.H.items.push({ id, n }); return true;
  },
  removeItem(id, n = 1) {
    const i = this.H.items.findIndex(x => x.id === id);
    if (i < 0) return;
    this.H.items[i].n -= n;
    if (this.H.items[i].n <= 0) this.H.items.splice(i, 1);
  },
  async applyItem(it, say) {
    const H = this.H, s = heroStats(H);
    if (it.heal) {
      const v = Math.min(s.mhp - H.hp, rand(it.heal[0], it.heal[1]));
      H.hp += v; Sfx.play('heal');
      await say(`HPが ${v} かいふくした！`);
    } else if (it.mp) {
      const v = Math.min(s.mmp - H.mp, rand(it.mp[0], it.mp[1]));
      H.mp += v; Sfx.play('heal');
      await say(`MPが ${v} かいふくした！`);
    } else if (it.ret) {
      await this.returnToTown();
    }
  },
  async returnToTown() {
    Sfx.play('spell');
    await UI.say(`${this.H.name}の からだが ひかりに つつまれた！`);
    UI.msgClose();
    await this.gotoMap('world', 9, 24, 'down');
  },

  // ---------- マップ ----------
  setMap(id) {
    this.mapId = id; this.map = MAPS[id]; this.H.map = id;
    this.buildNpcs();
    this.grace = 4;
    this.mv = null;
  },
  buildNpcs() {
    this.npcs = (this.map.npcs || []).filter(n => !(n.hide && n.hide(this.api))).map(n => ({
      def: n, x: n.x, y: n.y, hx: n.x, hy: n.y, dir: 'down', mv: null, t: 1000 + Math.random() * 2500,
    }));
  },
  npcAt(x, y) { return this.npcs.find(n => (n.x === x && n.y === y) || (n.mv && n.mv.tx === x && n.mv.ty === y)); },
  chestAt(x, y) { return (this.map.chests || []).find(c => c.x === x && c.y === y); },
  blocked(x, y) {
    const ch = mapTile(this.map, x, y, this.H.flags);
    return BLOCK.has(ch);
  },
  async gotoMap(id, x, y, dir) {
    await this.fadeTo(1);
    this.setMap(id);
    this.H.x = x; this.H.y = y; if (dir) this.H.dir = dir;
    await this.fadeTo(0);
  },
  fadeTo(target) {
    return new Promise(res => {
      const start = this.fade, t0 = performance.now();
      const step = (now) => {
        const p = Math.min(1, (now - t0) / 220);
        this.fade = start + (target - start) * p;
        if (p < 1) requestAnimationFrame(step); else res();
      };
      requestAnimationFrame(step);
    });
  },
  battleBg() {
    const m = this.map, ch = mapTile(m, this.H.x, this.H.y);
    if (m.theme === 'cave') return { sky: '#1a120c', ground: '#3a2a1a', floor: '#2a1e12' };
    if (m.theme === 'tower') return { sky: '#120a1e', ground: '#2a1a3a', floor: '#1e1428' };
    if (ch === '%') return { sky: '#2a1a3a', ground: '#4a2a5a', floor: '#3a2048' };
    if (ch === ',') return { sky: '#3a6ac0', ground: '#c8a860', floor: '#b09048' };
    if (ch === 'T') return { sky: '#1a4a2a', ground: '#2a6a2a', floor: '#1e5a1e' };
    return { sky: '#3a6ad0', ground: '#4aa83a', floor: '#3a8a2a' };
  },

  // ---------- スクリプト実行 ----------
  async run(fn, cooldown = 200) {
    if (this.busy) return;
    this.busy++;
    this.uiShown = false;
    try { await fn(); } catch (e) { console.error(e); }
    finally {
      UI.msgClose();
      this.busy--;
      if (cooldown || this.uiShown) this.cooldown = performance.now() + 200;
    }
  },

  // ---------- 入力 ----------
  onKey(k) {
    if (k === 'up' || k === 'down' || k === 'left' || k === 'right') {
      if (UI.busy()) { const t = UI.top(); if (t && !t.msg && !t.form) Sfx.play('cursor'); UI.handle(k); }
      return;
    }
    if (UI.busy()) { Sfx.play(k === 'a' ? 'ok' : 'cancel'); UI.handle(k); return; }
    if (this.mode !== 'field' || this.busy || this.mv) return;
    if (k === 'a') { Sfx.play('ok'); this.hideStatus(); this.run(() => this.interact()); }
    if (k === 'b') { Sfx.play('ok'); this.run(() => this.fieldMenu()); }
  },

  // ---------- 更新 ----------
  update(dt, now) {
    if (this.mode === 'battle') { Battle.update(dt); this.H.time += dt / 1000; return; }
    if (this.mode !== 'field') return;
    this.H.time += dt / 1000;
    this.flash = Math.max(0, this.flash - dt);
    // NPC
    for (const n of this.npcs) this.updateNpc(n, dt);
    // 主人公
    if (this.mv) {
      this.mv.t += dt;
      if (this.mv.t >= MOVE_MS) {
        this.H.x = this.mv.tx; this.H.y = this.mv.ty;
        this.mv = null;
        this.run(() => this.onStep(), 0);
      }
    }
    if (!this.mv && !this.busy && !UI.busy() && now > this.cooldown) {
      const d = Input.dir();
      if (d) { this.H.dir = d; this.tryMove(d); }
    }
    // ステータス窓（立ち止まると表示）
    if (this.statusEl) this.updateStatus();
    if (this.mv || this.busy || UI.busy()) { this.idleMs = 0; if (!this.busy) this.hideStatus(); }
    else { this.idleMs += dt; if (this.idleMs > 500) this.showStatus(); }
  },

  updateNpc(n, dt) {
    if (n.mv) {
      n.mv.t += dt;
      if (n.mv.t >= MOVE_MS * 2) { n.x = n.mv.tx; n.y = n.mv.ty; n.mv = null; }
      return;
    }
    if (!n.def.move || this.busy || UI.busy()) return;
    n.t -= dt;
    if (n.t > 0) return;
    n.t = 1500 + Math.random() * 3000;
    const d = pickOne(['up', 'down', 'left', 'right']);
    n.dir = d;
    const [dx, dy] = DV[d];
    const tx = n.x + dx, ty = n.y + dy;
    if (Math.abs(tx - n.hx) > 2 || Math.abs(ty - n.hy) > 2) return;
    if (this.blocked(tx, ty) || this.npcAt(tx, ty) || this.chestAt(tx, ty)) return;
    if ((tx === this.H.x && ty === this.H.y) || (this.mv && this.mv.tx === tx && this.mv.ty === ty)) return;
    const ch = mapTile(this.map, tx, ty);
    if (ch === '+' || ch === '>' || ch === '<') return;
    n.mv = { tx, ty, t: 0 };
  },

  tryMove(d) {
    const H = this.H, m = this.map;
    const [dx, dy] = DV[d];
    const nx = H.x + dx, ny = H.y + dy;
    const W = m.tiles[0].length, HH = m.tiles.length;
    if (nx < 0 || ny < 0 || nx >= W || ny >= HH) {
      if (m.exit) this.run(async () => { Sfx.play('door'); await this.gotoMap(m.exit.to, m.exit.x, m.exit.y, H.dir); });
      return;
    }
    const ch = mapTile(m, nx, ny, H.flags);
    if (ch === 'G') { this.run(() => this.gateEvent()); return; }
    const npc = this.npcAt(nx, ny);
    if (npc) {
      if (npc.def.mon) this.run(() => npc.def.talk(this.api));
      return;
    }
    if (BLOCK.has(ch)) return;
    this.mv = { fx: H.x, fy: H.y, tx: nx, ty: ny, t: 0 };
  },

  async onStep() {
    const H = this.H, m = this.map;
    const w = (m.warps || []).find(w => w.x === H.x && w.y === H.y);
    if (w) {
      Sfx.play(MAPS[w.to].theme === m.theme ? 'stairs' : 'door');
      await this.gotoMap(w.to, w.tx, w.ty, w.dir);
      return;
    }
    const chest = this.chestAt(H.x, H.y);
    if (chest && !H.chests[chest.id]) { await this.openChest(chest); return; }
    const ch = mapTile(m, H.x, H.y, H.flags);
    if (ch === '%') {
      Sfx.play('poison');
      this.flash = 150;
      H.hp = Math.max(1, H.hp - 1);
    }
    const enc = m.zone ? m.zone(H.x, H.y) : m.enc;
    if (enc && !m.safe) {
      if (this.grace > 0) { this.grace--; return; }
      const rate = { '.': 1 / 22, 'T': 1 / 13, ',': 1 / 16, '%': 1 / 12, '=': 1 / 40 }[ch] || (m.zone ? 0 : 1 / 18);
      if (Math.random() < rate) await this.encounter(Battle.makeGroup(enc, heroStats(H).lv));
    }
  },

  async encounter(ids, opts = {}) {
    this.hideStatus();
    // 画面フラッシュ
    for (let i = 0; i < 3; i++) { this.fade = 0.8; await UI.wait(60); this.fade = 0; await UI.wait(60); }
    const r = await Battle.run(ids, opts);
    this.mode = 'field';
    this.grace = 3;
    if (r === 'lose') await this.gameOver();
    return r;
  },

  async gameOver() {
    const H = this.H;
    await this.fadeTo(1);
    UI.msgClose();
    this.mode = 'field';
    const s = heroStats(H);
    H.hp = s.mhp; H.mp = s.mmp;
    H.gold = Math.floor(H.gold / 2);
    this.setMap('lumina'); H.x = 11; H.y = 5; H.dir = 'up';
    await UI.wait(400);
    await this.fadeTo(0);
    await UI.say(`おう「おお ${H.name}よ！\nよくぞ もどってきた。\nかみの みちびきで いのちを とりとめたのじゃ。」`);
    await UI.say('おう「もちきんは はんぶんに なって しもうたが\nくじけず もういちど たびだつのじゃ！」');
  },

  async openChest(c) {
    const H = this.H;
    Sfx.play('chest');
    if (c.gold) {
      H.chests[c.id] = true;
      this.addGold(c.gold);
      await UI.say(`${H.name}は たからばこを あけた！\n${c.gold}ゴールドを てにいれた！`);
    } else {
      const it = ITEMS[c.item];
      if (!this.addItem(c.item)) { await UI.say(`たからばこには ${it.name}が はいっている。\nしかし もちものが いっぱいだ。`); return; }
      H.chests[c.id] = true;
      await UI.say(`${H.name}は たからばこを あけた！\n${it.name}を てにいれた！`);
      if (it.type === 'weapon' || it.type === 'armor' || it.type === 'shield') {
        await UI.say('いますぐ そうびしますか？');
        if (await UI.yesno()) { this.equip(c.item); await UI.say(`${it.name}を そうびした。`); }
      }
    }
  },

  equip(id) {
    const H = this.H, slot = ITEMS[id].type;
    const old = H[slot];
    this.removeItem(id);
    H[slot] = id;
    if (old) this.addItem(old);
  },

  async interact() {
    const H = this.H;
    const [dx, dy] = DV[H.dir];
    let tx = H.x + dx, ty = H.y + dy;
    let npc = this.npcAt(tx, ty);
    if (!npc && mapTile(this.map, tx, ty) === '|') npc = this.npcAt(tx + dx, ty + dy);
    if (npc && !npc.mv) {
      npc.dir = OPP[H.dir];
      await npc.def.talk(this.api);
      return;
    }
    if (mapTile(this.map, tx, ty, H.flags) === 'G') return this.gateEvent();
    const ch = mapTile(this.map, H.x, H.y);
    if (ch === '>' || ch === '<') return UI.say('かいだんが ある。');
    await UI.say(`${H.name}は あたりを しらべた。\nしかし なにも みつからなかった。`);
  },

  async gateEvent() {
    const H = this.H;
    if (H.flags.gate) return;
    if (this.count('key')) {
      await UI.say('ふういんの もんが ゆくてを ふさいでいる。');
      Sfx.play('spell');
      await UI.say(`${H.name}は ひかりのかぎを つかった！\nもんが しずかに ひらいていく……`);
      H.flags.gate = true;
      Sfx.play('door');
    } else {
      await UI.say('ふういんの もんが ゆくてを ふさいでいる。\nかぎが かかっていて びくとも しない。');
    }
  },

  // ---------- 店・宿 ----------
  async shop(list) {
    const H = this.H;
    await UI.say('いらっしゃい！ なにの ようだい？', { wait: false });
    for (;;) {
      const goldBox = this.goldBox();
      const c = await UI.pick({ x: 12, y: 150, w: 130, items: ['かう', 'うる', 'やめる'] });
      goldBox.remove();
      if (c === 0) await this.shopBuy(list);
      else if (c === 1) await this.shopSell();
      else break;
      await UI.say('ほかに ようは あるかい？', { wait: false });
    }
    await UI.say('また きておくれ！');
  },
  goldBox() {
    const b = UI.box(330, 12, 138, null, 'small');
    b.innerHTML = `<div class="row"><span>G</span><span>${this.H.gold}</span></div>`;
    return b;
  },
  async shopBuy(list) {
    const H = this.H;
    for (;;) {
      await UI.say('どれに するかね？', { wait: false });
      const goldBox = this.goldBox();
      const info = UI.box(12, 12, 200, null, 'small');
      const showInfo = (i) => {
        const it = ITEMS[list[i]]; if (!it) return;
        const s = heroStats(H);
        if (it.type === 'weapon') info.innerHTML = `こうげき ${s.atk} → ${s.atk - (H.weapon ? ITEMS[H.weapon].atk : 0) + it.atk}`;
        else if (it.type === 'armor' || it.type === 'shield') info.innerHTML = `しゅび ${s.def} → ${s.def - (H[it.type] ? ITEMS[H[it.type]].def : 0) + it.def}`;
        else info.textContent = it.desc || '';
      };
      const i = await UI.pick({ x: 150, y: 60, w: 318, items: list.map(id => ({ label: ITEMS[id].name, right: ITEMS[id].price + 'G' })), onMove: showInfo });
      goldBox.remove(); info.remove();
      if (i < 0) return;
      const id = list[i], it = ITEMS[id];
      if (H.gold < it.price) { await UI.say('おかねが たりないようだね。'); continue; }
      const isEq = ['weapon', 'armor', 'shield'].includes(it.type);
      if (!isEq && !this.addItem(id)) { await UI.say('もちものが いっぱいだよ。'); continue; }
      if (isEq) {
        if (H.items.length >= BAG_MAX && !this.count(id)) { await UI.say('もちものが いっぱいだよ。'); continue; }
        this.addItem(id);
      }
      H.gold -= it.price;
      Sfx.play('chest');
      await UI.say(`${it.name}だね。まいど ありがとう！`);
      if (isEq) {
        await UI.say('いますぐ そうびして いくかい？', { wait: false });
        if (await UI.yesno()) {
          const old = H[it.type];
          this.equip(id);
          if (old) {
            await UI.say(`${ITEMS[old].name}を ${Math.floor(ITEMS[old].price / 2)}Gで ひきとろうか？`, { wait: false });
            if (await UI.yesno()) { this.removeItem(old); this.addGold(Math.floor(ITEMS[old].price / 2)); }
          }
          await UI.say(`${it.name}を そうびした！`);
        }
      }
    }
  },
  async shopSell() {
    const H = this.H;
    for (;;) {
      const sellable = H.items.filter(it => ITEMS[it.id].type !== 'key');
      if (!sellable.length) { await UI.say('うれる ものを もっていないようだね。'); return; }
      await UI.say('なにを うってくれるんだい？', { wait: false });
      const goldBox = this.goldBox();
      const i = await UI.pick({ x: 150, y: 60, w: 318, items: sellable.map(it => ({ label: ITEMS[it.id].name + (it.n > 1 ? ' ×' + it.n : ''), right: Math.floor(ITEMS[it.id].price / 2) + 'G' })) });
      goldBox.remove();
      if (i < 0) return;
      const it = sellable[i], price = Math.floor(ITEMS[it.id].price / 2);
      await UI.say(`${ITEMS[it.id].name}なら ${price}Gで かいとろう。\nいいかね？`, { wait: false });
      if (await UI.yesno()) { this.removeItem(it.id); this.addGold(price); Sfx.play('chest'); }
    }
  },
  async inn(price) {
    const H = this.H;
    await UI.say(`たびの やどやへ ようこそ。\nひとばん ${price}ゴールドですが\nおとまりに なりますか？`, { wait: false });
    if (!(await UI.yesno())) { await UI.say('またの おこしを おまちしております。'); return; }
    if (H.gold < price) { await UI.say('おや、おかねが たりないようですね。'); return; }
    H.gold -= price;
    await UI.say('では ごゆっくり おやすみください。');
    UI.msgClose();
    await this.fadeTo(1);
    Sfx.play('inn');
    await UI.wait(1200);
    const s = heroStats(H);
    H.hp = s.mhp; H.mp = s.mmp;
    await this.fadeTo(0);
    const ok = Save.store(H);
    await UI.say('おはようございます。\nゆうべは よく おやすみでしたね。' + (ok ? '\n（ぼうけんの きろくを のこしました）' : ''));
    await UI.say('いってらっしゃいませ！');
  },

  // ---------- イベント ----------
  async talkKing() {
    const H = this.H;
    if (!H.flags.king) {
      await UI.say(`おう「おお、${H.name}よ！\nよくぞ まいった。」`);
      await UI.say('おう「いま この くには\nまおう ザルバの やみに\nおおわれようと しておる。」');
      await UI.say('おう「ザルバは きたの しまの\nとうに ひそんで おる。\nだが とうへの はしは\nふういんの もんで とざされておるのじゃ。」');
      await UI.say('おう「もんを ひらく ひかりのかぎは\nきたの やまの どうくつの\nおくふかくに あると つたわる。」');
      await UI.say(`おう「${H.name}よ、たのんだぞ！\nこれは わずかだが たびの しきんじゃ。」`);
      Sfx.play('chest');
      this.addGold(60);
      await UI.say(`${H.name}は 60ゴールドを うけとった！`);
      await UI.say('おう「つかれたら まちの やどやで やすむのじゃ。\nわしに はなしかければ\nぼうけんの きろくも つけてやろう。」');
      H.flags.king = true;
      return;
    }
    if (H.flags.clear) {
      await UI.say(`おう「${H.name}よ、そなたは この くにの えいゆうじゃ！\nいつまでも この まちで\nゆっくり して いくがよい。」`);
    } else {
      const s = heroStats(H);
      await UI.say(`おう「おお、${H.name}よ！\nよくぞ もどった。」`);
      if (s.lv < MAX_LV) await UI.say(`おう「そなたが つぎの レベルに なるには\nあと ${expForLevel(s.lv + 1) - H.exp}ポイントの\nけいけんが ひつようじゃ。」`);
      if (H.flags.gate) await UI.say('おう「ふういんの もんは ひらかれた。\nまおうの とうへ いそぐのじゃ！」');
      else if (this.count('key')) await UI.say('おう「おお、それは ひかりのかぎ！\nとうへの はしは ミナトの むらの きたじゃ。」');
    }
    await UI.say('おう「これまでの ぼうけんを\nきろくして おくか？」', { wait: false });
    if (await UI.yesno()) {
      const ok = Save.store(H);
      await UI.say(ok ? 'おう「しかと きろくしたぞ！」' : 'きろくに しっぱいしました…');
    }
    await UI.say(`おう「では ゆけ、${H.name}よ！」`);
  },

  async talkGolem() {
    if (this.H.flags.golem) return;
    await UI.say('いしの きょじんが みちを ふさいでいる！');
    await UI.say('「ゴゴゴ……\nひかりのかぎは わたさぬ……！」');
    UI.msgClose();
    const r = await this.encounter(['golem'], { boss: true, intro: 'ストーンゴーレムが おそいかかってきた！', winMsg: 'ストーンゴーレムを たおした！' });
    if (r === 'win') {
      this.H.flags.golem = true;
      this.buildNpcs();
      await UI.say('いしの きょじんは くずれおちた。\nおくへの みちが ひらけた！');
    }
  },

  async talkZarba() {
    const H = this.H;
    await UI.say(`ザルバ「よくぞ ここまで きた、${H.name}よ。」`);
    await UI.say('ザルバ「だが ひかりの ゆうしゃの でんせつも\nここで おわりだ。\nやみの なかで ねむるが よい！」');
    UI.msgClose();
    const r = await this.encounter(['zarba'], { boss: true, intro: 'まおう ザルバが たちはだかった！', noReward: true });
    if (r !== 'win') return;
    H.flags.clear = true;
    this.buildNpcs();
    await UI.say('ザルバ「ぐ……ぐおおお……！\nまさか……この わしが……」');
    await UI.say('まおう ザルバは やみの なかへ きえていった……');
    await UI.say('とうを つつんでいた やみが\nしずかに はれていく……');
    UI.msgClose();
    await this.ending();
  },

  async ending() {
    const H = this.H;
    await this.fadeTo(1);
    this.setMap('lumina'); H.x = 11; H.y = 5; H.dir = 'up';
    const s = heroStats(H);
    H.hp = s.mhp; H.mp = s.mmp;
    await UI.wait(800);
    await this.fadeTo(0);
    await UI.say(`おう「おお、${H.name}よ！\nまおうを たおしたのだな！」`);
    await UI.say('おう「くにじゅうの ひとびとが\nそなたに かんしゃして おるぞ。\nほんとうに ありがとう！」');
    UI.msgClose();
    await this.fadeTo(1);
    const t = Math.floor(H.time);
    const el = UI.box(40, 60, 400, null, 'ending');
    el.innerHTML = `<div class="big">～ おわり ～</div>
      <p>こうして ${esc(H.name)}の なは<br>ひかりの ゆうしゃとして<br>ながく かたりつがれることと なった。</p>
      <p>レベル ${s.lv}　プレイじかん ${Math.floor(t / 3600)}:${String(Math.floor(t / 60) % 60).padStart(2, '0')}</p>
      <p class="dim">あそんでくれて ありがとう！</p>`;
    await new Promise(res => { const h = { key: (k) => { if (k === 'a' || k === 'b') { UI.handleRemove(h); res(); } } }; UI.pushHandler(h); el.addEventListener('click', () => h.key('a')); });
    el.remove();
    await this.fadeTo(0);
    await UI.say('（クリアデータを きろくしますか？）', { wait: false });
    if (await UI.yesno()) { Save.store(H); await UI.say('きろくしました。\nこのあとも せかいを たんけんできます。'); }
  },

  // ---------- フィールドメニュー ----------
  async fieldMenu() {
    const main = UI.menu({ x: 316, y: 12, w: 152, items: ['じゅもん', 'とくぎ', 'どうぐ', 'そうび', 'つよさ', 'システム'] });
    this.showStatus(true);
    try {
      for (;;) {
        const c = await main.choose();
        if (c < 0) return;
        let close = false;
        if (c === 0 || c === 1) close = await this.menuAbility(c === 0);
        else if (c === 2) close = await this.menuItem();
        else if (c === 3) await this.menuEquip();
        else if (c === 4) await this.menuStatus();
        else if (c === 5) close = await this.menuSystem();
        UI.msgClose();
        this.showStatus(true);
        if (close) return;
      }
    } finally { main.close(); }
  },

  async menuAbility(isSpell) {
    const H = this.H, s = heroStats(H);
    const title = isSpell ? 'じゅもん' : 'とくぎ';
    const list = isSpell ? knownSpells(H) : knownSkills(H);
    if (!list.length) { await UI.say(`まだ ${title}を おぼえていない。`); return false; }
    const i = await UI.pickAbility(title, list, H.mp, 'field');
    if (i < 0) return false;
    const ab = list[i];
    const cast = isSpell ? `${H.name}は ${ab.name}の じゅもんを となえた！` : `${H.name}の ${ab.name}！`;
    if (!ab.field) { await UI.say('ここでは つかえない！'); return false; }
    if (ab.mp > H.mp) { await UI.say('MPが たりない！'); return false; }
    if (ab.type === 'return' && this.mapId !== 'world') { await UI.say(`${cast}\nしかし てんじょうに さえぎられた！`); H.mp -= ab.mp; return false; }
    H.mp -= ab.mp;
    Sfx.play('spell');
    await UI.say(cast);
    if (ab.type === 'heal') {
      const v = Math.min(s.mhp - H.hp, ab.ratio ? Math.floor(s.mhp * ab.ratio) : rand(ab.pow[0], ab.pow[1]));
      H.hp += v; Sfx.play('heal');
      await UI.say(`${H.name}の HPが ${v} かいふくした！`, { append: true });
    } else if (ab.type === 'return') {
      UI.msgClose();
      await this.gotoMap('world', 9, 24, 'down');
      return true;
    }
    return false;
  },

  async menuItem() {
    const H = this.H;
    if (!H.items.length) { await UI.say('なにも もっていない。'); return false; }
    const i = await UI.pick({ x: 150, y: 50, w: 300, title: 'どうぐ', items: H.items.map(it => ({ label: ITEMS[it.id].name, right: it.n > 1 ? '×' + it.n : '' })) });
    if (i < 0) return false;
    const it = H.items[i], def = ITEMS[it.id];
    const isEq = ['weapon', 'armor', 'shield'].includes(def.type);
    const acts = def.type === 'use' ? ['つかう', 'すてる'] : isEq ? ['そうびする', 'すてる'] : ['しらべる'];
    const a = await UI.pick({ x: 300, y: 200, w: 168, items: acts });
    if (a < 0) return false;
    const act = acts[a];
    if (act === 'つかう') {
      if (def.ret && this.mapId !== 'world' && !MAPS[this.mapId].safe) {
        // どうくつ・とうの中でも つかえる
      }
      this.removeItem(it.id);
      await UI.say(`${H.name}は ${def.name}を つかった！`);
      if (def.ret) { await this.returnToTown(); return true; }
      await this.applyItem(def, (t) => UI.say(t, { append: true }));
    } else if (act === 'そうびする') {
      this.equip(it.id);
      await UI.say(`${def.name}を そうびした。`);
    } else if (act === 'すてる') {
      await UI.say(`${def.name}を すてますか？`, { wait: false });
      if (await UI.yesno()) { this.removeItem(it.id, it.n); await UI.say(`${def.name}を すてた。`); }
    } else {
      await UI.say(def.desc || def.name);
    }
    return false;
  },

  async menuEquip() {
    const H = this.H;
    const slots = [['weapon', 'ぶき'], ['armor', 'よろい'], ['shield', 'たて']];
    for (;;) {
      const s = heroStats(H);
      const info = UI.box(12, 200, 200, null, 'small');
      info.innerHTML = `<div class="row"><span>こうげき</span><span>${s.atk}</span></div><div class="row"><span>しゅび</span><span>${s.def}</span></div>`;
      const i = await UI.pick({ x: 150, y: 50, w: 318, title: 'そうび', items: slots.map(([k, n]) => ({ label: n + '：' + (H[k] ? ITEMS[H[k]].name : 'なし') })) });
      info.remove();
      if (i < 0) return;
      const [slot] = slots[i];
      const cands = H.items.filter(it => ITEMS[it.id].type === slot);
      const items = cands.map(it => ({ label: ITEMS[it.id].name, right: '+' + (ITEMS[it.id].atk || ITEMS[it.id].def) }));
      items.push({ label: 'はずす' });
      const j = await UI.pick({ x: 200, y: 140, w: 268, items });
      if (j < 0) continue;
      if (j === cands.length) {
        if (H[slot]) {
          if (H.items.length >= BAG_MAX && !this.count(H[slot])) { await UI.say('もちものが いっぱいだ。'); UI.msgClose(); continue; }
          this.addItem(H[slot]); H[slot] = null;
        }
      } else this.equip(cands[j].id);
    }
  },

  async menuStatus() {
    const H = this.H, s = heroStats(H);
    const el = UI.box(60, 20, 360, null, 'stat');
    const next = s.lv < MAX_LV ? expForLevel(s.lv + 1) - H.exp : '-';
    const t = Math.floor(H.time);
    el.innerHTML = `<div class="title">${esc(H.name)}</div>` + [
      ['レベル', s.lv], ['HP', `${H.hp} / ${s.mhp}`], ['MP', `${H.mp} / ${s.mmp}`],
      ['ちから', s.str], ['すばやさ', s.agi], ['こうげき', s.atk], ['しゅび', s.def],
      ['けいけんち', H.exp], ['つぎのレベルまで', next], ['ゴールド', H.gold],
      ['ぶき', H.weapon ? ITEMS[H.weapon].name : 'なし'], ['よろい', H.armor ? ITEMS[H.armor].name : 'なし'], ['たて', H.shield ? ITEMS[H.shield].name : 'なし'],
      ['プレイじかん', `${Math.floor(t / 3600)}:${String(Math.floor(t / 60) % 60).padStart(2, '0')}`],
    ].map(([a, b]) => `<div class="row"><span>${a}</span><span>${esc(b)}</span></div>`).join('');
    // うらコマンドの うけつけ
    let keys = [], cheat = false;
    await UI.waitKey(el, (k) => {
      keys = [...keys, k].slice(-CHEAT_CODE.length);
      cheat = keys.join() === CHEAT_CODE.join();
      return cheat;
    });
    el.remove();
    if (cheat) await this.menuCheat();
  },

  // ---------- うらコマンド（テスト用）----------
  async menuCheat() {
    const H = this.H;
    Sfx.play('lvup');
    const items = () => [...CHEATS.map(c => ({ label: c.name, right: c.action ? (H.gold >= MAX_GOLD ? 'MAX' : 'じっこう') : H.flags[c.flag] ? 'オン' : 'オフ' })), 'とじる'];
    const m = UI.menu({ x: 50, y: 120, w: 380, title: 'うらコマンド', items: items() });
    for (;;) {
      const i = await m.choose();
      if (i < 0 || i >= CHEATS.length) break;
      const { flag, action } = CHEATS[i];
      if (action === 'gold') { this.addGold(MAX_GOLD); Sfx.play('chest'); }
      else H.flags[flag] = !H.flags[flag];
      if (flag === 'cheatStats') {
        const s = heroStats(H);
        // オンなら ぜんかい、オフなら もとの さいだいちまでに もどす
        H.hp = H.flags[flag] ? s.mhp : Math.min(H.hp, s.mhp);
        H.mp = H.flags[flag] ? s.mmp : Math.min(H.mp, s.mmp);
      }
      m.setItems(items());
      this.showStatus(true);
    }
    m.close();
  },

  async menuSystem() {
    const items = ['セーブする', 'ふっかつのじゅもん', 'メッセージそくど', 'こうかおん', 'タイトルへ もどる'];
    for (;;) {
      const c = await UI.pick({ x: 170, y: 80, w: 298, items });
      if (c < 0) return false;
      if (c === 0) {
        const ok = Save.store(this.H);
        Sfx.play('chest');
        await UI.say(ok ? 'ぼうけんの きろくを のこしました。\n（このブラウザに ほぞんされます）' : 'セーブに しっぱいしました。');
        UI.msgClose();
      } else if (c === 1) {
        Save.store(this.H);
        await this.showJumon();
      } else if (c === 2) {
        const sp = await UI.pick({ x: 250, y: 150, w: 180, items: ['はやい', 'ふつう', 'おそい'], initial: [0, 1, 2].indexOf(this.settings.textSpeed) });
        if (sp >= 0) { this.settings.textSpeed = sp; this.saveSettings(); }
      } else if (c === 3) {
        const v = await UI.pick({ x: 250, y: 150, w: 180, items: ['オン', 'オフ'], initial: this.settings.sound ? 0 : 1 });
        if (v >= 0) { this.settings.sound = v === 0; this.saveSettings(); }
      } else if (c === 4) {
        await UI.say('タイトルに もどりますか？\n（セーブしていない ぼうけんは きえます）', { wait: false });
        if (await UI.yesno()) { UI.clearAll(); this.title(); return true; }
        UI.msgClose();
      }
    }
  },

  // ふっかつのじゅもん表示（PC⇔スマホ引き継ぎ）
  async showJumon() {
    const H = this.H;
    const jumon = Save.toJumon(H);
    const link = Save.linkFor(H);
    await UI.form((el, done) => {
      el.innerHTML = `<div class="title">ふっかつのじゅもん</div>
        <p class="note">この じゅもんを べつの きかい（スマホ・PC）の タイトルがめんで「じゅもんを いれる」に いれると、つづきから あそべます。</p>
        <textarea readonly class="jumon">${jumon}</textarea>
        <div class="btns">
          <button data-a="copy">じゅもんを コピー</button>
          <button data-a="link">リンクを コピー</button>
          ${navigator.share ? '<button data-a="share">リンクを おくる</button>' : ''}
          <button data-a="close">とじる</button>
        </div>
        <p class="note dim">リンクを スマホや PCに おくって ひらくだけでも ひきつげます。</p>
        <p class="msgline"></p>`;
      const line = el.querySelector('.msgline');
      const copy = async (text) => {
        try { await navigator.clipboard.writeText(text); line.textContent = 'コピーしました！'; }
        catch (e) { const ta = el.querySelector('textarea'); ta.value = text; ta.select(); document.execCommand('copy'); line.textContent = 'コピーしました！'; }
      };
      el.addEventListener('click', async (e) => {
        const a = e.target.dataset && e.target.dataset.a;
        if (!a) return;
        if (a === 'copy') copy(jumon);
        if (a === 'link') copy(link);
        if (a === 'share') { try { await navigator.share({ title: GAME_TITLE + ' のセーブデータ', url: link }); } catch (err) { /* キャンセル */ } }
        if (a === 'close') done();
      });
      el.formKey = (k) => { if (k === 'b') done(); };
    });
  },

  async inputJumon() {
    return UI.form((el, done) => {
      el.innerHTML = `<div class="title">じゅもんを いれる</div>
        <p class="note">ふっかつのじゅもん、または セーブリンクを はりつけてください。</p>
        <textarea class="jumon" placeholder="ここに はりつけ"></textarea>
        <div class="btns"><button data-a="ok">よみこむ</button><button data-a="paste">はりつけ</button><button data-a="cancel">もどる</button></div>
        <p class="msgline"></p>`;
      const ta = el.querySelector('textarea'), line = el.querySelector('.msgline');
      el.addEventListener('click', async (e) => {
        const a = e.target.dataset && e.target.dataset.a;
        if (a === 'paste') { try { ta.value = await navigator.clipboard.readText(); } catch (err) { line.textContent = 'ながおしで はりつけてください'; } }
        if (a === 'cancel') done(null);
        if (a === 'ok') {
          try { const st = Save.decode(ta.value); done(st); }
          catch (err) { line.textContent = 'じゅもんが ちがいます…'; }
        }
      });
      el.formKey = (k) => { if (k === 'b') done(null); };
    });
  },

  async inputName() {
    return UI.form((el, done) => {
      el.innerHTML = `<div class="title">なまえを きめてください</div>
        <input type="text" maxlength="6" value="ゆうしゃ" class="name">
        <div class="btns"><button data-a="ok">けってい</button></div>
        <p class="note dim">6もじまで</p>`;
      const inp = el.querySelector('input');
      const ok = () => { const v = [...inp.value.trim()].slice(0, 6).join(''); if (v) done(v); };
      el.addEventListener('click', (e) => { if (e.target.dataset && e.target.dataset.a === 'ok') ok(); });
      inp.addEventListener('keydown', (e) => { if (e.key === 'Enter') ok(); });
      setTimeout(() => { inp.focus(); inp.select(); }, 50);
    });
  },

  // ---------- ステータス窓 ----------
  showStatus(force) {
    if (this.statusEl) return this.updateStatus();
    if (!force && (this.mode !== 'field')) return;
    this.statusEl = UI.box(12, 12, 136, null, 'status');
    this.updateStatus();
  },
  updateStatus() {
    const H = this.H, s = heroStats(H);
    const html = `<div class="title">${esc(H.name)}</div>` +
      `<div class="row"><span>LV</span><span>${s.lv}</span></div>` +
      `<div class="row"><span>H</span><span>${H.hp}</span></div>` +
      `<div class="row"><span>M</span><span>${H.mp}</span></div>` +
      `<div class="row"><span>G</span><span>${H.gold}</span></div>` +
      `<div class="row"><span>E</span><span>${H.exp}</span></div>`;
    if (this.statusEl._html !== html) { this.statusEl.innerHTML = html; this.statusEl._html = html; }
    this.statusEl.classList.toggle('danger', H.hp <= s.mhp / 4);
  },
  hideStatus() { if (this.statusEl) { this.statusEl.remove(); this.statusEl = null; } },

  // ---------- タイトル ----------
  async title(pendingLink) {
    this.mode = 'title';
    this.H = null; this.hideStatus();
    UI.clearAll();
    const logo = UI.box(10, 36, 460, null, 'logo');
    logo.innerHTML = `<div class="big">${GAME_TITLE}</div><div class="sub">～ まおうの とう ～</div>`;
    const tip = UI.box(10, 384, 460, null, 'tip');
    tip.innerHTML = document.body.classList.contains('touch') ? 'A：けってい・はなす　B：もどる・メニュー' : '';
    const fromLink = pendingLink || (location.hash.match(/save=([A-Za-z0-9_-]+)/) || [])[1];
    if (fromLink) {
      history.replaceState(null, '', location.pathname + location.search);
      try {
        const st = Save.decode(fromLink);
        await UI.say(`リンクの セーブデータが あります。\n${st.name}　LV ${levelForExp(st.exp)}\nこの データで はじめますか？` + (Save.has() ? '\n（いまの セーブは うわがき されます）' : ''), { wait: false });
        if (await UI.yesno(340, 170)) {
          logo.remove(); tip.remove();
          UI.msgClose();
          Save.store(st);
          return this.start(st);
        }
        UI.msgClose();
      } catch (e) {
        await UI.say('リンクの セーブデータが よみこめませんでした。');
        UI.msgClose();
      }
    }
    for (;;) {
      const saved = Save.load();
      const items = [];
      if (saved) items.push({ label: 'つづきから', right: `${saved.name} LV${levelForExp(saved.exp)}`, v: 'cont' });
      items.push({ label: 'はじめから', v: 'new' }, { label: 'じゅもんを いれる', v: 'jumon' });
      const i = await UI.pick({ x: 90, y: 196, w: 300, items, cancel: false });
      const v = items[i].v;
      if (v === 'cont') { logo.remove(); tip.remove(); return this.start(saved); }
      if (v === 'new') {
        if (saved) {
          await UI.say('いまの セーブデータは うわがき されます。\nよろしいですか？', { wait: false });
          const ok = await UI.yesno(340, 170);
          UI.msgClose();
          if (!ok) continue;
        }
        logo.remove(); tip.remove();
        const name = await this.inputName();
        return this.newGame(name);
      }
      if (v === 'jumon') {
        const st = await this.inputJumon();
        if (st) {
          await UI.say(`じゅもんを うけつけました。\n${st.name}　LV ${levelForExp(st.exp)}\nこの データで はじめますか？` + (Save.has() ? '\n（いまの セーブは うわがき されます）' : ''), { wait: false });
          const ok = await UI.yesno(340, 170);
          UI.msgClose();
          if (ok) { logo.remove(); tip.remove(); Save.store(st); return this.start(st); }
        }
      }
    }
  },

  async newGame(name) {
    const H = {
      name, exp: 0, hp: 15, mp: 2, gold: 0, weapon: 'stick', armor: 'cloth', shield: null,
      items: [{ id: 'herb', n: 2 }], map: 'lumina', x: 11, y: 5, dir: 'up', flags: {}, chests: {}, time: 0,
    };
    this.fade = 1;
    this.H = H;
    this.setMap('lumina');
    this.mode = 'field';
    this.busy++;
    await UI.say('……とおい むかし。\nひかりの ゆうしゃが まおうを ふうじ\nせかいに へいわが おとずれた。');
    await UI.say('しかし ときは ながれ……\nまおう ザルバが ふっかつした。');
    await UI.say(`そして いま、ゆうしゃの ちを ひく\nひとりの わかもの ${name}が\nルミナの おしろに よばれた――`);
    UI.msgClose();
    await this.fadeTo(0);
    this.busy--;
    await this.run(() => this.talkKing());
    Save.store(H);
  },

  start(st) {
    const H = st;
    const s = heroStats(H);
    H.hp = Math.max(1, Math.min(H.hp, s.mhp));
    H.mp = Math.min(H.mp, s.mmp);
    H.time = H.time || 0;
    this.H = H;
    this.setMap(MAPS[H.map] ? H.map : 'lumina');
    this.mode = 'field';
    this.fade = 1;
    this.fadeTo(0);
  },

  get api() {
    const g = this;
    return {
      get hero() { return g.H; },
      say: (t, o) => UI.say(t, o),
      flag: (f) => !!(g.H && g.H.flags[f]),
      setFlag: (f) => { g.H.flags[f] = true; },
      shop: (l) => g.shop(l), inn: (p) => g.inn(p),
      talkKing: () => g.talkKing(), talkGolem: () => g.talkGolem(), talkZarba: () => g.talkZarba(),
    };
  },

  // ---------- 描画 ----------
  draw(ctx, now) {
    ctx.imageSmoothingEnabled = false;
    if (this.mode === 'battle') { Battle.draw(ctx, now); }
    else if (this.mode === 'field' && this.map) this.drawField(ctx, now);
    else this.drawTitle(ctx, now);
    if (this.flash) { ctx.fillStyle = 'rgba(200,0,60,0.35)'; ctx.fillRect(0, 0, VW, VH); }
    if (this.fade > 0) { ctx.fillStyle = `rgba(0,0,0,${this.fade})`; ctx.fillRect(0, 0, VW, VH); }
  },

  drawTitle(ctx, now) {
    ctx.fillStyle = '#05051a'; ctx.fillRect(0, 0, VW, VH);
    const r = rng(42);
    for (let i = 0; i < 60; i++) {
      const x = Math.floor(r() * VW), y = Math.floor(r() * 140), tw = (Math.sin(now / 400 + i) + 1) / 2;
      ctx.fillStyle = `rgba(255,255,255,${0.3 + tw * 0.7})`; ctx.fillRect(x, y, 1, 1);
    }
    // 塔のシルエット
    ctx.fillStyle = '#1a0f2e';
    ctx.fillRect(150, 70, 30, 100); ctx.fillRect(146, 64, 38, 8);
    for (let i = 0; i < 4; i++) ctx.fillRect(146 + i * 11, 58, 6, 6);
    ctx.fillStyle = '#ffd040'; ctx.fillRect(163, 90, 4, 6);
    ctx.fillStyle = '#0e1a10'; ctx.fillRect(0, 160, VW, 48);
    for (let x = 0; x < VW; x += 16) ctx.drawImage(tileCanvas('^', 'town', 0), x, 152 + ((x / 16) % 2) * 4);
    ctx.drawImage(personSprite('hero', 'up'), 112, 176 + (Math.floor(now / 400) % 2));
  },

  drawField(ctx, now) {
    const H = this.H, m = this.map;
    let hx = H.x * TS, hy = H.y * TS;
    if (this.mv) {
      const p = this.mv.t / MOVE_MS;
      hx = (this.mv.fx + (this.mv.tx - this.mv.fx) * p) * TS;
      hy = (this.mv.fy + (this.mv.ty - this.mv.fy) * p) * TS;
    }
    const camX = Math.round(hx - CX * TS), camY = Math.round(hy - CY * TS);
    const x0 = Math.floor(camX / TS), y0 = Math.floor(camY / TS);
    const frame = Math.floor(now / 600) % 2;
    for (let y = y0; y <= y0 + Math.ceil(VH / TS); y++) {
      for (let x = x0; x <= x0 + Math.ceil(VW / TS); x++) {
        const ch = mapTile(m, x, y, H.flags);
        ctx.drawImage(tileCanvas(ch, m.theme, (ch === '~' || ch === '=' || ch === '%') ? frame : 0), x * TS - camX, y * TS - camY);
      }
    }
    for (const c of (m.chests || [])) ctx.drawImage(chestCanvas(!!H.chests[c.id]), c.x * TS - camX, c.y * TS - camY);
    const bob = Math.floor(now / 280) % 2;
    // NPC
    const list = this.npcs.slice().sort((a, b) => a.y - b.y);
    for (const n of list) {
      let nx = n.x * TS, ny = n.y * TS;
      if (n.mv) { const p = n.mv.t / (MOVE_MS * 2); nx = (n.x + (n.mv.tx - n.x) * p) * TS; ny = (n.y + (n.mv.ty - n.y) * p) * TS; }
      if (n.def.mon) {
        const mo = MONSTERS[n.def.mon];
        const img = renderSprite(mo.spr, mo.pal);
        const sc = n.def.mon === 'zarba' ? 2 : 1.25;
        const w = img.width * sc, h = img.height * sc;
        ctx.drawImage(img, Math.round(nx - camX + (TS - w) / 2), Math.round(ny - camY + TS - h + bob), w, h);
      } else {
        ctx.drawImage(personSprite(n.def.spr, n.dir, n.def.crown), Math.round(nx - camX), Math.round(ny - camY - 2 + bob));
      }
    }
    ctx.drawImage(personSprite('hero', H.dir), Math.round(hx - camX), Math.round(hy - camY - 2 + bob));
    // 場所の名前（マップに入った直後）
  },
};

// ===== 画面レイアウト =====
function layout() {
  const touch = window.matchMedia('(pointer: coarse)').matches || 'ontouchstart' in window;
  const W = window.innerWidth, Hh = window.innerHeight;
  const landscape = W > Hh;
  document.body.classList.toggle('touch', touch);
  document.body.classList.toggle('landscape', landscape);
  document.body.classList.toggle('portrait', !landscape);
  let aw = W, ah = Hh;
  if (touch) { if (landscape) aw = W - 2 * 180; else ah = Hh - Math.min(250, Hh * 0.36); }
  else ah = Hh - 32;
  let scale = Math.min(aw / VW, ah / VH);
  if (!touch && scale >= 2) scale = Math.floor(scale * 2) / 2;
  const screen = document.getElementById('screen');
  screen.style.width = Math.floor(VW * scale) + 'px';
  screen.style.height = Math.floor(VH * scale) + 'px';
  document.getElementById('ui').style.transform = `scale(${(VW * scale) / 480})`;
}

// ===== 起動 =====
window.addEventListener('DOMContentLoaded', () => {
  UI.init();
  const canvas = document.getElementById('canvas');
  canvas.width = VW; canvas.height = VH;
  const ctx = canvas.getContext('2d');
  layout();
  window.addEventListener('resize', layout);
  window.addEventListener('orientationchange', () => setTimeout(layout, 200));
  Input.setHandler((k) => Game.onKey(k));
  Input.bindDpad(document.getElementById('dpad'));
  Input.bindButton(document.getElementById('btnA'), 'a');
  Input.bindButton(document.getElementById('btnB'), 'b');
  document.getElementById('screen').addEventListener('click', () => UI.tapToAdvance());
  // スマホのダブルタップ拡大を防ぐ
  document.addEventListener('dblclick', (e) => e.preventDefault(), { passive: false });
  window.addEventListener('hashchange', () => {
    if (/save=/.test(location.hash) && Game.mode === 'title') { UI.clearAll(); Game.title(); }
  });

  let last = performance.now();
  const loop = (now) => {
    const dt = Math.min(50, now - last); last = now;
    Game.update(dt, now);
    Game.draw(ctx, now);
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
  Game.title();
});
