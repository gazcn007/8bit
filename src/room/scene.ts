import { apartment, entry } from './apartment';
import * as T from 'three';
import { arcade } from './arcade';
import { desk, keyboard, plant, sofa, soundSystem } from './furniture';
import {
  batch,
  black,
  box,
  cable,
  cyan,
  cylinder,
  glow,
  group,
  haloTexture,
  ink,
  light,
  lit,
  paint,
  pink,
  plane,
  steel,
  ThemedTexture,
} from './model';
import { lighting } from './lighting';
import { floor, windowPanes } from './surfaces';
import { grain, gadgetPoster, type Art } from './textures';
import { travelGallery } from './travelGallery';

export const gallery = { x: 0.88, z: -2.8, yaw: -0.49 };
export const destinations = ['about', 'gadgets', 'terminal', 'game'] as const;
export type Destination = (typeof destinations)[number];

export type Interaction = Target | ReturnType<typeof keyboard>;

export interface Target {
  id: Destination | 'gallery';
  face: T.Object3D;
  center: T.Vector3;
  approach: T.Vector3;
  highlight?: (active: boolean) => void;
}

function target(id: Target['id'], face: T.Object3D, distance: number): Target {
  return {
    id,
    face,
    center: face.localToWorld(new T.Vector3()),
    approach: face.localToWorld(new T.Vector3(0, 0, distance)),
  };
}

function walls(scene: T.Scene, texture: T.Texture, halo: T.Texture) {
  const material = new T.MeshPhongMaterial({ map: texture, color: 0x69627d, specular: 0x171224, shininess: 19 });
  const side = group(scene, gallery.x, 0, gallery.z, gallery.yaw);
  const left = group(scene, -4.4, 0, 5.3, Math.PI / 2);
  const partition = group(scene, 2.25, 0, 7.84, Math.PI);
  // Local +Z points into the room for every section of wall.
  for (const [p, span] of [
    [left, 8.1],
    [group(scene, -4.4, 0, 7.92, Math.PI / 2), 2.62],
    [partition, 4.5],
    [side, 4],
    [group(scene, 4.4, 0, -0.92, -Math.PI / 2), 6.22],
  ] as const) {
    // The shared wall between the bedroom and bathroom doors already has a backing.
    if (p !== partition) box(p, black, span / 2, 1.83, -0.122, span + 0.03, 3.72, 0.15);
    const n = Math.round(span / 1.33);
    for (let i = 0; i < n; i++) {
      const x = ((i + 0.5) * span) / n;
      box(p, material, x, 1.85, -0.03, span / n - 0.013, 3.7, 0.079);
      for (const s of [-1, 1]) {
        for (const y of [0.305, 2.83, 3.31]) {
          cylinder(p, steel, x + s * (span / n / 2 - 0.055), y, 0.012, 0.014, 0.008, 0.014, 8).rotation.x =
            Math.PI / 2;
        }
      }
    }
    box(p, black, span / 2, 0.11, 0.043, span, 0.22, 0.085);
    box(p, lit(0x623393), span / 2, 0.147, 0.092, span, 0.016, 0.011);
    box(p, black, span / 2, 3.35, 0.092, span, 0.29, 0.197);
    for (let i = 0; i < 3; i++)
      cylinder(p, steel, span / 2, 3.35 + i * 0.095, 0.19, 0.038, span).rotation.z = Math.PI / 2;
    for (let i = 0; i <= n; i++) box(p, black, (span * i) / n, 3.438, 0.191, 0.054, 0.34, 0.11);
  }
  box(scene, 0x2c263b, 0, 3.728, 1.25, 8.8, 0.12, 8.3);
  for (let i = 0; i <= 10; i++) box(scene, 0x171721, 0, 3.59, -2.81 + i * 0.805, 8.79, 0.167, 0.089);
  for (const x of [-3.5, 0.775, 3.56]) {
    box(scene, 0x2d243a, x, 3.49, 1.24, 0.264, 0.18, 8.12);
    box(scene, lit(0x532575), x, 3.392, 1.24, 0.034, 0.017, 8.1);
  }
  return { side, computer: desk(left, halo) };
}

