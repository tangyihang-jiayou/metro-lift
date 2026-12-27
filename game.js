(() => {
  'use strict';
  const $ = (q) => document.querySelector(q),
    canvas = $('#game'),
    ctx = canvas.getContext('2d', { alpha: false });
  const { LENGTH, FULL, BOOST, TAPS, LIMIT, stops, quips } = Run.rules;
  const ink = '#080c21',
    yellow = '#ffec27',
    red = '#ff263c',
    white = '#fffef9',
    green = '#87d11c',
    blue = '#137bfc';
  const { sin, cos, PI, min, max, abs, round, random } = Math,
    tau = 2 * PI;
  const clamp = (n, l = 0, h = 1) => max(l, min(h, n)),
    lerp = (a, b, p) => a + (b - a) * p;
  const art = {},
    buttons = new Map(),
    safe = $('#safe'),
    modal = $('#save');
  let W = 0,
    H = 800,
    unit = 1,
    top = 0,
    left = 0,
    bottom = 0,
    floor = 624,
    px,
    scale,
    speed;
  let g = ctx,
    time = 0,
    menuAge = 0,
    run = null,
    overlay = '',
    prev = 0,
    pausedAt = 0;
  let particles = [],
    labels = [],
    shake = 0,
    flash = 0,
    hitstop = 0,
    punch = 0,
    bestNow = false,
    anim = 0;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const get = (k, d) => {
    try {
      return JSON.parse(localStorage.getItem('ml.' + k)) ?? d;
    } catch {
      return d;
    }
  };
  const set = (k, v) => {
    try {
      localStorage.setItem('ml.' + k, JSON.stringify(v));
    } catch {}
  };
  let mute = get('mute', false),
    best = get('best', 0);
  SFX.setMuted(mute);
  // Low-bandwidth first paint. Only swap a sprite when its sharper version is decoded.
  async function load(key, quick = false) {
    const im = new Image();
    im.src = 'assets/' + (quick ? 'quick/' : '') + key + (key === 'qr' ? '.png' : '.webp');
    await im.decode();
    art[key] = im;
  }
  function refine() {
    const ready = load('boss', true)
      .catch(() => load('boss'))
      .catch(() => {});
    SFX.prepare();
    if (!navigator.connection?.saveData) {
      const large = canvas.width > 590;
      if (large) {
        load('logo').catch(() => {});
        load('hero').catch(() => {});
        load('faces').catch(() => {});
      }
      if (canvas.width > 900) ready.then(() => load('boss')).catch(() => {});
    }
  }
  function resize() {
    const r = canvas.getBoundingClientRect(),
      e = safe.getBoundingClientRect();
    const ratio = min(window.devicePixelRatio || 1, 2.75, Math.sqrt(3700000 / (r.width * r.height)));
    canvas.width = round(r.width * ratio);
    canvas.height = round(r.height * ratio);
    W = (H * r.width) / r.height;
    unit = H / r.height;
    top = max(0, e.top * unit);
    left = max(0, e.left * unit);
    bottom = max(0, (r.height - e.bottom) * unit);
    scale = clamp(W / 460, 0.72, 1.19);
    px = min(W * 0.388, 128 * scale + W * 0.204);
    speed = clamp((W - px) / 0.79, 270, 754);
    for (const b of buttons.values()) b.dirty = true;
    ctx.setTransform(canvas.width / W, 0, 0, canvas.height / H, 0, 0);
    ctx.lineJoin = ctx.lineCap = 'round';
    ctx.imageSmoothingQuality = 'high';
  }
  function rect(x, y, w, h, c, r = 0, b = null, l = 3) {
    g.beginPath();
    if (r) g.roundRect(x, y, w, h, r);
    else g.rect(x, y, w, h);
    paint(c, b, l);
  }
  function paint(c, b, l = 3) {
    if (c) {
      g.fillStyle = c;
      g.fill();
    }
    if (b) {
      g.strokeStyle = b;
      g.lineWidth = l;
      g.stroke();
    }
  }
  function path(p, c, b, l = 3, close = true) {
    g.beginPath();
    g.moveTo(p[0], p[1]);
    for (let i = 2; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]);
    if (close) g.closePath();
    paint(c, b, l);
  }
  function line(p, c, l) {
    path(p, null, c, l, false);
  }
  function ellipse(x, y, w, h, c, b, l) {
    g.beginPath();
    g.ellipse(x, y, w, h, 0, 0, tau);
    paint(c, b, l);
  }
  function dot(x, y, r, c, b, l) {
    ellipse(x, y, r, r, c, b, l);
  }
  function gradient(y, h, ...colors) {
    const a = g.createLinearGradient(0, y, 0, y + h);
    colors.forEach((c, i) => a.addColorStop(i / (colors.length - 1), c));
    return a;
  }
  function at(x, y, s, f, rot = 0, sy = s) {
    g.save();
    g.translate(x, y);
    if (rot) g.rotate(rot);
    g.scale(s, sy);
    f();
    g.restore();
  }
  function fade(a, f) {
    if (a <= 0) return;
    g.save();
    g.globalAlpha *= clamp(a);
    f();
    g.restore();
  }
  function text(
    txt,
    x,
    y,
    size,
    color = ink,
    stroke = null,
    l = 4,
    align = 'center',
    font = 'Hei',
    maxWidth = 2000,
  ) {
    g.font =
      (font === 'Race' ? 'italic ' : '') +
      '900 ' +
      size +
      'px ' +
      font +
      ', "PingFang SC", "Microsoft YaHei", sans-serif';
    g.textAlign = align;
    g.textBaseline = 'middle';
    if (stroke) {
      g.strokeStyle = stroke;
      g.lineWidth = l;
      g.strokeText(txt, x, y, maxWidth);
    }
    g.fillStyle = color;
    g.fillText(txt, x, y, maxWidth);
  }
  function num(t, x, y, h, c = white, b = ink, l = 4, align = 'center') {
    text(t, x, y, h, c, b, l, align, 'Race');
  }
  function sprite(key, x, y, w, rot = 0) {
    const im = art[key],
      h = (w * im.height) / im.width;
    at(x, y, 1, () => g.drawImage(im, -w / 2, -h / 2, w, h), rot);
  }
  function sparkle(x, y, r, col = white) {
    path(
      [
        x,
        y - r,
        x + r * 0.21,
        y - r * 0.23,
        x + r * 0.76,
        y,
        x + r * 0.21,
        y + r * 0.19,
        x,
        y + r,
        x - r * 0.21,
        y + r * 0.19,
        x - r * 0.76,
        y,
        x - r * 0.21,
        y - r * 0.23,
      ],
      col,
    );
  }
  function bolt(x, y, k, c = yellow, br = ink) {
    at(x, y, k, () => path([3, -18, -13, 3, -3, 3, -7, 18, 14, -5, 3, -5, 10, -18], c, br, 2.6));
  }
  function rays(x, y, k = 1, power = 1) {
    if (reduce) return;
    fade(power, () =>
      at(x, y, k, () => {
        for (let i = 0; i < 68; i++) {
          const theta = i * 2.3999632,
            a = cos(theta),
            b = sin(theta);
          const d = (0.38 + 0.38 * (((i * 13) % 29) / 29)) * (1 - 0.24 * ((time * 1.38 + i * 0.47) % 1));
          const w = 1 + (i % 8);
          path(
            [a * d * W, b * d * H, a * W + b * w, b * H - a * w, a * W - b * w, b * H + a * w],
            i % 8 ? '#ffffffba' : '#09234aaa',
          );
        }
      }),
    );
  }
  function halftone(x, y, w, h, c, flip = false) {
    g.fillStyle = c;
    for (let j = 0; j < h; j += 9)
      for (let i = (j % 2) * 5; i < w; i += 10) {
        const s = (1 - i / w - j / h) * 3.6;
        if (s > 0) dot(x + (flip ? -i : i), y + j, s, c);
      }
  }
  function tag(x, y, w, h, c, b = ink, l = 3, skew = 9) {
    path(
      [
        x - w / 2 + skew,
        y - h / 2,
        x + w / 2 + skew,
        y - h / 2,
        x + w / 2 - skew,
        y + h / 2,
        x - w / 2 - skew,
        y + h / 2,
      ],
      c,
      b,
      l,
    );
  }
  function register(id, title, x, y, w, h, cb) {
    let b = buttons.get(id);
    if (!b) {
      b = document.createElement('button');
      b.setAttribute('aria-label', title);
      b.textContent = title;
      b.id = id;
      b.addEventListener('click', (ev) => {
        ev.preventDefault();
        SFX.unlock();
        b.cb();
      });
      $('#controls').appendChild(b);
      buttons.set(id, b);
      b.dirty = true;
    }
    b.used = true;
    b.cb = cb;
    if (b.getAttribute('aria-label') !== title) b.setAttribute('aria-label', title);
    const key = [x, y, w, h].join();
    if (b.dirty || key !== b.key) {
      b.key = key;
      b.dirty = false;
      Object.assign(b.style, {
        left: (x - w / 2) / unit + 'px',
        top: (y - h / 2) / unit + 'px',
        width: w / unit + 'px',
        height: h / unit + 'px',
      });
    }
  }
  function bigButton(x, y, w, h, label, id, fn, alt = false) {
    register(id, label, x, y, w, h * 1.21, fn);
    const bob = reduce ? 0 : sin(time * 4) * 1.7;
    at(
      x,
      y + bob,
      h / 72,
      () => {
        const a = (w * 72) / h / 2;
        tag(-3, 7, 2 * a, 69, ink, ink, 6);
        tag(-2, 4, 2 * a, 69, alt ? '#859bca' : '#af142c', ink, 4);
        tag(0, -4, 2 * a, 68, alt ? white : gradient(-38, 62, '#ff4939', '#ff192e', '#ec0836'), ink, 5);
        path([-a + 10, -34, a + 6, -34, a + 4, -29, -a + 9, -29], alt ? '#fff' : '#ffad67');
        path([-a - 5, 26, -a + 3, 1, a - 5, -14, a - 12, 27], alt ? '#dceeff' : '#ba003222');
        if (!alt) {
          for (let i = 0; i < 2; i++) {
            const dx = a - 56 + i * 15 + sin(time * 7) * 3;
            path([dx, -21, dx + 12, -21, dx + 22, -5, dx + 7, 12, dx - 5, 12, dx + 10, -5], yellow, ink, 2.6);
          }
          const k = clamp(w / h / 4, 0.71, 1);
          at(-16, -5, k, () => {
            g.transform(1, 0, -0.15, 1, 0, 0);
            text(label, 0, 3, 37, ink, ink, 6, 'center', 'Hei', (2 * a - 76) / k);
            text(label, 0, 0, 37, white, ink, 4, 'center', 'Hei', (2 * a - 76) / k);
          });
          sparkle(-a + 10, -31, 11 + 3 * sin(time * 6));
        } else text(label, 0, -4, 30, ink, null, 1, 'center', 'Hei', 2 * a - 21);
      },
      -0.025,
    );
  }
  function icon(id, x, y, r) {
    const label = {
      help: '玩法说明',
      pause: '暂停',
      sound: mute ? '打开声音' : '关闭声音',
      close: '关闭',
      home: '返回首页',
    }[id];
    register(id, label, x, y, r * 2.3, r * 2.3, () => {
      if (id === 'sound') {
        mute = !mute;
        SFX.setMuted(mute);
        set('mute', mute);
        SFX.play('ui');
        return;
      }
      SFX.play('ui');
      if (id === 'pause') pause();
      if (id === 'help') overlay = 'help';
      if (id === 'close') overlay = '';
      if (id === 'home') home();
    });
    at(x, y, r / 23, () => {
      dot(-1, 3, 22, ink, ink, 3);
      dot(0, -1, 22, white, ink, 3.5);
      if (id === 'help') text('?', 0, -2, 31, ink);
      if (id === 'sound') {
        path([-12, -5, -7, -5, 0, -11, 0, 9, -7, 3, -12, 3], ink, ink, 2);
        if (!mute) {
          for (const radius of [6, 11]) {
            g.beginPath();
            g.arc(0, -1, radius, -0.83, 0.83);
            paint(null, ink, 2.6);
          }
        } else {
          line([5, -5, 12, 3], red, 3);
          line([12, -5, 5, 3], red, 3);
        }
      }
      if (id === 'pause') {
        rect(-9, -11, 7, 20, ink, 2);
        rect(2, -11, 7, 20, ink, 2);
      }
      if (id === 'close') {
        line([-8, -9, 8, 7], ink, 4);
        line([8, -9, -8, 7], ink, 4);
      }
      if (id === 'home') {
        path([-13, -2, 0, -13, 13, -2, 9, -2, 9, 9, 3, 9, 3, 2, -3, 2, -3, 9, -9, 9, -9, -2], ink);
      }
    });
  }
  function badge(x, y, s) {
    at(
      x,
      y,
      s,
      () => {
        tag(97, 3, 178, 40, ink, ink, 3, 5);
        tag(99, 0, 178, 40, white, ink, 3, 5);
        rect(0, -24, 48, 48, green, 11, ink, 3.2);
        num('2', 23, 0, 38, white, ink, 3);
        text('上海牛马专线', 115, -1, 19.5, ink);
      },
      -0.035,
    );
  }
  function topBar() {
    const m = max(min(1.13, W / 428), unit * 0.83),
      yk = top + 44 * m,
      leftX = left + 23 * m;
    badge(leftX, yk, m);
    icon('sound', W - leftX - 84 * m, yk, 22 * m);
    icon('help', W - leftX - 24 * m, yk, 22 * m);
  }
  function streaks(x, y, w, s) {
    for (let i = 0; i < 7; i++) {
      const l = 0.55 + cos(i * 61 + time * 5) * 0.17;
      path(
        [x + w * 0.7, y + i * 9 * s, x + w * l, y + i * 9 * s + 2 * s, x - w * l * 0.64, y + (i * 9 + 12) * s],
        i % 2 ? white : yellow,
      );
    }
  }
  function menu() {
    const h = H - top - bottom,
      Y = (n) => top + n * h;
    City.draw(g, W, H, floor, 0, time, 0);
    rays(W * 0.62, H * 0.51, 1, 0.66);
    halftone(0, 0, min(W * 0.53, 456), 157, '#0033bd48');
    halftone(W, 0, min(W * 0.45, 360), 152, '#0033bd48', true);
    const jump = reduce ? 0 : sin(time * 3.5),
      tilt = 0.006 * jump;
    const stack = W / h < 1.08;
    let lx, ly, lw, hw, hx, hy, bx, by, bw, bh, note;
    if (stack) {
      lx = W * 0.5;
      ly = Y(0.232);
      lw = min(W * 0.957, h * 0.498);
      hw = min(W * 1.001, h * 0.604);
      hx = W * 0.5;
      hy = Y(0.544);
      bx = W * 0.5;
      by = Y(0.816);
      bw = min(W * 0.72, h * 0.427);
      bh = bw * 0.23;
      note = by + bh * 0.94;
    } else {
      const v = min(W, 1670),
        off = (W - v) / 2;
      lx = off + v * 0.256;
      ly = Y(0.381);
      lw = min(v * 0.485, h * 0.935);
      hw = min(v * 0.578, h * 1.129);
      hx = off + v * 0.708;
      hy = Y(0.534);
      bx = lx - v * 0.02;
      by = Y(0.714);
      bw = min(lw * 0.645, 378);
      bh = bw * 0.216;
      note = by + bh * 1.04;
    }
    const pop = reduce ? 1 : 1 + 0.038 * Math.exp(-menuAge * 5) * sin(menuAge * 18);
    fade(0.82, () => streaks(hx - hw * 0.28, hy + hw * 0.12, hw * 0.56, hw / 515));
    sprite('hero', hx, hy + jump * hw * 0.009, hw, tilt);
    sprite('logo', lx, ly - jump * 2, lw * pop, -0.014 + tilt);
    const k = min(bw / 300, 1.16);
    bigButton(bx, by, bw, bh, '开始拉车', 'start', start);
    const hint = stack ? '点击跳跃  ·  再点二段跳' : '点击或空格跳跃  ·  再按二段跳';
    text(hint, bx, note, 17 * k, white, ink, 4.3 * k);
    if (best) text('最佳战绩  省下 ' + best + ' 元', bx, note + 28 * k, 15 * k, yellow, ink, 4 * k);
    if (!overlay) topBar();
    const sz = min(13, (12 * W) / 390);
    text(
      '虚构小游戏  ·  非真实票价信息',
      stack ? W * 0.5 : W - left - 24,
      H - bottom - 18,
      sz,
      white,
      '#112347',
      3,
      stack ? 'center' : 'right',
    );
  }

  function spark(x, y, n, palette, power = 1, style = 'chip') {
    for (let i = 0; i < n; i++) {
      const a = random() * tau,
        v = (100 + random() * 395) * power;
      const life = 0.23 + random() * 0.42;
      particles.push({
        x,
        y,
        vx: v * cos(a),
        vy: v * sin(a) - 112,
        life,
        ttl: life,
        c: palette[i % palette.length],
        size: 3 + random() * 9,
        style,
      });
    }
  }
  function pop(t, x, y, c = yellow, size = 30, life = 0.67) {
    labels.push({ t, x, y, c, size, life, ttl: life });
  }
  function event(name, o) {
    const s = scale,
      x = px,
      y = floor - run.y * s;
    SFX.play(name);
    switch (name) {
      case 'jump':
      case 'land':
        spark(x - 12, y, 7, [white, '#d2f4ff'], 0.41, 'dust');
        break;
      case 'double':
        spark(x, y, 13, [white, '#81f6ff', yellow], 0.6, 'star');
        pop('二段跳！', x - 15 * s, y + 33 * s, '#57eeff', 23 * s, 0.4);
        break;
      case 'coin':
        spark(x + 18 * s, floor - o.y * s, 5, [yellow, white, '#ffa800'], 0.52, 'star');
        break;
      case 'boost':
        SFX.music('boost');
        flash = 0.23;
        shake = 7;
        spark(x, y - 65 * s, 29, [yellow, '#f86b16', white], 1.4, 'star');
        break;
      case 'normal':
        SFX.music('run');
        break;
      case 'pass':
      case 'smash':
      case 'hit': {
        const hurt = name === 'hit',
          smash = name === 'smash';
        let x0 = x + (o.at - run.clock) * speed;
        if (smash || hurt) {
          spark(x0, floor - o.h * s * 0.7, 24, [red, white, yellow, ink], 0.93);
          shake = hurt ? 13 : 8;
          hitstop = hurt ? 0.085 : 0.043;
          flash = hurt ? 0.19 : 0.11;
          navigator.vibrate?.(hurt ? 42 : 18);
        }
        if (hurt) pop('扣 1 元！', x + 10 * s, floor - 210 * s, '#ff5039', 38 * s, 0.84);
        else
          pop(
            (smash ? '撞飞！' : '省下 ') + o.value + ' 元',
            x0 + 5,
            floor - (o.h + 39) * s,
            smash ? yellow : white,
            smash ? 30 * s : 24 * s,
          );
        break;
      }
      case 'boss':
        SFX.music('boost');
        shake = 9;
        flash = 0.16;
        break;
      case 'punch': {
        punch = 1;
        shake = 5;
        const bx = W * 0.5;
        spark(bx, floor - 121 * s, 11, [yellow, white, red], 0.84, 'star');
        if (run.taps % 3 === 0)
          pop(
            ['砍！', '再砍！', '给我退！', '免费！'][run.taps / 3 - 1],
            W * 0.5,
            floor - 212 * s,
            yellow,
            36 * s,
            0.37,
          );
        break;
      }
      case 'end':
      case 'win':
        SFX.music('stop');
        shake = 13;
        flash = 0.27;
        if (run.win) {
          spark(W * 0.5, H * 0.51, 84, [yellow, red, white, green], 1.7);
          navigator.vibrate?.([28, 45, 28]);
        }
        break;
      case 'ticket':
        bestNow = run.saved > best;
        if (bestNow) {
          best = run.saved;
          set('best', best);
        }
        break;
    }
  }
  function effects(dt) {
    shake = max(0, shake - 40 * dt);
    flash = max(0, flash - dt);
    punch = max(0, punch - 6 * dt);
    for (const p of particles) {
      p.life -= dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 970 * dt;
    }
    particles = particles.filter((p) => p.life > 0);
    for (const p of labels) {
      p.life -= dt;
      p.y -= 65 * dt;
    }
    labels = labels.filter((p) => p.life > 0);
  }
  function drawFX() {
    for (const p of particles) {
      const k = p.life / p.ttl,
        size = p.size * min(1, k * 2);
      if (p.style === 'dust') fade(0.66 * k, () => dot(p.x, p.y, size, p.c));
      else if (p.style === 'star') sparkle(p.x, p.y, size, p.c);
      else at(p.x, p.y, size, () => rect(-0.4, -0.7, 0.8, 1.4, p.c, 0, ink, 0.15), k * 6);
    }
    for (const p of labels) {
      const a = p.life / p.ttl;
      fade(a * 4, () =>
        at(
          p.x,
          p.y,
          1 + 0.22 * sin(clamp((1 - a) * 3) * PI),
          () => {
            text(p.t, 0, 0, p.size, p.c, ink, p.size * 0.2);
          },
          -0.12,
        ),
      );
    }
  }
  function chargeCoin(x, y, s, t) {
    at(
      x,
      y,
      s,
      () => {
        dot(0, 2, 17, '#c16600', ink, 2.6);
        dot(0, -1, 16, '#ffbe08', ink, 2.4);
        dot(0, -1, 12, '#ffe638', '#ff8b00', 2);
        bolt(0, -1, 0.63, '#fffdd7', '#aa4604');
        sparkle(9, -13, 5 + 3 * sin(8 * t));
      },
      0.07,
      s * 1.02,
    );
  }
  function gate(o, x) {
    const k = scale;
    at(x, floor, k, () => {
      const h = o.h,
        w = o.high ? 86 : 80;
      ellipse(0, -1, w * 0.74, 7, '#07112377');
      rect(-w * 0.5 + 3, -h + 7, w, h - 8, '#990f32', 4, ink, 4);
      rect(-w * 0.5, -h, w, h - 5, gradient(-h, h, '#ff5355', red, '#c80031'), 5, ink, 3.7);
      if (o.high) {
        for (let y = -h + 78; y < -38; y += 33) {
          path([-25, y + 14, 0, y - 1, 25, y + 14, 25, y + 27, 0, y + 12, -25, y + 27], yellow, ink, 3);
        }
        at(
          0,
          -h - 20,
          1,
          () => {
            tag(0, 0, 86, 29, ink, ink, 2, 4);
            text('二段跳', 0, 0, 19, yellow);
          },
          -0.05,
        );
      }
      const band = h > 80 ? 32 : 28;
      rect(-w / 2 + 4, -h + 5, w - 8, band, '#fff8e4', 2, ink, 2);
      text(o.name, 0, -h + 4 + band / 2, 20, ink);
      num('+' + o.value, -8, -h + band + 23, 35, yellow, ink, 3.4);
      text('元', 17, -h + band + 23, 16, white, ink, 2.5);
      path([-w / 2 + 1, -13, w / 2 - 1, -13, w / 2 - 1, -5, -w / 2 + 1, -5], ink);
      for (let i = 0; i < 5; i++) {
        const dx = -w / 2 + 5 + i * 14;
        path([dx, -12, dx + 8, -12, dx + 4, -6, dx - 4, -6], yellow);
      }
    });
  }
  function speedLines(k) {
    if (reduce) return;
    fade(k, () => {
      for (let i = 0; i < 40; i++) {
        const y = (i * 117.52) % H,
          x = (1 - ((anim * (1 + (i % 5) * 0.14) + i * 0.23) % 1)) * W;
        path([x, y, x + W * 0.25, y - (i % 6), x + W * 0.132, y + 2], i % 4 ? white : '#fff456');
      }
    });
  }
  function world() {
    const r = run,
      s = scale,
      active = r.state === 'run',
      won = r.state === 'finish' && r.win;
    const lost = r.state === 'finish' && !r.win,
      boss = r.state === 'boss' || won || (lost && r.reason === '出站费');
    const ultra = r.boost > 0 || won,
      hurt = lost || r.step - r.hitTime < 0.4;
    const phase = clamp((r.progress - 0.22) / 0.135) + clamp((r.progress - 0.61) / 0.135);
    City.draw(g, W, H, floor, anim * speed, time, phase);
    g.save();
    if (!reduce && shake > 0) g.translate(shake * (random() - 0.5), shake * (random() - 0.5));
    if (ultra) {
      rect(0, 0, W, H, '#ffbb0020');
      rays(px, floor - 90 * s, 1, 0.55);
      speedLines(0.6);
    } else speedLines(0.13);
    if (boss) rect(0, 0, W, H, '#16084547');
    if (active) {
      for (const o of r.obstacles) {
        const x = px + (o.at - r.clock) * speed;
        if (o.broken || x < px - 130 * s || x > W + 65 * s) continue;
        fade(o.done ? clamp((x - px + 120 * s) / (100 * s)) : 1, () => gate(o, x));
      }
      for (const f of r.fuel) {
        if (f.done) continue;
        const x = px + (f.at - r.clock) * speed;
        if (x < px - 80 || x > W + 32) continue;
        chargeCoin(x, floor - f.y * s + sin(time * 7 + f.at * 6) * 4, s, time + f.at);
      }
    }
    let x = px,
      y = floor - r.y * s;
    const attackX = W * 0.5 - min(W * 0.206, 142);
    if (boss) x = lerp(px, attackX, r.state === 'finish' ? 1 : clamp(r.age / 0.4));
    if (won) x = attackX + clamp(r.age / 1.6) ** 2 * W * 0.72;
    if (lost) x -= s * clamp(r.age / 0.44) ** 0.65 * 49;
    if (boss) x += punch * 12 * s;
    const th = 165 * s;
    const nx = x - 77 * s + sin(anim * 16) * 1.5;
    Train.draw(g, nx, floor, th, time, active || won ? speed : 0, ultra ? 1 : 0, hurt ? 1 : 0);
    if (!boss && active && r.y < 2) {
      for (let i = 0; i < 7; i++) {
        const t = (anim * 3.3 + i / 7) % 1;
        fade(1 - t, () =>
          ellipse(
            x - (40 + 61 * t) * s,
            floor - (5 + 11 * t) * s,
            (8 + t * 12) * s,
            (3 + 9 * t) * s,
            white,
            '#4286c6',
            1.3,
          ),
        );
      }
    }
    ellipse(x - 4, y + r.y * s + 1, 59 * s * (1 - r.y / 760), 7 * s, '#050b2966');
    const runner = {
      x,
      y,
      s,
      trainX: nx - 0.2 * th,
      trainY: floor - 0.24 * th,
      t: anim,
      jump: r.jumps,
      vy: r.vy,
      boost: ultra,
      hurt,
      punch,
      ground: floor,
    };
    if (r.inv > 0 && !hurt && !r.boost && active)
      fade(0.74 + 0.24 * sin(time * 33), () => Runner.draw(g, art.faces, runner));
    else Runner.draw(g, art.faces, runner);
    if (boss) drawBoss(won, lost);
    drawFX();
    g.restore();
    if (flash > 0 && !reduce)
      rect(0, 0, W, H, hurt ? 'rgba(255,16,40,' + flash * 1.8 + ')' : 'rgba(255,252,198,' + flash * 2 + ')');
    if (active) hud();
    if (r.state === 'boss') bossHud();
    if (r.state === 'finish') ending();
  }
  function drawBoss(won, lost) {
    const r = run,
      sz = min(W * 0.54, 383);
    const q = won ? 1 : 1 - Math.pow(1 - clamp(r.age / 0.48), 3);
    let bx = lerp(W + sz, W * 0.5 + min(W * 0.18, 142), q) + punch * sz * 0.09,
      by = floor - sz * 0.51 + sin(time * 10) * 4;
    if (won) {
      bx += r.age * W;
      by -= r.age * 710 - r.age * r.age * 510;
    }
    if (lost) {
      bx -= clamp(r.age * 4) * min(W * 0.16, 87);
    }
    ellipse(bx, floor, sz * 0.42, 12, '#08062680');
    if (!art.boss) {
      // A gate stays playable even if the last image cannot be downloaded.
      gate({ h: 196, high: false, name: '出站费', value: TAPS - r.taps }, bx);
      return;
    }
    sprite('boss', bx, by, sz, won ? r.age * 7 : punch * 0.1 + sin(time * 8) * 0.024);
    if (punch > 0) {
      const x = bx - sz * 0.39,
        y = by - sz * 0.03;
      for (let i = 0; i < 15; i++)
        at(x, y, scale, () => path([4, 0, 110 * punch, 5, 30, 12], i % 2 ? white : yellow), i * 2.399 + time);
    }
  }
  function meter(x, y, w, h, p, col, split = 0) {
    rect(x, y, w, h, '#212442', h / 2, ink, 2.7);
    if (p > 0) rect(x + 2, y + 2, max(2, (w - 4) * p), h - 4, col, min(h / 2 - 1, (w * p) / 2));
    for (let i = 1; i < split; i++) line([x + (w * i) / split, y + 1, x + (w * i) / split, y + h - 1], ink, 2.5);
  }
  function controls() {
    if (overlay) return;
    const k = max(clamp(W / 414, 0.76, 1.18), unit * 0.94),
      y = top + 39 * k;
    icon('sound', W - left - 88 * k, y, 20 * k);
    icon('pause', W - left - 33 * k, y, 20 * k);
  }
  function hud() {
    const r = run,
      sg = clamp(W / 414, 0.76, 1.18),
      x = left + 20 * sg,
      y = top + 37 * sg;
    at(x, y, sg, () => {
      tag(57, 0, 114, 37, ink, ink, 3, 6);
      text('钱包', 25, -1, 17, white);
      for (let i = 0; i < 3; i++) {
        const a = 51 + i * 26;
        dot(a, 0, 12.8, i < r.cash ? '#ffcf0b' : '#3d4361', ink, 2);
        dot(a, -1, 10, i < r.cash ? yellow : '#535b7a', i < r.cash ? '#ff8c00' : '#777b98', 1.6);
        text('¥', a, -0.5, 15, i < r.cash ? '#9f4703' : '#a1add3');
      }
      tag(202, 0, 126, 37, white, ink, 3, 6);
      text('已省', 165, -1, 17, ink);
      num(r.saved, 209, -2, 34, red, null);
      text('元', 244, -1, 16, ink);
      meter(10, 36, 205, 17, r.boost ? r.boost / BOOST : r.charge / FULL, r.boost ? '#ff6734' : yellow, 10);
      bolt(10, 44, 1.05);
      text(r.boost ? '暴走中' : r.charge + ' / ' + FULL, 230, 44, 16, white, ink, 4, 'left');
    });
    controls();
    const dx = min(440, W * 0.65),
      base = H - bottom - 55 * sg;
    at(W / 2, base, 1, () => {
      const x = -dx / 2;
      line([x, 0, -x, 0], ink, 12);
      line([x, 0, -x, 0], '#eff7fb', 6);
      line([x, 0, x + r.progress * dx, 0], green, 6);
      for (let i = 0; i < 7; i++)
        dot(x + (i * dx) / 6, 0, i % 6 === 0 ? 8 : 6, i <= r.station ? green : white, ink, 3);
      dot(x + dx * r.progress, 0, 9, red, ink, 3);
      dot(x + dx * r.progress, 0, 3, white);
      text('中山公园', x, 23 * sg, 14 * sg, white, ink, 3.5);
      text('陆家嘴', -x, 23 * sg, 14 * sg, white, ink, 3.5);
      text('下一站  ' + stops[r.station + 1], 0, -26 * sg, 19 * sg, white, ink, 4);
    });
    const a = r.clock - r.station * LENGTH;
    const next = r.obstacles.find((o) => !o.done);
    const n = next ? next.at - r.clock : 3;
    const msgY = top + 143 * sg;
    if (r.boost && BOOST - r.boost < 1.68 && !reduce) {
      const t = (BOOST - r.boost) / 1.68;
      const a = clamp(t * 7) * clamp((1 - t) * 5);
      const sy = sg * (W < 570 ? 1 : 0.88);
      at(
        W / 2,
        top + (W < 570 ? 228 : 180) * sy,
        sy,
        () => {
          const l = (W / sy) * 0.62;
          g.save();
          g.scale(1, a);
          tag(0, 0, 2 * l, 119, ink, null);
          tag(0, 0, 2 * l, 104, gradient(-48, 95, '#ff7821', '#ffdf00', '#fff57c'), null);
          g.beginPath();
          g.rect(-l, -52, 2 * l, 104);
          g.clip();
          for (let i = 0; i < 35; i++) {
            const y = ((i * 37) % 103) - 51,
              x = (((i * 0.342 + t * 5) % 1) - 0.5) * 2 * l;
            path([x, y, x + 90, y - 2, x + 192, y], i % 3 ? white : red);
          }
          Runner.face(g, art.faces, 3, -108 - 280 * (1 - a) + t * 27, 6, 218, -0.02);
          g.restore();
          at(
            86 + (1 - a) * 310,
            0,
            0.84 + 0.16 * a,
            () => {
              text('马力', 0, -25, 46, white, ink, 9);
              text('全开！', 17, 22, 55, yellow, ink, 10);
              bolt(-59, 20, 1.25);
            },
            -0.09,
          );
        },
        -0.064,
      );
    } else if (r.boost) {
      at(
        W * 0.5,
        msgY + 18,
        sg,
        () => {
          tag(0, 3, 244, 56, ink, ink, 4, 15);
          tag(-5, 0, 240, 54, red, ink, 3, 15);
          text(
            ['这单我不付！', '工资涨了吗？', '我比地铁快！', '给爷让路！'][Math.floor(r.progress * 4) % 4],
            0,
            -2,
            30,
            yellow,
            ink,
            5,
          );
          bolt(-122, 1, 1.32);
          bolt(117, 0, 1.32);
        },
        -0.073,
      );
    } else if ((r.station === 0 && a < 1.35) || (r.station > 0 && a < (next?.high ? 0.37 : 0.84))) {
      const k = clamp(a * 7) * clamp(((r.station === 0 ? 1.4 : 1.03) - a) * 6);
      at(
        W / 2,
        msgY + 18,
        sg * (0.8 + 0.2 * k),
        () => {
          fade(k, () => {
            tag(0, -12, 226, 46, ink, ink, 4, 7);
            text((r.station ? '到站  ' : '始发  ') + stops[r.station], 0, -13, 26, white);
            text(quips[r.station], 0, 31, 19, yellow, ink, 4);
          });
        },
        -0.025,
      );
    } else if (
      next &&
      n <= (next.high ? 0.83 : 0.625) &&
      n > 0.025 &&
      (next.high || r.clock < 6.4 || r.cash === 1)
    ) {
      const high = next.high;
      if (r.jumps >= (high ? 2 : 1)) return;
      const msg = high ? (r.jumps ? '再跳一次！' : '连点两下！') : r.clock < 6.4 ? '现在跳！' : '最后 1 块！';
      at(
        W / 2,
        msgY + 9 + sin(time * 10) * 3,
        sg,
        () => {
          tag(0, 0, high ? 168 : 191, 42, high ? red : yellow, ink, 3, 8);
          text(msg, 0, -1, 24, high ? white : ink);
        },
        -0.04,
      );
    } else if (r.chain >= 2) {
      at(
        W * 0.5,
        msgY,
        sg,
        () => {
          num(r.chain, 0, 0, 49, yellow, ink, 6, 'right');
          text('连躲', 7, 3, 20, white, ink, 4, 'left');
        },
        -0.07,
      );
    }
  }
  function bossHud() {
    const r = run,
      sg = min(W / 415, 1.28),
      y = top + 119 * sg;
    controls();
    text('终点站  ·  陆家嘴', left + 18 * sg, top + 37 * sg, 21 * sg, white, ink, 5, 'left');
    at(
      W * 0.5,
      y + 14 * sg,
      sg,
      () => {
        tag(0, -8, 282, 66, red, ink, 5, 14);
        text('出站费', -60, -10, 33, white, ink, 4.5);
        num(TAPS - r.taps, 31, -13, 55, yellow, ink, 6);
        text('元？！', 96, -10, 26, white, ink, 4.5);
        meter(-136, 45, 272, 21, clamp(1 - (r.age - 0.55) / LIMIT), yellow);
        text('疯狂连点，把价格打下来！', 0, 92, 23, white, ink, 5);
      },
      -0.05,
    );
    const w = min(268, W * 0.66);
    at(W / 2, H - bottom - 97, 1 + 0.025 * sin(time * 27), () => {
      tag(-2, 7, w, 63, ink, ink, 3, 11);
      tag(0, 0, w, 62, yellow, ink, 4, 11);
      text('还要点 ' + (TAPS - r.taps) + ' 下！', 0, -1, 27, ink);
    });
  }
  function ending() {
    const r = run,
      w = r.win;
    const y = H * 0.37,
      k = min(W / 424, 1.6);
    rays(W * 0.5, y, 1, w ? 0.63 : 0.27);
    at(
      W * 0.5,
      y,
      min(1, 0.37 + r.age * 4) * k,
      () => {
        tag(0, 0, 326, 74, ink, ink, 5, 20);
        tag(0, -6, 321, 72, w ? yellow : red, ink, 4, 20);
        text(
          w ? '免 费 通 行 ！' : r.reason === '出站费' ? '补 票 失 败 ！' : '钱 包 空 了 ！',
          0,
          -9,
          39,
          w ? ink : white,
        );
        text(w ? '本次列车，靠自己到站！' : '栽在了「' + r.reason + '」上', 0, 60, 25, white, ink, 5);
      },
      -0.085,
    );
  }
  function rank() {
    const r = run;
    if (r.win && r.cash === 3) return ['人形磁悬浮', '全程零扣费，建议反过来收车费。'];
    if (r.win) return ['陆家嘴马王', '到公司第一件事，申请交通补贴。'];
    if (r.reason === '出站费') return ['闸机钉子户', '都到陆家嘴了，还差这几下。'];
    if (r.station >= 4) return ['外滩拉力冠军', '离财富自由，只差一条黄浦江。'];
    if (r.station >= 2) return ['静安苦行马', '修了半天，修掉三块。'];
    return ['反向通勤王', '上班没到，三块先到。'];
  }
  function ticketArt(share = false) {
    const r = run,
      won = r.win,
      c = won ? green : red;
    const [name, msg] = rank(),
      x = -180,
      y = -210;
    rect(x + 2, y + 7, 360, 420, ink, 14, ink, 4);
    rect(x, y, 360, 420, '#fff9e6', 14, ink, 4);
    g.save();
    g.beginPath();
    g.roundRect(x + 2, y + 2, 356, 416, 12);
    g.clip();
    rect(x, y, 360, 48, ink);
    rect(x, y + 47, 360, 6, c);
    halftone(x + 360, y + 53, 150, 121, '#f8ba484c', true);
    dot(-150, -186, 15, green);
    num('2', -150, -186, 24, white, null);
    text('上海牛马专线', -126, -187, 18, white, null, 1, 'left');
    text(won ? '全程票' : '补票单', 155, -187, 17, yellow, null, 1, 'right');
    text('通勤鉴定', -153, -125, 16, '#606579', null, 1, 'left');
    text(name, -156, -83, 34, ink, null, 1, 'left', 'Hei', 183);
    Runner.face(g, art.faces, won ? 3 : 2, 103, -102, 134, -0.13);
    text(msg, -152, -38, 16, ink, null, 1, 'left', 'Hei', 312);
    g.setLineDash([6, 5]);
    line([-174, -12, 174, -12], '#928c7e', 1.8);
    g.setLineDash([]);
    dot(x, -12, 10, '#141731', ink, 2);
    dot(x + 360, -12, 10, '#141731', ink, 2);
    text('累计省下', -152, 22, 18, ink, null, 1, 'left');
    num('¥' + r.saved, -151, 65, 67, '#e81b33', null, 0, 'left');
    if (won) text('含砍掉的 12 元出站费', -152, 106, 13, '#676579', null, 0, 'left');
    else text('倒在「' + r.reason + '」', -152, 106, 15, '#676579', null, 0, 'left');
    const data = [
      ['到达', stops[r.station]],
      ['连躲', r.maxChain + ' 次'],
      ['撞飞', r.smashes + ' 块'],
    ];
    data.forEach(([a, b], i) => {
      text(a, 28, 23 + 36 * i, 16, '#68657a', null, 0, 'left');
      text(b, 154, 23 + 36 * i, 19, ink, null, 0, 'right');
    });
    line([-155, 133, 155, 133], ink, 2);
    if (share) {
      g.drawImage(art.qr, 100, 141, 62, 62);
      text('扫码挑战我的战绩', -151, 158, 18, ink, null, 0, 'left');
      text('虚构小游戏  ·  非真实票价信息', -151, 186, 13, '#555265', null, 0, 'left');
    } else {
      let k = -153;
      for (let i = 0; i < 45; i++) {
        const w = 1 + Math.floor((i * 13.1) % 3.6);
        rect(k, 153, w, 32, ink);
        k += w + 1.7;
      }
      at(
        97,
        171,
        1,
        () => {
          rect(-60, -20, 120, 40, null, 3, '#e52b2b', 2.6);
          rect(-56, -16, 112, 32, null, 2, '#e52b2b', 1.1);
          text(bestNow ? '打破纪录' : won ? '准时到岗' : '余额不足', 0, -1, 21, '#e52b2b');
        },
        -0.105,
      );
    }
    g.restore();
  }
  function saveTicket() {
    const pic = document.createElement('canvas');
    pic.width = 1080;
    pic.height = 1920;
    const old = g;
    g = pic.getContext('2d');
    g.scale(2.5, 2.5);
    g.lineJoin = g.lineCap = 'round';
    City.draw(g, 432, 768, 599, 0, 0, run.win ? 1 : 0);
    rays(216, 375, 1, 0.33);
    sprite('logo', 215, 133, 401);
    at(216, 488, 1.054, () => ticketArt(true), -0.025);
    g = old;
    const data = pic.toDataURL('image/png');
    modal.querySelector('img').src = data;
    modal.querySelector('a').href = data;
    modal.hidden = false;
    $('#controls').inert = true;
  }
  function closeTicket() {
    modal.hidden = true;
    $('#controls').inert = false;
  }
  modal.querySelector('button').onclick = closeTicket;
  modal.addEventListener('click', (e) => {
    if (e.target === modal) closeTicket();
  });
  function ticket() {
    const r = run;
    City.draw(g, W, H, floor, anim * speed, time, r.win ? 1 : 0);
    rect(0, 0, W, H, '#0821547a');
    const h = H - top - bottom,
      k = min(W / 399, h / 670),
      y = top + h * 0.423;
    const p = reduce ? 1 : clamp(r.age * 4);
    at(W / 2, y - (1 - p) ** 2 * 260, k, () => ticketArt(), -0.015 + (1 - p) * 0.28);
    bigButton(W / 2, y + 267 * k, 265 * k, 57 * k, '再拉一趟', 'replay', start);
    bigButton(W / 2, y + 337 * k, 213 * k, 45 * k, '保存车票', 'saveTicket', saveTicket, true);
    icon('home', left + 35 * min(k, 1), top + 34 * min(k, 1), 21 * min(k, 1));
  }
  function panel() {
    const help = overlay === 'help';
    for (const b of buttons.values()) b.used = false;
    rect(0, 0, W, H, '#020829a8');
    const k = min(W / 414, (H - top - bottom) / 567),
      bx = W / 2,
      by = (H + top - bottom) / 2;
    at(bx, by, k, () => {
      const h = help ? 445 : 354;
      rect(-176, -h / 2 + 7, 360, h, ink, 18, ink, 4);
      rect(-180, -h / 2, 360, h, '#fffcee', 18, ink, 4);
      tag(0, -h / 2 + 4, 246, 60, yellow, ink, 4, 12);
      text(help ? '拉车说明' : '临时停车', 0, -h / 2 + 1, 32, ink);
      if (help) {
        const items = [
          ['躲开红色收费牌', '点一下跳，空中再点跳更高。'],
          ['保住 3 块钱', '每撞一次扣 1 元，扣光就出局。'],
          ['捡满 10 枚闪电', '变身暴走马，直接撞飞收费牌！'],
          ['冲到陆家嘴', '狂点屏幕，砍掉最后的出站费。'],
        ];
        items.forEach(([a, b], i) => {
          const y = -143 + i * 67;
          dot(-132, y + 5, 16, ink);
          num(i + 1, -132, y + 4, 22, yellow, null);
          text(a, -104, y - 7, 20, ink, null, 1, 'left');
          text(b, -104, y + 19, 14.7, '#4b5266', null, 1, 'left');
        });
        text('电脑可用空格键跳跃，按 P 暂停', 0, 130, 15, '#5b6075');
      } else {
        Runner.face(g, art.faces, 1, 0, -58, 190, 0.025);
        text('下一站  ·  ' + stops[min(6, run.station + 1)], 0, 19, 19, ink);
      }
    });
    if (help)
      bigButton(bx, by + 176 * k, 227 * k, 52 * k, '知道了', 'gotit', () => {
        overlay = '';
        SFX.play('ui');
      });
    else {
      bigButton(bx, by + 77 * k, 225 * k, 51 * k, '继续拉车', 'resume', resume);
      bigButton(bx, by + 139 * k, 167 * k, 38 * k, '返回首页', 'back', home, true);
    }
  }
  function clear() {
    particles = [];
    labels = [];
    anim = shake = flash = punch = hitstop = menuAge = 0;
    overlay = '';
  }
  function home() {
    clear();
    run = null;
    SFX.music('stop');
  }
  function start() {
    clear();
    run = new Run(event);
    SFX.unlock();
    SFX.play('start');
    SFX.music('run');
  }
  function pause() {
    if (!run || overlay || !['run', 'boss'].includes(run.state)) return;
    overlay = 'pause';
    pausedAt = performance.now();
    SFX.music('pause');
  }
  function resume() {
    overlay = '';
    prev = performance.now();
    SFX.music(run.boost || run.state === 'boss' ? 'boost' : 'run');
  }
  function action() {
    SFX.unlock();
    if (!modal.hidden) return;
    if (overlay === 'help') {
      overlay = '';
      return;
    }
    if (overlay === 'pause') {
      if (performance.now() - pausedAt > 160) resume();
      return;
    }
    if (!run || (run.state === 'ticket' && run.age > 0.3)) {
      start();
      return;
    }
    run.action();
  }
  canvas.addEventListener('pointerdown', (e) => {
    if (e.button !== 0) return;
    e.preventDefault();
    if (run && !overlay && modal.hidden && ['boss', 'run'].includes(run.state)) action();
  });
  window.addEventListener('keydown', (e) => {
    if (e.repeat) return;
    if (e.code === 'Escape' || e.code === 'KeyP') {
      if (!modal.hidden) closeTicket();
      else if (overlay === 'help') overlay = '';
      else if (overlay === 'pause') resume();
      else pause();
      return;
    }
    if (['Space', 'ArrowUp', 'Enter', 'KeyW'].includes(e.code)) {
      if (e.target.tagName === 'BUTTON' && e.code === 'Enter') return;
      e.preventDefault();
      action();
    }
  });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) pause();
    prev = 0;
  });
  window.addEventListener('blur', pause);
  window.addEventListener('resize', resize);
  canvas.oncontextmenu = () => false;
  function update(dt) {
    time += dt;
    if (overlay) return;
    if (!run) {
      menuAge += dt;
      return;
    }
    if (hitstop > 0) {
      hitstop -= dt;
      return;
    }
    if (run.state === 'run') anim += dt * run.rate;
    else if (run.state === 'boss') anim += dt * (0.7 + 1.1 * punch);
    else if (run.state === 'finish' && run.win) anim += dt * 1.55;
    run.update(dt);
    effects(dt);
  }
  function draw() {
    for (const b of buttons.values()) b.used = false;
    if (!run) menu();
    else if (run.state === 'ticket') ticket();
    else world();
    if (overlay) panel();
    for (const [id, b] of buttons)
      if (!b.used) {
        b.remove();
        buttons.delete(id);
      }
  }
  function frame(now) {
    let dt = prev ? clamp((now - prev) * 0.001, 0, 0.08) : 0;
    prev = now;
    while (dt > 0) {
      const step = min(dt, 1 / 120);
      update(step);
      dt -= step;
    }
    draw();
    requestAnimationFrame(frame);
  }
  resize();
  document.fonts.load('900 20px Hei').catch(() => {});
  document.fonts.load('italic 900 20px Race').catch(() => {});
  Promise.all([...['logo', 'hero', 'faces'].map((key) => load(key, true).catch(() => load(key))), load('qr')])
    .then(() => {
      resize();
      draw();
      $('#load').hidden = true;
      refine();
      requestAnimationFrame(frame);
    })
    .catch((error) => {
      console.error(error);
      $('#load span').textContent = '列车未能进站，点这里重新加载';
      $('#load').onclick = () => location.reload();
    });
})();
