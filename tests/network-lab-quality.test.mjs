import test from 'node:test';
import assert from 'node:assert/strict';
import { profile, pixelRatio } from '../networklab/quality.js';

test('Майстерня враховує можливості пристрою, затримки та явний вибір учня', () => {
  assert.equal(profile('auto', { hardwareConcurrency: 2 }), 'eco');
  assert.equal(profile('auto', { deviceMemory: 4 }), 'eco');
  assert.equal(profile('auto', {}, true), 'eco');
  assert.equal(profile('auto', {}), 'detail');
  assert.equal(profile('detail', { hardwareConcurrency: 2 }, true), 'detail');
  assert.equal(profile('eco', {}), 'eco');
});

test('Під час руху 3D-кімната легша, порти зблизька залишаються чіткими', () => {
  const ratio = (focus, moving) => pixelRatio(1200, 800, 2, true, focus, moving);
  assert.ok(ratio(false, true) < ratio(false, false));
  assert.ok(ratio(false, false) < ratio(true, false));
  assert.ok(ratio(false, true) ** 2 * 1200 * 800 <= 340001);
  assert.equal(pixelRatio(320, 400, 1, false, true, false), 1);
  assert.equal(pixelRatio(320, 400, 2, true, false, false), 1);
});
