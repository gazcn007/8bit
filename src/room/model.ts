import * as T from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

type XYZ = [number, number, number];
type Finish = number | T.Material;

export const black = 0x10101c;
export const steel = 0x44415a;
export const pink = 0xff167c;
export const cyan = 0x42faff;

// Seeded so the details (books, foliage, cables) don't move between visits.
export function randomSequence(seed: number) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}

export function group(parent: T.Object3D, x = 0, y = 0, z = 0, yaw = 0) {
  const g = new T.Group();
  g.position.set(x, y, z);
  g.rotation.y = yaw;
  parent.add(g);
  return g;
}

function canvasForPaint(w: number, h: number) {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  return canvas;
}

export function paint(w: number, h: number, draw: (ctx: CanvasRenderingContext2D) => void) {
  const canvas = canvasForPaint(w, h);
  draw(canvas.getContext('2d')!);
  const texture = new T.CanvasTexture(canvas);
  texture.colorSpace = T.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

// Repaint signs and screens in-place, keeping one GPU texture per surface.
export class ThemedTexture extends T.CanvasTexture {
  constructor(
    w: number,
    h: number,
    private draw: (ctx: CanvasRenderingContext2D, day: boolean) => void
  ) {
    super(canvasForPaint(w, h));
    this.colorSpace = T.SRGBColorSpace;
    this.anisotropy = 4;
  }

  setDaylight(day: boolean) {
    const c = this.image.getContext('2d');
    c.clearRect(0, 0, this.image.width, this.image.height);
    c.save();
    this.draw(c, day);
    c.restore();
    this.needsUpdate = true;
  }
}

export function ink(map: T.Texture, color = 0xffffff) {
  return new T.MeshBasicMaterial({ map, color });
}

export function lit(color: number) {
  return new T.MeshBasicMaterial({ color });
}

export function mesh(
  parent: T.Object3D,
  geo: T.BufferGeometry,
  mat: Finish,
  x: number,
  y: number,
  z: number
) {
  const surface =
    typeof mat === 'number'
      ? new T.MeshPhongMaterial({
          color: mat,
          specular: 0x19172a,
          shininess: 24,
        })
      : mat;
  const obj = new T.Mesh(geo, surface);
  obj.position.set(x, y, z);
  parent.add(obj);
  return obj;
}

export function box(
  p: T.Object3D,
  m: Finish,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  d: number,
  bevel = 0
) {
  const shape = bevel ? new RoundedBoxGeometry(w, h, d, 2, bevel) : new T.BoxGeometry(w, h, d);
  return mesh(p, shape, m, x, y, z);
}

export function plane(p: T.Object3D, m: T.Material, x: number, y: number, z: number, w: number, h: number) {
  return mesh(p, new T.PlaneGeometry(w, h), m, x, y, z);
}

export function cylinder(
  p: T.Object3D,
  m: Finish,
  x: number,
  y: number,
  z: number,
  radius: number,
  height: number,
  base = radius,
  sides = 24
) {
  return mesh(p, new T.CylinderGeometry(radius, base, height, sides), m, x, y, z);
}

export function ball(p: T.Object3D, m: Finish, x: number, y: number, z: number, radius: number) {
  return mesh(p, new T.SphereGeometry(radius, 20, 14), m, x, y, z);
}

export function cable(p: T.Object3D, m: Finish, radius: number, path: XYZ[]) {
  const curve = new T.CatmullRomCurve3(path.map((point) => new T.Vector3(...point)));
  return mesh(p, new T.TubeGeometry(curve, path.length * 5, radius, 7, false), m, 0, 0, 0);
}

export function light(
  p: T.Object3D,
  color: number,
  power: number,
  distance: number,
  x: number,
  y: number,
  z: number
) {
  const lamp = new T.PointLight(color, power, distance, 1.75);
  lamp.position.set(x, y, z);
  p.add(lamp);
  return lamp;
}

export function haloTexture() {
  return paint(128, 128, (c) => {
    const glow = c.createRadialGradient(64, 64, 0, 64, 64, 64);
    for (const [r, a] of [
      [0, 1],
      [0.12, 0.74],
      [0.34, 0.32],
      [0.63, 0.09],
      [1, 0],
    ]) {
      glow.addColorStop(r, `rgba(255,255,255,${a})`);
    }
    c.fillStyle = glow;
    c.fillRect(0, 0, 128, 128);
  });
}

export function glow(
  p: T.Object3D,
  map: T.Texture,
  color: number,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  opacity: number,
  facing: 'camera' | 'wall' = 'camera'
) {
  const options = { map, color, opacity, blending: T.AdditiveBlending, depthWrite: false, transparent: true };
  // A camera-facing glow would slice through the door frame at an angle.
  if (facing === 'wall') {
    const material = new T.MeshBasicMaterial({ ...options, side: T.DoubleSide });
    plane(p, material, x, y, z, w, h);
    return;
  }
  const sprite = new T.Sprite(new T.SpriteMaterial(options));
  sprite.scale.set(w, h, 1);
  sprite.position.set(x, y, z);
  p.add(sprite);
}

// Contact shadows complement the reflected image in the floor.
export function shadow(p: T.Object3D, map: T.Texture, x: number, y: number, z: number, w: number, d: number) {
  return plane(
    p,
    new T.MeshBasicMaterial({
      color: 0x000006,
      map,
      transparent: true,
      depthWrite: false,
    }),
    x,
    y,
    z,
    w,
    d
  ).rotateX(-Math.PI / 2);
}

// Collapse static colored parts into two draw calls. Texture planes, hit
// targets, transparent materials and animated elements stay independent.
export function batch(root: T.Scene | T.Group) {
  root.updateMatrixWorld(true);
  const solid: T.BufferGeometry[] = [];
  const luminous: T.BufferGeometry[] = [];
  const parts: T.Mesh[] = [];
  root.traverse((obj) => {
    if (!(obj instanceof T.Mesh) || obj.userData.gloss) return;
    const mat = obj.material;
    if (
      !(mat instanceof T.MeshPhongMaterial || mat instanceof T.MeshBasicMaterial) ||
      mat.map ||
      mat.transparent ||
      mat.vertexColors
    )
      return;
    const g = obj.geometry.index ? obj.geometry.toNonIndexed() : obj.geometry;
    g.applyMatrix4(obj.matrixWorld);
    g.deleteAttribute('uv');
    const n = g.getAttribute('position').count;
    const colors = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) mat.color.toArray(colors, i * 3);
    g.setAttribute('color', new T.BufferAttribute(colors, 3));
    (mat instanceof T.MeshPhongMaterial ? solid : luminous).push(g);
    parts.push(obj);
  });
  for (const part of parts) {
    part.removeFromParent();
    part.geometry.dispose();
    if (!Array.isArray(part.material)) part.material.dispose();
  }
  mesh(
    root,
    mergeGeometries(solid),
    new T.MeshPhongMaterial({
      vertexColors: true,
      specular: 0x19172a,
      shininess: 24,
    }),
    0,
    0,
    0
  );
  const trim = mergeGeometries(luminous);
  mesh(root, trim, new T.MeshBasicMaterial({ vertexColors: true }), 0, 0, 0);

  // Shift the neon trim to amber without rebuilding the room or changing
  // the colors of the books, plants and other objects in the solid batch.
  const colors = trim.getAttribute('color');
  const neon = colors.array.slice();
  return (day: boolean) => {
    if (day) {
      for (let i = 0; i < neon.length; i += 3) {
        const g = neon[i + 1];
        const value = Math.max(neon[i], g, neon[i + 2]);
        colors.setXYZ(i / 3, value, value * 0.24 + g * 0.54, value * 0.048 + g * 0.26);
      }
    } else {
      colors.array.set(neon);
    }
    colors.needsUpdate = true;
  };
}
