import {
  LAYERS,
  type LayerSpec,
  type Point2D,
  type SimulationMode,
  type StackRenderState,
  drawQuad,
  projectIso,
} from './isometricStackLayers';

export type { SimulationMode, StackRenderState };

function drawSlab(
  ctx: CanvasRenderingContext2D,
  layer: LayerSpec,
  zBase: number,
  cx: number,
  cy: number,
  scale: number,
  tiltX: number,
  tiltY: number,
  highlight: boolean,
  compact: boolean,
): void {
  const half = 1.08;
  const thick = 0.13;
  const p = (x: number, y: number, z: number): Point2D =>
    projectIso(x, y, z, cx, cy, scale, tiltX, tiltY);

  const t0 = p(-half, -half, zBase + thick);
  const t1 = p(half, -half, zBase + thick);
  const t2 = p(half, half, zBase + thick);
  const t3 = p(-half, half, zBase + thick);
  const b1 = p(half, -half, zBase);
  const b2 = p(half, half, zBase);
  const b3 = p(-half, half, zBase);

  const rim = highlight ? layer.accent : '#464250';
  drawQuad(ctx, [t3, t2, b2, b3], layer.fillLeft, rim, 1);
  drawQuad(ctx, [t2, t1, b1, b2], layer.fillRight, rim, 1);
  drawQuad(ctx, [t0, t1, t2, t3], layer.fillTop, layer.accent, highlight ? 1.8 : 1.1);

  ctx.strokeStyle = 'rgba(251, 247, 239, 0.08)';
  ctx.lineWidth = 1;
  for (let i = -2; i <= 2; i += 1) {
    const offset = i * 0.36;
    const g0 = p(offset, -half, zBase + thick);
    const g1 = p(offset, half, zBase + thick);
    ctx.beginPath();
    ctx.moveTo(g0.x, g0.y);
    ctx.lineTo(g1.x, g1.y);
    ctx.stroke();
  }

  const anchor = p(half, -0.1, zBase + thick * 0.5);
  const labelX = Math.min(cx + scale * 1.82, anchor.x + (compact ? 26 : 52));
  ctx.strokeStyle = highlight ? layer.accent : 'rgba(156, 150, 140, 0.45)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(anchor.x, anchor.y);
  ctx.lineTo(labelX - 8, anchor.y);
  ctx.stroke();

  ctx.fillStyle = layer.accent;
  ctx.beginPath();
  ctx.arc(anchor.x, anchor.y, 2.5, 0, Math.PI * 2);
  ctx.fill();

  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#fbf7ef';
  ctx.font = compact
    ? '500 11px Inter, system-ui, sans-serif'
    : '500 13px Inter, system-ui, sans-serif';
  ctx.fillText(layer.label, labelX, anchor.y - (compact ? 0 : 7));

  if (!compact) {
    ctx.fillStyle = '#9c968c';
    ctx.font = '400 11px "JetBrains Mono", ui-monospace, monospace';
    ctx.fillText(layer.detail, labelX, anchor.y + 9);
  }
}