function windowFrame(scene: T.Scene, halo: T.Texture) {
  const p = group(scene, -1.45, 0, -2.8);
  box(p, steel, -2.65, 1.78, 0, 0.62, 3.61, 0.255);
  box(p, 0x282137, 0, 0.26, 0, 4.78, 0.526, 0.19);
  box(p, black, 0, 3.557, 0, 4.781, 0.234, 0.37);
  for (const [x, w] of [
    [-2.366, 0.167],
    [-1.23, 0.062],
    [1.309, 0.062],
    [2.33, 0.163],
  ]) {
    box(p, 0x151320, x, 2, 0.012, w, 3.19, 0.147);
    box(p, 0x5b5578, x - w * 0.41, 2, 0.083, 0.01, 3.19, 0.023);
  }
  box(p, black, 0, 3.05, 0.015, 4.71, 0.072, 0.119);
  box(p, 0x372e49, 0, 0.54, 0.04, 4.707, 0.109, 0.421);
  box(p, lit(0x2478ff), 0, 0.532, 0.256, 4.61, 0.016, 0.009);
  for (let i = 0; i < 6; i++) {
    box(p, 0x30223a, 0, 3.448 - i * 0.059, 0.122, 4.678, 0.028, 0.168).rotation.x = -0.24;
  }
  cable(p, black, 0.019, [
    [-2.42, 3.59, 0.28],
    [-1.95, 3.01, 0.227],
    [-1.25, 2.957, 0.25],
    [-0.12, 3.415, 0.273],
    [0.6, 3.595, 0.23],
  ]);
  cable(p, black, 0.012, [
    [-2.37, 3.48, 0.258],
    [-1.84, 2.849, 0.241],
    [-1.28, 2.921, 0.23],
    [-0.63, 3.48, 0.21],
  ]);
  cable(p, black, 0.018, [
    [0.82, 3.65, 0.242],
    [1.53, 3.141, 0.21],
    [2.05, 3.09, 0.213],
    [2.49, 3.51, 0.215],
  ]);
  light(p, 0x17bcff, 6.7, 5.5, 1.28, 1.76, 0.28);
  light(p, 0xd61c8e, 5.3, 4.91, -1.541, 1.74, 0.355);
  glow(p, halo, 0x6421ff, 0, 0.83, 0.16, 5.5, 1.43, 0.26);
}

function prints(wall: T.Group, art: Art, halo: T.Texture) {
  function frame(x: number, width: number) {
    box(wall, 0x15101e, x, 1.931, 0.053, width + 0.056, 1.605, 0.092, 0.017);
    box(wall, steel, x, 1.933, 0.096, width + 0.031, 1.589, 0.024);
  }
  const photos = travelGallery();
  frame(1.2525, 2.097);
  box(wall, 0xe5dfce, 1.2525, 1.935, 0.11, 2.097, 1.55, 0.006);
  const photo = plane(wall, photos.material, 1.2525, 1.935, 0.116, photos.width, photos.height);
  frame(2.94, 0.972);
  const print = ink(gadgetPoster(art), 0xf4e4ff);
  const gadgets = target('gadgets', plane(wall, print, 2.94, 1.935, 0.11, 0.972, 1.55), 1.5);
  gadgets.highlight = (active) => print.color.setHex(active ? 0xffffff : 0xf4e4ff);
  box(wall, black, 1.828, 2.986, 0.086, 3.57, 0.165, 0.135);
  box(wall, lit(0xff499d), 1.823, 2.962, 0.161, 3.12, 0.052, 0.02);
  box(wall, lit(0xffd6f3), 1.823, 2.969, 0.174, 3.079, 0.018, 0.014);
  for (const x of [0.234, 3.411]) box(wall, steel, x, 2.977, 0.133, 0.124, 0.151, 0.19);
  for (let i = 0; i < 8; i++) glow(wall, halo, pink, 0.39 + i * 0.406, 2.97, 0.223, 1.26, 0.57, 0.52);
  light(wall, pink, 4.25, 3.2, 1.65, 2.966, 0.41);
  light(wall, 0x9736fc, 2.8, 3.56, 3.48, 1.44, 0.78);
  soundSystem(wall, halo);
  return { photos, targets: [target('gallery', photo, 1.5), gadgets] };
}

function entrance(scene: T.Scene, halo: T.Texture) {
  const door = group(scene, entry.x, 0, entry.z, Math.PI / 2);
  box(door, 0x211d31, 0, 1.399, 0.104, entry.width, 2.81, 0.202);
  for (const s of [-1, 1]) {
    box(door, steel, s * 0.512, 1.281, 0.207, 1.01, 2.53, 0.06);
    box(door, black, s * 0.551, 0.826, 0.239, 0.815, 1.24, 0.04);
    box(door, 0x32283b, s * 0.551, 0.825, 0.257, 0.759, 1.147, 0.041);
    box(door, lit(cyan), s * 1.099, 1.298, 0.215, 0.026, 2.52, 0.021);
    for (let j = 0; j < 5; j++) box(door, 0x151328, s * 0.54, 0.425 + j * 0.057, 0.279, 0.505, 0.029, 0.023);
  }
  const unit = paint(512, 192, (c) => {
    c.fillStyle = '#ffbb90';
    c.font = '900 183px "Barlow Condensed"';
    c.fillText('042', 125, 165);
  });
  const num = ink(unit);
  num.transparent = true;
  plane(door, num, 0, 2, 0.271, 1.764, 0.662);
  box(door, black, -1.549, 1.32, 0.109, 0.286, 0.531, 0.135);
  box(door, lit(0x45f9ee), -1.549, 1.444, 0.18, 0.219, 0.122, 0.016);
  box(door, lit(0xff3977), 0, 2.717, 0.215, 1.853, 0.056, 0.018);
  glow(door, halo, pink, 0, 2.717, 0.26, 3.5, 0.91, 0.63, 'wall');
  light(door, 0xfe225d, 4.02, 4.1, 0, 2.58, 0.89);
  plant(door, entry.plantOffset, 0.01, 0.392, 0.95, halo);
}

