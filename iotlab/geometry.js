import * as T from '../networklab/three.module.min.js';
// Combine painted primitives into a single vertex-coloured mesh per moving part.
export function kit(block) {
  const positions = [],
    normals = [],
    colors = [],
    indices = [];
  const vector = new T.Vector3(),
    normal = new T.Vector3(),
    rotation = new T.Euler();
  function put(g, x, y, z, color, ry = 0, rz = 0, rx = 0) {
    const c = new T.Color(color),
      start = positions.length / 3;
    const { position: p, normal: n } = g.attributes;
    rotation.set(rx, ry, rz, 'YXZ');
    for (let i = 0; i < p.count; i++) {
      vector.fromBufferAttribute(p, i).applyEuler(rotation);
      normal.fromBufferAttribute(n, i).applyEuler(rotation);
      positions.push(vector.x + x, vector.y + y, vector.z + z);
      normals.push(normal.x, normal.y, normal.z);
      colors.push(c.r, c.g, c.b);
    }
    for (const i of g.index.array) indices.push(start + i);
    g.dispose();
  }
  function box(x, y, z, w, h, d, color, r = 0, ry = 0, rz = 0) {
    block?.(x, y, z, w, h, d);
    r = Math.min(r, w * 0.49, h * 0.49, d * 0.49);
    const k = r ? 4 : 1,
      g = new T.BoxGeometry(w, h, d, k, k, k);
    if (r) {
      const { position: p, normal: n } = g.attributes;
      const bound = new T.Vector3(w / 2 - r, h / 2 - r, d / 2 - r),
        low = bound.clone().negate();
      for (let i = 0; i < p.count; i++) {
        vector.fromBufferAttribute(p, i);
        normal.copy(vector);
        // Make the two outside vertex bands form a small bevel.
        const edge = (v, size) =>
          Math.sign(v) * (Math.abs(v) > size * 0.4 ? size / 2 : v === 0 ? 0 : size / 2 - r);
        vector.set(edge(vector.x, w), edge(vector.y, h), edge(vector.z, d));
        normal.copy(vector);
        vector.clamp(low, bound);
        normal.sub(vector).normalize();
        if (normal.lengthSq() === 0) normal.fromBufferAttribute(n, i);
        vector.addScaledVector(normal, r);
        p.setXYZ(i, vector.x, vector.y, vector.z);
        n.setXYZ(i, normal.x, normal.y, normal.z);
      }
    }
    put(g, x, y, z, color, ry, rz);
  }
  function ball(x, y, z, w, h, d, c, tilt = 0) {
    put(new T.SphereGeometry(1, 12, 8).scale(w, h, d), x, y, z, c, 0, tilt);
  }
  function cyl(x, y, z, r, h, c, base = r, rx = 0, rz = 0) {
    block?.(x, y, z, r * 1.65, h, r * 1.65);
    put(new T.CylinderGeometry(r, base, h, 20), x, y, z, c, 0, rz, rx);
  }
  function mesh() {
    const g = new T.BufferGeometry();
    for (const [key, data] of [
      ['position', positions],
      ['normal', normals],
      ['color', colors],
    ])
      g.setAttribute(key, new T.Float32BufferAttribute(data, 3));
    g.setIndex(indices);
    const m = new T.Mesh(g, new T.MeshLambertMaterial({ vertexColors: true }));
    m.castShadow = m.receiveShadow = true;
    return m;
  }
  return { box, ball, cyl, mesh };
}
