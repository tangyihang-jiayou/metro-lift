// Original game mix. The score and whinny were generated with Sound.
// The gestures below are short, in-engine foley and interface sounds.
(() => {
  'use strict';

  let ctx, master, noise, streamOut;
  let backing, whinny, trackSource, horseSource;
  let muted = false,
    mode = 'stop',
    streak = 0;
  let lastCoin = -1,
    lastSmash = -1,
    punch = 0;
  let position = 0,
    lastChange = 0,
    rate = 1;
  const local = location.protocol === 'file:';

  // Start fetching on the title screen. A slow connection never blocks play.
  function preload(file) {
    const url = 'assets/audio/' + file;
    if (local) return url;
    return fetch(url)
      .then((response) => (response.ok ? response.arrayBuffer() : null))
      .catch(() => null);
  }
  let score, whinnyFile;
  function prepare() {
    if (!score) score = preload('overtime.mp3');
    if (!whinnyFile) whinnyFile = preload('whinny.mp3');
  }

  async function decode(data, volume, loop) {
    // Local files cannot normally be fetched. Keep the double-click build audible.
    if (local) {
      const el = new Audio(data);
      el.loop = loop;
      el.volume = volume;
      el.preservesPitch = false;
      return el;
    }
    const bytes = await data;
    if (!bytes) return null;
    return ctx.decodeAudioData(bytes).catch(() => null);
  }

  let ready;
  function unlock() {
    prepare();
    if (!ctx) {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!AudioContext) return;
      try {
        ctx = new AudioContext({ latencyHint: 'interactive' });
        master = ctx.createGain();
        master.gain.value = muted ? 0 : 0.83;
        master.connect(ctx.destination);
        noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
        const data = noise.getChannelData(0);
        for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
      } catch {
        ctx = null;
        return;
      }
      const primer = ctx.createBufferSource();
      primer.buffer = ctx.createBuffer(1, 1, ctx.sampleRate);
      primer.connect(master);
      primer.start();
      ready = Promise.all([
        decode(score, 0.55, true).then((clip) => {
          backing = clip;
          syncMusic();
        }),
        decode(whinnyFile, 0.74, false).then((clip) => {
          whinny = clip;
        }),
      ]).catch(() => {});
    }
    if (ctx.state !== 'running') ctx.resume().catch(() => {});
    return ready;
  }

  function stream() {
    if (!ctx?.createMediaStreamDestination) return null;
    if (!streamOut) {
      streamOut = ctx.createMediaStreamDestination();
      master.connect(streamOut);
    }
    return streamOut.stream;
  }

  function setMuted(value) {
    muted = !!value;
    if (master) master.gain.setTargetAtTime(muted ? 0 : 0.83, ctx.currentTime, 0.008);
    syncMusic();
  }

  function music(next) {
    mode = next;
    syncMusic();
  }

  function sample(buffer, volume, loop, offset = 0) {
    const src = ctx.createBufferSource();
    const gain = ctx.createGain();
    src.buffer = buffer;
    src.loop = loop;
    src.connect(gain);
    gain.connect(master);
    gain.gain.setValueAtTime(0, ctx.currentTime);
    gain.gain.linearRampToValueAtTime(volume, ctx.currentTime + 0.011);
    src.start(0, offset);
    return {
      src,
      end() {
        gain.gain.cancelScheduledValues(ctx.currentTime);
        gain.gain.setTargetAtTime(0, ctx.currentTime, 0.01);
        src.stop(ctx.currentTime + 0.055);
      },
    };
  }

  function syncMusic() {
    if (!ctx) return;
    const pause = muted || mode === 'pause' || mode === 'stop';
    // One four-bar loop per stop, accelerated with the runner on boosts.
    const nextRate = mode === 'boost' ? 1.34 : 1;
    if (local) {
      if (pause) whinny?.pause();
      if (!backing) return;
      if (pause) {
        backing.pause();
        if (mode === 'stop') backing.currentTime = 0;
      } else {
        backing.playbackRate = nextRate;
        if (backing.paused) backing.play().catch(() => {});
      }
      return;
    }
    if (pause) {
      horseSource?.end();
      horseSource = null;
    }
    if (!backing) return;
    if (trackSource) {
      position = (position + (ctx.currentTime - lastChange) * rate) % backing.duration;
    }
    lastChange = ctx.currentTime;
    if (pause) {
      trackSource?.end();
      trackSource = null;
      if (mode === 'stop') position = 0;
      return;
    }
    if (!trackSource) trackSource = sample(backing, 0.55, true, position);
    rate = nextRate;
    trackSource.src.playbackRate.setValueAtTime(rate, ctx.currentTime);
  }

  function envelope(source, start, duration, volume, attack) {
    const amp = ctx.createGain();
    amp.gain.setValueAtTime(0, start);
    amp.gain.linearRampToValueAtTime(volume, start + attack);
    amp.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    source.connect(amp);
    amp.connect(master);
  }

  // Frequency glide, with times relative to the audio clock.
  function blip(from, to, duration, volume, delay = 0, type = 'sine', attack = 0.004) {
    const start = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    osc.type = type;
    osc.frequency.setValueAtTime(from, start);
    osc.frequency.exponentialRampToValueAtTime(to, start + duration * 0.82);
    envelope(osc, start, duration, volume, attack);
    osc.start(start);
    osc.stop(start + duration);
  }

  function air(from, to, duration, volume, delay = 0, attack = 0.005) {
    const start = ctx.currentTime + delay;
    const src = ctx.createBufferSource();
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(from, start);
    filter.frequency.exponentialRampToValueAtTime(to, start + duration);
    filter.Q.value = 1.1;
    src.buffer = noise;
    src.connect(filter);
    envelope(filter, start, duration, volume, attack);
    src.start(start, Math.random() * 0.2);
    src.stop(start + duration);
  }

  function hoof(t) {
    air(2400, 510, 0.062, 0.34, t);
    blip(460, 135, 0.071, 0.34, t, 'triangle');
    blip(140, 55, 0.11, 0.28, t + 0.01);
  }

  function bell(freq, t) {
    blip(freq, freq, 0.61, 0.21, t, 'sine', 0.009);
    blip(freq * 2.01, freq * 1.995, 0.22, 0.069, t);
  }

  function play(event) {
    if (muted || !ctx || ctx.state === 'closed') return;
    const now = ctx.currentTime;
    switch (event) {
      case 'ui':
        blip(740, 450, 0.07, 0.19);
        break;
      case 'start':
        lastCoin = -1;
        // Departure buzzer, pneumatic doors and a rapid hoof pickup.
        for (const t of [0, 0.114]) blip(1065, 1055, 0.123, 0.14, t, 'triangle');
        air(450, 2700, 0.49, 0.26, 0.077, 0.07);
        [0.19, 0.27, 0.408].forEach(hoof);
        break;
      case 'jump':
        hoof(0);
        blip(195, 790, 0.214, 0.31, 0.018, 'triangle', 0.021);
        air(560, 3850, 0.19, 0.2);
        break;
      case 'double':
        air(1200, 5700, 0.29, 0.24);
        blip(455, 1370, 0.215, 0.27, 0, 'triangle', 0.019);
        blip(780, 1880, 0.21, 0.062, 0.043);
        break;
      case 'land':
        air(1300, 285, 0.13, 0.2);
        blip(145, 55, 0.108, 0.22);
        break;
      case 'coin': {
        if (now - lastCoin < 0.039) return;
        streak = now - lastCoin < 0.55 ? Math.min(streak + 1, 5) : 0;
        lastCoin = now;
        const freq = 1040 * (1 + streak * 0.075);
        blip(freq, freq * 1.07, 0.103, 0.135);
        blip(freq * 1.47, freq * 1.49, 0.16, 0.092, 0.037);
        break;
      }
      case 'hit':
        air(3400, 100, 0.29, 0.54);
        blip(203, 43, 0.31, 0.48);
        for (const t of [0.015, 0.122]) blip(164, 92, 0.203, 0.095, t, 'sawtooth');
        break;
      case 'boost':
        blip(240, 42, 0.32, 0.42);
        air(210, 4200, 0.76, 0.4, 0, 0.19);
        if (whinny && local) {
          whinny.currentTime = 0;
          whinny.play().catch(() => {});
        } else if (whinny) {
          horseSource?.end();
          horseSource = sample(whinny, 0.74, false);
        }
        break;
      case 'smash':
        if (now - lastSmash < 0.067) return;
        lastSmash = now;
        air(4300, 390, 0.22, 0.47);
        blip(185, 46, 0.212, 0.44);
        air(4900, 1780, 0.19, 0.17, 0.071);
        blip(780, 122, 0.164, 0.15, 0.04, 'triangle');
        break;
      case 'station':
        bell(860, 0);
        bell(645, 0.148);
        break;
      case 'boss':
        punch = 0;
        // Metal gate slamming shut, then a brief warning buzzer.
        air(3300, 270, 0.36, 0.5);
        blip(195, 41, 0.39, 0.45);
        for (const t of [0.036, 0.184]) blip(322, 282, 0.182, 0.145, t, 'sawtooth');
        break;
      case 'punch': {
        const tension = 1 + Math.min(12, punch++) * 0.075;
        air(2900, 610, 0.111, 0.44);
        blip(245 * tension, 124 * tension, 0.097, 0.34, 0, 'triangle');
        blip(151, 51, 0.14, 0.34);
        break;
      }
      case 'ticket':
        // Thermal printer and ticket cutter.
        for (let n = 0; n < 5; n++) {
          air(3100, 920, 0.089, 0.138, n * 0.041);
          blip(520, 460, 0.06, 0.053, n * 0.041, 'triangle');
        }
        hoof(0.235);
        break;
      case 'end':
        // Brake squeal falling into a deflating cartoon horn.
        air(4500, 580, 0.56, 0.24);
        blip(1150, 235, 0.38, 0.085, 0, 'triangle', 0.046);
        blip(293, 71, 0.84, 0.14, 0.145, 'sawtooth', 0.089);
        blip(282, 68, 0.882, 0.29, 0.139, 'triangle', 0.089);
        break;
      case 'win':
        bell(685, 0);
        bell(1025, 0.167);
        [0.11, 0.29, 0.39, 0.54, 0.69].forEach((t, i) => {
          air(4600, 1180, 0.24, 0.22, t);
          blip(1100 + i * 185, 2388, 0.27, 0.084, t + 0.019);
        });
        break;
    }
  }

  window.SFX = { prepare, unlock, setMuted, play, music, stream };
})();
