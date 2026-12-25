import {
  type MemoryNode,
  RIB_COUNT,
  RIB_SPACING,
  TUNNEL_SPAN,
  type TunnelRenderState,
} from './memoryTunnelNodes';

interface Point2D {
  x: number;
  y: number;
  scale: number;
}

const OCT_SIDES = 8;

function project3D(
  x: number,
  y: number,
  relZ: number,
  cx: number,
  cy: number,
  focal: number,
): Point2D {
  const safeZ = Math.max(0.35, relZ);
  const scale = focal / safeZ;
  return {
    x: cx + x * scale,
    y: cy + y * scale,
    scale,
  };
}

function getOctagonPoints(
  relZ: number,
  cx: number,
  cy: number,
  focal: number,
  radius: number,
  twist: number,
): Point2D[] {
  const pts: Point2D[] = [];
  for (let i = 0; i < OCT_SIDES; i += 1) {
    const theta = (i / OCT_SIDES) * Math.PI * 2 + Math.PI / 8 + twist;
    const px = Math.cos(theta) * radius;
    const py = Math.sin(theta) * radius * 0.78;
    pts.push(project3D(px, py, relZ, cx, cy, focal));
  }
  return pts;
}

function drawCrystal(
  ctx: CanvasRenderingContext2D,
  center: Point2D,
  size: number,
  fresh: boolean,
  label: string,
  alpha: number,
): void {
  const stroke = fresh ? '#3f9d6b' : '#8ca9d8';
  const fill = fresh ? 'rgba(63, 157, 107, 0.24)' : 'rgba(140, 169, 216, 0.2)';
  const h = size * 1.45;
  const w = size * 0.92;

  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.beginPath();
  ctx.moveTo(center.x, center.y - h);
  ctx.lineTo(center.x + w, center.y);
  ctx.lineTo(center.x, center.y + h);
  ctx.lineTo(center.x - w, center.y);
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.strokeStyle = stroke;
  ctx.lineWidth = 1.4;
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(center.x - w, center.y);
  ctx.lineTo(center.x + w, center.y);
  ctx.moveTo(center.x, center.y - h);
  ctx.lineTo(center.x, center.y + h);
  ctx.strokeStyle = 'rgba(251, 247, 239, 0.35)';
  ctx.lineWidth = 0.9;
  ctx.stroke();

  if (size >= 7.5) {
    ctx.fillStyle = '#fbf7ef';
    ctx.font = '400 11px "JetBrains Mono", ui-monospace, monospace';
    ctx.textAlign = 'center';
    ctx.fillText(label, center.x, center.y + h + 13);
  }
  ctx.restore();
}

function drawQuarantinePod(
  ctx: CanvasRenderingContext2D,
  center: Point2D,
  size: number,
  label: string,
  alpha: number,
): void {
  const r = size * 1.15;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.strokeStyle = '#e0922e';
  ctx.fillStyle = 'rgba(224, 146, 46, 0.12)';
  ctx.lineWidth = 1.5;
  ctx.setLineDash([4, 3]);

  ctx.beginPath();
  for (let i = 0; i < 6; i += 1) {
    const a = (i / 6) * Math.PI * 2;
    const x = center.x + Math.cos(a) * r;
    const y = center.y + Math.sin(a) * r;
    if (i === 0) {
      ctx.moveTo(x, y);
    } else {
      ctx.lineTo(x, y);
    }
  }
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.setLineDash([]);

  ctx.strokeRect(center.x - r * 0.45, center.y - r * 0.45, r * 0.9, r * 0.9);

  if (size >= 7.5) {
    ctx.fillStyle = '#e0922e';
    ctx.font = '500 11px "JetBrains Mono", ui-monospace, monospace';
    ctx.textAlign = 'center';
    ctx.fillText(label, center.x, center.y + r + 13);
  }
  ctx.restore();
}

