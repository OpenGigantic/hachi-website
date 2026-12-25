export type SimulationMode = 'normal' | 'injection' | 'illegal';

export interface StackRenderState {
  width: number;
  height: number;
  time: number;
  explode: number;
  tiltX: number;
  tiltY: number;
  mode: SimulationMode;
  reducedMotion: boolean;
}

export interface LayerSpec {
  id: string;
  label: string;
  detail: string;
  accent: string;
  fillTop: string;
  fillLeft: string;
  fillRight: string;
}

export interface Point2D {
  x: number;
  y: number;
}

export const LAYERS: readonly LayerSpec[] = [
  {
    id: '01',
    label: '01 Security Guards',
    detail: 'device-permissions.og · keyring · sanitizer',
    accent: '#e25a44',
    fillTop: 'rgba(226, 90, 68, 0.16)',
    fillLeft: 'rgba(226, 90, 68, 0.24)',
    fillRight: 'rgba(130, 48, 36, 0.34)',
  },
  {
    id: '02',
    label: '02 Core Engine',
    detail: 'orchestrator · loop · og_engine',
    accent: '#8ca9d8',
    fillTop: 'rgba(140, 169, 216, 0.14)',
    fillLeft: 'rgba(140, 169, 216, 0.22)',
    fillRight: 'rgba(64, 84, 118, 0.32)',
  },
  {
    id: '03',
    label: '03 Service Layer',
    detail: 'gateway · client · sdk',
    accent: '#3f9d6b',
    fillTop: 'rgba(63, 157, 107, 0.14)',
    fillLeft: 'rgba(63, 157, 107, 0.22)',
    fillRight: 'rgba(34, 88, 60, 0.32)',
  },
  {
    id: '04',
    label: '04 Edges / Surfaces',
    detail: 'cli · tui · channels · web',
    accent: '#d7d1c6',
    fillTop: 'rgba(215, 209, 198, 0.12)',
    fillLeft: 'rgba(215, 209, 198, 0.18)',
    fillRight: 'rgba(92, 88, 82, 0.28)',
  },
];

export function projectIso(
  x: number,
  y: number,
  z: number,
  cx: number,
  cy: number,
  scale: number,
  tiltX: number,
  tiltY: number,
): Point2D {
  const cosA = Math.cos(0.68 + tiltX * 0.24);
  const sinA = Math.sin(0.68 + tiltX * 0.24);
  const rx = x * cosA - y * sinA;
  const ry = x * sinA + y * cosA;
  const isoX = (rx - ry) * 0.866;
  const isoY = (rx + ry) * (0.42 + tiltY * 0.1) - z;
  return { x: cx + isoX * scale, y: cy + isoY * scale };
}

export function drawQuad(
  ctx: CanvasRenderingContext2D,
  pts: readonly [Point2D, Point2D, Point2D, Point2D],
  fill: string,
  stroke: string,
  lineWidth = 1,
): void {
  ctx.beginPath();
  ctx.moveTo(pts[0].x, pts[0].y);
  ctx.lineTo(pts[1].x, pts[1].y);
  ctx.lineTo(pts[2].x, pts[2].y);
  ctx.lineTo(pts[3].x, pts[3].y);
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.strokeStyle = stroke;
  ctx.lineWidth = lineWidth;
  ctx.stroke();
}
