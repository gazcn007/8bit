import * as T from 'three';
import { black, box, glow, group, ink, lit, paint, plane, randomSequence } from './model';
import { kitchen } from './kitchen';
import { bathroom, bedroom } from './suites';

const kitchenCenter = 6.23;
const kitchenWall = 10.28;
export const entry = { x: -4.4, z: 5.23, width: 2.53, plantOffset: 1.51 };

// Footprints in world space (centre x, centre z, width, depth).
const bed = [1.87, 11.34, 2.43, 2.91] as const;
export const bedBounds = new T.Box3().setFromCenterAndSize(
  new T.Vector3(bed[0], 0.48, bed[1]),
  new T.Vector3(bed[2], 0.96, bed[3])
);

export const fixtures = [
  [4.48, 1.24, 0.19, 8.56],
  [4.48, 9.96, 0.19, 6.04],
  [kitchenWall - 2.29, kitchenCenter, 1.02, 2.92],
  [kitchenWall - 3.02, kitchenCenter - 1, 0.46, 0.46],
  [kitchenWall - 3.02, kitchenCenter + 1, 0.46, 0.46],
  [kitchenWall - 0.39, kitchenCenter, 0.88, 4.6],
  [entry.x + 0.145, entry.z, 0.29, entry.width],
  [entry.x + 0.392, entry.z - entry.plantOffset, 0.52, 0.54],
  [0, 7.87, 4.6, 0.26],
  [0.57, 8.178, 2.27, 0.39],
  [-0.17, 9.51, 0.39, 0.42],
  [-4.11, 7.92, 0.62, 0.16],
  [4.11, 7.92, 0.62, 0.16],
  [-0.65, 10.4, 0.16, 4.8],
  bed,
  [1.87, 12.3, 4.52, 0.98],
  [-2.52, 12.01, 2.54, 1.32],
  [-1.14, 9.96, 0.99, 2.03],
  [-1.14, 8.471, 0.9, 0.62],
  [-4.02, 11.149, 0.51, 0.512],
] as const;

export const viewpoints = {
  Desk: [-1.73, 1.18, 1.36, -0.216],
  Piano: [1.18, 2.52, -Math.PI / 2, -0.15],
  Kitchen: [kitchenWall - 5.25, kitchenCenter, -Math.PI / 2, -0.109],
  Bedroom: [0.62, 8.71, Math.PI + 0.692, -0.089],
  Bathroom: [-3.33, 8.32, Math.PI + 0.369, -0.162],
} as const;

function boards() {
  const rand = randomSequence(39);
  const map = paint(1024, 1024, (c) => {
    c.fillStyle = '#ab7453';
    c.fillRect(0, 0, 1024, 1024);
    for (let i = 0; i < 4500; i++) {
      const x = rand() * 1024;
      const y = rand() * 1024;
      c.fillStyle = rand() < 0.5 ? '#e6b2711f' : '#44232a21';
      c.fillRect(x, y, rand() * 420, rand() * 2.4);
    }
    for (let i = 0; i < 7; i++) {
      c.fillStyle = '#251311a2';
      c.fillRect(0, i * 146, 1024, 2);
      c.fillRect(rand() * 1024, i * 146, 2, 146);
    }
  });
  map.wrapS = map.wrapT = T.RepeatWrapping;
  map.repeat.set(3, 4);
  return new T.MeshPhongMaterial({ map, color: 0xd3b396, shininess: 20, specular: 0x282537 });
}

// The entrance faces local -Z. All three doorways share the lounge finish.
function portal(p: T.Group, label: string, halo: T.Texture) {
  box(p, 0x272235, 0, 3.175, 0, 1.64, 1.022, 0.24);
  for (const x of [-0.755, 0.755]) {
    box(p, 0x191627, x, 1.35, 0, 0.086, 2.7, 0.26);
    box(p, lit(0x5adbd9), x, 1.35, -0.135, 0.014, 2.676, 0.011);
  }
  box(p, 0x100e20, 0, 0.012, 0, 1.52, 0.023, 0.245);
  box(p, black, 0, 2.686, 0, 1.6, 0.139, 0.271);
  box(p, lit(0x84deed), 0, 2.621, -0.105, 1.43, 0.016, 0.053);
  glow(p, halo, 0x45aeff, 0, 2.619, -0.173, 1.82, 0.27, 0.48, 'wall');
  const sign = paint(512, 92, (c) => {
    c.fillStyle = '#100e20';
    c.fillRect(0, 0, 512, 92);
    c.textAlign = 'center';
    c.fillStyle = '#b1ffff';
    c.font = 'bold 62px monospace';
    c.fillText([...label].join(' '), 256, 66, 415);
  });
  plane(p, ink(sign), 0, 2.898, -0.126, 1.069, 0.192).rotateY(Math.PI);
}

