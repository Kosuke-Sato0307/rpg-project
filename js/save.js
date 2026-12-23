'use strict';
// ===== セーブ / ふっかつのじゅもん =====
// 状態をバイト列にして、ひらがな64文字（じゅもん）または base64url（リンク用）に変換する。
// どちらの形式でも、別の端末（PC⇔スマホ）で読み込める。

const SAVE_KEY = 'rpg-hikari-save-v1';
const SAVE_VERSION = 1;
const KANA = 'あいうえおかきくけこさしすせそたちつてとなにぬねのはひふへほまみむめもやゆよらりるれろわをがぎぐげござじずぜぞだぢづでどばびぶべぼぱぴぷぺぽ';
const B64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
const DIRS = ['down', 'up', 'left', 'right'];

function writeVar(out, n) {
  n = Math.max(0, Math.floor(n));
  while (n >= 128) { out.push((n & 127) | 128); n = Math.floor(n / 128); }
  out.push(n);
}
function readVar(buf, pos) {
  let n = 0, mul = 1;
  for (;;) {
    if (pos.i >= buf.length) throw new Error('short');
    const b = buf[pos.i++];
    n += (b & 127) * mul;
    if (b < 128) return n;
    mul *= 128;
    if (mul > 2 ** 35) throw new Error('bad');
  }
}
function bitsToNum(arr) { let n = 0; arr.forEach((b, i) => { if (b) n += 2 ** i; }); return n; }

function serialize(st) {
  const out = [];
  out.push(SAVE_VERSION);
  const name = [...st.name].slice(0, 8);
  writeVar(out, name.length);
  for (const ch of name) writeVar(out, ch.codePointAt(0));
  writeVar(out, st.exp);
  writeVar(out, st.hp);
  writeVar(out, st.mp);
  writeVar(out, st.gold);
  for (const slot of ['weapon', 'armor', 'shield']) writeVar(out, st[slot] ? ITEM_IDS.indexOf(st[slot]) + 1 : 0);
  writeVar(out, st.items.length);
  for (const it of st.items) { writeVar(out, ITEM_IDS.indexOf(it.id)); writeVar(out, it.n); }
  writeVar(out, MAP_IDS.indexOf(st.map));
  writeVar(out, st.x); writeVar(out, st.y);
  writeVar(out, DIRS.indexOf(st.dir));
  writeVar(out, bitsToNum(FLAG_IDS.map(f => st.flags[f])));
  const maxChest = 32;
  writeVar(out, bitsToNum(Array.from({ length: maxChest }, (_, i) => st.chests[i])));
  writeVar(out, Math.floor(st.time));
  // 32ばん いこうの 宝箱（ふるい セーブデータには ない）
  writeVar(out, bitsToNum(Array.from({ length: maxChest }, (_, i) => st.chests[i + maxChest])));
  // チェックサム
  let a = 17, b = 31;
  for (const v of out) { a = (a + v) % 251; b = (b + a) % 251; }
  out.push(a, b);
  // かるく かくす（じゅもんらしく見せるため）
  const seed = out.length;
  return out.map((v, i) => v ^ ((i * 73 + seed * 29 + 101) & 255));
}

function deserialize(bytes) {
  const seed = bytes.length;
  const buf = bytes.map((v, i) => v ^ ((i * 73 + seed * 29 + 101) & 255));
  if (buf.length < 4) throw new Error('short');
  const body = buf.slice(0, -2);
  let a = 17, b = 31;
  for (const v of body) { a = (a + v) % 251; b = (b + a) % 251; }
  if (a !== buf[buf.length - 2] || b !== buf[buf.length - 1]) throw new Error('checksum');
  const pos = { i: 0 };
  const ver = body[pos.i++];
  if (ver !== SAVE_VERSION) throw new Error('version');
  const nlen = readVar(body, pos);
  let name = '';
  for (let i = 0; i < nlen; i++) name += String.fromCodePoint(readVar(body, pos));
  const st = { name, flags: {}, chests: {}, items: [] };
  st.exp = readVar(body, pos);
  st.hp = readVar(body, pos);
  st.mp = readVar(body, pos);
  st.gold = readVar(body, pos);
  for (const slot of ['weapon', 'armor', 'shield']) { const v = readVar(body, pos); st[slot] = v ? ITEM_IDS[v - 1] : null; }
  const ni = readVar(body, pos);
  for (let i = 0; i < ni; i++) {
    const id = ITEM_IDS[readVar(body, pos)]; const n = readVar(body, pos);
    if (id) st.items.push({ id, n });
  }
  st.map = MAP_IDS[readVar(body, pos)] || 'lumina';
  st.x = readVar(body, pos); st.y = readVar(body, pos);
  st.dir = DIRS[readVar(body, pos)] || 'down';
  const fl = readVar(body, pos);
  FLAG_IDS.forEach((f, i) => { if (Math.floor(fl / 2 ** i) % 2) st.flags[f] = true; });
  const ch = readVar(body, pos);
  for (let i = 0; i < 32; i++) if (Math.floor(ch / 2 ** i) % 2) st.chests[i] = true;
  st.time = readVar(body, pos);
  if (pos.i < body.length) {
    const ch2 = readVar(body, pos);
    for (let i = 0; i < 32; i++) if (Math.floor(ch2 / 2 ** i) % 2) st.chests[i + 32] = true;
  }
  return st;
}

function bytesToAlphabet(bytes, alpha) {
  let bits = 0, acc = 0, s = '';
  for (const b of bytes) {
    acc = (acc << 8) | b; bits += 8;
    while (bits >= 6) { bits -= 6; s += alpha[(acc >> bits) & 63]; }
    acc &= (1 << bits) - 1;
  }
  if (bits > 0) s += alpha[(acc << (6 - bits)) & 63];
  return s;
}
function alphabetToBytes(str, alpha) {
  const out = [];
  let bits = 0, acc = 0;
  for (const ch of str) {
    const v = alpha.indexOf(ch);
    if (v < 0) throw new Error('char');
    acc = (acc << 6) | v; bits += 6;
    if (bits >= 8) { bits -= 8; out.push((acc >> bits) & 255); acc &= (1 << bits) - 1; }
  }
  return out;
}

const Save = {
  toJumon(st) {
    const s = bytesToAlphabet(serialize(st), KANA);
    return s.replace(/(.{5})/g, '$1 ').trim(); // 5文字ごとに区切る
  },
  toLinkCode(st) { return bytesToAlphabet(serialize(st), B64); },
  // じゅもん（ひらがな）・リンク用コード・URLのどれでも読める
  decode(text) {
    text = String(text || '').trim();
    const m = text.match(/[#?&]save=([A-Za-z0-9_-]+)/);
    if (m) text = m[1];
    const clean = text.replace(/[\s\u3000・,、。]/g, '');
    if (!clean) throw new Error('empty');
    const isKana = [...clean].some(c => KANA.includes(c));
    const bytes = alphabetToBytes(clean, isKana ? KANA : B64);
    return deserialize(bytes);
  },
  store(st) {
    try { localStorage.setItem(SAVE_KEY, this.toLinkCode(st)); return true; } catch (e) { return false; }
  },
  load() {
    try {
      const v = localStorage.getItem(SAVE_KEY);
      return v ? this.decode(v) : null;
    } catch (e) { return null; }
  },
  has() { try { return !!localStorage.getItem(SAVE_KEY); } catch (e) { return false; } },
  linkFor(st) {
    const base = location.href.split('#')[0].split('?')[0];
    return base + '#save=' + this.toLinkCode(st);
  },
};
