/*
 * 「霧と光」のシェーダ（DESIGN.md §3.5）。
 *
 *   MARCH     : 低解像度のバッファに、霧の体積をレイマーチして積分する。
 *               出力 R = 光の筋として散乱した光量 / G = 霧の量（1 - 透過率）。どちらも平方根で格納。
 *               前フレームの結果と混ぜ（時間方向の蓄積）、少ないステップ数のざらつきを消す。
 *   COMPOSITE : 画面解像度で拡大し、紙と墨の2色に写像する。最後にディザを掛けて階調の縞を防ぐ。
 *
 * 場面：格子（連子）の天窓から、霧の立つ空間へ平行光が差している。
 * 光の筋は「格子を光の向きに投影した模様」を解析的に引くので、影のための二次レイは要らない。
 * 霧そのものの陰りだけ、光の向きに一点だけ余分に密度を見て近似する。
 */

export const VERT = /* glsl */ `#version 300 es
in vec2 aPos;
out vec2 vUv;
void main() {
  vUv = aPos * 0.5 + 0.5;
  gl_Position = vec4(aPos, 0.0, 1.0);
}`

export const MAX_STEPS = 48

export const MARCH = /* glsl */ `#version 300 es
precision highp float;
precision highp sampler3D;

in vec2 vUv;
out vec4 outColor;

uniform sampler3D uNoise;
uniform sampler2D uPrev;
uniform vec2 uRes;
uniform float uTime;
uniform float uFrame;
uniform float uBlend;
uniform float uDolly;
uniform vec2 uPointer;
uniform int uSteps;
uniform float uDither; // 8bit の蓄積バッファのとき 1

const float NOISE_SIZE = 32.0;
const vec3 LIGHT = normalize(vec3(0.60, 0.74, 0.30)); // 光源への向き（右上・やや奥）
const float CEILING = 4.0; // 格子のある高さ
const float NEAR = 1.2;
const float FAR = 11.0;
const float G = 0.42; // Henyey-Greenstein の非等方性（前方散乱）

// 3D ノイズ。格子点の乱数テクスチャを、smoothstep を掛けた座標で引く（値ノイズ）
float noise(vec3 p) {
  vec3 i = floor(p);
  vec3 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return texture(uNoise, (i + f + 0.5) / NOISE_SIZE).r;
}

float fbm(vec3 p) {
  float v = noise(p) * 0.54;
  v += noise(p * 2.03 + vec3(3.1, 1.7, 5.3)) * 0.29;
  v += noise(p * 4.11 + vec3(7.3, 2.9, 9.1)) * 0.17;
  return v;
}

vec3 drift(vec3 p) {
  // ゆるい風。右奥から左手前へ、わずかに沈む（ノイズの一目盛りを約 20 秒で渡る）
  vec3 q = p * vec3(0.42, 0.62, 0.42) + vec3(uTime * 0.085, uTime * 0.020, -uTime * 0.050);
  // 襞：時間で位相の進む正弦で座標をたわませる（周期 10〜13 秒）。霧が布のように折れて流れる
  q += 0.46 * sin(q.zxy * 1.7 + vec3(uTime * 0.62, uTime * 0.49, uTime * 0.55));
  return q;
}

float density(vec3 p) {
  float f = fbm(drift(p));
  float low = exp(-max(p.y + 1.6, 0.0) * 0.5); // 霧は低いところに溜まる
  return smoothstep(0.36, 0.74, f) * (0.30 + 0.95 * low) + 0.035;
}

// 光の向きにある霧の量（粗く、1オクターブ）
float densityToLight(vec3 p) {
  float f = noise(drift(p + LIGHT * 0.9));
  return smoothstep(0.30, 0.80, f);
}

float hash(float n) {
  return fract(sin(n * 127.1) * 43758.5453);
}

// 格子を通った光が p に届くか（0..1）。p から光源へ遡って天井面の模様を引く
float shaft(vec3 p) {
  float t = (CEILING - p.y) / LIGHT.y;
  vec2 q = p.xz + LIGHT.xz * t;
  // 薄い幕のゆらぎ：光の筋が横へたわむ。位相を高さと奥行きでずらし、上から下へ波が渡るようにする
  // （周期 10 秒と 6.5 秒の重ね合わせ。振れ幅は桟の間隔の 4 割ほど）
  q.x += 0.32 * sin(uTime * 0.628 + p.y * 0.9 + q.y * 0.35)
       + 0.13 * sin(uTime * 0.967 - p.y * 1.7 + q.y * 0.6 + 1.3);
  float soft = 0.028 + 0.022 * t; // 格子から離れるほど半影が広がる

  // 連子：奥行き方向に走る細い桟。開きは一本ごとに少しずつ違える
  const float PITCH_X = 1.1;
  float ix = floor(q.x / PITCH_X);
  float open = 0.13 + 0.20 * hash(ix);
  // 一本ごとに、ゆっくり開いたり絞られたりする（周期 17 秒前後）
  open *= 1.0 + 0.32 * sin(uTime * 0.45 + ix * 2.4);
  float dx = abs(fract(q.x / PITCH_X) - 0.5);
  float slat = smoothstep(open + soft / PITCH_X, open - soft / PITCH_X, dx);

  // 横桟：光の束を奥行きで区切る
  const float PITCH_Z = 3.4;
  float dz = abs(fract(q.y / PITCH_Z + 0.17) - 0.5);
  float rail = smoothstep(0.36 + soft / PITCH_Z, 0.36 - soft / PITCH_Z, dz);

  return slat * rail;
}

float phase(float c) {
  float g2 = G * G;
  return (1.0 - g2) / (12.566 * pow(1.0 + g2 - 2.0 * G * c, 1.5));
}

// interleaved gradient noise（フレームごとにずらす）
float ign(vec2 p) {
  return fract(52.9829189 * fract(dot(p, vec2(0.06711056, 0.00583715))));
}

void main() {
  vec2 ndc = vUv * 2.0 - 1.0;
  float aspect = uRes.x / uRes.y;
  // 縦長の画面では画角を保つため縦を基準に、横長では横が広がる
  vec3 rd = normalize(vec3(ndc.x * aspect * 0.46, ndc.y * 0.46, 1.0));
  vec3 ro = vec3(uPointer.x * 0.22, uPointer.y * 0.12, uDolly);

  float steps = float(uSteps);
  float dt = (FAR - NEAR) / steps;
  float jitter = ign(gl_FragCoord.xy + mod(uFrame, 64.0) * 5.588238);
  float t = NEAR + dt * jitter;

  float ph = phase(dot(rd, LIGHT)) * 12.566; // 等方散乱で 1 になるよう正規化
  float trans = 1.0;
  float sun = 0.0;

  for (int i = 0; i < ${MAX_STEPS}; i++) {
    if (i >= uSteps) break;
    vec3 p = ro + rd * t;
    float d = density(p);
    float a = 1.0 - exp(-d * dt * 0.34);
    float fade = smoothstep(FAR, FAR - 3.0, t) * smoothstep(NEAR, NEAR + 1.2, t);
    float lit = shaft(p) * exp(-densityToLight(p) * 1.5);
    sun += trans * a * lit * ph * fade;
    trans *= 1.0 - a * fade;
    t += dt;
  }

  // 息：光全体がゆっくり明るくなり、また翳る（周期 19 秒）
  sun *= 1.0 + 0.18 * sin(uTime * 0.39);

  vec2 cur = sqrt(clamp(vec2(sun, 1.0 - trans), 0.0, 1.0));
  vec2 prev = texture(uPrev, vUv).rg;
  vec2 next = mix(prev, cur, uBlend);
  // 8bit に丸めるときは ±0.5 階調の乱数を足す。足さないと、ゆっくりした変化が丸めで消えて絵が固まる
  next += uDither * (ign(gl_FragCoord.yx + mod(uFrame, 61.0) * 3.7) - 0.5) / 255.0;
  outColor = vec4(next, 0.0, 1.0);
}`

