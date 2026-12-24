'use strict';
// ===== ドット絵（すべてコードで描画）=====
const TS = 16; // タイルサイズ

const SPR = {
  human_down: [
    '................',
    '.....111111.....',
    '....13333331....',
    '...1333333331...',
    '...1332222331...',
    '...1321221231...',
    '...1222222221...',
    '....12222221....',
    '...1144444411...',
    '..124444444421..',
    '..124444444421..',
    '..121555555121..',
    '...1444444441...',
    '...1444114441...',
    '...1771..1771...',
    '...1111..1111...',
  ],
  human_up: [
    '................',
    '.....111111.....',
    '....13333331....',
    '...1333333331...',
    '...1333333331...',
    '...1333333331...',
    '...1333333331...',
    '....13333331....',
    '...1144444411...',
    '..124444444421..',
    '..124444444421..',
    '..121555555121..',
    '...1444444441...',
    '...1444114441...',
    '...1771..1771...',
    '...1111..1111...',
  ],
  human_left: [
    '................',
    '.....111111.....',
    '....13333331....',
    '...1333333331...',
    '...1222233331...',
    '...1212223331...',
    '...1222222331...',
    '....12222221....',
    '....11444411....',
    '....14444441....',
    '....12444441....',
    '....15555551....',
    '....14444441....',
    '....14411441....',
    '....1771.1771...',
    '....1111.1111...',
  ],
  blob: [
    '................',
    '................',
    '................',
    '................',
    '.......11.......',
    '......1221......',
    '.....126221.....',
    '....12622221....',
    '...1222222221...',
    '..122212212221..',
    '..122212212221..',
    '..122222222221..',
    '.12221222212221.',
    '.12222111122221.',
    '..133333333331..',
    '...1111111111...',
  ],
  bat: [
    '................',
    '................',
    '................',
    '1..............1',
    '11............11',
    '121....11....121',
    '1221..1221..1221',
    '1222212222122221',
    '1222226116222221',
    '.12221222212221.',
    '..121.1221.121..',
    '...1..1441..1...',
    '......1661......',
    '.......11.......',
    '................',
    '................',
  ],
  shroom: [
    '................',
    '.....111111.....',
    '...1122442211...',
    '..122444422221..',
    '.12222442224421.',
    '.14422222222221.',
    '.12222224422221.',
    '.11111111111111.',
    '....16666661....',
    '...1611661161...',
    '...1611661161...',
    '...1666666661...',
    '...1661111661...',
    '...1666666661...',
    '....11666611....',
    '.....111111.....',
  ],
  skel: [
    '.....111111.....',
    '....16666661....',
    '...1666666661...',
    '...1611661161...',
    '...1611661161...',
    '...1666116661...',
    '....16666661....',
    '.....161161.....',
    '....11666611....',
    '...1616116161...',
    '..16.161161.61..',
    '..16.161161.61..',
    '..1..166661..1..',
    '.....16..61.....',
    '.....16..61.....',
    '....116..611....',
  ],
  mage: [
    '.......11.......',
    '......1221......',
    '.....122221.....',
    '....12222221....',
    '...1222222221...',
    '..111111111111..',
    '....13333331....',
    '....13633631....',
    '....13333331....',
    '...1222222221...',
    '..122224222221..',
    '..122244422221..',
    '..122224222221..',
    '..122222222221..',
    '.12222222222221.',
    '.11111111111111.',
  ],
  wolf: [
    '................',
    '..11........11..',
    '..121......121..',
    '..122111111221..',
    '..122222222221..',
    '.12222222222221.',
    '.12261222216221.',
    '.12222222222221.',
    '..122233332221..',
    '..122331133221..',
    '...1233333321...',
    '...1316116131...',
    '....13333331....',
    '...1122222211...',
    '..122222222221..',
    '..111111111111..',
  ],
  golem: [
    '....11111111....',
    '...1222222221...',
    '...1244224421...',
    '...1222222221...',
    '...1223333221...',
    '.11112222221111.',
    '1222212222122221',
    '1222213333122221',
    '1233212222123321',
    '1222212222122221',
    '.11112222221111.',
    '...1222112221...',
    '...1222112221...',
    '...1333113331...',
    '..112221122211..',
    '..111111111111..',
  ],
  drake: [
    '..1..........1..',
    '..141......141..',
    '...1411111141...',
    '...1222222221...',
    '..122612216221..',
    '..122222222221..',
    '...1233333321...',
    '...1231331321...',
    '1...12333321...1',
    '11..11222211..11',
    '1211222332221121',
    '1221223333221221',
    '.12212333321221.',
    '..11.1233321.11.',
    '....12211221....',
    '....111..111....',
  ],
  knight: [
    '.....111111.....',
    '....12222221....',
    '...1222222221...',
    '...1211111121...',
    '...1216116121...',
    '...1222222221...',
    '..111222222111..',
    '.12221222212221.',
    '.12221444412221.',
    '.12221244212221.',
    '.13311222211331.',
    '.13311222211331.',
    '..11.122221.11..',
    '....12211221....',
    '....12211221....',
    '...1111..1111...',
  ],
  demon: [
    '1..............1',
    '11....1111....11',
    '.11..122221..11.',
    '..111222222111..',
    '...1226226221...',
    '...1222222221...',
    '...1214444121...',
    '..112211112211..',
    '.13312222221331.',
    '1333125555213331',
    '1333122552213331',
    '1333122222213331',
    '1333122222213331',
    '1333312222133331',
    '1333331221333331',
    '1111111111111111',
  ],
  wisp: [
    '........1.......',
    '.......141......',
    '......1441......',
    '.....144441.....',
    '....14422441....',
    '...1442222441...',
    '..144222222441..',
    '..142212212241..',
    '..142212212241..',
    '..142222222241..',
    '..144222222441..',
    '...1442112441...',
    '....14444441....',
    '.....144441.....',
    '......1111......',
    '................',
  ],
  squid: [
    '......1111......',
    '....11222211....',
    '...1222222221...',
    '..122222222221..',
    '..122222222221..',
    '..126622226621..',
    '..126122221621..',
    '..122222222221..',
    '...1222112221...',
    '..122222222221..',
    '.12312232232121.',
    '.12112311321121.',
    '121.1231.121.121',
    '131.121..131.131',
    '.1..131...1...1.',
    '.....1..........',
  ],
  scorp: [
    '......1111......',
    '.....122221.....',
    '....1211.121....',
    '....121..1661...',
    '....121...11....',
    '.11.1221....11..',
    '1221.1221..1221.',
    '12.21122211.221.',
    '1221122222211221',
    '.11222222222211.',
    '..126222222621..',
    '.11222222222211.',
    '1.12333333331.1.',
    '..1.123333211..1',
    '.1.1.111111.1...',
    '....1......1....',
  ],
  mummy: [
    '.....111111.....',
    '....12222221....',
    '...1222333221...',
    '...1111111121...',
    '...1611116121...',
    '...1222222221...',
    '....13322231....',
    '..111222222111..',
    '.12221333312221.',
    '.12212222221221.',
    '.12311333311321.',
    '.12212222221221.',
    '..11.133331.11..',
    '....12211221....',
    '....13311331....',
    '...1221..1221...',
  ],
  eye: [
    '1....1....1....1',
    '.1...11..11...1.',
    '..1.11111111.1..',
    '...1222222221...',
    '..122444444221..',
    '.12244444444221.',
    '1224446666444221',
    '1224466116644221',
    '1224466116644221',
    '1224446666444221',
    '.12244444444221.',
    '..122444444221..',
    '.1.1322222231.1.',
    '1...13333331...1',
    '...1.111111.1...',
    '..1...1..1...1..',
  ],
  crown: [
    '....8.8..8.8....',
    '....88888888....',
    '....18888881....',
  ],
};

