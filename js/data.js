'use strict';
// ===== ゲームデータ =====

const ITEMS = {
  // どうぐ
  herb:   { name: 'やくそう',       type: 'use', price: 8,   heal: [25, 35], desc: 'HPを30ほど かいふく' },
  herb2:  { name: 'じょうやくそう', type: 'use', price: 40,  heal: [80, 100], desc: 'HPを90ほど かいふく' },
  ether:  { name: 'まほうのみず',   type: 'use', price: 90,  mp: [18, 24], desc: 'MPを20ほど かいふく' },
  wing:   { name: 'かえりのはね',   type: 'use', price: 25,  ret: true, noBattle: true, desc: 'いったことのある まちへ もどる' },
  herb3:  { name: 'せいれいのしずく', type: 'use', price: 180, heal: [280, 340], desc: 'HPを300ほど かいふく' },
  ether2: { name: 'せいなるみず',   type: 'use', price: 400, mp: [70, 90], desc: 'MPを80ほど かいふく' },
  key:    { name: 'ひかりのかぎ',   type: 'key', price: 0,   desc: 'ふういんの もんを ひらく かぎ' },
  // ぶき
  stick:  { name: 'きのぼう',       type: 'weapon', atk: 2,  price: 10 },
  bronze: { name: 'ブロンズソード', type: 'weapon', atk: 7,  price: 70 },
  iron:   { name: 'アイアンソード', type: 'weapon', atk: 14, price: 380 },
  steel:  { name: 'はがねのつるぎ', type: 'weapon', atk: 22, price: 1100 },
  holy:   { name: 'ひかりのつるぎ', type: 'weapon', atk: 36, price: 3000 },
  aqua:   { name: 'さざなみのけん', type: 'weapon', atk: 28, price: 1800 },
  mithril:{ name: 'ミスリルソード', type: 'weapon', atk: 50, price: 3800 },
  sunsword:{ name: 'たいようのけん', type: 'weapon', atk: 66, price: 8500 },
  drgsword:{ name: 'りゅうのつるぎ', type: 'weapon', atk: 85, price: 14000 },
  herosword:{ name: 'ゆうしゃのつるぎ', type: 'weapon', atk: 110, price: 20000 },
  starsword:{ name: 'ほしくずのつるぎ', type: 'weapon', atk: 150, price: 50000 },
  // よろい
  cloth:  { name: 'たびびとのふく', type: 'armor', def: 2,  price: 15 },
  leather:{ name: 'かわのよろい',   type: 'armor', def: 5,  price: 60 },
  chain:  { name: 'くさりかたびら', type: 'armor', def: 10, price: 320 },
  plate:  { name: 'てつのよろい',   type: 'armor', def: 16, price: 950 },
  holyarm:{ name: 'ひかりのよろい', type: 'armor', def: 26, price: 3000 },
  mitharm:{ name: 'ミスリルメイル', type: 'armor', def: 36, price: 3500 },
  sunarm: { name: 'たいようのよろい', type: 'armor', def: 48, price: 8000 },
  drgarm: { name: 'りゅうのよろい', type: 'armor', def: 58, price: 13000 },
  heroarm:{ name: 'ゆうしゃのよろい', type: 'armor', def: 70, price: 20000 },
  // たて
  lshield:{ name: 'かわのたて',     type: 'shield', def: 3,  price: 45 },
  ishield:{ name: 'てつのたて',     type: 'shield', def: 8,  price: 300 },
  mshield:{ name: 'ミラーシールド', type: 'shield', def: 14, price: 1400 },
  mitshield:{ name: 'ミスリルのたて', type: 'shield', def: 20, price: 2800 },
  sunshield:{ name: 'たいようのたて', type: 'shield', def: 28, price: 6500 },
  heroshield:{ name: 'ゆうしゃのたて', type: 'shield', def: 40, price: 18000 },
};
// セーブデータ用の番号（順番を変えないこと！追加は末尾へ）
const ITEM_IDS = ['herb','herb2','ether','wing','key','stick','bronze','iron','steel','holy',
  'cloth','leather','chain','plate','holyarm','lshield','ishield','mshield',
  'herb3','ether2','aqua','mithril','sunsword','drgsword','herosword','starsword',
  'mitharm','sunarm','drgarm','heroarm','mitshield','sunshield','heroshield'];

