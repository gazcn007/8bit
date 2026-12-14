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
  shadow,
} from './model';
import { plant } from './furniture';

const walnut = 0x985939,
  brass = 0xc69350,
  porcelain = 0xffeed9;
function sushi(p: T.Group, halo: T.Texture) {
  const plate = group(p, 0.277, 0.025, 0.084, -0.098);
  shadow(plate, halo, 0, -0.023, 0, 1.8, 0.94);
  box(plate, 0x302e38, 0, 0, 0, 1.11, 0.044, 0.536, 0.02);
  box(plate, 0x1d1c25, 0, 0.021, 0, 1.066, 0.012, 0.491, 0.006);
  for (let i = 0; i < 5; i++) {
    const nigiri = group(plate, -0.388 + i * 0.192, 0.029, -0.092, 0.36);
    box(nigiri, porcelain, 0, 0.045, 0, 0.137, 0.086, 0.218, 0.041);
    const salmon = i < 3;
    box(nigiri, salmon ? 0xff6b29 : 0xe52a3f, 0, 0.097, 0, 0.155, 0.053, 0.25, 0.026);
    for (let j = 0; j < 4; j++) {
      box(nigiri, salmon ? 0xffcf95 : 0xfb6673, 0, 0.124, -0.077 + j * 0.05, 0.138, 0.003, 0.009).rotation.y =
        -0.275;
    }
    if (i === 4) box(nigiri, 0x212322, 0, 0.08, 0, 0.161, 0.101, 0.041, 0.005);
  }
  for (let i = 0; i < 4; i++) {
    const roll = group(plate, -0.406 + i * 0.154, 0, 0.124);
    cylinder(roll, 0x172120, 0, 0.086, 0, 0.071, 0.117);
    cylinder(roll, porcelain, 0, 0.144, 0, 0.061, 0.009);
    cylinder(roll, 0xff5027, -0.008, 0.149, 0.005, 0.035, 0.009);
    box(roll, 0xa7c447, 0.022, 0.154, -0.008, 0.023, 0.007, 0.048);
  }
  ball(plate, 0xb3cd47, 0.227, 0.049, 0.144, 0.051).scale.y = 0.77;
  for (let j = 0; j < 4; j++)
    ball(plate, 0xffbb9b, 0.382 + j * 0.017, 0.052 + j * 0.009, 0.099 + j * 0.015, 0.071).scale.set(1, 0.27, 0.69);
  cylinder(p, porcelain, -0.464, 0.046, 0.206, 0.118, 0.061, 0.08);
  cylinder(p, 0x361412, -0.464, 0.078, 0.206, 0.098, 0.006);
  box(p, porcelain, 0.354, 0.016, 0.415, 0.049, 0.032, 0.113, 0.014);
  for (const z of [0.39, 0.44]) {
    cylinder(p, 0xcf8047, 0.517, 0.043, z, 0.007, 0.767, 0.012, 12).rotation.z = -Math.PI / 2;
    cylinder(p, 0x271925, 0.828, 0.043, z, 0.011, 0.214, 0.013, 12).rotation.z = Math.PI / 2;
  }
}

