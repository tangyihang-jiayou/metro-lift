// A two-legged running cycle with separate contact, compression, lift and flight poses.
(() => {
  const ink = '#090c21',
    gold = '#ffcf15',
    skin = '#ffba86',
    white = '#fcfcff',
    blue = '#a3c5f4';
  const poses = [
    [28, 17, 30, 51, 0.0],
    [23, 22, 4, 48, 0],
    [8, 27, -22, 49, 0.2],
    [-12, 27, -43, 39, 0.65],
    [-17, 24, -45, 13, 1.15],
    [-8, 19, -36, -1, 1.3],
    [10, 9, -13, 1, 1.1],
    [29, 1, 12, 23, 0.36],
    [36, 0, 44, 26, -0.38],
    [33, 9, 43, 43, -0.23],
  ];
  function pose(u) {
    const a = u * poses.length,
      n = Math.floor(a),
      next = poses[(n + 1) % poses.length];
    return poses[n].map((v, i) => v + (next[i] - v) * (a - n));
  }
  const data = new Map();
  function path(d) {
    if (!data.has(d)) data.set(d, new Path2D(d));
    return data.get(d);
  }
  function face(g, sheet, i, x, y, w, angle = 0) {
    g.save();
    g.translate(x, y);
    g.rotate(angle);
    const sw = sheet.width / 2,
      sh = sheet.height / 2;
    g.drawImage(sheet, (i % 2) * sw, Math.floor(i / 2) * sh, sw, sh, -w / 2, -w / 3, w, (w * 2) / 3);
    g.restore();
  }
  function draw(g, sheet, opt) {
    const { x, y, s, trainX, trainY, t, jump, vy, boost, hurt, pace = 1, punch = 0, ground } = opt;
    const u = (t * 2.56) % 1,
      sin = Math.sin,
      cos = Math.cos,
      P = Math.PI,
      air = jump > 0;
    const stamp = sin((u + 0.04) * 4 * P),
      bounce = air ? 0 : 3.3 * stamp,
      swing = air ? -1 : cos((u + 0.1) * 2 * P);
    g.save();
    g.translate(x, y);
    g.scale(s, s);
    g.lineWidth = 3;
    g.lineJoin = 'round';
    g.lineCap = 'round';
    function line(d, c, w) {
      g.strokeStyle = c;
      g.lineWidth = w;
      g.stroke(d);
    }
    function shape(d, c, l = 2.7, b = ink) {
      const p = typeof d === 'string' ? path(d) : d;
      if (c) {
        g.fillStyle = c;
        g.fill(p);
      }
      if (l) line(p, b, l);
    }
    function pill(ax, ay, bx, by, r, c, b = ink, l = 3) {
      const p = new Path2D();
      p.moveTo(ax, ay);
      p.lineTo(bx, by);
      if (l) line(p, b, r + l * 2);
      line(p, c, r);
    }
    function strap(a, b, offset) {
      const p = new Path2D();
      p.moveTo((trainX - x) / s, (trainY - y) / s);
      p.quadraticCurveTo(((trainX - x) / s) * 0.6, ((trainY - y) / s + b) * 0.5 + 4 * sin(34 * t) + offset, a, b);
      line(p, ink, 10);
      line(p, '#de7301', 6);
      line(p, gold, 4);
    }
    if (boost) {
      const aura = g.createRadialGradient(8, -82, 0, 8, -82, 110);
      aura.addColorStop(0, '#ffffb2');
      aura.addColorStop(0.42, '#ffea00c9');
      aura.addColorStop(1, '#ff8b0000');
      g.fillStyle = aura;
      g.fillRect(-110, -200, 240, 250);
      for (let i = 0; i < 12; i++) {
        const ay = -20 - i * 10,
          wid = 38 + 30 * sin(ay / 50 + 3) + 70 * ((i / 12 + t * 4) % 1);
        const p = new Path2D();
        p.moveTo(39, ay);
        p.lineTo(-wid, ay + 17);
        p.lineTo(-14, ay + 16);
        shape(p, i % 3 ? '#ffed1e' : '#fffbd4', 0);
      }
    }
    strap(18, -89 + bounce, 11);
    strap(-7, -74 + bounce, 0);
    g.translate(hurt ? -6 : 0, -56 + bounce);
    if (hurt) g.rotate(-0.2);
    function leg(p, near) {
      const [kx, ky, fx, fy, rot] = p;
      let color = near ? '#283762' : '#131c3d';
      pill(kx, ky, fx, fy, 14, color);
      pill(0, 0, kx, ky, 18, color);
      pill(kx, ky, fx, fy - 4, 13, color, ink, 0);
      if (near) {
        pill(-1, -5, kx - 2, ky - 5, 4, '#445e95', ink, 0);
        pill(kx + 4, ky + 2, fx + 4, fy - 5, 3, '#445e95', ink, 0);
      }
      g.save();
      g.translate(fx, fy);
      g.rotate(rot);
      shape('M-6 -7 L7 -7 L7 1 L-6 1Z', white, 2);
      shape('M-7 -3 Q-3 0 5 -5 Q11 -3 18 -3 Q23 -2 23 3 L20 6 L-8 6 Q-10 3 -7 -3Z', '#11152d', 2.6);
      shape('M-7 3 H21 L20 6 H-7Z', '#58617d', 1.4);
      shape('M7 -2 Q17 -4 19 0 H11Z', white, 0);
      g.restore();
    }
    function arm(near, phase) {
      const ax = near ? 4 : 24,
        ay = near ? -40 : -45;
      const dir = phase;
      const ex = ax - 8 + dir * 22,
        ey = ay + 20 + 4 * (1 - dir * dir);
      const fx = ex + 15 + dir * 5 + (near ? punch * 39 : 0),
        fy = ey - 6 - dir * 17 - (near ? punch * 12 : 0);
      const c = near ? skin : '#e2845f';
      pill(ax, ay, ex, ey, 13, c);
      pill(ex, ey, fx, fy, 11, c);
      pill(ex - 1, ey - 2, fx, fy - 1, 5, near ? '#ffe6b6' : skin, ink, 0);
      g.save();
      g.translate(ax, ay);
      g.rotate(Math.atan2(ey - ay, ex - ax) - Math.PI / 2);
      shape('M-9 1 Q-9 -11 2 -10 Q13 -9 12 13 L-9 14 Z', near ? white : blue);
      shape('M-9 -2 Q-8 9 10 8 L10 12 L-9 14Z', blue, 0);
      shape('M-11 11 L12 9 L13 15 L-10 18 Z', white, 2.1);
      g.restore();
      g.save();
      g.translate(fx, fy);
      g.rotate(-0.28 + dir * 0.21);
      if (near && punch) g.scale(1 + punch * 0.8, 1 + punch * 0.8);
      shape('M-7 4 Q-10 -5 -6 -9 L2 -11 Q10 -11 10 -6 L9 4 Q7 10 -2 8 Z', c, 2.5);
      shape('M-7 0 Q-3 -7 1 -4 L3 0 M4 -4 L9 -4 M4 1 H9', null, 1.45);
      g.restore();
    }
    leg(air ? [-9, 23, -40, 15, 1] : pose((u + 0.5) % 1), false);
    arm(false, -swing);
    shape('M-16 2 L-13 -12 L-7 -38 Q-2 -57 16 -57 L33 -51 Q41 -39 30 -28 L12 4Z', white, 3.3);
    shape('M-14 -1 L-5 -35 L13 -34 L3 -24 L21 -32 L10 -19 L17 -20 L10 0Z', blue, 0);
    shape('M-14 -7 L11 -2 L9 5 L-17 2Z', '#131938', 2.4);
    shape('M7 -4 L14 -3 L13 3 L6 2Z', gold, 1.6);
    leg(air ? [32, -4, 49, 14, -0.55] : pose(u), true);
    shape('M6 -52 L16 -71 L36 -60 L28 -43 L15 -40Z', white, 3);
    shape('M1 -58 L17 -54 L23 -38 L30 -49 L36 -45 L26 -30Z', white, 2);
    shape('M-8 -50 Q9 -64 17 -53 L9 -48 Q0 -49 -12 -21 L-17 -25Z', gold, 2.6);
    const tie = new Path2D();
    tie.moveTo(29, -39);
    tie.quadraticCurveTo(16, -14, -10, -22);
    tie.quadraticCurveTo(-25, -24 + 8 * sin(t * 25), -56, -18 + 8 * sin(t * 22));
    tie.lineTo(-67, -25 + 8 * sin(t * 22));
    tie.quadraticCurveTo(-40, -38 + 8 * sin(t * 25), -9, -27);
    tie.quadraticCurveTo(12, -21, 25, -42);
    tie.closePath();
    shape(tie, '#ff1936', 2.1);
    shape('M24 -43 L32 -39 L30 -33 L23 -34Z', '#ed1437', 1.8);
    g.save();
    g.translate(26, -40);
    g.rotate(0.2 * sin(t * 21));
    shape('M1 0 L0 21 L-9 14', null, 2.2, '#1b55a5');
    shape('M-9 17 L5 20 L4 28 L-10 25Z', white, 2.2, '#144e9b');
    g.restore();
    arm(true, swing);
    const angle = air ? -0.1 + clamp(-vy / 3500, -0.25, 0.25) : 0.045 * stamp + (boost ? 0.09 : 0);
    face(g, sheet, hurt ? 2 : boost ? 3 : air ? 1 : 0, 31 + punch * 8, -78 + (air ? -3 : 0), 112, angle);
    if (!air && !boost && !hurt) {
      for (let j = 0; j < 3; j++) {
        const p = (t * 3.2 + j * 0.33) % 1;
        g.globalAlpha = 1 - p;
        pill(-9 - p * 48, -96 + j * 6 - p * 14, -14 - p * 48, -95 + j * 6 - p * 14, 3, '#8cedff', '#0c2442', 1);
      }
    }
    g.restore();
  }
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  window.Runner = { draw, face };
})();
