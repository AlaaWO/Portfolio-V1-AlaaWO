const HEAD = `#version 300 es
precision highp float;
precision highp int;
precision highp sampler2D;
precision highp usampler2D;
const float PI = 3.14159265358979;
const float TAU = 6.28318530717959;
`;
const QUAD = `#version 300 es
void main() {
  vec2 p = vec2(gl_VertexID == 1 ? 3.0 : -1.0, gl_VertexID == 2 ? 3.0 : -1.0);
  gl_Position = vec4(p, 0.0, 1.0);
}`;
const TRACE = HEAD + `
uniform vec2 uCentre;
uniform float uPx;
uniform vec2 uRoll;
uniform vec2 uTilt;
uniform float uDepth;
uniform int uPass;
out uvec4 o;

const float FAR = 70.0;

vec2 slopeOf(vec2 s) { return vec2(s.y, 1.5 * s.x * s.x - s.x); }
vec2 rk(vec2 s, float h) {
  vec2 a = slopeOf(s);
  vec2 b = slopeOf(s + 0.5 * h * a);
  vec2 c = slopeOf(s + 0.5 * h * b);
  vec2 d = slopeOf(s + h * c);
  return s + h / 6.0 * (a + 2.0 * b + 2.0 * c + d);
}

void main() {
  vec2 p = (gl_FragCoord.xy - uCentre) / uPx;
  p = vec2(uRoll.x * p.x + uRoll.y * p.y, uRoll.x * p.y - uRoll.y * p.x);
  float b = max(length(p), 1e-3);
  vec2 a = p / b;
  vec3 e1 = vec3(0.0, -uTilt.x, uTilt.y);
  vec3 e2 = a.x * vec3(1.0, 0.0, 0.0) + a.y * vec3(0.0, uTilt.y, uTilt.x);
  float first = atan(e1.z, -e2.z);
  if (first < 0.0) first += PI;

  float u0 = 1.0 / FAR;
  vec2 s = vec2(u0, sqrt(max(1.0 / (b * b) - u0 * u0 + u0 * u0 * u0, 0.0)));
  float ph = 0.0;
  int n = 0;
  bool eaten = false;
  float away = PI;
  vec2 hit[3];
  hit[0] = hit[1] = hit[2] = vec2(1e4);
  vec2 lean = vec2(0.0);
  const float H = 0.032;
  for (int i = 0; i < 420; i++) {
    float goal = first + float(n) * PI;
    if (n < 3 && ph + H >= goal) {
      vec2 c = rk(s, goal - ph);
      if (c.x > 0.01 && c.x < 1.0) {
        float r = 1.0 / c.x, cs = cos(goal), sn = sin(goal);
        vec3 out1 = cs * e1 + sn * e2, side = cs * e2 - sn * e1;
        hit[n] = (r * out1).xy * vec2(1.0, 1.0 / uDepth);
        if (n == 0) {
          vec3 way = -c.y / (c.x * c.x) * out1 + r * side;
          float z = abs(way.z) < 1e-4 ? 1e-4 : way.z;
          lean = clamp(way.xy / z * vec2(1.0, 1.0 / uDepth), -24.0, 24.0);
        }
      }
      n++;
    }
    vec2 was = s;
    s = rk(s, H);
    ph += H;
    if (s.x >= 1.0) { eaten = true; break; }
    if (s.x <= 0.0) { away = ph - H * (s.x / (s.x - was.x)); break; }
  }
  if (uPass == 0) {
    o = uvec4(floatBitsToUint(hit[0].x), floatBitsToUint(hit[0].y), packHalf2x16(lean), eaten ? 1u : 0u);
  } else {

    vec2 q = eaten ? vec2(1e6) : a * (b * 0.0165 + 0.42 * (sin(away) / max(1.0 - cos(away), 1e-3) + 0.5 * b / FAR));
    o = uvec4(packHalf2x16(clamp(hit[1], -6e4, 6e4)), packHalf2x16(clamp(hit[2], -6e4, 6e4)), floatBitsToUint(q.x), floatBitsToUint(q.y));
  }
}`;
const HASH = `
uint mixBits(uint x) { x ^= x >> 16; x *= 0x7feb352du; x ^= x >> 15; x *= 0x846ca68bu; x ^= x >> 16; return x; }
uint seedOf(ivec2 c, int k) { return mixBits(uint(c.x) + mixBits(uint(c.y) + mixBits(uint(k) + 0x9e3779b9u))); }
float unit(uint h) { return float(h >> 8) / 16777216.0; }
`;
const SKY = HEAD + HASH + `
uniform usampler2D uA;
uniform usampler2D uB;
uniform vec3 uStar;
uniform float uShare;
uniform float uPx;
out vec4 o;

vec4 field(vec2 q, float cells, float chance, float power, int k) {
  vec2 g = q * cells;
  vec2 fx = dFdx(g), fy = dFdy(g);
  float foot = sqrt(max(dot(fx, fx), dot(fy, fy)));
  ivec2 c = ivec2(floor(g));
  vec4 sum = vec4(0.0);
  for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) {
    ivec2 at = c + ivec2(i, j);
    uint h = seedOf(at, k);
    if (unit(h) > chance) continue;
    uint h2 = mixBits(h + 1u), h3 = mixBits(h + 2u), h4 = mixBits(h + 3u), h5 = mixBits(h + 4u);
    vec2 d = g - (vec2(at) + 0.15 + 0.7 * vec2(unit(h2), unit(h3)));

    float det = fx.x * fy.y - fx.y * fy.x;
    vec2 px = abs(det) < 1e-12 ? vec2(99.0) : vec2(d.x * fy.y - d.y * fy.x, fx.x * d.y - fx.y * d.x) / det;
    float mag = pow(unit(h4), power);
    float size = max(0.6, uShare * (0.26 + 0.42 * mag));
    float l = (0.14 + 1.9 * mag) * exp(-dot(px, px) / (size * size));
    float warm = unit(h5);
    vec3 tint = mix(vec3(1.0, 0.82, 0.66), vec3(0.72, 0.8, 1.0), smoothstep(0.25, 0.75, warm));
    sum += vec4(mix(vec3(1.0), tint, 0.7) * l, l * unit(mixBits(h + 5u)));
  }
  float even = cells * 0.0165 / uPx;
  return sum * smoothstep(0.7, 0.25, foot) * clamp(pow(even * even / max(abs(fx.x * fy.y - fx.y * fy.x), 1e-9), 0.6), 0.0, 1.0);
}

void main() {
  ivec2 at = ivec2(gl_FragCoord.xy);
  uvec4 a = texelFetch(uA, at, 0);
  uvec4 b = texelFetch(uB, at, 0);
  vec2 q = vec2(uintBitsToFloat(b.z), uintBitsToFloat(b.w));

  float near = uPx / uShare / 40.0;
  vec4 s = field(q, 60.0 * near, 0.09, 3.5, 1) * 0.85 + field(q, 170.0 * near, 0.11, 5.0, 2) * 0.42 + field(q + 0.37, 400.0 * near, 0.13, 3.0, 3) * 0.2;
  if (a.w == 1u || abs(q.x) > 50.0) { o = vec4(0.0); return; }
  float l = max(max(s.r, s.g), s.b);
  o = vec4(sqrt(clamp(s.rgb * uStar, 0.0, 1.0)), l > 0.0 ? clamp(s.a / max(l, 1e-4), 0.0, 1.0) : 0.0);
}`;
const STROKE = HEAD + HASH + `
uniform int uKind;
uniform vec2 uSize;
out float vAcross;
out float vAlong;
flat out float vAmp;
flat out float vSeed;
const int BITS = 24;

float bend(float u, float v) {
  float a = 0.0080 * sin(TAU * (2.0 * u + 2.0 * v + 0.31)) + 0.0065 * sin(TAU * (3.0 * u - 4.0 * v + 0.12));
  a += 0.0042 * sin(TAU * (7.0 * u + 6.0 * v + 0.77)) + 0.0026 * sin(TAU * (13.0 * u - 11.0 * v + 0.45));
  return a + 0.0013 * sin(TAU * (29.0 * u + 17.0 * v + 0.6));
}
void main() {
  int id = gl_InstanceID / 6, copy = gl_InstanceID % 6;
  uint h = seedOf(ivec2(id, uKind), 77);
  float r[8];
  for (int i = 0; i < 8; i++) { h = mixBits(h + 0x9e3779b9u); r[i] = unit(h); }
  float len, sig, amp, slant = (r[4] - 0.5) * 0.05;
  if (uKind == 0) { len = mix(0.18, 0.7, r[2] * r[2]); sig = mix(0.0013, 0.0052, r[3] * r[3]); amp = 0.10 + 0.9 * pow(r[5], 5.0); }
  else if (uKind == 1) { len = mix(0.4, 0.9, r[2]); sig = mix(0.006, 0.018, r[3]); amp = 0.05 + 0.16 * r[5]; }
  else if (uKind == 2) { len = mix(0.045, 0.22, r[2] * r[2]); sig = mix(0.0009, 0.0026, r[3] * r[3]); amp = 0.12 + 0.88 * pow(r[5], 3.0); slant = (r[4] - 0.5) * 0.16; }
  else if (uKind == 3) { len = mix(0.005, 0.018, r[2]); sig = mix(0.0011, 0.0023, r[3]); amp = 0.25 + 0.75 * r[5] * r[5]; }
  else { len = mix(0.12, 0.42, r[2]); sig = mix(0.0012, 0.0066, r[3] * r[3]); amp = 0.08 + 0.8 * pow(r[5], 4.0); slant = -mix(0.18, 0.62, r[4]); }
  float t = float(gl_VertexID >> 1) / float(BITS);
  float side = float(gl_VertexID & 1) * 2.0 - 1.0;
  float u = r[0] + t * len;
  float v = r[1] + slant * t * len * (uKind == 4 ? mix(1.0, 0.25 + 1.5 * r[6], t) : 1.0);
  v += bend(u, r[1]) + 0.0016 * sin(TAU * (r[6] + t * (1.0 + 3.0 * r[7])));
  float wide = max(sig, 0.7 / uSize.y) * 2.6;
  vec2 at = vec2(u, v + side * wide) + vec2(float(copy % 2) - 1.0, float(copy / 2) - 1.0);
  vAcross = side * 2.6;
  vAlong = t;
  vAmp = amp * min(1.0, sig * uSize.y / 0.7);
  vSeed = r[7];
  gl_Position = vec4(at * 2.0 - 1.0, 0.0, 1.0);
}`;
const INK = HEAD + `
uniform int uKind;
in float vAcross;
in float vAlong;
flat in float vAmp;
flat in float vSeed;
out vec4 o;
void main() {
  float a = vAmp * exp(-0.5 * vAcross * vAcross) * smoothstep(0.0, 0.22, vAlong) * smoothstep(1.0, 0.5, vAlong);

  a *= 0.55 + 0.45 * sin(TAU * (vSeed * 9.0 + vAlong * (2.0 + 7.0 * vSeed))) * sin(TAU * (vSeed * 5.0 + vAlong * 3.1));
  o = uKind < 2 ? vec4(a, 0.0, 0.0, 0.0) : uKind == 2 ? vec4(0.0, a, 0.0, 0.0) : uKind == 3 ? vec4(0.0, 0.0, a, 0.0) : vec4(0.0, 0.0, 0.0, a);
}`;
const BAKE = HEAD + HASH + `
uniform vec2 uSize;
out vec4 o;
vec2 grad(ivec2 c, ivec2 per, int k) {
  c = ivec2(((c.x % per.x) + per.x) % per.x, ((c.y % per.y) + per.y) % per.y);
  float a = unit(seedOf(c, k)) * TAU;
  return vec2(cos(a), sin(a));
}
float noise(vec2 p, ivec2 per, int k) {
  vec2 g = p * vec2(per);
  ivec2 c = ivec2(floor(g));
  vec2 f = fract(g), w = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
  float a = dot(grad(c, per, k), f);
  float b = dot(grad(c + ivec2(1, 0), per, k), f - vec2(1.0, 0.0));
  float d = dot(grad(c + ivec2(0, 1), per, k), f - vec2(0.0, 1.0));
  float e = dot(grad(c + ivec2(1, 1), per, k), f - vec2(1.0, 1.0));
  return mix(mix(a, b, w.x), mix(d, e, w.x), w.y) * 1.5;
}
void main() {
  vec2 p = gl_FragCoord.xy / uSize;
  vec2 q = p + vec2(0.05 * noise(p, ivec2(3, 4), 60), 0.03 * noise(p, ivec2(4, 5), 61));
  float big = noise(q, ivec2(3, 8), 20) + 0.7 * noise(q, ivec2(7, 17), 21) + 0.45 * noise(q, ivec2(15, 33), 22);
  float lane = noise(q, ivec2(3, 22), 30) + 0.8 * noise(q, ivec2(5, 46), 31) + 0.6 * noise(q, ivec2(9, 90), 32);
  float fine = noise(q, ivec2(18, 40), 40) + 0.7 * noise(q, ivec2(37, 80), 41) + 0.5 * noise(q, ivec2(70, 120), 42);
  o = vec4(0.5 + 0.34 * big, 0.5 + 0.34 * lane, 0.5 + 0.34 * fine, 1.0);
}`;
const SHADE = HEAD + `
uniform usampler2D uA;
uniform sampler2D uSky;
uniform sampler2D uGas;
uniform sampler2D uCloud;
uniform sampler2D uRamp;
uniform sampler2D uMix;
uniform sampler2D uSpin;
uniform vec4 uRampAt;
uniform float uMoment;
uniform float uRing;
uniform float uThick;
uniform float uInner;
uniform vec3 uLines;
uniform vec4 uHow;
uniform vec3 uSparkInk;
uniform vec3 uSpace;
uniform vec3 uHaze;
uniform vec3 uWarm;
uniform vec2 uStars;
uniform vec3 uCentre;
uniform vec3 uRim;
uniform vec2 uUp;
uniform float uSlant;
out vec4 o;

const float FOLD = 0.5;
const float STEP = 0.24;

void sheet(vec2 P, vec2 gx, vec2 gy, float share, float shift, float front, float black, inout vec3 col) {
  float R = length(P);
  if (R > uRampAt.w || R < 1.2) return;
  vec2 er = P / R, et = vec2(-er.y, er.x);
  vec2 dl = vec2(dot(gx, er), dot(gy, er)) / R;
  vec2 dt = vec2(dot(gx, et), dot(gy, et)) / (R * TAU);
  float lr = log(R), th = atan(P.y, P.x), q = R / uRing;

  float at = (lr - uRampAt.x) * uRampAt.y;
  float lod = min(log2(max(length(dl) * uRampAt.y * uRampAt.z, 1.0)), 5.0);
  vec4 ramp = textureLod(uRamp, vec2(at, 0.5), lod);
  vec4 mixd = textureLod(uMix, vec2(at, 0.5), lod);
  if (ramp.a < 1e-4) return;

  float path = lr + 0.022 * sin(2.0 * th + 3.1 * lr + 0.8) + 0.012 * sin(5.0 * th - 6.0 * lr + 2.0) + 0.006 * sin(11.0 * th + 9.0 * lr);
  float ringNo = path / STEP + shift;
  float base = floor(ringNo), part = ringNo - base;
  float w1 = smoothstep(0.12, 0.88, part), w0 = 1.0 - w1;
  float tight = max(1.0, 0.055 * length(dl) * FOLD / max(length(dt) * 3.0, 1e-7));

  vec4 gas = vec4(0.0);
  vec3 cloud = vec3(0.0);
  for (int i = 0; i < 2; i++) {
    float w = i == 0 ? w0 : w1;
    if (w < 0.004) continue;
    vec4 spin = texelFetch(uSpin, ivec2(int(base) + i, 0), 0);
    float u = th / TAU * spin.x - spin.y * uMoment + spin.z;
    vec2 uv = vec2(u, path * FOLD + spin.w);
    vec2 ga = vec2(dt.x * spin.x * tight, dl.x * FOLD), gb = vec2(dt.y * spin.x * tight, dl.y * FOLD);
    gas += w * textureGrad(uGas, uv, ga, gb);

    cloud += w * textureGrad(uCloud, uv + vec2(0.37 - (spin.y > 0.0 ? uMoment : 0.0), 0.11), ga, gb).rgb;
  }
  cloud = (cloud - 0.5) * inversesqrt(w0 * w0 + w1 * w1);

  float puff = exp(uHow.y * (2.1 * cloud.r + 2.2 * cloud.g + 0.6 * cloud.b) - 0.3);
  float fire = uHow.x * (2.7 * gas.r + 5.6 * gas.g);
  float hot = (q - 1.0) / 0.024;
  float warm = 0.10 + 0.62 * fire + 0.42 * fire * fire + 0.8 * exp(-hot * hot);
  float thread = uHow.w * 3.4 * gas.a + uHow.x * (3.0 * gas.r + 1.4 * gas.g);

  float ends = er.x * er.x;
  vec3 g = vec3(path - uLines.x, path - uLines.y, path - uLines.z) / vec3(0.026, 0.034, 0.042);
  float lines = 1.5 * exp(-g.x * g.x) + 1.15 * exp(-g.y * g.y) + 0.8 * exp(-g.z * g.z);
  float veil = 0.05 + 0.10 * thread + 0.40 * thread * thread + 0.62 * lines * (0.3 + 0.8 * thread) * (1.0 - 0.85 * ends);
  float dust = 0.10 + uHow.w * 7.5 * gas.a + uHow.x * (0.9 * gas.r + 2.2 * gas.g);

  dust *= exp(uHow.y * 3.2 * cloud.r - 0.5) * (front > 0.0 ? mix(0.45, 4.4, front) : 0.45);
  float form = mixd.x * veil + mixd.y * warm + mixd.z * dust;
  float l = form * puff;

  float mid = smoothstep(-0.72, -0.96, er.y);
  float dim = front < 0.0 ? mix(2.3, 1.15, smoothstep(0.7, 0.86, q))
    : mix(1.0, mix(1.0, mix(0.75, 0.2, mid), smoothstep(1.01, 1.16, q)), front) * mix(1.0, smoothstep(0.8, 0.97, q), black);

  float hem = smoothstep(uInner * 0.88, uInner * 1.16, R * mix(1.0, 1.42, er.x * er.x));
  dim *= hem * mix(1.0, mix(1.0, 0.5, smoothstep(1.04, 1.25, q)), er.x * er.x);
  vec3 light = ramp.rgb * l * dim;
  light += uSparkInk * uHow.z * gas.b * mixd.w * (0.1 + 0.8 * puff * puff) * smoothstep(0.02, 0.16, gas.r + 1.5 * gas.g) * 2.6;

  light += uWarm * 0.8 * black * smoothstep(1.0, 1.3, q) * (1.0 - smoothstep(0.5, 0.95, R / uRampAt.w));

  light *= 1.0 - 0.9 * black * smoothstep(1.2, 1.9, q);
  float cover = 1.0 - exp(-ramp.a * (0.35 + 0.65 * min(l, 3.0)) * share * hem);
  col = col * (1.0 - cover) + light * share;
}

void main() {
  ivec2 at = ivec2(gl_FragCoord.xy);
  uvec4 a = texelFetch(uA, at, 0);
  vec4 sky = texelFetch(uSky, at, 0);
  float tw = 1.0 - uStars.y * (0.5 + 0.5 * sin(TAU * (uMoment * floor(5.0 + 15.0 * sky.a) + sky.a * 7.0)));
  bool eaten = a.w == 1u;
  vec2 scr = (gl_FragCoord.xy - uCentre.xy) / (uCentre.z * 2.598);
  vec2 side = vec2(uUp.y, -uUp.x);
  vec2 lie = vec2(dot(scr, side), dot(scr, uUp));
  float r0 = length(scr);
  vec3 col = eaten ? vec3(0.0) : uSpace + sky.rgb * sky.rgb * uStars.x * tw;

  float hz = length(lie * vec2(0.62, 1.0));
  if (!eaten) col += uHaze * (0.9 * exp(-hz * hz / 5.5) + 0.42 * exp(-hz * hz / 30.0));

  vec2 P1 = vec2(uintBitsToFloat(a.x), uintBitsToFloat(a.y));
  vec2 lean = unpackHalf2x16(a.z);

  if (!eaten) col += uWarm * exp(-pow((hz - 1.05) / 0.62, 2.0)) * smoothstep(0.5, 0.95, length(P1) / uInner);
  vec2 x1 = dFdx(P1), y1 = dFdy(P1);

  float grip = uInner * 1.12;
  vec2 U = -normalize(vec2(lie.x * uSlant, lie.y) + vec2(0.0, 1e-5)) * grip * exp(max(log(uRing / grip), 0.3) * (r0 - 1.0) / 0.24);
  vec2 x2 = dFdx(U), y2 = dFdy(U);
  float past = smoothstep(1.03, 1.3, length(P1) / uRing) * smoothstep(0.0, -0.12, lie.y);
  if (!eaten && past > 0.0 && r0 < 1.9) sheet(U, x2, y2, 0.75 * past, 0.0, -1.0, 0.0, col);

  if (abs(P1.x) < 100.0) {
    float R = length(P1);
    float front = smoothstep(0.0, -0.55, P1.y / max(R, 1e-3));
    float black = 1.0 - smoothstep(0.985, 1.03, r0);
    float h = uThick * 0.05 * R;
    sheet(P1 - lean * h, x1, y1, 0.22, 0.5, front, black, col);
    sheet(P1, x1, y1, 0.86, 0.0, front, black, col);
  }

  float fat = max(0.026, 0.8 / uCentre.z);
  float rim = (r0 * 2.598 - 2.625) / fat;
  float turn = atan(lie.y, lie.x);
  float flare = exp(-pow((turn + 0.02) / 0.30, 2.0));
  float flare2 = exp(-pow((abs(turn) - 3.10) / 0.26, 2.0));
  float over = smoothstep(-0.36, -0.06, lie.y) * (0.42 + 3.2 * flare + 0.9 * flare2) + 0.3 * past;
  col += uRim * over * (exp(-rim * rim) * 0.024 / fat + (0.08 + 0.34 * flare + 0.2 * flare2) * exp(-max(rim, 0.0) * fat / (0.08 + 0.10 * flare)) * step(0.0, rim));
  o = vec4(min(col, vec3(40.0)), 1.0);
}`;
const DOWN = HEAD + `
uniform sampler2D uTex;
uniform vec2 uTexel;
out vec4 o;
void main() {
  vec2 uv = gl_FragCoord.xy * uTexel * 2.0;
  vec3 c = texture(uTex, uv).rgb * 4.0;
  c += texture(uTex, uv + uTexel * vec2(-1.0, -1.0)).rgb + texture(uTex, uv + uTexel * vec2(1.0, -1.0)).rgb;
  c += texture(uTex, uv + uTexel * vec2(-1.0, 1.0)).rgb + texture(uTex, uv + uTexel * vec2(1.0, 1.0)).rgb;
  o = vec4(c / 8.0, 1.0);
}`;
const UP = HEAD + `
uniform sampler2D uTex;
uniform sampler2D uSame;
uniform vec2 uTexel;
uniform vec2 uOut;
uniform float uWide;
out vec4 o;
void main() {
  vec2 uv = gl_FragCoord.xy / uOut;
  vec3 c = vec3(0.0);
  c += texture(uTex, uv + uTexel * vec2(-1.0, 0.0)).rgb + texture(uTex, uv + uTexel * vec2(1.0, 0.0)).rgb;
  c += texture(uTex, uv + uTexel * vec2(0.0, -1.0)).rgb + texture(uTex, uv + uTexel * vec2(0.0, 1.0)).rgb;
  c *= 2.0;
  c += texture(uTex, uv + uTexel * vec2(-0.7, -0.7)).rgb + texture(uTex, uv + uTexel * vec2(0.7, -0.7)).rgb;
  c += texture(uTex, uv + uTexel * vec2(-0.7, 0.7)).rgb + texture(uTex, uv + uTexel * vec2(0.7, 0.7)).rgb;
  o = vec4(mix(texture(uSame, uv).rgb, c / 12.0, uWide), 1.0);
}`;
const FINISH = HEAD + HASH + `
uniform sampler2D uTex;
uniform sampler2D uGlow;
uniform vec2 uOut;
uniform float uGlowBy;
uniform float uBright;
out vec4 o;
void main() {
  vec2 uv = gl_FragCoord.xy / uOut;
  vec3 c = texture(uTex, uv).rgb + texture(uGlow, uv).rgb * uGlowBy;
  c = 1.0 - exp(-max(c * uBright - 0.0022, 0.0));
  c = mix(c * 12.92, 1.055 * pow(max(c, 1e-6), vec3(1.0 / 2.4)) - 0.055, step(0.0031308, c));
  float n = unit(seedOf(ivec2(gl_FragCoord.xy), 9)) + unit(seedOf(ivec2(gl_FragCoord.xy), 8)) - 1.0;
  o = vec4(c + n * 1.4 / 255.0, 1.0);
}`;
export {
  BAKE,
  DOWN,
  FINISH,
  INK,
  QUAD,
  SHADE,
  SKY,
  STROKE,
  TRACE,
  UP
};
