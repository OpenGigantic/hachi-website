import { useEffect, useRef, useState } from 'react';
import { useInViewport } from '../../lib/hooks/useInViewport';
import { useReducedMotion } from '../../lib/hooks/useReducedMotion';
import { createQuadProgram } from '../../lib/webgl/createQuadProgram';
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
  const [hasWebGL, setHasWebGL] = useState<boolean>(true);
  const isInView = useInViewport(wrapRef);
  const isReduced = useReducedMotion();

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

    let dims = quad.resize(wrap.clientWidth, wrap.clientHeight, 1.75);
    const resizeObserver = new ResizeObserver(() => {
      dims = quad.resize(wrap.clientWidth, wrap.clientHeight, 1.75);
    });
    resizeObserver.observe(wrap);

    const uRes = quad.gl.getUniformLocation(quad.program, 'uRes');
    const uTime = quad.gl.getUniformLocation(quad.program, 'uTime');
    const uRot = quad.gl.getUniformLocation(quad.program, 'uRot');
    const uLook = quad.gl.getUniformLocation(quad.program, 'uLook');
    const uPose = quad.gl.getUniformLocation(quad.program, 'uPose');
    const uMode = quad.gl.getUniformLocation(quad.program, 'uMode');

    let rafId = 0;
    const render = (now: number): void => {
      const s = stateRef.current;
      const sec = isReduced ? 1.2 : now * 0.001;
      quad.gl.useProgram(quad.program);
      quad.gl.uniform2f(uRes, dims.width, dims.height);
      quad.gl.uniform1f(uTime, sec);
      quad.gl.uniform2f(uRot, s.rotX, s.rotY);
      quad.gl.uniform2f(uLook, s.lookX, s.lookY);
      quad.gl.uniform1f(uPose, s.pose);
      quad.gl.uniform1f(uMode, s.mode);
      quad.draw();

      if (isInView && !isReduced) {
        rafId = window.requestAnimationFrame(render);
      }
    };

    rafId = window.requestAnimationFrame(render);
    return () => {
      window.cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      quad.dispose();
    };
  }, [isInView, isReduced]);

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
