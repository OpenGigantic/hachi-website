const N = 1800;
const TAU = Math.PI * 2;
const GLYPHS: readonly string[] = ['::', '->', '8', '$', '▸'];
const LAYERS: readonly string[] = ['Security Guards', 'ExecutionLoop', 'Gateway', 'Edges'];
const TONES: readonly string[] = ['#d7d1c694', '#e25a44e6', '#8ca9d8bd'];
const { sin, cos, min, max, sqrt, exp, floor, abs, PI } = Math;
type Geom = readonly [number, number, number, number, number, number];

export interface SwarmFrame {
  readonly ctx: CanvasRenderingContext2D;
  readonly width: number;
  readonly height: number;
  readonly progress: number;
  readonly chapterIndex: number;
  readonly sec: number;
  readonly dt: number;
  readonly turbulence: number;
  readonly staticSnap: boolean;
}

export const clamp01 = (v: number): number => max(0, min(1, v));
export const chapterIndexFromProgress = (p: number): number =>
  p < 0.2 ? 0 : p < 0.42 ? 1 : p < 0.64 ? 2 : p < 0.84 ? 3 : 4;
const sm = (t: number): number => t * t * (3 - 2 * t);
const step = (a: number, b: number, x: number): number => sm(clamp01((x - a) / (b - a)));
const seed = (i: number, s: number): number => abs((sin(i * 12.9898 + s * 78.233) * 43758.5) % 1);
const iso = (g: Geom, x: number, z: number, y: number, yaw: number): [number, number] => [
  g[0] + x * cos(yaw) - z * sin(yaw),
  g[1] + (x * sin(yaw) + z * cos(yaw)) * 0.44 - y,
];

function targetFor(ch: number, i: number, s: Float32Array, g: Geom): [number, number, number] {
  const [cx, cy, w, h, sc, sec] = g;
  const k = i * 4;
  const [s0, s1, s2] = [s[k] ?? 0, s[k + 1] ?? 0, s[k + 2] ?? 0];
  if (ch === 0) {
    const core = i < 216;
    const a = s0 * TAU + sec * (core ? 0.22 : 0.14 + s1 * 0.22);
    const r = core ? 1 : s2 ** 0.56;
    const rx = core ? min(w * 0.2, 170) * (0.35 + s1 * 0.65) : min(w * 0.34, 290) * r;
    const ry = core ? 24 * (0.4 + s2 * 0.6) : min(h * 0.33, 210) * r;
    return [cx + cos(a) * rx, cy + sin(a) * ry, core ? 1 : s1 > 0.72 ? 2 : 0];
  }
  if (ch === 1) {
    const [pl, hf, gp] = [i % 4, min(w * 0.14, 122), min(h * 0.115, 60)];
    const e = s2 < 0.26 ? floor(s2 * 16) % 4 : -1;
    const lx = e === 0 ? -hf : e === 1 ? hf : (s0 * 2 - 1) * hf;
    const lz = e === 2 ? -hf : e === 3 ? hf : (s1 * 2 - 1) * hf;
    const [px, py] = iso(g, lx, lz, pl * gp - gp * 1.5, 0.72 + sin(sec * 0.32) * 0.08);
    return [px, py, pl === 0 ? 1 : pl === 1 ? 2 : 0];
  }
  if (ch === 2) {
    const [rY, cY, q, b] = [cy - sc * 0.22, cy + sc * 0.18, i / N, i % 3];
    const bx = cx + (b - 1) * min(w * 0.16, 145);
    if (q < 0.22) {
      const [a, r] = [s0 * TAU + sec * 0.4, sqrt(s1) * 34];
      return [cx + cos(a) * r, rY + sin(a) * r, 2];
    }
    if (q < 0.4) {
      const t = (s0 + sec * (b === 1 ? 0.28 : 0.12)) % 1;
      return [cx + (bx - cx) * t + (b - 1) * 28 * sin(t * PI), rY + (cY - rY) * t, b === 1 ? 1 : 0];
    }
    const [a, r] = [s0 * TAU + sec * (b === 1 ? 0.65 : 0.2), sqrt(s1) * (b === 1 ? 42 : 28)];
    return [bx + cos(a) * r, cY + sin(a) * r, b === 1 ? 1 : 0];
  }
  if (ch === 3) {
    const [scx, q] = [cx - min(w * 0.04, 34), i / N];
    if (q < 0.22) {
      const wx = scx + min(w * 0.17, 154) + (s1 - 0.5) * 6;
      return [wx, cy + (s0 * 2 - 1) * min(h * 0.28, 156), 1];
    }
    const [out, mid] = [q < 0.58, q < 0.88];
    const a = s0 * TAU + sec * (out ? 0.45 : mid ? -0.65 : 0.3);
    const base = out ? min(sc * 0.24, 138) : mid ? min(sc * 0.15, 88) : 0;
    const r = base > 0 ? base + (s1 - 0.5) * 9 : sqrt(s1) * 30;
    return [scx + cos(a) * r, cy + sin(a) * r, out ? 1 : mid ? 2 : 0];
  }
  const [u, rx] = [s0 * TAU + sec * 0.52, min(w * 0.26, 224)];
  const br = sin(u * 2 + s2 * TAU) * 10 + (s1 - 0.5) * 12;
  const x = cx + sin(u) * rx + cos(u) * br * 0.4;
  return [x, cy + sin(u) * cos(u) * rx * 0.95 + br, i % 3 === 0 ? 1 : i % 7 === 0 ? 2 : 0];
}

