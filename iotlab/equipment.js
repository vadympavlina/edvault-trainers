import * as T from '../networklab/three.module.min.js';
import { kit } from './geometry.js';
import { point } from './rooms.js';
import { active } from './model.js';

const white = 0xf6f7fa,
  ink = 0x263751,
  metal = 0x7895a3,
  oak = 0xb7754b,
  blue = 0x3baff2,
  mint = 0x26c7a1,
  red = 0xf24a34,
  gold = 0xffb632;
const face = Math.PI / 2;

// One instanced draw for the whole sprinkler, steam plume or rain shower.
function particles(type) {
  const water = type === 7,
    rain = type === 10,
    count = water ? 40 : rain ? 14 : 11;
  const mat = new T.MeshBasicMaterial({
    color: water ? 0x53d2ff : rain ? 0x59bbff : 0xe6fcff,
    transparent: true,
    opacity: water ? 0.92 : rain ? 0.85 : 0.41,
    depthWrite: false,
  });
  const dots = new T.InstancedMesh(new T.SphereGeometry(1, 6, 4), mat, count);
  const dummy = new T.Object3D();
  dots.frustumCulled = false;
  dots.instanceMatrix.setUsage(T.DynamicDrawUsage);
  function tick(time) {
    for (let i = 0; i < count; i++) {
      const a = i * 2.4;
      const t = (time / (rain ? 690 : water ? 1030 : 1950) + i / count) % 1;
      if (water) {
        const angle = ((i % 5) * 2 * Math.PI) / 5 + time * 0.00042;
        const radius = 1.47 * t;
        dummy.position.set(Math.cos(angle) * radius, 0.83 + 3.55 * t - 4.32 * t * t, Math.sin(angle) * radius);
        dummy.scale.setScalar(0.056);
      } else if (rain) {
        dummy.position.set(0.39 * Math.sin(a), 1.68 - 1.45 * t, 0.31 * Math.cos(a));
        dummy.scale.set(0.027, 0.115, 0.027);
      } else {
        dummy.position.set(0.2 * Math.sin(a + t * 5) * t, 0.91 + t * 1.52, 0.2 * Math.cos(a) * t);
        dummy.scale.setScalar(0.06 + 0.16 * Math.sin(t * Math.PI));
      }
      dummy.updateMatrix();
      dots.setMatrixAt(i, dummy.matrix);
    }
    dots.instanceMatrix.needsUpdate = true;
  }
  tick(0);
  return { dots, tick };
}

