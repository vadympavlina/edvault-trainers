import { kit } from './geometry.js';
import { appliance } from './equipment.js';
import { finishes } from './finishes.js';
import { furnish } from './interiors.js';
import * as T from '../networklab/three.module.min.js';
import { point, center, roomOf } from './rooms.js';
import { profile, pixelRatio } from '../networklab/quality.js';

const white = 0xfffcf2,
  ink = 0x243653,
  oak = 0xd18b55,
  wood = 0x9e593b,
  gold = 0xffb530,
  sage = 0x45b49e;
function build(finish) {
  const { box, ball, cyl, mesh } = kit(finish.block);
  const heights = Array(96).fill(0.02);
  // Surfaces for the miniature smart devices.
  function surface(x, z, w, d, h) {
    for (let n = 0; n < 96; n++) {
      const [a, b] = point(n);
      if (Math.abs(a - x) < w / 2 + 0.18 && Math.abs(b - z) < d / 2 + 0.18) heights[n] = Math.max(heights[n], h);
    }
  }
  function plant(x, y, z, s = 1, pot = 0xff9867) {
    cyl(x, y + 0.2 * s, z, 0.28 * s, 0.4 * s, pot, 0.2 * s);
    cyl(x, y + 0.41 * s, z, 0.285 * s, 0.07 * s, pot);
    cyl(x, y + 0.45 * s, z, 0.23 * s, 0.02 * s, 0x864e37);
    for (let j = 0; j < 7; j++) {
      const a = j * 2.4,
        t = Math.cos(a);
      ball(
        x + t * 0.165 * s,
        y + (0.63 + j * 0.037) * s,
        z + Math.sin(a) * 0.17 * s,
        0.105 * s,
        (0.22 + j * 0.025) * s,
        0.09 * s,
        [0x4dbe72, 0x1b9161, 0x92d85d][j % 3],
        -0.72 * t,
      );
    }
    if (!y) surface(x, z, 0.4 * s, 0.4 * s, s * 1.08);
  }
  function pane(x, w) {
    box(x, 1.52, -4.39, w, 1.64, 0.12, white, 0.05);
    box(x, 1.53, -4.31, w - 0.17, 1.44, 0.07, 0x94dafa);
    box(x, 1.21, -4.26, w - 0.17, 0.77, 0.04, 0xc5f1fc);
    ball(x + 0.24, 1.72, -4.23, 0.32, 0.1, 0.034, white);
    ball(x + 0.1, 1.79, -4.23, 0.15, 0.14, 0.032, white);
    for (const offset of [-0.17, 0.17]) box(x + offset * w, 1.54, -4.2, 0.06, 1.52, 0.06, white);
    box(x, 1.48, -4.2, w, 0.06, 0.07, white);
    box(x, 0.7, -4.24, w + 0.15, 0.11, 0.39, white, 0.03);
  }
  function frame(x, y, w, color) {
    box(x, y, -4.36, w, w * 1.22, 0.09, wood, 0.025);
    box(x, y, -4.295, w - 0.09, w * 1.22 - 0.1, 0.06, white);
    box(x, y, -4.245, w - 0.22, w * 1.22 - 0.24, 0.04, color);
    cyl(x + 0.08, y + 0.06, -4.21, w * 0.19, 0.03, gold, undefined, Math.PI / 2);
  }
  // Raised, chamfered dollhouse and individually laid boards.
  box(0, -0.42, 0, 12.65, 0.62, 9.65, 0x799b9c, 0.24);
  box(0, -0.22, 0, 12.72, 0.44, 9.72, 0xf9faf3, 0.19);
  for (const [i, palette] of [
    [0, [0xe6b680, 0xecc28d, 0xe3b07c]],
    [2, [0xedc899, 0xf5d3ab, 0xf6c899]],
  ]) {
    const z = center(i)[1];
    for (let j = 0; j < 10; j++) {
      const cut = 1.35 + ((j * 7) % 5) * 0.85;
      for (const [x, w] of [
        [-6 + cut / 2, cut],
        [-3 + cut / 2, 6 - cut],
      ])
        box(x, 0, z - 2.025 + j * 0.45, w - 0.018, 0.05, 0.44, palette[(j + Math.round(w)) % 3]);
    }
  }
  for (let a = 0; a < 8; a++)
    for (let b = 0; b < 6; b++) {
      box(0.375 + 0.75 * a, 0, -4.125 + 0.75 * b, 0.735, 0.05, 0.735, (a + b) % 2 ? 0xfaf1db : 0xc1e5d8);
      box(0.375 + 0.75 * a, 0, 0.375 + 0.75 * b, 0.735, 0.05, 0.735, (a + b) % 2 ? 0x86bb79 : 0x91c581);
    }
  // Cutaway walls, door thresholds and skirting.
  for (const [x, tint] of [
    [-3, 0x86cbcf],
    [3, 0xffce87],
  ]) {
    box(x, 1.36, -4.55, 6.2, 2.74, 0.25, tint, 0.06);
    box(x, 2.73, -4.55, 6.2, 0.12, 0.3, white, 0.04);
    box(x, 0.14, -4.39, 6, 0.2, 0.1, white);
    for (const s of [-1, 1]) {
      box(x + s * 1.86, 0.36, 0, 2.27, 0.72, 0.19, x < 0 ? 0xc7b3e8 : 0x81c9af, 0.04);
      box(x + s * 1.86, 0.74, 0, 2.3, 0.11, 0.25, white, 0.03);
    }
    box(x, 0.1, 4.59, 6.2, 0.23, 0.19, white, 0.06);
  }
  for (const side of [-1, 1]) {
    const x = side * 6.06;
    for (const [z, h, tint] of [
      [-3.54, 2.65, side === 1 ? 0xffdca3 : 0x95dada],
      [-1.28, 1.05, 0xf4ecdc],
      [2.25, 0.48, side === 1 ? 0x9bd8bb : 0xd5c0ee],
    ]) {
      const d = z < -3 ? 2.1 : z < 0 ? 2.55 : 4.5;
      box(x, h / 2, z, 0.21, h, d, tint, 0.05);
      box(x, h, z, 0.26, 0.11, d, white, 0.04);
    }
  }
  for (const [z, d, h] of [
    [-3.4, 2.4, 2.36],
    [-1.86, 0.7, 1.02],
    [0, 1.2, 0.55],
    [3.18, 2.78, 0.5],
  ]) {
    box(0, h / 2, z, 0.19, h, d, 0xf3e7d9, 0.04);
    box(0, h, z, 0.26, 0.1, d, white, 0.035);
  }
  // Living room.
  pane(-4.42, 2.13);
  frame(-2.55, 1.87, 0.9, 0xff9e87);
  frame(-1.54, 1.67, 0.72, 0x78cabe);
  for (let i = 0; i < 6; i++)
    box(-5.61 + i * 0.085, 1.46, -4.08, 0.14, 1.96, 0.14, i % 2 ? 0xe9faf3 : white, 0.06);
  box(-3.35, 0.05, -1.92, 3.66, 0.05, 2.28, 0xf9f1dc, 0.02);
  box(-3.35, 0.083, -1.92, 3.45, 0.02, 2.1, 0x5cb6c7);
  for (let j = 0; j < 6; j++) box(-4.84 + j * 0.59, 0.1, -1.92, 0.065, 0.018, 2, 0x98d8d6);
  box(-3.39, 0.35, -3.41, 3.4, 0.42, 1.26, 0x176d83, 0.17);
  box(-3.39, 0.89, -3.89, 3.3, 1, 0.34, 0x25879a, 0.16);
  for (const s of [-1, 1]) {
    box(-3.39 + s * 1.61, 0.66, -3.42, 0.36, 0.76, 1.38, 0x299aaa, 0.17);
    box(-3.39 + s * 0.7, 0.64, -3.32, 1.38, 0.32, 1, 0x48bbc0, 0.13);
    box(-3.39 + s * 0.7, 1.06, -3.7, 1.38, 0.68, 0.34, 0x3ba6b4, 0.15);
    box(-3.39 + s * 1.08, 1.07, -3.32, 0.57, 0.56, 0.28, s > 0 ? 0xffae76 : 0xffd45b, 0.11, s * 0.24, s * 0.19);
  }
  surface(-3.39, -3.47, 3.52, 1.4, 1.38);
  cyl(-3.25, 0.36, -1.77, 0.19, 0.49, wood);
  cyl(-3.25, 0.64, -1.77, 0.73, 0.145, 0xffdda4);
  box(-3.11, 0.756, -1.74, 0.51, 0.09, 0.33, 0xf67262, 0.03, 0.3);
  cyl(-3.51, 0.8, -1.94, 0.11, 0.18, white);
  surface(-3.25, -1.77, 1.23, 1.21, 0.8);
  plant(-0.63, 0, -3.75, 1.36, white);
  // Kitchen.
  pane(2.87, 2.3);
  box(2.69, 0.51, -3.82, 4.68, 1.02, 1.08, 0x329e8e, 0.05);
  for (let i = 0; i < 5; i++) {
    const x = 0.85 + i * 0.92;
    box(x, 0.56, -3.24, 0.87, 0.84, 0.07, 0x71c4af, 0.035);
    box(x, 0.84, -3.18, 0.34, 0.055, 0.055, ink);
  }
  box(2.71, 1.09, -3.77, 4.9, 0.16, 1.21, white, 0.045);
  box(2.72, 1.19, -3.76, 1.2, 0.035, 0.73, 0x708798, 0.01);
  box(2.72, 1.22, -3.76, 1.04, 0.04, 0.56, 0x9cc1d1, 0.01);
  cyl(2.72, 1.43, -4.12, 0.048, 0.53, ink);
  box(2.72, 1.68, -3.95, 0.09, 0.09, 0.42, ink, 0.04);
  for (let i = 0; i < 4; i++)
    cyl(0.76 + 0.48 * (i % 2), 1.196, -3.98 + 0.44 * Math.floor(i / 2), 0.192, 0.05, ink);
  plant(4.32, 1.17, -3.8, 0.7);
  box(5.3, 1.25, -3.68, 1.16, 2.47, 1.35, 0xbdd2dc, 0.105);
  for (const [y, h] of [
    [1.65, 1.48],
    [0.45, 0.79],
  ]) {
    box(5.29, y, -2.97, 1.12, h, 0.13, white, 0.055);
    box(4.94, y, -2.86, 0.05, h * 0.56, 0.09, ink, 0.02);
  }
  box(5.5, 1.63, -2.87, 0.33, 0.36, 0.03, gold, 0.01, 0, 0.12);
  surface(2.8, -3.77, 5, 1.15, 1.26);
  surface(5.3, -3.7, 1.2, 1.32, 2.5);
  for (const side of [-1, 1]) {
    const x = 2.17 + side * 1.39;
    cyl(x, 0.3, -1.62, 0.24, 0.6, wood);
    cyl(x, 0.65, -1.62, 0.42, 0.18, 0xff9572);
    surface(x, -1.62, 0.7, 0.72, 0.74);
  }
  cyl(2.17, 0.5, -1.62, 0.24, 1, oak);
  cyl(2.17, 1, -1.62, 1, 0.15, 0xffd38f);
  cyl(2.17, 1.12, -1.62, 0.38, 0.19, white, 0.18);
  for (let i = 0; i < 3; i++)
    ball(2 + i * 0.17, 1.31, -1.62 + (i % 2) * 0.15, 0.15, 0.15, 0.15, [0xfd7557, gold, 0x8bb54f][i]);
  surface(2.17, -1.62, 1.85, 1.85, 1.42);
  // Bedroom.
  box(-3.77, 0.07, 2.38, 3.36, 0.07, 3.5, 0xbaa1da, 0.03);
  box(-3.77, 0.33, 2.04, 2.55, 0.43, 3.26, oak, 0.13);
  box(-3.77, 0.81, 0.48, 2.7, 1.45, 0.23, 0x9562ba, 0.1);
  box(-3.77, 0.68, 2.08, 2.49, 0.38, 3.14, white, 0.15);
  box(-3.77, 0.84, 2.66, 2.55, 0.37, 2.14, 0x9371db, 0.14);
  box(-3.77, 1.02, 1.84, 2.55, 0.2, 0.46, 0xbfaaef, 0.1);
  for (const s of [-1, 1]) {
    box(-3.77 + s * 0.59, 0.99, 1.1, 1.01, 0.27, 0.67, white, 0.13, s * 0.07);
    box(-3.77 + s * 1.78, 0.44, 0.99, 0.73, 0.8, 0.8, oak, 0.06);
    box(-3.77 + s * 1.78, 0.55, 1.4, 0.6, 0.32, 0.05, 0xffdda4, 0.02);
    cyl(-3.77 + s * 1.78, 0.99, 0.99, 0.13, 0.27, gold);
    cyl(-3.77 + s * 1.78, 1.27, 0.99, 0.18, 0.32, white, 0.31);
  }
  for (let i = 0; i < 3; i++) box(-3.77, 1.036, 2.83 + i * 0.22, 2.45, 0.023, 0.072, 0xe0cafb);
  surface(-3.77, 2.04, 2.54, 3.26, 1.12);
  surface(-3.77, 0.94, 4.29, 0.86, 1.52);
  plant(-0.74, 0, 3.76, 1.15, 0xf68b78);
  // Greenhouse with slatted walkway, raised beds and flowers.
  for (let i = 0; i < 9; i++)
    box(3.08, 0.055, 0.3 + i * 0.48, 1.34, 0.09, 0.42, i % 2 ? 0xecaa70 : 0xffc181, 0.045);
  for (const x of [1.28, 4.82]) {
    for (let i = 0; i < 3; i++) {
      const z = 0.94 + i * 1.29;
      box(x, 0.23, z, 1.72, 0.41, 1.04, wood, 0.07);
      box(x, 0.46, z, 1.78, 0.14, 1.13, 0xe09152, 0.045);
      box(x, 0.54, z, 1.55, 0.08, 0.93, 0x774332);
      for (let j = 0; j < 3; j++) {
        const a = x - 0.52 + j * 0.52;
        for (let s of [-1, 1])
          ball(a + s * 0.106, 0.73, z, 0.131, 0.285, 0.16, s === 1 ? 0x43a558 : 0x85cc4b, s * -0.65);
        if (i !== 1) {
          cyl(a, 0.85, z, 0.03, 0.72, 0x4a9454);
          for (let k = 0; k < 5; k++)
            ball(
              a + 0.115 * Math.cos(k * 1.26),
              1.16 + 0.063 * Math.sin(k * 1.26),
              z + 0.09 * Math.sin(k * 1.26),
              0.1,
              0.1,
              0.1,
              i ? 0xff6c65 : 0xffc426,
            );
          ball(a, 1.23, z, 0.105, 0.09, 0.105, white);
        } else ball(a, 0.93, z, 0.155, 0.17, 0.155, 0xff643e);
      }
      surface(x, z, 1.7, 1, 1.18);
    }
  }
  furnish({ box, ball, cyl, surface, plant });
  const shell = mesh();
  finish.apply(shell.material);
  return { shell, heights };
}