const PALS = {
  hero:    { 1: '#1a1020', 2: '#f4c090', 3: '#7a4418', 4: '#2a6ad0', 5: '#e8b030', 7: '#6a3a18' },
  man:     { 1: '#1a1020', 2: '#f0b888', 3: '#5a3a1a', 4: '#3a9a4a', 5: '#7a5a2a', 7: '#4a2a10' },
  woman:   { 1: '#1a1020', 2: '#f4c8a0', 3: '#c04a2a', 4: '#d070a0', 5: '#f0e0f0', 7: '#7a2a3a' },
  oldman:  { 1: '#1a1020', 2: '#e8b890', 3: '#e0e0e0', 4: '#8a6aa0', 5: '#c0a0e0', 7: '#4a3a5a' },
  soldier: { 1: '#1a1020', 2: '#f0b888', 3: '#9aa0b0', 4: '#8a94a8', 5: '#c03030', 7: '#3a3a4a' },
  king:    { 1: '#1a1020', 2: '#f0c098', 3: '#f0f0f0', 4: '#c02840', 5: '#f0c040', 7: '#5a1020', 8: '#f0c040' },
  merchant:{ 1: '#1a1020', 2: '#f0b888', 3: '#2a2a2a', 4: '#c08a30', 5: '#7a4a10', 7: '#4a2a10' },
  sailor:  { 1: '#1a1020', 2: '#d8a070', 3: '#2a3a8a', 4: '#f0f0f0', 5: '#2a4ac0', 7: '#2a2a40' },
  princess:{ 1: '#1a1020', 2: '#f8d8b8', 3: '#f0c850', 4: '#f0a0c0', 5: '#ffffff', 7: '#c06080' },
  rio:     { 1: '#1a1020', 2: '#f0c090', 3: '#a03020', 4: '#607080', 5: '#e0e0f0', 7: '#3a3a4a' },
  witch:   { 1: '#102040', 2: '#f4e0d8', 3: '#80c0e8', 4: '#c0e8f8', 5: '#4080c0', 7: '#305080' },
  karna:   { 1: '#1a1020', 2: '#b87848', 3: '#181018', 4: '#e8d8b0', 5: '#20a090', 7: '#8a5a2a' },
  child:   { 1: '#1a1020', 2: '#f8d0a8', 3: '#e0a020', 4: '#e06030', 5: '#ffffff', 7: '#5a3010' },
  ghost:   { 1: '#203040', 2: '#c0e0f0', 3: '#a0c0e0', 4: '#e0f0ff', 5: '#a0c0e0', 7: '#80a0c0' },
};

