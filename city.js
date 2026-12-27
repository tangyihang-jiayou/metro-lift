// The Bund, Lujiazui and Huangpu River. Each plane is painted once, then scrolled.
(() => {
  'use strict';
  const TAU = Math.PI * 2;
  const styles = [
    {
      sky: ['#1389eb', '#39caff', '#91eeff', '#fff9cb'],
      sun: '#ffffd9',
      ray: '#fffde6',
      cloud: ['#fffffa', '#d0f4ff', '#98daff'],
      wind: '#faffff',
      haze: ['#a2e7f0', '#73cee6', '#cafffa', '#d7fcff'],
      ink: '#256196',
      edge: '#e2ffff',
      steel: '#83c6e3',
      shade: '#427aba',
      glass: ['#79dcfa', '#2b9fdc', '#83d8eb'],
      mirror: '#c7fbff',
      side: ['#4f9dd9', '#4368ac', '#559fcf'],
      dark: '#335892',
      light: '#c4faff',
      pane: '#225d9e',
      lamp: '#fff5ba',
      roof: '#e1fffe',
      ruby: ['#ffd7e6', '#ff6586', '#d62e67', '#8b3364'],
      spire: '#fffafa',
      stone: ['#ffe8b8', '#efbd8c', '#cb8976', '#765777'],
      dome: ['#79dccc', '#11829b', '#39547d'],
      trees: ['#a1e091', '#42bc9f', '#218e98', '#2e7188'],
      water: ['#91f2f6', '#32c6ec', '#0d95d9'],
      sparkle: '#edffff',
      ship: '#f6ffff',
      rail: ['#efffff', '#a8c9e5', '#6082ab', '#38557d', '#213755'],
      flash: '#ff7342',
      road: ['#446184', '#7a94b5', '#5f789d', '#3b5379'],
      asphalt: '#2c4168',
      stripe: '#fff4d5',
      yellow: '#ffcb39',
      reflect: '#95e8ff',
    },
    {
      sky: ['#8958bf', '#ff779a', '#ffb376', '#ffec92'],
      sun: '#fffbb4',
      ray: '#ffefae',
      cloud: ['#ffebbe', '#ffb081', '#eb7994'],
      wind: '#ffedc7',
      haze: ['#ffab8c', '#dc7895', '#ffd397', '#ffbe97'],
      ink: '#5d427b',
      edge: '#fff3bc',
      steel: '#f3a08e',
      shade: '#ba6891',
      glass: ['#ffa181', '#e7778e', '#fda975'],
      mirror: '#ffe0a1',
      side: ['#ac5e9b', '#644c9d', '#985789'],
      dark: '#694779',
      light: '#ffce8a',
      pane: '#964574',
      lamp: '#fff59d',
      roof: '#ffe09c',
      ruby: ['#fff2bf', '#ff6685', '#cd1d60', '#701e5f'],
      spire: '#ffdcb5',
      stone: ['#ffe6a2', '#fc9a69', '#c65861', '#6f3762'],
      dome: ['#ffad7d', '#b75e78', '#6e4770'],
      trees: ['#d59278', '#aa6385', '#6c4a7f', '#553866'],
      water: ['#ffcc84', '#e77792', '#9152a0'],
      sparkle: '#ffebac',
      ship: '#ffdfb9',
      rail: ['#ffdab7', '#ce949e', '#8e6d9c', '#524773', '#36234e'],
      flash: '#ff892e',
      road: ['#584474', '#967198', '#775584', '#433163'],
      asphalt: '#3e2853',
      stripe: '#ffe4d1',
      yellow: '#ffbe2d',
      reflect: '#ffad83',
    },
    {
      sky: ['#171662', '#3c36ab', '#bb52b9', '#ff83a9'],
      sun: '#fff7d7',
      ray: '#ffacd6',
      cloud: ['#d684e7', '#894bcb', '#613eaf'],
      wind: '#ddbbff',
      haze: ['#b95cca', '#8346b4', '#e889cf', '#b578db'],
      ink: '#211f62',
      edge: '#a5ffff',
      steel: '#7576d6',
      shade: '#403695',
      glass: ['#606de7', '#353ba7', '#415ac9'],
      mirror: '#8bb2ff',
      side: ['#452aab', '#282274', '#533bba'],
      dark: '#2d206c',
      light: '#5cebf5',
      pane: '#202571',
      lamp: '#ffe992',
      roof: '#fea8f4',
      ruby: ['#ffdeff', '#fd51bb', '#ef187c', '#5d125e'],
      spire: '#fbb2ff',
      stone: ['#ffca8f', '#c779a2', '#804994', '#381c68'],
      dome: ['#9eacff', '#6c5fc7', '#483385'],
      trees: ['#6760cd', '#4540a4', '#332878', '#251b5c'],
      water: ['#cc61d4', '#5248c7', '#282882'],
      sparkle: '#77ebff',
      ship: '#959dea',
      rail: ['#a2c9ff', '#6064bf', '#484790', '#333367', '#18163b'],
      flash: '#fc528f',
      road: ['#2f2e76', '#55599f', '#3b3b81', '#21215c'],
      asphalt: '#1b1b52',
      stripe: '#bacffc',
      yellow: '#ffac36',
      reflect: '#ff51bf',
    },
  ];
  const rand = (seed) => () => ((seed = (Math.imul(1664525, seed) + 1013904223) | 0) >>> 0) / 4294967296;
  const mod = (n, m) => ((n % m) + m) % m;
  const banks = styles.map(() => Object.create(null));

  function brush(g) {
    function paint(fill, stroke, width = 1, p) {
      if (fill) {
        g.fillStyle = fill;
        p ? g.fill(p) : g.fill();
      }
      if (stroke) {
        g.lineWidth = width;
        g.strokeStyle = stroke;
        p ? g.stroke(p) : g.stroke();
      }
    }
    function rect(x, y, w, h, fill) {
      g.fillStyle = fill;
      g.fillRect(x, y, w, h);
    }
    function path(d, fill, stroke, width) {
      paint(fill, stroke, width, new Path2D(d));
    }
    function poly(a, fill, stroke, width = 1) {
      g.beginPath();
      g.moveTo(a[0], a[1]);
      for (let i = 2; i < a.length; i += 2) g.lineTo(a[i], a[i + 1]);
      if (fill) g.closePath();
      paint(fill, stroke, width);
    }
    function oval(x, y, rx, ry, fill, stroke, width) {
      g.beginPath();
      g.ellipse(x, y, rx, ry, 0, 0, TAU);
      paint(fill, stroke, width);
    }
    function grad(y, y2, colors, x = 0, x2 = 0) {
      const l = g.createLinearGradient(x, y, x2, y2);
      colors.forEach((c, i) => l.addColorStop(i / (colors.length - 1), c));
      return l;
    }
    function fade(a, f) {
      g.save();
      g.globalAlpha *= a;
      f();
      g.restore();
    }
    function at(x, y, s, f, sy = s) {
      g.save();
      g.translate(x, y);
      g.scale(s, sy);
      f();
      g.restore();
    }
    function clip(d, f) {
      g.save();
      g.clip(new Path2D(d));
      f();
      g.restore();
    }
    function glow(x, y, r, color, alpha) {
      const l = g.createRadialGradient(x, y, 0, x, y, r);
      l.addColorStop(0, color);
      l.addColorStop(1, color + '00');
      fade(alpha, () => rect(x - r, y - r, r * 2, r * 2, l));
    }
    return { g, rect, path, poly, oval, grad, fade, at, clip, glow };
  }

  function sky(b, p, k) {
    const { rect, poly, oval, grad, glow, fade } = b,
      r = rand(540);
    rect(0, -160, 1536, 635, grad(-20, 472, p.sky));
    const x = 768,
      y = [168, 328, 153][k],
      radius = [40, 73, 35][k];
    if (k === 2) {
      for (let i = 0; i < 265; i++) {
        const a = r() * 1536,
          t = r() * 380 - 20,
          s = r() * 1.2 + 0.3;
        fade(0.4 + r() * 0.6, () => oval(a, t, s, s, '#fff8ce'));
        if (s > 1.43) {
          poly(
            [a - 4, t, a - 1, t - 1, a, t - 5, a + 1, t - 1, a + 4, t, a + 1, t + 1, a, t + 5, a - 1, t + 1],
            '#fff8ce',
          );
          glow(a, t, 11, p.ray, 0.6);
        }
      }
    } else {
      const rays = grad(0, 0, [p.ray + '00', p.ray, p.ray, p.ray, p.ray + '00'], 0, 1536);
      for (let i = 0; i < 20; i++) {
        const a = (i / 20) * TAU + 0.1,
          t = a + 0.025 + r() * 0.09;
        fade(0.035 + r() * 0.065, () =>
          poly(
            [x, y, x + 1024 * Math.cos(a), y + 1024 * Math.sin(a), x + 1024 * Math.cos(t), y + 1024 * Math.sin(t)],
            rays,
          ),
        );
      }
    }
    glow(x, y, k === 1 ? 340 : 180, p.sun, k === 2 ? 0.4 : 0.96);
    oval(x, y, radius, radius, p.sun);
    if (k === 2) {
      for (const a of [
        [-16, 9, 6],
        [-8, 19, 3],
        [13, -13, 9],
        [5, -20, 2],
        [-18, -17, 2],
      ])
        fade(0.4, () => oval(x + a[0], y + a[1], a[2], a[2], '#ffbfdb'));
    } else {
      fade(0.4, () => oval(x, y, radius + 8, radius + 8, null, p.ray, 2));
      fade(0.2, () => oval(x, y, radius + 15, radius + 15, null, p.ray, 1));
    }
  }

  function clouds(b, p, k) {
    const { path, at, clip, poly, fade, rect, grad } = b,
      r = rand(7);
    const [lit, mid, deep] = p.cloud;
    // Sculpt big overlapping rolls with a thin warm rim above cooler shadow.
    const edge =
      'M-181 2Q-176 -12 -161 -11Q-159 -23 -146 -23C-141 -51 -122 -56 -104 -55Q-102 -76 -83 -75Q-90 -91 -78 -101Q-77 -119 -57 -121C-57 -143 -42 -164 -20 -163C-12 -183 19 -174 22 -162C42 -164 62 -144 60 -124Q80 -118 76 -95Q94 -94 98 -70C121 -70 134 -60 134 -37Q150 -33 148 -22Q162 -24 168 -10L199 -3L138 0L-33 5Z';
    function cloud(x, y, s, sy) {
      at(
        x,
        y,
        s,
        () => {
          path(edge, grad(-110, 2, [lit, lit, mid]));
          clip(edge, () => {
            path(
              'M-185 7Q-153 -12 -130 -9Q-127 -18 -120 -21Q-139 -28 -124 -42Q-125 -31 -107 -35Q-90 -64 -65 -52Q-51 -64 -34 -54Q-16 -60 -10 -42Q-2 -29 9 -32Q2 -58 22 -63Q26 -79 45 -79Q56 -110 33 -111Q54 -126 38 -145Q65 -140 83 -102L113 -66L201 -34L202 9Z',
              mid,
            );
            path(
              'M-146 12Q-101 -8 -74 -3Q-80 -20 -56 -23Q-52 -35 -44 -28Q-33 -26 -31 -15Q-2 -29 16 -13Q28 -35 54 -27Q54 -53 79 -58Q74 -42 94 -40Q119 -45 121 -27Q136 -29 148 -18L179 -3L177 20Z',
              deep,
            );
            path(
              'M-84 -76Q-75 -99 -58 -93Q-45 -120 -24 -110Q-30 -127 -14 -137Q-20 -126 -6 -116Q-1 -104 -11 -92Q-9 -102 -23 -101Q-39 -106 -48 -88Q-60 -94 -84 -76',
              mid,
            );
            path(
              'M-60 -120Q-57 -161 -20 -163Q-49 -154 -54 -128Z M82 -65Q97 -63 93 -43Q94 -54 82 -65 M122 -20Q133 -29 145 -14Q139 -21 122 -20 M-48 -46Q-23 -64 -21 -31Q-28 -49 -48 -46',
              lit,
            );
            path('M-114 6Q-92 -5 -40 0L0 -2L-26 4L114 3L141 6Z', mid);
          });
        },
        sy,
      );
    }
    for (let i = 0; i < 24; i++) {
      const x = 60 + r() * 1420,
        y = 64 + r() * 220,
        l = 28 + r() * 156;
      fade(0.24 + 0.45 * r(), () => poly([x - l, y + 3, x - 7, y - 1, x + l * 0.6, y - 2, x + 12, y + 1], p.wind));
    }
    const small = [
      [130, 182, 0.52, 0.21],
      [362, 135, 0.38, 0.17],
      [743, 151, -0.42, 0.26],
      [904, 209, 0.45, 0.21],
      [1321, 121, -0.66, 0.2],
    ];
    for (const a of small) cloud(...a);
    // First view opens a blue pocket between two banks for the tower silhouettes.
    for (const a of [
      [144, 344, 0.84, 1.1],
      [327, 298, 0.6, 0.63],
      [421, 322, -0.42, 0.47],
      [764, 296, -0.48, 0.62],
      [955, 345, 1.15, 1.36],
      [1181, 339, 0.8, 0.74],
      [1420, 300, -0.73, 0.94],
    ]) {
      if (a[0] < 210) cloud(a[0] + 1536, ...a.slice(1));
      if (a[0] > 1320) cloud(a[0] - 1536, ...a.slice(1));
      cloud(...a);
    }
    for (let i = 0; i < 10; i++) {
      const x = i * 153,
        y = 389 + r() * 37,
        w = 0.7 + r() * 0.36,
        h = 0.32 + r() * 0.42;
      cloud(x, y, w, h);
      if (i < 2) cloud(x + 1536, y, w, h);
      if (i === 9) cloud(x - 1536, y, w, h);
    }
    rect(0, 371, 1536, 83, grad(371, 454, [lit + '00', lit]));
  }

  function distant(b, p) {
    const { poly, rect, grad } = b,
      r = rand(273),
      c = p.haze;
    for (let j = 0; j < 2; j++) {
      for (let x = 0; x < 1024;) {
        const w = 12 + Math.floor(r() * 25);
        const y = 441 - (j ? 50 : 102) * (Math.sin(x * 0.018) * 0.27 + 0.65 + r() * 0.6);
        const color = c[j],
          f = r();
        rect(x, y, w, 466 - y, color);
        if (f < 0.24) {
          rect(x + 3, y - 5, w - 6, 5, color);
          rect(x + w * 0.22, y - 17, 1, 14, color);
        } else if (f < 0.5) poly([x, y, x + w, y - 16, x + w, y + 1], color);
        else if (f < 0.7) rect(x + 4, y - 8, w * 0.55, 10, color);
        rect(x, y, w * 0.28, 466 - y, c[j + 2]);
        for (let i = y + 4; i < 452; i += 5) rect(x + w * 0.32, i, w * 0.6, 1, c[0]);
        x += w + Math.round(r() * 3);
      }
    }
    rect(0, 338, 1024, 118, grad(338, 456, [c[0] + '00', c[0] + 'bb']));
  }

  function city(b, p, k) {
    const { g, rect, oval, at, poly, path, clip, fade, grad, glow } = b,
      r = rand(62);
    const { ink, shade, dark, edge, mirror, light, steel, spire, lamp } = p;
    function lit(x, y, w, h, q = 0.23) {
      const a = r();
      if (a < q * [0.1, 0.5, 1][k]) rect(x, y, w, h, a < q * 0.54 ? lamp : light);
    }

    function block(x, y, w, h = 458 - y, style = 0) {
      const corner = Math.round(w * (0.54 + r() * 0.24)),
        gap = style % 2 ? 6 : 4;
      at(x, y, 1, () => {
        if (style === 2 || style === 4) {
          rect(4, -7, w - 8, 10, shade);
          rect(8, -11, w * 0.42, 5, ink);
          rect(w * 0.24, -27, 1.2, 26, shade);
          rect(w * 0.24, -27, 1.3, 1.3, p.roof);
        } else if (style === 1) poly([1, 0, corner, -15, w, 0], steel, ink, 1.3);
        else if (style === 3) {
          oval(w / 2, 0, w / 2, 10, steel, ink, 1.5);
          oval(w / 2, -1, w * 0.45, 6, shade, null);
        }
        poly([0, 0, corner, -4, w, 2, w, h, 0, h], grad(0, h, p.glass), ink, 1.5);
        poly([corner, -4, w, 2, w, h, corner, h], grad(0, h, p.side));
        if (style === 2 || style === 3) rect(3, 1, 4, h - 2, mirror);
        for (let t = 5; t < h; t += gap) {
          fade(0.6, () => poly([0, t + 1, corner, t - 3, w, t + 2], null, p.pane, style === 4 ? 2.3 : 1));
          if (style !== 3) poly([0, t + 2, corner, t - 2], null, steel, 0.7);
          for (let a = 3; a < w - 3; a += 5)
            lit(a, t + (a < corner ? (-a / corner) * 4 : ((a - corner) / (w - corner)) * 5 - 4), 3, 1.7);
        }
        if (style === 0 || style === 1) {
          for (let i = 3; i < corner; i += 5) {
            rect(i, 2, 0.85, h - 4, p.steel);
            rect(i + 1, 2, 0.7, h - 4, p.pane);
          }
        }
        fade(0.34, () => poly([0.7, h * 0.36, corner, -2, corner, h * 0.22, 0.7, h * 0.61], mirror));
        fade(0.29, () => poly([0.7, h * 0.68, corner, h * 0.29, corner, h * 0.34, 0.7, h * 0.74], mirror));
        poly([1, h, 1, 0, corner, -4, w - 1, 2], null, edge, 1.5);
        poly([corner, -3, corner, h], null, light, 1.5);
        if (style === 1) poly([2, 0, corner, -15, corner, -3], null, edge, 1.2);
      });
    }
    function pearl() {
      function orb(y, rad, big) {
        at(0, y, rad / 30, () => {
          const [hi, red, hot, deep] = p.ruby;
          const l = g.createRadialGradient(-12, -18, 3, -7, -10, 39);
          l.addColorStop(0, hi);
          l.addColorStop(0.26, red);
          l.addColorStop(0.66, hot);
          l.addColorStop(1, deep);
          oval(0, 0, 30, 30, l, ink, 1.8);
          path('M-27 -12Q-17 -32 7 -28Q-15 -27 -27 -12', hi);
          if (big) {
            const belt = 'M-30 -6C-10 0 9 -1 30 -7L30 2Q1 11 -30 2Z';
            path(belt, ink, deep, 1);
            clip(belt, () => {
              for (let i = -28; i <= 30; i += 4) rect(i, -8, 1.6, 17, i < 0 ? p.light : p.steel);
              path('M-30 -6Q0 3 30 -7', null, hi, 2);
            });
            path('M-29 2Q0 11 30 2', null, hi, 1.5);
            path('M-28 10Q0 20 28 10 M-23 18Q0 25 24 17', null, red, 1.2);
            path('M-23 14Q-13 25 -4 26', null, hi, 2.2);
            for (let i = 0; i < 5; i++) {
              const xx = i * 9 - 18;
              oval(xx, 13 - xx * xx * 0.01, 1.3, 1.13, lamp);
            }
          }
          oval(-13, -16, 5, 3.2, hi);
          oval(-20, -11, 1.8, 1.8, '#ffffff');
        });
      }
      at(223, 0, 1, () => {
        const red = p.ruby[2];
        if (k === 2) glow(0, 292, 98, p.ruby[1], 0.42);
        poly([-3, 275, 0, 170, 3, 275], spire, ink, 1.35);
        rect(-0.9, 170, 1.8, 66, red);
        for (let i = 186; i < 237; i += 11) rect(-1.7, i, 3.4, 4, spire);
        rect(-2.5, 219, 5, 4, red);
        rect(-4, 231, 8, 8, shade);
        for (const i of [-1, 0, 1]) {
          const d = i * 9;
          poly([d - 4, 385, d + 4, 385, d * 1.45 + 5, 453, d * 1.45 - 5, 453], shade, ink, 1);
          poly([d, 391, d + 6, 391, i * 49 + 4, 455, i * 49 - 7, 455], grad(391, 455, [steel, spire]), ink, 1.6);
          poly([d + 5, 397, i * 49 + 1, 452], null, shade, 3.6);
          rect(d - 3, 274, 7, 116, ink);
          rect(d - 2, 274, 5.2, 112, steel);
          rect(d - 2, 275, 2, 115, spire);
        }
        rect(-5, 239, 10, 38, ink);
        rect(-4, 239, 7.8, 38, steel);
        rect(-3.5, 239, 3.4, 38, spire);
        for (let i = 249; i < 271; i += 3.7) rect(-4, i, 8, 0.8, shade);
        for (let i = 313; i < 370; i += 12) {
          rect(-13, i, 26, 6, ink);
          rect(-12, i, 24, 2, red);
          rect(-10, i, 9, 1.7, spire);
        }
        orb(425, 9, false);
        for (const i of [-1, 1]) at(i * 31, 0, 1, () => orb(430, 11, false));
        orb(385, 34, true);
        orb(281, 23, true);
        orb(238, 8, false);
        rect(-18, 300, 36, 3, ink);
        rect(-17, 300, 34, 1.2, edge);
        oval(0, 169, 2.5, 2.5, k === 2 ? lamp : red);
        glow(0, 169, 8, k === 2 ? p.ruby[1] : spire, 0.85);
      });
    }

    function shanghai() {
      at(397, 0, 1, () => {
        const d = 'M-36 449C-11 339 -24 283 -15 194Q-4 183 19 188Q16 229 23 287Q31 350 42 449Z';
        path(d, grad(190, 448, p.glass), ink, 2.1);
        clip(d, () => {
          path('M19 185Q-21 237 13 322Q23 351 -29 458H54V185Z', grad(188, 443, p.side));
          for (let i = 0; i < 17; i++) {
            const t = i / 16;
            fade(0.5, () =>
              poly(
                [-15 + t * 36, 190, -14 + t * 38, 291, -28 + t * 62, 409, -36 + t * 80, 452],
                null,
                t < 0.4 ? edge : steel,
                0.7,
              ),
            );
          }
          for (let y = 194; y < 450; y += 4) {
            g.save();
            g.translate(0, y);
            path('M-38 2Q1 -9 41 2', null, p.pane, 1.05);
            for (let x = -25; x < 29; x += 5) lit(x, -3 + x * x * 0.004, 3, 1.9);
            g.restore();
          }
          fade(0.54, () => path('M-5 181C-21 271 21 278 -28 439L-55 439L-34 191Z', mirror));
          fade(0.42, () => path('M2 179C-10 272 37 295 -14 432L-21 438Q6 330 -4 278Q-10 226 2 179Z', mirror));
          for (let i = 207; i < 448; i += 23) {
            g.save();
            g.translate(0, i);
            path('M-37 3Q3 -9 42 2', null, ink, 2);
            path('M-37 2Q3 -10 42 1', null, k === 2 ? light : steel, 1.2);
            g.restore();
          }
          path('M18 186C-16 214 33 320 -27 450', null, light, 2.3);
          path('M-16 196Q4 187 20 189L16 201Q1 201 -16 209Z', p.side[1]);
          path('M-17 207Q0 199 20 200 M-17 200Q3 191 20 193', null, p.roof, 1.7);
        });
        path('M-35 445C-11 339 -24 283 -14 195Q-4 184 18 189', null, edge, 2.3);
        path('M18 191Q15 229 22 287Q30 350 41 449', null, k === 2 ? p.ruby[1] : steel, 1.7);
      });
    }

    function financial() {
      at(459, 0, 1, () => {
        const d = 'M-27 451L-17 226L16 220L30 451Z M-12 236L-9 257L9 254L11 231Z';
        path(d, grad(226, 450, p.glass), ink, 2);
        clip(d, () => {
          poly([-17, 227, -11, 253, 24, 437, 2, 446, -22, 289], mirror);
          poly([16, 220, 8, 310, -18, 453, 36, 453], grad(220, 452, p.side));
          poly([-25, 336, 22, 284, 27, 302, -26, 377], steel);
          for (let y = 229; y < 449; y += 4) {
            poly([-26, y + 5, 30, y - 5], null, p.pane, 0.75);
            for (let i = -23; i < 25; i += 5) lit(i, y - i * 0.19, 2.7, 1.7);
          }
          for (let x = -22; x < 22; x += 6) poly([x, yTop(x), x * 1.36, 450], null, steel, 0.7);
          poly([-23, 439, 11, 275, 16, 221], null, light, 2);
          poly([-18, 226, 17, 220, 16, 228, -17, 236], shade);
          function yTop(x) {
            return 224 - Math.round(x * 0.2);
          }
        });
        path('M-27 450L-16 227L16 221 M-11 255L9 253L10 233', null, edge, 2);
      });
    }

    function jinmao() {
      at(327, 0, 1, () => {
        poly([-6, 311, 0, 239, 6, 311], shade, ink, 1.5);
        rect(-0.9, 244, 1.8, 50, edge);
        let y = 258;
        for (let i = 0; i < 11; i++) {
          const w = 3 + 2 * i,
            h = 4 + i * 1.8;
          poly([-w, y + 3, 0, y, w, y + 3, w, y + h + 4, -w, y + h + 4], dark, ink, 1.1);
          poly([-w, y + 3, 0, y, 0, y + h, -w, y + h + 3], steel);
          poly([-w, y, w, y, w, y + 3, -w, y + 3], shade);
          poly([-w, y + 3, 0, y, w, y + 3], null, k === 2 ? lamp : edge, 1.4);
          for (let x = -w + 2; x < w; x += 3) rect(x, y + 4, 1, h - 2, x < 0 ? p.pane : steel);
          for (let j = 7; j < h; j += 4) rect(-w, y + j, w * 2, 1.4, ink);
          rect(-0.7, y - 0.7, 1.4, h + 3, light);
          y += h;
        }
        block(-27, y, 54, 454 - y, 0);
      });
    }

    // Spaced office clusters avoid a regular picket-fence horizon.
    for (const [x, y, w, s] of [
      [0, 388, 46, 2],
      [38, 344, 39, 0],
      [69, 320, 49, 4],
      [103, 366, 34, 0],
      [127, 331, 35, 1],
      [149, 381, 36, 0],
      [241, 366, 29, 0],
      [264, 325, 41, 3],
      [506, 325, 47, 2],
      [547, 286, 35, 3],
      [576, 324, 53, 4],
      [618, 361, 39, 1],
      [659, 388, 46, 0],
      [738, 375, 44, 0],
      [1115, 377, 60, 3],
      [1178, 332, 49, 2],
      [1210, 373, 39, 4],
      [1272, 348, 38, 4],
      [1310, 308, 53, 1],
      [1350, 351, 48, 0],
      [1425, 361, 55, 3],
      [1488, 315, 47, 0],
    ]) {
      block(x, y, w, 456 - y, s);
    }
    financial();
    shanghai();
    jinmao();
    block(362, 371, 49, 84, 2);
    block(427, 356, 47, 101, 0);
    block(478, 299, 32, 156, 1);
    block(288, 382, 40, 76, 0);
    block(8, 384, 63, 68, 3);
    block(76, 394, 59, 61, 4);
    block(137, 419, 59, 37, 3);
    block(517, 388, 50, 67, 4);
    pearl();

    function mansion(x, y, w, mansard = false) {
      const [cream, ochre, terra, shadow] = p.stone;
      at(x, y, 1, () => {
        const h = 456 - y;
        if (mansard) {
          poly([1, 0, 9, -14, w - 10, -14, w - 1, 0], p.dome[1], ink, 1.5);
          poly([w - 19, 0, w - 10, -14, w, 0], p.dome[2]);
          for (let i = 11; i < w - 12; i += 13) {
            poly([i - 3, -2, i - 2, -9, i, -11, i + 3, -9, i + 4, -2], cream, ink, 1);
            rect(i - 1, -7, 3, 5, shadow);
          }
        }
        rect(0, 0, w, h, ochre);
        rect(w * 0.78, 0, w * 0.22, h, terra);
        for (let i = 0; i < h; i += 12) {
          rect(0, i, w, 2, cream);
          rect(0, i + 2, w, 1, terra);
          for (let j = 4; j < w - 3; j += 8) {
            const color = r() < [0.02, 0.21, 0.62][k] ? lamp : shadow;
            rect(j - 1, i + 5, 5.6, 6.4, j < w * 0.8 ? cream : ochre);
            rect(j, i + 5, 4, 6, color);
            if (i + 18 > h) oval(j + 2, i + 5, 2, 2, color);
          }
        }
        for (const j of [1, w * 0.78 - 2, w - 4]) rect(j, 1, 3, h, cream);
        poly([-2, 0, w + 2, 0, w + 1, 4, -1, 4], cream, shadow, 1);
      });
    }
    mansion(562, 406, 77, true);
    mansion(641, 392, 92, true);
    mansion(690, 405, 112);
    mansion(791, 392, 49);
    mansion(945, 389, 49);
    mansion(989, 393, 112, true);
    mansion(1096, 412, 85);
    const [cream, ochre, terra, shadow] = p.stone;
    at(738, 289, 1, () => {
      poly([-28, 110, -28, -5, 0, -77, 28, -5, 28, 107], p.dome[1], ink, 2);
      poly([-27, -6, 0, -77, 8, -6], p.dome[0]);
      poly([8, -6, 0, -77, 28, -6], p.dome[2]);
      poly([-26, -6, -4, -62, -1, -62, -17, -6], null, light, 1.4);
      poly([0, -75, 0, -85], null, ink, 2);
      mansion(-32, -6, 64);
      mansion(-39, 51, 78);
    });
    at(869, 345, 1, () => {
      const [mint, green, deep] = p.dome;
      path('M-35 2C-35 -48 35 -48 35 2Z', green, ink, 2);
      path('M-34 1Q-31 -29 -3 -34Q-19 -26 -15 1Z', mint);
      path('M7 -32Q22 -17 17 2L34 2Q32 -23 7 -32', deep);
      path('M-23 2Q-26 -17 -5 -34 M3 0Q5 -17 1 -34 M23 2Q24 -19 6 -31', null, cream, 1.1);
      rect(-4, -42, 8, 9, cream);
      rect(-0.8, -52, 1.6, 13, ink);
      oval(0, -42, 5, 3, deep);
      mansion(-38, 0, 76);
      mansion(-75, 22, 150, true);
      poly([-40, 56, 0, 38, 40, 56], cream, shadow, 1.8);
      poly([-29, 53, 0, 41, 29, 53], terra);
      rect(-40, 56, 80, 41, shadow);
      for (let i = -38; i <= 38; i += 10) {
        rect(i, 57, 6, 40, terra);
        rect(i, 57, 4, 40, cream);
        rect(i - 1, 57, 8, 3, ochre);
      }
    });
    at(969, 315, 1, () => {
      mansion(-41, 46, 86);
      mansion(-24, -15, 48);
      rect(-20, -31, 40, 20, ochre);
      rect(-22, -33, 44, 4, cream);
      for (let x = -18; x <= 18; x += 7) rect(x, -28, 4, 12, shadow);
      rect(-14, -39, 28, 6, cream);
      rect(-7, -48, 14, 9, terra);
      rect(-2, -55, 4, 7, cream);
      rect(-1, -80, 2, 27, ink);
      path('M1 -80Q13 -85 24 -77L23 -67Q12 -71 1 -68Z', p.ruby[2]);
      rect(-21, -11, 42, 36, ochre);
      rect(14, -11, 7, 36, terra);
      oval(-3, 7, 15, 15, k ? lamp : spire, shadow, 2);
      for (let i = 0; i < 12; i++)
        at(-3, 7, 1, () => {
          g.rotate((i * TAU) / 12);
          rect(-0.65, -13, 1.3, 2.5, shadow);
        });
      poly([-9, 4, -3, 7, 2, -2], null, shadow, 2.2);
      oval(-3, 7, 1.6, 1.6, shadow);
      rect(-23, 24, 46, 4, cream);
      if (k === 2) glow(0, 7, 27, lamp, 0.5);
    });

    // Cable bridge on the river bend.
    for (const x of [1237, 1422]) {
      const main = x === 1237;
      const top = main ? 249 : 271;
      for (let i = 0; i < 10; i++) {
        const y = top + 8 + i * 8,
          w = 8 + (10 - i) * 8;
        poly([x - w, 426, x, y, x + w, 426], null, k === 2 ? p.roof : spire, 1.8);
      }
      poly([x - 12, 448, x - 4, top, x + 4, top, x + 13, 448], shade, ink, 1.5);
      poly([x - 12, 448, x - 4, top, x + 1, top, x + 4, 448], spire);
      rect(x - 5, top, 10, 5, p.ruby[1]);
    }
    rect(1098, 424, 435, 14, ink);
    rect(1098, 424, 435, 4, edge);
    rect(1098, 430, 435, 4, steel);
    for (let x = 1100; x < 1530; x += 31) rect(x, 437, 10, 20, shade);

    rect(0, 330, 1536, 123, grad(330, 453, [p.haze[0] + '00', p.haze[0] + '62']));
    // Plane trees and a stone quay.
    rect(0, 446, 1536, 15, p.trees[3]);
    for (let x = 0; x < 1536; x += 7 + r() * 8) {
      const y = r() * 10 + 440,
        size = r() * 8 + 6;
      oval(x, y, size, size, p.trees[2]);
      oval(x - 4, y - 3, size * 0.76, size * 0.81, p.trees[1]);
      oval(x - 6, y - size * 0.4, size * 0.51, size * 0.53, p.trees[0]);
      oval(x + 2, y + 1, size * 0.7, size * 0.66, p.trees[2]);
    }
    rect(0, 451, 1536, 14, ink);
    rect(0, 451, 1536, 3, spire);
    rect(0, 454, 1536, 4, steel);
    rect(0, 459, 1536, 1.5, edge);
    for (let x = 8; x < 1536; x += 24) {
      rect(x, 453, 2, 9, ink);
      if (k === 2) glow(x, 450, 9, lamp, 0.77);
      rect(x, 449, 4, 2, k ? lamp : edge);
    }

    // The reflected strip has irregular horizontal displacements at wave boundaries.
    const ratio = g.canvas.width / 1536;
    const reflection = document.createElement('canvas');
    reflection.width = g.canvas.width;
    reflection.height = 144 * ratio;
    reflection.getContext('2d').drawImage(g.canvas, 0, -(464 - 144 - 144) * ratio);
    rect(0, 464, 1536, 108, grad(463, 570, p.water));
    fade(0.3, () => {
      for (let t = 0; t < 65; t += 2) {
        const dx = Math.round((r() - 0.5) * (2 + t * 0.26)),
          y = (143 - t * 2.1) * ratio;
        g.drawImage(reflection, 0, y - 4 * ratio, 1536 * ratio, 4 * ratio, dx, 464 + t, 1536, 2);
      }
    });
    for (let i = 0; i < 84; i++) {
      const x = r() * 1536,
        y = 464,
        len = r() * 72 + 10,
        w = r() * 21 + 4;
      const color = r() < 0.35 ? p.ruby[1] : p.light;
      fade(k === 2 ? 0.49 : 0.23, () => {
        for (let j = 0; j < len; j += 2 + r() * 3) rect(x + r() * 5, y + j, w * r(), 1 + r() * 1.8, color);
      });
    }
  }

  function river(b, p, k) {
    const { rect, poly, fade, at, oval, glow } = b,
      r = rand(812);
    for (let i = 0; i < 220; i++) {
      const x = r() * 1024,
        y = 464 + r() * 102,
        w = r() * 26 + 1;
      fade(0.25 + r() * 0.55, () =>
        poly([x, y, x + w * 0.4, y - 1 - r(), x + w, y, x + w * 0.42, y + 0.6], r() < 0.8 ? p.sparkle : p.ink),
      );
    }
    function boat(x, y, scale) {
      at(x, y, scale, () => {
        const { ink, ship, lamp, ruby, shade } = p;
        rect(24, -32, 4, 18, ink);
        rect(44, -25, 21, 12, ink);
        rect(45, -23, 19, 7, ruby[1]);
        rect(27, -27, 18, 1.4, ink);
        poly([27, -31, 9, -29, 27, -23], ruby[2]);
        poly([7, 0, 10, -13, 21, -14, 24, -20, 70, -20, 79, -14, 89, -12, 95, 0], ship, ink, 1.8);
        for (let j = 0; j < 2; j++) {
          for (let a = 0; a < 7 + j * 3; a++) {
            rect(26 - j * 12 + a * 7.5, -18 + j * 8, 5, 4, k === 2 ? lamp : ink);
          }
        }
        rect(10, -13, 79, 2, ruby[1]);
        poly([0, -5, 78, -5, 108, -9, 96, 4, 7, 4], ink, ink, 1.5);
        poly([9, 2, 98, 2, 94, 5, 10, 5], ruby[1]);
        poly([-55, 8, 3, 4, 12, 7, 98, 4, 108, 1, 105, 7, 72, 9], p.sparkle);
        fade(0.48, () => rect(-32, 10, 126, 1, shade));
        if (k === 2) {
          glow(27, -20, 25, lamp, 0.45);
          oval(28, -32, 2, 2, lamp);
        }
      });
    }
    boat(89, 507, 0.93);
    boat(641, 484, 0.54);
  }

  function rail(b, p, k) {
    const { rect, poly, oval, fade, grad } = b;
    const [hi, base, mid, shade, dark] = p.rail;
    rect(0, 549, 512, 7, shade);
    rect(0, 549, 512, 2.5, hi);
    rect(0, 552, 512, 2, base);
    for (let x = 0; x < 512; x += 64) {
      rect(x + 10, 537, 12, 35, dark);
      rect(x + 10, 538, 8, 34, mid);
      rect(x + 10, 540, 4, 29, base);
      rect(x + 8, 562, 17, 9, shade);
      rect(x + 8, 562, 17, 2, hi);
      rect(x + 9, 546, 10, 4, shade);
    }
    rect(0, 533, 512, 11, dark);
    rect(0, 534, 512, 8, grad(534, 542, [hi, base, mid]));
    rect(0, 534, 512, 3, hi);
    rect(0, 541, 512, 1, shade);
    rect(0, 566, 512, 26, dark);
    rect(0, 566, 512, 4, hi);
    rect(0, 570, 512, 12, base);
    rect(0, 577, 512, 8, mid);
    rect(0, 583, 512, 4, shade);
    for (let x = 0; x < 512; x += 128) {
      rect(x + 12, 569, 3, 17, shade);
      rect(x + 15, 569, 2, 17, hi);
      oval(x + 24, 575, 2, 2, shade);
      oval(x + 24, 574, 1, 1, hi);
      poly([x + 48, 569, x + 79, 569, x + 76, 578, x + 45, 578], dark);
      poly([x + 49, 570, x + 77, 570, x + 75, 576, x + 47, 576], p.flash);
      rect(x + 50, 571, 24, 2, hi);
      if (k === 2) fade(0.6, () => rect(x + 16, 569, 30, 1, p.reflect));
    }
  }

  function road(b, p) {
    const { rect, poly, fade, grad } = b,
      r = rand(771);
    const [edge, field, mid, dark] = p.road;
    rect(0, 584, 768, 380, grad(584, 853, [edge, field, mid, dark]));
    for (let i = 0; i < 615; i++) {
      const x = r() * 768,
        y = 588 + r() * 286,
        w = r() < 0.2 ? r() * 110 : r() * 8;
      fade(0.04 + r() * 0.15, () => rect(x, y, w, 0.6 + r() * 1.62, r() < 0.7 ? p.asphalt : p.reflect));
    }
    rect(0, 591, 768, 5, p.asphalt);
    rect(0, 596, 768, 4, p.yellow);
    rect(0, 603, 768, 1.4, p.yellow);
    rect(0, 735, 768, 6, p.yellow);
    rect(0, 748, 768, 12, p.yellow);
    fade(0.52, () => rect(0, 733, 768, 2, p.stripe));
    for (let x = 0; x < 768; x += 192) {
      poly([x + 8, 666, x + 131, 666, x + 123, 677, x, 677], p.stripe);
      fade(0.6, () => rect(x + 35, 677, 86, 1.8, edge));
      for (let a = x; a < x + 192; a += 64) {
        fade(0.48, () => poly([a + 31, 766, a + 55, 766, a + 22, 799, a - 2, 799], p.asphalt));
      }
      fade(0.15, () => rect(x + 20, 698, 126, 3, p.reflect));
    }
  }

  // Width, upper/lower bounds, camera center, parallax, drift, raster scale.
  const planes = [
    [sky, 1536, -160, 474, 791, 0, 0, 1],
    [clouds, 1536, 12, 458, 560, 0.038, 4, 1.25],
    [distant, 1024, 216, 466, 340, 0.076, 0, 1],
    [city, 1536, 144, 570, 314, 0.135, 0, 1.5],
    [river, 1024, 436, 568, 295, 0.185, -14, 1.5],
    [road, 768, 584, 960, 0, 1, 0, 1],
    [rail, 512, 528, 592, 0, 0.82, 0, 1.5],
  ];

  function tile(i, k) {
    const [render, width, y, end, , , , ratio] = planes[i];
    if (!banks[k][i]) {
      const bitmap = document.createElement('canvas');
      bitmap.width = width * ratio;
      bitmap.height = Math.ceil((end - y) * ratio);
      const g = bitmap.getContext('2d');
      g.scale(ratio, ratio);
      g.translate(0, -y);
      g.lineJoin = 'round';
      g.lineCap = 'round';
      render(brush(g), styles[k], k);
      banks[k][i] = bitmap;
    }
    return banks[k][i];
  }

  function swifts(g, w, d, t, phase) {
    const x = w * 0.5 + mod(601 - d * 0.058 + t * 17, 1216) - 608;
    const y = 207 + Math.sin(t * 0.64) * 9;
    g.fillStyle = '#184879';
    g.globalAlpha *= 0.7 * (1 - Math.max(0, phase - 1));
    for (let offset = -1216; offset < w * 0.5 + 608; offset += 1216) {
      if (x + offset < -71 || x + offset > w + 54) continue;
      g.save();
      g.translate(x + offset, y);
      for (let i = 0; i < 5; i++) {
        const a = (i - 2) * 26,
          b = i % 2 ? -27 + i * 4 : i * 4,
          v = i % 2 ? 6 : 9,
          s = (0.5 + Math.sin(t * 4 + i * 0.75)) * v * 0.6;
        g.beginPath();
        g.moveTo(a - v, b - s);
        g.quadraticCurveTo(a - 4, b - s, a, b);
        g.quadraticCurveTo(a + 3, b - s, a + v, b - s);
        g.quadraticCurveTo(a + 4, b - s + 1, a, b + 2.8);
        g.closePath();
        g.fill();
      }
      g.restore();
    }
  }

  function glints(g, w, d, t) {
    g.fillStyle = '#fffeef';
    g.beginPath();
    for (let i = 0; i < Math.ceil((w + 68) / 56); i++) {
      const x = mod(i * 211 - d * 0.227, Math.ceil((w + 68) / 56) * 56) - 24;
      const y = 472 + ((i * 137) % 65),
        len = 2 + 12 * (0.51 + 0.5 * Math.sin(i * 2.3 + t * 4));
      g.moveTo(x - len, y);
      g.lineTo(x - 1, y - 1);
      g.lineTo(x, y - len * 0.27);
      g.lineTo(x + 1, y - 1);
      g.lineTo(x + len, y);
      g.lineTo(x + 1, y + 1);
      g.lineTo(x, y + len * 0.27);
      g.lineTo(x - 1, y + 1);
      g.closePath();
    }
    g.fill();
  }

  let warming = false;
  function warmup() {
    if (warming) return;
    warming = true;
    let i = 0;
    function step() {
      tile(i % planes.length, 1 + Math.floor(i / planes.length));
      if (++i < planes.length * 2) schedule();
    }
    function schedule() {
      if (window.requestIdleCallback) window.requestIdleCallback(step, { timeout: 600 });
      else setTimeout(step, 60);
    }
    schedule();
  }

  function draw(g, w, h, floorY, distance = 0, time = 0, phase = 0) {
    if (h <= 0 || w <= 0) return;
    phase = Math.min(Math.max(phase, 0), 2);
    const k = Math.floor(phase),
      alpha = phase - k;
    const scale = h / 800,
      width = w / scale,
      d = distance / scale;
    g.save();
    g.imageSmoothingQuality = 'low';
    g.translate(0, floorY - 624 * scale);
    g.scale(scale, scale);
    const opacity = g.globalAlpha;
    const bleed = 1.1 / Math.max(0.3, Math.abs(g.getTransform().a));
    for (let i = 0; i < planes.length; i++) {
      const [, period, y, end, pivot, speed, drift] = planes[i];
      const start = -mod(pivot - width * 0.5 + d * speed + time * drift, period);
      const current = tile(i, k),
        next = alpha > 0 ? tile(i, k + 1) : null;
      for (let x = start; x < width; x += period) {
        // Fractional pixel bleed prevents a pale seam on high-DPI canvases.
        g.drawImage(current, x, y, period + bleed, end - y);
        if (next) {
          g.globalAlpha = opacity * alpha;
          g.drawImage(next, x, y, period + bleed, end - y);
          g.globalAlpha = opacity;
        }
      }
      if (i === 2 && phase < 2) {
        swifts(g, width, d, time, phase);
        g.globalAlpha = opacity;
      }
      if (i === 4) glints(g, width, d, time);
    }
    g.restore();
    warmup();
  }

  window.City = { draw };
})();
