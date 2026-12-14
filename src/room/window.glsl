uniform sampler2D scenery;
uniform vec2 framing;
uniform float time;
varying vec2 glass;
varying vec3 localRay;

float hash(vec2 v) {
  vec3 p = fract(vec3(v.xyx) * vec3(.1031,.1030,.0973));
  p += dot(p, p.yzx + 33.33);
  return fract((p.x + p.y) * p.z);
}

// Each layer has its own parallax and fall speed behind the window.
float rain(vec2 v, float scale, float speed) {
  v.x += v.y * .125;
  v *= vec2(1., .062) * scale;
  float r = hash(vec2(floor(v.x), 3.));
  v.y += time * speed * (.8 + r);
  vec2 id = floor(v);
  vec2 f = fract(v) - .5;
  f.x += (hash(id * 2.) - .5) * .75;
  float streak = 1. - smoothstep(.01, .13, abs(f.x));
  return streak * smoothstep(-.35, .2, f.y) * (1. - smoothstep(.2,.3,f.y)) * step(.71,hash(id));
}

// Beads refract the view, leaving a glint at the lower edge.
vec3 beads(vec2 uv, float size, float motion) {
  vec2 p = uv * size;
  float r = hash(vec2(floor(p.x), 1.87));
  p.y += motion * (time * (.25 + r) + .26 * sin(time * 3. + r * 43.));
  vec2 id = floor(p);
  vec2 q = fract(p) - .5;
  q -= vec2(hash(id),hash(id+29.)) * .64 - .32;
  q.y *= .84 - .32 * motion;
  float radius = .024 + pow(hash(id+2.), 2.) * .117;
  float d = length(q);
  float strength = (1. - smoothstep(radius * .52, radius, d)) * step(.54,hash(id-5.));
  return vec3(q * strength, strength * smoothstep(0., .06, -q.y));
}

void main() {
  vec3 dir = normalize(localRay);
  vec2 view = atan(dir.xy, vec2(-dir.z));
  vec2 uv = glass * vec2(1.55,1.);
  // Taper the shift near the frame. Even from the side, the entire view
  // remains inside the matte painting without mirrored or stretched edges.
  float x = .5 + (glass.x - .5) * .79 + .098 * tanh((view.x + framing.x)*2.4);
  float y = glass.y + glass.y*(1.-glass.y) * (framing.y + .2*tanh(view.y*3.));
  vec3 drops = beads(uv, 36., 0.) + beads(uv, 17., 1.) + beads(uv, 71., .12);
  vec2 sampleUV = vec2(x,y) + drops.xy * .18;
  vec3 col = texture2D(scenery, sampleUV).rgb;
  // The broad pool of light behind each bead determines its reflected colour.
  vec3 spill = textureLod(scenery, sampleUV, 5.5).rgb;
  vec3 glint = vec3(.105,.185,.35) + .76 * sqrt(spill);
  float streak = rain(uv + view * .12, 84., 4.4) + rain(uv + view * .28, 126., 5.2);
  col += glint * (.41 * streak + .61 * drops.z);
  col += vec3(.002,.004,.011) + vec3(.041, .004, .039) * pow(abs(glass.x - .5) * 2., 4.);
  gl_FragColor = vec4(col,1.);
  #include <colorspace_fragment>
}
