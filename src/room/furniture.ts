import { desktop } from './desktop';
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
  pink,
  plane,
  randomSequence,
  shadow,
  steel,
  ThemedTexture,
} from './model';

const books = [0xd55650, 0x3f5879, 0xc5aca4, 0x94629e, 0xd3a777, 0x5673ac, 0x572c5c];

export function shelf(p: T.Object3D, x: number, y: number, z: number, count: number) {
  const rand = randomSequence(count);
  for (let i = 0; i < count; i++) {
    const h = 0.24 + rand() * 0.11,
      offset = rand() * 0.045;
    const book = group(p, x + i * 0.05, y + h / 2, z + offset);
    box(book, books[Math.floor(rand() * books.length)], 0, 0, 0, 0.049, h, 0.23);
    box(book, i % 2 ? black : 0xded6ba, 0, 0.08, 0.117, 0.034, 0.026 + rand() * 0.043, 0.005);
    box(book, steel, 0, -0.085, 0.117, 0.04, 0.009, 0.005);
  }
}

export function plant(p: T.Object3D, x: number, y: number, z: number, scale: number, halo: T.Texture) {
  const pot = group(p, x, y, z);
  pot.scale.setScalar(scale);
  cylinder(pot, 0xb59785, 0, 0.178, 0, 0.205, 0.355, 0.157, 12);
  cylinder(pot, 0x2c192b, 0, 0.36, 0, 0.19, 0.02);
  cylinder(pot, 0xd3b3b9, 0, 0.319, 0, 0.22, 0.061, 0.212, 12);
  shadow(pot, halo, 0, 0.003, 0, 1.4, 1.4);
  const rand = randomSequence(Math.round(scale * 88));
  for (let j = 0; j < 26; j++) {
    const leaf = group(pot, 0, 0.36, 0, j * 2.4);
    const tilt = 0.11 + rand() * 0.62,
      len = 0.71 + rand() * 0.67 - tilt * 0.65;
    const stem = 0.12 * rand();
    const vertices: number[] = [];
    // Folded tapered blades with an arched midrib.
    for (let i = 0; i <= 8; i++) {
      const t = i / 8,
        w = 0.071 * Math.pow(Math.sin(t * Math.PI), 0.72);
      const a = t * tilt * 2.15;
      const y = t * len * Math.cos(a),
        z = stem + t * len * Math.sin(a) * 0.86;
      vertices.push(-w, y, z, 0, y + w * 0.55, z, w, y, z);
    }
    const geo = new T.BufferGeometry();
    geo.setAttribute('position', new T.Float32BufferAttribute(vertices, 3));
    const index = [];
    for (let i = 0; i < 24; i++) {
      if (i % 3 !== 2) index.push(i, i + 3, i + 1, i + 1, i + 3, i + 4);
    }
    geo.setIndex(index);
    geo.computeVertexNormals();
    // Use the same outward shading on the undersides of the leaves.
    geo.setIndex([...index, ...index.slice().reverse()]);
    mesh(leaf, geo, [0x43a98a, 0x197563, 0x57b78d, 0x4f968b][j % 4], 0, 0, 0);
  }
}

export function sofa(scene: T.Scene, halo: T.Texture) {
  const couch = group(scene, -0.91, 0, -2.035);
  shadow(couch, halo, 0, 0.005, 0, 5.9, 2.9);
  box(couch, black, 0, 0.138, 0, 2.54, 0.25, 0.97, 0.055);
  box(couch, 0x362b47, 0, 0.275, 0, 2.68, 0.174, 1.03, 0.041);
  box(couch, lit(0x8f44ff), 0, 0.15, 0.486, 2.42, 0.018, 0.015);
  glow(couch, halo, 0x7825ff, 0, 0.125, 0.55, 3.15, 0.32, 0.46);
  for (const s of [-1, 1]) {
    box(couch, 0x44395c, 1.235 * s, 0.481, 0, 0.258, 0.45, 1.03, 0.09);
    box(couch, 0x47375d, 0.548 * s, 0.631, -0.378, 1.13, 0.73, 0.313, 0.122).rotation.x = -0.135;
    box(couch, 0x5b456c, 0.545 * s, 0.43, 0.127, 1.08, 0.205, 0.826, 0.079);
    for (const x of [-0.262, 0, 0.262]) {
      box(couch, 0x33213f, 0.548 * s + x, 0.78, -0.236, 0.012, 0.214, 0.01).rotation.x = -0.135;
    }
    const pillow = group(couch, 0.842 * s, 0.69, 0.019, -s * 0.25);
    pillow.rotation.z = -s * 0.29;
    pillow.rotation.x = -0.21;
    box(pillow, s === 1 ? 0xff6d4a : 0x7785bf, 0, 0, 0, 0.487, 0.467, 0.259, 0.118);
    for (let i = 0; i < 3; i++) box(pillow, 0x422736, 0, -0.035 + i * 0.04, 0.13, 0.25, 0.012, 0.004);
  }
  plant(scene, 0.592, 0, -1.833, 0.826, halo);
}

