#include <common>
#include <packing>
#include <bsdfs>
#include <lights_pars_begin>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>

uniform bool daylight;
uniform sampler2D tDiffuse;
uniform sampler2D surface;
varying vec4 projected;
varying vec2 floorPos;

void main() {
  vec2 uv = projected.xy / projected.w;
  vec2 tile = floorPos / vec2(1.22, .61);
  vec2 footprint = fwidth(tile);
  tile.x += floor(tile.y) * .5;
  vec2 edge = abs(fract(tile) - .5);
  vec2 width = vec2(.003,.006);
  vec2 lines = smoothstep(.5-width-footprint*.5,.5-width+footprint*.5,edge);
  float seam = max(lines.x,lines.y);
  vec2 noise = texture2D(surface, floorPos * vec2(.32, 1.2)).rg - .40;
  uv += noise * vec2(.022,.084);
  vec3 refl = vec3(0.);
  for (int i = -4; i <= 4; i++) {
    float k = float(i);
    vec2 offset = vec2(sin(2.4*k)*.005, .007*k);
    refl += texture2D(tDiffuse, uv+offset).rgb * (5.-abs(k)) * .04;
  }
  vec3 base = vec3(.014,.012,.028);
  if (daylight) {
    base = vec3(.115,.061,.039) + vec3(.27,.104,.032) * getShadowMask();
    seam *= .62;
  }
  base *= 1. + noise.x * 1.75;
  gl_FragColor = vec4((base + refl * (.315 + noise.x * .4)) * (1. - .86 * seam), 1.);
  #include <colorspace_fragment>
}
