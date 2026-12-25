const MAX_N = 1800;
const TAU = Math.PI * 2;
const GLYPHS: readonly string[] = ['::', '->', '8', '$', '▸'];
const LAYERS: readonly string[] = ['Security Guards', 'ExecutionLoop', 'Gateway', 'Edges'];
const TONES: readonly string[] = ['#d7d1c694', '#e25a44e6', '#8ca9d8bd'];
const { sin, cos, min, max, sqrt, exp, floor, abs, PI } = Math;

interface Geom {
  cx: number;
  cy: number;
  w: number;
  h: number;
  sc: number;
  sec: number;
  cY: number;
  sY: number;
}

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
const isoX = (g: Geom, x: number, z: number): number => g.cx + x * g.cY - z * g.sY;
const isoY = (g: Geom, x: number, z: number, y: number): number =>
  g.cy + (x * g.sY + z * g.cY) * 0.44 - y;

function drawBackdrops(
  ctx: CanvasRenderingContext2D,
  ws: Float32Array,
  g: Geom,
  ch0Grad: CanvasGradient | null,
): void {
  const { cx, cy, w, h, sc, sec } = g;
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
    if (ch0Grad) {
      ctx.fillStyle = ch0Grad;
      ctx.fillRect(0, 0, w, h);
    }
    seg(cx - 170, cy, cx + 170, cy, '#e25a4457', 1);
  }
  if ((ws[1] ?? 0) > 0.02) {
    ctx.globalAlpha = ws[1] ?? 0;
    const hf = min(w * 0.14, 122);
    const gp = min(h * 0.115, 60);
    const q = [-hf, hf, hf, -hf];
    for (let idx = 0; idx < 4; idx++) {
      const y = idx * gp - gp * 1.5;
      st(idx === 0 ? '#e25a44' : '#8ca9d875', idx === 0 ? 1.5 : 1, () => {
        for (let c = 0; c < 4; c++) {
          const lx = q[c] ?? 0;
          const lz = q[(c + 3) % 4] ?? 0;
          ctx.lineTo(isoX(g, lx, lz), isoY(g, lx, lz, y));
        }
        ctx.closePath();
        ctx.fillStyle = '#16151a73';
        ctx.fill();
      });
      lb(LAYERS[idx] ?? '', isoX(g, hf, -hf) + 10, isoY(g, hf, -hf, y) + 4, '#d7d1c6d1');
    }
  }
  if ((ws[2] ?? 0) > 0.02) {
    ctx.globalAlpha = ws[2] ?? 0;
    const rY = cy - sc * 0.22;
    const cY = cy + sc * 0.18;
    const sp = min(w * 0.16, 145);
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
    const wx = scx + min(w * 0.17, 154);
    const wh = min(h * 0.28, 156);
    const rO = min(sc * 0.24, 138);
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
  private readonly pos = new Float32Array(MAX_N * 2);
  private readonly vel = new Float32Array(MAX_N * 2);
  private readonly seeds = new Float32Array(MAX_N * 4);
  private readonly tones = new Uint8Array(MAX_N);
  private readonly ws = new Float32Array(5);
  private readonly g: Geom = { cx: 0, cy: 0, w: 0, h: 0, sc: 0, sec: 0, cY: 1, sY: 0 };
  private initCount = 0;
  private ptrX = 0;
  private ptrY = 0;
  private ptrTarget = 0;
  private ptrAlpha = 0;
  private tmpX = 0;
  private tmpY = 0;
  private tmpTone = 0;
  private bgGrad: CanvasGradient | null = null;
  private ch0Grad: CanvasGradient | null = null;
  private bgCtx: CanvasRenderingContext2D | null = null;
  private bgW = -1;
  private bgH = -1;

  constructor() {
    for (let i = 0; i < MAX_N; i++) {
      const k = i * 4;
      this.seeds[k] = seed(i, 1);
      this.seeds[k + 1] = seed(i, 2);
      this.seeds[k + 2] = seed(i, 3);
      this.seeds[k + 3] = 1.05 + seed(i, 4) * 1.3;
    }
  }

  public setPointer(x: number, y: number, active: boolean): void {
    this.ptrX = x;
    this.ptrY = y;
    this.ptrTarget = active ? 1 : 0;
  }

  private setTmp(x: number, y: number, tone: number): void {
    this.tmpX = x;
    this.tmpY = y;
    this.tmpTone = tone;
  }

  private ensureGradients(ctx: CanvasRenderingContext2D): void {
    const { cx, cy, w, h } = this.g;
    if (ctx === this.bgCtx && w === this.bgW && h === this.bgH && this.bgGrad) return;
    const bg = ctx.createRadialGradient(cx, cy, 12, cx, cy, max(w, h) * 0.58);
    bg.addColorStop(0, '#e25a441f');
    bg.addColorStop(0.45, '#8ca9d80a');
    bg.addColorStop(1, '#050507');
    const c0 = ctx.createRadialGradient(cx, cy, 8, cx, cy, min(w * 0.26, 220));
    c0.addColorStop(0, '#e25a443d');
    c0.addColorStop(1, '#e25a4400');
    this.bgGrad = bg;
    this.ch0Grad = c0;
    this.bgCtx = ctx;
    this.bgW = w;
    this.bgH = h;
  }

  private computeTarget(ch: number, i: number, invCount: number): void {
    const { cx, cy, w, h, sc, sec } = this.g;
    const k = i * 4;
    const s0 = this.seeds[k] ?? 0;
    const s1 = this.seeds[k + 1] ?? 0;
    const s2 = this.seeds[k + 2] ?? 0;
    const q = i * invCount;
    if (ch === 0) {
      const core = q < 0.12;
      const a = s0 * TAU + sec * (core ? 0.22 : 0.14 + s1 * 0.22);
      const r = core ? 1 : s2 ** 0.56;
      const rx = core ? min(w * 0.2, 170) * (0.35 + s1 * 0.65) : min(w * 0.34, 290) * r;
      const ry = core ? 24 * (0.4 + s2 * 0.6) : min(h * 0.33, 210) * r;
      return this.setTmp(cx + cos(a) * rx, cy + sin(a) * ry, core ? 1 : s1 > 0.72 ? 2 : 0);
    }
    if (ch === 1) {
      const pl = i % 4;
      const hf = min(w * 0.14, 122);
      const gp = min(h * 0.115, 60);
      const e = s2 < 0.26 ? floor(s2 * 16) % 4 : -1;
      const lx = e === 0 ? -hf : e === 1 ? hf : (s0 * 2 - 1) * hf;
      const lz = e === 2 ? -hf : e === 3 ? hf : (s1 * 2 - 1) * hf;
      const y = pl * gp - gp * 1.5;
      return this.setTmp(
        isoX(this.g, lx, lz),
        isoY(this.g, lx, lz, y),
        pl === 0 ? 1 : pl === 1 ? 2 : 0,
      );
    }
    if (ch === 2) {
      const rY = cy - sc * 0.22;
      const cY = cy + sc * 0.18;
      const b = i % 3;
      const bx = cx + (b - 1) * min(w * 0.16, 145);
      if (q < 0.22) {
        const a = s0 * TAU + sec * 0.4;
        const r = sqrt(s1) * 34;
        return this.setTmp(cx + cos(a) * r, rY + sin(a) * r, 2);
      }
      if (q < 0.4) {
        const t = (s0 + sec * (b === 1 ? 0.28 : 0.12)) % 1;
        return this.setTmp(
          cx + (bx - cx) * t + (b - 1) * 28 * sin(t * PI),
          rY + (cY - rY) * t,
          b === 1 ? 1 : 0,
        );
      }
      const a = s0 * TAU + sec * (b === 1 ? 0.65 : 0.2);
      const r = sqrt(s1) * (b === 1 ? 42 : 28);
      return this.setTmp(bx + cos(a) * r, cY + sin(a) * r, b === 1 ? 1 : 0);
    }
    if (ch === 3) {
      const scx = cx - min(w * 0.04, 34);
      if (q < 0.22) {
        return this.setTmp(
          scx + min(w * 0.17, 154) + (s1 - 0.5) * 6,
          cy + (s0 * 2 - 1) * min(h * 0.28, 156),
          1,
        );
      }
      const out = q < 0.58;
      const mid = q < 0.88;
      const a = s0 * TAU + sec * (out ? 0.45 : mid ? -0.65 : 0.3);
      const base = out ? min(sc * 0.24, 138) : mid ? min(sc * 0.15, 88) : 0;
      const r = base > 0 ? base + (s1 - 0.5) * 9 : sqrt(s1) * 30;
      return this.setTmp(scx + cos(a) * r, cy + sin(a) * r, out ? 1 : mid ? 2 : 0);
    }
    const u = s0 * TAU + sec * 0.52;
    const rx = min(w * 0.26, 224);
    const br = sin(u * 2 + s2 * TAU) * 10 + (s1 - 0.5) * 12;
    this.setTmp(
      cx + sin(u) * rx + cos(u) * br * 0.4,
      cy + sin(u) * cos(u) * rx * 0.95 + br,
      i % 3 === 0 ? 1 : i % 7 === 0 ? 2 : 0,
    );
  }

  public render(f: SwarmFrame): void {
    const { ctx, width: w, height: h, progress: p, chapterIndex, sec, dt, turbulence } = f;
    const count = max(1, min(MAX_N, floor(f.activeCount)));
    const invCount = 1 / count;
    const cx = w * (w < 760 ? 0.5 : 0.66);
    const cy = h * 0.5;
    const yaw = 0.72 + sin(sec * 0.32) * 0.08;
    const g = this.g;
    g.cx = cx;
    g.cy = cy;
    g.w = w;
    g.h = h;
    g.sc = min(w, h);
    g.sec = sec;
    g.cY = cos(yaw);
    g.sY = sin(yaw);
    const a = step(0.16, 0.24, p);
    const b = step(0.38, 0.46, p);
    const c = step(0.6, 0.68, p);
    const d = step(0.8, 0.88, p);
    this.ws[0] = 1 - a;
    this.ws[1] = a * (1 - b);
    this.ws[2] = b * (1 - c);
    this.ws[3] = c * (1 - d);
    this.ws[4] = d;
    this.ensureGradients(ctx);
    ctx.clearRect(0, 0, w, h);
    if (this.bgGrad) {
      ctx.fillStyle = this.bgGrad;
      ctx.fillRect(0, 0, w, h);
    }
    drawBackdrops(ctx, this.ws, g, this.ch0Grad);
    this.ptrAlpha += ((f.staticSnap ? 0 : this.ptrTarget) - this.ptrAlpha) * (1 - exp(-dt * 8));
    const damp = exp(-dt * 6.4);
    const ptrActive = this.ptrAlpha > 0.01;
    const turbScale = turbulence * 190;
    for (let i = 0; i < count; i++) {
      const j = i * 2;
      let tx = 0;
      let ty = 0;
      let tone = 0;
      for (let ch = 0; ch < 5; ch++) {
        const cw = this.ws[ch] ?? 0;
        if (cw <= 0.005) continue;
        this.computeTarget(ch, i, invCount);
        tx += this.tmpX * cw;
        ty += this.tmpY * cw;
        if (ch === chapterIndex || cw > 0.5) tone = this.tmpTone;
      }
      this.tones[i] = tone;
      if (i >= this.initCount || f.staticSnap) {
        this.pos[j] = tx;
        this.pos[j + 1] = ty;
        this.vel[j] = 0;
        this.vel[j + 1] = 0;
      } else {
        const px = this.pos[j] ?? tx;
        const py = this.pos[j + 1] ?? ty;
        const nx = (px - cx) * 0.0085;
        const ny = (py - cy) * 0.0085;
        const c2 = 1.3 * cos(2.6 * (nx + ny) - 1.1 * sec);
        const cxv = -1.5 * sin(1.7 * nx + 0.8 * sec) * sin(1.5 * ny - 0.6 * sec) + c2;
        const cyv = -(1.7 * cos(1.7 * nx + 0.8 * sec) * cos(1.5 * ny - 0.6 * sec) + c2);
        let vx = (this.vel[j] ?? 0) + ((tx - px) * 18 + cxv * turbScale) * dt;
        let vy = (this.vel[j + 1] ?? 0) + ((ty - py) * 18 + cyv * turbScale) * dt;
        if (ptrActive) {
          const dx = px - this.ptrX;
          const dy = py - this.ptrY;
          const dSq = dx * dx + dy * dy;
          if (dSq > 1 && dSq < 17424) {
            const dist = sqrt(dSq);
            const push = (1 - dist / 132) ** 2 * 1450 * this.ptrAlpha * dt;
            vx += (dx / dist) * push;
            vy += (dy / dist) * push;
          }
        }
        vx *= damp;
        vy *= damp;
        this.vel[j] = vx;
        this.vel[j + 1] = vy;
        this.pos[j] = px + vx * dt;
        this.pos[j + 1] = py + vy * dt;
      }
    }
    this.initCount = f.staticSnap ? count : max(this.initCount, count);
    ctx.font = '10px "JetBrains Mono", ui-monospace, monospace';
    for (let tone = 0; tone < 3; tone++) {
      ctx.fillStyle = TONES[tone] ?? '#d7d1c694';
      for (let i = 0; i < count; i++) {
        if (this.tones[i] !== tone) continue;
        const j = i * 2;
        const dx = this.pos[j] ?? 0;
        const dy = this.pos[j + 1] ?? 0;
        if (i % 20 === 0) {
          ctx.fillText(GLYPHS[floor(i / 20) % GLYPHS.length] ?? '::', dx - 4, dy + 3);
        } else {
          const r = this.seeds[i * 4 + 3] ?? 1.4;
          ctx.fillRect(dx - r * 0.5, dy - r * 0.5, r, r);
        }
      }
    }
  }
}
