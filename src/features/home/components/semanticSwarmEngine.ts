const PARTICLE_COUNT = 1800;
const TAU = Math.PI * 2;
const GLYPHS: readonly string[] = ['::', '->', '8', '$', '▸'];
const LAYER_LABELS: readonly string[] = ['Security Guards', 'ExecutionLoop', 'Gateway', 'Edges'];
const TONE_CSS: readonly string[] = [
  'rgba(215, 209, 198, 0.56)',
  'rgba(226, 90, 68, 0.88)',
  'rgba(140, 169, 216, 0.72)',
];

interface StageGeom {
  readonly cx: number;
  readonly cy: number;
  readonly w: number;
  readonly h: number;
  readonly sec: number;
  readonly half: number;
  readonly gap: number;
  readonly cosY: number;
  readonly sinY: number;
  readonly rootY: number;
  readonly candY: number;
  readonly spread: number;
  readonly scx: number;
  readonly wallX: number;
  readonly wallH: number;
  readonly rOut: number;
  readonly rIn: number;
  readonly rx: number;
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
}

export function clamp01(value: number): number {
  return Math.max(0, Math.min(1, value));
}

export function smoothstep(a: number, b: number, x: number): number {
  const t = clamp01((x - a) / (b - a));
  return t * t * (3 - 2 * t);
}

export function chapterIndexFromProgress(p: number): number {
  if (p < 0.2) return 0;
  if (p < 0.42) return 1;
  if (p < 0.64) return 2;
  if (p < 0.84) return 3;
  return 4;
}

function hashSeed(index: number, salt: number): number {
  const v = Math.sin(index * 12.9898 + salt * 78.233) * 43758.5453;
  return v - Math.floor(v);
}

function iso(g: StageGeom, x: number, z: number, y: number): [number, number] {
  return [g.cx + (x * g.cosY - z * g.sinY), g.cy + (x * g.sinY + z * g.cosY) * 0.44 - y];
}

function makeGeom(w: number, h: number, sec: number): StageGeom {
  const cx = w * (w < 760 ? 0.5 : 0.66);
  const cy = h * 0.5;
  const sc = Math.min(w, h);
  const yaw = 0.72 + Math.sin(sec * 0.32) * 0.08;
  const scx = cx - Math.min(w * 0.04, 34);
  return {
    cx,
    cy,
    w,
    h,
    sec,
    half: Math.min(w * 0.14, 122),
    gap: Math.min(h * 0.115, 60),
    cosY: Math.cos(yaw),
    sinY: Math.sin(yaw),
    rootY: cy - sc * 0.22,
    candY: cy + sc * 0.18,
    spread: Math.min(w * 0.16, 145),
    scx,
    wallX: scx + Math.min(w * 0.17, 154),
    wallH: Math.min(h * 0.28, 156),
    rOut: Math.min(sc * 0.24, 138),
    rIn: Math.min(sc * 0.15, 88),
    rx: Math.min(w * 0.26, 224),
  };
}

