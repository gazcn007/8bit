// Street-level adaptation of duliangkuan/kowloon-walled-city, ISC.
// See public/kowloon-license.txt for the revision and copyright notice.
import * as T from 'three';
import { alley } from './alley.js';
import { atlas, weather } from './atlas.js';
import { atmosphere } from './atmosphere.js';
import { Batch, facade } from './base.js';
import { bakeCity } from './bounce.js';
import { details } from './details.js';
import { lightVolume } from './lighting.js';
import { common, makeSky, mat } from './material.js';
import { obstructions } from './navigation.js';
import { pavement } from './pavement.js';
import { pipeline } from './post.js';
import { shops } from './shops.js';
import { branches } from './sideways.js';
import { streetWear } from './street-wear.js';
import { layout } from './world.js';

// The existing tenement door on the south wall of the first light well.
export const doorstep = { x: 1.925, z: 15 };

// Hang a bilingual sign across the lane seen from the lounge and the doorstep.
function gateway(scene) {
  const trim = new Batch(scene, mat);
  const frame = facade(trim, 0, 9.44, 0);
  for (const side of [-1, 1]) {
    const x = side * 0.98;
    frame.rod([x, 3.51, -0.46], [x, 3.51, 0], 0.065, 0x41504b, 0, 'box');
    frame.rod([x, 4.07, -0.46], [x, 3.51, 0], 0.044, 0x854639, 0, 'box');
    frame.box(side * 1.265, 3.48, 0, 0.038, 0.83, 0.18, 0x9a7d60);
  }
  frame.box(0, 3.48, 0, 2.52, 0.82, 0.158, 0x252b2d, 5);
  trim.finish();

  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 320;
  const c = canvas.getContext('2d');
  c.fillStyle = '#101c24';
  c.fillRect(0, 0, 1024, 320);
  c.textAlign = 'center';
  c.lineJoin = 'round';
  c.font = '900 185px "STKaiti", "KaiTi", serif';
  const letters = [...'九龍城寨'];
  for (const [color, width, blur] of [
    ['#0af3e5', 10, 20],
    ['#cefffb', 3, 4],
  ]) {
    c.shadowColor = '#15fbeb';
    c.strokeStyle = color;
    c.lineWidth = width;
    c.shadowBlur = blur;
    letters.forEach((ch, i) => c.strokeText(ch, 176 + i * 224, 190));
    c.strokeRect(23, 20, 978, 280);
  }
  c.fillStyle = '#ffd7af';
  c.shadowColor = '#ff6921';
  c.shadowBlur = 15;
  c.font = 'bold 53px "Space Grotesk"';
  c.fillText('K O W L O O N   W A L L E D   C I T Y', 512, 267);
  const sign = new T.Mesh(
    new T.PlaneGeometry(2.48, 0.78),
    new T.MeshBasicMaterial({ map: new T.CanvasTexture(canvas) })
  );
  sign.position.set(0, 3.48, 9.52);
  scene.add(sign);
}

function markDoor(scene) {
  const trim = new Batch(scene, mat);
  const frame = facade(trim, doorstep.x, doorstep.z, Math.PI);
  for (const side of [-1, 1]) frame.box(side * 0.552, 1.06, 0.127, 0.015, 2.12, 0.015, 0x40eedc, 3);
  frame.box(0, 2.36, 0.08, 1.22, 0.399, 0.16, 0x233336);
  frame.box(0, 2.57, 0.152, 1.22, 0.028, 0.034, 0xff2866, 3);
  trim.finish();

  const canvas = document.createElement('canvas');
  canvas.width = 576;
  canvas.height = 172;
  const c = canvas.getContext('2d');
  c.fillStyle = '#1c1621';
  c.fillRect(0, 0, 576, 172);
  c.textAlign = 'center';
  c.font = '900 140px "Barlow Condensed"';
  c.fillStyle = '#ffcd95';
  c.fillText('042', 288, 132);
  c.fillStyle = '#73ffed';
  c.font = 'bold 38px "Space Grotesk"';
  c.fillText('HOME', 83, 100);
  c.fillText('住 宅', 493, 100);
  const plaque = new T.Mesh(
    new T.PlaneGeometry(1.18, 0.36),
    new T.MeshBasicMaterial({ map: new T.CanvasTexture(canvas) })
  );
  plaque.rotation.y = Math.PI;
  plaque.position.set(doorstep.x, 2.36, doorstep.z - 0.162);
  scene.add(plaque);
}

// One static depth map for the shelves and counter underneath the canopy.
function shopShadow(renderer, scene, lane) {
  const camera = new T.PerspectiveCamera(138, 1, 0.06, 6.3);
  camera.position.set(-3.54, 2.19, -12.35);
  camera.up.set(0, 0, -1);
  camera.lookAt(-3.24, 1.08, -12.35);
  camera.updateMatrixWorld();
  lane.traverse((mesh) => mesh.layers.enable(1));
  camera.layers.set(1);
  const target = new T.WebGLRenderTarget(768, 768, {
    depthTexture: new T.DepthTexture(768, 768, T.UnsignedIntType),
  });
  common.shopMap = { value: target.depthTexture };
  common.shopProj = {
    value: new T.Matrix4().multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse),
  };
  scene.overrideMaterial = new T.MeshDepthMaterial({ side: T.DoubleSide });
  renderer.setRenderTarget(target);
  renderer.render(scene, camera);
  renderer.setRenderTarget(null);
  scene.overrideMaterial.dispose();
  scene.overrideMaterial = null;
  return target;
}

export function createStreets(renderer) {
  common.board.value = atlas();
  common.grit.value = weather();
  const scene = new T.Scene();
  const world = layout(scene);
  const facades = details(world, scene);
  const passage = alley(scene);
  shops(world.lane);
  streetWear(passage);
  markDoor(passage);
  gateway(passage);
  obstructions(world.props, world.lane, passage);
  const sideStreets = branches(scene);
  bakeCity(scene, world);
  lightVolume();
  const climate = atmosphere(scene);
  makeSky(scene);
  const shadow = shopShadow(renderer, scene, world.lane);
  const post = pipeline(renderer, scene, pavement(scene));

  return {
    allowed: world.allowed,
    render(camera, time, daylight, pane) {
      common.time.value = time;
      common.daylight.value = daylight;
      const eye = camera.position;
      passage.visible = Math.abs(eye.x) < 22;
      world.lane.visible = Math.abs(eye.x) < 15 && eye.z < 7;
      facades(eye);
      sideStreets(eye);
      climate(eye, daylight);
      post.render(camera, pane);
    },
    dispose() {
      const materials = new Set();
      const textures = new Set();
      scene.traverse((mesh) => {
        if (!mesh.isMesh) return;
        if (mesh.isInstancedMesh) mesh.dispose();
        mesh.geometry.dispose();
        materials.add(mesh.material);
      });
      for (const material of materials) {
        if (material.map) textures.add(material.map);
        for (const uniform of Object.values(material.uniforms ?? {})) {
          const texture = uniform.value;
          if (texture?.isTexture && !texture.isRenderTargetTexture) textures.add(texture);
        }
        material.dispose();
      }
      for (const texture of textures) texture.dispose();
      // The materials share these uniforms across every batch. Drop the
      // large CPU-side light fields as well when leaving the room route.
      for (const uniform of Object.values(common)) {
        if (uniform.value?.isTexture) uniform.value = null;
      }
      post.dispose();
      shadow.dispose();
    },
  };
}
