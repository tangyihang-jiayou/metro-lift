// Run with node --test tests/course.test.cjs. No browser or build tools needed.
const test = require('node:test');
const assert = require('node:assert/strict');
global.window = {};
require('../run.js');
const Run = window.Run;

function play(fps, jump, fight) {
  const r = new Run();
  let bossNext = 0.45;
  for (let frame = 0; frame < 60 * fps && r.state !== 'ticket'; frame++) {
    const o = r.obstacles.find((v) => !v.done);
    if (jump && o && r.state === 'run') {
      const distance = o.at - r.clock;
      if (r.boost < distance + 0.31) {
        if (!o.first && distance <= (o.high ? 0.6 : 0.42)) {
          r.action();
          o.first = true;
        } else if (o.high && !o.second && distance <= 0.35) {
          r.action();
          o.second = true;
        }
      }
    }
    if (fight && r.state === 'boss' && r.age >= bossNext) {
      r.action();
      bossNext += 0.17;
    }
    r.update(1 / fps);
  }
  assert.equal(r.state, 'ticket');
  return r;
}

test('a run has 23 distinct fees and ends at the river crossing', () => {
  for (let i = 0; i < 40; i++) {
    const { obstacles } = new Run();
    assert.equal(new Set(obstacles.map((o) => o.name)).size, 23);
    assert.deepEqual(
      obstacles.slice(-2).map((o) => o.name),
      ['过江费', '迟到费'],
    );
  }
});
test('after three unattended hits the wallet is empty', () => {
  const r = play(60, false, false);
  assert.equal(r.cash, 0);
  assert.equal(r.reason, '站立费');
  assert.equal(r.win, false);
});
test('two jumps are allowed, with no mid-air third jump', () => {
  const r = new Run();
  for (let i = 0; i < 3; i++) {
    r.action();
    r.update(0.1);
  }
  assert.equal(r.jumps, 2);
  assert.ok(r.vy < 450);
});
test('the exit gate can still stop a perfect run', () => {
  const r = play(60, true, false);
  assert.equal(r.win, false);
  assert.equal(r.reason, '出站费');
});
for (const fps of [20, 30, 60, 120, 144])
  test('all 69 pickups and the final gate at ' + fps + ' fps', () => {
    const r = play(fps, true, true);
    assert.equal(r.win, true);
    assert.equal(r.coins, 69);
    assert.equal(r.saved, 42);
    assert.equal(r.maxChain, 23);
    assert.equal(r.cash, 3);
  });