// じゅもん。desc は せんたくちゅうの せつめい（こうかの すうちは abilityInfo が つけたす）
const SPELLS = [
  { id: 'cure',   name: 'キュア',     lv: 3,  mp: 3, type: 'heal',   pow: [24, 32],  field: true,  battle: true, desc: 'きずを いやす' },
  { id: 'flare',  name: 'フレア',     lv: 4,  mp: 2, type: 'attack', pow: [10, 15],  target: 'one', battle: true, desc: 'ひのたまを ぶつける' },
  { id: 'return', name: 'リターン',   lv: 7,  mp: 6, type: 'return', field: true, desc: 'いったことのある まちへ（ちじょうのみ）' },
  { id: 'blaze',  name: 'ブレイズ',   lv: 10, mp: 5, type: 'attack', pow: [16, 24],  target: 'all', battle: true, desc: 'ほのおの うずで つつむ' },
  { id: 'hicure', name: 'ハイキュア', lv: 13, mp: 7, type: 'heal',   pow: [85, 105], field: true,  battle: true, desc: 'きずを おおきく いやす' },
  { id: 'giga',   name: 'ギガフレア', lv: 17, mp: 9, type: 'attack', pow: [55, 70],  target: 'one', battle: true, desc: 'だいばくはつを おこす' },
  { id: 'megablaze', name: 'メガブレイズ', lv: 24, mp: 14, type: 'attack', pow: [75, 95], target: 'all', battle: true, desc: 'ごうかの うみで つつむ' },
  { id: 'megacure', name: 'メガキュア', lv: 28, mp: 16, type: 'heal', pow: [280, 340], field: true, battle: true, desc: 'きずを とても おおきく いやす' },
  { id: 'tera',   name: 'テラフレア', lv: 36, mp: 22, type: 'attack', pow: [240, 290], target: 'one', battle: true, desc: 'ほしの ほのおで やきつくす' },
  { id: 'fullcure', name: 'フルキュア', lv: 46, mp: 36, type: 'heal', ratio: 1, field: true, battle: true, desc: 'HPを ぜんかいさせる' },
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
  zarba:  { name: 'まおう ザルバ', spr: 'demon', field: 2, pal: { 1: '#0a0010', 2: '#6a3a9a', 3: '#2a1040', 4: '#ffffff', 5: '#e0c040', 6: '#ffe020' },
            hp: 400, atk: 80, def: 54, agi: 30, exp: 900, gold: 1000, boss: true, scale: 6, twice: 0.35,
            acts: [
              { rate: 0.22, name: 'ダークフレア', dmg: [42, 55], msg: 'は ダークフレアを となえた！' },
              { rate: 0.12, name: 'かいふく', heal: [60, 80], msg: 'は やみの ちからで きずを いやした！' },
            ] },

  // ----- さざなみの ほこら・くろきし -----
  squid:  { name: 'ミズクラゲ', spr: 'squid', pal: { 1: '#08203a', 2: '#50b0d8', 3: '#2a7098', 6: '#ffffff' },
            hp: 34, atk: 31, def: 18, agi: 10, exp: 17, gold: 26 },
  kraken: { name: 'クラーゴ', spr: 'squid', pal: { 1: '#200818', 2: '#c04868', 3: '#802840', 6: '#ffe060' },
            hp: 240, atk: 47, def: 30, agi: 12, exp: 300, gold: 400, boss: true, scale: 6,
            acts: [{ rate: 0.25, name: 'つなみ', dmg: [24, 32], msg: 'は おおつなみを おこした！' }] },
  drio:   { name: 'くろきし リオ', spr: 'human_down', pal: { 1: '#08080c', 2: '#e0b090', 3: '#40304a', 4: '#303040', 5: '#a02040', 7: '#181820' },
            hp: 300, atk: 70, def: 44, agi: 26, exp: 450, gold: 0, boss: true, scale: 6,
            acts: [{ rate: 0.25, name: 'やみのけん', dmg: [32, 42], msg: 'は やみの けんを ふりおろした！' }] },

  // ----- ノルデン・こおりの どうくつ -----
  iceblob:{ name: 'コオリプルン', spr: 'blob', pal: { 1: '#103050', 2: '#a0e0ff', 3: '#60a8d8', 6: '#ffffff' },
            hp: 95, atk: 88, def: 56, agi: 18, exp: 105, gold: 110 },
  icewolf:{ name: 'ブリザードウルフ', spr: 'wolf', pal: { 1: '#102038', 2: '#d0e8f8', 3: '#ffffff', 6: '#40c0ff' },
            hp: 120, atk: 96, def: 58, agi: 40, exp: 130, gold: 125 },
  icewisp:{ name: 'こごえるたましい', spr: 'wisp', pal: { 1: '#102848', 2: '#e0ffff', 4: '#70c8f0' },
            hp: 100, atk: 82, def: 64, agi: 30, exp: 135, gold: 140,
            acts: [{ rate: 0.3, name: 'こおりのいき', dmg: [28, 38], msg: 'は こおりの いきを はいた！' }] },
  yeti:   { name: 'スノーゴーレム', spr: 'golem', pal: { 1: '#203048', 2: '#e8f0f8', 3: '#a0b8d0', 4: '#3060ff' },
            hp: 170, atk: 106, def: 66, agi: 14, exp: 175, gold: 170 },
  izel:   { name: 'イゼル', spr: 'mage', pal: { 1: '#102040', 2: '#80d0f0', 3: '#e8f8ff', 4: '#ffffff', 6: '#2060ff' },
            hp: 950, atk: 104, def: 66, agi: 36, exp: 1500, gold: 1500, boss: true, scale: 6,
            acts: [
              { rate: 0.28, name: 'ふぶき', dmg: [50, 66], msg: 'は はげしい ふぶきを よんだ！' },
              { rate: 0.1, name: 'かいふく', heal: [80, 110], msg: 'は きずを こおりで ふさいだ！' },
            ] },

  // ----- サンドラ・すなの いせき -----
  scorp:  { name: 'デザートスコーピ', spr: 'scorp', pal: { 1: '#301808', 2: '#d08838', 3: '#905018', 6: '#ff4020' },
            hp: 180, atk: 122, def: 84, agi: 34, exp: 210, gold: 190 },
  mummy:  { name: 'ミイラへい', spr: 'mummy', pal: { 1: '#282010', 2: '#e0d0a0', 3: '#a89060', 6: '#ff3030' },
            hp: 230, atk: 126, def: 72, agi: 20, exp: 230, gold: 220 },
  sandmage:{ name: 'すなの じゅじゅつし', spr: 'mage', pal: { 1: '#281808', 2: '#c09040', 3: '#181008', 4: '#40e0c0', 6: '#40ffc0' },
            hp: 170, atk: 105, def: 70, agi: 38, exp: 240, gold: 250,
            acts: [{ rate: 0.35, name: 'すなあらし', dmg: [40, 54], msg: 'は すなあらしを おこした！' }] },
  sentinel:{ name: 'いせきの ばんぺい', spr: 'golem', pal: { 1: '#302008', 2: '#d8b058', 3: '#987028', 4: '#40ffff' },
            hp: 280, atk: 136, def: 92, agi: 18, exp: 300, gold: 300 },
  pharaoh:{ name: 'おう セト', spr: 'mummy', pal: { 1: '#201808', 2: '#f0c840', 3: '#3050b0', 6: '#40ffc0' },
            hp: 1700, atk: 156, def: 86, agi: 40, exp: 3000, gold: 3000, boss: true, scale: 6,
            acts: [
              { rate: 0.28, name: 'のろい', dmg: [83, 108], msg: 'は のろいの ことばを となえた！' },
              { rate: 0.08, name: 'かいふく', heal: [120, 160], msg: 'は いにしえの ちからを すいあげた！' },
            ] },

  // ----- ほのおの かざん -----
  lavablob:{ name: 'マグマプルン', spr: 'blob', pal: { 1: '#300800', 2: '#ff7020', 3: '#c02800', 6: '#ffff80' },
            hp: 250, atk: 150, def: 92, agi: 30, exp: 250, gold: 260 },
  firewisp:{ name: 'れんごくの ひ', spr: 'wisp', pal: { 1: '#300008', 2: '#ffe060', 4: '#ff4010' },
            hp: 230, atk: 140, def: 96, agi: 46, exp: 260, gold: 290,
            acts: [{ rate: 0.32, name: 'ごうか', dmg: [56, 74], msg: 'は ごうかを はなった！' }] },
  fdrake: { name: 'フレイムドラゴン', spr: 'drake', pal: { 1: '#300808', 2: '#e04020', 3: '#ffc060', 4: '#fff0c0', 6: '#ffff40' },
            hp: 330, atk: 162, def: 100, agi: 38, exp: 310, gold: 360,
            acts: [{ rate: 0.28, name: 'ほのお', dmg: [60, 80], msg: 'は しゃくねつの ほのおを はいた！' }] },
  dragon: { name: 'イグニス', spr: 'drake', pal: { 1: '#200404', 2: '#a01818', 3: '#f0a030', 4: '#ffe080', 6: '#ffffff' },
            hp: 2400, atk: 194, def: 104, agi: 46, exp: 4500, gold: 5000, boss: true, scale: 6, twice: 0.2,
            acts: [{ rate: 0.32, name: 'ごうかのいき', dmg: [115, 150], msg: 'は ごうかの いきを はいた！' }] },

  // ----- やみの しろ -----
  darkeye:{ name: 'やみの めだま', spr: 'eye', pal: { 1: '#180020', 2: '#8040a0', 3: '#502070', 4: '#ffffff', 6: '#ff2040' },
            hp: 330, atk: 180, def: 116, agi: 56, exp: 330, gold: 380,
            acts: [{ rate: 0.32, name: 'あやしいひかり', dmg: [64, 84], msg: 'の めが あやしく ひかった！' }] },
  hknight:{ name: 'じごくの きし', spr: 'knight', pal: { 1: '#100008', 2: '#701828', 3: '#201028', 4: '#e0a030', 6: '#ffff40' },
            hp: 420, atk: 190, def: 128, agi: 48, exp: 380, gold: 450 },
  dkmage: { name: 'ダークメイジ', spr: 'mage', pal: { 1: '#080010', 2: '#402060', 3: '#080010', 4: '#ff60ff', 6: '#ff60ff' },
            hp: 340, atk: 165, def: 108, agi: 60, exp: 370, gold: 480,
            acts: [{ rate: 0.38, name: 'ダークフレア', dmg: [70, 92], msg: 'は ダークフレアを となえた！' }] },
  shadow: { name: 'かげの ゆうしゃ', spr: 'human_down', pal: { 1: '#000000', 2: '#584878', 3: '#201830', 4: '#302048', 5: '#8060c0', 7: '#100818' },
            hp: 2900, atk: 233, def: 122, agi: 70, exp: 5000, gold: 0, boss: true, scale: 6, twice: 0.25,
            acts: [
              { rate: 0.25, name: 'れんぞくぎり', dmg: [126, 161], msg: 'は れんぞくぎりを はなった！' },
              { rate: 0.1, name: 'かいふく', heal: [160, 220], msg: 'は キュアを となえた！' },
            ] },
  nox:    { name: 'ノクス', spr: 'eye', pal: { 1: '#080010', 2: '#402068', 3: '#200838', 4: '#e0d0ff', 6: '#ffd020' },
            hp: 3000, atk: 235, def: 128, agi: 66, exp: 2500, gold: 0, boss: true, scale: 6, field: 2, twice: 0.2,
            acts: [{ rate: 0.3, name: 'とこやみ', dmg: [138, 172], msg: 'は とこやみを よびよせた！' }] },
  nox2:   { name: 'しん ノクス', spr: 'demon', pal: { 1: '#000000', 2: '#201040', 3: '#6010a0', 4: '#ff4060', 5: '#ffffff', 6: '#ff2020' },
            hp: 3900, atk: 249, def: 134, agi: 74, exp: 8000, gold: 0, boss: true, scale: 6, twice: 0.3,
            acts: [
              { rate: 0.2, name: 'おわりのよる', dmg: [172, 218], msg: 'は おわりの よるを となえた！' },
              { rate: 0.15, name: 'やみのつめ', dmg: [132, 167], msg: 'は やみの つめで ひきさいた！' },
            ] },

  // ----- じげんの はざま（クリアご）-----
  voidblob:{ name: 'ホシクイプルン', spr: 'blob', pal: { 1: '#000018', 2: '#6040ff', 3: '#3010a0', 6: '#ffffff' },
            hp: 650, atk: 260, def: 160, agi: 90, exp: 1100, gold: 700 },
  voidknight:{ name: 'こくうの きし', spr: 'knight', pal: { 1: '#000010', 2: '#c0c8f0', 3: '#5060a0', 4: '#60ffff', 6: '#ff40ff' },
            hp: 820, atk: 290, def: 180, agi: 80, exp: 1350, gold: 900 },
  voiddrake:{ name: 'じげんりゅう', spr: 'drake', pal: { 1: '#080018', 2: '#8030c0', 3: '#40e0e0', 4: '#ffffff', 6: '#ffff40' },
            hp: 900, atk: 280, def: 170, agi: 85, exp: 1450, gold: 1000,
            acts: [{ rate: 0.3, name: 'じくうのいき', dmg: [150, 190], msg: 'は じくうの いきを はいた！' }] },
  alec:   { name: 'アレク', spr: 'human_down', pal: { 1: '#202838', 2: '#f0e8d8', 3: '#f0d060', 4: '#e0f0ff', 5: '#ffd040', 7: '#80a0e0' },
            hp: 10350, atk: 440, def: 200, agi: 130, exp: 30000, gold: 20000, boss: true, scale: 6, twice: 0.4,
            acts: [
              { rate: 0.25, name: 'ひかりのつるぎ', dmg: [264, 334], msg: 'は ひかりの つるぎを はなった！' },
              { rate: 0.07, name: 'かいふく', heal: [400, 600], msg: 'は いのりを ささげた！' },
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
  shrine:{ list: ['squid', 'squid', 'redblob', 'wisp'], max: 2 },
  z4:    { list: ['iceblob', 'icewolf'], max: 2 },
  ice:   { list: ['iceblob', 'icewolf', 'icewisp', 'yeti'], max: 2 },
  z5:    { list: ['scorp', 'scorp', 'sandmage'], max: 2 },
  ruin:  { list: ['scorp', 'mummy', 'sandmage', 'sentinel'], max: 2 },
  z6:    { list: ['lavablob', 'firewisp', 'scorp'], max: 2 },
  volc:  { list: ['lavablob', 'firewisp', 'fdrake'], max: 2 },
  z7:    { list: ['darkeye', 'fdrake', 'dkmage'], max: 2 },
  dark:  { list: ['darkeye', 'hknight', 'dkmage'], max: 2 },
  abyss: { list: ['voidblob', 'voidknight', 'voiddrake'], max: 2 },
};

// フラグ（セーブ用の順番。追加は末尾へ）
const FLAG_IDS = ['king', 'golem', 'gate', 'clear', 'elder', 'cheatStats', 'cheatExp', 'cheatSpells',
  'quest', 'drop', 'rio1', 'princess', 'rio2', 'dark', 'sailed', 'izel', 'pharaoh', 'dragon', 'shadow', 'final', 'star',
  'quiz', 'rioGift', 'vMinato', 'vNorden', 'vSandra', 'cheatWalk'];

// うらコマンド（テスト用）。「つよさ」の がめんで CHEAT_CODE を いれると ひらく。
// オン・オフは フラグとして セーブデータに のこる。
const CHEAT_CODE = ['up', 'up', 'down', 'down', 'left', 'right', 'left', 'right'];
const CHEATS = [
  { flag: 'cheatStats',  name: 'ステータス カンスト' },
  { flag: 'cheatExp',    name: 'けいけんち 100ばい' },
  { flag: 'cheatSpells', name: 'ぜんじゅもん・とくぎ' },
  { flag: 'cheatWalk',   name: 'かべ とおりぬけ' },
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
