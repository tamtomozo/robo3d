#!/usr/bin/env node
'use strict';
// =====================================================================
//  ランディングページ（lp/）の画像を書き出す
//   node tools/make-lp-shots.js [名前...]   （名前を付けると、その画像だけ。例：node tools/make-lp-shots.js worm spider）
//  ・戦闘の画面写真（3D）：ゲームを開いて BATTLE の場面を用意し、そのまま撮って lp/img/*.webp に
//    （エネミーの動きは毎回ちがうので、撮れた絵を見て気に入らなければ撮り直すか、at（秒）を変える）
//  ・ガレージの画面写真：dist/rec-*.mp4（tools/record.js で録った動画）から SHOTS のコマを切り出して lp/img/*.webp に
//    （動画が無ければ飛ばす＝今の画像のまま）
//  ・メイン画像：tools/cover.html の絵を文字なしで描いて lp/img/key-art.webp に
//  ・SNS 用画像（OGP）：カバー絵（文字あり・日本語版）を 1200×630 に収めて lp/img/ogp.jpg に
//  使う部品は record.js と同じ（はじめに一度だけ cd tools && npm install）。Edge か Chrome を使う
//  録り直した動画で絵柄が変わったら、SHOTS の秒数を選び直す
// =====================================================================
const fs = require('fs');
const path = require('path');
const { pathToFileURL } = require('url');

let chromium;
try {
  ({ chromium } = require('playwright-core'));
} catch (e) {
  console.error('部品が入っていません。はじめに一度だけ次を実行してください：\n  cd tools && npm install');
  process.exit(1);
}

const ROOT = path.join(__dirname, '..');
const DIST = path.join(ROOT, 'dist');
const OUT = path.join(ROOT, 'lp', 'img');
const WIDTH = 1280;      // 画面写真の幅（px）
const QUALITY = 0.8;     // WebP の画質

const VIEW = { width: 1280, height: 720 };   // 戦闘の画面写真の大きさ（lp/index.html の img の width・height と合わせる）

// ガレージの画面写真：出力名 → [動画, 秒]
const SHOTS = {
  build:   ['rec-garage.mp4', 13.8],   // 組立（スケルトンにパーツを装着）
  circuit: ['rec-garage.mp4', 33.8],   // 回路タイルのプログラム
  power:   ['rec-garage.mp4', 38.8],   // 出力配分
};

