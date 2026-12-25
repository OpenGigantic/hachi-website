export const MASCOT_FRAGMENT_SHADER = `
  precision highp float;
  uniform vec2 uRes;
  uniform float uTime;
  uniform vec2 uRot;
  uniform vec2 uLook;
  uniform float uPose;
  uniform float uMode;
  uniform float uMaxSteps;

  mat2 rot(float a) {
    float s = sin(a), c = cos(a);
    return mat2(c, -s, s, c);
  }

  float smin(float a, float b, float k) {
    float h = clamp(0.5 + 0.5 * (b - a) / k, 0.0, 1.0);
    return mix(b, a, h) - k * h * (1.0 - h);
  }

  float sdEllipsoid(vec3 p, vec3 r) {
    float k0 = length(p / r);
    float k1 = length(p / (r * r));
    return k0 * (k0 - 1.0) / max(k1, 0.0001);
  }

  float sdEar(vec3 p) {
    p.y -= 0.42;
    float t = clamp(p.y / 0.58, 0.0, 1.0);
    vec3 r = vec3(mix(0.24, 0.035, t), 0.34, mix(0.14, 0.03, t));
    return sdEllipsoid(p - vec3(0.0, 0.25, 0.0), r);
  }

  vec2 mapMascot(vec3 p) {
    vec3 q = p;
    q.y -= sin(uTime * (uPose > 2.5 ? 1.1 : 2.0)) * 0.024;

    float roll = (uPose > 1.5 && uPose < 2.5) ? 0.26 : 0.0;
    float pitchPose = (uPose > 2.5) ? 0.24 : (uPose > 0.5 && uPose < 1.5) ? 0.10 : 0.0;
    float yawAnim = (uPose > 0.5 && uPose < 1.5) ? sin(uTime * 2.6) * 0.12 : sin(uTime * 0.55) * 0.07;

    q.xy *= rot(roll);
    q.xz *= rot(uRot.x + uLook.x * 0.32 + yawAnim);
    q.yz *= rot(uRot.y + uLook.y * 0.20 + pitchPose);

    float cranium = sdEllipsoid(q - vec3(0.0, 0.04, 0.0), vec3(0.76, 0.68, 0.68));
    float cheeks = sdEllipsoid(vec3(abs(q.x), q.y, q.z) - vec3(0.28, -0.14, 0.10), vec3(0.46, 0.36, 0.48));
    float head = smin(cranium, cheeks, 0.22);

    vec3 eq = vec3(abs(q.x), q.y, q.z);
    eq.x -= 0.44;
    eq.z += 0.06;
    eq.xy *= rot(-0.24);
    float earOuter = sdEar(eq);
    float earInner = sdEar((eq - vec3(-0.02, -0.02, 0.075)) * vec3(1.45, 1.28, 1.35)) / 1.45;
    float redSolid = smin(head, earOuter, 0.08);

    float snout = sdEllipsoid(q - vec3(0.0, -0.18, 0.48), vec3(0.36, 0.27, 0.34));
    float faceMask = sdEllipsoid(q - vec3(0.0, -0.14, 0.24), vec3(0.56, 0.42, 0.52));
    float bridge = sdEllipsoid(q - vec3(0.0, 0.14, 0.56), vec3(0.09, 0.26, 0.18));
    float browDots = sdEllipsoid(vec3(abs(q.x), q.y, q.z) - vec3(0.27, 0.26, 0.58), vec3(0.065, 0.055, 0.06));
    float creamSolid = min(smin(smin(snout, faceMask, 0.14), bridge, 0.08), min(earInner, browDots));

    float eyeH = (uPose > 2.5) ? 0.028 : 0.11;
    float eyes = sdEllipsoid(vec3(abs(q.x), q.y, q.z) - vec3(0.27, 0.04, 0.65), vec3(0.085, eyeH, 0.07));
    float nose = sdEllipsoid(q - vec3(0.0, -0.09, 0.80), vec3(0.11, 0.075, 0.08));
    float inkSolid = min(eyes, nose);

    vec2 res = vec2(redSolid, 1.0);
    if (creamSolid < res.x + 0.004) res = vec2(min(res.x, creamSolid), 2.0);
    if (inkSolid < res.x + 0.008) res = vec2(min(res.x, inkSolid), 3.0);

    if (uPose > 0.5 && uPose < 1.5) {
      vec3 hq = p;
      hq.xz *= rot(-uTime * 1.4);
      hq.yz *= rot(0.45);
      float halo = length(vec2(length(hq.xz) - 1.24, hq.y)) - 0.028;
      if (halo < res.x) res = vec2(halo, 4.0);
    }
    return res;
  }

  vec3 calcNormal(vec3 p) {
    vec2 e = vec2(0.003, 0.0);
    return normalize(vec3(
      mapMascot(p + e.xyy).x - mapMascot(p - e.xyy).x,
      mapMascot(p + e.yxy).x - mapMascot(p - e.yxy).x,
      mapMascot(p + e.yyx).x - mapMascot(p - e.yyx).x
    ));
  }

  float directionalGlyph(float lum, vec3 n, vec2 local) {
    vec2 p = floor(local * vec2(5.0, 7.0));
    if (lum < 0.06) return 0.0;
    if ((1.0 - abs(n.z)) > 0.62 && lum > 0.14) {
      float a = abs(atan(n.y, n.x));
      if (a < 0.42 || a > 2.72) return (p.x == 2.0 && p.y >= 1.0 && p.y <= 5.0) ? 1.0 : 0.0;
      if (a > 1.15 && a < 1.98) return (p.y == 3.0 && p.x >= 0.0 && p.x <= 4.0) ? 1.0 : 0.0;
      float slope = (n.x * n.y < 0.0) ? ((p.x - 2.0) - (p.y - 3.0) * 0.72) : ((p.x - 2.0) + (p.y - 3.0) * 0.72);
      return (abs(slope) < 0.65 && p.y >= 1.0 && p.y <= 5.0) ? 1.0 : 0.0;
    }
    if (lum < 0.24) return (p.x == 2.0 && p.y == 3.0) ? 1.0 : 0.0;
    if (lum < 0.42) return (p.x == 2.0 && (p.y == 2.0 || p.y == 4.0)) ? 1.0 : 0.0;
    if (lum < 0.62) {
      return ((p.x == 2.0 && p.y >= 1.0 && p.y <= 5.0) || (p.y == 3.0 && p.x >= 1.0 && p.x <= 3.0)) ? 1.0 : 0.0;
    }
    bool h = (p.y == 2.0 || p.y == 4.0) && p.x >= 0.0 && p.x <= 4.0;
    bool v = (p.x == 1.0 || p.x == 3.0) && p.y >= 1.0 && p.y <= 5.0;
    return (h || v) ? 1.0 : 0.0;
  }

  vec3 traceMascot(vec2 uv, out vec3 outN, out float outHit) {
    vec3 ro = vec3(0.0, 0.05, 3.15);
    vec3 rd = normalize(vec3(uv, -1.75));
    float t = 0.0, matId = 0.0;
    outHit = 0.0;
    outN = vec3(0.0, 0.0, 1.0);
    for (int i = 0; i < 60; i++) {
      if (float(i) >= uMaxSteps) break;
      vec2 h = mapMascot(ro + rd * t);
      if (h.x < 0.002) { outHit = 1.0; matId = h.y; break; }
      if (t > 6.0) break;
      t += h.x * 0.85;
    }
    vec3 bg = vec3(0.02, 0.02, 0.027);
    if (outHit < 0.5) return bg;

    vec3 p = ro + rd * t;
    vec3 n = calcNormal(p);
    outN = n;
    vec3 lKey = normalize(vec3(0.9, 1.2, 1.5));
    float diff = max(dot(n, lKey), 0.0);
    float rim = pow(1.0 - max(dot(n, -rd), 0.0), 2.6);

    vec3 torii = vec3(0.839, 0.286, 0.200);
    vec3 cream = vec3(0.953, 0.914, 0.824);
    vec3 ink   = vec3(0.110, 0.102, 0.125);
    vec3 halo  = vec3(0.549, 0.663, 0.847);

    vec3 albedo = torii;
    if (matId > 1.5 && matId < 2.5) albedo = cream;
    else if (matId > 2.5 && matId < 3.5) albedo = ink;
    else if (matId > 3.5) return halo * (0.75 + rim * 0.6);

    vec3 col = albedo * (0.28 + diff * 0.88);
    if (matId < 2.5) col += vec3(0.886, 0.353, 0.267) * rim * 0.4;
    else col += cream * pow(max(dot(reflect(-lKey, n), -rd), 0.0), 28.0) * 0.7;
    return col;
  }

  void main() {
    vec2 frag = gl_FragCoord.xy;
    vec2 uv = (frag - 0.5 * uRes) / min(uRes.x, uRes.y);
    vec3 n;
    float hit;
    if (uMode > 0.5) {
      gl_FragColor = vec4(traceMascot(uv, n, hit), 1.0);
      return;
    }
    vec2 cell = vec2(9.0, 12.0);
    vec2 sUv = ((floor(frag / cell) + 0.5) * cell - 0.5 * uRes) / min(uRes.x, uRes.y);
    vec3 c = traceMascot(sUv, n, hit);
    float lum = clamp(dot(c, vec3(0.299, 0.587, 0.114)) * 1.25, 0.0, 1.0);
    float mask = (hit > 0.5) ? directionalGlyph(lum, n, fract(frag / cell)) : 0.0;
    gl_FragColor = vec4(mix(vec3(0.02, 0.02, 0.027), mix(c * 1.25, vec3(0.953, 0.914, 0.824), 0.12), mask), 1.0);
  }
`;
