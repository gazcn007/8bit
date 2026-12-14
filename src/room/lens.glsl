uniform sampler2D frame;
uniform float radius;
uniform float aspect;
uniform float bloomStrength;
uniform float trip;
uniform float rinse;
uniform float motion;
uniform float elapsed;
varying vec2 vUv;

vec3 bloom(vec2 uv, float lod) {
  vec3 light = textureLod(frame,uv,lod+radius).rgb;
  float energy = max(max(light.r, light.b), light.g);
  return light * smoothstep(.055,.39,energy);
}

// A slow, continuous wave. Keep the crosshair stable and taper at the
// screen boundary so the displaced samples never stretch a border pixel.
vec2 wave(vec2 p) {
  float t = elapsed * .82;
  vec2 flow = sin(p.yx * 10. + vec2(t, -t) + sin(p.xy * 7. - t));
  return flow + .55 * cos(17. * length(p) - t * 1.9 + p.yx * 4.);
}

vec3 prism(vec3 color, vec2 uv, vec2 p, float strength) {
  vec2 split = strength * motion * (p * .012 + vec2(.002,-.001));
  color.r = mix(color.r, textureLod(frame,uv+split,0.).r, .78);
  color.b = mix(color.b, textureLod(frame,uv-split,0.).b, .78);
  float luma = dot(color,vec3(.2126,.7152,.0722));
  float angle = 1.25 * sin(elapsed*.68 + p.x*5. + sin(p.y*7. - elapsed*.51) + 4.*luma);
  vec3 axis = vec3(.57735);
  vec3 hue = color*cos(angle) + cross(axis,color)*sin(angle) + axis*dot(axis,color)*(1.-cos(angle));
  vec3 shimmer = .5 + .5*cos(12.*length(p) + 8.*luma - elapsed + vec3(0.,2.1,4.2));
  vec3 vivid = mix(vec3(luma), hue, 1.35) + shimmer * (.04 + .4*luma);
  return mix(color, max(vivid, vec3(0.)), strength);
}

// Small beads catch the bathroom light as the water runs off the lens.
vec3 droplets(vec2 p, float scale, float speed) {
  vec2 grid = p * scale;
  float stream = fract(sin(floor(grid.x)*147.87 + scale)*43758.5);
  grid.y += stream * 7. + elapsed * speed * (.45 + stream);
  vec2 cell = floor(grid);
  vec2 seed = fract(sin(mat2(127.1,311.7,269.5,183.3) * cell)*43758.5);
  vec2 q = fract(grid) - .5 - (seed-.5)*.66;
  q.x *= 1.25;
  float r = .04 + .105*seed.x;
  float d = length(q);
  float mask = (1.-smoothstep(.7*r,r,d)) * smoothstep(.08,.52,length(p)) * step(.53,seed.y);
  return vec3(q * mask, smoothstep(0.,r,q.y)*mask);
}

void main() {
  vec2 uv = vUv;
  vec2 p = (uv-.5) * vec2(aspect,1.);
  float edge = smoothstep(.035,.5,length(p));
  vec3 water = vec3(0.);
  if (trip * motion > 0.) {
    vec2 border = smoothstep(vec2(0.),vec2(.085),min(uv,1.-uv));
    uv += trip * (.0015 + .013*edge) * wave(p) * border / vec2(aspect,1.);
  }
  if (rinse * motion > 0.) {
    water = droplets(p, 10., 1.18) + .48 * droplets(p, 23., .24);
    uv -= water.xy * rinse * .12;
  }
  vec3 color = textureLod(frame,uv,0.).rgb;
  if (trip > 0.) color = prism(color,uv,p,trip);
  vec3 glow = bloom(uv,3.) * .18 + bloom(uv,4.) * .195 + bloom(uv,5.) * .16;
  color += (bloomStrength + trip*.6) * glow * (1.-color);
  if (rinse > 0.) {
    vec3 cool = color * vec3(.76,1.08,1.18) + vec3(.22,.83,1.) * (.026+.105*edge+water.z*.65);
    color = mix(color,cool,rinse);
  }
  gl_FragColor = vec4(color, 1.);
  #include <colorspace_fragment>
  float grain = fract(52.982 * fract(dot(gl_FragCoord.xy, vec2(.06711,.00584))));
  gl_FragColor.rgb += (grain - .5)*.017;
}