function pianoWall(scene: T.Scene, halo: T.Texture) {
  const right = group(scene, 4.4, 0, 2.52, -Math.PI / 2);
  for (const x of [-1.984, 1.984]) {
    for (let i = 0; i < 3; i++) cylinder(right, steel, x + 0.133 * i, 1.839, 0.101, 0.059, 3.606);
    for (let i = 0; i < 6; i++) box(right, black, x + 0.133, 0.245 + i * 0.563, 0.156, 0.476, 0.079, 0.149);
  }
  const sign = new ThemedTexture(1024, 512, (c, day) => {
    c.textAlign = 'center';
    c.shadowBlur = day ? 12 : 43;
    c.shadowColor = day ? '#b3420d' : '#117cff';
    c.strokeStyle = day ? '#ffe4a8' : '#67fcff';
    c.lineWidth = 7;
    c.font = '900 195px "Barlow Condensed"';
    c.strokeText('NIGHT CITY', 512, 252);
    c.fillStyle = day ? '#ffb161' : '#ff64a6';
    c.shadowColor = day ? '#ff851a' : '#fe0d73';
    c.font = '62px "Press Start 2P"';
    c.fillText('AFTER HOURS', 512, 384);
  });
  const neon = ink(sign);
  neon.transparent = true;
  plane(right, neon, 0, 1.799, 0.069, 3.68, 1.84);
  light(right, 0x1c8dff, 3.2, 3.24, 0, 2, 0.68);
  return keyboard(right, halo);
}

export function buildScene(art: Art, floatTargets: boolean) {
  const scene = new T.Scene();
  const halo = haloTexture();
  const surface = grain();
  scene.background = new T.Color(0x100a1f);
  const tiles = floor(scene, surface, floatTargets);
  const glass = windowPanes(scene);
  windowFrame(scene, halo);
  const { side, computer } = walls(scene, surface, halo);
  const { photos, targets } = prints(side, art, halo);
  const terminal = target('terminal', computer.monitors, 1.45);
  terminal.highlight = computer.highlight;
  targets.push(terminal, { ...terminal, face: computer.keys }, { ...terminal, face: computer.tower });
  entrance(scene, halo);
  const piano = pianoWall(scene, halo);
  sofa(scene, halo);
  const game = arcade(scene, art, halo);
  const hit = box(
    game.group,
    new T.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false }),
    0,
    1.285,
    0.056,
    1.27,
    2.55,
    1.13
  );
  hit.visible = false;
  const machine = target('game', hit, 1.736);
  machine.highlight = (active) => game.marqueeLight.color.setScalar(active ? 1.55 : 1);
  machine.center.y = machine.approach.y = 1.63;
  targets.push(machine);
  const loungeTrim = batch(scene);
  const { root, drink, shower } = apartment(scene, halo);
  const apartmentTrim = batch(root);
  const lights = lighting(scene);

  return {
    scene,
    updateWindows: glass.update,
    drink,
    shower,
    targets: [...targets, piano],
    piano,
    setDaylight(day: boolean) {
      loungeTrim(day);
      apartmentTrim(day);
      lights.setDaylight(day);
      glass.setDaylight(day);
      photos.setDaylight(day);
      tiles.setDaylight(day);
    },
    updateGallery(now: number, reduced: boolean) {
      if (!photos.update(now, reduced)) return false;
      tiles.invalidate();
      return true;
    },
    animate(t: number, updatePreview: boolean) {
      glass.time.value = t;
      if (updatePreview) game.screen.redraw(t);
    },
    dispose() {
      tiles.dispose();
      lights.dispose();
      photos.dispose();
      glass.dispose();
      scene.traverse((obj) => {
        if (!(obj instanceof T.Mesh || obj instanceof T.Sprite)) return;
        if (obj instanceof T.InstancedMesh) obj.dispose();
        obj.geometry.dispose();
        obj.material.map?.dispose();
        obj.material.dispose();
      });
    },
  };
}
