/* ==========================================================
   SCENES — 20 Editorial Chapters of 2026 WeChat Annual Report
   - Every avatar: clean circular ring-framed, small & razor-sharp
   - Bright editorial vertical gradients inspired by annual music wraps
   - Full-bleed mobile-first stage with iOS Safari & PWA support
   ========================================================== */
(function () {
  const D = window.REPORT;
  const FX = window.FX;

  // Helper: clean circular ring-framed WeChat avatar (never white-bordered, always crisp)
  const av = (rank, size = 44, extraCls = '', style = '') =>
    `<span class="wx-av ${extraCls}" style="width:${size}px;height:${size}px;${style}"><img src="${D.avatarUrl(rank)}" alt=""></span>`;

  function countUp(el, target, opts = {}) {
    if (!el) return;
    const { dur = 1.15, dec = 0, prefix = '', suffix = '', comma = false } = opts;
    const obj = { v: 0 };
    gsap.to(obj, {
      v: target, duration: dur, ease: 'power3.out',
      onUpdate() {
        let s = dec ? obj.v.toFixed(dec) : String(Math.round(obj.v));
        if (comma) {
          const parts = s.split('.');
          parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',');
          s = parts.join('.');
        }
        el.textContent = prefix + s + suffix;
      }
    });
  }

  const SCENES = [
    /* ----------------------------------------------------------
       01 · COVER (Vivid Mint Gradient + Compact Circular Framed Avatars)
       ---------------------------------------------------------- */
    {
      id: 'cover',
      title: '2026 年度封面',
      dark: false,
      minimalHud: true,
      hideHint: true,
      ambient: 'radial-gradient(circle at 30% 20%, #2d594c 0%, #142228 66%, #080d12 100%)',
      html() {
        const orbs = [
          { r: 1, l: '12%', t: '24%', s: 64, z: 5 },
          { r: 2, l: '36%', t: '32%', s: 58, z: 4 },
          { r: 6, l: '62%', t: '29%', s: 62, z: 4 },
          { r: 29, l: '74%', t: '48%', s: 54, z: 5 },
          { r: 16, l: '48%', t: '50%', s: 60, z: 6 },
          { r: 3, l: '22%', t: '47%', s: 52, z: 4 },
          { r: 4, l: '8%', t: '62%', s: 46, z: 3 },
          { r: 5, l: '34%', t: '66%', s: 44, z: 3 },
          { r: 11, l: '62%', t: '66%', s: 46, z: 3 },
        ];
        return `
          <canvas class="bg-cv" id="cvCover"></canvas>
          <div class="cover-art">
            <div class="cover-calli-v2">
              <div class="big">因为认真生活</div>
              <div class="en">WECHAT WRAPPED · 2026</div>
            </div>
            <svg class="cover-ink-svg" viewBox="0 0 400 500" fill="none">
              <circle cx="195" cy="255" r="118" stroke="rgba(40,95,88,0.1)" stroke-width="1" stroke-dasharray="3 5"/>
              <circle cx="195" cy="255" r="76" stroke="rgba(40,95,88,0.12)" stroke-width="0.9"/>
              <ellipse cx="290" cy="435" rx="34" ry="11" stroke="rgba(40,95,88,0.22)" stroke-width="1"/>
              <ellipse cx="290" cy="435" rx="20" ry="6" stroke="rgba(40,95,88,0.28)" stroke-width="0.9"/>
              <ellipse cx="348" cy="458" rx="18" ry="6" stroke="rgba(40,95,88,0.2)" stroke-width="0.9"/>
            </svg>
            ${orbs.map((o) => av(o.r, o.s, 'cover-orb', `left:${o.l};top:${o.t};z-index:${o.z}`)).join('')}
          </div>
          <div class="cover-bot">
            <div class="cover-brand"><span class="dot">微</span> 微信年度报告 · 2026 演示数据快照</div>
            <div class="cover-row">
              <h1 class="cover-h1"><span class="yr">2026</span>微信年度<br>使用报告</h1>
              <div class="cta-wrap">
                <button class="cta-circle" id="startBtn" aria-label="点击开启">
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14"/><path d="m13 6 6 6-6 6"/></svg>
                </button>
                <span class="cta-label">点击开启</span>
              </div>
            </div>
            <div class="cover-foot">
              <label class="consent-check"><input type="checkbox" id="consentChk" checked> 仅本地离线渲染 · 统计周期 2026.1.1—12.29</label>
            </div>
          </div>
        `;
      },
      mount(el, eng) {
        el.querySelector('#startBtn').addEventListener('click', () => {
          const chk = el.querySelector('#consentChk');
          if (chk && !chk.checked) {
            document.getElementById('consentModal').classList.add('show');
            return;
          }
          if (window.BGM) window.BGM.start();
          eng.next();
        });
      },
      enter(el, ctx) {
        FX.particles(ctx, el.querySelector('#cvCover'), {
          count: 18, types: ['spark'], colors: ['#ffffff', '#a7f3d0', '#fed7aa'], dir: 'float', size: [2, 4.5], speed: [4, 12], alpha: [0.35, 0.75]
        });
        ctx.tl()
          .from(el.querySelectorAll('.cover-orb'), { scale: 0.5, opacity: 0, y: 16, stagger: 0.05, duration: 0.7, ease: 'back.out(1.4)' }, 0.04)
          .from(el.querySelector('.cover-calli-v2'), { opacity: 0, y: -12, duration: 0.75, ease: 'power3.out' }, 0.16)
          .from(el.querySelector('.cover-bot'), { opacity: 0, y: 18, duration: 0.65, ease: 'power3.out' }, 0.2);
      }
    },

    /* ----------------------------------------------------------
       02 · POETIC OPENING
       ---------------------------------------------------------- */
    {
      id: 'intro',
      title: '诗意序幕',
      dark: false,
      minimalHud: true,
      hideHint: true,
      ambient: 'radial-gradient(circle at 50% 30%, #4b7d96 0%, #1d2f3b 70%, #0b1116 100%)',
      html() {
        return `
          <canvas class="bg-cv" id="cvIntroRipple"></canvas>
          <div class="intro-beat ib-0">
            ${av(1, 52, 'intro-snap', 'top:16%;right:16%')}
            ${av(29, 54, 'intro-snap', 'bottom:22%;left:14%')}
            <div class="intro-calli">牵挂的人<br>总想再发一句</div>
          </div>
          <div class="intro-beat ib-1">
            ${av(16, 52, 'intro-snap', 'top:18%;left:16%')}
            ${av(6, 54, 'intro-snap', 'bottom:20%;right:14%')}
            <div class="intro-calli">闪过的念头<br>总想先留给自己</div>
          </div>
          <div class="intro-beat ib-2">
            <div class="intro-calli" style="font-size:42px">世界总有写不完的故事<br>因为你还认真</div>
          </div>
          <button class="skip-link" id="skipIntro">直接进入</button>
        `;
      },
      mount(el, eng) {
        el.querySelector('#skipIntro').addEventListener('click', () => eng.next());
      },
      enter(el, ctx, eng) {
        const { g, w, h } = FX.canvas(el.querySelector('#cvIntroRipple'));
        const ripples = [];
        let acc = 0;
        ctx.loop((t, dt) => {
          dt = Math.min(dt, 0.05); acc += dt;
          if (acc > 0.75) { acc = 0; ripples.push({ x: w * 0.5 + FX.R(-60, 60), y: h * 0.36 + FX.R(-40, 40), r: 6, max: FX.R(85, 145) }); }
          g.clearRect(0, 0, w, h);
          for (let i = ripples.length - 1; i >= 0; i--) {
            const p = ripples[i]; p.r += dt * 36;
            const al = 1 - p.r / p.max;
            if (al <= 0) { ripples.splice(i, 1); continue; }
            g.strokeStyle = `rgba(255,255,255,${al * 0.65})`; g.lineWidth = 1.2;
            g.beginPath(); g.ellipse(p.x, p.y, p.r, p.r * 0.36, 0, 0, 6.28); g.stroke();
          }
        });
        const beats = el.querySelectorAll('.intro-beat');
        gsap.set(beats, { opacity: 0, y: 12 });
        const tl = ctx.tl({ onComplete: () => ctx.timeout(() => eng.next(), 500) });
        beats.forEach((b, i) => {
          tl.to(b, { opacity: 1, y: 0, duration: 0.8, ease: 'power2.out' })
            .to(b, { opacity: i === 2 ? 1 : 0, y: i === 2 ? 0 : -10, duration: 0.7, ease: 'power2.in' }, '+=1.45');
        });
      }
    },

    /* ----------------------------------------------------------
       03 · OVERVIEW DIAGONAL RIBBONS (Crisp Circular Badges)
       ---------------------------------------------------------- */
    {
      id: 'overview',
      title: '2026 年度总览',
      dark: false,
      ambient: 'radial-gradient(circle at 50% 35%, #4a6b5f 0%, #1c2824 72%, #0a0f0d 100%)',
      html() {
        const topStrip = [1, 2, 3, 4, 5, 6, 7, 8].map((r) => av(r, 50)).join('');
        const botStrip = [9, 10, 11, 16, 29, 14, 15, 18].map((r) => av(r, 50)).join('');
        return `
          <div class="diag-strip top" id="dsTop">${topStrip}</div>
          <div class="diag-strip bot" id="dsBot">${botStrip}</div>
          <div class="ov-center">
            <div class="ov-note">※ 2026.01.01 — 12.29 本地快照 · 共 363 天</div>
            <div class="ov-main">
              今年你的微信一共装下了<br>
              <em id="ovGB">${D.summary.storageTotalGB}</em> GB 空间 · <em id="ovChat">${D.summary.chatStorageGB}</em> GB 聊天记录<br>
              共计 <em id="ovPay">${D.summary.payCount}</em> 笔支出 · <em id="ovDays">${D.summary.activeDaysAny}</em> 个活跃日
            </div>
            <div class="ov-sub">
              聊天记录占本机微信的 <b>56.1%</b><br>
              每一条留存，都是你认真生活的刻度
            </div>
          </div>
        `;
      },
      enter(el, ctx) {
        countUp(el.querySelector('#ovGB'), D.summary.storageTotalGB, { dec: 1, dur: 1.1 });
        countUp(el.querySelector('#ovChat'), D.summary.chatStorageGB, { dec: 1, dur: 1.1 });
        countUp(el.querySelector('#ovPay'), D.summary.payCount, { dur: 1.2 });
        countUp(el.querySelector('#ovDays'), D.summary.activeDaysAny, { dur: 1.2 });
        ctx.tl()
          .from(el.querySelector('#dsTop'), { x: 80, y: -40, opacity: 0, duration: 1.0, ease: 'power3.out' }, 0)
          .from(el.querySelector('#dsBot'), { x: -80, y: 40, opacity: 0, duration: 1.0, ease: 'power3.out' }, 0.05)
          .from(el.querySelector('.ov-center'), { opacity: 0, y: 18, duration: 0.75, ease: 'power2.out' }, 0.15);
      }
    },

    /* ----------------------------------------------------------
       04 · CONTACT CLUSTER (Crisp Circular Orbit Constellation)
       ---------------------------------------------------------- */
    {
      id: 'cluster',
      title: '50 个重要对话',
      dark: false,
      ambient: 'radial-gradient(circle at 50% 35%, #5c534a 0%, #24201c 70%, #0d0b09 100%)',
      html() {
        const orbs = [
          { r: 1, x: '41%', y: '38%', s: 68, z: 6, hero: true },
          { r: 2, x: '62%', y: '26%', s: 56, z: 5 },
          { r: 3, x: '18%', y: '24%', s: 52, z: 4 },
          { r: 4, x: '68%', y: '48%', s: 54, z: 5 },
          { r: 5, x: '12%', y: '44%', s: 54, z: 5 },
          { r: 6, x: '42%', y: '14%', s: 50, z: 4 },
          { r: 7, x: '24%', y: '62%', s: 48, z: 4 },
          { r: 8, x: '58%', y: '66%', s: 48, z: 4 },
          { r: 16, x: '42%', y: '68%', s: 46, z: 4 },
          { r: 29, x: '78%', y: '34%', s: 44, z: 3 },
          { r: 9, x: '76%', y: '62%', s: 40, z: 3 },
          { r: 10, x: '24%', y: '10%', s: 38, z: 2 },
          { r: 11, x: '60%', y: '12%', s: 38, z: 2 },
          { r: 14, x: '10%', y: '64%', s: 38, z: 2 },
          { r: 15, x: '32%', y: '80%', s: 36, z: 2 },
          { r: 18, x: '56%', y: '82%', s: 36, z: 2 },
        ];
        return `
          <div class="cl-head">
            <div class="l1">今年你的本机留存了</div>
            <div class="l2"><em id="clNum">50</em> 个重要对话</div>
          </div>
          <div class="cl-stage">
            <div class="cl-ring-bg" style="width:150px;height:150px"></div>
            <div class="cl-ring-bg" style="width:248px;height:248px"></div>
            <div class="cl-ring-bg" style="width:336px;height:336px"></div>
            ${orbs.map((o) => av(o.r, o.s, `cl-orb ${o.hero ? 'hero' : ''}`, `left:${o.x};top:${o.y};z-index:${o.z}`)).join('')}
          </div>
          <div class="cl-foot">
            <div class="big">占用前 10 的会话里<br><em>7</em> 个单聊 · <em>3</em> 个群聊</div>
            <div class="sub">前 50 位合计留存 <b>6.36 GB</b><br>最打动你的，或许是日常的牵挂与协作</div>
          </div>
        `;
      },
      enter(el, ctx) {
        countUp(el.querySelector('#clNum'), 50, { dur: 0.9 });
        ctx.tl()
          .from(el.querySelectorAll('.cl-orb'), { scale: 0.35, opacity: 0, stagger: 0.035, duration: 0.65, ease: 'back.out(1.4)' })
          .from(el.querySelector('.cl-foot'), { y: 18, opacity: 0, duration: 0.6 }, 0.35);
      }
    },

    /* ----------------------------------------------------------
       05 · 2026 GLOWING CALENDAR
       ---------------------------------------------------------- */
    {
      id: 'calendar',
      title: '2026 微信发光日历',
      dark: false,
      ambient: 'radial-gradient(circle at 50% 20%, #d9463c 0%, #4d191c 70%, #17080a 100%)',
      html() {
        return `
          <div class="cal-top">
            <h3>2026 微信年历</h3>
            <div class="cal-tabs no-swipe" id="calTabs">
              <button class="cal-tab active" data-k="any">全部</button>
              <button class="cal-tab" data-k="a">助手</button>
              <button class="cal-tab" data-k="f">家人群</button>
              <button class="cal-tab" data-k="p">消费</button>
            </div>
          </div>
          <div class="cal-wm">2026</div>
          <div class="cal-grid" id="calGrid">
            ${D.calendarMonths.map((mo) => `
              <div class="cal-month">
                <div class="m-lbl">${mo.m}月</div>
                <div class="cal-dots">
                  ${mo.days.map((dy) => `<i class="cal-dot ${dy.future ? 'future' : ''}" data-any="${dy.any ? 1 : 0}" data-a="${dy.a ? 1 : 0}" data-f="${dy.f ? 1 : 0}" data-p="${dy.p ? 1 : 0}"></i>`).join('')}
                </div>
              </div>
            `).join('')}
          </div>
          <div class="cal-summary">
            <div class="big-line" id="calMainLine">
              今年你在日历上点亮了 <em>160</em> 个活跃日<br>
              最长连续记录 <em>10</em> 天 · 连续 <em>21</em> 周不断档
            </div>
            <div class="sub-line" id="calSubLine">涵盖文件传输助手(8—12月)、家人群、消费逐笔与收藏足迹</div>
          </div>
        `;
      },
      mount(el) {
        const captions = {
          any: ['今年你在日历上点亮了 <em>160</em> 个活跃日<br>最长连续记录 <em>10</em> 天 · 连续 <em>21</em> 周不断档', '涵盖文件传输助手(8—12月)、家人群、消费逐笔与收藏足迹'],
          a: ['8—12月观察窗 148 天里 <em>104</em> 天亮着<br>占比 <em>70.3%</em> · 有 <em>4</em> 周七天全勤', '最长连续 8.31—9.09 (10天)，最长留白 11.21—25 (5天)'],
          f: ['「乘风破浪一家人」可见活跃 <em>25</em> 天<br>仅 3 月一月就占了 <em>10</em> 天', '12月13/19/22日共发出 31 条消息，80天静默后温暖重聚'],
          p: [`7—9月逐笔记录分布在 <em>51</em> 个消费日<br>共 <em>91</em> 笔消费 · ${D.summary.breakfastName}独占 <em>21</em> 天`, '小额日常与重要大额支出，勾勒出夏秋的生活脉搏'],
        };
        function setMode(k) {
          el.querySelectorAll('.cal-tab').forEach((b) => b.classList.toggle('active', b.dataset.k === k));
          el.querySelectorAll('.cal-dot').forEach((d) => d.classList.toggle('lit', d.dataset[k] === '1'));
          el.querySelector('#calMainLine').innerHTML = captions[k][0];
          el.querySelector('#calSubLine').textContent = captions[k][1];
        }
        el.querySelector('#calTabs').addEventListener('click', (e) => {
          const b = e.target.closest('.cal-tab');
          if (b) { setMode(b.dataset.k); if (window.BGM) window.BGM.chime(660); }
        });
        el._setCalMode = setMode;
      },
      enter(el, ctx) {
        el._setCalMode('any');
        const lit = el.querySelectorAll('.cal-dot.lit');
        gsap.fromTo(lit, { scale: 0.25, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.42, stagger: { amount: 1.0, from: 'start' }, ease: 'back.out(1.8)' });
        ctx.tl().from(el.querySelector('.cal-summary'), { y: 16, opacity: 0, duration: 0.6 }, 0.3);
      }
    },

    /* ----------------------------------------------------------
       06 · FOUR SEASONS
       ---------------------------------------------------------- */
    {
      id: 'seasons',
      title: '看看你的春夏秋冬',
      dark: false,
      ambient: 'radial-gradient(circle at 50% 30%, #249c74 0%, #103329 70%, #071410 100%)',
      html() {
        return `
          <canvas class="bg-cv" id="cvSeason"></canvas>
          <div class="season-tabs no-swipe" id="seasonTabs">
            ${D.seasons.map((s, i) => `<button class="season-pill ${i === 0 ? 'active' : ''}" data-i="${i}">${s.name}</button>`).join('')}
          </div>
          <div class="season-stage">
            <div class="season-bird-wrap">${FX.glowBird(132)}</div>
            <div class="season-ed-body" id="seasonBody"></div>
            <div class="season-ed-foot" id="seasonFoot"></div>
          </div>
        `;
      },
      mount(el) {
        const body = el.querySelector('#seasonBody');
        const foot = el.querySelector('#seasonFoot');
        const ranks = [29, 1, 16, 6];
        const poems = [
          '春风路过你<br>把好点子吹成了草图',
          '夏天把日光拉长<br>好让烟火与牵挂多停留一会儿',
          '秋日渐短<br>留给自己的线索却越来越长',
          '冬天越冷<br>你和家人靠得越近'
        ];
        const inks = ['#0c291d', '#3a0e1d', '#3d1906', '#0c1d42'];
        function render(idx) {
          const i = Number(idx);
          const s = D.seasons[i];
          el.querySelectorAll('.season-pill').forEach((b) => b.classList.toggle('active', b.dataset.i === String(i)));
          el.style.background = s.bg;
          el.style.color = inks[i];
          if (window.Engine && window.Engine.syncBg) window.Engine.syncBg(el);
          body.innerHTML = `<div class="lbl">${s.label}</div><div class="ttl">${s.title}</div><div class="sub">${s.sub}</div>`;
          foot.innerHTML = `${av(ranks[i], 40)}<p>${poems[i]}</p>`;
          gsap.fromTo([body, foot], { y: 14, opacity: 0 }, { y: 0, opacity: 1, stagger: 0.08, duration: 0.48, ease: 'power2.out' });
        }
        el.querySelector('#seasonTabs').addEventListener('click', (e) => {
          const b = e.target.closest('.season-pill');
          if (b) { render(b.dataset.i); if (window.BGM) window.BGM.chime(587.33); }
        });
        el._renderSeason = render;
      },
      enter(el, ctx) {
        el._renderSeason(0);
        FX.particles(ctx, el.querySelector('#cvSeason'), {
          count: 30, types: ['spark', 'heart', 'snow'], colors: ['#ffffff', '#e0ffe8', '#fff5cc'], dir: 'up', size: [2.5, 7], speed: [12, 30]
        });
      }
    },

    /* ----------------------------------------------------------
       07 · FOUR-SEASON PROPORTIONAL GRID
       ---------------------------------------------------------- */
    {
      id: 'quad',
      title: '2026 四季活跃占比',
      dark: false,
      ambient: 'radial-gradient(circle at 50% 30%, #3d8c74 0%, #1c2438 72%, #0c1018 100%)',
      html() {
        return `
          <div class="quad-full">
            <div class="qf-spring">
              <div class="qf-kicker">你的 2026<br>四季活跃占比</div>
              <div class="qf-stat"><div class="sn">春</div><div class="sp">26%</div><div class="st">灵感发了芽</div></div>
            </div>
            <div class="qf-summer">
              <div class="qf-stat"><div class="sn">夏</div><div class="sp">29%</div><div class="st">烟火与守望</div></div>
            </div>
            <div class="qf-right">
              <div class="qf-winter"><div class="qf-stat"><div class="sn">冬</div><div class="sp">20%</div><div class="st">温暖与落地</div></div></div>
              <div class="qf-autumn"><div class="qf-stat"><div class="sn">秋</div><div class="sp">25%</div><div class="st">全速收获感</div></div></div>
            </div>
          </div>
        `;
      },
      enter(el, ctx) {
        ctx.tl().from(el.querySelectorAll('.qf-spring, .qf-summer, .qf-winter, .qf-autumn'), { scale: 0.94, opacity: 0, stagger: 0.09, duration: 0.6, ease: 'power3.out' });
      }
    },

    /* ----------------------------------------------------------
       08 · 2026 WEATHER
       ---------------------------------------------------------- */
    {
      id: 'weather',
      title: '你的 2026 微信天气',
      dark: false,
      ambient: 'radial-gradient(circle at 50% 25%, #51768f 0%, #1d3242 70%, #0b141c 100%)',
      html() {
        const pillars = [
          { p: '34%', l: '单聊温度' }, { p: '26%', l: '助手节律' },
          { p: '18%', l: '支付轨迹' }, { p: '13%', l: '家人灵感' }, { p: '9%', l: '收藏关切' },
        ];
        return `
          <canvas class="bg-cv" id="cvRain" style="z-index:4"></canvas>
          <div class="w-top">
            <div class="k">基于你的 2026 微信轨迹得出：</div>
            <div class="l2">你的微信天气为</div>
            <h2>晴雨微澜</h2>
            <p>日常里的克制与细密，让你拥有从容的松弛感；<br>持续留存的灵感与文档，让你带着一点清醒的笃定。</p>
          </div>
          <div class="w-bot">
            <div class="w-col-left">
              ${pillars.map((x) => `<div class="w-stat-row"><div class="wp">${x.p}</div><div class="wl">${x.l}</div></div>`).join('')}
            </div>
            <div class="w-col-right"><p>你的 2026 从不匆忙<br>时间跟着消息慢了半拍</p></div>
          </div>
        `;
      },
      enter(el, ctx) {
        const { g, w, h } = FX.canvas(el.querySelector('#cvRain'));
        const drops = []; let acc = 0;
        ctx.loop((t, dt) => {
          dt = Math.min(dt, 0.05); acc += dt;
          if (acc > 0.52) { acc = 0; drops.push({ x: FX.R(40, w - 30), y: FX.R(h * 0.25, h * 0.85), r: 2, max: FX.R(40, 88) }); }
          g.clearRect(0, 0, w, h);
          for (let i = drops.length - 1; i >= 0; i--) {
            const d = drops[i]; d.r += dt * 36; const a = 1 - d.r / d.max;
            if (a <= 0) { drops.splice(i, 1); continue; }
            g.strokeStyle = `rgba(255,255,255,${a * 0.55})`; g.lineWidth = 1.2;
            g.beginPath(); g.ellipse(d.x, d.y, d.r, d.r * 0.36, 0, 0, 6.28); g.stroke();
          }
        });
        ctx.tl()
          .from(el.querySelector('.w-top h2'), { y: 18, opacity: 0, duration: 0.7, ease: 'power3.out' })
          .from(el.querySelectorAll('.w-stat-row'), { x: -16, opacity: 0, stagger: 0.07, duration: 0.5 }, 0.2);
      }
    },

    /* ----------------------------------------------------------
       09 · ASSISTANT FOOTPRINTS (Crisp Circular Strip)
       ---------------------------------------------------------- */
    {
      id: 'assistant',
      title: '发给自己的那一份',
      dark: false,
      ambient: 'radial-gradient(circle at 50% 25%, #4f86b0 0%, #1c3347 72%, #0a141d 100%)',
      html() {
        const rows = [
          ['最常留存的一天', '星期五（18 / 21 周）'],
          ['最长连续不断档', '8.31 — 9.09（10 天）'],
          ['11 月与 12 月', '同为 16 天 · 同为 17 条'],
          ['6 个有记录周末', '全都是链接 · 文件为 0'],
          ['核心工作文档', '7 份方案 PDF · 12.21 清单'],
        ];
        return `
          <div class="as-head">
            <div class="sub">发给自己的那一份 · 文件传输助手（8—12 月 148 天）</div>
            <h2>连续 <em>21</em> 周没冷场 · <em>104</em> 天亮着</h2>
            <div class="cap">活跃占比 70.3% · 其中 4 周周一至周日全勤</div>
          </div>
          <div class="as-list">
            <div class="as-sec-lbl">观察窗关键线索</div>
            ${rows.map(([k, v]) => `<div class="as-row"><span class="k">${k}</span><span class="v">${v}</span></div>`).join('')}
          </div>
          <div class="as-thumbs">
            ${[16, 4, 5, 8, 18, 26, 35].map((r) => av(r, 40)).join('')}
          </div>
          <div class="as-foot">11 月 14 链接 + 3 文件，12 月 7 链接 + 10 文件<br>把想法留在对话框里，它们就慢慢走到了落地</div>
        `;
      },
      enter(el, ctx) {
        ctx.tl()
          .from(el.querySelector('.as-head'), { y: 14, opacity: 0, duration: 0.6 })
          .from(el.querySelectorAll('.as-row'), { y: 12, opacity: 0, stagger: 0.07, duration: 0.5 }, 0.18)
          .from(el.querySelectorAll('.as-thumbs .wx-av'), { scale: 0.6, opacity: 0, stagger: 0.04, duration: 0.45 }, 0.4);
      }
    },

    /* ----------------------------------------------------------
       10 · FAMILY QUOTES DECK (Crisp Circular Avatar)
       ---------------------------------------------------------- */
    {
      id: 'family',
      title: '家人群的年度片段',
      dark: true,
      ambient: 'radial-gradient(circle at 50% 35%, #991843 0%, #330818 70%, #120309 100%)',
      html() {
        return `
          <div class="fam-beam"></div>
          <div class="fam-head">
            <h2>你的 2026 家人群年度片段</h2>
            <p>「<span data-real="乘风破浪一家人" data-mask="温馨四人群">乘风破浪一家人</span>」· 25 个活跃日，3 月占 10 天</p>
          </div>
          <div class="fam-stage no-swipe" id="famStage">
            <span class="wx-av dark-ring" style="width:52px;height:52px"><img id="famAv" src="${D.memoryCards[0].avatar}" alt=""></span>
            <div class="fam-meta" id="famMeta"></div>
            <div class="fam-lines" id="famLines"></div>
          </div>
          <div class="fam-arc-nav no-swipe">
            <div class="fam-arc-row">
              <button class="fam-arrow" id="famPrev" aria-label="上一条">←</button>
              <div class="fam-dots" id="famDots">
                ${D.memoryCards.map((_, i) => `<button data-i="${i}" class="${i === 0 ? 'active' : ''}"></button>`).join('')}
              </div>
              <button class="fam-arrow" id="famNext" aria-label="下一条">→</button>
            </div>
            <div class="fam-hint">左右滑动查看更多年度片段</div>
          </div>
        `;
      },
      mount(el) {
        let cur = 0;
        const bgs = [
          'radial-gradient(circle at 50% 42%, #d41c4e 0%, #6d0e2a 58%, #2e0713 100%)',
          'radial-gradient(circle at 50% 42%, #138a63 0%, #094532 58%, #041c14 100%)',
          'radial-gradient(circle at 50% 42%, #2959c7 0%, #142c66 58%, #08122b 100%)',
          'radial-gradient(circle at 50% 42%, #8638c2 0%, #441966 58%, #1a0829 100%)',
          'radial-gradient(circle at 50% 42%, #c98f16 0%, #6e4c09 58%, #291c03 100%)',
        ];
        const avImg = el.querySelector('#famAv');
        const meta = el.querySelector('#famMeta');
        const lines = el.querySelector('#famLines');
        const dots = Array.from(el.querySelectorAll('#famDots button'));
        function show(idx) {
          cur = (idx + D.memoryCards.length) % D.memoryCards.length;
          const c = D.memoryCards[cur];
          el.style.background = bgs[cur];
          if (window.Engine && window.Engine.syncBg) window.Engine.syncBg(el);
          avImg.src = c.avatar;
          meta.textContent = `${c.date} · ${c.tag}`;
          lines.innerHTML = c.lines.map((l) => `<span>${l}</span>`).join('');
          dots.forEach((d, i) => d.classList.toggle('active', i === cur));
          gsap.fromTo(lines.children, { y: 14, opacity: 0 }, { y: 0, opacity: 1, stagger: 0.06, duration: 0.45, ease: 'power2.out' });
        }
        el.querySelector('#famPrev').addEventListener('click', () => { show(cur - 1); if (window.BGM) window.BGM.chime(523); });
        el.querySelector('#famNext').addEventListener('click', () => { show(cur + 1); if (window.BGM) window.BGM.chime(659); });
        dots.forEach((d) => d.addEventListener('click', () => show(Number(d.dataset.i))));
        let sx = 0;
        const st = el.querySelector('#famStage');
        st.addEventListener('touchstart', (e) => { sx = e.touches[0].clientX; }, { passive: true });
        st.addEventListener('touchend', (e) => { const dx = e.changedTouches[0].clientX - sx; if (Math.abs(dx) > 35) show(cur + (dx < 0 ? 1 : -1)); }, { passive: true });
        el._showFam = show;
      },
      enter(el) { el._showFam(0); }
    },

    /* ----------------------------------------------------------
       11 · 50-AVATAR SOUL COLOR MATRIX
       ---------------------------------------------------------- */
    {
      id: 'matrix',
      title: '你的 2026 微信底色',
      dark: true,
      ambient: 'radial-gradient(circle at 50% 35%, #165e4c 0%, #0b1922 72%, #050a0f 100%)',
      html() {
        return `
          <div class="matrix-checker">
            ${Array.from({ length: 42 }, (_, i) => {
              const r = Math.floor(i / 6), c = i % 6;
              return `<div class="mx-sq ${(r + c) % 2 ? 'alt' : ''}"><span class="wx-av dark-ring"><img src="${D.avatarUrl(i + 1)}" alt=""></span></div>`;
            }).join('')}
          </div>
          <div class="matrix-fade">
            <div class="s">根据你本机 Top 50 对话头像，我们生成了你专属的「微信年度底色」</div>
            <h2>今年的你是 <em>深青色</em> 的</h2>
            <div class="l2">它让 50 个不同的对话框，有了相似的沉静灵魂</div>
            <div class="l3">今年的你更 <b>坚定</b> 了<br>也预示着，明年你会拥有独特的锋芒和自信的底气</div>
          </div>
        `;
      },
      enter(el, ctx) {
        el.classList.add('phase-blue');
        ctx.timeout(() => el.classList.remove('phase-blue'), 900);
        ctx.tl()
          .from(el.querySelectorAll('.mx-sq .wx-av'), { scale: 0.4, opacity: 0, stagger: { amount: 0.75, from: 'center', grid: [7, 6] }, duration: 0.45, ease: 'power3.out' })
          .from(el.querySelector('.matrix-fade'), { y: 20, opacity: 0, duration: 0.65 }, 0.45);
      }
    },

    /* ----------------------------------------------------------
       12 · BRIGHT CRYSTAL KEYWORD
       ---------------------------------------------------------- */
    {
      id: 'keyword',
      title: '你的年度关键词',
      dark: false,
      ambient: 'radial-gradient(circle at 50% 35%, #489e96 0%, #1d3942 72%, #0a1418 100%)',
      html() {
        const topGrads = [
          'linear-gradient(155deg,#c084fc,#818cf8)',
          'linear-gradient(155deg,#93c5fd,#60a5fa)',
          'linear-gradient(155deg,#5eead4,#2dd4bf)',
          'linear-gradient(155deg,#fde047,#a3e635)',
          'linear-gradient(155deg,#6ee7b7,#10b981)',
        ];
        const botGrads = [
          'linear-gradient(155deg,#a5b4fc,#6366f1)',
          'linear-gradient(155deg,#7dd3fc,#38bdf8)',
          'linear-gradient(155deg,#86efac,#34d399)',
          'linear-gradient(155deg,#c4b5fd,#8b5cf6)',
          'linear-gradient(155deg,#93c5fd,#3b82f6)',
        ];
        return `
          <div class="prism-strip top">
            ${topGrads.map((g) => `<div class="prism-cube" style="background:${g}"></div>`).join('')}
          </div>
          <div class="prism-strip bot">
            ${botGrads.map((g) => `<div class="prism-cube" style="background:${g}"></div>`).join('')}
          </div>

          <div class="kw-light-body">
            <div class="k">你的 2026 年度关键词</div>
            <div class="kw-title-row">
              ${av(3, 44)}
              <span class="word">守望</span>
            </div>
            <div class="kw-light-lines">
              <div>收藏夹留存 <b>18</b> 条链接 · <b>24</b> 格影像</div>
              <div>一半在默默守望家人的健康、体检与冷暖</div>
              <div>一半留在文件传输助手里持续打磨创造</div>
              <div>7 月收藏达到全年峰值 · <b>5</b> 篇关切与回忆</div>
            </div>
            <div class="kw-light-sign">
              <div class="script">Thank you</div>
              <p>认真记录生活<br>以己心，照见温暖的一年</p>
            </div>
          </div>
        `;
      },
      enter(el, ctx) {
        ctx.tl()
          .from(el.querySelectorAll('.prism-strip.top .prism-cube'), { y: -40, opacity: 0, stagger: 0.06, duration: 0.65, ease: 'power3.out' }, 0)
          .from(el.querySelectorAll('.prism-strip.bot .prism-cube'), { y: 40, opacity: 0, stagger: 0.06, duration: 0.65, ease: 'power3.out' }, 0.06)
          .from(el.querySelector('.kw-title-row'), { scale: 0.85, opacity: 0, duration: 0.65, ease: 'back.out(1.4)' }, 0.16)
          .from(el.querySelectorAll('.kw-light-lines > div, .kw-light-sign'), { y: 12, opacity: 0, stagger: 0.07, duration: 0.5 }, 0.3);
      }
    },

    /* ----------------------------------------------------------
       13 · 2026 SNOW-SLOPE MONTHLY TIMELINE
       ---------------------------------------------------------- */
    {
      id: 'slope',
      title: '2026 月度记忆轨迹',
      dark: false,
      ambient: 'radial-gradient(circle at 50% 30%, #6b96e0 0%, #243659 72%, #0c1324 100%)',
      html() {
        const months = [
          { m: '1月', x: 46, txt: '白译与 Loop AI', r: 29 },
          { m: '2月', x: 54, txt: '新春团聚 43 笔', r: 6 },
          { m: '3月', x: 64, txt: '春天的雪 · 10 天活跃', r: 29 },
          { m: '4月', x: 56, txt: 'Loop 官网 78 天', r: 4 },
          { m: '5月', x: 50, txt: '唯一私密视频', r: 1 },
          { m: '6月', x: 38, txt: '深夜 23:56 留存消息', r: 16 },
          { m: '7月', x: 30, txt: '收藏峰值 5 篇', r: 3 },
          { m: '8月', x: 36, txt: '助手连亮 10 天', r: 16 },
          { m: '9月', x: 56, txt: '支出峰值 ¥8,640', r: 2 },
          { m: '10月', x: 42, txt: '全月 9 个周末在线', r: 16 },
          { m: '11月', x: 52, txt: '全年最多 46 笔', r: 5 },
          { m: '12月', x: 44, txt: '再见雪与一碗汤', r: 1 },
        ];
        return `
          <canvas class="bg-cv" id="cvSnowSlope"></canvas>
          <svg class="slope-trail-svg" viewBox="0 0 400 840" preserveAspectRatio="none" fill="none">
            <path d="M220 90 C 310 175, 330 275, 250 365 C 165 445, 115 510, 210 585 C 295 645, 210 700, 70 760"
                  stroke="rgba(255,255,255,0.68)" stroke-width="58" stroke-linecap="round" filter="blur(14px)"/>
          </svg>
          <div class="slope-head">
            <h2>2026 月度记忆轨迹</h2>
            <p>* 依据全年 12 个月活跃、消费与家人群记录绘制</p>
          </div>
          <div class="slope-rows">
            ${months.map((it) => `
              <div class="slope-row">
                <span class="slope-m">${it.m}</span>
                <div class="slope-pin" style="left:${it.x}%">
                  <span class="txt">${it.txt}</span>
                  ${av(it.r, 24)}
                </div>
              </div>
            `).join('')}
          </div>
          <div class="slope-foot">
            <div class="big-m">3月</div>
            <div class="ttl">是最具灵感的月份</div>
            <p>你把许多闪光的日子<br>交给了家人与对话框</p>
          </div>
        `;
      },
      enter(el, ctx) {
        FX.particles(ctx, el.querySelector('#cvSnowSlope'), {
          count: 26, types: ['dot', 'snow'], colors: ['#ffffff', '#e8f1ff'], dir: 'down', size: [2, 5], speed: [10, 24], alpha: [0.4, 0.85]
        });
        ctx.tl()
          .from(el.querySelectorAll('.slope-pin'), { x: -24, opacity: 0, stagger: 0.045, duration: 0.48, ease: 'power2.out' })
          .from(el.querySelector('.slope-foot'), { y: 16, opacity: 0, duration: 0.6 }, 0.45);
      }
    },

    /* ----------------------------------------------------------
       14 · TIME-OF-DAY FLOWER SCATTER
       ---------------------------------------------------------- */
    {
      id: 'time',
      title: '2026 最爱活跃时段',
      dark: false,
      ambient: 'radial-gradient(circle at 50% 20%, #d9723b 0%, #592e1a 72%, #1c0f09 100%)',
      html() {
        return `
          <div style="font-size:12px;font-weight:800;color:rgba(67,34,16,0.78);margin-bottom:6px">2026 最爱活跃时段 · 91 笔消费时间戳</div>
          <div class="time-axis">
            <span>00:00</span><span>06:00</span><span>12:00</span><span>18:00</span><span>24:00</span>
          </div>
          <div class="time-cv-wrap"><canvas id="cvFlowers"></canvas></div>
          <div class="time-foot">
            <h2>你最爱 <em>清晨与归途</em></h2>
            <div class="sub">07:39—09:39 是晨间高频时段 · 19:00—21:00 是晚间归途峰</div>
            <p>每一朵绽放的小白花，都是 7—9 月的真实时间戳<br>最晚的一笔，停在 8 月 28 日 23:40</p>
          </div>
        `;
      },
      enter(el, ctx) {
        const cv = el.querySelector('#cvFlowers');
        const { g, w, h } = FX.canvas(cv);
        const list = D.RAW.payList || [];
        const pts = list.map((it, idx) => {
          const [hh, mm] = it[1].split(':').map(Number);
          const hr = hh + mm / 60;
          const x = (hr / 24) * (w - 24) + 12;
          const y = ((idx + 0.5) / Math.max(1, list.length)) * (h - 24) + 12;
          const amt = it[2];
          const r = amt > 500 ? 7.2 : amt > 50 ? 5.2 : 4.0;
          return { x, y, r, amt, isMorning: hr >= 7 && hr <= 10, delay: idx * 0.011 };
        });
        let T = 0;
        ctx.loop((t, dt) => {
          T += Math.min(dt, 0.05);
          g.clearRect(0, 0, w, h);
          g.strokeStyle = 'rgba(255, 255, 255, 0.25)'; g.lineWidth = 1;
          for (let i = 0; i < 38; i++) {
            const sx = (i / 38) * w + 5;
            g.beginPath(); g.moveTo(sx, h); g.lineTo(sx + Math.sin(T + i) * 3, h - 42 - (i % 5) * 14); g.stroke();
          }
          pts.forEach((p) => {
            const prog = Math.min(1, Math.max(0, (T - p.delay) * 2.4));
            if (prog <= 0) return;
            const sc = prog * (1 + Math.sin(T * 2 + p.x) * 0.05);
            g.strokeStyle = 'rgba(255,255,255,0.32)'; g.lineWidth = 1;
            g.beginPath(); g.moveTo(p.x, p.y + 18); g.lineTo(p.x, p.y); g.stroke();
            g.save(); g.translate(p.x, p.y); g.scale(sc, sc);
            g.fillStyle = '#ffffff'; g.shadowColor = 'rgba(255,255,255,0.75)'; g.shadowBlur = p.amt > 500 ? 10 : 4;
            for (let k = 0; k < 5; k++) { const a = (k * 6.28) / 5; g.beginPath(); g.arc(Math.cos(a) * p.r * 0.72, Math.sin(a) * p.r * 0.72, p.r * 0.52, 0, 6.28); g.fill(); }
            g.fillStyle = p.isMorning ? '#f59e0b' : (p.amt > 500 ? '#ef4444' : '#34d399');
            g.beginPath(); g.arc(0, 0, p.r * 0.42, 0, 6.28); g.fill();
            g.restore();
          });
        });
      }
    },

    /* ----------------------------------------------------------
       15 · KOI POND — 林记蒸包铺
       ---------------------------------------------------------- */
    {
      id: 'koi',
      title: '2026 反复打卡',
      dark: false,
      ambient: 'radial-gradient(circle at 50% 40%, #2a63c9 0%, #132c61 72%, #08122b 100%)',
      html() {
        return `
          <canvas class="bg-cv" id="cvPond"></canvas>
          <div class="koi-ed-top">
            <div class="l1">2026 反复打卡 ∞ · 8月8日与9日 09:25 连分都没变</div>
            <div class="l2">7 至 9 月你连续打卡了 <em>${D.summary.breakfastDays}</em> 天</div>
            <div class="l3">《<span data-real="${D.summary.breakfastName}" data-mask="清晨早餐铺">${D.summary.breakfastName}</span>》</div>
            <div class="l4">共 ¥${D.summary.breakfastTotal.toFixed(2)} · 占三季度笔数 23.1%，仅占金额 0.44%</div>
          </div>
          <div class="koi-open-space no-swipe" id="koiTapArea" title="轻点水面"></div>
          <div class="koi-ed-bot">
            <div class="koi-stamp-sq"><b>09:25</b><span>¥3.00</span></div>
            <p>那些舍不得停下的清晨里<br>或许藏着刚刚好的自在</p>
          </div>
        `;
      },
      mount(el) {
        el.querySelector('#koiTapArea').addEventListener('click', (e) => {
          const r = el.getBoundingClientRect();
          FX.burst(el, e.clientX - r.left, e.clientY - r.top, ['#ffffff', '#bae6fd', '#fde047']);
          if (window.BGM) window.BGM.chime(783.99);
        });
      },
      enter(el, ctx) {
        FX.pond(ctx, el.querySelector('#cvPond'));
        ctx.tl()
          .from(el.querySelector('.koi-ed-top').children, { y: 12, opacity: 0, stagger: 0.08, duration: 0.6, ease: 'power2.out' })
          .from(el.querySelector('.koi-ed-bot'), { y: 14, opacity: 0, duration: 0.6 }, 0.35);
      }
    },

    /* ----------------------------------------------------------
       16 · MONTHLY 3D IRIDESCENT DISCS
       ---------------------------------------------------------- */
    {
      id: 'pay',
      title: '2026 月度支出时光碟',
      dark: false,
      ambient: 'radial-gradient(circle at 50% 30%, #3a54e8 0%, #1a2466 70%, #090d26 100%)',
      html() {
        const maxVal = Math.max(...D.monthlyPay.map((x) => x.total));
        const fmtTot = `¥${D.summary.payTotal.toLocaleString('zh-CN', { minimumFractionDigits: 2 })}`;
        const fmtSpd = `¥${D.summary.paySpend.toLocaleString('zh-CN', { minimumFractionDigits: 2 })}`;
        return `
          <div class="pay-head">
            <div>
              <h3>你的 2026 月度支出时光轴</h3>
              <div class="sub">点击任意月份碟片切换洞察</div>
            </div>
            <div class="pay-total-badge">
              <div class="v" data-real="${fmtTot}" data-mask="¥4*,***.**">${fmtTot}</div>
              <div class="c">全年 ${D.summary.payCount} 笔 · 消费 ${fmtSpd}</div>
            </div>
          </div>
          <div class="disc-stack no-swipe" id="discStack">
            <div class="disc-pole"></div>
            ${D.monthlyPay.map((mo, i) => {
              const pct = 38 + Math.round((mo.total / maxVal) * 56);
              const shift = Math.round(Math.sin(i * 0.7) * 16);
              return `
                <button class="disc-row ${mo.m === 9 ? 'active' : ''}" data-m="${i}">
                  <div class="disc-ring" style="width:${pct}%;margin-left:${shift}px">
                    <span class="dm">${mo.m}月</span>
                    <span class="dv" data-real="¥${mo.total.toLocaleString('zh-CN', { minimumFractionDigits: 0, maximumFractionDigits: 0 })}" data-mask="${mo.cnt}笔">¥${mo.total.toLocaleString('zh-CN', { minimumFractionDigits: 0, maximumFractionDigits: 0 })}</span>
                  </div>
                </button>
              `;
            }).join('')}
          </div>
          <div class="pay-ed-foot">
            <div class="big" id="pdTitle">9 月支出最高 <em>¥8,640.20</em>（占全年 17.8%）</div>
            <div class="sub" id="pdDesc">8—9月单笔中位数 ¥${D.summary.augSepMedian.toFixed(2)}，前6笔占 ${D.summary.augSepTop6Pct}% · 11月 46 笔最多</div>
          </div>
        `;
      },
      mount(el) {
        const rows = el.querySelectorAll('.disc-row');
        const tEl = el.querySelector('#pdTitle');
        const dEl = el.querySelector('#pdDesc');
        rows.forEach((r) => {
          r.addEventListener('click', () => {
            rows.forEach((x) => x.classList.remove('active'));
            r.classList.add('active');
            const mo = D.monthlyPay[Number(r.dataset.m)];
            const masked = document.body.classList.contains('privacy-on');
            const amt = masked ? '¥*,***' : `¥${mo.total.toLocaleString('zh-CN', { minimumFractionDigits: 2 })}`;
            tEl.innerHTML = `${mo.m} 月支出 <em>${amt}</em>（${mo.cnt} 笔）`;
            const extra = mo.transfer ? `含转账 ¥${mo.transfer.toLocaleString()}` : (mo.red ? `含红包 ¥${mo.red}` : mo.note);
            dEl.textContent = masked ? `${mo.note} · 8—9月单笔中位数仅 ¥${D.summary.augSepMedian.toFixed(2)}` : `${extra} · 8—9月小额日常居多`;
            if (window.BGM) window.BGM.chime(440 + mo.m * 32);
          });
        });
      },
      enter(el, ctx) {
        ctx.tl().from(el.querySelectorAll('.disc-row'), { scaleX: 0.25, opacity: 0, y: -10, stagger: 0.05, duration: 0.55, ease: 'back.out(1.4)' });
      }
    },

    /* ----------------------------------------------------------
       17 · 10-ROW ALBUM WALL (ALL 50 AVATARS)
       ---------------------------------------------------------- */
    {
      id: 'wall',
      title: '2026 微信记忆唱片墙',
      dark: true,
      ambient: 'radial-gradient(circle at 50% 25%, #202430 0%, #0a0b0f 70%, #040406 100%)',
      html() {
        const shelves = [
          { lbl: '01-05', c: 'linear-gradient(90deg,#ef4444,#fca5a5)', txt: '#ef4444', start: 1 },
          { lbl: '06-10', c: 'linear-gradient(90deg,#3b82f6,#93c5fd)', txt: '#3b82f6', start: 6 },
          { lbl: '11-15', c: 'linear-gradient(90deg,#84cc16,#bef264)', txt: '#84cc16', start: 11 },
          { lbl: '16-20', c: 'linear-gradient(90deg,#f59e0b,#fde68a)', txt: '#f59e0b', start: 16 },
          { lbl: '21-25', c: 'linear-gradient(90deg,#f43f5e,#fda4af)', txt: '#f43f5e', start: 21 },
          { lbl: '26-30', c: 'linear-gradient(90deg,#60a5fa,#a5b4fc)', txt: '#60a5fa', start: 26 },
          { lbl: '31-35', c: 'linear-gradient(90deg,#a3e635,#6ee7b7)', txt: '#a3e635', start: 31 },
          { lbl: '36-40', c: 'linear-gradient(90deg,#f472b6,#fbcfe8)', txt: '#f472b6', start: 36 },
          { lbl: '41-45', c: 'linear-gradient(90deg,#fb923c,#fed7aa)', txt: '#fb923c', start: 41 },
          { lbl: '46-50', c: 'linear-gradient(90deg,#ef4444,#f87171)', txt: '#ef4444', start: 46 },
        ];
        const sleeves = [
          'linear-gradient(145deg,#e5e0d8,#c8c2b8)',
          'linear-gradient(145deg,#1d4ed8,#0ea5e9)',
          'linear-gradient(145deg,#f8fafc,#e2e8f0)',
          'linear-gradient(145deg,#1f2937,#0f172a)',
          'linear-gradient(145deg,#b45309,#f59e0b)',
          'linear-gradient(145deg,#0f766e,#2dd4bf)',
          'linear-gradient(145deg,#4c1d95,#8b5cf6)',
          'linear-gradient(145deg,#9f1239,#f43f5e)',
          'linear-gradient(145deg,#334155,#64748b)',
          'linear-gradient(145deg,#1e3a8a,#3b82f6)',
          'linear-gradient(145deg,#f5d0fe,#c084fc)',
          'linear-gradient(145deg,#fef08a,#facc15)',
        ];
        const first = (D.RAW.top && D.RAW.top[0]) || { n: '老妈', v: 1.3, u: 'GB' };
        return `
          <div class="wall-head">
            <h2>2026 微信记忆唱片墙</h2>
            <p>* 数据取自本机留存 TOP 50 会话 · 轻点任意唱片查看</p>
          </div>
          <div class="wall-shelves no-swipe" id="wallShelves">
            ${shelves.map((sh, rowIdx) => `
              <div class="shelf-row" style="--shelf-c:${sh.c};--shelf-txt:${sh.txt}">
                <span class="shelf-lbl">${sh.lbl}</span>
                <div class="shelf-albums">
                  ${[0, 1, 2, 3, 4].map((k) => {
                    const rk = sh.start + k;
                    const slv = sleeves[(rowIdx * 5 + k * 3) % sleeves.length];
                    return `
                      <button class="mini-album" data-r="${rk}" style="--slv-bg:${slv}" aria-label="#${rk}">
                        <span class="wx-av"><img src="${D.avatarUrl(rk)}" alt=""></span>
                      </button>
                    `;
                  }).join('')}
                </div>
              </div>
            `).join('')}
          </div>
          <div class="wall-foot">
            <span class="wall-toast" id="wallToast">#1 ${first.n} · ${first.v} ${first.u}</span>
            <span style="text-align:right">这里收藏着<br>越来越多关于你的故事</span>
          </div>
        `;
      },
      mount(el) {
        const toast = el.querySelector('#wallToast');
        el.querySelector('#wallShelves').addEventListener('click', (e) => {
          const btn = e.target.closest('.mini-album');
          if (!btn) return;
          const rk = Number(btn.dataset.r);
          const item = (D.RAW.top || []).find((x) => x.r === rk);
          if (!item) return;
          const masked = document.body.classList.contains('privacy-on');
          const name = masked ? `高频会话 #${rk}` : item.n;
          toast.textContent = `#${rk} ${name} · ${item.v} ${item.u}`;
          if (window.BGM) window.BGM.chime(500 + (rk % 12) * 30);
        });
      },
      enter(el, ctx) {
        ctx.tl().from(el.querySelectorAll('.shelf-row'), {
          x: -24, opacity: 0, stagger: 0.045, duration: 0.45, ease: 'power3.out'
        });
      }
    },

    /* ----------------------------------------------------------
       18 · BRIGHT RAINBOW COLUMNS TOP 10
       ---------------------------------------------------------- */
    {
      id: 'top10',
      title: '2026 最长情对话 Top 10',
      dark: false,
      ambient: 'radial-gradient(circle at 50% 25%, #5b9e88 0%, #243640 72%, #0e1419 100%)',
      html() {
        const colGrads = [
          'linear-gradient(180deg, #effde2 0%, #6fe39c 100%)',
          'linear-gradient(180deg, #fffce0 0%, #ffd84a 100%)',
          'linear-gradient(180deg, #ffe9f8 0%, #f58be8 100%)',
          'linear-gradient(180deg, #e3f5ff 0%, #58b4ff 100%)',
          'linear-gradient(180deg, #fff1e5 0%, #ffa973 100%)',
          'linear-gradient(180deg, #57c5e8 0%, #d4f4ff 100%)',
          'linear-gradient(180deg, #ffe299 0%, #fff7e2 100%)',
          'linear-gradient(180deg, #ff7e47 0%, #ffe6d6 100%)',
          'linear-gradient(180deg, #7be0b5 0%, #ffe2ec 100%)',
          'linear-gradient(180deg, #a796e8 0%, #ede9ff 100%)',
        ];
        const first = D.top10[0] || { r: 1, n: '老妈', note: '' };
        return `
          <div class="t10-bright-head">
            <h2>你的 2026 最长情对话</h2>
            <span>不限时间留存 · 点击查看</span>
          </div>
          <div class="t10-col-grid no-swipe" id="t10Cols">
            ${D.top10.map((it, idx) => `
              <button class="t10-col" data-r="${it.r}" style="background:${colGrads[idx]}">
                <span class="rk">#${it.r}</span>
                ${av(it.r, 40)}
                <span class="vname" data-real="${it.n}" data-mask="${it.masked}">${it.n}</span>
                <span class="sz">${it.v}<small>${it.u}</small></span>
              </button>
            `).join('')}
          </div>
          <div class="t10-note-bar" id="t10NoteBar">#${first.r} ${first.n} · ${first.note}</div>
        `;
      },
      mount(el) {
        const bar = el.querySelector('#t10NoteBar');
        el.querySelector('#t10Cols').addEventListener('click', (e) => {
          const col = e.target.closest('.t10-col');
          if (!col) return;
          const it = D.top10.find((x) => x.r === Number(col.dataset.r));
          if (!it) return;
          const masked = document.body.classList.contains('privacy-on');
          bar.textContent = `#${it.r} ${masked ? it.masked : it.n} · ${it.note}`;
          if (window.BGM) window.BGM.chime(500 + it.r * 34);
        });
      },
      enter(el, ctx) {
        ctx.tl().from(el.querySelectorAll('.t10-col'), {
          y: 26, opacity: 0, stagger: 0.045, duration: 0.5, ease: 'power3.out'
        });
      }
    },

    /* ----------------------------------------------------------
       19 · 4-QUADRANT PERSONALITY (Crisp Circular Nodes)
       ---------------------------------------------------------- */
    {
      id: 'mbti',
      title: '你的 2026 微信人格',
      dark: true,
      ambient: 'radial-gradient(circle at 50% 80%, #806110 0%, #1c1810 68%, #090806 100%)',
      html() {
        const coords = [
          [18, 20, 4], [32, 16, 5], [24, 34, 8], [14, 38, 18], [38, 28, 35], [40, 40, 49],
          [68, 20, 16], [78, 30, 31], [60, 34, 37], [82, 16, 45], [58, 18, 26], [72, 40, 46],
          [20, 66, 1], [34, 72, 6], [16, 80, 29], [28, 58, 11], [40, 82, 2], [24, 84, 7],
          [64, 62, 3], [78, 68, 23], [68, 80, 27], [84, 78, 30], [58, 74, 21], [74, 58, 48],
        ];
        return `
          <div class="mbti-head">
            <h2>你的 2026 微信人格</h2>
            <p>依据本机 Top 50 对话按「创造 vs 烟火」「联结 vs 独处」分布</p>
          </div>
          <div class="quad-map">
            <div class="quad-glow"></div>
            <span class="ax-lbl t">创造</span>
            <span class="ax-lbl b">烟火</span>
            <span class="ax-lbl l">联结</span>
            <span class="ax-lbl r">独处</span>
            ${coords.map(([x, y, r]) => av(r, 26, 'q-node dark-ring', `left:calc(${x}% - 13px);top:calc(${y}% - 13px)`)).join('')}
          </div>
          <div class="mbti-reveal">
            <div class="mbti-code">INTP</div>
            <div class="mbti-title">温柔的实用造物主</div>
            <div class="mbti-desc">
              先从自己觉得不方便的那一刻开始创造<br>
              在文件传输助手里打磨灵感，在家人群里分享雪与汤
            </div>
          </div>
        `;
      },
      enter(el, ctx) {
        ctx.tl()
          .from(el.querySelectorAll('.q-node'), { scale: 0, opacity: 0, stagger: 0.025, duration: 0.45, ease: 'back.out(1.6)' })
          .from(el.querySelector('.mbti-reveal'), { y: 24, opacity: 0, duration: 0.7, ease: 'power3.out' }, 0.4);
      }
    },

    /* ----------------------------------------------------------
       20 · FINAL HOLOGRAPHIC PRISM POSTER
       ---------------------------------------------------------- */
    {
      id: 'poster',
      title: '2026 终章流光海报',
      dark: false,
      hideHint: true,
      ambient: 'radial-gradient(circle at 50% 30%, #2b3a78 0%, #131830 70%, #070a14 100%)',
      html() {
        const themes = [
          { id: 0, name: '2025 幻彩光栅版', col: 'linear-gradient(135deg,#38bdf8,#a78bfa,#34d399)' },
          { id: 1, name: '2026 珍珠晨曦版', col: 'linear-gradient(135deg,#fde68a,#a7f3d0,#bfdbfe)' },
          { id: 2, name: '星际深空版', col: 'linear-gradient(135deg,#1d4ed8,#7c3aed)' },
          { id: 3, name: '暮光霓虹版', col: 'linear-gradient(135deg,#fb923c,#ec4899)' },
        ];
        const orbitNodes = [
          { r: 1, l: '44%', t: '2%', s: 44 },
          { r: 2, l: '80%', t: '24%', s: 38 },
          { r: 16, l: '78%', t: '66%', s: 40 },
          { r: 29, l: '44%', t: '82%', s: 40 },
          { r: 6, l: '10%', t: '64%', s: 38 },
          { r: 3, l: '10%', t: '24%', s: 38 },
        ];
        const first = (D.RAW.top && D.RAW.top[0]) || { n: '老妈', v: 1.3, u: 'GB' };
        const roundSpend = Math.round(D.summary.payTotal).toLocaleString('zh-CN');
        return `
          <div class="poster-scroll">
            <div class="holo-card th-0" id="posterCard">
              <div class="holo-grating"></div>
              <div class="holo-inner">
                <div class="holo-top">
                  <span class="u">WECHAT WRAPPED · 363 DAYS</span>
                  <span class="yr">2026</span>
                </div>

                <div class="holo-orbit-stage">
                  <div class="orbit-ring r1"></div>
                  <div class="orbit-ring r2"></div>
                  <div class="orbit-ring r3"></div>

                  <div class="orbit-center-copy">
                    <div class="sm">总有一段对话，是为了此刻</div>
                    <div class="calli">因为认真生活</div>
                    <span class="kw">关键词 · 守望 × 创造</span>
                  </div>

                  ${orbitNodes.map((o) => av(o.r, o.s, 'orbit-av', `left:${o.l};top:${o.t}`)).join('')}
                </div>

                <div class="holo-tags">
                  <span class="holo-tag" data-real="NO.1 ${first.n} · ${first.v} ${first.u}" data-mask="NO.1 亲密家人 · ${first.v} ${first.u}">NO.1 ${first.n} · ${first.v} ${first.u}</span>
                  <span class="holo-tag">助手连续 21 周</span>
                  <span class="holo-tag" data-real="${D.summary.breakfastName} ${D.summary.breakfastDays} 天" data-mask="早点铺 ${D.summary.breakfastDays} 天">${D.summary.breakfastName} ${D.summary.breakfastDays} 天</span>
                  <span class="holo-tag">晴雨微澜</span>
                </div>
              </div>

              <div class="holo-kpis">
                <div class="hk"><div class="l">年度支出</div><div class="v" data-real="${roundSpend}" data-mask="${D.summary.payCount}笔">${roundSpend}<small>元</small></div></div>
                <div class="hk"><div class="l">活跃日</div><div class="v">${D.summary.activeDaysAny}<small>天</small></div></div>
                <div class="hk"><div class="l">留存空间</div><div class="v">${D.summary.storageTotalGB}<small>G</small></div></div>
                <div class="hk"><div class="l">微信人格</div><div class="v">INTP</div></div>
              </div>
            </div>

            <div class="poster-actions no-swipe">
              <div class="theme-row">
                <span style="font-size:11.5px;font-weight:700;color:#475569" id="themeLbl">年度终章 · 2025 幻彩光栅版</span>
                <div class="theme-dots" id="themeDots">
                  ${themes.map((t, i) => `<button class="theme-dot ${i === 0 ? 'active' : ''}" data-t="${i}" data-name="${t.name}" style="background:${t.col}" aria-label="${t.name}"></button>`).join('')}
                </div>
              </div>
              <div class="btn-row">
                <button class="btn-primary" id="savePosterBtn">
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
                  保存海报图片
                </button>
                <button class="btn-ghost" id="posterPrivacyBtn">隐私脱敏</button>
                <button class="btn-ghost" id="replayBtn">再看一遍</button>
              </div>
            </div>

            <div class="poster-footnote">
              基于 2026-12-29 本地快照（363 天）纯离线渲染。<br>
              公开分享前可点击「隐私脱敏」一键隐藏姓名与具体账目。
            </div>
          </div>
        `;
      },
      mount(el, eng) {
        const card = el.querySelector('#posterCard');
        const lbl = el.querySelector('#themeLbl');
        el.querySelector('#themeDots').addEventListener('click', (e) => {
          const b = e.target.closest('.theme-dot');
          if (!b) return;
          el.querySelectorAll('.theme-dot').forEach((x) => x.classList.remove('active'));
          b.classList.add('active');
          card.className = `holo-card th-${b.dataset.t}`;
          lbl.textContent = `年度终章 · ${b.dataset.name}`;
          if (window.BGM) window.BGM.chime(660);
        });
        el.querySelector('#posterPrivacyBtn').addEventListener('click', (e) => {
          const on = eng.togglePrivacy();
          e.currentTarget.textContent = on ? '已脱敏 ✓' : '隐私脱敏';
        });
        el.querySelector('#replayBtn').addEventListener('click', () => eng.go(0));
        el.querySelector('#savePosterBtn').addEventListener('click', async (e) => {
          const btn = e.currentTarget;
          const prev = btn.innerHTML;
          btn.textContent = '生成高清海报中...';
          btn.disabled = true;
          try {
            if (window.htmlToImage) {
              const url = await window.htmlToImage.toPng(card, { pixelRatio: 3, cacheBust: true });
              const a = document.createElement('a');
              a.href = url;
              a.download = `2026微信年度报告_${eng.state.privacy ? '脱敏版' : '幻彩珍藏版'}.png`;
              a.click();
              btn.textContent = '已保存 PNG ✓';
            } else { window.print(); btn.innerHTML = prev; }
          } catch (err) {
            console.error(err);
            btn.textContent = '保存失败，请截屏保存';
          }
          setTimeout(() => { btn.innerHTML = prev; btn.disabled = false; }, 1800);
        });
      },
      enter(el, ctx) {
        ctx.tl()
          .from(el.querySelector('#posterCard'), { y: 24, scale: 0.95, opacity: 0, duration: 0.7, ease: 'power3.out' })
          .from(el.querySelectorAll('.orbit-av'), { scale: 0, opacity: 0, stagger: 0.06, duration: 0.55, ease: 'back.out(1.6)' }, 0.16);
      }
    },
  ];

  window.SCENES = SCENES;
})();