function targetFor(
  ch: number,
  i: number,
  s0: number,
  s1: number,
  s2: number,
  g: StageGeom,
): [number, number, number] {
  if (ch === 0) {
    if (i < 216) {
      const a = s0 * TAU + g.sec * 0.22;
      const r = Math.min(g.w * 0.2, 170) * (0.35 + s1 * 0.65);
      return [g.cx + Math.cos(a) * r, g.cy + Math.sin(a) * 24 * (0.4 + s2 * 0.6), 1];
    }
    const a = s0 * TAU + g.sec * (0.14 + s1 * 0.22);
    const r = s2 ** 0.56;
    return [
      g.cx + Math.cos(a) * Math.min(g.w * 0.34, 290) * r,
      g.cy + Math.sin(a) * Math.min(g.h * 0.33, 210) * r,
      s1 > 0.72 ? 2 : 0,
    ];
  }
  if (ch === 1) {
    const plane = i % 4;
    let lx = (s0 * 2 - 1) * g.half;
    let lz = (s1 * 2 - 1) * g.half;
    if (s2 < 0.26) {
      const e = Math.floor(s2 * 16) % 4;
      if (e < 2) lx = e === 0 ? -g.half : g.half;
      else lz = e === 2 ? -g.half : g.half;
    }
    const [px, py] = iso(g, lx, lz, plane * g.gap - g.gap * 1.5);
    return [px, py, plane === 0 ? 1 : plane === 1 ? 2 : 0];
  }
  if (ch === 2) {
    const ratio = i / PARTICLE_COUNT;
    if (ratio < 0.22) {
      const a = s0 * TAU + g.sec * 0.4;
      const r = Math.sqrt(s1) * 34;
      return [g.cx + Math.cos(a) * r, g.rootY + Math.sin(a) * r, 2];
    }
    const b = i % 3;
    const bx = g.cx + (b - 1) * g.spread;
    if (ratio < 0.4) {
      const t = (s0 + g.sec * (b === 1 ? 0.28 : 0.12)) % 1;
      return [
        g.cx + (bx - g.cx) * t + (b - 1) * 28 * Math.sin(t * Math.PI),
        g.rootY + (g.candY - g.rootY) * t,
        b === 1 ? 1 : 0,
      ];
    }
    const a = s0 * TAU + g.sec * (b === 1 ? 0.65 : 0.2);
    const r = Math.sqrt(s1) * (b === 1 ? 42 : 28);
    return [bx + Math.cos(a) * r, g.candY + Math.sin(a) * r, b === 1 ? 1 : 0];
  }
  if (ch === 3) {
    const ratio = i / PARTICLE_COUNT;
    if (ratio < 0.22) return [g.wallX + (s1 - 0.5) * 6, g.cy + (s0 * 2 - 1) * g.wallH, 1];
    if (ratio < 0.88) {
      const outer = ratio < 0.58;
      const a = s0 * TAU + g.sec * (outer ? 0.45 : -0.65);
      const r = (outer ? g.rOut : g.rIn) + (s1 - 0.5) * 9;
      return [g.scx + Math.cos(a) * r, g.cy + Math.sin(a) * r, outer ? 1 : 2];
    }
    const a = s0 * TAU + g.sec * 0.3;
    const r = Math.sqrt(s1) * 30;
    return [g.scx + Math.cos(a) * r, g.cy + Math.sin(a) * r, 0];
  }
  const u = s0 * TAU + g.sec * 0.52;
  const braid = Math.sin(u * 2 + s2 * TAU) * 10 + (s1 - 0.5) * 12;
  return [
    g.cx + Math.sin(u) * g.rx + Math.cos(u) * braid * 0.4,
    g.cy + Math.sin(u) * Math.cos(u) * g.rx * 0.95 + braid,
    i % 3 === 0 ? 1 : i % 7 === 0 ? 2 : 0,
  ];
}