function dispose(node) {
  node.traverse((o) => {
    if (o.isInstancedMesh) o.dispose();
    o.geometry?.dispose();
    o.material?.dispose();
  });
}
export function diorama(canvas, onLost) {
  const options = { alpha: true, antialias: true, powerPreference: 'low-power' };
  const context = canvas.getContext('webgl2', options);
  if (!context) return null;
  const renderer = new T.WebGLRenderer({ canvas, context, ...options });
  const eco = profile('auto', navigator, false) === 'eco';
  const scene = new T.Scene(),
    camera = new T.OrthographicCamera(-1, 1, 1, -1, 0.1, 120);
  const sun = new T.DirectionalLight(0xfff0d5, 2.14);
  sun.position.set(-5, 9, 3.4);
  sun.castShadow = true;
  Object.assign(sun.shadow.camera, { left: -9, right: 9, bottom: -9, top: 9, near: 0.1, far: 32 });
  sun.shadow.camera.updateProjectionMatrix();
  sun.shadow.mapSize.set(eco ? 768 : 1536, eco ? 768 : 1536);
  sun.shadow.normalBias = 0.026;
  sun.shadow.bias = -0.00025;
  sun.shadow.radius = 3;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFSoftShadowMap;
  renderer.shadowMap.autoUpdate = false;
  renderer.shadowMap.needsUpdate = true;
  const sky = new T.HemisphereLight(0xf6fbff, 0xffe5f5, 1.86);
  const fill = new T.DirectionalLight(0xddeaff, 0.64);
  fill.position.set(4, 5, -4);
  const finish = finishes(eco);
  const { shell, heights } = build(finish);
  scene.add(shell, sun, sky, fill);
  const group = new T.Group();
  scene.add(group);
  const motion = matchMedia('(prefers-reduced-motion:reduce)');
  const instances = new Map();
  const lights = new T.Group();
  scene.add(lights);
  let animation = [],
    frame = 0,
    last = 0,
    visible = true,
    signature = '',
    disposed = false;
  function paint() {
    if (visible && !disposed) renderer.render(scene, camera);
  }
  function animate(time) {
    frame = 0;
    if (!visible || document.hidden || !animation.length || disposed) return;
    if (time - last >= (eco ? 60 : 33)) {
      animation = animation.filter((item) => {
        if (item.tick(motion.matches ? time + 1000 : time) === true) {
          item.tick = null;
          renderer.shadowMap.needsUpdate = true;
          return false;
        }
        return true;
      });
      paint();
      last = time;
    }
    if (!motion.matches && animation.length) frame = requestAnimationFrame(animate);
  }
  function wake() {
    if (!frame && animation.length && visible) frame = requestAnimationFrame(animate);
  }
  document.addEventListener('visibilitychange', wake);
  motion.addEventListener('change', wake);
  canvas.addEventListener('webglcontextlost', onLost);
  return {
    update(devices) {
      const key = devices.map((d) => [d.id, d.spot, d.t, d.v, d.link].join(':')).join('/');
      if (key === signature) return;
      signature = key;
      for (const [id, item] of instances) {
        if (
          devices.some(
            (d) =>
              d.id === id &&
              d.t === item.d.t &&
              d.spot === item.d.spot &&
              d.v === item.d.v &&
              d.link === item.d.link,
          )
        )
          continue;
        group.remove(item.model);
        dispose(item.model);
        if (!devices.some((d) => d.id === id)) instances.delete(id);
      }
      lights.clear();
      animation = [];
      const glow = new Map();
      for (const d of devices) {
        let item = instances.get(d.id);
        if (!item?.model.parent) {
          item = {
            d,
            ...appliance(
              d,
              Math.max(heights[d.spot], roomOf(d.spot) === 3 ? 0.106 : 0.034),
              motion.matches ? null : item?.d,
            ),
          };
          instances.set(d.id, item);
          group.add(item.model);
        }
        if (item.tick) animation.push(item);
        if (d.link && d.v && [4, 6, 15].includes(d.t)) {
          const r = roomOf(d.spot);
          if (!glow.has(r) || d.t === 4) glow.set(r, d);
        }
      }
      for (const d of glow.values()) {
        const [x, z] = point(d.spot);
        const light = new T.PointLight(
          d.t === 4 ? 0xffbd59 : d.t === 6 ? 0xff3737 : 0xff6932,
          d.t === 4 ? 8.5 : 4,
          4.4,
          1.7,
        );
        light.position.set(x, 1.7 + heights[d.spot], z);
        lights.add(light);
      }
      renderer.shadowMap.needsUpdate = true;
      wake();
    },
    height(spot) {
      return heights[spot];
    },
    light(night) {
      finish.evening.value = +night;
      sky.color.set(night ? 0xb3caff : 0xfff8eb);
      sky.groundColor.set(night ? 0xb2a0f7 : 0xf0edff);
      sky.intensity = night ? 0.83 : 1.52;
      sun.color.set(night ? 0x9aa9ff : 0xffe4c2);
      sun.intensity = night ? 0.56 : 1.84;
      fill.intensity = night ? 0.26 : 0.64;
    },
    view(v) {
      const { width, height, angle, elevation, scale, target } = v;
      const ratio = pixelRatio(width, height, devicePixelRatio, eco, false, false);
      if (canvas.width !== Math.floor(width * ratio) || canvas.height !== Math.floor(height * ratio)) {
        renderer.setPixelRatio(ratio);
        renderer.setSize(width, height, false);
      }
      const [x, y, z] = target;
      const radius = 35 * Math.cos(elevation);
      camera.position.set(
        x + radius * Math.sin(angle),
        y + 35 * Math.sin(elevation),
        z + radius * Math.cos(angle),
      );
      camera.lookAt(x, y, z);
      camera.left = -width / (2 * scale);
      camera.right = -camera.left;
      camera.top = height / (2 * scale);
      camera.bottom = -camera.top;
      camera.updateProjectionMatrix();
      paint();
    },
    visible(value) {
      visible = value;
      if (visible) wake();
    },
    destroy() {
      disposed = true;
      cancelAnimationFrame(frame);
      document.removeEventListener('visibilitychange', wake);
      motion.removeEventListener('change', wake);
      canvas.removeEventListener('webglcontextlost', onLost);
      dispose(scene);
      finish.dispose();
      sun.shadow.dispose();
      renderer.dispose();
    },
  };
}