function whiskey(p: T.Group, halo: T.Texture) {
  const glass = new T.MeshPhongMaterial({
    color: 0xf0fbff,
    transparent: true,
    opacity: 0.2,
    depthWrite: false,
    shininess: 90,
    specular: 0xffffff,
  });
  const amber = 0xc15b10;
  const bottle = group(p, -0.983, 0, -0.056);
  shadow(bottle, halo, 0, 0.003, 0, 0.75, 0.54);
  box(bottle, amber, 0, 0.204, 0, 0.251, 0.352, 0.176, 0.044);
  box(bottle, glass, 0, 0.212, 0, 0.273, 0.411, 0.193, 0.048);
  box(bottle, 0xf19734, 0, 0.04, 0, 0.23, 0.019, 0.174, 0.009);
  cylinder(bottle, 0x824024, 0, 0.407, 0, 0.054, 0.102, 0.128, 24).scale.z = 0.72;
  cylinder(bottle, 0x582d17, 0, 0.5, 0, 0.055, 0.16);
  cylinder(bottle, brass, 0, 0.536, 0, 0.058, 0.034);
  cylinder(bottle, black, 0, 0.599, 0, 0.062, 0.081);
  const label = paint(384, 426, (c) => {
    c.fillStyle = '#22151b';
    c.fillRect(0, 0, 384, 426);
    c.strokeStyle = c.fillStyle = '#f3c478';
    c.lineWidth = 4;
    c.strokeRect(12, 12, 360, 402);
    c.textAlign = 'center';
    c.font = 'bold 34px serif';
    c.fillText('H A R B O U R', 192, 69);
    c.font = 'italic 40px serif';
    c.fillText('Reserve', 192, 116);
    c.beginPath();
    c.arc(192, 214, 76, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = '#22151b';
    c.font = '900 106px "Barlow Condensed"';
    c.fillText('12', 192, 251);
    c.fillStyle = '#fff4db';
    c.font = 'bold 60px "Barlow Condensed"';
    c.fillText('WHISKEY', 192, 354);
    c.font = '22px monospace';
    c.fillText('SINGLE MALT', 192, 389);
  });
  plane(bottle, ink(label), 0, 0.218, 0.098, 0.198, 0.219);
  const tumbler = group(p, -0.797, 0, 0.244);
  const contact = shadow(p, halo, -0.797, 0.002, 0.244, 0.49, 0.44);
  cylinder(tumbler, glass, 0, 0.11, 0, 0.112, 0.22, 0.101, 32);
  const pour = cylinder(tumbler, amber, 0, 0.081, 0, 0.103, 0.106, 0.097, 32);
  const rim = mesh(tumbler, new T.TorusGeometry(0.11, 0.004, 6, 32), porcelain, 0, 0.22, 0);
  rim.rotation.x = Math.PI / 2;
  // These opaque pieces move with the glass, outside the static kitchen batch.
  pour.userData.gloss = rim.userData.gloss = true;
  const ice = new T.MeshPhongMaterial({ color: 0xffe0ac, transparent: true, opacity: 0.68, depthWrite: false });
  const cubes = group(tumbler);
  box(cubes, ice, 0.024, 0.142, 0.012, 0.103, 0.092, 0.096, 0.017).rotation.set(0.15, 0.58, 0.17);
  box(cubes, ice, -0.043, 0.116, -0.031, 0.071, 0.094, 0.078, 0.012).rotation.z = -0.44;

  const rest = tumbler.position.clone();
  const bounds = new T.Box3().setFromCenterAndSize(
    p.localToWorld(new T.Vector3(-0.9, 0.32, 0.08)),
    new T.Vector3(0.61, 0.68, 0.56)
  );
  const hand = new T.Vector3();
  const rotation = new T.Quaternion();
  const local = p.getWorldQuaternion(new T.Quaternion()).invert();
  const smooth = T.MathUtils.smootherstep;
  return {
    id: 'drink' as const,
    bounds,
    update(t: number, camera: T.Camera, reduced: boolean) {
      const lift = reduced ? 0 : smooth(t, 0, 0.64) * (1 - smooth(t, 1.32, 1.99));
      const sip = reduced ? Number(t >= 0) : smooth(t, 0.78, 1.25);
      const tilt = sip * (1 - smooth(t, 1.25, 1.6));
      tumbler.position.copy(rest);
      tumbler.quaternion.identity();
      if (lift > 0) {
        hand.set(0.055, -0.25, -0.48 + tilt * 0.12).applyQuaternion(camera.quaternion).add(camera.position);
        tumbler.position.lerp(p.worldToLocal(hand), lift);
        tumbler.position.y += 0.22 * Math.sin(lift * Math.PI);
        tumbler.quaternion.slerp(rotation.copy(local).multiply(camera.quaternion), lift);
        tumbler.rotateX(tilt * 0.74);
      }
      contact.visible = lift < 0.04;
      pour.scale.y = 1 - sip * 0.82;
      pour.position.y = 0.028 + pour.scale.y * 0.053;
      cubes.position.y = -sip * 0.06;
    },
  };
}

function island(p: T.Group, halo: T.Texture) {
  const base = group(p, 0, 0, 2.29);
  shadow(base, halo, 0, 0.006, 0, 4.04, 2.13);
  box(base, 0x241821, 0, 0.494, 0, 2.65, 0.943, 0.778);
  for (let i = 0; i < 41; i++) box(base, walnut, (i - 20) * 0.064, 0.52, 0.393, 0.049, 0.839, 0.042);
  box(base, lit(0xff982e), 0, 0.926, 0.428, 2.65, 0.019, 0.014);
  glow(base, halo, 0xff6b18, 0, 0.874, 0.463, 3.12, 0.247, 0.4);
  for (const s of [-1, 1]) {
    box(base, 0xdbbda2, s * 1.405, 0.477, 0, 0.093, 0.955, 1.009);
    const stool = group(base, s, 0, 0.73);
    shadow(stool, halo, 0, 0.003, 0, 0.98, 0.87);
    cylinder(stool, black, 0, 0.025, 0, 0.238, 0.04);
    cylinder(stool, black, 0, 0.339, 0, 0.046, 0.644);
    mesh(stool, new T.TorusGeometry(0.149, 0.015, 6, 32), brass, 0, 0.273, 0).rotation.x = Math.PI / 2;
    cylinder(stool, walnut, 0, 0.653, 0, 0.229, 0.071, 0.205, 32);
    cylinder(stool, 0x392430, 0, 0.715, 0, 0.227, 0.066, 0.235, 32);
  }
  box(base, 0xead3b6, 0, 0.977, 0, 2.913, 0.078, 1.019, 0.015);
  const counter = group(base, 0, 1.017, 0);
  sushi(counter, halo);
  const drink = whiskey(counter, halo);
  plant(counter, 1.176, 0, -0.228, 0.398, halo);
  for (const x of [-0.84, 0.84]) {
    cylinder(base, black, x, 3, 0, 0.009, 1.28);
    cylinder(base, brass, x, 2.56, 0, 0.043, 0.168);
    cylinder(base, 0x241c26, x, 2.39, 0, 0.093, 0.216, 0.264, 32);
    cylinder(base, brass, x, 2.275, 0, 0.267, 0.018, 0.267, 32);
    cylinder(base, lit(0xffedac), x, 2.258, 0, 0.256, 0.019, 0.256, 32);
    ball(base, lit(0xffeed0), x, 2.258, 0, 0.082);
    glow(base, halo, 0xffac51, x, 2.208, 0, 0.978, 0.74, 0.49);
  }
  light(base, 0xffca88, 5.5, 3.9, 0, 2.123, 0.36);
  return drink;
}

export function kitchen(p: T.Group, halo: T.Texture) {
  // A shallow tea shelf and a short rail along the side walls.
  const shelf = group(p, -2.279, 0, 1.961, Math.PI / 2);
  box(shelf, walnut, 0, 1.615, 0.125, 1.687, 0.06, 0.262, 0.009);
  box(shelf, lit(0xffc282), 0, 1.582, 0.158, 1.535, 0.014, 0.038);
  glow(shelf, halo, 0xff8727, 0, 1.562, 0.069, 1.793, 0.38, 0.4);
  plant(shelf, -0.587, 1.644, 0.146, 0.384, halo);
  for (let j = 0; j < 4; j++) {
    const x = -0.244 + j * 0.259;
    const h = j < 2 ? 0.172 : 0.243;
    cylinder(shelf, j % 2 ? 0x446960 : porcelain, x, 1.647 + h / 2, 0.134, 0.085, h, 0.098);
    cylinder(shelf, walnut, x, 1.655 + h, 0.134, 0.091, 0.025);
  }
  const rail = group(p, 2.281, 0, 2.014, -Math.PI / 2);
  box(rail, black, 0, 1.838, 0.063, 1.34, 0.036, 0.047);
  for (const x of [-0.632, 0.632]) box(rail, black, x, 1.838, 0.044, 0.04, 0.04, 0.082);
  for (let i = 0; i < 3; i++) {
    const x = i * 0.232 - 0.49;
    cylinder(rail, brass, x, 1.673, 0.079, 0.017, 0.356);
    ball(rail, black, x, 1.455, 0.082, 0.081).scale.set(0.777, 1.404, 0.36);
  }
  box(rail, 0xc99a6e, 0.393, 1.561, 0.078, 0.319, 0.606, 0.05, 0.021);
  for (const y of [1.337, 1.371]) box(rail, 0x763c2e, 0.393, y, 0.105, 0.311, 0.014, 0.007);
  // Glazed green tile, stone counter, dark oak doors and integrated lights.
  box(p, 0x253234, 0, 1.421, 0.02, 4.559, 2.79, 0.069);
  for (let i = 0; i < 27; i++)
    for (let j = 0; j < 3; j++)
      box(
        p,
        [0x39776b, 0x326860, 0x497d6b][(j * 11 + i * i) % 3],
        -2.181 + i * 0.129,
        1.137 + j * 0.247,
        0.063,
        0.123,
        0.24,
        0.034
      );
  box(p, 0x241821, -0.5, 0.508, 0.36, 3.495, 0.936, 0.69);
  for (let i = 0; i < 5; i++) {
    const x = -1.89 + i * 0.697;
    for (const [y, h] of [
      [0.403, 0.63],
      [0.854, 0.24],
    ]) {
      box(p, 0x885037, x, y, 0.71, 0.68, h, 0.037);
      box(p, brass, x, y + h * 0.31, 0.744, 0.227, 0.017, 0.038);
    }
    box(p, walnut, x, 2.509, 0.286, 0.683, 0.972, 0.5, 0.009);
    box(p, brass, x + 0.261, 2.188, 0.545, 0.015, 0.167, 0.032);
  }
  box(p, 0xead6b6, -0.5, 0.991, 0.407, 3.503, 0.072, 0.739, 0.011);
  box(p, 0x372731, 1.754, 1.497, 0.366, 0.999, 2.995, 0.711);
  for (const [y, h] of [
    [0.473, 0.805],
    [1.76, 1.733],
    [2.823, 0.361],
  ]) {
    box(p, 0x5b5661, 1.755, y, 0.719, 0.978, h, 0.119, 0.018);
    box(p, 0x171721, 1.389, y, 0.816, 0.029, h * 0.6, 0.068, 0.009);
  }
  box(p, black, 1.76, 1.81, 0.786, 0.296, 0.124, 0.018);
  box(p, lit(0x86eecb), 1.751, 1.81, 0.799, 0.142, 0.016, 0.008);
  box(p, black, -0.5, 1.956, 0.277, 3.496, 0.062, 0.488);
  box(p, lit(0xffcc7a), -0.5, 1.921, 0.482, 3.386, 0.019, 0.037);
  light(p, 0xffc175, 2.53, 2.59, -0.526, 1.689, 0.896);
  // Recessed sink and gooseneck mixer.
  box(p, 0x858386, -1.525, 1.034, 0.416, 0.962, 0.021, 0.497, 0.008);
  box(p, 0x201e23, -1.525, 1.047, 0.416, 0.874, 0.01, 0.41);
  cable(p, black, 0.026, [
    [-1.524, 1.03, 0.151],
    [-1.524, 1.416, 0.151],
    [-1.524, 1.495, 0.273],
    [-1.524, 1.421, 0.397],
    [-1.524, 1.344, 0.397],
  ]);
  plant(p, -0.805, 1.029, 0.225, 0.41, halo);
  box(p, black, 0.504, 1.045, 0.423, 1.084, 0.035, 0.538, 0.014);
  for (const x of [0.251, 0.734]) {
    mesh(p, new T.TorusGeometry(0.168, 0.006, 5, 32), 0xa69c8e, x, 1.065, 0.41).rotation.x = Math.PI / 2;
    cylinder(p, 0xc0bbbb, x, 1.072, 0.626, 0.031, 0.029);
  }
  cylinder(p, 0xc34928, 0.73, 1.16, 0.403, 0.168, 0.19, 0.149);
  cylinder(p, black, 0.73, 1.269, 0.403, 0.174, 0.039, 0.179);
  ball(p, brass, 0.73, 1.299, 0.403, 0.036);
  for (const x of [0.55, 0.91]) box(p, black, x, 1.21, 0.4, 0.113, 0.033, 0.042);
  for (let i = 0; i < 3; i++) {
    cylinder(p, [0xf2e8cd, 0x5f9180, 0xe09265][i], -1.713 + i * 0.196, 2.067, 0.417, 0.084, 0.156, 0.059);
  }
  return island(p, halo);
}
