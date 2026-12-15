import * as T from 'three';
import { Reflector } from 'three/addons/objects/Reflector.js';
import glassShader from './window.glsl?raw';
import floorShader from './floor.glsl?raw';
import { plane } from './model';
import type { createStreets } from './kowloon';

type Streets = ReturnType<typeof createStreets>;

export function windowPanes(scene: T.Scene) {
  const daylight = { value: false };
  const time = { value: 0 };
  const frustum = new T.Frustum();
  const matrix = new T.Matrix4();
  const eye = new T.Vector3();

  function pane(
    position: T.Vector3,
    yaw: number,
    width: number,
    height: number,
    opening: T.Vector3,
    direction: number
  ) {
    // Both windows share one size so the street reflection buffer can be reused.
    const target = new T.WebGLRenderTarget(896, 576, {
      generateMipmaps: true,
      minFilter: T.LinearMipmapLinearFilter,
    });
    const glass = new T.ShaderMaterial({
      uniforms: { daylight, time, street: { value: target.texture } },
      vertexShader: `
        varying vec2 glass;
        void main() {
          glass = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
        }`,
      fragmentShader: glassShader,
    });
    const frame = plane(scene, glass, position.x, position.y, position.z, width, height);
    frame.rotation.y = yaw;
    const view = new T.PerspectiveCamera();
    view.rotation.y = direction;
    const last = new T.Vector3();
    let rendered = -1;
    return {
      update(camera: T.PerspectiveCamera, streets: Streets) {
        if (!frustum.intersectsObject(frame)) return;
        // The window is the near plane. Trace through its four corners from
        // the visitor's eye, even when they're right up against the glass.
        frame.worldToLocal(eye.copy(camera.position));
        if (eye.z <= 0) return;
        if (rendered >= 0 && last.equals(eye) && Math.abs(time.value - rendered) < 1 / 15) return;
        last.copy(eye);
        rendered = time.value;
        view.position.copy(eye).applyQuaternion(view.quaternion).add(opening);
        view.near = eye.z;
        view.far = 125;
        view.projectionMatrix.makePerspective(
          -width / 2 - eye.x,
          width / 2 - eye.x,
          height / 2 - eye.y,
          -height / 2 - eye.y,
          view.near,
          view.far
        );
        view.projectionMatrixInverse.copy(view.projectionMatrix).invert();
        streets.render(view, time.value, daylight.value, target);
      },
      invalidate() {
        rendered = -1;
      },
      dispose() {
        target.dispose();
      },
    };
  }

  const lounge = pane(new T.Vector3(-1.45, 2.03, -2.84), 0, 4.74, 3.06, new T.Vector3(0.36, 2.26, 14.1), 0);
  const bedroom = pane(
    new T.Vector3(4.43, 1.78, 10.36),
    -Math.PI / 2,
    3.54,
    2.31,
    new T.Vector3(1.68, 2.02, -10.85),
    Math.PI / 2
  );
  return {
    time,
    update(camera: T.PerspectiveCamera, streets: Streets) {
      camera.updateMatrixWorld();
      frustum.setFromProjectionMatrix(
        matrix.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse)
      );
      lounge.update(camera, streets);
      bedroom.update(camera, streets);
    },
    setDaylight(day: boolean) {
      daylight.value = day;
      lounge.invalidate();
      bedroom.invalidate();
    },
    dispose() {
      lounge.dispose();
      bedroom.dispose();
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
  // Cache the reflection between camera moves and changes to the room.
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
  const invalidate = () => lastProjection.identity();
  return {
    invalidate,
    setDaylight(day: boolean) {
      material.uniforms.daylight.value = day;
      invalidate();
    },
    dispose() {
      mirror.getRenderTarget().dispose();
    },
  };
}
