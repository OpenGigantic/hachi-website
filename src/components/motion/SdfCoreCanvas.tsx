import { type PointerEvent, useCallback, useEffect, useId, useRef, useState } from 'react';
import { useInViewport } from '../../lib/hooks/useInViewport';
import { useReducedMotion } from '../../lib/hooks/useReducedMotion';
import { usePerformanceBudget } from '../../lib/perf/usePerformanceBudget';
import { type QuadProgram, createQuadProgram } from '../../lib/webgl/createQuadProgram';
import { SDF_CORE_FRAGMENT_SHADER } from '../../lib/webgl/sdfCoreShader';
import { Button } from '../ui/Button';
import styles from './SdfCoreCanvas.module.css';

export type SdfPassMode = 0 | 1 | 2;

export interface SdfCoreCanvasProps {
  initialMode?: SdfPassMode;
}

interface PassOption {
  readonly mode: SdfPassMode;
  readonly label: string;
}

interface UniformHandles {
  readonly res: WebGLUniformLocation | null;
  readonly time: WebGLUniformLocation | null;
  readonly rot: WebGLUniformLocation | null;
  readonly mode: WebGLUniformLocation | null;
  readonly twist: WebGLUniformLocation | null;
  readonly cell: WebGLUniformLocation | null;
  readonly maxSteps: WebGLUniformLocation | null;
}

interface GpuHandle {
  readonly quad: QuadProgram;
  readonly uniforms: UniformHandles;
  width: number;
  height: number;
}

const PASS_OPTIONS: readonly PassOption[] = [
  { mode: 0, label: 'Volumetric SDF' },
  { mode: 1, label: '4x4 Bayer Dither' },
  { mode: 2, label: 'GPU ASCII' },
];