function speaker(p: T.Object3D, x: number) {
  box(p, 0x392e48, x, 0.833, 0.348, 0.312, 0.426, 0.271, 0.017);
  for (const [y, r] of [
    [0.767, 0.112],
    [0.955, 0.043],
  ]) {
    cylinder(p, black, x, y, 0.491, r, 0.022).rotation.x = Math.PI / 2;
    cylinder(p, 0x605575, x, y, 0.507, r * 0.77, 0.012).rotation.x = Math.PI / 2;
    cylinder(p, 0x1a1020, x, y, 0.515, r * 0.61, 0.01).rotation.x = Math.PI / 2;
    ball(p, steel, x, y, 0.518, r * 0.296);
  }
}

function lantern(p: T.Object3D, halo: T.Texture, x: number, y: number, z: number) {
  const lamp = group(p, x, y, z);
  cylinder(lamp, black, 0, 0.035, 0, 0.136, 0.07);
  ball(lamp, lit(0xffad5e), 0, 0.245, 0, 0.19).scale.y = 1.14;
  for (let j = -7; j <= 7; j++) {
    const r = 0.191 * Math.sqrt(1 - Math.pow(j / 8, 2));
    cylinder(lamp, lit(0xeb633b), 0, 0.245 + j * 0.027, 0, r, 0.004);
  }
  cylinder(lamp, black, 0, 0.462, 0, 0.076, 0.022);
  light(lamp, 0xff5728, 1.04, 1.81, 0, 0.295, 0.05);
  glow(lamp, halo, 0xff5420, 0, 0.251, 0.195, 1.43, 1.43, 0.55);
}

export function soundSystem(p: T.Group, halo: T.Texture) {
  const stand = group(p, 0, 0, 0.09);
  shadow(stand, halo, 1.93, 0.008, 0.32, 6, 1.8);
  for (const x of [0.44, 1.94, 3.44]) box(stand, black, x, 0.118, 0.332, 0.097, 0.236, 0.36);
  box(stand, 0x3c2736, 1.94, 0.363, 0.311, 3.31, 0.48, 0.5, 0.023);
  box(stand, 0x18111e, 1.94, 0.363, 0.562, 3.23, 0.362, 0.01);
  for (let i = 0; i < 4; i++) box(stand, 0x462c36, 0.308 + i * 1.081, 0.363, 0.577, 0.053, 0.486, 0.062);
  box(stand, 0x906261, 1.94, 0.589, 0.31, 3.4, 0.079, 0.617, 0.012);
  box(stand, lit(0xff297a), 1.94, 0.54, 0.597, 3.26, 0.012, 0.013);
  for (const x of [0.37, 2.57]) shelf(stand, x, 0.18, 0.466, 18);
  for (let i = 0; i < 2; i++) {
    box(stand, 0x44374a, 1.93, 0.267 + i * 0.152, 0.429, 0.852, 0.137, 0.316);
    cylinder(stand, 0x776885, 1.634, 0.269 + i * 0.152, 0.601, 0.05, 0.031).rotation.x = Math.PI / 2;
    box(stand, black, 1.99, 0.267 + i * 0.152, 0.59, 0.44, 0.072, 0.013);
    for (let j = 0; j < 9; j++)
      box(
        stand,
        lit(j > 6 ? pink : 0x52e4e1),
        1.83 + j * 0.04,
        0.253 + i * 0.152,
        0.602,
        0.021,
        0.018 + (j % 3) * 0.012,
        0.005
      );
  }
  speaker(stand, 1.175);
  speaker(stand, 2.595);
  box(stand, 0x262038, 1.88, 0.699, 0.35, 0.873, 0.131, 0.436, 0.023);
  cylinder(stand, 0xaaa2b6, 1.838, 0.774, 0.35, 0.204, 0.035);
  cylinder(stand, black, 1.838, 0.797, 0.35, 0.193, 0.017);
  cylinder(stand, lit(pink), 1.838, 0.808, 0.35, 0.063, 0.006);
  cable(stand, 0xdbd2f4, 0.012, [
    [2.213, 0.764, 0.221],
    [2.213, 0.839, 0.221],
    [2.026, 0.832, 0.419],
    [1.979, 0.814, 0.432],
  ]);
  box(stand, lit(0xff4436), 2.226, 0.713, 0.57, 0.06, 0.015, 0.011);
  lantern(stand, halo, 0.673, 0.631, 0.333);
  for (let i = 0; i < 4; i++)
    box(stand, books[3 - i], 3.155, 0.661 + i * 0.059, 0.345, 0.423, 0.056, 0.301).rotation.y = Math.sin(i) * 0.1;
  plant(stand, 3.258, 0.886, 0.35, 0.243, halo);
}

