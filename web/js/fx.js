/* ==========================================================
   FX — drawing helpers: SVG cut-outs, canvas particle systems,
   ripple + koi pond, snowfall, painterly starry sky, kaleidoscope
   ========================================================== */
(function () {
  const FX = {};
  const R = (a, b) => a + Math.random() * (b - a);
  const pick = (arr) => arr[(Math.random() * arr.length) | 0];
  FX.R = R; FX.pick = pick;

  /* ---------- SVG cut-out shapes (Matisse style, ref video 1) ---------- */
  FX.flower = (c1, c2 = '#ff7a1a', n = 5, size = 100, rot = 0, cls = '') => {
    let p = '';
    for (let k = 0; k < n; k++) {
      p += `<path d="M0,-4 C 20,-12 24,-44 0,-49 C -24,-44 -20,-12 0,-4Z" transform="rotate(${(k * 360) / n})" fill="${c1}"/>`;
    }
    return `<svg class="cut ${cls}" viewBox="-52 -52 104 104" width="${size}" height="${size}" style="transform:rotate(${rot}deg)">${p}<ellipse rx="9" ry="7" fill="${c2}" transform="rotate(${rot * 2})"/></svg>`;
  };
  FX.blossom = (c1, c2 = '#ff6a00', size = 100, rot = 0, cls = '') => {
    // white flower with an orange "flame" in the middle like ref video 1
    let p = '';
    for (let k = 0; k < 6; k++) p += `<circle cx="0" cy="-26" r="22" transform="rotate(${k * 60})" fill="${c1}"/>`;
    return `<svg class="cut ${cls}" viewBox="-52 -52 104 104" width="${size}" height="${size}" style="transform:rotate(${rot}deg)">${p}<circle r="20" fill="${c1}"/><path d="M-2,8 C -14,-2 -6,-16 4,-20 C 2,-10 12,-6 6,6 Z" fill="${c2}"/></svg>`;
  };
  FX.leaf = (c = '#17693a', size = 100, rot = 0, cls = '') =>
    `<svg class="cut ${cls}" viewBox="0 -30 100 60" width="${size}" height="${size * 0.6}" style="transform:rotate(${rot}deg)"><path d="M0,0 C 22,-30 70,-30 100,0 C 70,30 22,30 0,0Z" fill="${c}"/></svg>`;
  FX.frond = (c = '#17693a', size = 100, rot = 0, cls = '') =>
    `<svg class="cut ${cls}" viewBox="0 0 120 200" width="${size}" height="${size * 1.66}" style="transform:rotate(${rot}deg)"><path d="M60,200 C 58,150 40,120 18,104 C 40,110 52,100 54,90 C 36,80 22,60 20,36 C 40,52 52,58 58,50 C 50,32 52,14 62,0 C 70,16 72,32 66,50 C 72,58 84,52 102,36 C 100,60 86,80 68,90 C 70,100 82,110 104,104 C 82,120 64,150 62,200Z" fill="${c}"/></svg>`;
  FX.grass = (c = '#17693a', size = 80, rot = 0, cls = '') =>
    `<svg class="cut ${cls}" viewBox="0 0 60 100" width="${size * 0.6}" height="${size}" style="transform:rotate(${rot}deg)"><path d="M30,100 C 26,60 10,30 2,0 C 22,26 30,50 32,70 C 36,46 44,22 58,4 C 50,36 40,64 34,100Z" fill="${c}"/></svg>`;
  FX.dove = (size = 80, cls = '', color = '#fff') =>
    `<svg class="dove ${cls}" viewBox="0 0 120 80" width="${size}" height="${size * 0.66}">
      <g fill="${color}">
        <path class="w1" d="M58,40 C 40,10 18,6 2,10 C 18,18 30,30 44,44Z"/>
        <path d="M30,46 C 50,34 76,34 96,38 L 116,30 L 108,42 C 98,54 70,60 44,54 L 22,60 Z"/>
        <path class="w2" d="M62,40 C 74,14 92,4 112,2 C 100,16 88,30 74,44Z" opacity=".85"/>
      </g></svg>`;
  FX.glowBird = (size = 120, cls = '') =>
    `<svg class="gbird ${cls}" viewBox="-60 -40 120 80" width="${size}" height="${size * 0.66}">
      <defs><radialGradient id="gb" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity=".55"/></radialGradient></defs>
      <g fill="url(#gb)">
        <path class="w1" d="M-4,0 C -18,-22 -40,-30 -58,-26 C -44,-14 -30,-2 -10,8Z"/>
        <path class="w2" d="M4,0 C 18,-22 40,-30 58,-26 C 44,-14 30,-2 10,8Z"/>
        <ellipse cx="0" cy="4" rx="7" ry="13"/>
        <path d="M-5,14 L0,30 L5,14Z"/>
      </g></svg>`;

  /* ---------- canvas helper ---------- */
  FX.canvas = (cv) => {
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const r = cv.getBoundingClientRect();
    cv.width = Math.max(2, r.width * dpr);
    cv.height = Math.max(2, r.height * dpr);
    const g = cv.getContext('2d');
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    return { g, w: r.width, h: r.height, dpr };
  };

  function heart(g, s) {
    g.beginPath();
    g.moveTo(0, s * 0.3);
    g.bezierCurveTo(-s, -s * 0.4, -s * 0.4, -s * 1.1, 0, -s * 0.45);
    g.bezierCurveTo(s * 0.4, -s * 1.1, s, -s * 0.4, 0, s * 0.3);
    g.fill();
  }
  function flake(g, s) {
    g.lineWidth = Math.max(1, s * 0.18);
    g.beginPath();
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3;
      g.moveTo(0, 0);
      g.lineTo(Math.cos(a) * s, Math.sin(a) * s);
    }
    g.stroke();
  }
  function petal(g, s) {
    g.beginPath();
    g.ellipse(0, 0, s, s * 0.5, 0, 0, Math.PI * 2);
    g.fill();
  }

  /* generic particle field: hearts, sparks, petals, snow, leaves */
  FX.particles = (ctx, cv, opt = {}) => {
    const { g, w, h } = FX.canvas(cv);
    const o = Object.assign({ count: 40, types: ['spark'], colors: ['#fff'], dir: 'up', size: [2, 6], speed: [10, 40], alpha: [0.4, 1] }, opt);
    const ps = [];
    const spawn = (init) => {
      const t = pick(o.types);
      const p = {
        t, c: pick(o.colors), s: R(o.size[0], o.size[1]),
        x: R(0, w), y: init ? R(0, h) : (o.dir === 'down' ? -20 : h + 20),
        v: R(o.speed[0], o.speed[1]), a: R(o.alpha[0], o.alpha[1]),
        ph: R(0, 6.28), rot: R(0, 6.28), vr: R(-1, 1), sw: R(10, 40)
      };
      if (o.dir === 'float') { p.y = R(0, h); }
      return p;
    };
    for (let i = 0; i < o.count; i++) ps.push(spawn(true));
    let T = 0;
    ctx.loop((t, dt) => {
      dt = Math.min(dt, 0.05); T += dt;
      g.clearRect(0, 0, w, h);
      for (let i = 0; i < ps.length; i++) {
        const p = ps[i];
        if (o.dir === 'up') p.y -= p.v * dt;
        else if (o.dir === 'down') p.y += p.v * dt;
        else p.y += Math.sin(T * 0.6 + p.ph) * 0.2;
        p.rot += p.vr * dt;
        const x = p.x + Math.sin(T * 0.8 + p.ph) * p.sw * 0.4;
        if (p.y < -30 || p.y > h + 30) { ps[i] = spawn(false); continue; }
        const tw = p.t === 'spark' ? 0.5 + 0.5 * Math.sin(T * 3 + p.ph) : 1;
        g.save();
        g.globalAlpha = p.a * tw;
        g.translate(x, p.y);
        g.rotate(p.rot);
        g.fillStyle = p.c; g.strokeStyle = p.c;
        if (p.t === 'heart') heart(g, p.s);
        else if (p.t === 'snow') flake(g, p.s);
        else if (p.t === 'petal' || p.t === 'leaf') petal(g, p.s);
        else if (p.t === 'dot') { g.beginPath(); g.arc(0, 0, p.s, 0, 6.28); g.fill(); }
        else { // spark
          g.shadowColor = p.c; g.shadowBlur = p.s * 3;
          g.beginPath(); g.arc(0, 0, p.s * 0.5, 0, 6.28); g.fill();
        }
        g.restore();
      }
    });
  };

  /* ---------- ripple pond with koi (ref video 2 "单曲循环") ---------- */
  FX.pond = (ctx, cv) => {
    let { g, w, h } = FX.canvas(cv);
    let cx = w * 0.5, cy = h * 0.52;
    const rings = [];
    let acc = 0, T = 0;
    const koi = [];
    for (let i = 0; i < 9; i++) {
      koi.push({ r: R(w * 0.12, w * 0.55), a: R(0, 6.28), sp: R(0.18, 0.4) * (Math.random() < 0.3 ? -1 : 1), s: R(9, 15), c: Math.random() < 0.55 ? 'w' : 'o', ph: R(0, 6.28) });
    }
    function syncSize() {
      const r = cv.getBoundingClientRect();
      if (Math.abs(r.width - w) > 2 || Math.abs(r.height - h) > 2) {
        const res = FX.canvas(cv);
        g = res.g; w = res.w; h = res.h; cx = w * 0.5; cy = h * 0.52;
      }
    }
    function drawKoi(k) {
      const x = cx + Math.cos(k.a) * k.r, y = cy + Math.sin(k.a) * k.r * 0.9;
      const head = k.a + (k.sp > 0 ? Math.PI / 2 : -Math.PI / 2);
      const wig = Math.sin(T * 6 + k.ph) * 0.35;
      g.save();
      g.translate(x + 6, y + 8); g.rotate(head);
      g.globalAlpha = 0.18; g.fillStyle = '#001a40';
      g.beginPath(); g.ellipse(0, 0, k.s * 0.45, k.s * 1.2, 0, 0, 6.28); g.fill();
      g.restore();
      g.save();
      g.translate(x, y); g.rotate(head);
      // tail
      g.save(); g.translate(0, k.s * 1.05); g.rotate(wig);
      g.fillStyle = 'rgba(255,255,255,.85)';
      g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(-k.s * 0.7, k.s * 0.9, -k.s * 0.25, k.s * 1.1); g.lineTo(0, k.s * 0.6); g.lineTo(k.s * 0.25, k.s * 1.1); g.quadraticCurveTo(k.s * 0.7, k.s * 0.9, 0, 0); g.fill();
      g.restore();
      // body
      const grd = g.createLinearGradient(0, -k.s, 0, k.s);
      grd.addColorStop(0, '#fff'); grd.addColorStop(1, '#e8f2ff');
      g.fillStyle = grd;
      g.beginPath(); g.ellipse(0, 0, k.s * 0.42, k.s * 1.15, 0, 0, 6.28); g.fill();
      // fins
      g.fillStyle = 'rgba(255,255,255,.8)';
      g.beginPath(); g.ellipse(-k.s * 0.5, -k.s * 0.2, k.s * 0.35, k.s * 0.18, -0.6 + wig * 0.5, 0, 6.28); g.fill();
      g.beginPath(); g.ellipse(k.s * 0.5, -k.s * 0.2, k.s * 0.35, k.s * 0.18, 0.6 - wig * 0.5, 0, 6.28); g.fill();
      if (k.c === 'o') {
        g.fillStyle = '#ff7a3d';
        g.beginPath(); g.ellipse(0, -k.s * 0.45, k.s * 0.28, k.s * 0.35, 0, 0, 6.28); g.fill();
        g.beginPath(); g.ellipse(k.s * 0.08, k.s * 0.35, k.s * 0.22, k.s * 0.3, 0, 0, 6.28); g.fill();
      }
      g.restore();
    }
    ctx.loop((t, dt) => {
      syncSize();
      dt = Math.min(dt, 0.05); T += dt; acc += dt;
      if (acc > 1.1) { acc = 0; rings.push({ r: 0, x: cx, y: cy }); if (Math.random() < 0.5) rings.push({ r: 0, x: R(0, w), y: R(0, h), small: true }); }
      const bg = g.createRadialGradient(cx, cy, 10, cx, cy, h * 0.8);
      bg.addColorStop(0, '#7fc4ff'); bg.addColorStop(0.5, '#4f9bf0'); bg.addColorStop(1, '#2a63c9');
      g.fillStyle = bg; g.fillRect(0, 0, w, h);
      // caustic shimmer
      g.globalAlpha = 0.08; g.fillStyle = '#fff';
      for (let i = 0; i < 14; i++) {
        const x = (Math.sin(T * 0.3 + i) * 0.5 + 0.5) * w, y = (Math.cos(T * 0.23 + i * 1.7) * 0.5 + 0.5) * h;
        g.beginPath(); g.ellipse(x, y, 60, 14, i, 0, 6.28); g.fill();
      }
      g.globalAlpha = 1;
      for (let i = rings.length - 1; i >= 0; i--) {
        const rg = rings[i];
        rg.r += dt * (rg.small ? 40 : 70);
        const max = rg.small ? 120 : h * 0.75;
        const al = 1 - rg.r / max;
        if (al <= 0) { rings.splice(i, 1); continue; }
        g.strokeStyle = `rgba(255,255,255,${al * 0.55})`;
        g.lineWidth = 2.2;
        g.beginPath(); g.ellipse(rg.x, rg.y, rg.r, rg.r * 0.92, 0, 0, 6.28); g.stroke();
        g.strokeStyle = `rgba(255,255,255,${al * 0.25})`; g.lineWidth = 1;
        g.beginPath(); g.ellipse(rg.x, rg.y, rg.r * 0.86, rg.r * 0.8, 0, 0, 6.28); g.stroke();
      }
      koi.forEach((k) => { k.a += k.sp * dt * (60 / Math.max(60, k.r)); drawKoi(k); });
    });
  };

  /* ---------- painterly starry sky (ref video 1 Van Gogh transition) ---------- */
  FX.starry = (ctx, cv) => {
    const { g, w, h } = FX.canvas(cv);
    g.fillStyle = '#0b1f4d'; g.fillRect(0, 0, w, h);
    const vort = [
      { x: w * 0.3, y: h * 0.28, s: 1.2 }, { x: w * 0.72, y: h * 0.42, s: -1 },
      { x: w * 0.4, y: h * 0.62, s: 0.9 }, { x: w * 0.8, y: h * 0.14, s: 0.8 }, { x: w * 0.15, y: h * 0.82, s: -0.8 }
    ];
    const field = (x, y) => {
      let vx = 1.2, vy = Math.sin(x * 0.012 + y * 0.008) * 0.6;
      vort.forEach((v) => {
        const dx = x - v.x, dy = y - v.y, d2 = dx * dx + dy * dy + 400;
        const f = (v.s * 9000) / d2;
        vx += -dy * f * 0.02; vy += dx * f * 0.02;
      });
      const m = Math.hypot(vx, vy) || 1;
      return [vx / m, vy / m];
    };
    const pal = ['#1b3f8f', '#2456b8', '#13327a', '#3a73d6', '#0f6f5c', '#169b6b', '#5fb7e6', '#e8c547', '#f3dd7a', '#0a1a45'];
    const stars = [{ x: w * 0.8, y: h * 0.14, r: 34, moon: true }, { x: w * 0.3, y: h * 0.28, r: 18 }, { x: w * 0.12, y: h * 0.12, r: 10 }, { x: w * 0.58, y: h * 0.1, r: 12 }, { x: w * 0.62, y: h * 0.62, r: 11 }, { x: w * 0.2, y: h * 0.5, r: 9 }];
    let n = 0;
    const N = 5200;
    ctx.loop(() => {
      if (n > N) return;
      for (let k = 0; k < 220; k++, n++) {
        let x = R(-20, w + 20), y = R(-20, h + 20);
        const near = stars.find((s) => Math.hypot(x - s.x, y - s.y) < s.r * 2.6);
        let col = pick(pal);
        if (near) col = Math.random() < 0.7 ? pick(['#f3dd7a', '#e8c547', '#fff2b0']) : '#5fb7e6';
        else if (y > h * 0.7 && Math.random() < 0.5) col = pick(['#0f6f5c', '#169b6b', '#13327a']);
        g.strokeStyle = col; g.globalAlpha = R(0.55, 0.95);
        g.lineWidth = R(1.5, 4.5); g.lineCap = 'round';
        g.beginPath(); g.moveTo(x, y);
        const L = R(6, 16);
        for (let s = 0; s < L; s++) { const [vx, vy] = field(x, y); x += vx * 2.2; y += vy * 2.2; g.lineTo(x, y); }
        g.stroke();
      }
      if (n > N) {
        g.globalAlpha = 1;
        stars.forEach((s) => {
          const gr = g.createRadialGradient(s.x, s.y, 0, s.x, s.y, s.r * 2.4);
          gr.addColorStop(0, 'rgba(255,240,170,.95)'); gr.addColorStop(0.35, 'rgba(240,210,90,.55)'); gr.addColorStop(1, 'rgba(240,210,90,0)');
          g.fillStyle = gr; g.beginPath(); g.arc(s.x, s.y, s.r * 2.4, 0, 6.28); g.fill();
          if (s.moon) { g.fillStyle = '#ffe680'; g.beginPath(); g.arc(s.x, s.y, s.r * 0.7, 0, 6.28); g.fill(); g.fillStyle = '#c9a533'; g.beginPath(); g.arc(s.x + s.r * 0.3, s.y - s.r * 0.2, s.r * 0.6, 0, 6.28); g.globalAlpha = 0.5; g.fill(); g.globalAlpha = 1; }
        });
      }
    });
  };

  /* ---------- kaleidoscope of avatars (ref video 2 "年度歌手" intro) ---------- */
  FX.kaleido = (ctx, cv, imgs) => {
    const { g, w, h } = FX.canvas(cv);
    const src = document.createElement('canvas');
    src.width = 360; src.height = 360;
    const sg = src.getContext('2d');
    sg.fillStyle = '#0a6b4a'; sg.fillRect(0, 0, 360, 360);
    let i = 0;
    for (let y = 0; y < 360; y += 60) for (let x = 0; x < 360; x += 60) {
      const im = imgs[i++ % imgs.length];
      if (im && im.complete) sg.drawImage(im, x, y, 60, 60);
    }
    const seg = 12, R0 = Math.hypot(w, h) * 0.6;
    let T = 0;
    ctx.loop((t, dt) => {
      T += Math.min(dt, 0.05);
      g.clearRect(0, 0, w, h);
      g.save(); g.translate(w / 2, h / 2); g.rotate(T * 0.15);
      for (let k = 0; k < seg; k++) {
        g.save();
        g.rotate((k * Math.PI * 2) / seg);
        if (k % 2) g.scale(1, -1);
        g.beginPath(); g.moveTo(0, 0); g.lineTo(R0, 0); g.lineTo(R0 * Math.cos(Math.PI / seg * 2), R0 * Math.sin(Math.PI / seg * 2)); g.closePath(); g.clip();
        const s = 2.6 + Math.sin(T * 0.4) * 0.4;
        g.translate(Math.sin(T * 0.5) * 40, Math.cos(T * 0.37) * 40);
        g.scale(s, s);
        g.drawImage(src, -40, -60);
        g.restore();
      }
      g.restore();
      const vg = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, h * 0.7);
      vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,30,20,.55)');
      g.fillStyle = vg; g.fillRect(0, 0, w, h);
    });
  };

  /* ---------- confetti burst (hearts / bubbles) ---------- */
  FX.burst = (host, x, y, colors = ['#07c160', '#ffd84d', '#ff6b8b', '#fff']) => {
    for (let i = 0; i < 18; i++) {
      const d = document.createElement('i');
      d.className = 'burst-dot';
      d.style.left = x + 'px'; d.style.top = y + 'px';
      d.style.background = pick(colors);
      host.appendChild(d);
      const a = R(0, 6.28), dist = R(40, 120);
      gsap.to(d, { x: Math.cos(a) * dist, y: Math.sin(a) * dist - 30, scale: R(0.4, 1.2), opacity: 0, duration: R(0.7, 1.2), ease: 'power2.out', onComplete: () => d.remove() });
    }
  };

  window.FX = FX;
})();
