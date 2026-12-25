import { useCallback, useEffect, useRef, useState } from 'react';
import { useInViewport } from '../../lib/hooks/useInViewport';
import { useReducedMotion } from '../../lib/hooks/useReducedMotion';
import { usePerformanceBudget } from '../../lib/perf/usePerformanceBudget';
import { type QuadProgram, createQuadProgram } from '../../lib/webgl/createQuadProgram';
import { MASCOT_FRAGMENT_SHADER } from '../../lib/webgl/mascotShader';
import { HachiMark } from '../brand/HachiMark';
import styles from './AsciiMascotCanvas.module.css';

export type MascotPose = 'watch' | 'working' | 'blocked' | 'resting';

export interface AsciiMascotCanvasProps {
  pose?: MascotPose;
  mode?: 'ascii' | 'solid';
  height?: number;
  caption?: string;
}

interface MascotGpu {
  readonly quad: QuadProgram;
  readonly uRes: WebGLUniformLocation | null;
  readonly uTime: WebGLUniformLocation | null;
  readonly uRot: WebGLUniformLocation | null;
  readonly uLook: WebGLUniformLocation | null;
  readonly uPose: WebGLUniformLocation | null;
  readonly uMode: WebGLUniformLocation | null;
  readonly uMaxSteps: WebGLUniformLocation | null;
  width: number;
  height: number;
}

const POSE_INDEX: Record<MascotPose, number> = {
  watch: 0,
  working: 1,
  blocked: 2,
  resting: 3,
};

export function AsciiMascotCanvas({
  pose = 'watch',
  mode = 'ascii',
  height = 220,
  caption = 'Hachi is on watch',
}: AsciiMascotCanvasProps) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const gpuRef = useRef<MascotGpu | null>(null);
  const [hasWebGL, setHasWebGL] = useState<boolean>(true);
  const isInView = useInViewport(wrapRef);
  const isReduced = useReducedMotion();
  const { budget, reportFrameMs } = usePerformanceBudget();
  const budgetRef = useRef(budget);
  budgetRef.current = budget;

  const stateRef = useRef({
    rotX: 0,
    rotY: 0,
    lookX: 0,
    lookY: 0,
    isDragging: false,
    lastX: 0,
    lastY: 0,
    pose: POSE_INDEX[pose],
    mode: mode === 'ascii' ? 0 : 1,
  });

  stateRef.current.pose = POSE_INDEX[pose];
  stateRef.current.mode = mode === 'ascii' ? 0 : 1;

  const renderFrame = useCallback(
    (sec: number): void => {
      const gpu = gpuRef.current;
      if (!gpu) return;
      const start = performance.now();
      const s = stateRef.current;
      gpu.quad.gl.useProgram(gpu.quad.program);
      gpu.quad.gl.uniform2f(gpu.uRes, gpu.width, gpu.height);
      gpu.quad.gl.uniform1f(gpu.uTime, sec);
      gpu.quad.gl.uniform2f(gpu.uRot, s.rotX, s.rotY);
      gpu.quad.gl.uniform2f(gpu.uLook, s.lookX, s.lookY);
      gpu.quad.gl.uniform1f(gpu.uPose, s.pose);
      gpu.quad.gl.uniform1f(gpu.uMode, s.mode);
      gpu.quad.gl.uniform1f(gpu.uMaxSteps, budgetRef.current.sdfSteps);
      gpu.quad.draw();
      reportFrameMs(performance.now() - start);
    },
    [reportFrameMs],
  );

  useEffect(() => {
    const canvas = canvasRef.current;
    const wrap = wrapRef.current;
    if (!canvas || !wrap) {
      return;
    }

    const quad = createQuadProgram(canvas, MASCOT_FRAGMENT_SHADER);
    if (!quad) {
      setHasWebGL(false);
      return;
    }
    setHasWebGL(true);

    const dims = quad.resize(wrap.clientWidth, wrap.clientHeight, budgetRef.current.shaderScale);
    const gpu: MascotGpu = {
      quad,
      uRes: quad.gl.getUniformLocation(quad.program, 'uRes'),
      uTime: quad.gl.getUniformLocation(quad.program, 'uTime'),
      uRot: quad.gl.getUniformLocation(quad.program, 'uRot'),
      uLook: quad.gl.getUniformLocation(quad.program, 'uLook'),
      uPose: quad.gl.getUniformLocation(quad.program, 'uPose'),
      uMode: quad.gl.getUniformLocation(quad.program, 'uMode'),
      uMaxSteps: quad.gl.getUniformLocation(quad.program, 'uMaxSteps'),
      width: dims.width,
      height: dims.height,
    };
    gpuRef.current = gpu;

    const resizeObserver = new ResizeObserver(() => {
      const next = quad.resize(wrap.clientWidth, wrap.clientHeight, budgetRef.current.shaderScale);
      gpu.width = next.width;
      gpu.height = next.height;
      renderFrame(isReduced ? 1.2 : performance.now() * 0.001);
    });
    resizeObserver.observe(wrap);
    renderFrame(1.2);

    return () => {
      resizeObserver.disconnect();
      gpuRef.current = null;
      quad.dispose();
    };
  }, [isReduced, renderFrame]);

  useEffect(() => {
    if (!isInView) {
      return;
    }
    if (isReduced) {
      renderFrame(1.2);
      return;
    }
    const wrap = wrapRef.current;
    const gpu = gpuRef.current;
    if (wrap && gpu) {
      const next = gpu.quad.resize(wrap.clientWidth, wrap.clientHeight, budget.shaderScale);
      gpu.width = next.width;
      gpu.height = next.height;
    }

    let rafId = 0;
    let lastDraw = 0;
    const tick = (now: number): void => {
      const minInterval = 1000 / budgetRef.current.targetFps;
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
  }, [isInView, isReduced, budget.shaderScale, renderFrame]);

  return (
    <div ref={wrapRef} className={styles.wrap} style={{ height: `${height}px` }}>
      {hasWebGL ? (
        <canvas
          ref={canvasRef}
          className={styles.canvas}
          aria-label={caption}
          onPointerDown={(e) => {
            stateRef.current.isDragging = true;
            stateRef.current.lastX = e.clientX;
            stateRef.current.lastY = e.clientY;
          }}
          onPointerUp={() => {
            stateRef.current.isDragging = false;
          }}
          onPointerLeave={() => {
            stateRef.current.isDragging = false;
          }}
          onPointerMove={(e) => {
            const rect = e.currentTarget.getBoundingClientRect();
            if (stateRef.current.isDragging) {
              stateRef.current.rotX += (e.clientX - stateRef.current.lastX) * 0.01;
              stateRef.current.rotY = Math.max(
                -0.7,
                Math.min(0.7, stateRef.current.rotY + (e.clientY - stateRef.current.lastY) * 0.01),
              );
              stateRef.current.lastX = e.clientX;
              stateRef.current.lastY = e.clientY;
            } else {
              stateRef.current.lookX =
                ((e.clientX - rect.left) / Math.max(1, rect.width) - 0.5) * 2;
              stateRef.current.lookY =
                ((e.clientY - rect.top) / Math.max(1, rect.height) - 0.5) * 2;
            }
          }}
        />
      ) : (
        <div className={styles.fallback}>
          <HachiMark size={48} label={caption} />
          <span>{caption}</span>
        </div>
      )}
      <span className={styles.caption}>{caption}</span>
    </div>
  );
}