export function appliance(d, height, previous) {
  const { box, cyl, ball, mesh } = kit(),
    on = d.link && active(d);
  const status = !d.link ? metal : on ? mint : blue;
  const children = [];
  let tick;
  function lamp(x, y, z, r, color) {
    const bulb = new T.Mesh(new T.SphereGeometry(r, 12, 10), new T.MeshBasicMaterial({ color }));
    bulb.position.set(x, y, z);
    children.push(bulb);
  }
  function base(s = 0.34) {
    cyl(0, 0.082, 0, s, 0.117, ink);
    cyl(0, 0.148, 0, s * 0.93, 0.043, status);
  }
  function dial(r) {
    cyl(0, 0.62, 0, r, 0.17, ink, undefined, face);
    cyl(0, 0.62, 0.099, r * 0.89, 0.035, white, undefined, face);
    for (let i = 0; i < 12; i++) {
      const a = (i * Math.PI) / 6;
      box(0.31 * Math.sin(a), 0.62 + 0.31 * Math.cos(a), 0.126, 0.021, 0.067, 0.02, ink, 0, 0, -a);
    }
  }
  function needle(angle, len, color) {
    box(
      (Math.sin(angle) * len) / 2,
      0.62 + (Math.cos(angle) * len) / 2,
      0.15,
      0.045,
      len,
      0.03,
      color,
      0,
      0,
      -angle,
    );
    ball(0, 0.62, 0.17, 0.05, 0.05, 0.046, ink);
  }
  switch (d.t) {
    case 0:
      base();
      cyl(0, 0.32, 0, 0.104, 0.33, metal);
      box(0, 0.71, 0, 0.78, 0.67, 0.54, white, 0.16);
      cyl(0, 0.73, 0.262, 0.275, 0.124, ink, undefined, face);
      ball(0, 0.73, 0.35, 0.189, 0.189, 0.106, on ? mint : 0x4562a3);
      ball(-0.061, 0.8, 0.435, 0.052, 0.052, 0.023, white);
      if (on) lamp(0.266, 0.49, 0.282, 0.042, mint);
      break;
    case 1:
      base(0.295);
      box(0, 0.76, 0, 0.455, 1.24, 0.275, white, 0.115);
      cyl(0, 0.711, 0.151, 0.062, 0.965, 0xc0d7e6);
      {
        const h = 0.16 + (0.76 * (d.v + 20)) / 70;
        cyl(0, 0.307 + h / 2, 0.168, 0.055, h, on ? red : blue);
        ball(0, 0.339, 0.182, 0.115, 0.115, 0.08, on ? red : blue);
      }
      for (let i = 0; i < 5; i++) box(0.133, 0.589 + i * 0.14, 0.146, 0.071, 0.019, 0.019, ink);
      break;
    case 2:
      base();
      cyl(0, 0.39, 0, 0.112, 0.6, ink);
      cyl(0, 0.8, 0, 0.435, 0.19, on ? 0x353e84 : 0xffb131, undefined, face);
      if (on) {
        ball(0, 0.81, 0.11, 0.264, 0.264, 0.04, white);
        ball(0.1, 0.886, 0.157, 0.236, 0.236, 0.025, 0x353e84);
      } else lamp(0, 0.81, 0.12, 0.251, 0xffed77);
      break;
    case 3:
      cyl(0, 0.24, 0, 0.407, 0.46, 0xcd6941, 0.291);
      cyl(0, 0.45, 0, 0.439, 0.099, 0xe29867);
      cyl(0, 0.51, 0, 0.38, 0.035, on ? 0xc98f58 : 0x4b352e);
      for (const s of [-1, 1])
        ball(-0.1 + s * 0.111, 0.72, 0, 0.104, 0.244, 0.094, on ? 0xd0aa4b : 0x60bd50, -s * (on ? 1.24 : 0.6));
      box(0.23, 0.823, 0, 0.052, 0.623, 0.055, metal);
      box(0.23, 1.08, 0, 0.281, 0.281, 0.18, on ? gold : blue, 0.045);
      break;
    case 4:
      base(0.39);
      cyl(0, 0.84, 0, 0.052, 1.51, oak);
      cyl(0, 1.222, 0, 0.492, 0.072, 0xc28934);
      if (on) {
        const shade = new T.Mesh(
          new T.CylinderGeometry(0.275, 0.51, 0.57, 24),
          new T.MeshLambertMaterial({ color: 0xffb344, emissive: 0xffbc49, emissiveIntensity: 0.92 }),
        );
        shade.position.y = 1.533;
        children.push(shade);
      } else cyl(0, 1.533, 0, 0.275, 0.57, 0xddd8c9, 0.51);
      cyl(0, 1.82, 0, 0.273, 0.045, gold);
      cyl(0, 1.85, 0, 0.225, 0.04, on ? 0xfff0a0 : ink);
      if (on) {
        lamp(0, 1.175, 0, 0.193, 0xffefae);
        lamp(0, 1.83, 0, 0.21, 0xfff7c5);
      }
      break;
    case 5: {
      base(0.41);
      cyl(0, 0.56, 0, 0.078, 0.96, ink);
      cyl(0, 1.12, 0, 0.564, 0.187, 0x346591, undefined, face);
      cyl(0, 1.12, 0.103, 0.5, 0.026, 0xc2f6ff, undefined, face);
      const rotor = kit();
      for (let i = 0; i < 5; i++) {
        const a = (i * 2 * Math.PI) / 5;
        rotor.ball(Math.cos(a) * 0.26, Math.sin(a) * 0.26, 0.152, 0.226, 0.091, 0.055, 0x2576af, a + 0.29);
        box(0, 1.12, 0.24, 1.017, 0.017, 0.017, white, 0, 0, a);
      }
      rotor.ball(0, 0, 0.215, 0.118, 0.118, 0.104, white);
      const moving = rotor.mesh();
      moving.position.y = 1.12;
      moving.castShadow = false;
      children.push(moving);
      if (on) tick = (t) => (moving.rotation.z = -t * 0.0078);
      break;
    }
    case 6:
      base(0.409);
      cyl(0, 0.24, 0, 0.398, 0.16, white);
      cyl(0, 0.473, 0, 0.212, 0.43, on ? red : 0x883d49, 0.35);
      if (on) {
        lamp(0, 0.644, 0, 0.193, 0xff5347);
        const beacon = children[0];
        tick = (t) => beacon.scale.setScalar(0.84 + 0.29 * Math.sin(t * 0.004));
      }
      break;
    case 7:
      base();
      cyl(0, 0.419, 0, 0.11, 0.71, mint);
      cyl(0, 0.772, 0, 0.288, 0.178, ink);
      cyl(0, 0.881, 0, 0.191, 0.114, blue);
      break;
    case 9:
      box(0, 0.06, 0, 0.954, 0.095, 0.466, oak);
      for (const x of [-0.408, 0.408]) box(x, 0.738, 0, 0.085, 1.392, 0.163, white);
      box(0, 1.433, 0, 0.91, 0.074, 0.167, white);
      {
        const leaf = kit();
        leaf.box(0.36, 0.69, 0, 0.72, 1.33, 0.09, 0xcc8353, 0.025);
        leaf.box(0.36, 0.999, 0.055, 0.53, 0.45, 0.032, 0x87cce9);
        leaf.ball(0.616, 0.632, 0.116, 0.068, 0.065, 0.062, gold);
        const panel = leaf.mesh();
        panel.position.set(-0.36, 0.075, 0);
        panel.rotation.y = on ? -1.28 : 0;
        children.push(panel);
      }
      break;
    case 10:
      base(0.426);
      cyl(0, 0.267, 0, 0.39, 0.224, white, 0.267);
      cyl(0, 0.396, 0, 0.309, 0.046, on ? blue : metal);
      for (let j = -2; j <= 2; j++) box(j * 0.091, 0.431, 0, 0.02, 0.024, 0.39, ink);
      break;
    case 11:
      if (on)
        for (let i = 0; i < 4; i++)
          ball(0.33 * Math.cos(i * 1.6), 0.029, 0.33 * Math.sin(i * 1.6), 0.45, 0.025, 0.34, blue);
      cyl(0, 0.145, 0, 0.402, 0.22, white);
      cyl(0, 0.273, 0, 0.221, 0.059, on ? red : mint);
      break;
    case 12:
      base();
      dial(0.436);
      needle(-2.2 + d.v * 0.044, 0.292, blue);
      break;
    case 13:
      base();
      dial(0.45);
      needle((d.v * Math.PI) / 6, 0.201, red);
      box(0, 0.758, 0.19, 0.025, 0.281, 0.018, ink);
      break;
    case 14:
      base();
      box(0, 0.528, 0, 0.84, 0.746, 0.37, ink, 0.085);
      for (let i = 0; i < 5; i++) {
        const h = on ? [0.265, 0.455, 0.56, 0.329, 0.418][i] : 0.08;
        box(-0.286 + 0.143 * i, 0.272 + h / 2, 0.186, 0.087, h, 0.042, i === 2 && on ? gold : mint);
      }
      break;
    case 15:
      box(0, 0.51, 0, 0.969, 0.92, 0.34, white, 0.083);
      for (let i = 0; i < 6; i++)
        box(-0.353 + i * 0.142, 0.55, 0.17, 0.094, 0.652, 0.052, on ? 0xff5a20 : ink, 0.018);
      for (const x of [-0.32, 0.32]) box(x, 0.077, 0, 0.155, 0.089, 0.465, ink);
      break;
    case 16: {
      box(0, 0.82, 0, 1.25, 1.59, 0.127, white, 0.055);
      box(0, 0.82, 0.07, 1.136, 1.48, 0.052, 0x73cffa);
      box(0, 0.82, 0.116, 0.056, 1.476, 0.043, white);
      box(0, 1.597, 0.18, 1.395, 0.073, 0.082, ink);
      for (const side of [-1, 1]) {
        const curtain = kit();
        for (let j = 0; j < 5; j++)
          curtain.box(-side * (0.069 + j * 0.123), 0, 0, 0.155, 1.49, 0.147, j % 2 ? 0xab92e4 : 0x8769ca, 0.054);
        const panel = curtain.mesh();
        panel.position.set(side * 0.608, 0.802, 0.184);
        panel.scale.x = on ? 0.28 : 1;
        children.push(panel);
      }
      break;
    }
    case 17:
      box(-0.173, 0.374, 0, 0.553, 0.737, 0.292, white, 0.081);
      cyl(-0.173, 0.374, 0.146, 0.207, 0.04, on ? mint : ink, undefined, face);
      for (const i of [-1, 1]) cyl(-0.173 + i * 0.078, 0.371, 0.178, 0.038, 0.046, white, undefined, face);
      box(0.155, 0.08, 0, 0.653, 0.067, 0.08, ink);
      cyl(0.42, 0.196, 0, 0.13, 0.24, ink);
      if (on) lamp(0.42, 0.46, 0, 0.192, 0x88ffbe);
      else ball(0.42, 0.46, 0, 0.192, 0.192, 0.192, metal);
      break;
    case 18:
      cyl(0, 0.461, 0, 0.34, 0.817, white, 0.435);
      cyl(0, 0.226, 0, 0.424, 0.14, on ? blue : metal);
      cyl(0, 0.882, 0, 0.25, 0.066, on ? 0x5fc7f7 : ink);
      break;
  }
  if (on && [7, 10, 18].includes(d.t)) {
    const spray = particles(d.t);
    children.push(spray.dots);
    tick = spray.tick;
  }
  const model = mesh();
  for (const child of children) model.add(child);
  const [x, z] = point(d.spot);
  model.position.set(x, height, z);
  if (height > 0.25) model.scale.setScalar(0.76);
  if (!d.link) model.traverse((m) => m.material?.color.set(0xa8b2ba));
  if ([9, 16].includes(d.t) && previous?.t === d.t && (previous.link && active(previous)) !== on) {
    const start = performance.now();
    tick = (time) => {
      const f = Math.max(0, Math.min(1, (time - start) / 600));
      const progress = (on ? 0 : 1) + (on ? 1 : -1) * f * f * (3 - 2 * f);
      if (d.t === 9) children[0].rotation.y = -1.28 * progress;
      else children.forEach((c) => (c.scale.x = 1 - 0.72 * progress));
      return f === 1;
    };
  }
  return { model, tick };
}
