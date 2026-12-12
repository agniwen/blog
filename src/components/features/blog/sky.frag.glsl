precision highp float;

uniform vec2 resolution;
uniform vec3 trail[TRAIL_POINTS];
uniform int count;
uniform float time;
out vec4 color;

const int bayer[16] = int[16](
   0,  8,  2, 10,
  12,  4, 14,  6,
   3, 11,  1,  9,
  15,  7, 13,  5
);

float hash(vec2 p) {
  vec3 q = fract(p.xyx * vec3(.1031, .1030, .0973));
  q += dot(q, q.yzx + 33.33);
  return fract((q.x + q.y) * q.z);
}

float field(vec2 p) {
  vec2 cell = floor(p);
  vec2 f = smoothstep(0., 1., fract(p));
  return mix(mix(hash(cell), hash(cell + vec2(1, 0)), f.x),
             mix(hash(cell + vec2(0, 1)), hash(cell + 1.), f.x), f.y);
}

// Rotate successive layers so their edges never line up with the dot grid.
float billows(vec2 p) {
  float value = 0.;
  float weight = .51;
  for (int i = 0; i < 5; i++) {
    value += weight * field(p);
    p = mat2(1.64, 1.23, -1.23, 1.64) * p + vec2(2.7, 9.1);
    weight *= .52;
  }
  return value;
}

// Bend the stroke with the same moving noise as the cloud edges.
vec3 breeze(vec2 p, vec2 q, float haze) {
  if (count == 0) return vec3(0.);
  vec2 eddies = vec2(field(q * 4.1), field(q * 6.3 + 7.2)) - .5;
  p += eddies * .12 + vec2(.06, -.13) * (haze - .5);
  float strength = 0.;
  vec3 previous = vec3(0.);
  for (int i = 0; i < count; i++) {
    float age = (time - trail[i].z) / TRAIL_SECONDS;
    vec3 samplePoint = vec3(trail[i].xy + vec2(.05, .018) * age, age);
    // Join fast strokes, without drawing a line across separate gestures.
    vec3 segment = previous - samplePoint;
    previous = samplePoint;
    float span = dot(segment.xy, segment.xy);
    if (i > 0 && segment.z > -.22 && span > .00001 && span < .64) {
      float t = clamp(dot(p - samplePoint.xy, segment.xy) / span, 0., 1.);
      samplePoint += t * segment;
    }
    vec2 d = (p - samplePoint.xy) * vec2(.92, 1.32);
    age = samplePoint.z;
    float radius = .18 + .06 * age + .08 * eddies.x;
    float falloff = 1. - smoothstep(0., radius, length(d));
    strength = max(strength, falloff * (1. - smoothstep(0., 1., age)));
  }
  return vec3(eddies * .24 + vec2(.08, .055), strength);
}

void main() {
  vec2 p = (gl_FragCoord.xy - .5 * resolution) / resolution.y;
  float haze = billows(p * vec2(1.2, 4.) - vec2(time * .023, 0.) + 3.7);
  vec2 q = p * vec2(1.8, 2.5) - vec2(time * .070, 0.) + vec2(2.3, .75);
  q.y += .56 * haze;
  vec3 wake = breeze(p, q, haze);
  q -= wake.xy * wake.z;
  float mass = billows(q);
  float depth = mass - p.y * .37 - .16 * wake.z;
  float cloud = smoothstep(.42, .55, depth);
  float shade = smoothstep(.51, .83, depth) * (.9 - .64 * haze);
  float light = mix(.07 + .48 * smoothstep(.38, .75, haze), .99 - shade, cloud);

  // The paper dots stay fixed as the sky moves underneath them.
  ivec2 cell = ivec2(gl_FragCoord.xy) % 4;
  float threshold = (float(bayer[cell.y * 4 + cell.x]) + .5) / 16.;
  float alpha = mix(light, smoothstep(threshold - .045, threshold + .045, light), .84);
  color = vec4(vec3(254., 254., 251.) / 255. * alpha, alpha);
}
