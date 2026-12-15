import test from 'node:test';
import assert from 'node:assert/strict';
import { layout, locate, roomOf, point, place, capacity, rooms } from '../iotlab/rooms.js';
import { validate, preset, create, MAX, run } from '../iotlab/model.js';
test('Every floor point maps back into its own room', () => {
  for (let i = 0; i < capacity * rooms.length; i++) assert.equal(locate(...point(i)), i);
  assert.equal(locate(7, 0), null);
});
test('Old projects use defaults and moving a device preserves graph and rules', () => {
  const p = preset(),
    original = structuredClone(p);
  assert.equal(layout(p.devices).length, 4);
  assert.deepEqual(p, original);
  place(p.devices, 1, 66);
  assert.equal(roomOf(p.devices[1].spot), 2);
  assert.deepEqual(
    p.devices.map(({ spot, ...d }) => d),
    original.devices,
  );
  assert.deepEqual(validate(JSON.parse(JSON.stringify(p))), p);
  p.devices[1].v = false;
  run(p);
  assert.equal(p.devices[2].v, false);
});
test('18 identical sensors fit in a single room, even if dropped in one spot', () => {
  const p = preset(4);
  for (let i = 0; i < MAX; i++) {
    const d = create(p, 3);
    place(p.devices, d.id, 73);
  }
  const spots = layout(p.devices).map((d) => d.spot);
  assert.ok(spots.every((n) => roomOf(n) === 3));
  assert.equal(new Set(spots).size, MAX);
  assert.deepEqual(validate(p), p);
});
test('Reject conflicting and invalid room coordinates', () => {
  const p = preset();
  for (const value of [-1, 96, null, 3.1, '1']) {
    p.devices[1].spot = value;
    assert.throws(() => validate(p));
  }
  p.devices[1].spot = p.devices[2].spot = 0;
  assert.throws(() => validate(p));
});