function drawBackdrops(ctx: CanvasRenderingContext2D, ws: readonly number[], g: Geom): void {
  const [cx, cy, w, h, sc, sec] = g;
  const st = (col: string, lw: number, fn: () => void): void => {
    ctx.strokeStyle = col;
    ctx.lineWidth = lw;
    ctx.beginPath();
    fn();
    ctx.stroke();
  };
  const seg = (x0: number, y0: number, x1: number, y1: number, col: string, lw: number): void =>
    st(col, lw, () => {
      ctx.moveTo(x0, y0);
      ctx.lineTo(x1, y1);
    });
  const lb = (s: string, x: number, y: number, col: string): void => {
    ctx.fillStyle = col;
    ctx.fillText(s, x, y);
  };
  ctx.font = '11px "JetBrains Mono", ui-monospace, monospace';
  if ((ws[0] ?? 0) > 0.02) {
    ctx.globalAlpha = ws[0] ?? 0;
    const gr = ctx.createRadialGradient(cx, cy, 8, cx, cy, min(w * 0.26, 220));
    gr.addColorStop(0, '#e25a443d');
    gr.addColorStop(1, '#e25a4400');
    ctx.fillStyle = gr;
    ctx.fillRect(0, 0, w, h);
    seg(cx - 170, cy, cx + 170, cy, '#e25a4457', 1);
  }
  if ((ws[1] ?? 0) > 0.02) {
    ctx.globalAlpha = ws[1] ?? 0;
    const [hf, gp, yaw] = [min(w * 0.14, 122), min(h * 0.115, 60), 0.72 + sin(sec * 0.32) * 0.08];
    const q = [-hf, hf, hf, -hf];
    for (let idx = 0; idx < 4; idx++) {
      const y = idx * gp - gp * 1.5;
      st(idx === 0 ? '#e25a44' : '#8ca9d875', idx === 0 ? 1.5 : 1, () => {
        for (let c = 0; c < 4; c++) {
          const [px, py] = iso(g, q[c] ?? 0, q[(c + 3) % 4] ?? 0, y, yaw);
          ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.fillStyle = '#16151a73';
        ctx.fill();
      });
      const [lx, ly] = iso(g, hf, -hf, y, yaw);
      lb(LAYERS[idx] ?? '', lx + 10, ly + 4, '#d7d1c6d1');
    }
  }
  if ((ws[2] ?? 0) > 0.02) {
    ctx.globalAlpha = ws[2] ?? 0;
    const [rY, cY, sp] = [cy - sc * 0.22, cy + sc * 0.18, min(w * 0.16, 145)];
    for (let idx = 0; idx < 3; idx++) {
      const bx = cx + (idx - 1) * sp;
      st(idx === 1 ? '#e25a44a6' : '#8ca9d83d', idx === 1 ? 1.5 : 1, () => {
        ctx.moveTo(cx, rY);
        ctx.quadraticCurveTo(cx + (bx - cx) * 0.5, cy, bx, cY);
      });
    }
    st('#3f9d6b', 2, () => ctx.arc(cx, cY, 54, -PI * 0.85, PI * 0.55));
    lb('::index', cx + 42, rY + 4, '#8ca9d8');
    lb('248 tk', cx + 62, cY + 4, '#e25a44');
  }
  if ((ws[3] ?? 0) > 0.02) {
    ctx.globalAlpha = ws[3] ?? 0;
    const scx = cx - min(w * 0.04, 34);
    const [wx, wh, rO] = [scx + min(w * 0.17, 154), min(h * 0.28, 156), min(sc * 0.24, 138)];
    st('#e25a44', 1.8, () => ctx.arc(scx, cy, rO, sec * 0.45, sec * 0.45 + 4.7));
    st('#8ca9d885', 1.1, () =>
      ctx.arc(scx, cy, min(sc * 0.15, 88), -sec * 0.65, -sec * 0.65 + 4.7),
    );
    seg(wx, cy - wh, wx, cy + wh, '#e25a44', 2.2);
    lb('$1.00', wx + 10, cy - wh + 14, '#e25a44');
    lb('PermissionGate', scx - 48, cy - rO - 12, '#8ca9d8');
  }
  if ((ws[4] ?? 0) > 0.02) {
    ctx.globalAlpha = ws[4] ?? 0;
    const rx = min(w * 0.26, 224);
    st('#e25a448a', 2.2, () => {
      for (let s = 0; s <= 96; s++) {
        const u = (s / 96) * TAU;
        ctx.lineTo(cx + sin(u) * rx, cy + sin(u) * cos(u) * rx * 0.95);
      }
    });
  }
  ctx.globalAlpha = 1;
}

export class SemanticSwarmEngine {
  private readonly pos = new Float32Array(N * 2);
  private readonly vel = new Float32Array(N * 2);
  private readonly seeds = new Float32Array(N * 4);
  private ready = false;
  private ptr: [number, number, number, number] = [0, 0, 0, 0];

  constructor() {
    for (let i = 0; i < N; i++) {
      const k = i * 4;
      [this.seeds[k], this.seeds[k + 1], this.seeds[k + 2]] = [seed(i, 1), seed(i, 2), seed(i, 3)];
      this.seeds[k + 3] = 1.05 + seed(i, 4) * 1.3;
    }
  }

  public setPointer(x: number, y: number, active: boolean): void {
    this.ptr = [x, y, active ? 1 : 0, this.ptr[3]];
  }

  public render(f: SwarmFrame): void {
    const { ctx, width: w, height: h, progress: p, chapterIndex, sec, dt, turbulence } = f;
    const [cx, cy] = [w * (w < 760 ? 0.5 : 0.66), h * 0.5];
    const g: Geom = [cx, cy, w, h, min(w, h), sec];
    const [a, b] = [step(0.16, 0.24, p), step(0.38, 0.46, p)];
    const [c, d] = [step(0.6, 0.68, p), step(0.8, 0.88, p)];
    const ws = [1 - a, a * (1 - b), b * (1 - c), c * (1 - d), d];
    ctx.clearRect(0, 0, w, h);
    const bg = ctx.createRadialGradient(cx, cy, 12, cx, cy, max(w, h) * 0.58);
    bg.addColorStop(0, '#e25a441f');
    bg.addColorStop(0.45, '#8ca9d80a');
    bg.addColorStop(1, '#050507');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);
    drawBackdrops(ctx, ws, g);
    this.ptr[3] += ((f.staticSnap ? 0 : this.ptr[2]) - this.ptr[3]) * (1 - exp(-dt * 8));
    const damp = exp(-dt * 6.4);
    ctx.font = '10px "JetBrains Mono", ui-monospace, monospace';
    for (let i = 0; i < N; i++) {
      const j = i * 2;
      let [tx, ty, tone] = [0, 0, 0];
      for (let ch = 0; ch < 5; ch++) {
        const cw = ws[ch] ?? 0;
        if (cw <= 0.005) continue;
        const [fx, fy, ft] = targetFor(ch, i, this.seeds, g);
        tx += fx * cw;
        ty += fy * cw;
        if (ch === chapterIndex || cw > 0.5) tone = ft;
      }
      if (!this.ready || f.staticSnap) {
        [this.pos[j], this.pos[j + 1], this.vel[j], this.vel[j + 1]] = [tx, ty, 0, 0];
      } else {
        const [px, py] = [this.pos[j] ?? tx, this.pos[j + 1] ?? ty];
        const [nx, ny] = [(px - cx) * 0.0085, (py - cy) * 0.0085];
        const c2 = 1.3 * cos(2.6 * (nx + ny) - 1.1 * sec);
        const cxv = -1.5 * sin(1.7 * nx + 0.8 * sec) * sin(1.5 * ny - 0.6 * sec) + c2;
        const cyv = -(1.7 * cos(1.7 * nx + 0.8 * sec) * cos(1.5 * ny - 0.6 * sec) + c2);
        let vx = (this.vel[j] ?? 0) + ((tx - px) * 18 + cxv * turbulence * 190) * dt;
        let vy = (this.vel[j + 1] ?? 0) + ((ty - py) * 18 + cyv * turbulence * 190) * dt;
        if (this.ptr[3] > 0.01) {
          const [dx, dy] = [px - this.ptr[0], py - this.ptr[1]];
          const dSq = dx * dx + dy * dy;
          if (dSq > 1 && dSq < 17424) {
            const dist = sqrt(dSq);
            const push = (1 - dist / 132) ** 2 * 1450 * this.ptr[3] * dt;
            vx += (dx / dist) * push;
            vy += (dy / dist) * push;
          }
        }
        [vx, vy] = [vx * damp, vy * damp];
        [this.vel[j], this.vel[j + 1]] = [vx, vy];
        [this.pos[j], this.pos[j + 1]] = [px + vx * dt, py + vy * dt];
      }
      const [dx, dy, r] = [this.pos[j] ?? tx, this.pos[j + 1] ?? ty, this.seeds[i * 4 + 3] ?? 1.4];
      ctx.fillStyle = TONES[tone] ?? '#d7d1c694';
      if (i % 20 === 0) ctx.fillText(GLYPHS[floor(i / 20) % GLYPHS.length] ?? '::', dx - 4, dy + 3);
      else ctx.fillRect(dx - r * 0.5, dy - r * 0.5, r, r);
    }
    this.ready = true;
  }
}