export function SdfCoreCanvas({ initialMode = 0 }: SdfCoreCanvasProps) {
  const twistId = useId();
  const cellId = useId();
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const gpuRef = useRef<GpuHandle | null>(null);
  const [hasWebGL, setHasWebGL] = useState<boolean>(true);
  const [passMode, setPassMode] = useState<SdfPassMode>(initialMode);
  const [twist, setTwist] = useState<number>(1.35);
  const [cellSize, setCellSize] = useState<number>(6);
  const [isDragging, setIsDragging] = useState<boolean>(false);

  const isInView = useInViewport(wrapRef);
  const isReduced = useReducedMotion();
  const { budget, reportFrameMs } = usePerformanceBudget();

  const rotRef = useRef({ x: 0.45, y: 0.25 });
  const dragRef = useRef({ active: false, lastX: 0, lastY: 0 });
  const elapsedRef = useRef<number>(0.6);
  const modeRef = useRef<SdfPassMode>(passMode);
  const twistRef = useRef<number>(twist);
  const cellRef = useRef<number>(cellSize);
  const budgetRef = useRef(budget);

  modeRef.current = passMode;
  twistRef.current = twist;
  cellRef.current = cellSize;
  budgetRef.current = budget;

  const drawFrame = useCallback((): void => {
    const handle = gpuRef.current;
    if (!handle) {
      return;
    }
    const start = performance.now();
    const { quad, uniforms, width, height } = handle;
    quad.gl.useProgram(quad.program);
    quad.gl.uniform2f(uniforms.res, width, height);
    quad.gl.uniform1f(uniforms.time, elapsedRef.current);
    quad.gl.uniform2f(uniforms.rot, rotRef.current.x, rotRef.current.y);
    quad.gl.uniform1f(uniforms.mode, modeRef.current);
    quad.gl.uniform1f(uniforms.twist, twistRef.current);
    quad.gl.uniform1f(uniforms.cell, cellRef.current);
    quad.gl.uniform1f(uniforms.maxSteps, budgetRef.current.sdfSteps);
    quad.draw();
    reportFrameMs(performance.now() - start);
  }, [reportFrameMs]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const wrap = wrapRef.current;
    if (!canvas || !wrap) {
      return;
    }

    const quad = createQuadProgram(canvas, SDF_CORE_FRAGMENT_SHADER);
    if (!quad) {
      setHasWebGL(false);
      return;
    }
    setHasWebGL(true);

    const dims = quad.resize(wrap.clientWidth, wrap.clientHeight, budgetRef.current.shaderScale);
    const handle: GpuHandle = {
      quad,
      uniforms: {
        res: quad.gl.getUniformLocation(quad.program, 'uRes'),
        time: quad.gl.getUniformLocation(quad.program, 'uTime'),
        rot: quad.gl.getUniformLocation(quad.program, 'uRot'),
        mode: quad.gl.getUniformLocation(quad.program, 'uMode'),
        twist: quad.gl.getUniformLocation(quad.program, 'uTwist'),
        cell: quad.gl.getUniformLocation(quad.program, 'uCell'),
        maxSteps: quad.gl.getUniformLocation(quad.program, 'uMaxSteps'),
      },
      width: dims.width,
      height: dims.height,
    };
    gpuRef.current = handle;

    const resizeObserver = new ResizeObserver(() => {
      const next = quad.resize(wrap.clientWidth, wrap.clientHeight, budgetRef.current.shaderScale);
      handle.width = next.width;
      handle.height = next.height;
      drawFrame();
    });
    resizeObserver.observe(wrap);

    drawFrame();

    return () => {
      resizeObserver.disconnect();
      gpuRef.current = null;
      quad.dispose();
    };
  }, [drawFrame]);

  useEffect(() => {
    if (!isInView) {
      return;
    }
    if (isReduced) {
      drawFrame();
      return;
    }

    const wrap = wrapRef.current;
    const handle = gpuRef.current;
    if (wrap && handle) {
      const next = handle.quad.resize(wrap.clientWidth, wrap.clientHeight, budget.shaderScale);
      handle.width = next.width;
      handle.height = next.height;
    }

    let rafId = 0;
    let lastTimestamp = performance.now();
    let lastDraw = 0;
    const tick = (now: number): void => {
      const minInterval = 1000 / budgetRef.current.targetFps;
      if (now - lastDraw >= minInterval) {
        const deltaSec = Math.min(0.1, Math.max(0, (now - lastTimestamp) * 0.001));
        lastTimestamp = now;
        lastDraw = now;
        elapsedRef.current += deltaSec;
        drawFrame();
      }
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => {
      window.cancelAnimationFrame(rafId);
    };
  }, [isInView, isReduced, budget.shaderScale, drawFrame]);

  const handlePointerDown = (event: PointerEvent<HTMLCanvasElement>): void => {
    event.currentTarget.setPointerCapture(event.pointerId);
    dragRef.current = { active: true, lastX: event.clientX, lastY: event.clientY };
    setIsDragging(true);
  };

  const handlePointerMove = (event: PointerEvent<HTMLCanvasElement>): void => {
    if (!dragRef.current.active) {
      return;
    }
    const dx = event.clientX - dragRef.current.lastX;
    const dy = event.clientY - dragRef.current.lastY;
    dragRef.current.lastX = event.clientX;
    dragRef.current.lastY = event.clientY;
    rotRef.current.x += dx * 0.01;
    rotRef.current.y = Math.max(-1.4, Math.min(1.4, rotRef.current.y + dy * 0.01));
    if (isReduced || !isInView) {
      drawFrame();
    }
  };

  const handlePointerUp = (event: PointerEvent<HTMLCanvasElement>): void => {
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
    dragRef.current.active = false;
    setIsDragging(false);
  };

  return (
    <div className={styles.shell}>
      <span className={styles.tickTopLeft} aria-hidden="true" />
      <span className={styles.tickBottomRight} aria-hidden="true" />

      <div ref={wrapRef} className={styles.viewport}>
        {hasWebGL ? (
          <>
            <canvas
              ref={canvasRef}
              className={`${styles.canvas} ${isDragging ? styles.canvasDragging : ''}`}
              aria-label="Interactive GPU raymarched SDF core. Drag to orbit."
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerCancel={handlePointerUp}
            />
            <span className={styles.hint}>
              {isReduced ? 'Static frame · Drag to orbit' : 'Drag to orbit · GPU GLSL'}
            </span>
          </>
        ) : (
          <div className={styles.fallback}>
            WebGL is unavailable in this browser. Interactive controls remain available.
          </div>
        )}
      </div>

      <div className={styles.controls}>
        <fieldset className={styles.passRow} aria-label="GPU render pass">
          {PASS_OPTIONS.map((option) => (
            <Button
              key={option.mode}
              size="sm"
              variant={passMode === option.mode ? 'primary' : 'secondary'}
              aria-pressed={passMode === option.mode}
              onClick={() => {
                modeRef.current = option.mode;
                setPassMode(option.mode);
                drawFrame();
              }}
            >
              {option.label}
            </Button>
          ))}
        </fieldset>

        <div className={styles.sliderGrid}>
          <div className={styles.sliderRow}>
            <label htmlFor={twistId} className={styles.sliderLabel}>
              Twist
            </label>
            <input
              id={twistId}
              type="range"
              min={0.2}
              max={3.0}
              step={0.1}
              value={twist}
              onChange={(event) => {
                const next = Number(event.target.value);
                twistRef.current = next;
                setTwist(next);
                drawFrame();
              }}
              className={styles.slider}
            />
            <span className={styles.sliderValue}>{twist.toFixed(1)}</span>
          </div>

          <div className={styles.sliderRow}>
            <label htmlFor={cellId} className={styles.sliderLabel}>
              Cell
            </label>
            <input
              id={cellId}
              type="range"
              min={3}
              max={12}
              step={1}
              value={cellSize}
              onChange={(event) => {
                const next = Number(event.target.value);
                cellRef.current = next;
                setCellSize(next);
                drawFrame();
              }}
              className={styles.slider}
            />
            <span className={styles.sliderValue}>{cellSize} px</span>
          </div>
        </div>
      </div>
    </div>
  );
}
