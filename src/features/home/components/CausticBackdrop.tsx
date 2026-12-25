import { useEffect, useRef, useState } from 'react';
import { useInViewport } from '../../../lib/hooks/useInViewport';
import { useReducedMotion } from '../../../lib/hooks/useReducedMotion';
import { CAUSTIC_FRAGMENT_SHADER } from '../../../lib/webgl/causticShader';
import { createQuadProgram } from '../../../lib/webgl/createQuadProgram';
import styles from './CausticBackdrop.module.css';

export type CausticPreset = 'flow' | 'alert' | 'sandbox';

export interface CausticBackdropProps {
  pointerX: number;
  pointerY: number;
  preset?: CausticPreset;
  warp?: number;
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

    let dims = quad.resize(wrap.clientWidth, wrap.clientHeight, 1.5);
    const resizeObserver = new ResizeObserver(() => {
      dims = quad.resize(wrap.clientWidth, wrap.clientHeight, 1.5);
    });
    resizeObserver.observe(wrap);

    const uRes = quad.gl.getUniformLocation(quad.program, 'uRes');
    const uTime = quad.gl.getUniformLocation(quad.program, 'uTime');
    const uMouse = quad.gl.getUniformLocation(quad.program, 'uMouse');
    const uPreset = quad.gl.getUniformLocation(quad.program, 'uPreset');
    const uWarp = quad.gl.getUniformLocation(quad.program, 'uWarp');

    let rafId = 0;
    const render = (now: number): void => {
      const u = uniformsRef.current;
      quad.gl.useProgram(quad.program);
      quad.gl.uniform2f(uRes, dims.width, dims.height);
      quad.gl.uniform1f(uTime, now * 0.001);
      quad.gl.uniform2f(uMouse, u.x, u.y);
      quad.gl.uniform1f(uPreset, u.preset);
      quad.gl.uniform1f(uWarp, u.warp);
      quad.draw();
      if (isInView) {
        rafId = window.requestAnimationFrame(render);
      }
    };

    if (isInView) {
      rafId = window.requestAnimationFrame(render);
    }

    return () => {
      window.cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      quad.dispose();
    };
  }, [isInView, isReduced]);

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