const _sprCache = new Map();
function makeCanvas(w, h) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; return c;
}
function renderSprite(name, pal, flip, overlay) {
  const key = name + '|' + JSON.stringify(pal) + '|' + (flip ? 1 : 0) + '|' + (overlay || '');
  let c = _sprCache.get(key);
  if (c) return c;
  const rows = SPR[name];
  const h = rows.length, w = rows[0].length;
  c = makeCanvas(w, h);
  const ctx = c.getContext('2d');
  const draw = (rs) => {
    for (let y = 0; y < rs.length; y++) for (let x = 0; x < rs[y].length; x++) {
      const ch = rs[y][x];
      if (ch === '.') continue;
      const col = pal[ch];
      if (!col) continue;
      ctx.fillStyle = col;
      ctx.fillRect(flip ? w - 1 - x : x, y, 1, 1);
    }
  };
  draw(rows);
  if (overlay) draw(SPR[overlay]);
  _sprCache.set(key, c);
  return c;
}

// 人物スプライト: dir = 'down'|'up'|'left'|'right'
function personSprite(palName, dir, crown) {
  const pal = PALS[palName] || PALS.man;
  const ov = crown ? 'crown' : null;
  if (dir === 'right') return renderSprite('human_left', pal, true, ov);
  return renderSprite('human_' + dir, pal, false, ov);
}

