#!/usr/bin/env node
// 生成卡密：node make-code.js 复活卡 3
// 也可以写英文：node make-code.js revive 3
// 生成的码写进 data/codes.json（和服务器同一份文件），发码后玩家在游戏里兑换
const fs = require('fs');
const path = require('path');
const os = require('os');

const ITEM_SKUS = ['revive', 'speed', 'through'];
const ITEM_NAMES = { revive: '复活卡', speed: '加速卡', through: '穿墙卡' };
const CODE_CHARS = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';

function pickDataDir() {
  const candidates = [process.env.SNAKE_DATA_DIR, path.join(__dirname, 'data'), path.join(os.tmpdir(), 'snake-online-data')].filter(Boolean);
  for (const dir of candidates) {
    try {
      fs.mkdirSync(dir, { recursive: true });
      fs.writeFileSync(path.join(dir, '.writable'), 'ok');
      return dir;
    } catch {}
  }
  return path.join(os.tmpdir(), 'snake-online-data');
}

const DATA_DIR = pickDataDir();
const CODES_FILE = path.join(DATA_DIR, 'codes.json');

function loadCodes() {
  try { return JSON.parse(fs.readFileSync(CODES_FILE, 'utf8')) || {}; }
  catch { return {}; }
}

function randomCode() {
  const seg = n => { let s = ''; for (let i = 0; i < n; i++) s += CODE_CHARS[(Math.random() * CODE_CHARS.length) | 0]; return s; };
  return seg(4) + '-' + seg(4) + '-' + seg(4);
}

const arg1 = (process.argv[2] || '').trim();
const qty = Math.max(1, Math.min(100, parseInt(process.argv[3], 10) || 1));
let sku = ITEM_SKUS.includes(arg1) ? arg1 : ITEM_SKUS.find(k => ITEM_NAMES[k] === arg1);

if (!sku) {
  console.log('用法：node make-code.js <道具> [次数]');
  console.log('道具：revive/复活卡、speed/加速卡、through/穿墙卡');
  console.log('例子：node make-code.js 复活卡 3');
  process.exit(1);
}

const codes = loadCodes();
let code = randomCode();
for (let i = 0; i < 30 && codes[code]; i++) code = randomCode();
codes[code] = { sku, qty, by: '', at: 0 };
fs.writeFileSync(CODES_FILE + '.new', JSON.stringify(codes));
fs.renameSync(CODES_FILE + '.new', CODES_FILE);

console.log('卡密：' + code);
console.log('内容：' + ITEM_NAMES[sku] + ' × ' + qty);
console.log('数据文件：' + CODES_FILE);