export function renderIsometricStack(ctx: CanvasRenderingContext2D, state: StackRenderState): void {
  const { width, height, time, explode, tiltX, tiltY, mode, reducedMotion } = state;
  ctx.clearRect(0, 0, width, height);

  const compact = width < 580;
  const cx = compact ? width * 0.36 : width * 0.38;
  const cy = height * 0.68;
  const scale = Math.min(width * (compact ? 0.155 : 0.145), height * 0.24);
  const gap = 0.42 + explode * 0.64;
  const layerZ = [0, gap, gap * 2, gap * 3];

  const bgGrad = ctx.createRadialGradient(cx, height * 0.5, 16, cx, height * 0.5, width * 0.65);
  bgGrad.addColorStop(0, 'rgba(39, 36, 46, 0.55)');
  bgGrad.addColorStop(1, 'rgba(5, 5, 7, 0)');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, width, height);

  const railOffsets: readonly [number, number][] = [
    [-0.45, -0.45],
    [0, 0],
    [0.45, 0.45],
  ];
  const zTop = (layerZ[3] ?? gap * 3) + 0.26;
  const zBottom = -0.04;

  for (const [rx, ry] of railOffsets) {
    const pTop = projectIso(rx, ry, zTop, cx, cy, scale, tiltX, tiltY);
    const pBot = projectIso(rx, ry, zBottom, cx, cy, scale, tiltX, tiltY);
    ctx.strokeStyle = 'rgba(140, 169, 216, 0.24)';
    ctx.lineWidth = 1.25;
    ctx.setLineDash([4, 5]);
    ctx.beginPath();
    ctx.moveTo(pTop.x, pTop.y);
    ctx.lineTo(pBot.x, pBot.y);
    ctx.stroke();
  }
  ctx.setLineDash([]);

  for (let i = 0; i < LAYERS.length; i += 1) {
    const layer = LAYERS[i];
    const zVal = layerZ[i];
    if (!layer || zVal === undefined) {
      continue;
    }
    const highlight =
      (mode === 'injection' && i === 0) || (mode === 'illegal' && (i === 1 || i === 3));
    drawSlab(ctx, layer, zVal, cx, cy, scale, tiltX, tiltY, highlight, compact);
  }

  const phase = reducedMotion ? 0.55 : (time * 0.42) % 1;

  if (mode === 'normal') {
    for (let idx = 0; idx < railOffsets.length; idx += 1) {
      const offset = railOffsets[idx];
      if (!offset) {
        continue;
      }
      const pFrac = (phase + idx * 0.33) % 1;
      const z = zTop - pFrac * (zTop - 0.14);
      const pt = projectIso(offset[0], offset[1], z, cx, cy, scale, tiltX, tiltY);
      ctx.fillStyle = idx === 1 ? '#3f9d6b' : '#8ca9d8';
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, 4.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(251, 247, 239, 0.65)';
      ctx.lineWidth = 1;
      ctx.stroke();
    }
    return;
  }

  if (mode === 'injection') {
    const guardZ = (layerZ[0] ?? 0) + 0.28;
    const travel = Math.min(phase * 1.4, 1);
    const hitPt = projectIso(0, 0, zTop - travel * (zTop - guardZ), cx, cy, scale, tiltX, tiltY);
    const shieldPt = projectIso(0, 0, guardZ, cx, cy, scale, tiltX, tiltY);

    ctx.strokeStyle = 'rgba(226, 90, 68, 0.85)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(shieldPt.x, shieldPt.y, scale * 0.55, scale * 0.22, 0, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = '#e0922e';
    ctx.beginPath();
    ctx.arc(hitPt.x, hitPt.y, 5.2, 0, Math.PI * 2);
    ctx.fill();

    if (travel >= 0.96 || reducedMotion) {
      const ripple = reducedMotion ? 0.6 : Math.max(0, (phase - 0.68) * 3.1);
      ctx.strokeStyle = 'rgba(226, 90, 68, 0.72)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.ellipse(
        shieldPt.x,
        shieldPt.y,
        scale * (0.4 + ripple * 0.5),
        scale * (0.16 + ripple * 0.18),
        0,
        0,
        Math.PI * 2,
      );
      ctx.stroke();
    }

    ctx.fillStyle = '#e25a44';
    ctx.font = '500 11px "JetBrains Mono", ui-monospace, monospace';
    ctx.textAlign = 'center';
    ctx.fillText('BLOCKED AT 01 SECURITY GUARDS', shieldPt.x, shieldPt.y - 16);
    return;
  }

  const start = projectIso(-0.95, 0.3, (layerZ[1] ?? gap) + 0.16, cx, cy, scale, tiltX, tiltY);
  const end = projectIso(-0.95, 0.3, (layerZ[3] ?? gap * 3) + 0.12, cx, cy, scale, tiltX, tiltY);
  const midX = start.x - scale * 0.72;
  const midY = (start.y + end.y) * 0.5;

  ctx.strokeStyle = '#d9534f';
  ctx.lineWidth = 2;
  ctx.setLineDash([6, 4]);
  ctx.beginPath();
  ctx.moveTo(start.x, start.y);
  ctx.quadraticCurveTo(midX, midY, end.x, end.y);
  ctx.stroke();
  ctx.setLineDash([]);

  const crossX = midX + scale * 0.36;
  ctx.strokeStyle = '#e25a44';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(crossX - 8, midY - 8);
  ctx.lineTo(crossX + 8, midY + 8);
  ctx.moveTo(crossX + 8, midY - 8);
  ctx.lineTo(crossX - 8, midY + 8);
  ctx.stroke();

  ctx.fillStyle = '#e25a44';
  ctx.font = '500 11px "JetBrains Mono", ui-monospace, monospace';
  ctx.textAlign = 'left';
  ctx.fillText('DENIED: import-linter', Math.max(12, crossX - 18), midY - 16);
}
