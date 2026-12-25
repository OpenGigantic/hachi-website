const MAX_N = 1800;
const GLYPHS: readonly string[] = ['::', '->', '8', '$', '▸'];
const LAYERS: readonly string[] = ['Security Guards', 'ExecutionLoop', 'Gateway', 'Edges'];
const TONES: readonly string[] = ['#d7d1c694', '#e25a44e6', '#8ca9d8bd'];
const { sin, cos, min, max, sqrt, exp, floor, abs, PI } = Math;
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
  readonly activeCount: number;
}
export const clamp01 = (v: number): number => max(0, min(1, v));
export const chapterIndexFromProgress = (p: number): number =>
  p < 0.2 ? 0 : p < 0.42 ? 1 : p < 0.64 ? 2 : p < 0.84 ? 3 : 4;
const sm = (t: number): number => t * t * (3 - 2 * t);
const step = (a: number, b: number, x: number): number => sm(clamp01((x - a) / (b - a)));
const seed = (i: number, s: number): number => abs((sin(i * 12.9898 + s * 78.233) * 43758.5) % 1);
export class SemanticSwarmEngine {
  private readonly pv = new Float32Array(MAX_N * 4);
  private readonly seeds = new Float32Array(MAX_N * 4);
  private readonly tones = new Uint8Array(MAX_N);
  private readonly ws = new Float32Array(5);
  private readonly ptr = new Float32Array(4);
  private readonly g = { cx: 0, cy: 0, w: 0, h: 0, sc: 0, sec: 0, cY: 1, sY: 0, x: 0, y: 0, t: 0 };
  private bg: { k: number; g0: CanvasGradient; g1: CanvasGradient } | null = null;
  private initN = 0;
  constructor() {
    for (let i = 0; i < MAX_N; i++)
      this.seeds.set([seed(i, 1), seed(i, 2), seed(i, 3), 1.05 + seed(i, 4) * 1.3], i * 4);
  }
  public setPointer(x: number, y: number, active: boolean): void {
    this.ptr.set([x, y, active ? 1 : 0]);
  }
  private st(x: number, y: number, t: number): void {
    this.g.x = x;
    this.g.y = y;
    this.g.t = t;
  }
  private computeTarget(ch: number, i: number, invN: number): void {
    const { cx, cy, w, h, sc, sec, cY, sY } = this.g;
    const s0 = this.seeds[i * 4] ?? 0;
    const s1 = this.seeds[i * 4 + 1] ?? 0;
    const s2 = this.seeds[i * 4 + 2] ?? 0;
    const q = i * invN;
    if (ch === 0) {
      const core = q < 0.12;
      const a = s0 * PI * 2 + sec * (core ? 0.22 : 0.14 + s1 * 0.22);
      const r = core ? 1 : s2 ** 0.56;
      const rx = core ? min(w * 0.2, 170) * (0.35 + s1 * 0.65) : min(w * 0.34, 290) * r;
      const ry = core ? 24 * (0.4 + s2 * 0.6) : min(h * 0.33, 210) * r;
      this.st(cx + cos(a) * rx, cy + sin(a) * ry, core ? 1 : s1 > 0.72 ? 2 : 0);
    } else if (ch === 1) {
      const pl = i % 4;
      const hf = min(w * 0.14, 122);
      const e = s2 < 0.26 ? floor(s2 * 16) % 4 : -1;
      const lx = e === 0 ? -hf : e === 1 ? hf : (s0 * 2 - 1) * hf;
      const lz = e === 2 ? -hf : e === 3 ? hf : (s1 * 2 - 1) * hf;
      const py = cy + (lx * sY + lz * cY) * 0.44 - (pl - 1.5) * min(h * 0.115, 60);
      this.st(cx + lx * cY - lz * sY, py, pl === 0 ? 1 : pl === 1 ? 2 : 0);
    } else if (ch === 2) {
      const y0 = cy - sc * 0.22;
      const y1 = cy + sc * 0.18;
      const d = (i % 3) - 1;
      const bx = cx + d * min(w * 0.16, 145);
      if (q >= 0.22 && q < 0.4) {
        const t = (s0 + sec * (d === 0 ? 0.28 : 0.12)) % 1;
        this.st(cx + (bx - cx) * t + d * 28 * sin(t * PI), y0 + (y1 - y0) * t, d === 0 ? 1 : 0);
      } else {
        const rt = q < 0.22;
        const a = s0 * PI * 2 + sec * (rt ? 0.4 : d === 0 ? 0.65 : 0.2);
        const r = sqrt(s1) * (rt ? 34 : d === 0 ? 42 : 28);
        this.st((rt ? cx : bx) + cos(a) * r, (rt ? y0 : y1) + sin(a) * r, rt ? 2 : d === 0 ? 1 : 0);
      }
    } else if (ch === 3) {
      const sx = cx - min(w * 0.04, 34);
      if (q < 0.22)
        this.st(sx + min(w * 0.17, 154) + s1 * 6 - 3, cy + (s0 * 2 - 1) * min(h * 0.28, 156), 1);
      else {
        const out = q < 0.58;
        const mid = q < 0.88;
        const a = s0 * PI * 2 + sec * (out ? 0.45 : mid ? -0.65 : 0.3);
        const base = out ? min(sc * 0.24, 138) : mid ? min(sc * 0.15, 88) : 0;
        const r = base > 0 ? base + (s1 - 0.5) * 9 : sqrt(s1) * 30;
        this.st(sx + cos(a) * r, cy + sin(a) * r, out ? 1 : mid ? 2 : 0);
      }
    } else {
      const u = s0 * PI * 2 + sec * 0.52;
      const rx = min(w * 0.26, 224);
      const br = sin(u * 2 + s2 * PI * 2) * 10 + (s1 - 0.5) * 12;
      const py = cy + sin(u) * cos(u) * rx * 0.95 + br;
      this.st(cx + sin(u) * rx + cos(u) * br * 0.4, py, i % 3 === 0 ? 1 : i % 7 === 0 ? 2 : 0);
    }
  }
  private drawBackdrops(ctx: CanvasRenderingContext2D, ch0: CanvasGradient): void {
    const { cx, cy, w, h, sc, sec, cY, sY } = this.g;
    const st = (col: string, lw: number, fn: () => void): void => {
      ctx.strokeStyle = col;
      ctx.lineWidth = lw;
      ctx.beginPath();
      fn();
      ctx.stroke();
    };
    const lb = (s: string, x: number, y: number, col = '#d7d1c6d1'): void => {
      ctx.fillStyle = col;
      ctx.fillText(s, x, y);
    };
    ctx.font = '11px "JetBrains Mono", ui-monospace, monospace';
    if ((this.ws[0] ?? 0) > 0.02) {
      ctx.globalAlpha = this.ws[0] ?? 0;
      ctx.fillStyle = ch0;
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#e25a4457';
      ctx.fillRect(cx - 170, cy - 0.5, 340, 1);
    }
    if ((this.ws[1] ?? 0) > 0.02) {
      ctx.globalAlpha = this.ws[1] ?? 0;
      const [hf, gp] = [min(w * 0.14, 122), min(h * 0.115, 60)];
      for (let idx = 0; idx < 4; idx++) {
        const y = (idx - 1.5) * gp;
        st(idx === 0 ? '#e25a44' : '#8ca9d875', idx === 0 ? 1.5 : 1, () => {
          for (let c = 0; c < 4; c++) {
            const [lx, lz] = [c === 0 || c === 3 ? -hf : hf, c < 2 ? -hf : hf];
            ctx.lineTo(cx + lx * cY - lz * sY, cy + (lx * sY + lz * cY) * 0.44 - y);
          }
          ctx.closePath();
          ctx.fillStyle = '#16151a73';
          ctx.fill();
        });
        lb(LAYERS[idx] ?? '', cx + hf * (cY + sY) + 10, cy + hf * (sY - cY) * 0.44 - y + 4);
      }
    }
    if ((this.ws[2] ?? 0) > 0.02) {
      ctx.globalAlpha = this.ws[2] ?? 0;
      const [rY, ctY, sp] = [cy - sc * 0.22, cy + sc * 0.18, min(w * 0.16, 145)];
      for (let k = -1; k <= 1; k++)
        st(k === 0 ? '#e25a44a6' : '#8ca9d83d', k === 0 ? 1.5 : 1, () => {
          ctx.moveTo(cx, rY);
          ctx.quadraticCurveTo(cx + k * sp * 0.5, cy, cx + k * sp, ctY);
        });
      st('#3f9d6b', 2, () => ctx.arc(cx, ctY, 54, -PI * 0.85, PI * 0.55));
      lb('::index', cx + 42, rY + 4, '#8ca9d8');
      lb('248 tk', cx + 62, ctY + 4, '#e25a44');
    }
    if ((this.ws[3] ?? 0) > 0.02) {
      ctx.globalAlpha = this.ws[3] ?? 0;
      const [scx, wh, rO] = [cx - min(w * 0.04, 34), min(h * 0.28, 156), min(sc * 0.24, 138)];
      const [wx, b] = [scx + min(w * 0.17, 154), sec * 0.65];
      st('#e25a44', 1.8, () => ctx.arc(scx, cy, rO, sec * 0.45, sec * 0.45 + 4.7));
      st('#8ca9d885', 1.1, () => ctx.arc(scx, cy, min(sc * 0.15, 88), -b, 4.7 - b));
      ctx.fillStyle = '#e25a44';
      ctx.fillRect(wx - 1.1, cy - wh, 2.2, wh * 2);
      ctx.fillText('$1.00', wx + 10, cy - wh + 14);
      lb('PermissionGate', scx - 48, cy - rO - 12, '#8ca9d8');
    }
    if ((this.ws[4] ?? 0) > 0.02) {
      ctx.globalAlpha = this.ws[4] ?? 0;
      const rx = min(w * 0.26, 224);
      st('#e25a448a', 2.2, () => {
        for (let u = 0; u <= PI * 2 + 0.01; u += PI / 48)
          ctx.lineTo(cx + sin(u) * rx, cy + sin(u) * cos(u) * rx * 0.95);
      });
    }
    ctx.globalAlpha = 1;
  }
  public render(f: SwarmFrame): void {
    const { ctx, width: w, height: h, progress: p, chapterIndex, sec, dt, turbulence } = f;
    const count = max(1, min(MAX_N, floor(f.activeCount)));
    const [cx, cy, yaw] = [w * (w < 760 ? 0.5 : 0.66), h * 0.5, 0.72 + sin(sec * 0.32) * 0.08];
    Object.assign(this.g, { cx, cy, w, h, sc: min(w, h), sec, cY: cos(yaw), sY: sin(yaw) });
    const [a, b] = [step(0.16, 0.24, p), step(0.38, 0.46, p)];
    const [c, d] = [step(0.6, 0.68, p), step(0.8, 0.88, p)];
    this.ws.set([1 - a, a * (1 - b), b * (1 - c), c * (1 - d), d]);
    if (!this.bg || this.bg.k !== w * 65536 + h) {
      const g0 = ctx.createRadialGradient(cx, cy, 12, cx, cy, max(w, h) * 0.58);
      g0.addColorStop(0, '#e25a441f');
      g0.addColorStop(0.45, '#8ca9d80a');
      g0.addColorStop(1, '#050507');
      const g1 = ctx.createRadialGradient(cx, cy, 8, cx, cy, min(w * 0.26, 220));
      g1.addColorStop(0, '#e25a443d');
      g1.addColorStop(1, '#e25a4400');
      this.bg = { k: w * 65536 + h, g0, g1 };
    }
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = this.bg.g0;
    ctx.fillRect(0, 0, w, h);
    this.drawBackdrops(ctx, this.bg.g1);
    const [damp, tS, invN, e8] = [exp(-dt * 6.4), turbulence * 190, 1 / count, exp(-dt * 8)];
    this.ptr[3] = (this.ptr[3] ?? 0) * e8 + (f.staticSnap ? 0 : (this.ptr[2] ?? 0)) * (1 - e8);
    const [pX, pY, pA] = [this.ptr[0] ?? 0, this.ptr[1] ?? 0, this.ptr[3] ?? 0];
    for (let i = 0; i < count; i++) {
      const j = i * 4;
      let tx = 0;
      let ty = 0;
      for (let ch = 0; ch < 5; ch++) {
        const cw = this.ws[ch] ?? 0;
        if (cw <= 0.005) continue;
        this.computeTarget(ch, i, invN);
        tx += this.g.x * cw;
        ty += this.g.y * cw;
        if (ch === chapterIndex || cw >= 0.5) this.tones[i] = this.g.t;
      }
      if (i >= this.initN || f.staticSnap) {
        this.pv[j] = tx;
        this.pv[j + 1] = ty;
        this.pv.fill(0, j + 2, j + 4);
        continue;
      }
      const px = this.pv[j] ?? tx;
      const py = this.pv[j + 1] ?? ty;
      const nx = (px - cx) * 0.0085;
      const ny = (py - cy) * 0.0085;
      const c2 = 1.3 * cos(2.6 * (nx + ny) - 1.1 * sec);
      const cxv = -1.5 * sin(1.7 * nx + 0.8 * sec) * sin(1.5 * ny - 0.6 * sec) + c2;
      const cyv = -(1.7 * cos(1.7 * nx + 0.8 * sec) * cos(1.5 * ny - 0.6 * sec) + c2);
      let vx = (this.pv[j + 2] ?? 0) + ((tx - px) * 18 + cxv * tS) * dt;
      let vy = (this.pv[j + 3] ?? 0) + ((ty - py) * 18 + cyv * tS) * dt;
      const dSq = (px - pX) ** 2 + (py - pY) ** 2;
      if (pA > 0.01 && dSq > 1 && dSq < 17424) {
        const k = ((1 - sqrt(dSq) / 132) ** 2 * 1450 * pA * dt) / sqrt(dSq);
        vx += (px - pX) * k;
        vy += (py - pY) * k;
      }
      this.pv[j + 2] = vx * damp;
      this.pv[j + 3] = vy * damp;
      this.pv[j] = px + vx * damp * dt;
      this.pv[j + 1] = py + vy * damp * dt;
    }
    this.initN = f.staticSnap ? count : max(this.initN, count);
    ctx.font = '10px "JetBrains Mono", ui-monospace, monospace';
    for (let tone = 0; tone < 3; tone++) {
      ctx.fillStyle = TONES[tone] ?? '#d7d1c694';
      for (let i = 0; i < count; i++) {
        if (this.tones[i] !== tone) continue;
        const dx = this.pv[i * 4] ?? 0;
        const dy = this.pv[i * 4 + 1] ?? 0;
        const r = this.seeds[i * 4 + 3] ?? 1.4;
        if (i % 20 === 0) ctx.fillText(GLYPHS[floor(i / 20) % 5] ?? '::', dx - 4, dy + 3);
        else ctx.fillRect(dx - r * 0.5, dy - r * 0.5, r, r);
      }
    }
  }
}