function drawBackdrops(
  ctx: CanvasRenderingContext2D,
  weights: readonly [number, number, number, number, number],
  g: StageGeom,
): void {
  ctx.save();
  ctx.font = '11px "JetBrains Mono", ui-monospace, monospace';
  if (weights[0] > 0.02) {
    ctx.globalAlpha = weights[0];
    const glow = ctx.createRadialGradient(g.cx, g.cy, 8, g.cx, g.cy, Math.min(g.w * 0.26, 220));
    glow.addColorStop(0, 'rgba(226, 90, 68, 0.24)');
    glow.addColorStop(1, 'rgba(226, 90, 68, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, g.w, g.h);
    ctx.strokeStyle = 'rgba(226, 90, 68, 0.34)';
    ctx.beginPath();
    ctx.moveTo(g.cx - 170, g.cy);
    ctx.lineTo(g.cx + 170, g.cy);
    ctx.stroke();
  }
  if (weights[1] > 0.02) {
    ctx.globalAlpha = weights[1];
    for (let idx = 0; idx < 4; idx++) {
      const y = idx * g.gap - g.gap * 1.5;
      const pts = [
        iso(g, -g.half, -g.half, y),
        iso(g, g.half, -g.half, y),
        iso(g, g.half, g.half, y),
        iso(g, -g.half, g.half, y),
      ];
      ctx.beginPath();
      pts.forEach((pt, j) => (j === 0 ? ctx.moveTo(pt[0], pt[1]) : ctx.lineTo(pt[0], pt[1])));
      ctx.closePath();
      ctx.fillStyle = 'rgba(22, 21, 26, 0.45)';
      ctx.fill();
      ctx.strokeStyle = idx === 0 ? 'rgba(226, 90, 68, 0.84)' : 'rgba(140, 169, 216, 0.46)';
      ctx.lineWidth = idx === 0 ? 1.5 : 1;
      ctx.stroke();
      const lp = pts[1] ?? [g.cx, g.cy];
      ctx.fillStyle = 'rgba(215, 209, 198, 0.82)';
      ctx.fillText(LAYER_LABELS[idx] ?? '', lp[0] + 10, lp[1] + 4);
    }
  }
  if (weights[2] > 0.02) {
    ctx.globalAlpha = weights[2];
    for (let idx = 0; idx < 3; idx++) {
      const bx = g.cx + (idx - 1) * g.spread;
      ctx.strokeStyle = idx === 1 ? 'rgba(226, 90, 68, 0.65)' : 'rgba(140, 169, 216, 0.24)';
      ctx.lineWidth = idx === 1 ? 1.5 : 1;
      ctx.beginPath();
      ctx.moveTo(g.cx, g.rootY);
      ctx.quadraticCurveTo(g.cx + (bx - g.cx) * 0.5, g.cy, bx, g.candY);
      ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(63, 157, 107, 0.9)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(g.cx, g.candY, 54, -Math.PI * 0.85, Math.PI * 0.55);
    ctx.stroke();
    ctx.fillStyle = 'rgba(140, 169, 216, 0.88)';
    ctx.fillText('::index', g.cx + 42, g.rootY + 4);
    ctx.fillStyle = 'rgba(226, 90, 68, 0.94)';
    ctx.fillText('248 tk', g.cx + 62, g.candY + 4);
  }
  if (weights[3] > 0.02) {
    ctx.globalAlpha = weights[3];
    [g.rOut, g.rIn].forEach((r, idx) => {
      const s = g.sec * (idx === 0 ? 0.45 : -0.65);
      ctx.strokeStyle = idx === 0 ? 'rgba(226, 90, 68, 0.8)' : 'rgba(140, 169, 216, 0.52)';
      ctx.lineWidth = idx === 0 ? 1.8 : 1.1;
      ctx.beginPath();
      ctx.arc(g.scx, g.cy, r, s, s + 4.7);
      ctx.stroke();
    });
    ctx.strokeStyle = 'rgba(226, 90, 68, 0.92)';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(g.wallX, g.cy - g.wallH);
    ctx.lineTo(g.wallX, g.cy + g.wallH);
    ctx.stroke();
    ctx.fillStyle = 'rgba(226, 90, 68, 0.92)';
    ctx.fillText('$1.00', g.wallX + 10, g.cy - g.wallH + 14);
    ctx.fillStyle = 'rgba(140, 169, 216, 0.84)';
    ctx.fillText('PermissionGate', g.scx - 48, g.cy - g.rOut - 12);
  }
  if (weights[4] > 0.02) {
    ctx.globalAlpha = weights[4];
    ctx.strokeStyle = 'rgba(226, 90, 68, 0.54)';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    for (let s = 0; s <= 96; s++) {
      const u = (s / 96) * TAU;
      const x = g.cx + Math.sin(u) * g.rx;
      const y = g.cy + Math.sin(u) * Math.cos(u) * g.rx * 0.95;
      if (s === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
  ctx.restore();
}

export class SemanticSwarmEngine {
  private readonly pos = new Float32Array(PARTICLE_COUNT * 2);
  private readonly vel = new Float32Array(PARTICLE_COUNT * 2);
  private readonly seeds = new Float32Array(PARTICLE_COUNT * 4);
  private initialized = false;
  private ptrX = 0;
  private ptrY = 0;
  private ptrActive = false;
  private ptrPower = 0;

  constructor() {
    for (let i = 0; i < PARTICLE_COUNT; i++) {
      const k = i * 4;
      this.seeds[k] = hashSeed(i, 1);
      this.seeds[k + 1] = hashSeed(i, 2);
      this.seeds[k + 2] = hashSeed(i, 3);
      this.seeds[k + 3] = 1.05 + hashSeed(i, 4) * 1.3;
    }
  }

  public setPointer(x: number, y: number, active: boolean): void {
    this.ptrX = x;
    this.ptrY = y;
    this.ptrActive = active;
  }

  public render(frame: SwarmFrame): void {
    const { ctx, width, height, progress, chapterIndex, sec, dt, turbulence, staticSnap } = frame;
    const g = makeGeom(width, height, sec);
    const t01 = smoothstep(0.16, 0.24, progress);
    const t12 = smoothstep(0.38, 0.46, progress);
    const t23 = smoothstep(0.6, 0.68, progress);
    const t34 = smoothstep(0.8, 0.88, progress);
    const w: readonly [number, number, number, number, number] = [
      1 - t01,
      t01 * (1 - t12),
      t12 * (1 - t23),
      t23 * (1 - t34),
      t34,
    ];

    ctx.clearRect(0, 0, width, height);
    const bg = ctx.createRadialGradient(g.cx, g.cy, 12, g.cx, g.cy, Math.max(width, height) * 0.58);
    bg.addColorStop(0, 'rgba(226, 90, 68, 0.12)');
    bg.addColorStop(0.45, 'rgba(140, 169, 216, 0.04)');
    bg.addColorStop(1, '#050507');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, width, height);
    drawBackdrops(ctx, w, g);

    this.ptrPower +=
      ((this.ptrActive && !staticSnap ? 1 : 0) - this.ptrPower) * (1 - Math.exp(-dt * 8));
    const damp = Math.exp(-dt * 6.4);
    ctx.font = '10px "JetBrains Mono", ui-monospace, monospace';

    for (let i = 0; i < PARTICLE_COUNT; i++) {
      const k = i * 4;
      const j = i * 2;
      const a0 = this.seeds[k] ?? 0;
      const a1 = this.seeds[k + 1] ?? 0;
      const a2 = this.seeds[k + 2] ?? 0;
      let tx = 0;
      let ty = 0;
      let tone = 0;
      for (let ch = 0; ch < 5; ch++) {
        const cw = w[ch] ?? 0;
        if (cw <= 0.005) continue;
        const [fx, fy, ft] = targetFor(ch, i, a0, a1, a2, g);
        tx += fx * cw;
        ty += fy * cw;
        if (ch === chapterIndex || cw > 0.5) tone = ft;
      }
      if (!this.initialized || staticSnap) {
        this.pos[j] = tx;
        this.pos[j + 1] = ty;
        this.vel[j] = 0;
        this.vel[j + 1] = 0;
      } else {
        const px = this.pos[j] ?? tx;
        const py = this.pos[j + 1] ?? ty;
        const nx = (px - g.cx) * 0.0085;
        const ny = (py - g.cy) * 0.0085;
        const c2 = 1.3 * Math.cos(2.6 * (nx + ny) - 1.1 * sec);
        const dPsiDx = 1.7 * Math.cos(1.7 * nx + 0.8 * sec) * Math.cos(1.5 * ny - 0.6 * sec) + c2;
        const dPsiDy = -1.5 * Math.sin(1.7 * nx + 0.8 * sec) * Math.sin(1.5 * ny - 0.6 * sec) + c2;
        let vx = (this.vel[j] ?? 0) + ((tx - px) * 18 + dPsiDy * turbulence * 190) * dt;
        let vy = (this.vel[j + 1] ?? 0) + ((ty - py) * 18 - dPsiDx * turbulence * 190) * dt;
        if (this.ptrPower > 0.01) {
          const dx = px - this.ptrX;
          const dy = py - this.ptrY;
          const dSq = dx * dx + dy * dy;
          if (dSq > 1 && dSq < 17424) {
            const dist = Math.sqrt(dSq);
            const push = (1 - dist / 132) ** 2 * 1450 * this.ptrPower * dt;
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
      const dx = this.pos[j] ?? tx;
      const dy = this.pos[j + 1] ?? ty;
      ctx.fillStyle = TONE_CSS[tone] ?? TONE_CSS[0] ?? 'rgba(215, 209, 198, 0.56)';
      if (i % 20 === 0) {
        ctx.fillText(GLYPHS[Math.floor(i / 20) % GLYPHS.length] ?? '::', dx - 4, dy + 3);
      } else {
        const r = this.seeds[k + 3] ?? 1.4;
        ctx.fillRect(dx - r * 0.5, dy - r * 0.5, r, r);
      }
    }
    this.initialized = true;
  }
}
