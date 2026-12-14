import * as T from 'three';
import { Reflector } from 'three/addons/objects/Reflector.js';
import glassShader from './window.glsl?raw';
import floorShader from './floor.glsl?raw';
import { plane } from './model';

export function windowPanes(scene: T.Scene, city: HTMLImageElement, village: HTMLImageElement) {
  // The rain runs on a shared clock. Each pane has its own photograph and
  // framing adjusted for the window trim and the direction of approach.
  const time = { value: 0 };
  function pane(image: HTMLImageElement, offset: number, lift: number) {
    const texture = new T.Texture(image);
    texture.colorSpace = T.SRGBColorSpace;
    texture.anisotropy = 4;
    texture.needsUpdate = true;
    return new T.ShaderMaterial({
      uniforms: { scenery: { value: texture }, framing: { value: new T.Vector2(offset, lift) }, time },
      vertexShader: `
        varying vec2 glass;
        varying vec3 localRay;
        void main() {
          glass = uv;
          vec4 world = modelMatrix * vec4(position, 1.);
          localRay = (world.xyz - cameraPosition) * mat3(modelMatrix);
          gl_Position = projectionMatrix * viewMatrix * world;
        }`,
      fragmentShader: glassShader,
    });
  }
  const lounge = pane(city, 0.33, 0.27);
  const bedroom = pane(village, -0.33, 0.34);
  plane(scene, lounge, -1.45, 2.03, -2.84, 4.74, 3.06);
  plane(scene, bedroom, 4.43, 1.78, 10.36, 3.54, 2.31).rotation.y = -Math.PI / 2;
  return {
    time,
    dispose() {
      lounge.uniforms.scenery.value.dispose();
      bedroom.uniforms.scenery.value.dispose();
    },
  };
}

export function floor(scene: T.Scene, surface: T.Texture, canReflect: boolean) {
  if (!canReflect) {
    const mat = new T.MeshPhongMaterial({ map: surface, color: 0x3e3755, specular: 0x575269 });
    plane(scene, mat, 0, 0, 2.55, 8.9, 10.8).rotateX(-Math.PI / 2);
    return;
  }
  const mirror = new Reflector(new T.PlaneGeometry(8.9, 10.8), {
    textureWidth: 512,
    textureHeight: 320,
    multisample: 0,
    shader: {
      uniforms: {
        tDiffuse: { value: null },
        color: { value: null },
        textureMatrix: { value: null },
        surface: { value: null },
      },
      vertexShader: `
        uniform mat4 textureMatrix;
        varying vec4 projected;
        varying vec2 floorPos;
        void main() {
          projected = textureMatrix * vec4(position, 1.);
          floorPos = position.xy;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
        }`,
      fragmentShader: floorShader,
    },
  });
  (mirror.material as T.ShaderMaterial).uniforms.surface.value = surface;
  mirror.position.z = 2.55;
  mirror.rotation.x = -Math.PI / 2;
  // The reflection is blurred enough to cache between camera moves.
  const reflect = mirror.onBeforeRender;
  const lastView = new T.Matrix4();
  const lastProjection = new T.Matrix4();
  mirror.onBeforeRender = function (...args) {
    const camera = args[2];
    if (lastView.equals(camera.matrixWorld) && lastProjection.equals(camera.projectionMatrix)) return;
    lastView.copy(camera.matrixWorld);
    lastProjection.copy(camera.projectionMatrix);
    reflect.apply(this, args);
  };
  scene.add(mirror);
  return mirror;
}
