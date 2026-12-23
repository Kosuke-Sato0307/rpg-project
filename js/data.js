'use strict';
// ===== ゲームデータ =====

const ITEMS = {
  // どうぐ
  herb:   { name: 'やくそう',       type: 'use', price: 8,   heal: [25, 35], desc: 'HPを30ほど かいふく' },
  herb2:  { name: 'じょうやくそう', type: 'use', price: 40,  heal: [80, 100], desc: 'HPを90ほど かいふく' },
  ether:  { name: 'まほうのみず',   type: 'use', price: 90,  mp: [18, 24], desc: 'MPを20ほど かいふく' },
  wing:   { name: 'かえりのはね',   type: 'use', price: 25,  ret: true, noBattle: true, desc: 'ルミナの まちへ もどる' },
  key:    { name: 'ひかりのかぎ',   type: 'key', price: 0,   desc: 'ふういんの もんを ひらく かぎ' },
  // ぶき
  stick:  { name: 'きのぼう',       type: 'weapon', atk: 2,  price: 10 },
  bronze: { name: 'ブロンズソード', type: 'weapon', atk: 7,  price: 70 },
  iron:   { name: 'アイアンソード', type: 'weapon', atk: 14, price: 380 },
  steel:  { name: 'はがねのつるぎ', type: 'weapon', atk: 22, price: 1100 },
  holy:   { name: 'ひかりのつるぎ', type: 'weapon', atk: 36, price: 3000 },
  // よろい
  cloth:  { name: 'たびびとのふく', type: 'armor', def: 2,  price: 15 },
  leather:{ name: 'かわのよろい',   type: 'armor', def: 5,  price: 60 },
  chain:  { name: 'くさりかたびら', type: 'armor', def: 10, price: 320 },
  plate:  { name: 'てつのよろい',   type: 'armor', def: 16, price: 950 },
  holyarm:{ name: 'ひかりのよろい', type: 'armor', def: 26, price: 3000 },
  // たて
  lshield:{ name: 'かわのたて',     type: 'shield', def: 3,  price: 45 },
  ishield:{ name: 'てつのたて',     type: 'shield', def: 8,  price: 300 },
  mshield:{ name: 'ミラーシールド', type: 'shield', def: 14, price: 1400 },
};
// セーブデータ用の番号（順番を変えないこと！追加は末尾へ）
const ITEM_IDS = ['herb','herb2','ether','wing','key','stick','bronze','iron','steel','holy',
  'cloth','leather','chain','plate','holyarm','lshield','ishield','mshield'];

// じゅもん。desc は せんたくちゅうの せつめい（こうかの すうちは abilityInfo が つけたす）
const SPELLS = [
  { id: 'cure',   name: 'キュア',     lv: 3,  mp: 3, type: 'heal',   pow: [24, 32],  field: true,  battle: true, desc: 'きずを いやす' },
  { id: 'flare',  name: 'フレア',     lv: 4,  mp: 2, type: 'attack', pow: [10, 15],  target: 'one', battle: true, desc: 'ひのたまを ぶつける' },
  { id: 'return', name: 'リターン',   lv: 7,  mp: 6, type: 'return', field: true, desc: 'ルミナの まちへ もどる（ちじょうのみ）' },
  { id: 'blaze',  name: 'ブレイズ',   lv: 10, mp: 5, type: 'attack', pow: [16, 24],  target: 'all', battle: true, desc: 'ほのおの うずで つつむ' },
  { id: 'hicure', name: 'ハイキュア', lv: 13, mp: 7, type: 'heal',   pow: [85, 105], field: true,  battle: true, desc: 'きずを おおきく いやす' },
  { id: 'giga',   name: 'ギガフレア', lv: 17, mp: 9, type: 'attack', pow: [55, 70],  target: 'one', battle: true, desc: 'だいばくはつを おこす' },
];

