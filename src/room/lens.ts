import * as T from 'three';
import { FullScreenQuad } from 'three/addons/postprocessing/Pass.js';
import fragmentShader from './lens.glsl?raw';

// Use the scene's mip chain for soft pools of light around bright signs.
// The DOM, including text and the game itself, stays at native resolution.
export function lens(renderer: T.WebGLRenderer) {
  const frame = new T.WebGLRenderTarget(1, 1, {
    colorSpace: T.SRGBColorSpace,
    samples: 4,
    generateMipmaps: true,
    minFilter: T.LinearMipmapLinearFilter,
  });
  const size = new T.Vector2();
  const material = new T.ShaderMaterial({
    uniforms: {
      frame: { value: frame.texture },
      radius: { value: 0 },
      aspect: { value: 1 },
      bloomStrength: { value: 1 },
      trip: { value: 0 },
      rinse: { value: 0 },
      motion: { value: 0 },
      elapsed: { value: 0 },
    },
    vertexShader: `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = vec4(position.xy, 0., 1.);
      }`,
    fragmentShader,
    depthWrite: false,
    depthTest: false,
  });
  const quad = new FullScreenQuad(material);
  return {
    setDaylight(day: boolean) {
      material.uniforms.bloomStrength.value = day ? 0.24 : 1;
    },
    setEffect(trip: number, rinse: number, elapsed: number, reduced: boolean) {
      material.uniforms.trip.value = reduced ? trip * 0.45 : trip;
      material.uniforms.rinse.value = reduced ? rinse * 0.65 : rinse;
      material.uniforms.motion.value = reduced ? 0 : 1;
      material.uniforms.elapsed.value = reduced ? 0 : elapsed;
    },
    resize() {
      renderer.getDrawingBufferSize(size);
      frame.setSize(size.x, size.y);
      material.uniforms.aspect.value = size.x / size.y;
      material.uniforms.radius.value = Math.log2(size.y / 900);
    },
    draw(scene: T.Scene, camera: T.PerspectiveCamera) {
      renderer.setRenderTarget(frame);
      renderer.render(scene, camera);
      renderer.setRenderTarget(null);
      quad.render(renderer);
    },
    dispose() {
      quad.dispose();
      material.dispose();
      frame.dispose();
    },
  };
}
