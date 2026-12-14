import * as T from 'three';
import { FullScreenQuad } from 'three/addons/postprocessing/Pass.js';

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
    uniforms: { frame: { value: frame.texture }, radius: { value: 0 }, bloomStrength: { value: 1 } },
    vertexShader: `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = vec4(position.xy, 0., 1.);
      }`,
    fragmentShader: `
      uniform sampler2D frame;
      uniform float radius;
      uniform float bloomStrength;
      varying vec2 vUv;
      vec3 bloom(float lod) {
        vec3 light = textureLod(frame,vUv,lod+radius).rgb;
        float energy = max(max(light.r, light.b), light.g);
        return light * smoothstep(.055,.39,energy);
      }
      void main() {
        vec3 color = textureLod(frame,vUv,0.).rgb;
        vec3 glow = bloom(3.) * .18 + bloom(4.) * .195 + bloom(5.) * .16;
        gl_FragColor = vec4(color + bloomStrength * glow * (1.-color), 1.);
        #include <colorspace_fragment>
        float grain = fract(52.982 * fract(dot(gl_FragCoord.xy, vec2(.06711,.00584))));
        gl_FragColor.rgb += (grain - .5)*.017;
      }`,
    depthWrite: false,
    depthTest: false,
  });
  const quad = new FullScreenQuad(material);
  return {
    setDaylight(day: boolean) {
      material.uniforms.bloomStrength.value = day ? 0.24 : 1;
    },
    resize() {
      renderer.getDrawingBufferSize(size);
      frame.setSize(size.x, size.y);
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
