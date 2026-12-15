import test from 'node:test';
import assert from 'node:assert/strict';
import {
  validate,
  preset,
  restore,
  condition,
  evaluate,
  run,
  get,
  kinds,
  create,
  ops,
  storageKey,
} from '../iotlab/model.js';
const legacy = {
  app: 'IoT-Lab',
  version: 1,
  nextId: 3,
  devices: [
    { id: 0, t: 8, x: 0.5, y: 0.5 },
    { id: 1, t: 1, v: false, link: true, x: 0.2, y: 0.2 },
    { id: 2, t: 5, v: false, link: true, x: 0.7, y: 0.2 },
  ],
  rules: [{ a: 1, b: 2, v: true, out: true }],
};
test('Templates and equipment round trip', () => {
  for (let i = 0; i <= 4; i++) {
    const p = preset(i);
    assert.deepEqual(validate(JSON.parse(JSON.stringify(p))), p);
  }
  const p = preset(4);
  kinds.forEach((k, t) => {
    if (t !== 8) create(p, t);
  });
  assert.deepEqual(validate(p), p);
});
test('Old JSON and old browser saves retain the two temperature states', () => {
  const p = validate(legacy);
  const old = restore({
    getItem: (k) => (k === storageKey ? null : JSON.stringify([legacy.devices, legacy.rules, legacy.nextId])),
  });
  assert.deepEqual(old, p);
  assert.equal(p.devices[1].v, 20);
  for (const [v, on] of [
    [20, false],
    [32, true],
  ]) {
    p.devices[1].v = v;
    run(p);
    assert.equal(p.devices[2].v, on);
  }
});
test('Multiple sensors, pause, missing connections and hold action', () => {
  const p = preset(1),
    r = p.rules[0],
    out = get(p, r.target);
  assert.equal(out.v, true);
  const rain = get(p, r.when[1].id);
  rain.v = true;
  run(p);
  assert.equal(out.v, false);
  r.mode = 'any';
  run(p);
  assert.equal(out.v, true);
  r.mode = 'all';
  r.otherwise = null;
  run(p);
  assert.equal(out.v, true);
  r.otherwise = false;
  rain.link = false;
  run(p);
  assert.equal(out.v, true);
  rain.link = true;
  r.enabled = false;
  run(p);
  assert.equal(out.v, true);
  r.enabled = true;
  run(p);
  assert.equal(out.v, false);
});
test('All comparison operators and three conditions', () => {
  const p = preset(),
    r = p.rules[1],
    d = p.devices[3];
  for (const [i, op] of Object.keys(ops).entries()) {
    r.when[0].op = op;
    d.v = 28;
    assert.equal(evaluate(p, r).hit, [true, true, false, false, true][i]);
  }
  r.when = [condition(d), { id: d.id, op: 'lt', value: 32 }, condition(p.devices[1])];
  assert.equal(evaluate(p, r).hit, true);
  d.v = 32;
  assert.equal(evaluate(p, r).hit, false);
});
test('Reject wrong files, invalid connections, thresholds, duplicate targets and invalid IDs', () => {
  for (const mutate of [
    (p) => (p.format = 'edvault-network-1'),
    (p) => (p.devices[0].t = 2),
    (p) => (p.devices[1].id = 3),
    (p) => (p.devices[2].x = Infinity),
    (p) => p.rules.push(p.rules[0]),
    (p) => (p.rules[0].when[0].id = 4),
    (p) => (p.rules[0].target = 1),
    (p) => (p.rules[1].when[0].value = 200),
    (p) => (p.rules[1].when[0].op = 'bad'),
    (p) => (p.rules[1].when = []),
    (p) => (p.rules[0].then = 'yes'),
    (p) => p.devices.pop(),
  ]) {
    const p = preset();
    mutate(p);
    assert.throws(() => validate(p));
  }
  assert.throws(() => validate({ ...legacy, devices: [] }));
  assert.throws(() => restore({ getItem: () => '{' }));
});