// とくぎ（こうげき力を つかうので、レベルや ぶきと いっしょに つよくなる）
// type: attack | guard | charge | heal
// target: one | all | random　rate: ダメージばいりつ　hits: かいすう　hit: めいちゅうりつ
// breakDef: しゅびを さげる わりあい　drain: きゅうしゅうりつ　pierce: しゅび むし　ratio: かいふく（さいだいHP比）
const SKILLS = [
  { id: 'break',  name: 'よろいくだき',   lv: 5,  mp: 2,  type: 'attack', target: 'one', rate: 1, breakDef: 0.3, battle: true, desc: 'こうげきして しゅびりょくを さげる' },
  { id: 'guard',  name: 'まもりのかまえ', lv: 6,  mp: 0,  type: 'guard',  battle: true, desc: 'このターン うける ダメージを 1/3に' },
  { id: 'charge', name: 'ちからため',     lv: 9,  mp: 0,  type: 'charge', battle: true, desc: 'つぎの こうげき・とくぎが 2.5ばい' },
  { id: 'double', name: 'れんぞくぎり',   lv: 12, mp: 3,  type: 'attack', target: 'one', rate: 0.75, hits: 2, battle: true, desc: 'すばやく 2かい きりつける' },
  { id: 'sweep',  name: 'なぎはらい',     lv: 15, mp: 4,  type: 'attack', target: 'all', rate: 0.8, battle: true, desc: 'ぶきで まとめて なぎはらう' },
  { id: 'pray',   name: 'いやしのいのり', lv: 20, mp: 10, type: 'heal',   ratio: 0.5, field: true, battle: true, desc: 'さいだいHPの はんぶんを かいふく' },
  { id: 'drain',  name: 'ドレインぎり',   lv: 25, mp: 6,  type: 'attack', target: 'one', rate: 1.2, drain: 0.5, battle: true, desc: 'ダメージの はんぶん HPを すいとる' },
  { id: 'gamble', name: 'いちかばちか',   lv: 30, mp: 4,  type: 'attack', target: 'one', rate: 3, hit: 0.5, battle: true, desc: '3ばいの いちげき。はんぶんは はずれる' },
  { id: 'meteor', name: 'りゅうせいざん', lv: 40, mp: 12, type: 'attack', target: 'random', rate: 0.9, hits: 4, battle: true, desc: 'ながれぼしのように 4かい きる' },
  { id: 'light',  name: 'ひかりのつるぎ', lv: 60, mp: 20, type: 'attack', target: 'all', rate: 2, pierce: true, battle: true, desc: 'しゅびを むしする ひかりの おうぎ' },
];

// じゅもん・とくぎの せつめい（kind: しゅるい・たいしょう・つかえる ばしょ）
function abilityInfo(a) {
  const type = { heal: 'かいふく', attack: 'こうげき', return: 'いどう', guard: 'ぼうぎょ', charge: 'きょうか' }[a.type];
  const target = { one: 'てき1たい', all: 'てきぜんたい', random: 'てきランダム' }[a.target] || 'じぶん';
  const place = a.field && a.battle ? 'いつでも' : a.battle ? 'せんとうのみ' : 'いどうのみ';
  const pow = a.pow ? `（${a.type === 'heal' ? 'HP' : 'ダメージ'} ${a.pow[0]}～${a.pow[1]}）` : '';
  return { kind: `${type}・${target}・${place}`, desc: a.desc + pow };
}

// レベルごとの能力
const MAX_LV = 99;
const MAX_STATS = { mhp: 9999, mmp: 999, str: 999, agi: 999 }; // ステータスの じょうげん
function heroBase(lv) {
  const n = lv - 1;
  const cap = (k, v) => Math.min(MAX_STATS[k], Math.floor(v));
  return {
    mhp: cap('mhp', 15 + 7.5 * n + 0.25 * n * n),
    mmp: cap('mmp', 2 + 3.2 * n),
    str: cap('str', 5 + 2.6 * n),
    agi: cap('agi', 4 + 2.2 * n),
  };
}
function expForLevel(lv) { return lv <= 1 ? 0 : Math.floor(7 * Math.pow(lv - 1, 2.2)); }
function levelForExp(exp) {
  let lv = 1;
  while (lv < MAX_LV && exp >= expForLevel(lv + 1)) lv++;
  return lv;
}