// ===== タイル =====
const THEMES = {
  town:  { wall: '#8a4a2a', wallHi: '#b86a3a', wallLo: '#4a2412', floor: '#c8a070', floorLo: '#a88050' },
  cave:  { wall: '#5a4a3a', wallHi: '#7a6a54', wallLo: '#2a2018', floor: '#3a3028', floorLo: '#2a221c' },
  water: { wall: '#2a6078', wallHi: '#4a90a8', wallLo: '#103040', floor: '#305868', floorLo: '#204450' },
  snow:  { wall: '#6a5a50', wallHi: '#e8f0f8', wallLo: '#3a302a', floor: '#b89878', floorLo: '#987858', ground: '#e8f0f8', groundLo: '#c0d0e4' },
  sand:  { wall: '#b08848', wallHi: '#d8b068', wallLo: '#70501c', floor: '#c8a868', floorLo: '#a88848', ground: '#e0c878', groundLo: '#c8a858' },
  ice:   { wall: '#5a90b8', wallHi: '#c0e8ff', wallLo: '#2a5070', floor: '#a0cce0', floorLo: '#80b0cc' },
  fire:  { wall: '#5a2418', wallHi: '#a04020', wallLo: '#200808', floor: '#3a2420', floorLo: '#281410' },
  dark:  { wall: '#3a2050', wallHi: '#6a3a8a', wallLo: '#140820', floor: '#241830', floorLo: '#180e20' },
  abyss: { wall: '#101840', wallHi: '#4060c0', wallLo: '#040818', floor: '#181830', floorLo: '#404890' },
  tower: { wall: '#4a5470', wallHi: '#6a76a0', wallLo: '#222838', floor: '#3a2e4a', floorLo: '#2a2036' },
};

function rng(seed) { let s = seed >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }

const _tileCache = new Map();
function tileCanvas(ch, theme, frame) {
  const key = ch + theme + (frame || 0);
  let c = _tileCache.get(key);
  if (c) return c;
  c = makeCanvas(TS, TS);
  drawTile(c.getContext('2d'), ch, THEMES[theme] || THEMES.town, frame || 0);
  _tileCache.set(key, c);
  return c;
}

function px(ctx, x, y, w, h, col) { ctx.fillStyle = col; ctx.fillRect(x, y, w, h); }

function drawGrass(ctx, bg = '#4aa83a', lo = '#2e8a2a') {
  px(ctx, 0, 0, 16, 16, bg);
  const r = rng(7);
  for (let i = 0; i < 6; i++) {
    const x = Math.floor(r() * 14), y = Math.floor(r() * 14) + 1;
    px(ctx, x, y, 1, 2, lo); px(ctx, x + 1, y + 1, 1, 1, lo);
  }
}
function drawWater(ctx, frame) {
  px(ctx, 0, 0, 16, 16, '#2a5ad0');
  const o = frame ? 4 : 0;
  ctx.fillStyle = '#6a9af0';
  ctx.fillRect((2 + o) % 16, 4, 4, 1); ctx.fillRect((10 + o) % 16, 9, 4, 1); ctx.fillRect((4 + o) % 16, 13, 3, 1);
}
function drawTree(ctx) {
  px(ctx, 7, 11, 2, 4, '#6a3a1a');
  px(ctx, 3, 3, 10, 8, '#1e6a24'); px(ctx, 4, 2, 8, 10, '#1e6a24'); px(ctx, 5, 1, 6, 1, '#1e6a24');
  px(ctx, 5, 3, 3, 3, '#3a9a3a'); px(ctx, 4, 5, 2, 2, '#3a9a3a');
  px(ctx, 3, 11, 10, 1, '#14501a');
}
const SNOW = ['#e8f0f8', '#c0d0e4'], SAND = ['#e0c878', '#c8a858'];
function drawSnowCap(ctx) { px(ctx, 5, 1, 6, 2, '#ffffff'); px(ctx, 3, 4, 3, 1, '#ffffff'); px(ctx, 9, 5, 4, 1, '#ffffff'); }
function drawMountain(ctx, body = '#8a6a48', dark = '#5a4430', top = '#f0f0f0') {
  ctx.fillStyle = body;
  for (let y = 2; y < 15; y++) { const w = Math.floor((y - 1) * 1.1); ctx.fillRect(8 - w / 2 - 1, y, w + 2, 1); }
  ctx.fillStyle = dark;
  for (let y = 6; y < 15; y++) { const w = Math.floor((y - 5) * 0.8); ctx.fillRect(9, y, w, 1); }
  px(ctx, 6, 2, 4, 2, top); px(ctx, 5, 4, 2, 1, top); px(ctx, 8, 4, 3, 1, top);
}
function drawWall(ctx, t) {
  px(ctx, 0, 0, 16, 16, t.wall);
  ctx.fillStyle = t.wallLo;
  for (let y = 3; y < 16; y += 4) ctx.fillRect(0, y, 16, 1);
  for (let y = 0; y < 16; y += 4) { const o = (y / 4) % 2 ? 4 : 12; ctx.fillRect(o, y, 1, 3); }
  ctx.fillStyle = t.wallHi;
  for (let y = 0; y < 16; y += 4) ctx.fillRect(0, y, 16, 1);
}
function drawFloor(ctx, t) {
  px(ctx, 0, 0, 16, 16, t.floor);
  ctx.fillStyle = t.floorLo;
  ctx.fillRect(0, 15, 16, 1); ctx.fillRect(15, 0, 1, 16);
  ctx.fillRect(4, 5, 1, 1); ctx.fillRect(11, 10, 1, 1);
}

