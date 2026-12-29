#!/usr/bin/env node
/**
 * WeChat Annual Report — Zero-Knowledge AES-256-GCM Encrypted GitHub Pages Builder
 *
 * Encrypts a single-file offline HTML5 report into `payload.enc` using
 * PBKDF2-HMAC-SHA256 (310,000 iterations) + AES-256-GCM, and emits a lightweight
 * native-DOM-mount unlock page (`index.html`), `manifest.json`, and `.nojekyll`.
 *
 * Native in-place DOM mounting (instead of `document.write()`) preserves iOS Safari
 * `viewport-fit=cover` and iPhone Home Screen Standalone PWA full-bleed layout.
 *
 * Usage:
 *   node scripts/encrypt_deploy.mjs \
 *     --input private/2026微信年度使用报告_单文件版.html \
 *     --out private/gh-pages-deploy \
 *     --passcode "YourStrongPasscode!"
 *
 * Requires: Node.js 18+ (built-in `node:crypto`, zero npm dependencies)
 */
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

function parseArgs(argv) {
  const out = {};
  for (let i = 2; i < argv.length; i++) {
    const a = argv[i];
    if (a.startsWith('--')) {
      const k = a.slice(2);
      const v = argv[i + 1] && !argv[i + 1].startsWith('--') ? argv[++i] : true;
      out[k] = v;
    }
  }
  return out;
}

const args = parseArgs(process.argv);
if (!args.input || !args.out || !args.passcode) {
  console.error(
    'Usage: node scripts/encrypt_deploy.mjs --input <single.html> --out <deploy-dir> --passcode <passcode> [--title <title>] [--year 2026]'
  );
  process.exit(1);
}

const SRC = path.resolve(args.input);
const OUT = path.resolve(args.out);
const PASS = String(args.passcode);
const YEAR = String(args.year || '2026');
const TITLE = String(args.title || `${YEAR} 微信年度使用报告 · 因为认真生活`);
const ITER = 310000;

fs.mkdirSync(OUT, { recursive: true });
const html = fs.readFileSync(SRC, 'utf8');

const cssMatch = html.match(/<style>([\s\S]*?)<\/style>/);
const bodyMatch = html.match(/<body>([\s\S]*?)<\/body>/);
if (!cssMatch || !bodyMatch) {
  throw new Error('Cannot parse single-file HTML (expected <style> and <body>). Run bundle_single_html.py first.');
}

const css = cssMatch[1];
const rawBody = bodyMatch[1];
const scripts = [];
const bodyHtml = rawBody
  .replace(/<script>([\s\S]*?)<\/script>/g, (_, code) => {
    scripts.push(code);
    return '';
  })
  .trim();

// Convert DOMContentLoaded bootstrap to immediate invocation for native in-place DOM mount
const js = scripts
  .join('\n;\n')
  .replace("document.addEventListener('DOMContentLoaded', () => {", '(() => {')
  .replace(
    /window\.Engine\.next\(\);\s*\}\);\s*\}\);/,
    'window.Engine.next();\n      });\n    })();'
  );

const payloadJson = JSON.stringify({ title: TITLE, css, bodyHtml, js });

const salt = crypto.randomBytes(16);
const iv = crypto.randomBytes(12);
const key = crypto.pbkdf2Sync(Buffer.from(PASS, 'utf8'), salt, ITER, 32, 'sha256');
const cipher = crypto.createCipheriv('aes-256-gcm', key, iv);
const enc = Buffer.concat([cipher.update(Buffer.from(payloadJson, 'utf8')), cipher.final()]);
const tag = cipher.getAuthTag();

const header = Buffer.alloc(8);
header.write('WX26', 0, 'ascii');
header.writeUInt32BE(ITER, 4);
const blob = Buffer.concat([header, salt, iv, enc, tag]);
fs.writeFileSync(path.join(OUT, 'payload.enc'), blob);

// Roundtrip self-check
const dec = crypto.createDecipheriv('aes-256-gcm', key, iv);
dec.setAuthTag(tag);
const parsed = JSON.parse(Buffer.concat([dec.update(enc), dec.final()]).toString('utf8'));
if (!parsed.css || !parsed.bodyHtml || !parsed.js) {
  throw new Error('Roundtrip verification failed');
}