export function desk(p: T.Group, halo: T.Texture) {
  const table = group(p, 4.42, 0, 0);
  const screens: T.MeshBasicMaterial[] = [];
  box(table, 0xb48d78, 0, 0.819, 0.512, 3.68, 0.088, 1.015, 0.023);
  for (const x of [-1.48, 1.48]) box(table, black, x, 0.411, 0.469, 0.116, 0.82, 0.751);
  box(table, lit(0x29e4ff), 0, 0.762, 0.991, 3.52, 0.029, 0.021);
  for (const s of [-1, 1]) {
    const monitor = group(table, -0.355 + 0.61 * s, 1.438, 0.302, -s * 0.147);
    monitor.scale.setScalar(0.875);
    box(monitor, steel, 0, -0.358, -0.085, 0.103, 0.696, 0.102);
    box(monitor, black, 0, -0.653, -0.066, 0.441, 0.03, 0.286, 0.013);
    box(monitor, black, 0, 0, 0, 1.38, 0.793, 0.092, 0.028);
    const display = new ThemedTexture(768, 420, (c, day) => {
      c.fillStyle = day ? '#fff5df' : '#110d28';
      c.fillRect(0, 0, 768, 420);
      if (s === 1) {
        c.fillStyle = day ? '#f4c99b' : '#302254';
        c.fillRect(0, 0, 768, 64);
        for (const [i, dot] of ['#ff5789', '#ffd974', '#5bedd7'].entries()) {
          c.fillStyle = dot;
          c.beginPath();
          c.arc(38 + i * 35, 32, 10, 0, Math.PI * 2);
          c.fill();
        }
        c.fillStyle = day ? '#60391c' : '#d2c9ef';
        c.font = 'bold 24px monospace';
        c.fillText('carl@night-city   ~', 261, 40);
        c.fillStyle = day ? '#953e0c' : '#4ef4f4';
        c.font = '900 136px "Barlow Condensed"';
        c.fillText('> TERMINAL', 63, 243, 560);
        c.fillStyle = day ? '#c94d16' : '#ff68a5';
        c.fillRect(640, 225, 56, 18);
        c.fillStyle = day ? '#391e10' : '#fff5eb';
        c.font = 'bold 32px monospace';
        c.fillText('Ask me anything', 72, 322);
      } else {
        const rand = randomSequence(305);
        const colors = day
          ? ['#853d85', '#ce5325', '#4b587c', '#1a716b']
          : ['#c089ef', '#ff56b3', '#989fee', '#1bdccc'];
        for (let y = 0; y < 22; y++) {
          let x = 25 + (y % 5) * 27;
          for (let j = 0; j < 5; j++) {
            c.fillStyle = colors[Math.floor(rand() * 4)];
            const w = 8 + rand() * 98;
            c.fillRect(x, 14 + 18 * y, w, 7);
            x += w + 15;
          }
        }
      }
    });
    const screen = ink(display);
    screens.push(screen);
    plane(monitor, screen, 0, 0, 0.047, 1.308, 0.726);
    glow(monitor, halo, 0x6932fa, 0, 0, 0.07, 2, 1.4, 0.285);
  }
  const { keys, tower } = desktop(table, halo);
  plant(table, -1.632, 0.866, 0.486, 0.41, halo);
  light(table, 0x169cff, 0.83, 3.36, -0.593, 1.571, 0.66);
  light(table, 0xffba89, 1.15, 2.61, 0.204, 1.742, 1.249);
  box(table, lit(0xffcf9d), -0.06, 2.192, 0.288, 3.04, 0.015, 0.056);
  for (const y of [2.24, 2.87]) {
    box(table, 0x503547, 0.01, y, 0.175, 3.41, 0.075, 0.35);
    shelf(table, -1.55, y + 0.04, 0.178, 25);
    shelf(table, 0.12, y + 0.04, 0.178, 26);
  }
  // A single target spans both angled displays, including their center seam.
  const hitMaterial = new T.MeshBasicMaterial({ transparent: true, opacity: 0 });
  const monitors = box(table, hitMaterial, -0.355, 1.438, 0.323, 2.44, 0.709, 0.23);
  monitors.visible = false;
  return {
    monitors,
    keys,
    tower,
    highlight(active: boolean) {
      for (const screen of screens) screen.color.setScalar(active ? 1.8 : 1);
    },
  };
}