// モンスター
// acts: 特殊行動 { rate, name, dmg:[a,b] | heal:[a,b], msg }
const MONSTERS = {
  blob:   { name: 'プルン', spr: 'blob', pal: { 1: '#0c2a10', 2: '#4cc84c', 3: '#2a8a30', 6: '#d8ffd0' },
            hp: 4, atk: 6, def: 2, agi: 2, exp: 3, gold: 4 },
  bat:    { name: 'ヤミコウモリ', spr: 'bat', pal: { 1: '#1a0c24', 2: '#7a4aa8', 4: '#e04040', 6: '#ffffff' },
            hp: 6, atk: 8, def: 3, agi: 6, exp: 4, gold: 5 },
  shroom: { name: 'おばけキノコ', spr: 'shroom', pal: { 1: '#2a1008', 2: '#d04030', 4: '#fff0e0', 6: '#f0dcb0' },
            hp: 9, atk: 10, def: 4, agi: 3, exp: 5, gold: 7 },
  wolf:   { name: 'ノラウルフ', spr: 'wolf', pal: { 1: '#1a1008', 2: '#8a5a30', 3: '#d8b080', 6: '#ffffff' },
            hp: 20, atk: 19, def: 10, agi: 12, exp: 8, gold: 14 },
  skel:   { name: 'ガイコツへい', spr: 'skel', pal: { 1: '#1a1a20', 6: '#e8e4d0' },
            hp: 26, atk: 22, def: 14, agi: 6, exp: 10, gold: 18 },
  mage:   { name: 'まどうし', spr: 'mage', pal: { 1: '#100818', 2: '#3a40a0', 3: '#181020', 4: '#f0c040', 6: '#ffe040' },
            hp: 22, atk: 15, def: 10, agi: 9, exp: 12, gold: 22,
            acts: [{ rate: 0.4, name: 'フレア', dmg: [9, 13], msg: 'は フレアの じゅもんを となえた！' }] },
  poison: { name: 'ドクキノコ', spr: 'shroom', pal: { 1: '#140a20', 2: '#8a3ac0', 4: '#c0f060', 6: '#e0d0f0' },
            hp: 30, atk: 26, def: 16, agi: 5, exp: 14, gold: 24 },
  firebat:{ name: 'ほのおコウモリ', spr: 'bat', pal: { 1: '#2a0a00', 2: '#e06020', 4: '#ffe040', 6: '#ffffff' },
            hp: 26, atk: 27, def: 12, agi: 16, exp: 13, gold: 22 },
  golem:  { name: 'ストーンゴーレム', spr: 'golem', pal: { 1: '#1a1a1a', 2: '#9a9080', 3: '#5a5448', 4: '#ff4020' },
            hp: 150, atk: 38, def: 28, agi: 4, exp: 160, gold: 200, boss: true, scale: 6,
            acts: [{ rate: 0.25, name: 'いわおとし', dmg: [22, 30], msg: 'は おおきな いわを なげつけた！' }] },
  redblob:{ name: 'ベニプルン', spr: 'blob', pal: { 1: '#2a0808', 2: '#e04848', 3: '#a02828', 6: '#ffe0e0' },
            hp: 36, atk: 32, def: 20, agi: 10, exp: 16, gold: 28 },
  silver: { name: 'シルバーウルフ', spr: 'wolf', pal: { 1: '#101820', 2: '#9aa8b8', 3: '#e0e8f0', 6: '#ffe060' },
            hp: 46, atk: 40, def: 22, agi: 22, exp: 22, gold: 34 },
  wisp:   { name: 'おにび', spr: 'wisp', pal: { 1: '#08102a', 2: '#60a0ff', 4: '#c0e0ff' },
            hp: 38, atk: 34, def: 26, agi: 18, exp: 20, gold: 36,
            acts: [{ rate: 0.3, name: 'フレア', dmg: [12, 18], msg: 'は あおい ほのおを はなった！' }] },
  bknight:{ name: 'ほねのきし', spr: 'skel', pal: { 1: '#200a0a', 6: '#d0c0a0' },
            hp: 70, atk: 55, def: 38, agi: 14, exp: 40, gold: 60 },
  dmage:  { name: 'ヤミのまどうし', spr: 'mage', pal: { 1: '#100008', 2: '#7a1830', 3: '#100008', 4: '#a0ffa0', 6: '#ff4040' },
            hp: 58, atk: 44, def: 30, agi: 20, exp: 45, gold: 70,
            acts: [{ rate: 0.35, name: 'ブレイズ', dmg: [22, 30], msg: 'は ブレイズの じゅもんを となえた！' }] },
  drake:  { name: 'ちびドラゴン', spr: 'drake', pal: { 1: '#08200a', 2: '#40a050', 3: '#e0d070', 4: '#f0f0f0', 6: '#ff3020' },
            hp: 90, atk: 60, def: 42, agi: 14, exp: 58, gold: 80,
            acts: [{ rate: 0.3, name: 'ほのお', dmg: [26, 34], msg: 'は ほのおを はいた！' }] },
  dknight:{ name: 'ヤミのきし', spr: 'knight', pal: { 1: '#08080c', 2: '#3a3a50', 3: '#7a1a2a', 4: '#c0a040', 6: '#ff3030' },
            hp: 105, atk: 68, def: 50, agi: 20, exp: 75, gold: 100 },
  zarba:  { name: 'まおう ザルバ', spr: 'demon', pal: { 1: '#0a0010', 2: '#6a3a9a', 3: '#2a1040', 4: '#ffffff', 5: '#e0c040', 6: '#ffe020' },
            hp: 400, atk: 80, def: 54, agi: 30, exp: 0, gold: 0, boss: true, scale: 6, twice: 0.35,
            acts: [
              { rate: 0.22, name: 'ダークフレア', dmg: [42, 55], msg: 'は ダークフレアを となえた！' },
              { rate: 0.12, name: 'かいふく', heal: [60, 80], msg: 'は やみの ちからで きずを いやした！' },
            ] },
};

