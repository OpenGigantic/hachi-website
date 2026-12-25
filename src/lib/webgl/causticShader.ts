export const CAUSTIC_FRAGMENT_SHADER = `
  precision highp float;
  uniform vec2 uRes;
  uniform float uTime;
  uniform vec2 uMouse;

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
    p += dM * (0.22 * exp(-length(dM) * 3.0));

    float t = uTime * 0.22;
    vec2 q = vec2(fbm(p * 1.35 + vec2(t, -t * 0.4)), fbm(p * 1.35 + vec2(5.2, 1.3) - t * 0.35));
    vec2 r = vec2(fbm(p * 1.7 + 1.65 * q + vec2(1.7, 9.2) + t * 0.35), fbm(p * 1.7 + 1.65 * q + vec2(8.3, 2.8) - t * 0.25));
    float f = fbm(p * 1.5 + 1.65 * r);

    float ridge = pow(1.0 - abs(f * 2.0 - 1.0), 4.5);
    vec3 col = vec3(0.02, 0.02, 0.027);
    col += vec3(0.549, 0.663, 0.847) * (f * f * 0.22);
    col += vec3(0.886, 0.353, 0.267) * (ridge * 0.48);
    col *= smoothstep(1.38, 0.22, length(uv - 0.5) * 1.4);

    gl_FragColor = vec4(col, 1.0);
  }
`;
