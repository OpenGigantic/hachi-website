import { type PointerEvent, useCallback, useEffect, useRef, useState } from 'react';
import { Button } from '../../../components/ui/Button';
import { useInViewport } from '../../../lib/hooks/useInViewport';
import { useReducedMotion } from '../../../lib/hooks/useReducedMotion';
import { type QuadProgram, createQuadProgram } from '../../../lib/webgl/createQuadProgram';
import { SDF_CORE_FRAGMENT_SHADER } from '../../../lib/webgl/sdfCoreShader';
import styles from './SdfCoreCanvas.module.css';

type GpuPassMode = 0 | 1 | 2;

interface PassOption {
  readonly mode: GpuPassMode;
  readonly label: string;
}

interface UniformHandles {
  readonly res: WebGLUniformLocation | null;
  readonly time: WebGLUniformLocation | null;
  readonly rot: WebGLUniformLocation | null;
  readonly mode: WebGLUniformLocation | null;
  readonly twist: WebGLUniformLocation | null;
  readonly cell: WebGLUniformLocation | null;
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

export function SdfCoreCanvas() {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const gpuRef = useRef<GpuHandle | null>(null);
  const [hasWebGL, setHasWebGL] = useState<boolean>(true);
  const [passMode, setPassMode] = useState<GpuPassMode>(0);
  const [twist, setTwist] = useState<number>(0.95);
  const [isDragging, setIsDragging] = useState<boolean>(false);

  const isInView = useInViewport(wrapRef);
  const isReduced = useReducedMotion();

  const rotRef = useRef({ x: 0.45, y: 0.25 });
  const dragRef = useRef({ active: false, lastX: 0, lastY: 0 });
  const elapsedRef = useRef<number>(0.6);
  const modeRef = useRef<GpuPassMode>(passMode);
  const twistRef = useRef<number>(twist);

  modeRef.current = passMode;
  twistRef.current = twist;

  const drawFrame = useCallback((): void => {
    const handle = gpuRef.current;
    if (!handle) {
      return;
    }
    const { quad, uniforms, width, height } = handle;
    quad.gl.useProgram(quad.program);
    quad.gl.uniform2f(uniforms.res, width, height);
    quad.gl.uniform1f(uniforms.time, elapsedRef.current);
    quad.gl.uniform2f(uniforms.rot, rotRef.current.x, rotRef.current.y);
    quad.gl.uniform1f(uniforms.mode, modeRef.current);
    quad.gl.uniform1f(uniforms.twist, twistRef.current);
    quad.gl.uniform1f(uniforms.cell, 6.0);
    quad.draw();
  }, []);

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

    const dims = quad.resize(wrap.clientWidth, wrap.clientHeight, 1.5);
    const handle: GpuHandle = {
      quad,
      uniforms: {
        res: quad.gl.getUniformLocation(quad.program, 'uRes'),
        time: quad.gl.getUniformLocation(quad.program, 'uTime'),
        rot: quad.gl.getUniformLocation(quad.program, 'uRot'),
        mode: quad.gl.getUniformLocation(quad.program, 'uMode'),
        twist: quad.gl.getUniformLocation(quad.program, 'uTwist'),
        cell: quad.gl.getUniformLocation(quad.program, 'uCell'),
      },
      width: dims.width,
      height: dims.height,
    };
    gpuRef.current = handle;

    const resizeObserver = new ResizeObserver(() => {
      const next = quad.resize(wrap.clientWidth, wrap.clientHeight, 1.5);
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

    let rafId = 0;
    let lastTimestamp = performance.now();
    const tick = (now: number): void => {
      const deltaSec = Math.min(0.1, Math.max(0, (now - lastTimestamp) * 0.001));
      lastTimestamp = now;
      elapsedRef.current += deltaSec;
      drawFrame();
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => {
      window.cancelAnimationFrame(rafId);
    };
  }, [isInView, isReduced, drawFrame]);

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
      <div ref={wrapRef} className={styles.viewport}>
        {hasWebGL ? (
          <>
            <canvas
              ref={canvasRef}
              className={`${styles.canvas} ${isDragging ? styles.canvasDragging : ''}`}
              aria-label="Interactive ObjectGraph signed distance field core. Drag to orbit."
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerCancel={handlePointerUp}
            />
            <span className={styles.hint}>
              {isReduced ? 'Static frame · Drag to orbit' : 'Drag to orbit · Pauses offscreen'}
            </span>
          </>
        ) : (
          <div className={styles.fallback}>
            WebGL is unavailable in this browser. The .og index router below remains interactive.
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

        <div className={styles.twistRow}>
          <label htmlFor="sdf-twist-slider" className={styles.twistLabel}>
            Torus twist
          </label>
          <input
            id="sdf-twist-slider"
            type="range"
            min={0}
            max={2.4}
            step={0.05}
            value={twist}
            onChange={(event) => {
              const nextTwist = Number(event.target.value);
              twistRef.current = nextTwist;
              setTwist(nextTwist);
              drawFrame();
            }}
            className={styles.twistSlider}
          />
          <span className={styles.twistValue}>{twist.toFixed(2)}</span>
        </div>
      </div>
    </div>
  );
}
