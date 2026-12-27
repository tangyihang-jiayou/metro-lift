// The cab is 200 units high. Its tow eye at (90, 152) stays still while the crowd bounces.
(() => {
  'use strict';
  const ink = '#0b1024',
    white = '#fffef2',
    skin = '#ffcb97',
    blush = '#ff835f';
  const wind = 'M22 33 Q22 22 33 22 Q79 20 107 32 Q114 35 114 46 L117 86 Q117 92 110 92 L28 84 Q21 84 21 76 Z';
  const tile = 310;
  function art(g) {
    const paint = (p, f, s, w = 2) => {
      if (f) {
        g.fillStyle = f;
        g.fill(p);
      }
      if (s) {
        g.strokeStyle = s;
        g.lineWidth = w;
        g.stroke(p);
      }
    };
    const path = (d, f, s, w) => paint(new Path2D(d), f, s, w);
    const box = (x, y, w, h, r, f, s, t) => {
      const p = new Path2D();
      p.roundRect(x, y, w, h, r);
      paint(p, f, s, t);
    };
    const oval = (x, y, a, b, f, s, t, rot = 0) => {
      const p = new Path2D();
      p.ellipse(x, y, a, b, rot, 0, 2 * Math.PI);
      paint(p, f, s, t);
    };
    return { path, box, oval };
  }

  // Three kinds of commuters share the same, very bad, morning.
  function commuter(g, x, y, scale, angle, style, mode) {
    const { path, box, oval } = art(g);
    const hair = ['#151632', '#6d3329', '#132642'][style];
    g.save();
    g.translate(x, y);
    g.rotate(angle);
    g.scale(scale, scale);
    if (style === 1) {
      oval(-15, -18, 11, 9, hair, ink, 2.5);
      oval(-2, -1, 24, 27, hair, ink, 2.5);
    }
    path('M-23 42 V29 Q-20 17 0 18 Q20 17 23 29 V42Z', ['#b1c7ff', '#ff716c', '#42b0ed'][style], ink, 2.5);
    path('M-13 21 L-7 31 L0 25 L7 31 L13 21', white, ink);
    path('M-4 26 L0 23 4 26 2 29 4 40 H-4 L-2 29 Z', '#f43141', ink, 1.6);
    for (const k of [-1, 1]) oval(k * 18, 3, 5, 6, skin, ink, 2);
    path('M-18 3 Q-23 -21 -4 -22 Q18 -25 19 -5 L18 9 Q15 21 4 24 L-5 23 Q-18 17 -18 3Z', skin, ink, 2.5);
    path('M-17 -9 L-10 -13 L-15 -2 L-2 -13 L-6 -6 L10 -14 L18 -3 L14 -15 L-4 -22Z', blush);
    path(
      style === 1
        ? 'M-20 2 Q-28 -26 0 -26 Q22 -25 20 4 L14 -11 L14 -6 L8 -14 L-3 -8 L1 -15 L-11 -8 L-9 -16Z'
        : 'M-18 5 L-24 -10 L-20 -9 L-23 -18 L-19 -17 L-12 -25 L-11 -22 L-3 -29 L-2 -24 L8 -28 L9 -25 L17 -27 L16 -22 L23 -18 L20 -16 L23 -9 L17 2 L14 -10 L14 -7 L10 -17 L-2 -11 L2 -17 L-12 -9 L-9 -15 L-16 -10Z',
      hair,
      ink,
      2.3,
    );
    path('M-18 -15 L-10 -21 L-10 -18 L-3 -22 L-5 -19 L7 -23', style === 1 ? '#e88d57' : '#566493');
    for (const k of [-1, 1]) {
      g.save();
      g.scale(k, 1);
      oval(13, 8, 3.8, 2.2, blush);
      if (mode === 2) {
        path('M4 -5 L13 5 M4 5 L13 -5', null, ink, 3.8);
      } else if (mode === 1) {
        path('M0 -6 L20 -7 L16 0 Q15 8 5 6 L2 3 Z', ink, ink, 2);
        path('M4 3 L9 -5 H12 L6 4 Z M10 4 L15 -5 H16 L12 4Z', '#78f9ff');
      } else {
        oval(8.5, 0, 7.5, 7, '#fff', ink, style === 0 ? 2.6 : 1.8);
        oval(7, -1, 1.9, 2.4, ink);
        path('M3 -11 L16 -6 L10 -6 L2 -8Z', ink);
        if (style === 0) path('M15 -2 L21 -4', null, ink, 2.3);
      }
      g.restore();
    }
    if (mode === 1) {
      path('M-12 9 Q0 13 12 9 Q3 28 -12 9Z', white, ink, 2.2);
    } else {
      path('M-11 20 Q-11 8 0 9 Q10 8 11 21 Q0 18 -11 20Z', '#450f23', ink, 2.4);
      path('M-8 14 Q-1 5 8 14Z', white);
      path('M-7 18 Q-2 13 6 18Z', '#ff5361');
    }
    path('M-15 3 Q-21 9 -17 12 Q-13 13 -15 3', '#b6faff', '#122245', 1.1);
    g.restore();
  }

  function palm(g, x, y, size, flip) {
    const { path } = art(g);
    g.save();
    g.translate(x, y);
    g.scale(size * flip, size);
    path(
      'M-4 14 L-6 7 L-16 -3 Q-17 -7 -13 -6 L-7 -2 L-12 -15 Q-11 -19 -8 -17 L-3 -7 L-4 -20 Q-3 -23 0 -21 L1 -8 L5 -19 Q9 -20 9 -16 L6 -6 L12 -12 Q16 -13 15 -9 L10 2 L5 8 L7 14Z',
      skin,
      ink,
      2.7,
    );
    path('M-5 0 Q0 -6 3 0 M-3 2 L3 6', null, '#cf6846', 1.7);
    g.restore();
  }

  function side(g) {
    const { path, box, oval } = art(g);
    // Coupler and accordion between cars.
    box(-1, 28, 31, 128, 3, '#293656', ink, 4);
    for (let x = 3; x < 26; x += 6) box(x, 30, 3, 120, 1, '#566581');
    box(50, 5, 108, 21, 4, '#7b92ac', ink, 3);
    for (let x = 57; x < 144; x += 6) box(x, 9, 3, 8, 0, '#354662');
    box(20, 138, 292, 45, 8, '#344366', ink, 4);
    for (const x of [43, 97, 211, 269]) {
      oval(x, 180, 22, 18, ink, ink, 3);
      oval(x, 180, 15, 14, '#67859f', ink, 2.5);
      oval(x, 180, 9, 8, '#2e3655', ink);
      oval(x, 180, 4.5, 4, '#aac9e8');
      box(x - 24, 163, 48, 8, 2, '#646a8a', ink);
    }
    box(18, 12, 330, 149, 10, '#c2dafa', ink, 4);
    box(21, 16, 311, 11, 3, '#f1ffff');
    box(20, 85, 312, 64, 0, '#e8f0ff');
    box(20, 96, 312, 22, 0, '#53b92a');
    box(20, 96, 312, 5, 0, '#b5f539');
    box(20, 120, 312, 2, 0, '#16784a');
    box(20, 145, 312, 6, 0, '#92aacd');
    box(28, 26, 104, 124, 5, null, ink, 2.5);
    box(78, 28, 4, 121, 0, '#34476b');
    for (const [x, w, look, tilt] of [
      [35, 37, 1, -0.19],
      [89, 37, 0, 0.08],
      [147, 66, 2, 0.22],
      [227, 61, 0, -0.23],
    ]) {
      box(x - 2, 33, w + 4, 54, 6, '#33527a', ink, 3);
      g.save();
      const slot = new Path2D();
      slot.roundRect(x, 36, w, 46, 4);
      g.clip(slot);
      box(x, 36, w, 46, 4, '#142441');
      box(x, 38, w, 3, 1, '#7ddbeb');
      commuter(g, x + 17, look === 1 ? 67 : 62, 0.8, tilt, look, 0);
      if (w > 50) commuter(g, x + w - 21, 66, 0.91, -tilt, look === 0 ? 2 : 1, 0);
      if (x === 89 || x === 227) palm(g, x + 31, 77, 0.59, 1);
      g.translate(x, 0);
      path('M0 72 L13 36 H20 L3 82 H0 Z M6 82 L23 36 H25 L9 82 Z', '#affcff6b');
      g.restore();
    }
    for (let i = 0; i < 5; i++) box(145, 129 + 3 * i, 42, 1.5, 0.5, '#517396');
    path('M247 26 L278 26 L240 145 H209Z', '#ffffff33');
  }

  function cab(g) {
    const { path, box, oval } = art(g);
    path('M-8 135 H102 L111 162 Q96 185 72 184 L-6 183Z', '#2e3a59', ink, 4);
    box(-10, 173, 82, 23, 8, ink);
    box(-3, 177, 68, 11, 5, '#4b5372', ink, 3);
    box(-5, 182, 64, 4, 2, '#232644');
    path(
      'M-17 12 L0 12 Q15 -1 61 3 Q116 6 122 26 Q127 35 128 119 Q128 157 117 164 Q102 174 52 170 L-17 161',
      '#fbffff',
      ink,
      4.5,
    );
    path('M-16 15 H2 Q-3 23 -2 38 L-4 142 L7 161 L-16 159Z', '#c2dafa');
    path('M-16 96 L20 93 L22 117 L-16 118 Z', '#76d926');
    path('M-16 96 L20 93 L22 99 L-16 101Z', '#c4ff4b');
    path('M-15 143 Q45 163 122 148 L116 163 Q96 172 51 168 L-15 159Z', '#a9c1df');
    path('M-17 13 V160', null, '#4c6688', 2.5);
    path('M-14 15 V94 M-14 120 V143', null, white, 2);
    path('M4 54 Q4 13 19 9 L8 31 L7 136 L12 153 L4 146 Z', '#dceafa');
    path(
      'M15 36 Q15 11 33 10 Q87 6 112 23 Q121 29 121 51 L123 119 Q124 137 110 136 L28 129 Q12 128 13 113Z',
      '#090e1c',
      ink,
      3,
    );
    path('M19 36 Q18 17 40 14 L74 15 L40 16 Q20 18 19 36 M106 26 L115 31 L116 44Z', '#718bb3');
    path('M13 97 L123 106 L123 115 L13 106Z', '#85e428');
    path('M13 97 L123 106 L123 109 L13 100Z', '#deff64');
    path(wind, '#172b4a', '#3d4f6b', 3.5);
    path('M28 30 Q58 25 106 36 L100 39 Q47 32 28 36Z', '#386383');
    oval(37, 30, 8, 1.8, '#b6faff');
    oval(101, 36, 6, 1.5, '#b6faff');
    path('M82 15 L88 16 L48 129 L42 128 Z M94 17 L104 21 L65 131 L54 130Z', '#bedbff31');
    // Cowling, vents and the fixed eye through which the player pulls the train.
    box(20, 136, 24, 15, 3, '#69778c', ink, 2.5);
    box(25, 139, 13, 8, 2, '#ff4532', ink);
    box(50, 137, 65, 25, 4, '#5a6b8b', ink, 3);
    box(54, 141, 56, 16, 2, '#151c33');
    for (let i = 0; i < 3; i++) box(56, 143 + 5 * i, 21, 2, 0.5, '#79859d');
    oval(90, 152, 12, 11, '#b1bdda', ink, 3);
    oval(90, 152, 5.5, 5, '#141c35', ink);
    path('M80 150 Q86 138 97 146', null, white, 2.2);
    for (const [x, y] of [
      [34, 103],
      [105, 109],
    ]) {
      oval(x, y, 13, 12, '#778198', ink, 2.5);
      oval(x, y, 10, 10, '#ffac13', ink, 2);
      oval(x, y, 7, 7, '#ffffb2');
    }
  }

  function glass(g) {
    const { path, oval } = art(g);
    g.save();
    g.clip(new Path2D(wind));
    path(
      'M18 57 L32 20 H39 L19 75Z M18 81 L43 20 H46 L21 82Z M76 93 L102 26 H111 L86 94Z M91 94 L113 35 L115 38 L95 94Z',
      '#d2f9ff64',
    );
    path('M20 72 L105 40 L122 39 L21 79Z', '#a8dfff1f');
    g.restore();
    path(wind, null, ink, 2.5);
    // Fingers curled around the rim.
    for (const x of [44, 87]) {
      for (let i = 0; i < 4; i++) {
        const f = i === 0 || i === 3;
        oval(x + i * 4.6, 83 + x * 0.075, 3, f ? 4 : 6, skin, ink, 1.5, -0.19);
      }
    }
  }

  // Rasterise the detailed inkwork once. Only the crowd and lights move on each frame.
  let bank;
  function prepare(dpr) {
    const raster = (w, h, paint) => {
      const el = document.createElement('canvas');
      el.width = w * dpr;
      el.height = h * dpr;
      const g = el.getContext('2d');
      g.lineJoin = g.lineCap = 'round';
      g.scale(dpr, dpr);
      paint(g);
      return el;
    };
    bank = {
      dpr,
      side: raster(tile, 200, side),
      cab: raster(150, 200, (g) => {
        g.translate(20, 0);
        cab(g);
      }),
      glass: raster(130, 100, glass),
      wind: new Path2D(wind),
      crowd: [0, 1, 2].map((mode) =>
        raster(130, 100, (g) => {
          commuter(g, 35, 58, 0.77, -0.19, 2, mode);
          commuter(g, 101, 65, 0.81, 0.15, 1, mode);
          commuter(g, 68, 63, 1.02, 0.1, 0, mode);
          palm(g, 27, 79, 0.75, 1);
          palm(g, 112, 86, 0.65, -1);
        }),
      ),
      beam: raster(160, 40, (g) => {
        const flare = g.createLinearGradient(0, 0, 160, 0);
        flare.addColorStop(0, '#ffffda');
        flare.addColorStop(0.28, '#fff77dc4');
        flare.addColorStop(1, '#ffdf2800');
        art(g).path('M18 17 L160 0 L160 40 L18 23Z M0 19 L160 16 V21 L0 21Z', flare);
      }),
      glow: raster(80, 80, (g) => {
        const halo = g.createRadialGradient(40, 40, 3, 40, 40, 40);
        halo.addColorStop(0, '#fff');
        halo.addColorStop(0.22, '#fffa74');
        halo.addColorStop(0.46, '#ffb71888');
        halo.addColorStop(1, '#ff9c0800');
        g.fillStyle = halo;
        g.fillRect(0, 0, 80, 80);
        g.translate(40, 40);
        for (let i = 0; i < 8; i++) {
          art(g).path(i % 2 ? 'M-2 0 L0 17 L2 0Z' : 'M-2 0 L0 31 L2 0Z', '#ffffd5');
          g.rotate(Math.PI / 4);
        }
        art(g).oval(0, 0, 6, 6, '#fff');
      }),
    };
  }

  function draw(g, noseX, floorY, height, time = 0, speed = 0, boost = 0, hurt = 0) {
    if (!(height > 0)) return;
    const s = height / 200;
    const dpr = Math.max(1, Math.min(3, Math.ceil(Math.abs(g.getTransform().a) * s)));
    if (!bank || bank.dpr < dpr) prepare(dpr);
    const left = 130 - noseX / s;
    const run = Math.min(1, Math.abs(speed) / 420);
    const motion = 0.18 + run;
    const mode = hurt > 0.12 ? 2 : boost > 0.01 ? 1 : 0;
    g.save();
    g.translate(noseX - 130 * s, floorY - height);
    g.scale(s, s);
    g.fillStyle = '#0c154d60';
    g.beginPath();
    g.ellipse((left + 94) / 2, 197, Math.max(15, (120 - left) / 2), 10, 0, 0, Math.PI * 2);
    g.fill();
    for (let x = 0; x > left - 40; x -= tile) g.drawImage(bank.side, x - tile, 0, tile + 1, 200);
    g.drawImage(bank.cab, -20, 0, 150, 200);
    g.save();
    g.clip(bank.wind);
    const dx = hurt * 4 * Math.sin(57 * time) + Math.sin(time * 11) * motion;
    const dy = Math.sin(time * 17) * motion * 2 - boost * 2;
    g.drawImage(bank.crowd[mode], dx, dy, 130, 100);
    g.restore();
    g.drawImage(bank.glass, 0, 0, 130, 100);
    for (const [x, y] of [
      [34, 103],
      [105, 109],
    ]) {
      g.save();
      g.translate(x, y);
      if (boost > 0) {
        g.save();
        g.globalAlpha *= boost;
        g.drawImage(bank.beam, -18, -20, 160, 40);
        g.restore();
      }
      const k = 0.85 + 0.095 * Math.sin(time * 17) + 0.5 * boost;
      g.rotate(0.24 * Math.sin(time * 6));
      g.drawImage(bank.glow, -40 * k, -40 * k, 80 * k, 80 * k);
      g.restore();
    }
    if (run) {
      for (let i = 0; i < 5; i++) {
        const p = (time * 3.8 + i * 0.243) % 1;
        const x = 65 - p * 187;
        const y = 180 + i * 4;
        g.fillStyle = boost ? '#ffdf3b' : '#e1f8ffba';
        g.fillRect(x, y, Math.sin(p * Math.PI) * run * (31 + i * 6), 1.8 + boost);
      }
    }
    g.restore();
  }
  window.Train = { draw };
})();
