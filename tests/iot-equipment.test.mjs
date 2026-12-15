import test from 'node:test';
import assert from 'node:assert/strict';
import { appliance } from '../iotlab/equipment.js';
import { kinds } from '../iotlab/model.js';
for (const [t, k] of kinds.entries()) {
  if (t === 8) continue;
  test('3D · ' + k.name + ' · обидва стани й від’єднання', () => {
    const build = (on, link = true, prev) => {
      const d = { t, spot: t, link, v: k.range ? (on ? k.range.high : k.range.low) : on };
      const { model, tick } = appliance(d, 0.1, prev);
      if (tick) for (const dt of [0, 330, 900]) tick(performance.now() + dt);
      model.updateMatrixWorld();
      let data = [];
      model.traverse((o) => {
        assert.ok(o.matrixWorld.elements.every(Number.isFinite));
        assert.ok(o.geometry.attributes.position.array.every(Number.isFinite));
        data.push(o.matrixWorld.elements, o.geometry.attributes.color?.array, o.material.color.getHex());
        o.geometry.dispose();
        o.material.dispose();
        if (o.isInstancedMesh) o.dispose();
      });
      return data;
    };
    const off = build(false);
    const on = build(true, true, { t, v: false, link: true });
    assert.notDeepEqual(on, off);
    assert.notDeepEqual(build(true, false), on);
  });
}