export function renderMemoryTunnel(ctx: CanvasRenderingContext2D, state: TunnelRenderState): void {
  const { width, height, depth, time, waveProgress, nodes, reducedMotion } = state;
  ctx.clearRect(0, 0, width, height);

  const cx = width * 0.5;
  const cy = height * 0.5;
  const focal = Math.min(width, height) * 0.68;

  const vignette = ctx.createRadialGradient(cx, cy, 12, cx, cy, Math.max(width, height) * 0.65);
  vignette.addColorStop(0, 'rgba(32, 30, 37, 0.72)');
  vignette.addColorStop(1, 'rgba(5, 5, 7, 1)');
  ctx.fillStyle = vignette;
  ctx.fillRect(0, 0, width, height);

  const ribRings: Point2D[][] = [];
  const offset = ((depth % RIB_SPACING) + RIB_SPACING) % RIB_SPACING;
  const waveZ = waveProgress >= 0 ? waveProgress * TUNNEL_SPAN : -10;

  for (let i = RIB_COUNT - 1; i >= 0; i -= 1) {
    const relZ = i * RIB_SPACING + (RIB_SPACING - offset) + 0.6;
    const twist = Math.sin(relZ * 0.14 + (reducedMotion ? 0 : time * 0.25)) * 0.08;
    const pts = getOctagonPoints(relZ, cx, cy, focal, 2.35, twist);
    ribRings.push(pts);

    const fade = Math.max(0.08, 1 - relZ / (TUNNEL_SPAN + 2));
    const waveDelta = Math.abs(relZ - waveZ);
    const waveHit = waveProgress >= 0 && waveDelta < 2.2 ? 1 - waveDelta / 2.2 : 0;

    ctx.beginPath();
    for (let s = 0; s < pts.length; s += 1) {
      const pt = pts[s];
      if (!pt) {
        continue;
      }
      if (s === 0) {
        ctx.moveTo(pt.x, pt.y);
      } else {
        ctx.lineTo(pt.x, pt.y);
      }
    }
    ctx.closePath();
    ctx.strokeStyle =
      waveHit > 0.05
        ? `rgba(63, 157, 107, ${(0.25 + waveHit * 0.75).toFixed(2)})`
        : `rgba(70, 66, 80, ${(fade * 0.85).toFixed(2)})`;
    ctx.lineWidth = waveHit > 0.05 ? 2 : 1;
    ctx.stroke();
  }

  for (let r = 0; r < ribRings.length - 1; r += 1) {
    const farRing = ribRings[r];
    const nearRing = ribRings[r + 1];
    if (!farRing || !nearRing) {
      continue;
    }
    ctx.strokeStyle = 'rgba(50, 47, 56, 0.55)';
    ctx.lineWidth = 1;
    for (let s = 0; s < OCT_SIDES; s += 1) {
      const p0 = farRing[s];
      const p1 = nearRing[s];
      if (!p0 || !p1) {
        continue;
      }
      ctx.beginPath();
      ctx.moveTo(p0.x, p0.y);
      ctx.lineTo(p1.x, p1.y);
      ctx.stroke();
    }
  }

  const drawItems: { node: MemoryNode; relZ: number }[] = [];
  for (const node of nodes) {
    const wrapped = ((((node.z - depth) % TUNNEL_SPAN) + TUNNEL_SPAN) % TUNNEL_SPAN) + 0.85;
    drawItems.push({ node, relZ: wrapped });
  }
  drawItems.sort((a, b) => b.relZ - a.relZ);

  for (const item of drawItems) {
    const bob = reducedMotion ? 0 : Math.sin(time * 1.4 + item.node.angle * 2) * 0.09;
    const x = Math.cos(item.node.angle) * item.node.radius;
    const y = Math.sin(item.node.angle) * item.node.radius * 0.72 + bob;
    const projected = project3D(x, y, item.relZ, cx, cy, focal);
    const size = Math.max(3.2, Math.min(20, projected.scale * 0.22));
    const alpha = Math.max(0.15, Math.min(1, 1.15 - item.relZ / TUNNEL_SPAN));

    if (item.node.kind === 'quarantine') {
      drawQuarantinePod(ctx, projected, size, item.node.label, alpha);
    } else {
      drawCrystal(ctx, projected, size, item.node.fresh, item.node.label, alpha);
    }
  }

  if (waveProgress >= 0 && waveProgress <= 1) {
    ctx.fillStyle = '#3f9d6b';
    ctx.font = '500 11px "JetBrains Mono", ui-monospace, monospace';
    ctx.textAlign = 'left';
    ctx.fillText('APPEND-ONLY GARDENER WAVE: 0 FILES OVERWRITTEN', 16, 24);
  }
}
