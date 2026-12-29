#!/usr/bin/env node
/**
 * WeChat Annual Report — Choreographed 20-Page Headless Chrome Screencast Recorder
 * Zero npm dependencies (uses Node 22 built-in WebSocket + fetch + Chrome DevTools Protocol).
 *
 * Usage:
 *   node scripts/export_video/record.mjs --url http://127.0.0.1:8765/?video=1 --out /tmp/wx-video-work
 */
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

function parseArgs(argv) {
  const out = {};
  for (let i = 2; i < argv.length; i++) {
    if (argv[i].startsWith('--')) {
      const k = argv[i].slice(2);
      out[k] = argv[i + 1] && !argv[i + 1].startsWith('--') ? argv[++i] : true;
    }
  }
  return out;
}

const args = parseArgs(process.argv);
const URL = args.url || 'http://127.0.0.1:8765/?video=1';
const OUT_DIR = path.resolve(args.out || './video-work');
const FRAMES_DIR = path.join(OUT_DIR, 'frames');
fs.mkdirSync(FRAMES_DIR, { recursive: true });

const CHROME =
  args.chrome ||
  process.env.CHROME_PATH ||
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const PORT = Number(args.port || 9335);
const W = 432, H = 918, DPR = 2; // 864 x 1836 crisp retina portrait

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const chrome = spawn(
  CHROME,
  [
    '--headless=new',
    `--remote-debugging-port=${PORT}`,
    '--no-first-run',
    '--no-default-browser-check',
    '--disable-background-timer-throttling',
    '--disable-renderer-backgrounding',
    '--disable-backgrounding-occluded-windows',
    `--window-size=${W},${H}`,
    '--hide-scrollbars',
    '--autoplay-policy=no-user-gesture-required',
    `--user-data-dir=${path.join(OUT_DIR, 'chrome-prof')}`,
    'about:blank',
  ],
  { stdio: 'ignore' }
);

async function getWsUrl() {
  for (let i = 0; i < 40; i++) {
    try {
      const res = await fetch(`http://127.0.0.1:${PORT}/json/list`);
      const list = await res.json();
      const page = list.find((t) => t.type === 'page');
      if (page && page.webSocketDebuggerUrl) return page.webSocketDebuggerUrl;
    } catch {}
    await sleep(250);
  }
  throw new Error('Chrome CDP not ready');
}

class CDP {
  constructor(ws) {
    this.ws = ws; this.id = 0; this.pending = new Map(); this.handlers = new Map();
    ws.addEventListener('message', (ev) => {
      const msg = JSON.parse(ev.data);
      if (msg.id && this.pending.has(msg.id)) {
        const { res, rej } = this.pending.get(msg.id);
        this.pending.delete(msg.id);
        if (msg.error) rej(new Error(msg.error.message)); else res(msg.result);
      } else if (msg.method && this.handlers.has(msg.method)) {
        for (const fn of this.handlers.get(msg.method)) fn(msg.params);
      }
    });
  }
  send(method, params = {}) {
    const id = ++this.id;
    return new Promise((res, rej) => {
      this.pending.set(id, { res, rej });
      this.ws.send(JSON.stringify({ id, method, params }));
    });
  }
  on(method, fn) {
    if (!this.handlers.has(method)) this.handlers.set(method, []);
    this.handlers.get(method).push(fn);
  }
}

