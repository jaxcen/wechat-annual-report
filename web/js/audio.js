/* ==========================================================
   AUDIO — Gentle procedural Web Audio ambient soundtrack
   (Warm Rhodes-like pentatonic arpeggio + airy pad + UI chime)
   ========================================================== */
(function () {
  let ac = null, master = null, muted = false, playing = false, timer = null, step = 0;

  // C major 9 / F major 7 / Am9 / G6 dreamy nostalgic progression
  const chords = [
    [261.63, 329.63, 392.00, 493.88, 587.33],
    [220.00, 261.63, 329.63, 392.00, 493.88],
    [174.61, 220.00, 261.63, 329.63, 392.00],
    [196.00, 246.94, 293.66, 392.00, 440.00],
  ];
  const melody = [523.25, 659.25, 587.33, 493.88, 523.25, 783.99, 659.25, 587.33, 440.00, 523.25, 587.33, 659.25, 392.00, 493.88, 587.33, 523.25];

  function init() {
    if (ac) return;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    ac = new AC();
    master = ac.createGain();
    master.gain.value = 0.22;
    master.connect(ac.destination);
  }

  function note(freq, dur, vol, type = 'sine', delay = 0) {
    if (!ac || muted) return;
    const now = ac.currentTime + delay;
    const osc = ac.createOscillator();
    const osc2 = ac.createOscillator();
    const gain = ac.createGain();
    const filt = ac.createBiquadFilter();
    filt.type = 'lowpass';
    filt.frequency.setValueAtTime(1400, now);

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    osc2.type = 'triangle';
    osc2.frequency.setValueAtTime(freq * 2, now);

    const g2 = ac.createGain();
    g2.gain.value = 0.12;

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(vol, now + 0.08);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);

    osc.connect(filt);
    osc2.connect(g2);
    g2.connect(filt);
    filt.connect(gain);
    gain.connect(master);

    osc.start(now);
    osc2.start(now);
    osc.stop(now + dur + 0.05);
    osc2.stop(now + dur + 0.05);
  }

  function tick() {
    if (!playing || muted || !ac) return;
    const bar = Math.floor(step / 4) % chords.length;
    const beat = step % 4;
    const ch = chords[bar];

    if (beat === 0) {
      // Soft pad chord
      ch.slice(0, 4).forEach((f, idx) => note(f * 0.5, 4.2, 0.055, 'sine', idx * 0.06));
    }
    // Gentle bell / kalimba arpeggio
    const arp = ch[(beat + bar) % ch.length];
    note(arp, 1.8, 0.065, 'sine', 0);
    if (beat === 2 || beat === 3) {
      const m = melody[step % melody.length];
      note(m, 1.5, 0.05, 'sine', 0.25);
    }
    step++;
  }

  const BGM = {
    start() {
      init();
      if (!ac) return;
      if (ac.state === 'suspended') ac.resume();
      if (playing) return;
      playing = true;
      muted = false;
      tick();
      timer = setInterval(tick, 950);
      this._syncUI();
    },
    toggle() {
      if (!ac) { this.start(); return true; }
      if (ac.state === 'suspended') ac.resume();
      muted = !muted;
      if (master) master.gain.setTargetAtTime(muted ? 0 : 0.22, ac.currentTime, 0.08);
      if (!playing && !muted) {
        playing = true;
        tick();
        timer = setInterval(tick, 950);
      }
      this._syncUI();
      return !muted;
    },
    chime(pitch = 659.25) {
      if (!ac || muted) return;
      note(pitch, 0.45, 0.06, 'sine', 0);
      note(pitch * 1.5, 0.55, 0.035, 'sine', 0.07);
    },
    isOn() { return playing && !muted; },
    _syncUI() {
      const btn = document.getElementById('bgmBtn');
      if (btn) btn.classList.toggle('on', this.isOn());
    }
  };

  window.BGM = BGM;
})();
