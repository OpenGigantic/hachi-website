import { type RefObject, useCallback, useEffect, useRef, useState } from 'react';
import { useInViewport } from '../../../lib/hooks/useInViewport';
import { useReducedMotion } from '../../../lib/hooks/useReducedMotion';
import { usePerformanceBudget } from '../../../lib/perf/usePerformanceBudget';
import { CAUSTIC_FRAGMENT_SHADER } from '../../../lib/webgl/causticShader';
import { type QuadProgram, createQuadProgram } from '../../../lib/webgl/createQuadProgram';
import styles from './CausticBackdrop.module.css';

export type CausticPreset = 'flow' | 'alert' | 'sandbox';

export interface PointerCoords {
  x: number;
  y: number;
}

export interface CausticBackdropProps {
  pointerRef: RefObject<PointerCoords>;
  preset?: CausticPreset;
  warp?: number;
}

interface CausticGpu {
  readonly quad: QuadProgram;
  readonly uRes: WebGLUniformLocation | null;
  readonly uTime: WebGLUniformLocation | null;
  readonly uMouse: WebGLUniformLocation | null;
  readonly uPreset: WebGLUniformLocation | null;
  readonly uWarp: WebGLUniformLocation | null;
  width: number;
  height: number;
}

const PRESET_INDEX: Record<CausticPreset, number> = {
  flow: 0,
  alert: 1,
  sandbox: 2,
};

export function CausticBackdrop({
  pointerRef,
  preset = 'flow',
  warp = 1.75,
}: CausticBackdropProps) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const gpuRef = useRef<CausticGpu | null>(null);
  const [hasWebGL, setHasWebGL] = useState<boolean>(true);
  const isInView = useInViewport(wrapRef);
  const isReduced = useReducedMotion();
  const { budget, reportFrameMs } = usePerformanceBudget();

  const uniformsRef = useRef({
    preset: PRESET_INDEX[preset],
    warp,
    scale: budget.causticScale,
    targetFps: budget.targetFps,
  });
  uniformsRef.current.preset = PRESET_INDEX[preset];
  uniformsRef.current.warp = warp;
  uniformsRef.current.scale = budget.causticScale;
  uniformsRef.current.targetFps = budget.targetFps;

  const renderFrame = useCallback(
    (sec: number): void => {
      const gpu = gpuRef.current;
      if (!gpu) return;
      const start = performance.now();
      const u = uniformsRef.current;
      const pt = pointerRef.current;
      gpu.quad.gl.useProgram(gpu.quad.program);
      gpu.quad.gl.uniform2f(gpu.uRes, gpu.width, gpu.height);
      gpu.quad.gl.uniform1f(gpu.uTime, sec);
      gpu.quad.gl.uniform2f(gpu.uMouse, pt.x, pt.y);
      gpu.quad.gl.uniform1f(gpu.uPreset, u.preset);
      gpu.quad.gl.uniform1f(gpu.uWarp, u.warp);
      gpu.quad.draw();
      reportFrameMs(performance.now() - start);
    },
    [pointerRef, reportFrameMs],
  );

  useEffect(() => {
    const canvas = canvasRef.current;
    const wrap = wrapRef.current;
    if (!canvas || !wrap || isReduced) {
      return;
    }

    const quad = createQuadProgram(canvas, CAUSTIC_FRAGMENT_SHADER);
    if (!quad) {
      setHasWebGL(false);
      return;
    }
    setHasWebGL(true);

    const dims = quad.resize(wrap.clientWidth, wrap.clientHeight, uniformsRef.current.scale);
    const gpu: CausticGpu = {
      quad,
      uRes: quad.gl.getUniformLocation(quad.program, 'uRes'),
      uTime: quad.gl.getUniformLocation(quad.program, 'uTime'),
      uMouse: quad.gl.getUniformLocation(quad.program, 'uMouse'),
      uPreset: quad.gl.getUniformLocation(quad.program, 'uPreset'),
      uWarp: quad.gl.getUniformLocation(quad.program, 'uWarp'),
      width: dims.width,
      height: dims.height,
    };
    gpuRef.current = gpu;

    const resizeObserver = new ResizeObserver(() => {
      const next = quad.resize(wrap.clientWidth, wrap.clientHeight, uniformsRef.current.scale);
      gpu.width = next.width;
      gpu.height = next.height;
      renderFrame(performance.now() * 0.001);
    });
    resizeObserver.observe(wrap);
    renderFrame(performance.now() * 0.001);

    return () => {
      resizeObserver.disconnect();
      gpuRef.current = null;
      quad.dispose();
    };
  }, [isReduced, renderFrame]);

  useEffect(() => {
    const wrap = wrapRef.current;
    const gpu = gpuRef.current;
    if (!wrap || !gpu) return;
    const next = gpu.quad.resize(wrap.clientWidth, wrap.clientHeight, budget.causticScale);
    gpu.width = next.width;
    gpu.height = next.height;
  }, [budget.causticScale]);

  useEffect(() => {
    if (!isInView || isReduced) {
      return;
    }
    let rafId = 0;
    let lastDraw = 0;
    const tick = (now: number): void => {
      const minInterval = 1000 / uniformsRef.current.targetFps;
      if (now - lastDraw >= minInterval) {
        lastDraw = now;
        renderFrame(now * 0.001);
      }
      rafId = window.requestAnimationFrame(tick);
    };
    rafId = window.requestAnimationFrame(tick);
    return () => {
      window.cancelAnimationFrame(rafId);
    };
  }, [isInView, isReduced, renderFrame]);

  return (
    <div ref={wrapRef} className={styles.backdrop} aria-hidden="true">
      {hasWebGL && !isReduced ? (
        <canvas ref={canvasRef} className={styles.canvas} />
      ) : (
        <div className={styles.fallback} />
      )}
    </div>
  );
}