try {
  const wsUrl = await getWsUrl();
  const ws = new WebSocket(wsUrl);
  await new Promise((res, rej) => { ws.addEventListener('open', res); ws.addEventListener('error', rej); });
  const cdp = new CDP(ws);

  await cdp.send('Page.enable');
  await cdp.send('Runtime.enable');
  await cdp.send('Emulation.setDeviceMetricsOverride', {
    width: W, height: H, deviceScaleFactor: DPR, mobile: true,
  });

  const evalJs = async (expression) => {
    const r = await cdp.send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
    return r?.result?.value;
  };

  await cdp.send('Page.navigate', { url: URL });
  await sleep(1600);
  await evalJs(`document.fonts.ready.then(() => true)`);
  await evalJs(`(() => { window.Engine.go(0, true); return true; })()`);

  const frames = [];
  let t0 = null;
  let recording = true;

  cdp.on('Page.screencastFrame', async ({ data, metadata, sessionId }) => {
    try { await cdp.send('Page.screencastFrameAck', { sessionId }); } catch {}
    if (!recording) return;
    const ts = metadata.timestamp || Date.now() / 1000;
    if (t0 === null) t0 = ts;
    const idx = frames.length;
    const file = path.join(FRAMES_DIR, `f_${String(idx).padStart(5, '0')}.jpg`);
    fs.writeFileSync(file, Buffer.from(data, 'base64'));
    frames.push({ file, t: ts - t0 });
  });

  await cdp.send('Page.startScreencast', {
    format: 'jpeg', quality: 94, maxWidth: W * DPR, maxHeight: H * DPR, everyNthFrame: 1,
  });

  const click = (sel) => evalJs(`(() => { const el = document.querySelector(${JSON.stringify(sel)}); if (el) el.click(); return !!el; })()`);
  const go = (i) => evalJs(`(() => { window.Engine.go(${i}); return true; })()`);

  // Choreographed 20-page walkthrough (~85s)
  await sleep(3200); await click('#startBtn');
  await sleep(7600);
  await evalJs(`if (window.Engine.state.idx !== 2) window.Engine.go(2);`); await sleep(3600);
  await go(3); await sleep(3600);
  await go(4); await sleep(2400);
  await click('#calTabs .cal-tab[data-k="a"]'); await sleep(1500);
  await click('#calTabs .cal-tab[data-k="any"]'); await sleep(1400);
  await go(5); await sleep(1700);
  await click('#seasonTabs .season-pill[data-i="1"]'); await sleep(1500);
  await click('#seasonTabs .season-pill[data-i="2"]'); await sleep(1500);
  await click('#seasonTabs .season-pill[data-i="3"]'); await sleep(1600);
  await go(6); await sleep(3000);
  await go(7); await sleep(3500);
  await go(8); await sleep(3600);
  await go(9); await sleep(2000);
  await click('#famNext'); await sleep(1800);
  await click('#famNext'); await sleep(1800);
  await go(10); await sleep(3600);
  await go(11); await sleep(3300);
  await go(12); await sleep(3800);
  await go(13); await sleep(3800);
  await go(14); await sleep(2400);
  await evalJs(`(() => { const el = document.querySelector('.scene-koi'); if (el && window.FX) window.FX.burst(el, 216, 460, ['#fff','#bae6fd','#fde047']); })()`);
  await sleep(2200);
  await go(15); await sleep(2100);
  await click('#discStack .disc-row[data-m="10"]'); await sleep(1400);
  await click('#discStack .disc-row[data-m="8"]'); await sleep(1500);
  await go(16); await sleep(2300);
  await click('.mini-album[data-r="2"]'); await sleep(1200);
  await click('.mini-album[data-r="16"]'); await sleep(1400);
  await go(17); await sleep(2200);
  await click('.t10-col[data-r="4"]'); await sleep(1500);
  await go(18); await sleep(3600);
  await go(19); await sleep(2600);
  await click('#themeDots .theme-dot[data-t="1"]'); await sleep(2200);
  await click('#themeDots .theme-dot[data-t="0"]'); await sleep(2500);

  recording = false;
  await cdp.send('Page.stopScreencast');
  ws.close();
  chrome.kill('SIGTERM');

  const totalDur = frames.length ? frames[frames.length - 1].t + 0.04 : 0;
  fs.writeFileSync(
    path.join(OUT_DIR, 'frames.json'),
    JSON.stringify({ width: W * DPR, height: H * DPR, duration: totalDur, frames })
  );
  console.log(`Captured ${frames.length} frames, duration=${totalDur.toFixed(2)}s`);
} catch (err) {
  chrome.kill('SIGKILL');
  console.error(err);
  process.exit(1);
}
