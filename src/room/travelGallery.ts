import * as T from 'three';

// Landscape photographs from the same albums as the travel map.
const photos = [
  '2024/prague/prague.jpg',
  '2018/gobi-desert/1.jpeg',
  '2024/st-wolfgang/3.jpg',
  '2018/chengdu/1.jpeg',
  '2025/australia/opera3.jpeg',
  '2021/qinhai-pt-2/4.jpg',
  '2024/ck/9.jpg',
  '2025/australia/beach.jpeg',
  '2024/budapest/1.jpg',
  '2019/neveda/Mojave-dune4.jpg',
  '2017/yunnan/3.jpeg',
  '2017/cross-canyon/4.jpeg',
];

const interval = 10_000;
const fade = 700;

export function travelGallery() {
  const width = 1.94;
  const height = 1.385;
  const current = { value: null as T.Texture | null };
  const incoming = { value: null as T.Texture | null };
  const blend = { value: 0 };
  const tint = new T.Color();
  const material = new T.ShaderMaterial({
    uniforms: { current, incoming, blend, tint: { value: tint }, aspect: { value: width / height } },
    vertexShader: `
      varying vec2 photoUV;
      void main() {
        photoUV = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
      }`,
    fragmentShader: `
      varying vec2 photoUV;
      uniform sampler2D current, incoming;
      uniform float blend, aspect;
      uniform vec3 tint;
      vec3 photo(sampler2D image) {
        vec2 scale = vec2(aspect, 1.) / vec2(textureSize(image, 0));
        vec2 uv = .5 + (photoUV - .5) * scale / max(scale.x, scale.y);
        return texture2D(image, uv).rgb;
      }
      void main() {
        vec3 color = photo(current);
        if (blend > 0.) color = mix(color, photo(incoming), blend);
        gl_FragColor = vec4(color * tint, 1.);
        #include <colorspace_fragment>
      }`,
  });

  // Decode just one photo ahead. Keep the current image on screen if an
  // album is slow or a file goes missing, without blocking the room load.
  let index = 0;
  let changeAt = 0;
  let disposed = false;
  async function prepare() {
    for (let attempt = 0; attempt < photos.length && !disposed; attempt++) {
      const image = new Image();
      image.src = '/documents/lifestyle/photography/' + photos[index];
      index = (index + 1) % photos.length;
      try {
        await image.decode();
      } catch {
        continue;
      }
      if (disposed) return;
      const texture = new T.Texture(image);
      texture.colorSpace = T.SRGBColorSpace;
      texture.anisotropy = 4;
      texture.needsUpdate = true;
      incoming.value = texture;
      return;
    }
  }
  void prepare();

  return {
    width,
    height,
    material,
    setDaylight(day: boolean) {
      tint.setHex(day ? 0xfff5e7 : 0xe7dafa);
    },
    update(now: number, reduced: boolean) {
      if (!incoming.value || now < changeAt) return false;
      if (!reduced && current.value && now < changeAt + fade) {
        blend.value = T.MathUtils.smoothstep(now - changeAt, 0, fade);
      } else {
        current.value?.dispose();
        current.value = incoming.value;
        incoming.value = null;
        blend.value = 0;
        // Keep the cadence through fades, but start a fresh interval on
        // first display or after returning from a long pause.
        if (!changeAt || now - changeAt > interval - fade) changeAt = now;
        changeAt += interval;
        void prepare();
      }
      return true;
    },
    dispose() {
      disposed = true;
      current.value?.dispose();
      incoming.value?.dispose();
    },
  };
}
