import { useEffect, useRef, useState } from 'react';
import { useInViewport } from '../../../lib/hooks/useInViewport';
import { useReducedMotion } from '../../../lib/hooks/useReducedMotion';
import { CAUSTIC_FRAGMENT_SHADER } from '../../../lib/webgl/causticShader';
import { createQuadProgram } from '../../../lib/webgl/createQuadProgram';
import styles from './CausticBackdrop.module.css';

export interface CausticBackdropProps {
  pointerX: number;
  pointerY: number;
}

export function CausticBackdrop({ pointerX, pointerY }: CausticBackdropProps) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [hasWebGL, setHasWebGL] = useState<boolean>(true);
  const isInView = useInViewport(wrapRef);
  const isReduced = useReducedMotion();

  const pointerRef = useRef({ x: pointerX, y: pointerY });
  pointerRef.current.x = pointerX;
  pointerRef.current.y = pointerY;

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

    let rafId = 0;
    const render = (now: number): void => {
      quad.gl.useProgram(quad.program);
      quad.gl.uniform2f(uRes, dims.width, dims.height);
      quad.gl.uniform1f(uTime, now * 0.001);
      quad.gl.uniform2f(uMouse, pointerRef.current.x, pointerRef.current.y);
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