const cacheBust = Date.now().toString(36);
const gateHtml = `<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no, viewport-fit=cover">
  <meta name="apple-mobile-web-app-capable" content="yes">
  <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">
  <meta name="apple-mobile-web-app-title" content="微信${YEAR}年报">
  <link rel="manifest" href="manifest.json">
  <meta name="robots" content="noindex, nofollow">
  <title>微信 ${YEAR} 年度时刻 · 私密访问</title>
  <style id="gateStyle">
    * { box-sizing: border-box; margin: 0; padding: 0; -webkit-tap-highlight-color: transparent; }
    html, body {
      width: 100%; height: 100%; margin: 0; padding: 0; overflow: hidden;
      font-family: 'PingFang SC', 'Hiragino Sans GB', -apple-system, BlinkMacSystemFont, sans-serif;
      background: linear-gradient(180deg, #3fdba5 0%, #7aecc6 36%, #d0f8ea 70%, #ffffff 100%) no-repeat fixed;
      background-size: 100% 100%;
      color: #141a1e; -webkit-font-smoothing: antialiased;
    }
    .wrap {
      position: fixed; top: 0; right: 0; bottom: 0; left: 0; width: 100%; height: 100%;
      display: flex; flex-direction: column; align-items: center; justify-content: center;
      padding: calc(24px + env(safe-area-inset-top, 0px)) 24px calc(24px + env(safe-area-inset-bottom, 0px));
    }
    @media (display-mode: standalone), (display-mode: fullscreen) {
      html, body, .wrap { height: 100vh !important; min-height: 100lvh !important; bottom: auto !important; }
    }
    .badge {
      display: inline-flex; align-items: center; gap: 6px;
      font-size: 11.5px; font-weight: 700; letter-spacing: 0.04em;
      color: rgba(18, 28, 24, 0.78);
      padding: 5px 12px; border-radius: 99px;
      background: rgba(255, 255, 255, 0.65); backdrop-filter: blur(12px);
      border: 1px solid rgba(255, 255, 255, 0.75); margin-bottom: 24px;
    }
    .dot { width: 7px; height: 7px; border-radius: 50%; background: #07c160; box-shadow: 0 0 8px rgba(7,193,96,0.85); }
    .card {
      width: 100%; max-width: 340px;
      background: rgba(255, 255, 255, 0.84); backdrop-filter: blur(20px); -webkit-backdrop-filter: blur(20px);
      border: 1px solid rgba(255, 255, 255, 0.9); border-radius: 26px; padding: 30px 24px 26px;
      box-shadow: 0 24px 60px rgba(15, 65, 50, 0.14); text-align: center;
    }
    .lock-ico {
      width: 52px; height: 52px; border-radius: 50%; margin: 0 auto 14px;
      background: linear-gradient(135deg, #07c160, #05984b);
      color: #fff; display: grid; place-items: center;
      box-shadow: 0 10px 24px rgba(7, 193, 96, 0.32);
    }
    h1 { font-size: 22px; font-weight: 900; letter-spacing: -0.01em; color: #11171a; }
    .sub { font-size: 12.5px; color: rgba(20, 26, 30, 0.58); margin-top: 6px; line-height: 1.6; }
    form { margin-top: 22px; display: flex; flex-direction: column; gap: 12px; }
    .inp {
      width: 100%; padding: 13px 16px; border-radius: 14px;
      border: 1.5px solid rgba(20, 26, 30, 0.12); background: rgba(255, 255, 255, 0.92);
      font-size: 16px; text-align: center; letter-spacing: 0.08em; color: #111; outline: none;
    }
    .inp:focus { border-color: #07c160; box-shadow: 0 0 0 3px rgba(7, 193, 96, 0.16); }
    .btn {
      width: 100%; padding: 13px; border-radius: 99px; border: none;
      background: #141a1e; color: #fff; font-size: 14.5px; font-weight: 800; cursor: pointer;
    }
    .btn:disabled { opacity: 0.6; cursor: wait; }
    .rem {
      display: inline-flex; align-items: center; justify-content: center; gap: 6px;
      font-size: 12px; color: rgba(20, 26, 30, 0.62); cursor: pointer; margin-top: 2px;
    }
    .rem input { accent-color: #07c160; width: 14px; height: 14px; }
    .err { min-height: 18px; font-size: 12px; font-weight: 600; color: #e53935; margin-top: 2px; }
    .foot { margin-top: 20px; font-size: 10.5px; color: rgba(20, 26, 30, 0.48); text-align: center; line-height: 1.6; }
    @keyframes shake { 0%,100%{transform:translateX(0)} 20%,60%{transform:translateX(-8px)} 40%,80%{transform:translateX(8px)} }
    .shake { animation: shake 0.35s ease; }
  </style>
</head>
<body>
  <main class="wrap">
    <div class="badge"><span class="dot"></span><span>微信 ${YEAR} 年度时刻</span></div>
    <div class="card" id="card">
      <div class="lock-ico">
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
      </div>
      <h1>${YEAR} 微信年度使用报告</h1>
      <p class="sub">页面数据已使用 AES-256-GCM 端到端加密<br>请输入访问口令在本地浏览器解密查看</p>
      <form id="unlockForm" autocomplete="off">
        <input class="inp" id="pwd" type="password" placeholder="输入访问口令" autocomplete="current-password" required>
        <button class="btn" id="goBtn" type="submit">解锁并开启报告</button>
        <label class="rem"><input type="checkbox" id="remChk" checked> 在当前设备记住口令</label>
        <div class="err" id="errMsg"></div>
      </form>
    </div>
    <div class="foot">仅在你的设备内存中完成解密，原始隐私数据不以明文存储于网络</div>
  </main>

  <script>
    (function () {
      const KEY_STORE = 'wx${YEAR}_unlock_key_v1';
      const form = document.getElementById('unlockForm');
      const pwd = document.getElementById('pwd');
      const btn = document.getElementById('goBtn');
      const err = document.getElementById('errMsg');
      const card = document.getElementById('card');
      const rem = document.getElementById('remChk');

      let cachedBuf = null;
      async function getPayload() {
        if (cachedBuf) return cachedBuf;
        const res = await fetch('payload.enc?v=${cacheBust}', { cache: 'no-cache' });
        if (!res.ok) throw new Error('无法加载加密数据 (' + res.status + ')');
        cachedBuf = await res.arrayBuffer();
        return cachedBuf;
      }

      async function decryptAndMount(pass) {
        err.textContent = '';
        btn.disabled = true;
        btn.textContent = '正在本地解密...';
        try {
          const buf = await getPayload();
          const u8 = new Uint8Array(buf);
          const magic = String.fromCharCode(u8[0], u8[1], u8[2], u8[3]);
          if (magic !== 'WX26') throw new Error('数据包格式异常');
          const view = new DataView(buf);
          const iter = view.getUint32(4, false);
          const salt = u8.slice(8, 24);
          const iv = u8.slice(24, 36);
          const ct = u8.slice(36);

          const rawKey = await crypto.subtle.importKey(
            'raw', new TextEncoder().encode(pass), 'PBKDF2', false, ['deriveKey']
          );
          const aesKey = await crypto.subtle.deriveKey(
            { name: 'PBKDF2', salt, iterations: iter, hash: 'SHA-256' },
            rawKey,
            { name: 'AES-GCM', length: 256 },
            false,
            ['decrypt']
          );
          const plainBuf = await crypto.subtle.decrypt({ name: 'AES-GCM', iv }, aesKey, ct);
          const app = JSON.parse(new TextDecoder().decode(plainBuf));

          if (rem.checked) {
            try { localStorage.setItem(KEY_STORE, pass); } catch (e) {}
          } else {
            try { localStorage.removeItem(KEY_STORE); } catch (e) {}
          }

          const gateStyle = document.getElementById('gateStyle');
          const styleEl = document.createElement('style');
          styleEl.id = 'appStyle';
          styleEl.textContent = app.css;
          document.head.appendChild(styleEl);
          if (gateStyle) gateStyle.remove();

          document.title = app.title;
          document.body.innerHTML = app.bodyHtml;

          const sc = document.createElement('script');
          sc.textContent = app.js;
          document.body.appendChild(sc);
        } catch (e) {
          btn.disabled = false;
          btn.textContent = '解锁并开启报告';
          err.textContent = '口令不正确或解密失败，请重试';
          try { localStorage.removeItem(KEY_STORE); } catch (_) {}
          card.classList.remove('shake');
          void card.offsetWidth;
          card.classList.add('shake');
          pwd.focus();
          pwd.select();
        }
      }

      form.addEventListener('submit', (ev) => {
        ev.preventDefault();
        const v = pwd.value.trim();
        if (!v) return;
        decryptAndMount(v);
      });

      getPayload().catch(() => {});

      try {
        const saved = localStorage.getItem(KEY_STORE);
        if (saved) {
          pwd.value = saved;
          decryptAndMount(saved);
        }
      } catch (e) {}
    })();
  </script>
</body>
</html>
`;

fs.writeFileSync(path.join(OUT, 'index.html'), gateHtml, 'utf8');
fs.writeFileSync(
  path.join(OUT, 'manifest.json'),
  JSON.stringify(
    {
      name: `微信 ${YEAR} 年度使用报告`,
      short_name: `微信${YEAR}年报`,
      start_url: './',
      display: 'standalone',
      background_color: '#ffffff',
    },
    null,
    2
  ),
  'utf8'
);
fs.writeFileSync(path.join(OUT, '.nojekyll'), '', 'utf8');
console.log(
  `Encrypted deploy bundle ready -> ${OUT} (payload.enc: ${(blob.length / 1024 / 1024).toFixed(2)} MB)`
);
