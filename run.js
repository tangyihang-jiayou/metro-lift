// Course positions are expressed in seconds of running. Rotation or resizing
// changes the camera without moving a fee gate through the player.
(() => {
  'use strict';
  const stops = ['中山公园', '江苏路', '静安寺', '南京西路', '人民广场', '南京东路', '陆家嘴'];
  const quips = [
    '三块钱，一分都不能少！',
    '本次列车采用纯人力驱动',
    '修行无需办卡，上班即可',
    '橱窗免费，眨眼收费',
    '人民到了，广场呢？',
    '前方过江，牛马请憋气',
    '上班还得自己过闸！',
  ];
  const fees = [
    '呼吸费',
    '空调费',
    '站立费',
    '换乘费',
    '发呆费',
    '靠窗费',
    '瞌睡费',
    '扶手费',
    '拥挤费',
    '刷脸费',
    '眼神费',
    '电梯费',
    '鞋损费',
    '打卡费',
    '挤车费',
    '发型费',
    '听歌费',
    '工牌费',
    '补妆费',
    '早八费',
    '过江费',
    '风景费',
    '清醒费',
    '迟到费',
  ];
  const LENGTH = 6.4,
    TOTAL = LENGTH * (stops.length - 1),
    FULL = 10,
    BOOST = 3.6,
    TAPS = 12,
    LIMIT = 4.6;
  const clamp = (x, a, b) => Math.max(a, Math.min(x, b));
  function course() {
    const obstacles = [],
      fuel = [];
    let bag = fees.slice(3, -1).filter((f) => f !== '过江费');
    for (let i = bag.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [bag[i], bag[j]] = [bag[j], bag[i]];
    }
    const names = [...fees.slice(0, 3), ...bag, ...fees.slice(-2)];
    for (let i = 0; i < 6; i++) {
      const layout = i === 0 ? [2.2, 4.12, 5.92] : i === 1 ? [1.18, 2.82, 4.48, 5.86] : [1.08, 2.65, 4.18, 5.69];
      layout.forEach((t, j) => {
        const at = i * LENGTH + t + (i >= 2 ? (Math.random() - 0.5) * 0.18 : 0);
        const high = (i === 1 && j === 1) || (i >= 2 && j === i % 3) || (i >= 4 && j === 3);
        const h = high ? 196 : [77, 90, 105, 89][(j + i) % 4];
        const name =
          obstacles.length === 22 ? '迟到费' : obstacles.length === 21 ? '过江费' : names[obstacles.length];
        obstacles.push({ at, h, name, high, done: false, value: high ? 2 : 1 });
        const path = high
          ? [
              [0.21, 267],
              [0, 329],
              [-0.21, 292],
            ]
          : [
              [0.21, 163],
              [0, 211],
              [-0.21, 163],
            ];
        for (const [lead, y] of path) fuel.push({ at: at - lead, y, done: false });
      });
    }
    return { obstacles, fuel };
  }
  class Run {
    static rules = { stops, quips, LENGTH, TOTAL, FULL, BOOST, TAPS, LIMIT };
    constructor(event = () => {}) {
      Object.assign(this, course(), {
        event,
        state: 'run',
        clock: 0,
        age: 0,
        step: 0,
        y: 0,
        vy: 0,
        jumps: 0,
        cash: 3,
        charge: 0,
        coins: 0,
        saved: 0,
        station: 0,
        inv: 0,
        boost: 0,
        smashes: 0,
        chain: 0,
        maxChain: 0,
        taps: 0,
        buffer: 0,
        reason: '',
        win: false,
        hitTime: -1,
        lastJump: -2,
        lastTap: -2,
      });
    }
    get rate() {
      return this.state === 'run' ? (this.boost > 0 ? 1.34 : 1) : 0;
    }
    get progress() {
      return Math.min(1, this.clock / TOTAL);
    }
    action() {
      if (this.state === 'boss') {
        if (this.age < 0.32 || this.age - this.lastTap < 0.055) return;
        this.taps++;
        this.lastTap = this.age;
        this.event('punch');
        if (this.taps === TAPS) {
          this.saved += TAPS;
          this.finish(true);
        }
        return;
      }
      if (this.state !== 'run' || this.step - this.lastJump < 0.075) return;
      if (this.jumps === 2) {
        if (this.vy < 0 && this.y < 86) this.buffer = 0.085;
        return;
      }
      this.vy = this.jumps === 0 ? 795 : 730;
      this.lastJump = this.step;
      this.event(++this.jumps === 1 ? 'jump' : 'double');
    }
    finish(win) {
      this.win = win;
      this.state = 'finish';
      this.age = 0;
      this.event(win ? 'win' : 'end');
    }
    update(dt) {
      this.age += dt;
      this.step += dt;
      if (this.state === 'boss') {
        if (this.age > LIMIT + 0.55) {
          this.reason = '出站费';
          this.finish(false);
        }
        return;
      }
      if (this.state === 'finish') {
        if (this.age > (this.win ? 1.75 : 1.05)) {
          this.state = 'ticket';
          this.age = 0;
          this.event('ticket');
        }
        return;
      }
      if (this.state !== 'run') return;
      const delta = dt * this.rate;
      this.clock += delta;
      const station = Math.min(6, Math.floor(this.clock / LENGTH));
      if (station > this.station) {
        this.station = station;
        if (station === 6) {
          this.state = 'boss';
          this.age = 0;
          this.boost = 0;
          this.y = 0;
          this.vy = 0;
          this.event('boss');
          return;
        }
        this.event('station');
      }
      this.inv = Math.max(0, this.inv - delta);
      this.buffer = Math.max(0, this.buffer - dt);
      this.y += this.vy * delta - 970 * delta * delta;
      this.vy -= 1940 * delta;
      if (this.y <= 0) {
        this.y = this.vy = 0;
        if (this.jumps) {
          this.jumps = 0;
          this.event('land');
          if (this.buffer > 0) this.action();
        }
      }
      if (this.boost > 0) {
        this.boost = Math.max(0, this.boost - delta);
        if (!this.boost) {
          this.inv = 0.48;
          this.event('normal');
        }
      }
      for (const f of this.fuel) {
        if (f.done || Math.abs(this.clock - f.at) > 0.09) continue;
        if (this.boost > 0 || Math.abs(this.y + 68 - f.y) < 74) {
          f.done = true;
          this.coins++;
          this.event('coin', f);
          if (!this.boost && ++this.charge === FULL) {
            this.charge = 0;
            this.boost = BOOST;
            this.event('boost');
          }
        }
      }
      for (const o of this.obstacles) {
        if (o.done || this.clock - o.at < -0.088) continue;
        if (this.boost > 0) {
          o.done = o.broken = true;
          this.smashes++;
          this.pass(o);
          this.event('smash', o);
        } else if (!this.inv && this.y < o.h - 13 && this.clock - o.at < 0.085) {
          o.done = o.broken = true;
          this.cash--;
          this.chain = 0;
          this.hitTime = this.step;
          this.inv = 1.08;
          this.event('hit', o);
          if (this.cash <= 0) {
            this.reason = o.name;
            this.finish(false);
            return;
          }
        } else if (this.clock - o.at >= 0.085) {
          o.done = true;
          this.pass(o);
          this.event('pass', o);
        }
      }
    }
    pass(o) {
      this.saved += o.value;
      this.chain++;
      this.maxChain = Math.max(this.chain, this.maxChain);
    }
  }
  window.Run = Run;
})();
