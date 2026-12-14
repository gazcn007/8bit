uniform sampler2D scenery;
uniform sampler2D sideView;
uniform bool daylight;
uniform float time;
varying vec2 glass;
varying vec3 worldRay;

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

// Raycast onto one cylinder around the apartment. Moving along either
// window changes the sightline to the same fixed rooftops, even in the mirror.
vec2 cityUV() {
  const float radius = 32.;
  vec3 eye = cameraPosition - vec3(0., 1.51, 4.8);
  vec3 ray = worldRay / length(worldRay.xz);
  float b = dot(eye.xz, ray.xz);
  vec3 hit = eye + ray * (sqrt(b*b + radius*radius - dot(eye.xz, eye.xz)) - b);
  // Measure east of the diagonal between north (lounge) and east (bedroom).
  float azimuth = atan(hit.x + hit.z, hit.x - hit.z);
  float elevation = atan(hit.y, radius);
  // Give more of the image to the two principal viewing directions.
  // Compress only the sky and the street far below the sill.
  float angle = azimuth - .267;
  float height = .555 + 1.72 * elevation;
  if (height > .84) height = .84 + .155 * tanh((height-.84) / .155);
  if (height < .36) height = .36 / (2. - height / .36);
  return vec2(angle, height);
}

vec3 skyline(vec2 view, float lod) {
  float a = view.x;
  float x = a * (.145 + .102*a*a);
  // The second panorama continues past the towers at the two ends
  // of the first one. The blend falls on their dark vertical steelwork.
  float side = .5 + sign(a) * ((abs(a) - 1.39) * .42 - .49);
  float feather = mix(.01, .063, smoothstep(.83, .91, view.y));
  float seam = smoothstep(.499 - feather, .499, abs(x));
  vec3 front = textureLod(scenery, vec2(.5+x, view.y), lod).rgb;
  vec3 back = textureLod(sideView, vec2(side, view.y), lod).rgb;
  return mix(front, back, seam);
}

void main() {
  vec2 city = cityUV();
  if (daylight) {
    gl_FragColor = vec4(skyline(city, 0.), 1.);
  } else {
    vec2 uv = glass * vec2(1.55, 1.);
    vec3 drops = beads(uv, 36., 0.) + beads(uv, 17., 1.) + beads(uv, 71., .12);
    vec2 sampleUV = city + drops.xy * .105;
    vec3 col = skyline(sampleUV, 0.);
    vec3 spill = skyline(sampleUV, 5.);
    vec3 glint = vec3(.05, .105, .16) + .7 * sqrt(spill);
    float streak = rain(uv + city * .12, 84., 4.4) + rain(uv + city * .28, 126., 5.2);
    col += glint * (.17 * streak + .44 * drops.z);
    gl_FragColor = vec4(col, 1.);
  }
  #include <colorspace_fragment>
}