// 出現テーブル
// early: レベルが lv 以下の あいだだけ つかう、よわめの テーブル（うえから じゅんに しらべる）
const ENCOUNTERS = {
  z0:    { list: ['blob', 'blob', 'bat', 'shroom'], max: 2, early: [
    { lv: 1, list: ['blob'], max: 1 },
    { lv: 2, list: ['blob', 'blob', 'bat'], max: 1 },
  ] },
  z1:    { list: ['wolf', 'skel', 'mage', 'shroom', 'bat'], max: 2 },
  cave:  { list: ['skel', 'mage', 'poison', 'firebat', 'wolf'], max: 3 },
  z2:    { list: ['redblob', 'silver', 'wisp', 'poison'], max: 3 },
  z3:    { list: ['bknight', 'dmage', 'drake', 'silver'], max: 2 },
  tower: { list: ['bknight', 'dmage', 'drake', 'dknight'], max: 2 },
};

// フラグ（セーブ用の順番。追加は末尾へ）
const FLAG_IDS = ['king', 'golem', 'gate', 'clear', 'elder', 'cheatStats', 'cheatExp', 'cheatSpells'];

// うらコマンド（テスト用）。「つよさ」の がめんで CHEAT_CODE を いれると ひらく。
// オン・オフは フラグとして セーブデータに のこる。
const CHEAT_CODE = ['up', 'up', 'down', 'down', 'left', 'right', 'left', 'right'];
const CHEATS = [
  { flag: 'cheatStats',  name: 'ステータス カンスト' },
  { flag: 'cheatExp',    name: 'けいけんち 100ばい' },
  { flag: 'cheatSpells', name: 'ぜんじゅもん・とくぎ' },
  { action: 'gold',      name: 'しょじきん MAX' }, // オン・オフではなく 1かいきり
];
const CHEAT_EXP_RATE = 100;
const MAX_EXP = 999999;
const MAX_GOLD = 999999;

function known(H, list) {
  const lv = levelForExp(H.exp);
  return list.filter(a => H.flags.cheatSpells || a.lv <= lv);
}
const knownSpells = (H) => known(H, SPELLS);
const knownSkills = (H) => known(H, SKILLS);
