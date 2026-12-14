import * as T from 'three';
import { Reflector } from 'three/addons/objects/Reflector.js';
import glassShader from './window.glsl?raw';
import floorShader from './floor.glsl?raw';
import { plane } from './model';
import type { Art } from './textures';

export function windowPanes(scene: T.Scene, art: Art) {
  function panorama(image: HTMLImageElement) {
    const texture = new T.Texture(image);
    texture.colorSpace = T.SRGBColorSpace;
    texture.anisotropy = 4;
    texture.needsUpdate = true;
    return texture;
  }
  const night = { front: panorama(art.night.front), back: panorama(art.night.back) };
  const morning = { front: panorama(art.morning.front), back: panorama(art.morning.back) };
  const uniforms = {
    scenery: { value: night.front },
    sideView: { value: night.back },
    daylight: { value: false },
    time: { value: 0 },
  };
  const glass = new T.ShaderMaterial({
    uniforms,
    vertexShader: `
      varying vec2 glass;
      varying vec3 worldRay;
      void main() {
        glass = uv;
        vec4 world = modelMatrix * vec4(position, 1.);
        worldRay = world.xyz - cameraPosition;
        gl_Position = projectionMatrix * viewMatrix * world;
      }`,
    fragmentShader: glassShader,
  });
  plane(scene, glass, -1.45, 2.03, -2.84, 4.74, 3.06);
  plane(scene, glass, 4.43, 1.78, 10.36, 3.54, 2.31).rotation.y = -Math.PI / 2;
  return {
    time: uniforms.time,
    setDaylight(day: boolean) {
      uniforms.daylight.value = day;
      const city = day ? morning : night;
      uniforms.scenery.value = city.front;
      uniforms.sideView.value = city.back;
    },
    dispose() {
      for (const city of [night, morning]) {
        city.front.dispose();
        city.back.dispose();
      }
    },
  };
}

export function floor(scene: T.Scene, surface: T.Texture, floatTargets: boolean) {
  const mirror = new Reflector(new T.PlaneGeometry(8.9, 10.8), {
    textureWidth: 512,
    textureHeight: 320,
    multisample: 0,
    shader: {
      uniforms: {
        ...T.UniformsLib.lights,
        daylight: { value: false },
        tDiffuse: { value: null },
        color: { value: null },
        textureMatrix: { value: null },
        surface: { value: null },
      },
      vertexShader: `
        #include <common>
        #include <shadowmap_pars_vertex>
        uniform mat4 textureMatrix;
        varying vec4 projected;
        varying vec2 floorPos;
        void main() {
          vec3 transformedNormal = normalMatrix * normal;
          vec4 worldPosition = modelMatrix * vec4(position, 1.);
          #include <shadowmap_vertex>
          projected = textureMatrix * vec4(position, 1.);
          floorPos = position.xy;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
        }`,
      fragmentShader: floorShader,
    },
  });
  // Use the same reflector even on devices without floating-point targets.
  if (!floatTargets) mirror.getRenderTarget().texture.type = T.UnsignedByteType;
  const material = mirror.material as T.ShaderMaterial;
  material.lights = true;
  material.uniforms.surface.value = surface;
  mirror.receiveShadow = true;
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
  return {
    setDaylight(day: boolean) {
      material.uniforms.daylight.value = day;
      // Invalidate a stationary camera's reflection when the room changes.
      lastProjection.identity();
    },
    dispose() {
      mirror.getRenderTarget().dispose();
    },
  };
}
