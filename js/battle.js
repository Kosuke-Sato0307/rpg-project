'use strict';
// ===== 戦闘 =====
const rand = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const pickOne = (arr) => arr[Math.floor(Math.random() * arr.length)];

const abilityHeal = (a, mhp) => a.ratio ? Math.floor(mhp * a.ratio) : rand(a.pow[0], a.pow[1]);

function calcDamage(atk, def) {
  const base = (atk - def / 2) / 2;
  if (base < 1) return Math.random() < 0.5 ? 1 : 0;
  return Math.max(1, Math.floor(base * (0.85 + Math.random() * 0.3)));
}

const Battle = {
  state: null,

  makeGroup(encId, lv) {
    const base = ENCOUNTERS[encId];
    const e = (base.early || []).find(t => lv <= t.lv) || base;
    const ids = [pickOne(e.list)];
    while (ids.length < e.max && Math.random() < 0.45) ids.push(pickOne(e.list));
    return ids;
  },

  // 結果: 'win' | 'lose' | 'run'
  async run(ids, opts = {}) {
    const H = Game.H;
    const enemies = ids.map((id) => {
      const m = MONSTERS[id];
      return { id, m, name: m.name, hp: m.hp, def: m.def, alive: true, blink: 0, alpha: 1 };
    });
    // 同じ名前には A B C をつける
    const cnt = {};
    enemies.forEach(e => { cnt[e.m.name] = (cnt[e.m.name] || 0) + 1; });
    const seen = {};
    enemies.forEach(e => { if (cnt[e.m.name] > 1) { seen[e.m.name] = (seen[e.m.name] || 0) + 1; e.name = e.m.name + 'ABC'[seen[e.m.name] - 1]; } });

    const bs = this.state = { enemies, shake: 0, flash: 0, bg: opts.bg || Game.battleBg(), intro: 1, boss: !!opts.boss, charged: false, guard: false };
    Game.mode = 'battle';
    Sfx.play('encounter');
    const status = UI.box(12, 10, 136, null, 'status');
    const drawStatus = () => {
      const s = heroStats(H);
      status.classList.toggle('danger', H.hp <= s.mhp / 4);
      status.innerHTML = `<div class="title">${esc(H.name)}</div>` +
        `<div class="row"><span>H</span><span>${H.hp}</span></div>` +
        `<div class="row"><span>M</span><span>${H.mp}</span></div>` +
        `<div class="row"><span>LV</span><span>${s.lv}</span></div>`;
    };
    drawStatus();

    const alive = () => enemies.filter(e => e.alive);
    const say = (t) => UI.say(t, { append: true, auto: 750 });
    const sayWait = (t) => UI.say(t, { append: true });

    await UI.wait(350);
    bs.intro = 0;
    const names = Object.entries(cnt).map(([n, c]) => c > 1 ? `${n} ${c}ひき` : n).join('と ');
    if (opts.intro) await UI.say(opts.intro, { auto: 900 });
    else await UI.say(`${names}が あらわれた！`, { auto: 900 });

    let result = null;
    let firstTurn = true;
    while (!result) {
      // ----- コマンド -----
      UI.msgClose();
      let act = null;
      if (firstTurn && !opts.boss && Math.random() < 0.08) {
        firstTurn = false;
        await say('まものたちは いきなり おそいかかってきた！');
      } else {
        firstTurn = false;
        act = await this.command(H, enemies, alive);
      }
      // ----- 行動順 -----
      const s = heroStats(H);
      const order = [];
      bs.guard = false;
      // まもりの かまえは かならず さいしょに うごく
      if (act && act.sk && act.sk.type === 'guard') order.push({ who: 'hero', act, spd: Infinity });
      else if (act) order.push({ who: 'hero', act, spd: s.agi * (0.6 + Math.random() * 0.6) });
      for (const e of alive()) {
        order.push({ who: e, spd: e.m.agi * (0.6 + Math.random() * 0.6) });
        if (e.m.twice && Math.random() < e.m.twice) order.push({ who: e, spd: e.m.agi * Math.random() * 0.5 });
      }
      order.sort((a, b) => b.spd - a.spd);

      for (const o of order) {
        if (result) break;
        if (o.who === 'hero') {
          result = await this.heroAct(H, o.act, enemies, alive, say, drawStatus);
        } else {
          if (!o.who.alive) continue;
          await this.enemyAct(H, o.who, say, drawStatus);
          if (H.hp <= 0) {
            H.hp = 0; drawStatus();
            await UI.wait(300);
            await sayWait(`${H.name}は ちからつきた……`);
            result = 'lose';
          }
        }
        if (!result && !alive().length) result = 'win';
      }
    }

    if (result === 'win') {
      let exp = 0, gold = 0;
      enemies.forEach(e => { exp += e.m.exp; gold += e.m.gold; });
      if (H.flags.cheatExp) exp *= CHEAT_EXP_RATE;
      await UI.wait(200);
      if (!opts.noReward) {
        Sfx.play('win');
        await sayWait(opts.winMsg || 'まものたちを やっつけた！');
        if (exp) await say(`${exp}ポイントの けいけんちを かくとく！`);
        if (gold) await say(`${gold}ゴールドを てにいれた！`);
        Game.addGold(gold);
        await this.gainExp(H, exp, sayWait);
        drawStatus();
      }
    }
    status.remove();
    UI.msgClose();
    this.state = null;
    return result;
  },

  async gainExp(H, exp, sayWait) {
    const before = heroStats(H), spells = knownSpells(H), skills = knownSkills(H);
    H.exp = Math.min(MAX_EXP, H.exp + exp);
    const after = heroStats(H);
    if (after.lv > before.lv) {
      Sfx.play('lvup');
      await sayWait(`${H.name}の レベルが ${after.lv}に あがった！`);
      const ups = [];
      if (after.str > before.str) ups.push(`ちから +${after.str - before.str}`);
      if (after.agi > before.agi) ups.push(`すばやさ +${after.agi - before.agi}`);
      if (after.mhp > before.mhp) ups.push(`さいだいHP +${after.mhp - before.mhp}`);
      if (after.mmp > before.mmp) ups.push(`さいだいMP +${after.mmp - before.mmp}`);
      H.hp = Math.min(after.mhp, H.hp + (after.mhp - before.mhp));
      H.mp = Math.min(after.mmp, H.mp + (after.mmp - before.mmp));
      if (ups.length) await UI.say(ups.join('\n'), { append: true });
      for (const sp of knownSpells(H)) {
        if (!spells.includes(sp)) await sayWait(`${sp.name}の じゅもんを おぼえた！`);
      }
      for (const sk of knownSkills(H)) {
        if (!skills.includes(sk)) await sayWait(`とくぎ「${sk.name}」を おぼえた！`);
      }
    }
  },

  async command(H, enemies, alive) {
    const list = UI.box(172, 282, 296, 124, 'enemylist');
    const grp = {};
    alive().forEach(e => { grp[e.m.name] = (grp[e.m.name] || 0) + 1; });
    list.innerHTML = Object.entries(grp).map(([n, c]) => `<div class="row"><span>${n}</span><span>${c}ひき</span></div>`).join('');
    const cmd = UI.menu({ x: 12, y: 264, w: 152, h: 142, cls: 'cmd', items: ['たたかう', 'じゅもん', 'とくぎ', 'どうぐ', 'にげる'], cancel: false });
    try {
      for (;;) {
        const c = await cmd.choose();
        if (c === 0) {
          const t = await this.target(alive);
          if (t) return { type: 'attack', target: t };
        } else if (c === 1 || c === 2) {
          const isSpell = c === 1, title = isSpell ? 'じゅもん' : 'とくぎ';
          const list = isSpell ? knownSpells(H) : knownSkills(H);
          if (!list.length) { await this.note(`まだ ${title}を おぼえていない。`); continue; }
          const i = await UI.pickAbility(title, list, H.mp, 'battle');
          if (i < 0) continue;
          const ab = list[i], act = isSpell ? { type: 'spell', sp: ab } : { type: 'skill', sk: ab };
          if (!ab.battle) { await this.note('ここでは つかえない！'); continue; }
          if (ab.mp > H.mp) { await this.note('MPが たりない！'); continue; }
          if (ab.target === 'one') {
            act.target = await this.target(alive);
            if (!act.target) continue;
          }
          return act;
        } else if (c === 3) {
          const items = H.items.filter(it => ITEMS[it.id].type === 'use');
          if (!items.length) { await this.note('つかえる どうぐを もっていない。'); continue; }
          const i = await UI.pick({ x: 172, y: 120, w: 280, title: 'どうぐ', items: items.map(it => ({ label: ITEMS[it.id].name, right: '×' + it.n, disabled: !!ITEMS[it.id].noBattle })) });
          if (i < 0) continue;
          const it = items[i];
          if (ITEMS[it.id].noBattle) { await this.note('せんとうちゅうは つかえない！'); continue; }
          return { type: 'item', id: it.id };
        } else if (c === 4) {
          return { type: 'run' };
        }
      }
    } finally {
      cmd.close(); list.remove();
    }
  },

  async note(t) {
    await UI.say(t);
    UI.msgClose();
  },

  // うらコマンド「ステータス カンスト」の あいだは こうげきが すべて ぜんたいに あたる
  hitsAll(H) { return !!H.flags.cheatStats; },

  async target(alive) {
    const a = alive();
    if (a.length === 1 || this.hitsAll(Game.H)) return a[0];
    const i = await UI.pick({ x: 172, y: 150, w: 230, title: 'あいて', items: a.map(e => e.name) });
    return i < 0 ? null : a[i];
  },

  async hitEnemy(e, dmg, say) {
    e.hp -= dmg;
    e.blink = 300;
    Sfx.play('hit');
    await say(`${e.name}に ${dmg}の ダメージ！`);
    if (e.hp <= 0) {
      e.alive = false;
      Sfx.play('defeat');
      await say(`${e.name}を たおした！`);
    }
  },

  // ちからためを つかいきって ダメージばいりつを かえす
  useCharge() {
    const r = this.state.charged ? 2.5 : 1;
    this.state.charged = false;
    return r;
  },

  // ぶきでの 1げき。あたえた ダメージを かえす
  async strike(H, t, rate, say, pierce) {
    const d = Math.floor(calcDamage(heroStats(H).atk, pierce ? 0 : t.def) * rate);
    if (d <= 0) { Sfx.play('miss'); await say(`ミス！ ${t.name}に ダメージを あたえられない！`); return 0; }
    const dealt = Math.min(d, t.hp);
    await this.hitEnemy(t, d, say);
    return dealt;
  },

  async skillAct(H, sk, target, alive, say, drawStatus) {
    const s = heroStats(H);
    H.mp -= sk.mp; drawStatus();
    if (sk.type === 'guard') {
      this.state.guard = true;
      await say(`${H.name}は まもりを かためた！`);
    } else if (sk.type === 'charge') {
      this.state.charged = true;
      Sfx.play('lvup');
      await say(`${H.name}は ちからを ためた！`);
    } else if (sk.type === 'heal') {
      const v = Math.min(s.mhp - H.hp, abilityHeal(sk, s.mhp));
      await say(`${H.name}の ${sk.name}！`);
      H.hp += v; drawStatus();
      Sfx.play('heal');
      await say(`${H.name}の HPが ${v} かいふくした！`);
    } else if (sk.type === 'attack') {
      await say(`${H.name}の ${sk.name}！`);
      const rate = sk.rate * this.useCharge();
      if (sk.hit && Math.random() >= sk.hit) {
        Sfx.play('miss');
        await say('しかし こうげきは はずれた！');
        return;
      }
      const all = sk.target === 'all' || this.hitsAll(H);
      for (let i = 0; i < (sk.hits || 1) && alive().length; i++) {
        // ねらった てきを たおしたら のこりは べつの てきへ
        const targets = all ? alive() : [target && target.alive ? target : pickOne(alive())];
        for (const t of targets) await this.skillHit(H, sk, t, rate, say, drawStatus);
      }
    }
  },

  // とくぎの 1げき（ダメージと ついかこうか）
  async skillHit(H, sk, t, rate, say, drawStatus) {
    const d = await this.strike(H, t, rate, say, sk.pierce);
    if (sk.drain && d) {
      const v = Math.min(heroStats(H).mhp - H.hp, Math.ceil(d * sk.drain));
      H.hp += v; drawStatus();
      if (v) { Sfx.play('heal'); await say(`${H.name}は HPを ${v} すいとった！`); }
    }
    if (sk.breakDef && t.alive) {
      // もとの しゅびの 4わりまで さがる
      const def = Math.max(Math.floor(t.m.def * 0.4), t.def - Math.ceil(t.m.def * sk.breakDef));
      await say(def < t.def ? `${t.name}の しゅびりょくが さがった！` : `${t.name}の しゅびは もう さがらない！`);
      t.def = def;
    }
  },

  async heroAct(H, act, enemies, alive, say, drawStatus) {
    const s = heroStats(H);
    const retarget = (t) => (t && t.alive) ? t : pickOne(alive());
    if (act.type === 'attack') {
      const targets = this.hitsAll(H) ? alive() : [retarget(act.target)];
      const rate = this.useCharge();
      await say(`${H.name}の こうげき！`);
      for (const t of targets) {
        if (Math.random() < 1 / 32) {
          Sfx.play('crit');
          await say('かいしんの いちげき！！');
          await this.hitEnemy(t, Math.floor(s.atk * (0.9 + Math.random() * 0.2) * rate), say);
        } else if (Math.random() < 1 / 40) {
          await say(`${t.name}は すばやく みを かわした！`);
        } else {
          await this.strike(H, t, rate, say);
        }
      }
    } else if (act.type === 'skill') {
      await this.skillAct(H, act.sk, act.target, alive, say, drawStatus);
    } else if (act.type === 'spell') {
      const sp = act.sp;
      H.mp -= sp.mp; drawStatus();
      Sfx.play('spell');
      await say(`${H.name}は ${sp.name}の じゅもんを となえた！`);
      if (sp.type === 'heal') {
        const v = Math.min(s.mhp - H.hp, abilityHeal(sp, s.mhp));
        H.hp += v; drawStatus();
        Sfx.play('heal');
        await say(`${H.name}の HPが ${v} かいふくした！`);
      } else if (sp.type === 'attack') {
        const targets = sp.target === 'all' || this.hitsAll(H) ? alive() : [retarget(act.target)];
        for (const t of targets) await this.hitEnemy(t, rand(sp.pow[0], sp.pow[1]), say);
      }
    } else if (act.type === 'item') {
      const it = ITEMS[act.id];
      Game.removeItem(act.id);
      await say(`${H.name}は ${it.name}を つかった！`);
      await Game.applyItem(it, say);
      drawStatus();
    } else if (act.type === 'run') {
      await say(`${H.name}は にげだした！`);
      const maxAgi = Math.max(...alive().map(e => e.m.agi));
      const p = Math.max(0.3, Math.min(0.95, 0.6 + (s.agi - maxAgi) * 0.03));
      if (!this.state.boss && Math.random() < p) { Sfx.play('run'); await UI.wait(300); return 'run'; }
      await say('しかし まわりこまれてしまった！');
    }
    return null;
  },

  async enemyAct(H, e, say, drawStatus) {
    const s = heroStats(H);
    let special = null;
    for (const a of (e.m.acts || [])) {
      if (a.heal && e.hp > e.m.hp * 0.6) continue;
      if (Math.random() < a.rate) { special = a; break; }
    }
    if (special && special.heal) {
      const v = Math.min(e.m.hp - e.hp, rand(special.heal[0], special.heal[1]));
      e.hp += v;
      Sfx.play('heal');
      await say(e.name + special.msg);
      return;
    }
    let dmg;
    if (special) {
      Sfx.play('spell');
      await say(e.name + special.msg);
      dmg = rand(special.dmg[0], special.dmg[1]);
    } else {
      await say(`${e.name}の こうげき！`);
      if (Math.random() < 1 / 48) {
        Sfx.play('miss');
        await say(`${H.name}は ひらりと みを かわした！`);
        return;
      }
      dmg = calcDamage(e.m.atk, s.def);
    }
    if (this.state.guard) dmg = Math.floor(dmg / 3);
    if (dmg <= 0) { Sfx.play('miss'); await say(`${H.name}は ダメージを うけない！`); return; }
    H.hp = Math.max(0, H.hp - dmg);
    this.state.shake = 300;
    Sfx.play('hurt');
    drawStatus();
    await say(`${H.name}は ${dmg}の ダメージを うけた！`);
  },

  update(dt) {
    const bs = this.state; if (!bs) return;
    bs.shake = Math.max(0, bs.shake - dt);
    for (const e of bs.enemies) {
      e.blink = Math.max(0, e.blink - dt);
      if (!e.alive) e.alpha = Math.max(0, e.alpha - dt / 300);
    }
  },

  draw(ctx, now) {
    const bs = this.state; if (!bs) return;
    const sx = bs.shake ? Math.round((Math.random() - 0.5) * 6) : 0;
    ctx.save();
    ctx.translate(sx, 0);
    ctx.fillStyle = '#000'; ctx.fillRect(-10, 0, VW + 20, VH);
    // 背景
    const bg = bs.bg;
    const g = ctx.createLinearGradient(0, 24, 0, 140);
    g.addColorStop(0, bg.sky); g.addColorStop(1, bg.ground);
    ctx.fillStyle = g; ctx.fillRect(30, 24, 180, 116);
    ctx.fillStyle = bg.floor; ctx.fillRect(30, 108, 180, 32);
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 1; ctx.strokeRect(30.5, 24.5, 179, 115);
    // 敵
    const es = bs.enemies;
    const n = es.length;
    es.forEach((e, i) => {
      if (e.alpha <= 0) return;
      if (e.blink && Math.floor(e.blink / 50) % 2) return;
      const scale = e.m.scale || 3;
      const img = renderSprite(e.m.spr, e.m.pal);
      const w = img.width * scale, h = img.height * scale;
      const gap = n === 1 ? 0 : Math.min(64, 170 / n);
      const cx = VW / 2 + (i - (n - 1) / 2) * gap;
      const bob = Math.round(Math.sin(now / 300 + i) * 1.5);
      ctx.globalAlpha = e.alpha;
      ctx.drawImage(img, Math.round(cx - w / 2), Math.round(132 - h + bob), w, h);
      ctx.globalAlpha = 1;
    });
    ctx.restore();
  },
};

function esc(s) { return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }
