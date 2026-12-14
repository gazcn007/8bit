import * as T from 'three';
import {
  ball,
  black,
  box,
  cable,
  cylinder,
  glow,
  group,
  ink,
  light,
  lit,
  mesh,
  paint,
  plane,
  randomSequence,
  shadow,
} from './model';
import { plant } from './furniture';

const wood = 0x915e44,
  ivory = 0xeee2d2,
  mist = 0xd0c7bb;
function landscape() {
  return paint(960, 518, (c) => {
    c.fillStyle = '#f7dcb9';
    c.fillRect(0, 0, 960, 518);
    c.fillStyle = '#ca552d';
    c.beginPath();
    c.arc(648, 212, 128, 0, Math.PI * 2);
    c.fill();
    for (const [layer, color] of ['#ce9d75', '#a76148', '#764538', '#422b2a', '#1f2224'].entries()) {
      c.fillStyle = color;
      c.beginPath();
      c.moveTo(0, 518);
      for (let x = 0; x <= 960; x++) {
        const u = x * 0.008 + layer * 12;
        const y =
          205 +
          layer * 61 +
          Math.cos(u) * 65 +
          Math.sin(u * 2.5) * 24 +
          Math.sin(8 * u) * 6 +
          Math.sin(u * 80) * 1.8;
        c.lineTo(x, y);
      }
      c.lineTo(960, 518);
      c.fill();
    }
  });
}

function bed(p: T.Group, halo: T.Texture) {
  box(p, 0x978171, 0, 0.016, 2.09, 3.54, 0.019, 2.639);
  for (const x of [-1.709, -1.633, 1.633, 1.709]) box(p, 0x4e4141, x, 0.027, 2.09, 0.024, 0.004, 2.61);
  shadow(p, halo, 0, 0.028, 1.498, 4.45, 4.86);
  box(p, 0x2c232c, 0, 0.172, 1.415, 2.107, 0.291, 2.605, 0.044);
  box(p, wood, 0, 0.312, 1.499, 2.436, 0.153, 2.833, 0.04);
  box(p, 0x765141, 0, 0.822, 0.228, 2.555, 1.214, 0.21, 0.037);
  box(p, 0xaea093, 0, 0.842, 0.343, 2.336, 1.008, 0.101, 0.048);
  box(p, ivory, 0, 0.529, 1.554, 2.2, 0.286, 2.426, 0.102);
  for (const s of [-1, 1]) {
    const pillow = group(p, 0.539 * s, 0.831, 0.641, s * 0.061);
    box(pillow, ivory, 0, 0, 0, 1.022, 0.602, 0.315, 0.15).rotation.x = -0.531;
    box(pillow, 0x998773, -0.033 * s, -0.042, 0.231, 0.796, 0.372, 0.24, 0.112).rotation.x = -0.49;
  }
  box(p, ivory, 0, 0.627, 1.826, 2.267, 0.305, 1.97, 0.139);
  box(p, mist, 0, 0.776, 1.102, 2.251, 0.108, 0.443, 0.05);
  box(p, 0x42625a, 0, 0.655, 2.228, 2.322, 0.31, 0.685, 0.088);
  for (const z of [1.993, 2.028, 2.437, 2.472]) box(p, 0xc8ab82, 0, 0.811, z, 2.154, 0.006, 0.017);
  for (const x of [-1.748, 1.748]) {
    shadow(p, halo, x, 0.005, 0.518, 1.26, 1.52);
    box(p, wood, x, 0.459, 0.398, 0.814, 0.296, 0.613, 0.021);
    box(p, 0xb18360, x, 0.471, 0.713, 0.78, 0.199, 0.034);
    box(p, black, x, 0.512, 0.735, 0.195, 0.016, 0.042);
    cylinder(p, 0x402f25, x, 0.654, 0.43, 0.164, 0.082);
    ball(p, lit(0xffda8a), x, 0.869, 0.43, 0.209);
    for (let i = -4; i <= 4; i++) {
      const y = i * 0.041;
      cylinder(p, lit(0xd69557), x, 0.869 + y, 0.43, Math.sqrt(0.044 - y * y), 0.006);
    }
    glow(p, halo, 0xff9832, x, 0.877, 0.476, 1.21, 1.3, 0.61);
  }
}

export function bedroom(p: T.Group, halo: T.Texture) {
  box(p, 0x624137, 0, 0.722, 0.017, 4.901, 1.446, 0.08);
  for (let j = 0; j < 64; j++) box(p, wood, (j - 31.5) * 0.076, 0.727, 0.071, 0.061, 1.45, 0.077);
  box(p, lit(0xffbd6a), 0, 1.46, 0.078, 4.86, 0.028, 0.041);
  glow(p, halo, 0xff7422, 0, 1.461, 0.158, 5.166, 0.521, 0.56);
  box(p, black, 0, 2.263, 0.038, 1.934, 1.059, 0.068);
  plane(p, ink(landscape(), 0xeeceb7), 0, 2.263, 0.077, 1.872, 1.001);
  bed(p, halo);
  // A recessed picture window on the exterior wall.
  const bay = group(p, -2.53, 0, 2.44, Math.PI / 2);
  box(bay, 0x887876, 0, 0.33, -0.097, 4.89, 0.677, 0.242);
  box(bay, 0x887876, 0, 3.055, -0.097, 4.89, 0.341, 0.242);
  for (const s of [-1, 1]) {
    box(bay, 0x887876, s * 2.075, 1.772, -0.087, 0.659, 2.335, 0.217);
    for (let i = 0; i < 8; i++) {
      const x = (1.51 + i * 0.083) * s;
      cylinder(bay, i % 2 ? 0x736577 : 0x887b88, x, 1.566, 0.15 + 0.03 * Math.sin(i), 0.061, 3.079, 0.086, 12);
    }
  }
  box(bay, wood, 0, 0.668, 0.091, 3.79, 0.08, 0.37);
  box(bay, black, 0, 1.793, 0.023, 0.055, 2.26, 0.092);
  for (let i = 0; i < 5; i++)
    box(bay, 0x2b2733, 0, 2.867 - i * 0.046, 0.035, 3.52, 0.026, 0.122).rotation.x = -0.36;
  box(p, 0x493b3e, 1.295, 1.489, 4.65, 2.26, 2.975, 0.266);
  for (let i = 0; i < 4; i++) {
    box(p, 0x997464, 0.455 + i * 0.56, 1.491, 4.49, 0.544, 2.927, 0.072);
    box(p, 0x382629, 0.657 + i * 0.56, 1.487, 4.442, 0.017, 0.4, 0.018);
  }
  plant(p, 2.042, 0, 3.294, 0.808, halo);
  light(p, 0xffbe84, 6.24, 4.68, 0.612, 2.061, 1.644);
  light(p, 0x1abcfb, 2.86, 3.92, -2.079, 1.624, 1.74);
  light(p, 0xf6238a, 2.74, 3.22, -2.079, 1.42, 3.34);
}

// A continuous profile forms the outer wall, lip and inside of each basin.
function basin(p: T.Group, x: number, y: number, z: number, w: number, h: number, d: number) {
  const profile = [
    [0, 0.01],
    [0.69, 0.01],
    [0.76, 0.034],
    [0.8, 0.091],
    [0.93, 0.51],
    [0.999, 0.932],
    [1, 0.974],
    [0.99, 1],
    [0.96, 1],
    [0.94, 0.966],
    [0.869, 0.535],
    [0.76, 0.255],
    [0.69, 0.192],
    [0.631, 0.174],
    [0, 0.174],
  ];
  const bowl = new T.LatheGeometry(
    profile.map(([r, level]) => new T.Vector2(r, level)),
    52
  );
  mesh(p, bowl, ivory, x, y, z).scale.set(w / 2, h, d / 2);
}

function vanity(p: T.Group, halo: T.Texture) {
  box(p, 0x50362e, 0, 0.591, 0.327, 1.936, 0.519, 0.664, 0.016);
  for (const x of [-0.467, 0.467]) box(p, wood, x, 0.606, 0.674, 0.917, 0.479, 0.062, 0.019);
  box(p, ivory, 0, 0.89, 0.349, 1.985, 0.083, 0.732, 0.013);
  box(p, lit(0xffbe6a), 0, 0.341, 0.301, 1.803, 0.021, 0.104);
  glow(p, halo, 0xff7a25, 0, 0.227, 0.343, 2.213, 0.531, 0.38);
  basin(p, 0, 0.93, 0.435, 0.747, 0.181, 0.453);
  cylinder(p, black, 0, 1.101, 0.124, 0.029, 0.36);
  box(p, black, 0, 1.269, 0.246, 0.052, 0.046, 0.261, 0.01);
  const mirror = paint(512, 512, (c) => {
    const chrome = c.createLinearGradient(0, 0, 442, 512);
    ['#403f4a', '#a7ada8', '#707479', '#42474f', '#62636b'].forEach((color, i) =>
      chrome.addColorStop(i / 4, color)
    );
    c.fillStyle = chrome;
    c.fillRect(0, 0, 512, 512);
    c.fillStyle = '#f2fdff19';
    for (const x of [-9, 79]) {
      c.beginPath();
      c.moveTo(x, 512);
      c.lineTo(x + 283, 0);
      c.lineTo(x + 335, 0);
      c.lineTo(x + 48, 512);
      c.fill();
    }
  });
  const ring = cylinder(p, lit(0xffe5ae), 0, 1.972, 0.064, 0.601, 0.069, 0.601, 64);
  ring.rotation.x = Math.PI / 2;
  mesh(p, new T.CircleGeometry(0.561, 64), ink(mirror, 0xc5c1cb), 0, 1.972, 0.102);
  glow(p, halo, 0xffcc84, 0, 1.973, 0.041, 2.27, 2.27, 0.51);
  for (let i = 0; i < 2; i++) {
    const x = 0.687 - i * 0.165;
    cylinder(p, i ? 0x3a322b : 0xc9a58d, x, 1.045, 0.315, 0.073, 0.229);
    cylinder(p, black, x, 1.18, 0.315, 0.034, 0.052);
    box(p, black, x, 1.217, 0.333, 0.028, 0.017, 0.094);
  }
  plant(p, -0.687, 0.932, 0.31, 0.347, halo);
}

function rainShower(p: T.Group) {
  const brass = 0xc09869;
  const head = group(p, -0.61, 2.52, 0.871);
  cylinder(head, black, 0, 0.09, -0.826, 0.098, 0.064).rotation.x = Math.PI / 2;
  cylinder(head, brass, 0, 0.09, -0.4, 0.025, 0.843).rotation.x = Math.PI / 2;
  cylinder(head, black, 0, 0.044, 0, 0.042, 0.149);
  cylinder(head, brass, 0, -0.026, 0, 0.244, 0.045, 0.244, 48);
  cylinder(head, black, 0, -0.054, 0, 0.233, 0.017, 0.233, 48);
  for (const y of [1.29, 1.5]) {
    cylinder(p, black, -0.61, y, 0.091, 0.065, 0.123).rotation.x = Math.PI / 2;
    box(p, brass, -0.61, y, 0.157, 0.086, 0.014, 0.011);
  }

  // Each stream starts at a nozzle, spreads slightly and accelerates into the tub.
  const rand = randomSequence(47);
  const jets = Array.from({ length: 39 }, (_, i) => {
    const radius = 0.207 * Math.sqrt(i / 39);
    const x = radius * Math.sin(i * 2.4);
    const z = radius * Math.cos(i * 2.4);
    cylinder(head, brass, x, -0.065, z, 0.008, 0.012, 0.008, 6);
    return { x, z, offset: rand(), speed: 1.3 + rand() * 0.26 };
  });
  const water = new T.MeshBasicMaterial({ color: 0xabf3ff, transparent: true, depthWrite: false });
  const drops = new T.InstancedMesh(new T.SphereGeometry(1, 5, 4), water, jets.length * 9);
  const rings = new T.InstancedMesh(new T.RingGeometry(0.9, 1, 24).rotateX(-Math.PI / 2), water, 9);
  for (const layer of [drops, rings]) {
    layer.instanceMatrix.setUsage(T.DynamicDrawUsage);
    layer.frustumCulled = false;
    layer.visible = false;
    head.add(layer);
  }
  const transform = new T.Matrix4();
  const bounds = new T.Box3().setFromCenterAndSize(
    p.localToWorld(new T.Vector3(0, 1.32, 0.83)),
    new T.Vector3(2.55, 2.64, 1.62)
  );
  return {
    id: 'shower' as const,
    bounds,
    update(t: number, strength: number) {
      drops.visible = rings.visible = strength > 0;
      if (!drops.visible) return;
      water.opacity = strength * 0.49;
      for (let i = 0; i < drops.count; i++) {
        const jet = jets[i % jets.length];
        const f = (Math.floor(i / jets.length) / 9 + jet.offset + t * jet.speed) % 1;
        const fall = f * (0.42 + 0.58 * f);
        const spread = 1 + fall * 0.51;
        transform.makeScale(0.005, 0.037 + f * 0.076, 0.005);
        transform.setPosition(jet.x * spread, -0.108 - fall * 1.78, jet.z * spread);
        drops.setMatrixAt(i, transform);
      }
      for (let i = 0; i < rings.count; i++) {
        const jet = jets[i * 4];
        const r = 0.018 + 0.125 * ((t * jet.speed + jet.offset) % 1);
        transform.makeScale(r, 1, r).setPosition(jet.x * 1.51, -1.944, jet.z * 1.51);
        rings.setMatrixAt(i, transform);
      }
      drops.instanceMatrix.needsUpdate = rings.instanceMatrix.needsUpdate = true;
    },
  };
}

export function bathroom(p: T.Group, halo: T.Texture) {
  const wall = 0x756c70;
  box(p, wall, 1.935, 1.57, 2.428, 0.12, 3.159, 4.921);
  box(p, 0x38333f, 0, 0.008, 2.4, 3.749, 0.016, 4.783);
  for (let i = 0; i < 5; i++) {
    for (let j = 0; j < 6; j++) box(p, 0x807976, -1.5 + i * 0.75, 0.016, 0.407 + j * 0.798, 0.744, 0.013, 0.793);
  }
  // Narrow glazed tiles and a warm illuminated ledge above the bath.
  box(p, 0x223a3a, 0, 1.622, 0.009, 3.74, 3.23, 0.032);
  for (let i = 0; i < 27; i++) {
    const x = (i - 13) * 0.138;
    for (let j = 0; j < 6; j++)
      box(p, [0x426663, 0x426e6b, 0x4d716e][(i * i + j) % 3], x, 0.264 + j * 0.524, 0.028, 0.132, 0.518, 0.026);
  }
  box(p, 0x746058, 0, 0.497, 0.174, 3.747, 0.961, 0.274);
  box(p, 0xc2a686, 0, 0.986, 0.198, 3.747, 0.055, 0.342);
  box(p, lit(0xffd689), 0, 1.017, 0.081, 3.7, 0.027, 0.033);
  box(p, lit(0xffdbaf), 0, 3.072, 0.081, 3.71, 0.036, 0.18);
  plant(p, 1.351, 1.016, 0.195, 0.519, halo);
  basin(p, 0, 0.026, 0.881, 2.506, 0.681, 1.149);
  cylinder(p, 0x438488, 0, 0.557, 0.881, 1.147, 0.018, 1.138, 56).scale.z = 0.459;
  cable(p, black, 0.027, [
    [-0.61, 0.113, 0.278],
    [-0.61, 0.86, 0.278],
    [-0.61, 1.136, 0.292],
    [-0.61, 1.203, 0.42],
    [-0.61, 1.123, 0.584],
    [-0.61, 1.004, 0.587],
  ]);
  for (let i = 0; i < 5; i++) box(p, wood, 0.519 + i * 0.061, 0.724, 0.881, 0.054, 0.035, 1.223);
  for (const z of [0.671, 1.005]) {
    cylinder(p, 0xfbca8b, 0.649, 0.806, z, 0.078, 0.136);
    ball(p, lit(0xffea8d), 0.649, 0.903, z, 0.023).scale.y = 1.9;
    glow(p, halo, 0xff9832, 0.649, 0.904, z, 0.331, 0.39, 0.82);
  }
  vanity(group(p, -1.795, 0, 2.849, Math.PI / 2), halo);
  // Tuck the WC behind the door jamb, out of the lounge sightline.
  const wc = group(p, -1.796, 0, 4.329, Math.PI / 2);
  box(wc, ivory, 0, 0.453, 0.151, 0.51, 0.836, 0.271, 0.079);
  cylinder(wc, ivory, 0, 0.291, 0.452, 0.277, 0.384, 0.173, 36).scale.z = 1.473;
  cylinder(wc, 0xbfb5ad, 0, 0.499, 0.453, 0.267, 0.021, 0.263, 36).scale.z = 1.446;
  cylinder(wc, ivory, 0, 0.531, 0.453, 0.271, 0.05, 0.263, 36).scale.z = 1.46;
  const side = group(p, 1.868, 0, 1.534, -Math.PI / 2);
  plant(p, 1.492, 0.021, 1.651, 0.745, halo);
  box(side, black, 1.197, 1.598, 0.101, 0.936, 0.035, 0.054);
  for (const x of [0.768, 1.626]) box(side, black, x, 1.598, 0.05, 0.032, 0.032, 0.118);
  box(side, 0xc3bfad, 1.229, 1.164, 0.119, 0.597, 0.929, 0.073, 0.036);
  box(side, 0x68837f, 1.229, 0.826, 0.157, 0.596, 0.069, 0.012);
  box(p, 0xad927e, 0, 0.033, 1.971, 1.77, 0.021, 0.685);
  light(p, 0xffdaac, 5.31, 4.2, -0.249, 2.26, 1.444);
  light(p, 0x8fc7e3, 2.53, 3.71, -0.753, 2.15, 3.288);
  return rainShower(p);
}