// 戦闘の画面写真（3D）：出力名 → 場面。関数はゲームのページの中で動く
//  save … 出撃前に Game.save を書き換える（機体・強化など。tools/record.js の SCENES と同じ機体）
//  start … 戦闘を始める（既定は Game.sortie()）
//  stage … 戦闘が始まったあと（3D の準備ができてから）に場面を整える（エネミーを呼ぶ・ボスまで飛ばすなど）
//  zoom … カメラのズーム（Battle.setZoomK）、at … stage から撮るまでの秒数
const BOSS_NOW = () => {   // 地区の掃討を飛ばして、ボス出現の警報から（record.js の boss と同じ）
  const w = Battle.world;
  w.enemies = []; w.queue = []; w.pshots = []; w.eshots = [];
  w.banner = null;
  w.district = w.field.districts.length - 1;
  w.stats.res = w.stats.res.map(() => 'clear');
  w.stats.cleared = w.stats.res.length;
  advanceDistrict(w);
};
const BATTLE = {
  // ガトリング＋ミサイルで群れを掃討し、倒したエネミーの鉱石がフィールドに散らばる（UPGRADE の説明）
  swarm: {
    save: (s) => {
      Object.assign(s.build, { headCpu: 'cpu_x', headReg: 'reg_p', torso: 't_heavy', armL: 'gatling', armR: 'missile', legs: 'spider', armRatio: 0.55 });
      for (const id of ['cpu_x', 'reg_p', 't_heavy', 'gatling', 'missile', 'spider']) s.upgrades[id] = 10;
    },
    stage: () => {
      const w = Battle.world, P = w.player;
      w.banner = null;
      for (let i = 0; i < 40; i++) {
        const a = P.a + (Math.random() - 0.5) * 1.6, d = 14 + Math.random() * 22;
        spawnEnemy(w, i % 4 ? 'scarab' : 'spitter', { x: P.x + Math.cos(a) * d, y: P.y + Math.sin(a) * d });
      }
    },
    zoom: 0.85, at: 9,
  },
  // 荒野 第7区画（FIELD 01）
  waste: {
    save: (s) => {
      Object.assign(s.build, { headCpu: 'cpu_x', headReg: 'reg_p', torso: 't_std', armL: 'gatling', armR: 'missile', legs: 'spider', armRatio: 0.55 });
      for (const id of ['cpu_x', 'reg_p', 't_std', 'gatling', 'missile', 'spider']) s.upgrades[id] = 4;
      s.field = 'wasteland';
    },
    stage: () => {
      const w = Battle.world, P = w.player;
      w.banner = null;
      const types = ['scarab', 'scarab', 'spitter', 'troll'];
      for (let i = 0; i < 14; i++) {
        const a = P.a + (Math.random() - 0.5) * 1.4, d = 16 + Math.random() * 14;
        spawnEnemy(w, types[i % 4], { x: P.x + Math.cos(a) * d, y: P.y + Math.sin(a) * d });
      }
    },
    zoom: 1.1, at: 4,
  },
  // 砂礫王グラヴォルム
  worm: {
    save: (s) => {
      Object.assign(s.build, { headCpu: 'cpu_x', headReg: 'reg_b', torso: 't_heavy', armL: 'gatling', armR: 'missile', legs: 'tank', armRatio: 0.5 });
      s.field = 'wasteland';
    },
    stage: BOSS_NOW,
    zoom: 1.25, at: 11,
  },
  // 円形洞窟「奈落の大空洞」（FIELD 02）：暗い洞窟で群れと戦う
  cave: {
    save: (s) => {
      Object.assign(s.build, { headCpu: 'cpu_x', headReg: 'reg_p', torso: 't_std', armL: 'gatling', armR: 'missile', legs: 'spider', armRatio: 0.55 });
      for (const id of ['cpu_x', 'reg_p', 't_std', 'gatling', 'missile', 'spider']) s.upgrades[id] = 6;
      s.field = 'cave';
    },
    stage: () => {
      const w = Battle.world, P = w.player;
      w.banner = null;
      const types = ['scarab', 'scarab', 'spitter', 'troll'];
      for (let i = 0; i < 16; i++) {
        const a = P.a + (Math.random() - 0.5) * 2, d = 12 + Math.random() * 12;
        spawnEnemy(w, types[i % 4], { x: P.x + Math.cos(a) * d, y: P.y + Math.sin(a) * d });
      }
    },
    zoom: 1.2, at: 4,
  },
  // 蒼晶蜘蛛ノクタラクネ
  spider: {
    save: (s) => {
      Object.assign(s.build, { headCpu: 'cpu_x', headReg: 'reg_b', torso: 't_heavy', armL: 'gatling', armR: 'missile', legs: 'tank', armRatio: 0.5 });
      s.field = 'cave';
    },
    stage: BOSS_NOW,
    zoom: 1.25, at: 11,
  },
  // 闘技場での対戦（record.js の versus と同じ相手）
  versus: {
    save: (s) => {
      Object.assign(s.build, { headCpu: 'cpu_x', headReg: 'reg_p', torso: 't_heavy', armL: 'gatling', armR: 'missile', legs: 'spider', armRatio: 0.5 });
      s.pilot = LANG === 'en' ? 'Rust Hunter' : '赤錆の狩人';
      const rival = {
        name: LANG === 'en' ? 'Iron Bastion' : '鉄壁のバスティオン',
        build: { headCpu: 'cpu_m', headReg: 'reg_b', torso: 't_heavy', armL: 'missile', armR: 'missile', legs: 'tank', armRatio: 0.4, gear: {} },
        upgrades: {},
        program: defaultProgram(),
      };
      s.rivals.push({ id: 'rec1', data: machineToData(rival), rec: { w: 0, l: 0, d: 0 }, got: Date.now() });
      s.vsSel = 'rec1';
    },
    start: () => Game.versus(),
    zoom: 1.6, at: 4.6,   // 開始の合図（3・2・1）のすぐあと、撃ち合いが始まったところ
  },
};
const ONLY = process.argv.slice(2);
const want = (name) => !ONLY.length || ONLY.includes(name);

