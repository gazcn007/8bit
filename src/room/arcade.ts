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
  pink,
  plane,
  shadow,
  steel,
} from './model';
import { marquee, preview, type Art } from './textures';

export const cabinet = { x: -2.12, z: -0.56, yaw: 0.84, width: 1.22, depth: 1.2 };

export function arcade(scene: T.Scene, art: Art, halo: T.Texture) {
  const p = group(scene, cabinet.x, 0, cabinet.z, cabinet.yaw);
  const screen = preview(art);
  shadow(p, halo, 0, 0.007, 0, 3.6, 3.2);

  // Extruded side panels follow a continuous profile from the kick plate to the hood.
  const contour = [
    [-0.54, 0.05],
    [0.39, 0.05],
    [0.39, 0.81],
    [0.66, 0.97],
    [0.66, 1.12],
    [0.36, 1.17],
    [0.17, 2.04],
    [0.47, 2.12],
    [0.47, 2.48],
    [0.35, 2.53],
    [-0.54, 2.53],
  ];
  const shape = new T.Shape(contour.map(([z, y]) => new T.Vector2(-z, y)));
  for (const s of [-1, 1]) {
    const side = mesh(
      p,
      new T.ExtrudeGeometry(shape, {
        depth: 0.055,
        bevelSegments: 2,
        bevelThickness: 0.014,
        bevelSize: 0.014,
      }),
      0x32274a,
      s * 0.593 - 0.0275,
      0,
      0
    );
    side.rotation.y = Math.PI / 2;
    for (let i = 1; i < contour.length; i++) {
      const [z1, y1] = contour[i - 1],
        [z2, y2] = contour[i];
      const len = Math.hypot(z2 - z1, y2 - y1);
      const strip = box(p, lit(0xff3695), s * 0.612, (y1 + y2) / 2, (z1 + z2) / 2, 0.047, 0.022, len + 0.012);
      strip.rotation.x = -Math.atan2(y2 - y1, z2 - z1);
    }
    for (let i = 0; i < 4; i++) {
      box(
        p,
        lit([0xe51962, 0xf52d83, 0x922cbb, 0x5235d0][i]),
        0.637 * s,
        1.06 + i * 0.147,
        -0.15,
        0.009,
        0.078,
        0.88
      ).rotation.x = -0.66;
    }
    for (let i = 0; i < 6; i++) {
      box(p, black, s * 0.638, 0.23 + i * 0.044, -0.27, 0.012, 0.02, 0.31);
    }
    box(p, lit(0xff4f9f), 0.57 * s, 2.29, 0.475, 0.026, 0.382, 0.026);
    box(p, lit(0xff54a1), s * 0.568, 0.46, 0.413, 0.018, 0.8, 0.02);
    box(p, lit(0xff4b96), s * 0.57, 1.607, 0.29, 0.022, 0.909, 0.024).rotation.x = -0.215;
    glow(p, halo, pink, s * 0.6, 1.56, 0.32, 0.25, 1.73, 0.52);
  }
  box(p, black, 0, 1.27, -0.3, 1.17, 2.48, 0.51);
  box(p, 0x27162d, 0, 2.305, 0.12, 1.17, 0.39, 0.67);
  const marqueeLight = ink(marquee());
  plane(p, marqueeLight, 0, 2.308, 0.458, 1.11, 0.307);
  box(p, lit(0xff8ec3), 0, 2.49, 0.47, 1.16, 0.017, 0.022);
  box(p, lit(0xfe347a), 0, 2.12, 0.47, 1.16, 0.012, 0.022);
  glow(p, halo, pink, 0, 2.33, 0.53, 2.25, 0.96, 0.34);

  const crt = group(p, 0, 1.636, 0.196);
  crt.rotation.x = -0.2;
  box(crt, black, 0, 0, -0.08, 1.16, 1.02, 0.26);
  box(crt, steel, 0, 0, 0.042, 1.061, 0.858, 0.08, 0.039);
  box(crt, 0x080512, 0, 0, 0.072, 1.038, 0.83, 0.063, 0.03);
  plane(crt, ink(screen.tex), 0, 0, 0.106, 0.954, 0.734);
  glow(crt, halo, 0x30c5ff, 0, 0, 0.14, 1.53, 1.15, 0.18);
  light(p, 0x229dff, 0.49, 1.18, 0, 1.54, 0.56);

  // Control deck and coin return.
  box(p, 0x211729, 0, 0.579, -0.058, 1.15, 1.08, 0.927, 0.025);
  box(p, 0x100b1e, 0, 1.035, 0.39, 1.16, 0.157, 0.565, 0.035);
  box(p, 0x765689, 0, 1.123, 0.401, 1.145, 0.044, 0.53, 0.017);
  box(p, lit(0xff0b72), 0, 1.002, 0.679, 1.17, 0.038, 0.009);
  cylinder(p, black, -0.327, 1.152, 0.5, 0.096, 0.03);
  cylinder(p, 0xd5c9f4, -0.327, 1.225, 0.5, 0.02, 0.161);
  const stick = ball(
    p,
    new T.MeshPhongMaterial({ color: 0xff3158, emissive: 0x960320, specular: 0xffe7fc, shininess: 40 }),
    -0.327,
    1.336,
    0.5,
    0.074
  );
  stick.userData.gloss = true;
  ball(p, lit(0xffced4), -0.35, 1.375, 0.55, 0.015);
  for (let i = 0; i < 6; i++) {
    const x = 0.09 + (i % 3) * 0.144;
    const z = 0.555 - Math.floor(i / 3) * 0.143 - Math.sin(i % 3) * 0.035;
    cylinder(p, black, x, 1.161, z, 0.063, 0.035);
    cylinder(p, lit([0xff2c5c, 0xffaa25, 0x25ffff][i % 3]), x, 1.186, z, 0.045, 0.023);
  }
  box(p, 0x070616, 0, 0.59, 0.422, 0.49, 0.44, 0.057, 0.025);
  plane(
    p,
    ink(
      paint(512, 76, (c) => {
        c.fillStyle = '#141022';
        c.fillRect(0, 0, 512, 76);
        c.font = '25px "Press Start 2P"';
        c.fillStyle = '#ffb3c7';
        c.textAlign = 'center';
        c.fillText('★  FREE PLAY  ★', 256, 51);
      })
    ),
    0,
    0.805,
    0.458,
    0.46,
    0.068
  );
  for (const x of [-0.112, 0.112]) {
    box(p, steel, x, 0.63, 0.459, 0.16, 0.238, 0.035, 0.01);
    box(p, lit(0xff302b), x, 0.666, 0.479, 0.105, 0.09, 0.023);
    box(p, black, x, 0.666, 0.493, 0.058, 0.017, 0.005);
    box(p, black, x, 0.548, 0.475, 0.11, 0.054, 0.05);
    for (let i = 0; i < 6; i++) box(p, steel, x * 1.605, 0.189 + i * 0.024, 0.408, 0.28, 0.009, 0.008);
  }
  box(p, black, 0, 0.085, 0, 1.26, 0.14, 1.1, 0.04);
  box(p, lit(pink), 0, 0.045, 0.542, 1.175, 0.022, 0.03);
  glow(p, halo, pink, 0, 0.044, 0.578, 2.05, 0.33, 0.68);
  light(p, pink, 2.35, 3.55, -0.79, 1.92, 0.14);
  cable(p, black, 0.021, [
    [-0.61, 0.19, -0.38],
    [-0.79, 0.035, -0.64],
    [-0.84, 0.024, -1.21],
    [-1, 0.025, -1.67],
    [-1.63, 0.026, -2.11],
  ]);
  return { screen, marqueeLight, group: p };
}
