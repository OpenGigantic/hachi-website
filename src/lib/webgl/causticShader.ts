export const CAUSTIC_FRAGMENT_SHADER = `
  precision highp float;
  uniform vec2 uRes;
  uniform float uTime;
  uniform vec2 uMouse;
  uniform float uPreset;
  uniform float uWarp;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    float a = hash(i);
    float b = hash(i + vec2(1.0, 0.0));
    float c = hash(i + vec2(0.0, 1.0));
    float d = hash(i + vec2(1.0, 1.0));
    return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
  }

  float fbm(vec2 p) {
    float v = 0.0;
    float a = 0.5;
    mat2 m = mat2(0.8, 0.6, -0.6, 0.8);
    for (int i = 0; i < 4; i++) {
      v += a * noise(p);
      p = m * p * 2.02;
      a *= 0.5;
    }
    return v;
  }

  void main() {
    vec2 uv = gl_FragCoord.xy / uRes;
    vec2 p = (gl_FragCoord.xy - 0.5 * uRes) / min(uRes.x, uRes.y);
    vec2 mp = (uMouse - 0.5) * vec2(uRes.x / min(uRes.x, uRes.y), 1.0);

    vec2 dM = p - mp;
    p += dM * (0.24 * exp(-length(dM) * 2.8));

    float t = uTime * 0.24;
    vec2 q = vec2(fbm(p * 1.35 + vec2(t, -t * 0.4)), fbm(p * 1.35 + vec2(5.2, 1.3) - t * 0.35));
    vec2 r = vec2(
      fbm(p * 1.75 + uWarp * q + vec2(1.7, 9.2) + t * 0.35),
      fbm(p * 1.75 + uWarp * q + vec2(8.3, 2.8) - t * 0.28)
    );
    float f = fbm(p * 1.55 + uWarp * r);

    float ridge = pow(1.0 - abs(f * 2.0 - 1.0), 4.2);
    float shaft = exp(-abs(p.y * 1.5 - sin(p.x * 2.2 + t * 1.8) * 0.26) * 3.4);

    vec3 col = vec3(0.02, 0.02, 0.027);
    vec3 torii = vec3(0.886, 0.353, 0.267);
    vec3 navy = vec3(0.549, 0.663, 0.847);
    vec3 amber = vec3(0.878, 0.573, 0.180);
    vec3 bone = vec3(0.984, 0.969, 0.937);

    if (uPreset < 0.5) {
      // 0: Autonomous Flow
      col += navy * (f * f * 0.28);
      col += torii * (ridge * 0.58 + shaft * 0.16 * f);
      col += bone * pow(ridge, 3.2) * 0.26;
    } else if (uPreset < 1.5) {
      // 1: Budget Gate Alert
      col += amber * (f * 0.28);
      col += torii * (ridge * 0.86 + shaft * 0.24);
      col += bone * pow(ridge, 3.8) * 0.34;
    } else {
      // 2: Sandboxed Grid
      vec2 grid = abs(fract(p * 6.0 - 0.5) - 0.5) / 0.028;
      float line = 1.0 - min(min(grid.x, grid.y), 1.0);
      col += navy * (ridge * 0.38 + line * 0.18);
      col += torii * smoothstep(0.76, 0.98, ridge) * 0.45;
    }

    // Fade cleanly to obsidian void near bottom edge so next section reads sharp
    float bottomFade = smoothstep(0.0, 0.24, uv.y);
    col *= smoothstep(1.4, 0.2, length(uv - 0.5) * 1.38) * bottomFade;
    gl_FragColor = vec4(col, 1.0);
  }
`;