function drawTile(ctx, ch, t, frame) {
  switch (ch) {
    case '.': drawGrass(ctx, t.ground, t.groundLo); break;
    case '~': drawWater(ctx, frame); break;
    case 'T': case 't': drawGrass(ctx, t.ground, t.groundLo); drawTree(ctx); if (t === THEMES.snow) drawSnowCap(ctx); break;
    case '*': drawGrass(ctx, ...SNOW); break;
    case 'F': drawGrass(ctx, ...SNOW); drawTree(ctx); drawSnowCap(ctx); break;
    case 'A': drawGrass(ctx, ...SNOW); drawMountain(ctx); break;
    case 'B': drawGrass(ctx, ...SAND); drawMountain(ctx, '#c09048', '#806020', '#e0b870'); break;
    case 'E': drawGrass(ctx, '#504858', '#383040'); drawMountain(ctx, '#403048', '#201828', '#807088'); break;
    case 'q': drawGrass(ctx, '#504858', '#383040'); break;
    case '^': drawGrass(ctx); drawMountain(ctx); break;
    case ',': {
      px(ctx, 0, 0, 16, 16, '#e0c878');
      const r = rng(3); ctx.fillStyle = '#c8a858';
      for (let i = 0; i < 7; i++) ctx.fillRect(Math.floor(r() * 15), Math.floor(r() * 15), 2, 1);
      break;
    }
    case '%': {
      if (t === THEMES.fire) { // ようがん
        px(ctx, 0, 0, 16, 16, '#d03808');
        px(ctx, 2 + (frame ? 2 : 0), 3, 6, 2, '#ffb020'); px(ctx, 8 - (frame ? 2 : 0), 10, 6, 2, '#ffb020'); px(ctx, 11, 5, 2, 1, '#ffe080');
        break;
      }
      px(ctx, 0, 0, 16, 16, '#5a3a6a');
      ctx.fillStyle = '#7a4a8a';
      ctx.fillRect(2 + (frame ? 1 : 0), 3, 5, 2); ctx.fillRect(9 - (frame ? 1 : 0), 10, 5, 2);
      ctx.fillStyle = '#3a2048'; ctx.fillRect(10, 4, 2, 1); ctx.fillRect(3, 12, 2, 1);
      break;
    }
    case '=': {
      drawWater(ctx, frame);
      px(ctx, 0, 1, 16, 14, '#a06a30');
      ctx.fillStyle = '#6a4018';
      for (let x = 0; x < 16; x += 4) ctx.fillRect(x, 1, 1, 14);
      px(ctx, 0, 1, 16, 1, '#c88a48'); px(ctx, 0, 14, 16, 1, '#5a3410');
      break;
    }
    case 'G': {
      px(ctx, 0, 0, 16, 16, '#5a5a6a');
      px(ctx, 1, 1, 14, 15, '#2a2a3a');
      ctx.fillStyle = '#a0a0b8';
      for (let x = 2; x < 15; x += 3) ctx.fillRect(x, 1, 1, 15);
      ctx.fillRect(1, 5, 14, 1); ctx.fillRect(1, 11, 14, 1);
      px(ctx, 6, 7, 4, 3, '#f0d040'); px(ctx, 7, 8, 2, 1, '#2a2a3a');
      break;
    }
    case 'L': { // 城下町
      drawGrass(ctx);
      px(ctx, 2, 6, 12, 9, '#d8d8e0'); px(ctx, 2, 3, 3, 4, '#d8d8e0'); px(ctx, 11, 3, 3, 4, '#d8d8e0');
      px(ctx, 6, 1, 4, 6, '#d8d8e0');
      px(ctx, 2, 2, 3, 1, '#c03030'); px(ctx, 11, 2, 3, 1, '#c03030'); px(ctx, 6, 0, 4, 1, '#c03030');
      px(ctx, 7, 10, 2, 5, '#3a2a1a'); px(ctx, 4, 8, 1, 2, '#3a3a5a'); px(ctx, 11, 8, 1, 2, '#3a3a5a');
      px(ctx, 2, 14, 12, 1, '#8a8a98');
      break;
    }
    case 'M': case 'm': case 'd': { // 村・雪の町・砂漠の町
      if (ch === 'm') drawGrass(ctx, ...SNOW); else if (ch === 'd') drawGrass(ctx, ...SAND); else drawGrass(ctx);
      const house = (x, y, roof) => {
        px(ctx, x, y + 3, 6, 4, '#f0e0c0'); px(ctx, x - 1, y + 2, 8, 1, roof); px(ctx, x, y + 1, 6, 1, roof); px(ctx, x + 1, y, 4, 1, roof);
        px(ctx, x + 2, y + 5, 2, 2, '#6a3a1a');
      };
      house(1, 1, '#2a6ad0'); house(9, 2, '#c04a2a'); house(4, 8, '#3a9a4a');
      break;
    }
    case 'C': { // 洞窟
      drawGrass(ctx); drawMountain(ctx);
      px(ctx, 5, 9, 6, 6, '#100808'); px(ctx, 6, 8, 4, 1, '#100808');
      break;
    }
    case 'Z': { // 塔
      px(ctx, 0, 0, 16, 16, '#5a3a6a');
      px(ctx, 4, 2, 8, 14, '#6a6a80'); px(ctx, 3, 1, 10, 2, '#8a8aa0');
      px(ctx, 3, 0, 2, 1, '#8a8aa0'); px(ctx, 7, 0, 2, 1, '#8a8aa0'); px(ctx, 11, 0, 2, 1, '#8a8aa0');
      px(ctx, 7, 5, 2, 3, '#f0d040'); px(ctx, 6, 11, 4, 5, '#100810');
      px(ctx, 10, 3, 2, 13, '#4a4a5a');
      break;
    }
    case 'H': { // ほこら
      drawGrass(ctx);
      px(ctx, 2, 5, 12, 2, '#c0d8e8'); px(ctx, 4, 3, 8, 2, '#90b8d0'); px(ctx, 6, 2, 4, 1, '#90b8d0');
      px(ctx, 3, 7, 2, 7, '#e0f0f8'); px(ctx, 11, 7, 2, 7, '#e0f0f8'); px(ctx, 5, 7, 6, 7, '#183848'); px(ctx, 7, 9, 2, 3, '#60e0ff');
      px(ctx, 2, 14, 12, 1, '#90a8b8');
      break;
    }
    case 'I': { // 氷の洞窟
      drawGrass(ctx, ...SNOW); drawMountain(ctx, '#80b8e0', '#4a80b0');
      px(ctx, 5, 9, 6, 6, '#08182a'); px(ctx, 6, 8, 4, 1, '#08182a');
      break;
    }
    case 'P': { // 遺跡
      drawGrass(ctx, ...SAND);
      for (let y = 1; y < 15; y++) px(ctx, 8 - Math.ceil(y / 2), y, Math.ceil(y / 2) * 2, 1, y % 3 ? '#c89838' : '#906818');
      px(ctx, 6, 10, 4, 5, '#201000');
      break;
    }
    case 'V': { // 火山
      drawGrass(ctx); drawMountain(ctx, '#6a3828', '#401810', '#ff6020');
      px(ctx, 7, 4, 1, 4, '#ff9020'); px(ctx, 5, 10, 6, 5, '#100404'); px(ctx, 6, 9, 4, 1, '#100404');
      break;
    }
    case 'D': { // やみの城
      drawGrass(ctx, '#504858', '#383040');
      px(ctx, 2, 6, 12, 9, '#201030'); px(ctx, 1, 2, 3, 13, '#301848'); px(ctx, 12, 2, 3, 13, '#301848'); px(ctx, 6, 0, 4, 8, '#301848');
      px(ctx, 2, 5, 1, 2, '#ff3060'); px(ctx, 13, 5, 1, 2, '#ff3060'); px(ctx, 7, 3, 2, 2, '#ff3060'); px(ctx, 6, 10, 4, 5, '#000000');
      break;
    }
    case 'N': // にじの橋
      drawWater(ctx, frame);
      ['#f05060', '#f0a040', '#f0e050', '#50d060', '#50a0f0', '#a060e0'].forEach((c, i) => px(ctx, 0, 2 + i * 2, 16, 2, c));
      break;
    case 'W': // じげんの うず
      drawGrass(ctx, ...SNOW);
      for (let i = 0; i < 6; i++) { const o = 7 - i; px(ctx, 8 - o, 8 - o + 1, o * 2, o * 2 - 1, ['#4020a0', '#8050f0', '#2010a0', '#60d0ff', '#101040', '#ffffff'][i]); }
      break;
    case 'Y': // すいしょう
      drawFloor(ctx, t);
      px(ctx, 4, 13, 8, 2, '#707088'); px(ctx, 5, 5, 6, 8, '#60c0f0'); px(ctx, 6, 3, 4, 2, '#60c0f0'); px(ctx, 7, 1, 2, 2, '#a0e8ff');
      px(ctx, 6, 5, 2, 7, '#c0f4ff'); px(ctx, 10, 6, 1, 7, '#3080c0');
      break;
    case 'S': // 石像
      drawFloor(ctx, t);
      px(ctx, 4, 1, 8, 7, '#b89858'); px(ctx, 3, 2, 10, 6, '#d8b058'); px(ctx, 5, 3, 6, 4, '#e8d0a0'); px(ctx, 6, 4, 1, 1, '#102030'); px(ctx, 9, 4, 1, 1, '#102030');
      px(ctx, 2, 8, 12, 5, '#c8a050'); px(ctx, 1, 13, 14, 2, '#806020');
      break;
    case 'J': // 石碑
      drawFloor(ctx, t);
      px(ctx, 3, 2, 10, 12, '#908878'); px(ctx, 4, 1, 8, 1, '#908878'); px(ctx, 2, 14, 12, 1, '#504838');
      for (let y = 4; y < 12; y += 2) px(ctx, 5, y, 6, 1, '#403828');
      break;
    // ===== 屋内 =====
    case '#': drawWall(ctx, t); break;
    case '_': drawFloor(ctx, t); break;
    case '+': drawFloor(ctx, t); px(ctx, 2, 0, 12, 16, '#6a3a1a'); px(ctx, 3, 1, 10, 15, '#3a1a08'); break;
    case '|': {
      drawFloor(ctx, t);
      px(ctx, 0, 2, 16, 12, '#a0602a'); px(ctx, 0, 2, 16, 3, '#d08a40'); px(ctx, 0, 13, 16, 1, '#5a3010');
      break;
    }
    case 'R': {
      px(ctx, 0, 0, 16, 16, '#b02030'); px(ctx, 1, 0, 1, 16, '#e0b040'); px(ctx, 14, 0, 1, 16, '#e0b040');
      break;
    }
    case 'X': { // 玉座
      px(ctx, 0, 0, 16, 16, '#b02030');
      px(ctx, 3, 1, 10, 14, '#e0b040'); px(ctx, 4, 2, 8, 8, '#c02040'); px(ctx, 3, 11, 10, 2, '#a07020');
      break;
    }
    case 'p': {
      px(ctx, 0, 0, 16, 16, '#c8a870');
      const r = rng(11); ctx.fillStyle = '#a88850';
      for (let i = 0; i < 5; i++) ctx.fillRect(Math.floor(r() * 15), Math.floor(r() * 15), 2, 1);
      break;
    }
    case 'f': {
      drawGrass(ctx, t.ground, t.groundLo);
      const r = rng(5);
      for (let i = 0; i < 4; i++) {
        const x = 2 + Math.floor(r() * 11), y = 2 + Math.floor(r() * 11);
        px(ctx, x, y, 3, 3, i % 2 ? '#f05080' : '#f0e040'); px(ctx, x + 1, y + 1, 1, 1, '#ffffff');
      }
      break;
    }
    case 'b': {
      drawFloor(ctx, t);
      px(ctx, 2, 1, 12, 14, '#5a3a1a'); px(ctx, 3, 2, 10, 4, '#ffffff'); px(ctx, 3, 6, 10, 8, '#3a6ad0');
      break;
    }
    case 'k': {
      drawFloor(ctx, t);
      px(ctx, 1, 4, 14, 8, '#8a5a2a'); px(ctx, 1, 4, 14, 2, '#b07a40'); px(ctx, 2, 12, 2, 3, '#5a3010'); px(ctx, 12, 12, 2, 3, '#5a3010');
      break;
    }
    case '>': case '<': {
      drawFloor(ctx, t);
      for (let i = 0; i < 5; i++) {
        const y = ch === '>' ? 2 + i * 3 : 13 - i * 3;
        const w = ch === '>' ? 14 - i * 2 : 14 - i * 2;
        px(ctx, 8 - w / 2, y, w, 2, i % 2 ? '#d0d0d0' : '#a0a0a0');
      }
      px(ctx, 0, 0, 16, 1, '#000');
      break;
    }
    default:
      px(ctx, 0, 0, 16, 16, '#000');
  }
}