function kitchenRoom(p: T.Group, halo: T.Texture, wood: T.Material) {
  const room = group(p, kitchenWall, 0, kitchenCenter, -Math.PI / 2);
  const depth = kitchenWall - 4.51;
  plane(room, wood, 0, 0.002, depth / 2, 4.61, depth + 0.02).rotateX(-Math.PI / 2);
  box(room, 0x71605d, 0, 3.147, depth / 2, 4.72, 0.185, depth + 0.16);
  box(room, 0x665153, 0, 1.541, -0.054, 4.72, 3.102, 0.114);
  for (const s of [-1, 1]) {
    box(room, 0x8a7365, 2.34 * s, 1.53, depth / 2, 0.108, 3.132, depth + 0.115);
    box(room, 0x543736, 2.269 * s, 0.085, depth / 2, 0.051, 0.17, depth);
    box(room, 0x835f49, 2.27 * s, 2.982, depth / 2, 0.082, 0.143, depth);
    box(room, lit(0xffcf94), 2.224 * s, 2.955, depth / 2, 0.016, 0.024, depth);
    box(room, 0x876c59, 1.519 * s, 1.54, depth - 0.066, 1.531, 3.091, 0.144);
    box(room, 0x472e2a, 0.743 * s, 1.33, depth - 0.086, 0.082, 2.66, 0.222);
  }
  box(room, 0x77605c, 0, 2.871, depth - 0.066, 1.48, 0.487, 0.144);
  box(room, 0x452e29, 0, 2.66, depth - 0.086, 1.54, 0.083, 0.222);
  box(room, black, 0, 0.011, depth, 1.48, 0.022, 0.3);
  // The entry is cut into the side wall beside the piano.
  const gate = group(p, 4.48, 0, kitchenCenter, Math.PI / 2);
  for (const side of [-1, 1]) {
    const width = side > 0 ? 0.178 : 0.965;
    box(gate, 0x37324a, side * (0.75 + width / 2), 1.84, 0, width, 3.7, 0.165);
  }
  portal(gate, 'KITCHEN', halo);
  return kitchen(room, halo);
}

export function apartment(scene: T.Scene, halo: T.Texture) {
  const p = group(scene);
  const wood = boards();
  plane(p, wood, 0, 0.001, 10.36, 8.81, 4.91).rotateX(-Math.PI / 2);
  box(p, 0x2c263b, 0, 3.728, 6.62, 8.84, 0.12, 2.68);
  box(p, 0x887366, 0, 3.22, 10.43, 8.83, 0.18, 5.08);
  for (let i = 0; i < 3; i++) box(p, 0x171721, 0, 3.59, 6.05 + i * 0.805, 8.8, 0.167, 0.089);
  for (const side of [-1, 1]) {
    const door = group(p, 3.05 * side, 0, 7.92);
    box(door, 0x413953, side * 1.06, 1.832, 0, 0.62, 3.68, 0.18);
    portal(door, side > 0 ? 'BEDROOM' : 'BATHROOM', halo);
  }
  box(p, 0x3c324e, 0, 1.836, 7.92, 4.61, 3.68, 0.16);
  box(p, 0xa08c7a, -0.65, 1.59, 10.4, 0.16, 3.18, 4.82);
  box(p, 0xb69d85, 0, 1.59, 12.89, 8.82, 3.19, 0.18);
  const drink = kitchenRoom(p, halo, wood);
  bedroom(group(p, 1.87, 0, 12.8, Math.PI), halo);
  const shower = bathroom(group(p, -2.525, 0, 12.8, Math.PI), halo);
  return { root: p, drink, shower };
}
