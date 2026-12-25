export const SDF_CORE_FRAGMENT_SHADER = `
  precision highp float;
  uniform vec2 uRes;
  uniform float uTime;
  uniform vec2 uRot;
  uniform float uMode;
  uniform float uTwist;
  uniform float uCell;
  uniform float uMaxSteps;

  mat2 rot(float a) {
    float s = sin(a), c = cos(a);
    return mat2(c, -s, s, c);
  }

  float smin(float a, float b, float k) {
    float h = clamp(0.5 + 0.5 * (b - a) / k, 0.0, 1.0);
    return mix(b, a, h) - k * h * (1.0 - h);
  }

  float map(vec3 p) {
    vec3 q = p;
    q.xz *= rot(uRot.x + uTime * 0.35);
    q.yz *= rot(uRot.y + sin(uTime * 0.4) * 0.24);

    vec3 tp = q;
    tp.xy *= rot(tp.z * uTwist + uTime * 0.45);
    float torus = length(vec2(length(tp.xz) - 0.85, tp.y)) - 0.24;
    float core = length(q) - (0.34 + 0.04 * sin(uTime * 2.2));

    vec3 rp = q;
    rp.xy *= rot(0.75);
    rp.xz *= rot(-uTime * 0.65);
    float ring = length(vec2(length(rp.xz) - 1.35, rp.y)) - 0.035;

    return min(smin(torus, core, 0.28), ring);
  }

  vec3 calcNormal(vec3 p) {
    vec2 e = vec2(0.002, 0.0);
    return normalize(vec3(
      map(p + e.xyy) - map(p - e.xyy),
      map(p + e.yxy) - map(p - e.yxy),
      map(p + e.yyx) - map(p - e.yyx)
    ));
  }

  float bayer4(vec2 p) {
    vec2 c = floor(mod(p, 4.0));
    float x = c.x, y = c.y, m = 0.0;
    if (y < 0.5) m = (x < 0.5) ? 0.0 : (x < 1.5) ? 8.0 : (x < 2.5) ? 2.0 : 10.0;
    else if (y < 1.5) m = (x < 0.5) ? 12.0 : (x < 1.5) ? 4.0 : (x < 2.5) ? 14.0 : 6.0;
    else if (y < 2.5) m = (x < 0.5) ? 3.0 : (x < 1.5) ? 11.0 : (x < 2.5) ? 1.0 : 9.0;
    else m = (x < 0.5) ? 15.0 : (x < 1.5) ? 7.0 : (x < 2.5) ? 13.0 : 5.0;
    return (m + 0.5) / 16.0;
  }

  float asciiGlyph(float lum, vec2 g) {
    vec2 p = floor(g * vec2(5.0, 7.0));
    if (lum < 0.14) return 0.0;
    if (lum < 0.28) return (p.x == 2.0 && p.y == 3.0) ? 1.0 : 0.0;
    if (lum < 0.44) return (p.x == 2.0 && (p.y == 2.0 || p.y == 4.0)) ? 1.0 : 0.0;
    if (lum < 0.62) {
      bool v = (p.x == 2.0 && p.y >= 1.0 && p.y <= 5.0);
      bool h = (p.y == 3.0 && p.x >= 1.0 && p.x <= 3.0);
      return (v || h) ? 1.0 : 0.0;
    }
    if (lum < 0.78) {
      bool h = (p.y == 2.0 || p.y == 4.0) && p.x >= 0.0 && p.x <= 4.0;
      bool v = (p.x == 1.0 || p.x == 3.0) && p.y >= 1.0 && p.y <= 5.0;
      return (h || v) ? 1.0 : 0.0;
    }
    bool box = (p.x >= 1.0 && p.x <= 3.0 && p.y >= 1.0 && p.y <= 5.0);
    bool hole = (p.x == 2.0 && p.y == 3.0);
    return (box && !hole) ? 1.0 : 0.0;
  }

  vec3 shadeScene(vec2 uv) {
    vec3 ro = vec3(0.0, 0.0, 3.25);
    vec3 rd = normalize(vec3(uv, -1.65));
    float t = 0.0, glow = 0.0;
    bool hit = false;
    for (int i = 0; i < 60; i++) {
      if (float(i) >= uMaxSteps) break;
      float d = map(ro + rd * t);
      glow += 0.012 / (0.08 + abs(d) * 2.4);
      if (d < 0.002) { hit = true; break; }
      if (t > 7.0) break;
      t += d * 0.85;
    }

    vec3 col = vec3(0.02, 0.02, 0.03) + vec3(0.886, 0.353, 0.267) * glow * 0.08;
    if (hit) {
      vec3 p = ro + rd * t;
      vec3 n = calcNormal(p);
      vec3 l1 = normalize(vec3(1.4, 1.8, 1.2));
      vec3 l2 = normalize(vec3(-1.6, -0.7, 0.8));
      float fresnel = pow(1.0 - max(dot(n, -rd), 0.0), 3.0);
      col = vec3(0.08, 0.075, 0.10)
          + vec3(0.886, 0.353, 0.267) * (max(dot(n, l1), 0.0) * 0.52 + fresnel * 1.12)
          + vec3(0.549, 0.663, 0.847) * (max(dot(n, l2), 0.0) * 0.48)
          + vec3(0.984, 0.969, 0.937) * pow(max(dot(reflect(-l1, n), -rd), 0.0), 22.0) * 0.5;
    }
    return col;
  }

  void main() {
    vec2 frag = gl_FragCoord.xy;
    vec2 uv = (frag - 0.5 * uRes) / min(uRes.x, uRes.y);
    if (uMode < 0.5) {
      gl_FragColor = vec4(shadeScene(uv), 1.0);
    } else if (uMode < 1.5) {
      float px = max(2.0, uCell * 0.65);
      vec2 qUv = (floor(frag / px) * px + px * 0.5 - 0.5 * uRes) / min(uRes.x, uRes.y);
      vec3 c = shadeScene(qUv);
      float lum = dot(c, vec3(0.299, 0.587, 0.114));
      vec3 outCol = vec3(0.02, 0.02, 0.03);
      if (lum > bayer4(floor(frag / px)) * 0.85) {
        outCol = mix(vec3(0.549, 0.663, 0.847), vec3(0.886, 0.353, 0.267), smoothstep(0.25, 0.68, lum));
        if (lum > 0.78) outCol = vec3(0.984, 0.969, 0.937);
      }
      gl_FragColor = vec4(outCol, 1.0);
    } else {
      float cw = max(5.0, uCell * 1.45);
      vec2 cell = vec2(cw, cw * 1.35);
      vec2 sUv = ((floor(frag / cell) + 0.5) * cell - 0.5 * uRes) / min(uRes.x, uRes.y);
      vec3 c = shadeScene(sUv);
      float lum = clamp(dot(c, vec3(0.299, 0.587, 0.114)) * 1.35, 0.0, 1.0);
      vec3 ink = mix(vec3(0.549, 0.663, 0.847), vec3(0.886, 0.353, 0.267), smoothstep(0.28, 0.72, lum));
      if (lum > 0.82) ink = vec3(0.984, 0.969, 0.937);
      gl_FragColor = vec4(mix(vec3(0.02, 0.02, 0.03), ink, asciiGlyph(lum, fract(frag / cell))), 1.0);
    }
  }
`;