export const COMPOSITE = /* glsl */ `#version 300 es
precision highp float;

in vec2 vUv;
out vec4 outColor;

uniform sampler2D uTex;
uniform float uDark;
uniform float uFrame;

const vec3 PAPER = vec3(1.0);
const vec3 INK = vec3(0.047, 0.137, 0.251); // #0C2340

float hash(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}

void main() {
  vec2 v = texture(uTex, vUv).rg;
  float sun = v.r * v.r;
  float fog = v.g * v.g;

  // 紙（ライト）：光の筋だけが紙の白で、筋の外は霧の濃さに応じた淡い墨の陰になる。
  // 白より明るくはできないので、陰の側を持ち上げて筋を見せる（陰は墨 12% まで）
  float lit = smoothstep(0.0, 0.15, sun);
  float shade = mix(0.42, 1.0, clamp(fog * 1.4, 0.0, 1.0));
  vec3 light = mix(PAPER, INK, (1.0 - lit) * shade * 0.12);

  // 墨（ダーク）：光の筋が霧を照らす。光はごくわずかに暖かい白
  vec3 dark = INK + vec3(0.80, 0.86, 0.94) * sun * 0.78 + vec3(0.30, 0.42, 0.60) * fog * 0.035;

  vec3 col = mix(light, dark, uDark);

  // 三角分布のディザ（±1 階調）。淡い階調の縞を防ぐ
  float n = hash(gl_FragCoord.xy + mod(uFrame, 8.0) * 17.0) + hash(gl_FragCoord.yx + 71.3) - 1.0;
  outColor = vec4(col + n / 255.0, 1.0);
}`