const BROWSERS = [
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  'C:/Program Files/Microsoft/Edge/Application/msedge.exe',
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser',
];

(async () => {
  const exe = BROWSERS.find(p => fs.existsSync(p));
  if (!exe) { console.error('Edge か Chrome が見つかりません'); process.exit(1); }
  const bad = ONLY.filter(n => !SHOTS[n] && !BATTLE[n] && !['key-art', 'ogp'].includes(n));
  if (bad.length) { console.error(`知らない名前：${bad.join(' ')}`); process.exit(1); }
  fs.mkdirSync(OUT, { recursive: true });
  // 3D の戦闘画面を描くため、画面の無い Edge でも WebGL を使えるようにする
  const gl = process.platform === 'win32' ? ['--use-angle=d3d11'] : [];
  const browser = await chromium.launch({ executablePath: exe, headless: true, args: ['--allow-file-access-from-files', '--enable-unsafe-swiftshader', ...gl] });
  const save = (name, dataURL) => {
    const f = path.join(OUT, name);
    fs.writeFileSync(f, Buffer.from(dataURL.split(',')[1], 'base64'));
    console.log(`書き出しました：${path.relative(ROOT, f)}（${Math.round(fs.statSync(f).size / 1024)} KB）`);
  };

  // ---------------------------------------------------------------- 戦闘の画面写真（3D）
  for (const [name, S] of Object.entries(BATTLE)) {
    if (!want(name)) continue;
    const page = await browser.newPage({ viewport: VIEW });   // 場面ごとに新しいセーブ（ページごとに別の保存領域）
    const errs = [];
    page.on('pageerror', e => errs.push(e.message));
    await page.addInitScript(() => { try { localStorage.clear(); localStorage.setItem('iron_wasteland_lang', 'ja'); } catch (e) { /* 無視 */ } });
    await page.goto(pathToFileURL(path.join(ROOT, 'index.html')).href);
    await page.waitForFunction(() => typeof Game === 'object' && Game.save);
    await page.mouse.click(VIEW.width / 2, VIEW.height * 0.9);   // タイトル画面を閉じる
    await page.waitForTimeout(300);
    await page.evaluate(`(${S.save.toString()})(Game.save); (${(S.start || (() => Game.sortie())).toString()})()`);
    await page.waitForFunction(() => View3D.on, null, { timeout: 20000 });
    if (S.stage) await page.evaluate(`(${S.stage.toString()})()`);
    await page.evaluate(z => Battle.setZoomK(z), S.zoom || 1);
    await page.waitForTimeout(S.at * 1000);
    const png = await page.screenshot({ type: 'png' });
    const url = await page.evaluate(async ([b64, q]) => {
      const img = new Image(); img.src = 'data:image/png;base64,' + b64; await img.decode();
      const c = document.createElement('canvas'); c.width = img.width; c.height = img.height;
      c.getContext('2d').drawImage(img, 0, 0);
      return c.toDataURL('image/webp', q);
    }, [png.toString('base64'), QUALITY]);
    save(`${name}.webp`, url);
    if (errs.length) console.error(`${name}：ページのエラー\n  ${errs.join('\n  ')}`);
    await page.close();
  }

  // ---------------------------------------------------------------- ガレージの画面写真（動画から）
  // file:// のページから file:// の動画を読む（about:blank からは読めない）
  const shots = Object.entries(SHOTS).filter(([name, [video]]) => {
    if (!want(name)) return false;
    if (fs.existsSync(path.join(DIST, video))) return true;
    console.log(`動画が無いので飛ばします：${name}（dist/${video}。node tools/record.js で録れる）`);
    return false;
  });
  const pg = shots.length ? await browser.newPage() : null;
  const blank = path.join(DIST, '_lp-shots.html');
  if (pg) {
    fs.writeFileSync(blank, '<!DOCTYPE html><body></body>');
    await pg.goto(pathToFileURL(blank).href);
  }
  for (const [name, [video, sec]] of shots) {
    const url = await pg.evaluate(async ({ src, sec, width, q }) => {
      const v = document.createElement('video');
      v.muted = true; v.preload = 'auto';
      const wait = (ev, what) => new Promise((ok, ng) => {
        v.addEventListener(ev, ok, { once: true });
        v.addEventListener('error', () => ng(new Error(`${what}：動画を読めません`)), { once: true });
        setTimeout(() => ng(new Error(`${what}：時間切れ`)), 30000);
      });
      const loaded = wait('loadeddata', '読み込み');
      v.src = src; document.body.appendChild(v);
      await loaded;
      // seeked の直後はまだ前のコマのことがあるので、頭出し先のコマが届くまで待つ
      const frame = new Promise(ok => {
        if (v.requestVideoFrameCallback) v.requestVideoFrameCallback(ok);
        setTimeout(ok, 3000);
      });
      const seeked = wait('seeked', '頭出し');
      v.currentTime = sec;
      await seeked;
      await frame;
      await new Promise(ok => setTimeout(ok, 200));
      const c = document.createElement('canvas');
      c.width = width; c.height = Math.round(v.videoHeight * width / v.videoWidth);
      const x = c.getContext('2d');
      x.imageSmoothingQuality = 'high';
      x.drawImage(v, 0, 0, c.width, c.height);
      v.remove();
      return c.toDataURL('image/webp', q);
    }, { src: pathToFileURL(path.join(DIST, video)).href, sec, width: WIDTH, q: QUALITY });
    save(`${name}.webp`, url);
  }
  if (pg) {
    fs.unlinkSync(blank);
    await pg.close();
  }

  // ---------------------------------------------------------------- カバー絵（文字なし／文字あり）
  if (!want('key-art') && !want('ogp')) { await browser.close(); return; }
  const cover = pathToFileURL(path.join(__dirname, 'cover.html')).href + '#shot';
  async function drawCover(noText) {
    const p = await browser.newPage({ viewport: { width: 700, height: 600 } });
    // 文字なし：タイトルとキャッチコピーを描く fillText を何もしないものにする
    if (noText) await p.addInitScript(() => { CanvasRenderingContext2D.prototype.fillText = function () {}; });
    await p.goto(cover);
    await p.waitForTimeout(500);
    const url = await p.evaluate(() => document.getElementById('cv').toDataURL('image/png'));
    await p.close();
    return url;
  }
  const art = await drawCover(true);
  const titled = await drawCover(false);

  const pc = await browser.newPage();
  // メイン画像（1260×1000 の上 860px → WebP）。下は副題の飾り線（fillRect で描くので消えない）があるので切り落とす
  save('key-art.webp', await pc.evaluate(async ({ src, q }) => {
    const img = new Image(); img.src = src; await img.decode();
    const h = 860;
    const c = document.createElement('canvas'); c.width = img.width; c.height = h;
    c.getContext('2d').drawImage(img, 0, 0, img.width, h, 0, 0, img.width, h);
    return c.toDataURL('image/webp', q);
  }, { src: art, q: QUALITY }));
  // OGP（1200×630）：文字ありのカバーを中央に、左右は同じ絵をぼかして暗く敷く
  save('ogp.jpg', await pc.evaluate(async ({ bg, fg }) => {
    const load = async s => { const i = new Image(); i.src = s; await i.decode(); return i; };
    const [b, f] = [await load(bg), await load(fg)];
    const W = 1200, H = 630;
    const c = document.createElement('canvas'); c.width = W; c.height = H;
    const x = c.getContext('2d');
    x.filter = 'blur(18px) brightness(0.45)';
    const s = W / b.width;
    x.drawImage(b, 0, (H - b.height * s) / 2, W, b.height * s);
    x.filter = 'none';
    const fh = H, fw = f.width * fh / f.height;
    x.shadowColor = 'rgba(0,0,0,0.7)'; x.shadowBlur = 40;
    x.drawImage(f, (W - fw) / 2, 0, fw, fh);
    return c.toDataURL('image/jpeg', 0.86);
  }, { bg: art, fg: titled }));
  await pc.close();

  await browser.close();
})().catch(e => { console.error(e); process.exit(1); });