// ダンジョンの そとへ でる まほうじん（ゆかの うえに かさねる）
function circleCanvas(frame) {
  const key = 'circle' + frame;
  let c = _tileCache.get(key);
  if (c) return c;
  c = makeCanvas(TS, TS);
  const ctx = c.getContext('2d');
  const ring = (r, col) => {
    for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
      if (Math.abs(Math.hypot(x - 7.5, y - 7.5) - r) < 0.55) px(ctx, x, y, 1, 1, col);
    }
  };
  ctx.globalAlpha = 0.35;
  for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) if (Math.hypot(x - 7.5, y - 7.5) < 7) px(ctx, x, y, 1, 1, '#40a0ff');
  ctx.globalAlpha = 1;
  const hi = frame ? '#ffffff' : '#80e8ff', lo = frame ? '#80e8ff' : '#3090f0';
  ring(7, hi); ring(3, lo);
  // なかの ほし
  for (let i = 0; i < 4; i++) { px(ctx, 7 - i, 3 + i, 1, 1, hi); px(ctx, 8 + i, 3 + i, 1, 1, hi); px(ctx, 7 - i, 12 - i, 1, 1, hi); px(ctx, 8 + i, 12 - i, 1, 1, hi); }
  px(ctx, 7, 7, 2, 2, '#ffffff');
  _tileCache.set(key, c);
  return c;
}

function chestCanvas(open) {
  const key = 'chest' + (open ? 1 : 0);
  let c = _tileCache.get(key);
  if (c) return c;
  c = makeCanvas(TS, TS);
  const ctx = c.getContext('2d');
  if (open) {
    px(ctx, 2, 6, 12, 8, '#5a3010'); px(ctx, 3, 7, 10, 4, '#1a0a04'); px(ctx, 2, 3, 12, 3, '#8a5020');
  } else {
    px(ctx, 2, 4, 12, 10, '#a0601e'); px(ctx, 2, 4, 12, 4, '#c8802e'); px(ctx, 2, 8, 12, 1, '#5a3010');
    px(ctx, 7, 7, 2, 3, '#f0d040'); px(ctx, 2, 13, 12, 1, '#5a3010');
  }
  _tileCache.set(key, c);
  return c;
}
