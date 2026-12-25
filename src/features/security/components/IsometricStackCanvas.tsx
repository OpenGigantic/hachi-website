import { type PointerEvent, useEffect, useId, useRef, useState } from 'react';
import { Button } from '../../../components/ui/Button';
import { type HachiStatus, StatusPill } from '../../../components/ui/StatusPill';
import { useInViewport } from '../../../lib/hooks/useInViewport';
import { useReducedMotion } from '../../../lib/hooks/useReducedMotion';
import styles from './IsometricStackCanvas.module.css';
import { type SimulationMode, renderIsometricStack } from './isometricStackRenderer';

interface ModeCopy {
  label: string;
  status: HachiStatus;
  summary: string;
}

const MODE_OPTIONS: readonly { id: SimulationMode; copy: ModeCopy }[] = [
  {
    id: 'normal',
    copy: {
      label: 'Normal Flow',
      status: 'on watch',
      summary:
        'Requests move downward from surfaces through the service layer and core engine, checked at every boundary by security guards.',
    },
  },
  {
    id: 'injection',
    copy: {
      label: 'Prompt Injection',
      status: 'blocked',
      summary:
        'Untrusted payload instructions are stripped and rejected by 01 Security Guards before any tool execution or credential lookup.',
    },
  },
  {
    id: 'illegal',
    copy: {
      label: 'Illegal Layer Import',
      status: 'blocked',
      summary:
        'import-linter rejects reverse imports from Core Engine or Service Layer up to Edges / Surfaces in CI before code merges.',
    },
  },
];

export function IsometricStackCanvas() {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const tiltRef = useRef<{ targetX: number; targetY: number; curX: number; curY: number }>({
    targetX: 0,
    targetY: 0,
    curX: 0,
    curY: 0,
  });

  const inViewport = useInViewport(containerRef);
  const reducedMotion = useReducedMotion();
  const [mode, setMode] = useState<SimulationMode>('normal');
  const [explodePct, setExplodePct] = useState<number>(58);
  const sliderId = useId();

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) {
      return;
    }

    const ctx = canvas.getContext('2d');
    if (!ctx) {
      return;
    }

    let width = container.clientWidth || 640;
    let height = container.clientHeight || 380;
    const syncSize = (): void => {
      const rect = container.getBoundingClientRect();
      width = Math.max(280, Math.floor(rect.width));
      height = Math.max(260, Math.floor(rect.height));
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    syncSize();
    const observer =
      typeof ResizeObserver !== 'undefined' ? new ResizeObserver(syncSize) : undefined;
    observer?.observe(container);

    let rafId = 0;
    const startTime = performance.now();

    const drawFrame = (now: number): void => {
      const tilt = tiltRef.current;
      const lerp = reducedMotion ? 1 : 0.08;
      tilt.curX += (tilt.targetX - tilt.curX) * lerp;
      tilt.curY += (tilt.targetY - tilt.curY) * lerp;

      renderIsometricStack(ctx, {
        width,
        height,
        time: (now - startTime) / 1000,
        explode: explodePct / 100,
        tiltX: tilt.curX,
        tiltY: tilt.curY,
        mode,
        reducedMotion,
      });

      if (inViewport && !reducedMotion) {
        rafId = window.requestAnimationFrame(drawFrame);
      }
    };

    drawFrame(performance.now());

    return () => {
      observer?.disconnect();
      if (rafId !== 0) {
        window.cancelAnimationFrame(rafId);
      }
    };
  }, [explodePct, inViewport, mode, reducedMotion]);

  const handlePointerMove = (event: PointerEvent<HTMLDivElement>): void => {
    if (reducedMotion) {
      return;
    }
    const rect = event.currentTarget.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) {
      return;
    }
    const nx = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    const ny = ((event.clientY - rect.top) / rect.height) * 2 - 1;
    tiltRef.current.targetX = Math.max(-1, Math.min(1, nx));
    tiltRef.current.targetY = Math.max(-1, Math.min(1, ny));
  };

  const handlePointerLeave = (): void => {
    tiltRef.current.targetX = 0;
    tiltRef.current.targetY = 0;
  };

  const activeEntry = MODE_OPTIONS.find((item) => item.id === mode) ?? MODE_OPTIONS[0];

  return (
    <section className={styles.panel} aria-label="Architecture layer enforcement simulation">
      <div className={styles.toolbar}>
        <fieldset className={styles.modeGroup} aria-label="Simulation mode">
          {MODE_OPTIONS.map((option) => (
            <Button
              key={option.id}
              size="sm"
              variant={mode === option.id ? 'primary' : 'secondary'}
              aria-pressed={mode === option.id}
              onClick={() => setMode(option.id)}
            >
              {option.copy.label}
            </Button>
          ))}
        </fieldset>

        <div className={styles.sliderWrap}>
          <label htmlFor={sliderId} className={styles.sliderLabel}>
            Explode separation
            <span className={styles.sliderValue}>{explodePct}%</span>
          </label>
          <input
            id={sliderId}
            type="range"
            min={0}
            max={100}
            value={explodePct}
            onChange={(event) => setExplodePct(Number(event.target.value))}
            className={styles.slider}
          />
        </div>
      </div>

      <div
        ref={containerRef}
        className={styles.viewport}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
      >
        <canvas
          ref={canvasRef}
          className={styles.canvas}
          role="img"
          aria-label="Exploded isometric view of Hachi's four import-linter layers"
        />
      </div>

      {activeEntry ? (
        <div className={styles.captionBar}>
          <StatusPill status={activeEntry.copy.status} />
          <p className={styles.captionText}>{activeEntry.copy.summary}</p>
        </div>
      ) : null}
    </section>
  );
}
