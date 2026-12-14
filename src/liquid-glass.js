// SPDX-License-Identifier: MIT
/*! Liquid Glass runtime · MIT License · Copyright (c) 2026 CleverEAde Tangarife Zäch
 *  Dependency-free WebGL2 glass: Snell refraction, Schlick Fresnel, dispersion from the Abbe number,
 *  prism from the entry edge, merging shapes (smooth-min with height-field normals), effects.
 *
 *  LiquidGlass.create(canvas)            -> renderer { setBackground(src), render(shapes, params, dpr), destroy() } or null
 *  LiquidGlass.mount(canvas, options)    -> { update({ shapes, params, background }), redraw(), refreshBackground(), destroy() } or null
 *  LiquidGlass.cssFallback(params, shape)-> CSS declarations for browsers without WebGL2
 *  LiquidGlass.DEFAULTS                   all parameters with their default values
 *  shapes: [{ x, y (centre, CSS px), w, h (CSS px), shape: 'rect' | 'pill' | 'circle' | 'squircle', radius (px), rotation (deg) }]
 */
(function (global) {
  'use strict';
  function factory() {
    var FRAG = `#version 300 es
precision highp float;
uniform sampler2D uBg;
uniform vec2 uRes; uniform float uDpr; uniform int uCount;
uniform vec4 uS[4]; uniform vec4 uP[4];
uniform float uMerge;
uniform vec4 uProf;   // profile, bezel px, thickness px, gap px
uniform vec4 uMat;    // n_d, Abbe V_d, dispersion boost, samples
uniform vec4 uPrism;  // origin (0 entry, 1 rim, 2 uniform), run px, growth 0..1, wedge rad
uniform vec4 uLight;  // angle rad, elevation rad, specular, hardness
uniform vec4 uLight2; // rim, fresnel, back light, 0
uniform vec4 uLook;   // frost px, saturation, brightness, dimming
uniform vec4 uTint;   // rgb, strength
uniform vec4 uShad;   // opacity, softness px, caustic, 0
uniform vec4 uSurf;   // wave, grain, time s, 0
uniform vec4 uFrame;  // first shape: centre x, y (device px), rotation rad, 0. Effects rotate with the glass.
uniform vec4 uTiles;  // size px, gap px, bulge, shape (0 square, 1 round)
uniform vec4 uFlute;  // strength, period px, angle rad, profile (0 round, 1 sharp)
uniform vec4 uFx;     // pixel size px, scratches, lines per cluster, cluster count
uniform vec4 uScr;    // scratch direction spread, end fade, blur px, 0
uniform vec4 uFog;    // fog, patchiness, 0, 0
uniform vec4 uDrops;  // strength, size px, density, clustering
out vec4 outColor;

mat2 rot(float a){ float c = cos(a), s = sin(a); return mat2(c, s, -s, c); }
float hash12(vec2 p){ vec3 p3 = fract(vec3(p.xyx) * 0.1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }
vec2 hash22(vec2 p){ vec3 p3 = fract(vec3(p.xyx) * vec3(0.1031, 0.1030, 0.0973)); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.xx + p3.yz) * p3.zy); }
float noise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash12(i), hash12(i + vec2(1.0, 0.0)), f.x), mix(hash12(i + vec2(0.0, 1.0)), hash12(i + 1.0), f.x), f.y); }
float sdRB(vec2 q, vec2 b, float r){ vec2 d = abs(q) - b + r; return length(max(d, 0.0)) + min(max(d.x, d.y), 0.0) - r; }
float sdSuper(vec2 q, vec2 b, float n){ vec2 a = abs(q) / b; float k = pow(pow(a.x, n) + pow(a.y, n), 1.0 / n); return (k - 1.0) * min(b.x, b.y); }
// smooth minimum: shapes flow into one continuous field
float smin(float a, float b, float k){ if (k <= 0.0) return min(a, b); float h = max(k - abs(a - b), 0.0) / k; return min(a, b) - h * h * k * 0.25; }
float field(vec2 p){
  float d = 1e5;
  for (int i = 0; i < 4; i++) {
    if (i >= uCount) break;
    vec2 q = rot(-uP[i].y) * (p - uS[i].xy);           // rotation happens in SDF space, light stays in world space
    vec2 b = uS[i].zw;
    float di = uP[i].z > 0.5 ? sdSuper(q, b, uP[i].z) : sdRB(q, b, min(uP[i].x, min(b.x, b.y)));
    d = smin(d, di, uMerge);
  }
  return d;
}
float prof(float u){ int t = int(uProf.x + 0.5); float v = 1.0 - u;
  if (t == 0) return sqrt(max(1.0 - v * v, 0.0));                 // circular arc
  if (t == 1) return pow(max(1.0 - v * v * v * v, 0.0), 0.25);     // squircle
  if (t == 2) return u;                                            // bevel
  return 1.0 - v * v; }                                            // dome
float bezel(){ return uProf.x > 2.5 ? uProf.y * 3.0 : uProf.y; }
float height(float t){ return uProf.z * prof(clamp(t / max(bezel(), 0.5), 0.0, 1.0)); }
vec2 pix(vec2 sp){ if (uFx.x < 0.5) return sp; float s = uFx.x * uDpr; return (floor(sp / s) + 0.5) * s; }
vec3 bgs(vec2 pp, float r){
  pp = pix(pp);
  if (r < 0.75) return texture(uBg, pp / uRes).rgb;
  float lod = log2(r * 0.6 + 1.0); vec3 s = vec3(0.0);
  for (int k = 0; k < 7; k++) { float a = float(k) * 2.39996; float rr = r * sqrt((float(k) + 0.5) / 7.0);
    s += textureLod(uBg, (pp + vec2(cos(a), sin(a)) * rr) / uRes, lod).rgb; }
  return s / 7.0;
}
vec3 spec(float t){ float r = smoothstep(0.42, 0.78, t) + 0.45 * (1.0 - smoothstep(0.0, 0.16, t));
  return vec3(r, exp(-pow((t - 0.52) / 0.2, 2.0)), exp(-pow((t - 0.14) / 0.18, 2.0))); }
// Snell at the curved top, through the glass, Snell at the flat bottom, then across the air gap
vec2 shift(vec3 n, float ior, float h){
  vec3 r1 = refract(vec3(0.0, 0.0, -1.0), n, 1.0 / ior);
  if (dot(r1, r1) < 1e-6) return vec2(0.0);
  vec2 o = r1.xy / max(-r1.z, 0.2) * h;
  vec3 r2 = refract(r1, vec3(0.0, 0.0, 1.0), ior);
  if (dot(r2, r2) > 1e-6) o += r2.xy / max(-r2.z, 0.2) * uProf.w;
  return o;
}

// Effects work through the surface normal: every tile, flute and drop is a small lens that refracts by Snell.
vec2 gTilt; vec2 gOff; float gShade; float gLight;
// Drops on a cell grid, three size layers. dropCap: the cap of one cell (centre px, base radius px, outer bound px),
// or zero radius when the cell is empty. dropAlive: false when the cap would overlap a bigger or earlier cap. Then
// the two would have coalesced, and the one that is left holds the water: drops never lie on top of each other.
float dropScale(int L){ return max(uDrops.y * uDpr * (L == 0 ? 1.0 : (L == 1 ? 0.52 : 0.26)), 3.0); }
vec4 dropCap(vec2 cid, int L){
  float fl = float(L), big = L == 0 ? 1.0 : (L == 1 ? 0.4 : 0.0), s = dropScale(L);
  float cl = noise(cid * s / (uDrops.y * uDpr * 3.2) + fl * 5.3);
  float prob = uDrops.z * (L == 0 ? 0.45 : (L == 1 ? 0.6 : 0.5)) * mix(1.0, 0.05 + 1.9 * smoothstep(0.38, 0.75, cl), uDrops.w);
  if (hash12(cid * 1.37 + fl * 11.0) > prob) return vec4(0.0);
  vec2 h = hash22(cid + fl * 31.7);
  float rb = s * (0.2 + 0.2 * h.y);
  return vec4((cid + 0.5 + (h - 0.5) * 0.5) * s, rb, rb * (1.0 + big * (0.65 * h.x + 0.32)));
}
bool dropAlive(vec2 cid, int L, vec4 c){
  float pr = hash12(cid * 2.71 + float(L) * 7.0);
  for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) {
    if (i == 0 && j == 0) continue;
    vec2 nid = cid + vec2(float(i), float(j));
    vec4 n = dropCap(nid, L);
    if (n.z > 0.0 && hash12(nid * 2.71 + float(L) * 7.0) > pr && length(n.xy - c.xy) < (n.w + c.w) * 1.12) return false;
  }
  for (int B = 0; B < 2; B++) {
    if (B >= L) break;
    vec2 bid = floor(c.xy / dropScale(B));
    for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) {
      vec4 n = dropCap(bid + vec2(float(i), float(j)), B);
      if (n.z > 0.0 && length(n.xy - c.xy) < (n.w + c.w) * 1.12) return false;
    }
  }
  return true;
}
void effects(vec2 p, float t, vec2 L2){
  gTilt = vec2(0.0); gOff = vec2(0.0); gShade = 0.0; gLight = 0.0;
  mat2 toL = rot(-uFrame.z), toW = rot(uFrame.z);
  vec2 q = toL * (p - uFrame.xy);
  float fade = smoothstep(0.0, 2.0 * uDpr, t);
  if (uTiles.x > 0.5) {
    float s = uTiles.x * uDpr; vec2 c = q / s;
    if (uTiles.w < 0.5) {
      vec2 f = fract(c) - 0.5;
      gTilt += toW * (f * uTiles.z * 2.2) * fade;
      vec2 e = (0.5 - abs(f)) * s;
      gShade = max(gShade, (1.0 - smoothstep(uTiles.y * uDpr * 0.5, uTiles.y * uDpr * 0.5 + uDpr, min(e.x, e.y))) * step(0.01, uTiles.y));
    } else {
      vec2 r = vec2(1.0, 1.7320508);
      vec4 hc = floor(vec4(c, c - vec2(0.5, 1.0)) / r.xyxy) + 0.5;
      vec4 h = vec4(c - hc.xy * r, c - (hc.zw + 0.5) * r);
      vec2 f = dot(h.xy, h.xy) < dot(h.zw, h.zw) ? h.xy : h.zw;
      float rad = max(0.5 - uTiles.y * uDpr / s * 0.5, 0.08), l = length(f);
      float inside = 1.0 - smoothstep(rad - 0.05, rad, l);
      gTilt += toW * (f / rad * uTiles.z * 1.8) * inside * fade;
      gShade = max(gShade, (1.0 - inside) * step(0.01, uTiles.y));
      gLight += inside * exp(-abs(l - rad) * s / (0.9 * uDpr)) * 0.18 * uTiles.z;
    }
  }
  if (uFlute.x > 0.001) {
    float per = max(uFlute.y * uDpr, 2.0);
    vec2 across = vec2(-sin(uFlute.z), cos(uFlute.z));   // ribs run along the angle
    float f = fract(dot(q, across) / per) - 0.5;
    float sl = uFlute.w < 0.5 ? 2.0 * f : sign(f);
    gTilt += toW * (across * sl * uFlute.x * 1.6) * fade;
    gLight += uFlute.x * (uFlute.w < 0.5 ? 0.10 * (1.0 - sl * sl) - 0.04 : 0.05 * sl);
  }
  // Drops: one water surface. Every drop adds a round cap (large ones flatten, spread irregularly and sag a little
  // downwards). Caps that would overlap have coalesced: the bigger or earlier one keeps the water (dropAlive), so
  // no drop lies on another. The caps join in a smooth union of their distance fields, and one soft mass field
  // gives every drop one centre, so each drop has one contour, one highlight and one lens. The surface acts as a short plano-convex lens: it shows the background
  // upside down and shrunk, its steep rim reflects internally and turns dark, the side facing the light carries a
  // small sharp highlight and the far side a soft caustic. A contact shadow falls away from the light.
  if (uDrops.x > 0.001) {
    float D = 1e5, wsum = 0.0, rsum = 0.0, bsum = 0.0, vsum = 0.0, vrsum = 0.0;
    vec2 G = vec2(0.0), V = vec2(0.0);
    for (int L = 0; L < 3; L++) {
      float fl = float(L), big = L == 0 ? 1.0 : (L == 1 ? 0.4 : 0.0);
      float s = max(uDrops.y * uDpr * (L == 0 ? 1.0 : (L == 1 ? 0.52 : 0.26)), 3.0);
      vec2 id = floor(q / s);
      for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) {
        vec2 cid = id + vec2(float(i), float(j));
        vec4 cap = dropCap(cid, L);
        if (cap.z <= 0.0) continue;
        vec2 h = hash22(cid + fl * 31.7);
        vec2 v = q - cap.xy;                                          // centre to pixel, px
        if (length(v) > 2.6 * cap.w || !dropAlive(cid, L, cap)) continue;
        mat2 R0 = rot(6.2832 * hash12(cid + fl * 3.0 + 2.0));
        float st = 1.0 + 0.5 * big * h.x;
        vec2 ve = R0 * v; ve.x /= st;
        float le = max(length(ve), 1e-3), a = atan(ve.y, ve.x);
        vec2 dn = toW * (v / max(length(v), 1e-3));
        float R = s * (0.2 + 0.2 * h.y) * (1.0 + big * (0.09 * sin(2.0 * a + 6.28 * h.x) + 0.05 * sin(3.0 * a + 6.28 * h.y))) * (1.0 + 0.14 * big * max(dn.y, 0.0));
        float d = le - R;
        if (d > 1.6 * R) continue;
        vec2 g = transpose(R0) * vec2(ve.x / st, ve.y) / le;         // outward direction of this cap
        float kk = 0.35 * R;
        if (D > 1e4) { D = d; G = g; }
        else { float hh = clamp(0.5 + 0.5 * (D - d) / kk, 0.0, 1.0); D = mix(D, d, hh) - kk * hh * (1.0 - hh); G = mix(G, g, hh); }
        // Mass of the water around the pixel: one soft bump per cap, weighted by its area.
        float w = R * R * exp(-0.5 * dot(v, v) / (R * R)) * (1.0 - smoothstep(0.3 * R, 1.5 * R, d));   // fades out before the cap is skipped
        wsum += w; rsum += w * R; bsum += w * big;
        float wv = w * (1.0 - smoothstep(0.0, 0.15 * R, d));          // only the drop the pixel lies in sets its centre
        vsum += wv; vrsum += wv * R; V += wv * v / (R * R);
      }
    }
    if (wsum > 0.0) {
      float Rl = rsum / wsum, bg = bsum / wsum;
      vec2 n = G / max(length(G), 1e-3);
      vec2 nw = toW * n;
      float k = clamp(1.0 + D / Rl, 0.0, 1.0);                        // 0 at the deepest point, 1 at the rim
      float Rv = vsum > 0.0 ? vrsum / vsum : Rl;
      vec2 vw = vsum > 0.0 ? toW * (V / vsum * Rv) : vec2(0.0);                                   // pixel from the centre of its drop, 1 at the rim
      if (D < 0.0) {
        float m = mix(2.8, 1.3, bg) * min(uDrops.x, 1.2);               // flatter drops magnify less
        gOff += -vw * Rv * (1.0 + m) * (1.0 - smoothstep(0.82, 1.0, k)) * fade;
        gTilt += vw * 0.9 * uDrops.x * fade;
        float edge = smoothstep(0.55, 0.97, k);
        gShade = max(gShade, edge * min(0.95, 0.75 * uDrops.x + 0.2) * (0.6 + 0.4 * max(dot(nw, L2), 0.0)));
        gLight += uDrops.x * 0.9 * exp(-pow(length(vw - L2 * 0.45) / mix(0.11, 0.2, bg), 2.0));
        gLight += uDrops.x * 0.22 * smoothstep(0.45, 0.85, k) * (1.0 - edge) * max(dot(nw, -L2), 0.0);
      } else if (D < 0.45 * Rl) {
        gShade = max(gShade, 0.4 * uDrops.x * (1.0 - smoothstep(0.0, 0.45 * Rl, D)) * max(dot(nw, -L2), 0.0));
      }
    }
  }
  // Scratches: grooves that come in clusters, several fine lines at one spot with roughly one direction. Their
  // ends fade out, a little scatter blurs them, and they only light up where the light falls across them.
  if (uFx.y > 0.001) {
    vec2 qq = q / uDpr;
    float cs = mix(460.0, 150.0, uFx.w);
    vec2 cc0 = floor(qq / cs);
    float sc = 0.0;
    int n = int(3.0 + uFx.z * 13.0);
    for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) {
      vec2 cid = cc0 + vec2(float(i), float(j));
      if (hash12(cid + 41.0) > 0.3 + 0.65 * uFx.w) continue;
      vec2 cen = (cid + 0.2 + 0.6 * hash22(cid + 7.0)) * cs;
      float R = cs * (0.3 + 0.25 * hash12(cid + 19.0));
      vec2 d0 = qq - cen; if (dot(d0, d0) > R * R * 2.6) continue;
      float base = 6.2832 * hash12(cid + 13.0);
      for (int k = 0; k < 16; k++) { if (k >= n) break;
        float fk = float(k);
        vec2 hk = hash22(cid * 3.1 + fk * 1.73);
        float ang = base + (hk.x - 0.5) * 1.8 * uScr.x;
        vec2 dir = vec2(cos(ang), sin(ang)), nrm = vec2(-dir.y, dir.x);
        vec2 o = cen + nrm * (hk.y - 0.5) * R + dir * (hash12(hk * 9.1) - 0.5) * R * 0.7;
        float len = R * (0.3 + 1.0 * hash12(hk + 3.3));
        vec2 r = qq - o; float u = dot(r, dir) / len + 0.5, acr = abs(dot(r, nrm));
        if (u < 0.0 || u > 1.0 || acr > 12.0) continue;
        float fw = 0.03 + 0.47 * uScr.y;
        float ends = smoothstep(0.0, fw, u) * (1.0 - smoothstep(1.0 - fw, 1.0, u));
        float wd = 0.3 + 0.45 * hash12(hk + 5.0) + uScr.z * 0.6;
        float core = exp(-acr * acr / (2.0 * wd * wd)) * (0.8 / (0.6 + uScr.z * 0.5));
        float halo = 0.12 * uScr.z * exp(-acr / (1.2 + uScr.z * 3.0));
        float str = (0.3 + 0.7 * hash12(hk + 8.0)) * (0.6 + 0.4 * noise(vec2(u * len / 18.0, fk)));
        float catchL = pow(abs(dot(toW * nrm, L2)), 2.0);
        sc += (core + halo) * ends * str * (0.12 + 0.88 * catchL);
      }
    }
    gLight += min(sc, 1.6) * uFx.y * 1.05;
  }
}

void main(){
  vec2 p = vec2(gl_FragCoord.x, uRes.y - gl_FragCoord.y);
  vec3 bg = texture(uBg, p / uRes).rgb;
  vec2 L2 = vec2(cos(uLight.x), sin(uLight.x));     // towards the light, screen space (y down)
  float d = field(p);
  vec3 col = bg;
  if (uShad.x > 0.001 || uShad.z > 0.001) {
    vec2 so = -L2 * uShad.y * 0.35;                 // the shadow falls away from the light
    float ds = field(p - so);
    col *= 1.0 - 0.65 * uShad.x * (1.0 - smoothstep(-uShad.y * 0.4, uShad.y, ds));
    if (uShad.z > 0.001) { float bz = bezel(); float dc = field(p - so * 1.4);
      col += uShad.z * 0.5 * exp(-pow((dc + bz * 0.5) / (bz * 0.35 + uDpr), 2.0)) * (0.5 + 0.5 * bg) * step(0.0, d); }
  }
  if (d < 1.0) {
    vec2 e = vec2(1.0, 0.0);
    float fx1 = field(p + e.xy), fx0 = field(p - e.xy), fy1 = field(p + e.yx), fy0 = field(p - e.yx);
    vec2 g = vec2(fx1 - fx0, fy1 - fy0);
    vec2 gn = g / max(length(g), 1e-4);
    float t = max(-d, 0.0);
    float h = height(t);
    // Normal from the gradient of the height field H(p) = height(-field(p)). Chain rule: in a merged seam
    // |grad field| < 1, so the slope flattens into a smooth saddle instead of a crease.
    vec2 gh = 0.5 * vec2(height(max(-fx1, 0.0)) - height(max(-fx0, 0.0)), height(max(-fy1, 0.0)) - height(max(-fy0, 0.0)));
    if (length(gh) > 8.0) gh *= 8.0 / length(gh);
    float hp = length(gh);
    effects(p, t, L2);
    vec3 n = normalize(vec3(-gh + gTilt + L2 * tan(uPrism.w), 1.0));
    vec2 wav = vec2(0.0);
    if (uSurf.x > 0.001) { vec2 q = p / uDpr;
      wav = uSurf.x * 3.0 * uDpr * vec2(sin(q.y * 0.045 + q.x * 0.013 + uSurf.z), cos(q.x * 0.04 - q.y * 0.017 + uSurf.z * 0.8)) * smoothstep(0.0, bezel() * 2.0, t); }
    if (uSurf.y > 0.001) wav += (hash22(floor(p)) - 0.5) * uSurf.y * 8.0 * uDpr;
    float fogMask = 1.0;
    if (uFog.x > 0.001) { vec2 q = rot(-uFrame.z) * (p - uFrame.xy) / uDpr;
      fogMask = mix(1.0, smoothstep(0.3, 0.7, noise(q / 90.0) * 0.65 + noise(q / 28.0) * 0.35), uFog.y); }
    float nd = uMat.x, rb = (uLook.x + uFog.x * fogMask * 18.0) * uDpr;
    vec3 c;
    int N = int(uMat.w + 0.5);
    if (uMat.z > 0.001 && N > 1) {
      float V = max(uMat.y, 5.0);
      float B = (nd - 1.0) / V / (1.0 / (0.4861 * 0.4861) - 1.0 / (0.6563 * 0.6563));   // Cauchy from n_d and V_d
      float A = nd - B / (0.5876 * 0.5876);
      float run = max(uPrism.y * uDpr, 1.0), w = 1.0;
      if (uPrism.x < 0.5) {                          // path length inside the glass from the entry edge (towards the light)
        float s = 0.0;
        for (int i = 0; i < 40; i++) { float dd = field(p + L2 * s); if (dd > 0.0) break; s += max(-dd, 1.5 * uDpr); }
        w = mix(exp(-s / run), 1.0 - exp(-s / run), uPrism.z);
      } else if (uPrism.x < 1.5) { w = exp(-t / run); }
      vec3 acc = vec3(0.0), ws = vec3(0.0);
      for (int i = 0; i < 16; i++) { if (i >= N) break;
        float tt = (float(i) + 0.5) / float(N); float lam = 0.40 + 0.30 * tt;
        float ior = max(1.0001, nd + (A + B / (lam * lam) - nd) * uMat.z * w);
        vec3 wc = spec(tt); acc += bgs(p + shift(n, ior, h) + wav + gOff, rb) * wc; ws += wc; }
      c = acc / max(ws, vec3(1e-3));
    } else {
      c = bgs(p + shift(n, nd, h) + wav + gOff, rb);
    }
    float lum = dot(c, vec3(0.2126, 0.7152, 0.0722));
    c = mix(vec3(lum), c, 1.0 + uLook.y);
    c += uLook.z;
    c = mix(c, uTint.rgb * (0.3 + 0.9 * lum), uTint.a);   // tint follows the brightness below
    if (uFog.x > 0.001) c = mix(c, vec3(0.86, 0.88, 0.9) * (0.55 + 0.45 * lum) + 0.06, uFog.x * 0.45 * fogMask);
    c = mix(c, c * 0.45 + 0.02, gShade * 0.85);
    c *= 1.0 - uLook.w * 0.55;
    float F0 = pow((nd - 1.0) / (nd + 1.0), 2.0);
    float F = F0 + (1.0 - F0) * pow(1.0 - clamp(n.z, 0.0, 1.0), 5.0);   // Schlick
    vec3 env = bgs(p - gn * 36.0 * uDpr, 14.0 * uDpr) * 1.05 + 0.06;
    c = mix(c, env, clamp(F * uLight2.y, 0.0, 1.0));
    // Real glass shines at its edges, not in the middle: a thin glint on the edge that faces the light, a weaker
    // counter reflection on the opposite edge, both scaled by Fresnel. A flat top (n.z = 1) gets almost nothing.
    float facing = max(dot(gn, L2), 0.0), away = max(dot(gn, -L2), 0.0);
    float sharp = 1.0 + uLight.w / 15.0;
    float band = exp(-t / ((0.06 + 0.3 * sin(uLight.y)) * bezel() + uDpr));
    float fe = clamp(0.2 + F * 1.4, 0.0, 1.0) * band * min(hp * 1.5 + 0.15, 1.0);
    vec3 glintCol = 0.82 + 0.18 * c;
    c += glintCol * uLight.z * 1.1 * pow(facing, sharp) * fe;
    c += glintCol * uLight2.z * 0.7 * pow(away, sharp) * fe;
    c += uLight2.x * 0.8 * exp(-t / (0.8 * uDpr)) * (0.2 + 0.8 * pow(facing, 1.5) + 0.35 * away);
    c += gLight;
    col = mix(col, c, clamp(0.5 - d / max(uDpr, 1.0), 0.0, 1.0));
  }
  outColor = vec4(clamp(col, 0.0, 1.0), 1.0);
}`;
    var VERT = '#version 300 es\nin vec2 a;void main(){gl_Position=vec4(a,0.0,1.0);}';
    var RAD = Math.PI / 180;
    var PROFILE = { arc: 0, squircle: 1, bevel: 2, dome: 3 };
    var ORIGIN = { entry: 0, rim: 1, uniform: 2 };
    var DEFAULTS = Object.freeze({
      superN: 4, merge: 0, profile: 'arc', bezel: 18, thickness: 14,
      ior: 1.517, abbe: 64.2, frost: 0, tint: '#ffffff', tintStrength: 0, saturation: 0, brightness: 0,
      gap: 12, dispersion: 0, prismOrigin: 'entry', prismRun: 60, prismGrowth: 0, wedge: 0, samples: 8,
      lightAngle: -135, lightElevation: 40, specular: 0.5, hardness: 60, rim: 0.3, fresnel: 1, backLight: 0.2,
      wave: 0, grain: 0, time: 0,
      tileSize: 0, tileGap: 0, tileBulge: 0.6, tileShape: 'square',
      flutes: 0, flutePeriod: 10, fluteAngle: 90, fluteProfile: 'round',
      pixelate: 0, scratches: 0, scratchDensity: 0.5, scratchClusters: 0.4, scratchSpread: 0.25, scratchFade: 0.5, scratchBlur: 0.4,
      fog: 0, fogPatches: 0.5,
      drops: 0, dropSize: 24, dropDensity: 0.7, dropClusters: 0.6,
      shadow: 0.35, shadowSoft: 24, caustic: 0, dim: 0
    });
    function hex(h) { var m = /^#?([0-9a-f]{6})$/i.exec(h || ''); var n = m ? parseInt(m[1], 16) : 0xffffff; return [(n >> 16 & 255) / 255, (n >> 8 & 255) / 255, (n & 255) / 255]; }
    function num(v, d) { return typeof v === 'number' && isFinite(v) ? v : d; }

    function create(canvas) {
      var gl = null;
      try { gl = canvas.getContext('webgl2', { preserveDrawingBuffer: true, antialias: false, premultipliedAlpha: false }); } catch (e) { gl = null; }
      if (!gl) return null;
      function sh(t, s) { var o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); return o; }
      var pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, VERT)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FRAG)); gl.linkProgram(pr);
      if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(pr));
      gl.useProgram(pr);
      var b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      var al = gl.getAttribLocation(pr, 'a'); gl.enableVertexAttribArray(al); gl.vertexAttribPointer(al, 2, gl.FLOAT, false, 0, 0);
      var U = {}; function u(n) { return n in U ? U[n] : (U[n] = gl.getUniformLocation(pr, n)); }
      var tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.uniform1i(u('uBg'), 0);
      var S = new Float32Array(16), P = new Float32Array(16);
      return {
        gl: gl,
        setBackground: function (src) { gl.bindTexture(gl.TEXTURE_2D, tex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src); gl.generateMipmap(gl.TEXTURE_2D); },
        render: function (shapes, params, dpr) {
          var p = Object.assign({}, DEFAULTS, params || {});
          dpr = dpr || 1;
          gl.viewport(0, 0, canvas.width, canvas.height);
          var n = Math.min(4, (shapes || []).length); S.fill(0); P.fill(0);
          var frame = [0, 0, 0];
          for (var i = 0; i < n; i++) {
            var s = shapes[i], w = s.w, h = s.h, r = num(s.radius, 0), k = 0;
            if (s.shape === 'circle') { w = h = Math.min(w, h); r = w / 2; }
            if (s.shape === 'pill') r = Math.min(w, h) / 2;
            if (s.shape === 'squircle') k = num(p.superN, 4);
            S.set([s.x * dpr, s.y * dpr, w / 2 * dpr, h / 2 * dpr], i * 4);
            P.set([r * dpr, num(s.rotation, 0) * RAD, k, 0], i * 4);
            if (i === 0) frame = [s.x * dpr, s.y * dpr, num(s.rotation, 0) * RAD];
          }
          gl.uniform2f(u('uRes'), canvas.width, canvas.height); gl.uniform1f(u('uDpr'), dpr); gl.uniform1i(u('uCount'), n);
          gl.uniform4fv(u('uS[0]'), S); gl.uniform4fv(u('uP[0]'), P);
          gl.uniform1f(u('uMerge'), p.merge * dpr);
          gl.uniform4f(u('uProf'), PROFILE[p.profile] || 0, p.bezel * dpr, p.thickness * dpr, p.gap * dpr);
          gl.uniform4f(u('uMat'), p.ior, p.abbe, p.dispersion, p.samples);
          gl.uniform4f(u('uPrism'), ORIGIN[p.prismOrigin] || 0, p.prismRun, p.prismGrowth, p.wedge * RAD);
          gl.uniform4f(u('uLight'), p.lightAngle * RAD, p.lightElevation * RAD, p.specular, p.hardness);
          gl.uniform4f(u('uLight2'), p.rim, p.fresnel, p.backLight, 0);
          gl.uniform4f(u('uLook'), p.frost, p.saturation, p.brightness, p.dim);
          var t = hex(p.tint); gl.uniform4f(u('uTint'), t[0], t[1], t[2], p.tintStrength);
          gl.uniform4f(u('uShad'), p.shadow, p.shadowSoft * dpr, p.caustic, 0);
          gl.uniform4f(u('uSurf'), p.wave, p.grain, p.time, 0);
          gl.uniform4f(u('uFrame'), frame[0], frame[1], frame[2], 0);
          gl.uniform4f(u('uTiles'), p.tileSize, p.tileGap, p.tileBulge, p.tileShape === 'round' ? 1 : 0);
          gl.uniform4f(u('uFlute'), p.flutes, p.flutePeriod, p.fluteAngle * RAD, p.fluteProfile === 'sharp' ? 1 : 0);
          gl.uniform4f(u('uFx'), p.pixelate, p.scratches, p.scratchDensity, p.scratchClusters);
          gl.uniform4f(u('uScr'), p.scratchSpread, p.scratchFade, p.scratchBlur, 0);
          gl.uniform4f(u('uFog'), p.fog, p.fogPatches, 0, 0);
          gl.uniform4f(u('uDrops'), p.drops, p.dropSize, p.dropDensity, p.dropClusters);
          gl.drawArrays(gl.TRIANGLES, 0, 3);
        },
        destroy: function () { var e = gl.getExtension('WEBGL_lose_context'); if (e) e.loseContext(); }
      };
    }

    // Convenience: fills the canvas, follows its size and devicePixelRatio, redraws on demand.
    // options: { background: canvas | image | function (widthPx, heightPx, dpr) -> canvas, shapes: array | function (w, h) -> array, params }
    function mount(canvas, options) {
      var o = Object.assign({ params: {}, shapes: [] }, options || {});
      var r = create(canvas); if (!r) return null;
      var raf = 0, bgKey = '';
      function draw() {
        raf = 0;
        var dpr = Math.min(global.devicePixelRatio || 1, 2), w = canvas.clientWidth, h = canvas.clientHeight;
        var pw = Math.max(1, Math.round(w * dpr)), ph = Math.max(1, Math.round(h * dpr));
        if (canvas.width !== pw || canvas.height !== ph) { canvas.width = pw; canvas.height = ph; }
        var key = pw + 'x' + ph;
        if (key !== bgKey && o.background) { bgKey = key; r.setBackground(typeof o.background === 'function' ? o.background(pw, ph, dpr) : o.background); }
        r.render(typeof o.shapes === 'function' ? o.shapes(w, h) : o.shapes, o.params, dpr);
      }
      function redraw() { if (!raf) raf = global.requestAnimationFrame(draw); }
      var ro = typeof ResizeObserver === 'function' ? new ResizeObserver(redraw) : null;
      if (ro) ro.observe(canvas); else global.addEventListener('resize', redraw);
      draw();
      return {
        renderer: r,
        update: function (next) { if (next && next.background) bgKey = ''; Object.assign(o, next || {}); redraw(); },
        redraw: function () { redraw(); },
        refreshBackground: function () { bgKey = ''; redraw(); },
        drawNow: function () { if (raf) { global.cancelAnimationFrame(raf); raf = 0; } draw(); },
        destroy: function () { if (ro) ro.disconnect(); r.destroy(); }
      };
    }

    // Closest CSS for browsers without WebGL2: blur, tint, rim and shadow. No real refraction, no dispersion.
    function cssFallback(params, shape) {
      var p = Object.assign({}, DEFAULTS, params || {}), s = shape || { w: 320, h: 96, shape: 'rect', radius: 28, rotation: 0 };
      var rgb = hex(p.tint).map(function (v) { return Math.round(v * 255); }).join(', ');
      var w = s.shape === 'circle' ? Math.min(s.w, s.h) : s.w, h = s.shape === 'circle' ? w : s.h;
      var round = s.shape === 'pill' || s.shape === 'circle' ? '999px' : s.shape === 'squircle' ? Math.round(Math.min(s.w, s.h) * 0.32) + 'px' : num(s.radius, 0) + 'px';
      var blur = p.frost + p.fog * 14 + (p.flutes + p.drops + (p.tileSize > 0 ? 0.5 : 0)) * 4 + 1;
      var filter = 'blur(' + blur.toFixed(1) + 'px) saturate(' + (1 + p.saturation).toFixed(2) + ') brightness(' + (1 + p.brightness - p.dim * 0.4).toFixed(2) + ')';
      return [
        'width: ' + w + 'px', 'height: ' + h + 'px', 'border-radius: ' + round,
        'transform: rotate(' + num(s.rotation, 0) + 'deg)',
        'background: rgba(' + rgb + ', ' + (0.04 + p.tintStrength * 0.9 + p.frost * 0.004 + p.fog * 0.2).toFixed(3) + ')',
        '-webkit-backdrop-filter: ' + filter, 'backdrop-filter: ' + filter,
        'box-shadow: 0 ' + Math.round(p.shadowSoft * 0.35) + 'px ' + p.shadowSoft + 'px rgba(0, 0, 0, ' + (p.shadow * 0.6).toFixed(2) + '), ' +
          'inset 0 0 0 1px rgba(255, 255, 255, ' + Math.min(0.6, 0.1 + p.rim * 0.5 + p.fresnel * 0.08).toFixed(2) + '), ' +
          'inset 0 ' + Math.round(p.bezel / 4) + 'px ' + Math.round(p.bezel / 1.5) + 'px rgba(255, 255, 255, ' + (0.06 + p.specular * 0.1).toFixed(2) + ')'
      ].join(';\n  ') + ';';
    }

    return { create: create, mount: mount, cssFallback: cssFallback, DEFAULTS: DEFAULTS, FRAG: FRAG, VERSION: '0.1.0' };
  }
  var LG = factory();
  LG.SOURCE = '/*! Liquid Glass runtime ' + LG.VERSION + ' · SPDX-License-Identifier: MIT · Copyright (c) 2026 CleverEAde Tangarife Zäch */\n' +
    '(function (global) {\n  \'use strict\';\n  var LG = (' + factory.toString() + ')();\n  global.LiquidGlass = LG;\n})(typeof window !== \'undefined\' ? window : globalThis);';
  if (typeof module === 'object' && module.exports) module.exports = LG;
  global.LiquidGlass = LG;
})(typeof window !== 'undefined' ? window : globalThis);