export function keyboard(p: T.Group, halo: T.Texture) {
  const synth = group(p, 0, 0.904, 0.487);
  shadow(p, halo, 0, 0.005, 0.45, 3.6, 1.26);
  for (const s of [-1, 1]) {
    box(synth, steel, 0, -0.45, 0.04 * s, 1.574, 0.068, 0.059).rotation.z = 0.58 * s;
    box(synth, black, 0.65 * s, -0.864, 0, 0.081, 0.079, 0.665);
    box(synth, 0x74294b, 1.14 * s, -0.015, 0, 0.125, 0.156, 0.632, 0.028);
  }
  box(synth, black, 0, -0.03, 0, 2.21, 0.149, 0.62, 0.032);
  const stripLight = lit(0xfe338b);
  const stripe = box(synth, stripLight, 0, -0.043, 0.312, 2.17, 0.012, 0.008);
  stripe.userData.gloss = true;
  for (let j = 0; j < 35; j++) {
    const x = -1.02 + j * 0.06;
    box(synth, 0xe8e7d3, x, 0.058, 0.117, 0.057, 0.037, 0.37);
    if (j % 7 !== 2 && j % 7 !== 6) box(synth, black, x + 0.03, 0.091, 0.057, 0.032, 0.041, 0.248);
  }
  for (let j = 0; j < 18; j++) {
    const x = -1 + j * 0.118;
    cylinder(synth, steel, x, 0.07, -0.204, 0.032, 0.047);
    box(synth, lit(j % 3 === 1 ? pink : 0x0adee2), x, 0.057, -0.128, 0.036, 0.012, 0.022);
  }
  cable(synth, black, 0.013, [
    [1.06, 0, -0.26],
    [1.272, -0.12, -0.312],
    [1.303, -0.866, -0.31],
    [1.56, -0.878, -0.478],
  ]);
  const face = box(
    synth,
    new T.MeshBasicMaterial({ transparent: true, opacity: 0 }),
    0,
    0.046,
    0,
    2.43,
    0.49,
    0.698
  );
  face.visible = false;
  // A small playback cursor on the front strip follows the 16 steps of each bar.
  const cursor = box(synth, lit(0xfff5c1), 0, -0.043, 0.318, 0.134, 0.025, 0.004);
  cursor.userData.gloss = true;
  let focused = false;
  return {
    id: 'piano' as const,
    face,
    center: face.localToWorld(new T.Vector3()),
    highlight(value: boolean) {
      focused = value;
    },
    update(position: number | null, reduced: boolean) {
      const playing = position !== null;
      stripLight.color.setHex(playing ? 0x0fc0d2 : focused ? 0xffebaf : 0xfe338b);
      cursor.visible = playing;
      if (playing) {
        const step = reduced ? 0 : Math.floor((position * 16) / 2.5) % 16;
        cursor.position.x = (step - 7.5) * (2.17 / 16);
      }
    },
  };
}
