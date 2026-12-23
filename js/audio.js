(function (global) {
  'use strict';
  const CN = (global.CN = global.CN || {});
  let ctx = null, muted = false, musicTimer = null, musicOn = false;
  const cd = {};

  try { muted = global.localStorage.getItem('cn_muted') === '1'; } catch (_) {}

  function ac() {
    if (muted) return null;
    const C = global.AudioContext || global.webkitAudioContext;
    if (!C) return null;
    if (!ctx) ctx = new C();
    if (ctx.state === 'suspended') ctx.resume().catch(function () {});
    return ctx;
  }

  function ok(k, ms) {
    const t = Date.now();
    if (cd[k] && t - cd[k] < ms) return false;
    cd[k] = t;
    return true;
  }

  function warmNote(freq, dur, vol, delay) {
    const a = ac();
    if (!a) return;
    const t0 = a.currentTime + (delay || 0);
    const osc = a.createOscillator();
    const filter = a.createBiquadFilter();
    const gain = a.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, t0);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(Math.min(2400, freq * 3.2), t0);
    filter.Q.value = 0.7;

    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.linearRampToValueAtTime(vol || 0.08, t0 + 0.035);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(a.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.05);
  }

  function sleigh(vol, delay) {
    const a = ac();
    if (!a) return;
    const len = Math.floor(a.sampleRate * 0.06);
    const buf = a.createBuffer(1, len, a.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (len * 0.35));

    const src = a.createBufferSource();
    src.buffer = buf;
    const hp = a.createBiquadFilter();
    hp.type = 'bandpass';
    hp.frequency.value = 4200;
    hp.Q.value = 1.6;
    const g = a.createGain();
    const t0 = a.currentTime + (delay || 0);
    g.gain.setValueAtTime(vol || 0.035, t0);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.06);

    src.connect(hp);
    hp.connect(g);
    g.connect(a.destination);
    src.start(t0);
  }

  CN.Audio = {
    isMuted: function () { return muted; },
    toggleMute: function () {
      muted = !muted;
      try { global.localStorage.setItem('cn_muted', muted ? '1' : '0'); } catch (_) {}
      if (muted) this.stopMusic();
      return muted;
    },
    click: function () { if (ok('c', 80)) warmNote(523.25, 0.14, 0.06, 0); },
    pop: function () { if (ok('p', 95)) { warmNote(659.25, 0.16, 0.065, 0); sleigh(0.025, 0.02); } },
    error: function () {
      if (!ok('e', 240)) return;
      warmNote(293.66, 0.24, 0.06, 0);
      warmNote(246.94, 0.3, 0.055, 0.14);
    },
    fanfare: function () {
      if (!ok('f', 320)) return;
      [523.25, 659.25, 783.99, 987.77, 1046.5].forEach(function (n, i) {
        warmNote(n, 0.55, 0.065, i * 0.11);
      });
      sleigh(0.04, 0.08);
      sleigh(0.035, 0.26);
    },
    unlockAct: function () {
      warmNote(440, 0.35, 0.06, 0);
      warmNote(554.37, 0.45, 0.065, 0.12);
      warmNote(659.25, 0.65, 0.07, 0.24);
      sleigh(0.045, 0.15);
    },
    toggleMusic: function () {
      if (musicOn) { this.stopMusic(); return false; }
      if (muted) this.toggleMute();
      musicOn = true;
      const phrase = [
        [392.0, 493.88, 587.33],
        [440.0, 523.25, 659.25],
        [392.0, 493.88, 587.33],
        [349.23, 440.0, 587.33]
      ];
      let step = 0;
      const playBar = function () {
        if (!musicOn || muted) return;
        const chord = phrase[step++ % phrase.length];
        chord.forEach(function (f, i) { warmNote(f, 1.35, 0.028, i * 0.28); });
        sleigh(0.018, 0.85);
      };
      playBar();
      musicTimer = global.setInterval(playBar, 1650);
      return true;
    },
    stopMusic: function () {
      musicOn = false;
      if (musicTimer) { global.clearInterval(musicTimer); musicTimer = null; }
    },
    speak: function (txt, force) {
      if (muted || !force || !('speechSynthesis' in global)) return;
      try {
        global.speechSynthesis.cancel();
        const u = new SpeechSynthesisUtterance(txt);
        u.lang = 'es-MX';
        u.rate = 0.96;
        u.pitch = 0.95;
        global.speechSynthesis.speak(u);
      } catch (_) {}
    }
  };
})(window);
