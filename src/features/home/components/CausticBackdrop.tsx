import { useCallback, useEffect, useRef, useState } from 'react';
import { useInViewport } from '../../../lib/hooks/useInViewport';
import { useReducedMotion } from '../../../lib/hooks/useReducedMotion';
import { CAUSTIC_FRAGMENT_SHADER } from '../../../lib/webgl/causticShader';
import { type QuadProgram, createQuadProgram } from '../../../lib/webgl/createQuadProgram';
import styles from './CausticBackdrop.module.css';

export type CausticPreset = 'flow' | 'alert' | 'sandbox';

export interface CausticBackdropProps {
  pointerX: number;
  pointerY: number;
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
  pointerX,
  pointerY,
  preset = 'flow',
  warp = 1.75,
}: CausticBackdropProps) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const gpuRef = useRef<CausticGpu | null>(null);
  const [hasWebGL, setHasWebGL] = useState<boolean>(true);
  const isInView = useInViewport(wrapRef);
  const isReduced = useReducedMotion();

  const uniformsRef = useRef({
    x: pointerX,
    y: pointerY,
    preset: PRESET_INDEX[preset],
    warp,
  });
  uniformsRef.current.x = pointerX;
  uniformsRef.current.y = pointerY;
  uniformsRef.current.preset = PRESET_INDEX[preset];
  uniformsRef.current.warp = warp;

  const renderFrame = useCallback((sec: number): void => {
    const gpu = gpuRef.current;
    if (!gpu) return;
    const u = uniformsRef.current;
    gpu.quad.gl.useProgram(gpu.quad.program);
    gpu.quad.gl.uniform2f(gpu.uRes, gpu.width, gpu.height);
    gpu.quad.gl.uniform1f(gpu.uTime, sec);
    gpu.quad.gl.uniform2f(gpu.uMouse, u.x, u.y);
    gpu.quad.gl.uniform1f(gpu.uPreset, u.preset);
    gpu.quad.gl.uniform1f(gpu.uWarp, u.warp);
    gpu.quad.draw();
  }, []);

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

    const dims = quad.resize(wrap.clientWidth, wrap.clientHeight, 1.5);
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
      const next = quad.resize(wrap.clientWidth, wrap.clientHeight, 1.5);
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
    if (!isInView || isReduced) {
      return;
    }
    let rafId = 0;
    const tick = (now: number): void => {
      renderFrame(now * 0.001);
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
