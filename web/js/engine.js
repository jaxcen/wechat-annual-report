/* ==========================================================
   ENGINE — Slide manager, touch/wheel/keyboard navigation,
   scene lifecycle (RAF + GSAP cleanup), avatar & privacy state
   ========================================================== */
(function () {
  const state = {
    idx: 0,
    busy: false,
    avatarId: 'char_a',
    privacy: false,
    scenes: [],
    mounted: new Map(),
    activeCtx: null,
    consent: true,
    posterTheme: 0,
  };

  const listeners = new Set();
  function emit(type, payload) {
    listeners.forEach((fn) => { try { fn(type, payload); } catch (e) { console.error(e); } });
  }

  function makeCtx(sceneEl) {
    const rafs = [];
    const timers = [];
    const tls = [];
    const cleanups = [];
    let alive = true;

    const ctx = {
      el: sceneEl,
      get alive() { return alive; },
      loop(fn) {
        let last = performance.now();
        let id = 0;
        const step = (now) => {
          if (!alive) return;
          const dt = (now - last) / 1000;
          last = now;
          try { fn(now / 1000, dt); } catch (e) { /* ignore */ }
          id = requestAnimationFrame(step);
        };
        id = requestAnimationFrame(step);
        rafs.push(() => cancelAnimationFrame(id));
      },
      timeout(fn, ms) {
        const id = setTimeout(() => { if (alive) fn(); }, ms);
        timers.push(() => clearTimeout(id));
        return id;
      },
      interval(fn, ms) {
        const id = setInterval(() => { if (alive) fn(); }, ms);
        timers.push(() => clearInterval(id));
        return id;
      },
      tl(vars) {
        const t = gsap.timeline(vars);
        tls.push(t);
        return t;
      },
      onCleanup(fn) { cleanups.push(fn); },
      destroy() {
        alive = false;
        rafs.forEach((f) => f());
        timers.forEach((f) => f());
        tls.forEach((t) => t.kill());
        cleanups.forEach((f) => { try { f(); } catch (e) {} });
        gsap.killTweensOf(sceneEl.querySelectorAll('*'));
      }
    };
    return ctx;
  }

  function avatarSrc() {
    const list = (window.REPORT && window.REPORT.characters) || [];
    const c = list.find((x) => x.id === state.avatarId) || list[0];
    return c ? c.img : '';
  }

  function syncAvatarImages() {
    const src = avatarSrc();
    if (!src) return;
    document.querySelectorAll('img[data-user-avatar]').forEach((img) => { img.src = src; });
  }

  function syncPrivacy() {
    document.body.classList.toggle('privacy-on', state.privacy);
    document.querySelectorAll('[data-real][data-mask]').forEach((el) => {
      el.textContent = state.privacy ? el.getAttribute('data-mask') : el.getAttribute('data-real');
    });
    const pbtn = document.getElementById('privacyBtn');
    if (pbtn) pbtn.classList.toggle('on', state.privacy);
  }

  function renderProgress() {
    const bar = document.getElementById('progressBar');
    if (!bar) return;
    const total = state.scenes.length;
    if (!bar.children.length) {
      bar.innerHTML = state.scenes.map((s, i) => `<button class="seg" data-i="${i}" aria-label="${s.title}"><span></span></button>`).join('');
      bar.addEventListener('click', (e) => {
        const b = e.target.closest('.seg');
        if (b) Engine.go(Number(b.dataset.i));
      });
    }
    Array.from(bar.children).forEach((seg, i) => {
      seg.classList.toggle('done', i < state.idx);
      seg.classList.toggle('curr', i === state.idx);
    });
    const counter = document.getElementById('slideCounter');
    if (counter) counter.textContent = `${String(state.idx + 1).padStart(2, '0')} / ${String(total).padStart(2, '0')}`;
  }

  function renderMenu() {
    const list = document.getElementById('chapterList');
    if (!list) return;
    list.innerHTML = state.scenes.map((s, i) => `
      <button class="chap-item ${i === state.idx ? 'active' : ''}" data-i="${i}">
        <span class="chap-num">${String(i + 1).padStart(2, '0')}</span>
        <span class="chap-title">${s.title}</span>
      </button>
    `).join('');
  }

  // Detect iOS Standalone PWA immediately so CSS 100vh chin-gap fix applies even if display-mode media lags
  if (window.navigator && window.navigator.standalone) {
    document.documentElement.classList.add('ios-standalone');
  }

  function syncBodyBackground(sceneEl) {
    if (!sceneEl) return;
    const cs = getComputedStyle(sceneEl);
    const bgImg = cs.backgroundImage;
    const bgCol = cs.backgroundColor;
    [document.documentElement, document.body].forEach((node) => {
      node.style.backgroundColor = bgCol && bgCol !== 'rgba(0, 0, 0, 0)' ? bgCol : '#ffffff';
      node.style.backgroundImage = bgImg && bgImg !== 'none' ? bgImg : 'none';
      node.style.backgroundRepeat = 'no-repeat';
      node.style.backgroundSize = '100% 100%';
    });
  }

  function updateAmbient(scene, sceneEl) {
    const amb = document.getElementById('desktopAmbient');
    if (amb && scene.ambient) {
      amb.style.background = scene.ambient;
    }
    syncBodyBackground(sceneEl);
    const stage = document.getElementById('phoneStage');
    if (stage) {
      stage.classList.toggle('dark-ui', !!scene.dark);
    }
  }

  function mountScene(i) {
    if (state.mounted.has(i)) return state.mounted.get(i);
    const sc = state.scenes[i];
    const el = document.createElement('section');
    el.className = `scene scene-${sc.id}`;
    el.dataset.idx = i;
    el.innerHTML = sc.html();
    document.getElementById('sceneStack').appendChild(el);
    if (sc.mount) sc.mount(el, Engine);
    state.mounted.set(i, el);
    syncAvatarImages();
    syncPrivacy();
    return el;
  }

  const Engine = {
    state,
    on(fn) { listeners.add(fn); },
    syncBg(sceneEl) { syncBodyBackground(sceneEl); },
    avatarSrc,
    setAvatar(id) {
      state.avatarId = id;
      syncAvatarImages();
      emit('avatar', id);
    },
    togglePrivacy() {
      state.privacy = !state.privacy;
      syncPrivacy();
      emit('privacy', state.privacy);
      return state.privacy;
    },
    init(scenes) {
      state.scenes = scenes;
      renderProgress();
      renderMenu();
      this.go(0, true);
      this._bindInputs();
    },
    next() {
      if (state.idx < state.scenes.length - 1) this.go(state.idx + 1);
    },
    prev() {
      if (state.idx > 0) this.go(state.idx - 1);
    },
    go(nextIdx, instant = false) {
      if (nextIdx < 0 || nextIdx >= state.scenes.length) return;
      if (state.busy && !instant) return;
      if (nextIdx === state.idx && !instant) return;

      const prevIdx = state.idx;
      const dir = nextIdx >= prevIdx ? 1 : -1;
      const prevEl = state.mounted.get(prevIdx);
      const nextEl = mountScene(nextIdx);
      const nextSc = state.scenes[nextIdx];

      if (state.activeCtx) {
        state.activeCtx.destroy();
        state.activeCtx = null;
      }

      state.idx = nextIdx;
      state.busy = !instant;
      renderProgress();
      renderMenu();
      updateAmbient(nextSc, nextEl);
      syncAvatarImages();
      syncPrivacy();

      // Update swipe hint visibility
      const hint = document.getElementById('swipeHint');
      if (hint) {
        const show = !nextSc.hideHint && nextIdx < state.scenes.length - 1;
        hint.classList.toggle('show', show);
      }
      const hud = document.getElementById('topHud');
      if (hud) hud.classList.toggle('minimal', !!nextSc.minimalHud);

      const startNext = () => {
        nextEl.classList.add('active');
        gsap.set(nextEl, { opacity: 1, y: 0, scale: 1, zIndex: 3, pointerEvents: 'auto' });
        const ctx = makeCtx(nextEl);
        state.activeCtx = ctx;
        if (nextSc.enter) nextSc.enter(nextEl, ctx, Engine);
        state.busy = false;
        if (window.BGM && window.BGM.isOn() && !instant) window.BGM.chime(dir > 0 ? 587.33 : 493.88);
        emit('scene', { idx: nextIdx, scene: nextSc });
      };

      if (instant || !prevEl || prevEl === nextEl) {
        if (prevEl && prevEl !== nextEl) {
          prevEl.classList.remove('active');
          gsap.set(prevEl, { opacity: 0, zIndex: 1, pointerEvents: 'none' });
        }
        startNext();
        return;
      }

      // Smooth cinematic transition between scenes (airy Video 2 crossfade + glide)
      nextEl.classList.add('active');
      gsap.set(prevEl, { zIndex: 2, pointerEvents: 'none' });
      gsap.set(nextEl, { zIndex: 4, opacity: 0, y: dir * 32, scale: 0.99, pointerEvents: 'none' });

      const tl = gsap.timeline({
        onComplete: () => {
          prevEl.classList.remove('active');
          gsap.set(prevEl, { opacity: 0, y: 0, scale: 1, zIndex: 1 });
          startNext();
        }
      });
      tl.to(prevEl, { opacity: 0, y: -dir * 26, scale: 0.98, duration: 0.42, ease: 'power2.inOut' }, 0);
      tl.to(nextEl, { opacity: 1, y: 0, scale: 1, duration: 0.52, ease: 'power3.out' }, 0.08);
    },
    _bindInputs() {
      const stage = document.getElementById('phoneStage');
      let sy = 0, sx = 0, st = 0, dragging = false;

      const isInteractiveTarget = (el) => !!el.closest('button, a, input, label, .no-swipe, .h-scroll, .poster-scroll');

      stage.addEventListener('touchstart', (e) => {
        if (e.touches.length !== 1) return;
        const t = e.touches[0];
        sx = t.clientX; sy = t.clientY; st = Date.now(); dragging = true;
      }, { passive: true });

      stage.addEventListener('touchend', (e) => {
        if (!dragging) return;
        dragging = false;
        const sc = state.scenes[state.idx];
        if (sc && sc.lockSwipe) return;
        const t = e.changedTouches[0];
        const dy = t.clientY - sy;
        const dx = t.clientX - sx;
        const dt = Date.now() - st;
        // Allow scrolling inside scrollable final poster if not at edge
        const scrollBox = e.target.closest('.poster-scroll');
        if (scrollBox) {
          if (dy < -55 && scrollBox.scrollTop + scrollBox.clientHeight >= scrollBox.scrollHeight - 8) this.next();
          else if (dy > 55 && scrollBox.scrollTop <= 4) this.prev();
          return;
        }
        if (Math.abs(dy) > 42 && Math.abs(dy) > Math.abs(dx) * 1.25 && dt < 900) {
          if (dy < 0) this.next();
          else this.prev();
        }
      }, { passive: true });

      // Mouse wheel
      let wheelLock = 0;
      window.addEventListener('wheel', (e) => {
        const sc = state.scenes[state.idx];
        if (sc && sc.lockSwipe) return;
        const scrollBox = e.target.closest('.poster-scroll, .chap-drawer');
        if (scrollBox) {
          if (e.deltaY > 0 && scrollBox.scrollTop + scrollBox.clientHeight < scrollBox.scrollHeight - 4) return;
          if (e.deltaY < 0 && scrollBox.scrollTop > 4) return;
        }
        const now = Date.now();
        if (now - wheelLock < 650) return;
        if (Math.abs(e.deltaY) > 22) {
          wheelLock = now;
          if (e.deltaY > 0) this.next();
          else this.prev();
        }
      }, { passive: true });

      // Keyboard
      window.addEventListener('keydown', (e) => {
        const sc = state.scenes[state.idx];
        if (sc && sc.lockSwipe && e.key !== 'Escape') return;
        if (e.key === 'ArrowDown' || e.key === 'PageDown' || e.key === ' ') {
          if (document.activeElement.tagName !== 'BUTTON') { e.preventDefault(); this.next(); }
        } else if (e.key === 'ArrowUp' || e.key === 'PageUp') {
          e.preventDefault(); this.prev();
        }
      });

      // Swipe hint click
      const hint = document.getElementById('swipeHint');
      if (hint) hint.addEventListener('click', () => this.next());

      // Chapter drawer
      const menuBtn = document.getElementById('menuBtn');
      const drawer = document.getElementById('chapDrawer');
      const closeDrawer = () => drawer && drawer.classList.remove('open');
      if (menuBtn && drawer) {
        menuBtn.addEventListener('click', () => drawer.classList.toggle('open'));
        drawer.addEventListener('click', (e) => {
          const item = e.target.closest('.chap-item');
          if (item) { closeDrawer(); this.go(Number(item.dataset.i)); }
          else if (e.target === drawer) closeDrawer();
        });
      }

      // Music button
      const bgmBtn = document.getElementById('bgmBtn');
      if (bgmBtn) bgmBtn.addEventListener('click', () => window.BGM && window.BGM.toggle());

      // Privacy button
      const pbtn = document.getElementById('privacyBtn');
      if (pbtn) pbtn.addEventListener('click', () => this.togglePrivacy());

      // Desktop nav arrows
      const prevBtn = document.getElementById('deskPrev');
      const nextBtn = document.getElementById('deskNext');
      if (prevBtn) prevBtn.addEventListener('click', () => this.prev());
      if (nextBtn) nextBtn.addEventListener('click', () => this.next());
    }
  };

  window.Engine = Engine;
})();
