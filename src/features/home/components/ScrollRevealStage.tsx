import { useEffect, useRef, useState } from 'react';
import { useInViewport } from '../../../lib/hooks/useInViewport';
import { useReducedMotion } from '../../../lib/hooks/useReducedMotion';
import styles from './ScrollRevealStage.module.css';

interface ChapterSpec {
  readonly id: string;
  readonly kicker: string;
  readonly title: string;
  readonly body: string;
  readonly metric: string;
  readonly stop: number;
}

const CHAPTERS: readonly ChapterSpec[] = [
  {
    id: 'ignition',
    kicker: '01 · Local ignition',
    title: 'Starts on your own machine in under a minute.',
    body: 'Hachi binds its gateway to localhost with bearer-token auth and resolves API keys from your OS keyring only when a call needs them.',
    metric: '127.0.0.1:8787 · OS keyring',
    stop: 0.04,
  },
  {
    id: 'layers',
    kicker: '02 · Exploded architecture',
    title: 'Four isolated layers, verified in CI.',
    body: 'Surfaces call the Orchestrator, which runs a synchronous ExecutionLoop. Guards stay permanently in the call path.',
    metric: 'Edges -> Service -> Core -> Guards',
    stop: 0.28,
  },
  {
    id: 'routing',
    kicker: '03 · ObjectGraph index',
    title: 'Reads a 30-token index and loads one node.',
    body: 'Instead of stuffing every skill into the prompt, Hachi routes through ::index, checks ::assertion, and cuts prompt load by 98.5%.',
    metric: '16,000 tk -> 248 tk routed',
    stop: 0.54,
  },
  {
    id: 'leash',
    kicker: '04 · Code-enforced leash',
    title: 'Over-cap calls stop before the model runs.',
    body: 'Before each model call, the loop estimates worst-case spend and refuses any call that would cross your turn or session cap.',
    metric: 'sandbox · guided · unrestricted',
    stop: 0.78,
  },
  {
    id: 'loop',
    kicker: '05 · Loyal Loop (∞)',
    title: 'Always on watch. You hold the leash.',
    body: 'Plain-text .og skills, append-only memory gardening, and versioned changelogs you can review at any time.',
    metric: 'Apache-2.0 · Hachi by Open Gigantic',
    stop: 0.96,
  },
];

const NODES = Array.from({ length: 64 }, (_, i) => {
  const phi = Math.acos(1 - (2 * (i + 0.5)) / 64);
  const theta = Math.PI * (1 + Math.sqrt(5)) * i;
  return {
    x: Math.sin(phi) * Math.cos(theta),
    y: Math.sin(phi) * Math.sin(theta),
    z: Math.cos(phi),
    u: (i / 64) * Math.PI * 2,
    isTarget: i === 12,
  };
});

function clamp01(value: number): number {
  return Math.max(0, Math.min(1, value));
}

function smoothstep(a: number, b: number, x: number): number {
  const t = clamp01((x - a) / (b - a));
  return t * t * (3 - 2 * t);
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

export function ScrollRevealStage() {
  const runwayRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const isInView = useInViewport(runwayRef);
  const isReduced = useReducedMotion();
  const [chapterIdx, setChapterIdx] = useState<number>(0);
  const [progressPct, setProgressPct] = useState<number>(0);

  const chapter = CHAPTERS[chapterIdx] ?? CHAPTERS[0];

  const jumpTo = (stop: number): void => {
    const runway = runwayRef.current;
    if (!runway) return;
    const travel = Math.max(1, runway.offsetHeight - window.innerHeight);
    window.scrollTo({
      top: runway.offsetTop + stop * travel,
      behavior: isReduced ? 'auto' : 'smooth',
    });
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    const runway = runwayRef.current;
    if (!canvas || !runway) {
      return;
    }
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      return;
    }

    let width = 1;
    let height = 1;
    const resize = (): void => {
      const parent = canvas.parentElement;
      if (!parent) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = parent.clientWidth;
      height = parent.clientHeight;
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const resizeObserver = new ResizeObserver(resize);
    if (canvas.parentElement) {
      resizeObserver.observe(canvas.parentElement);
    }

    const readProgress = (): number => {
      const travel = Math.max(1, runway.offsetHeight - window.innerHeight);
      return clamp01((window.scrollY - runway.offsetTop) / travel);
    };

    let currentP = readProgress();
    let lastTs = performance.now();
    let lastReportedIdx = -1;
    let lastReportedPct = -1;
    let rafId = 0;

    const draw = (now: number): void => {
      const dt = Math.min(0.05, (now - lastTs) / 1000);
      lastTs = now;
      const targetP = readProgress();
      currentP = isReduced ? 0.55 : currentP + (targetP - currentP) * (1 - Math.exp(-dt * 9));

      const nextIdx = Math.min(CHAPTERS.length - 1, Math.floor(currentP * CHAPTERS.length));
      const nextPct = Math.round(currentP * 100);
      if (nextIdx !== lastReportedIdx) {
        lastReportedIdx = nextIdx;
        setChapterIdx(nextIdx);
      }
      if (Math.abs(nextPct - lastReportedPct) >= 1) {
        lastReportedPct = nextPct;
        setProgressPct(nextPct);
      }

      const sec = isReduced ? 1.2 : now * 0.001;
      const cx = width * 0.68;
      const cy = height * 0.52;
      ctx.clearRect(0, 0, width, height);

      const aura = ctx.createRadialGradient(cx, cy, 12, cx, cy, Math.max(width, height) * 0.55);
      aura.addColorStop(0, 'rgba(226, 90, 68, 0.14)');
      aura.addColorStop(0.45, 'rgba(140, 169, 216, 0.05)');
      aura.addColorStop(1, '#050507');
      ctx.fillStyle = aura;
      ctx.fillRect(0, 0, width, height);

      const rad = Math.min(width, height) * 0.28;
      const explode = smoothstep(0.16, 0.36, currentP) * (1 - smoothstep(0.42, 0.52, currentP));
      const lockOn = smoothstep(0.44, 0.6, currentP) * (1 - smoothstep(0.66, 0.74, currentP));
      const shield = smoothstep(0.64, 0.76, currentP) * (1 - smoothstep(0.84, 0.9, currentP));
      const toLoop = smoothstep(0.8, 0.95, currentP);

      // Isometric 4-plane core during chapters 1-2
      const stackAlpha = 1 - smoothstep(0.42, 0.5, currentP);
      if (stackAlpha > 0.02) {
        const gap = lerp(10, 52, explode);
        const half = Math.min(width * 0.14, 118);
        const yaw = 0.72 + currentP * 0.8;
        for (let idx = 0; idx < 4; idx++) {
          const y = idx * gap - gap * 1.4;
          const project = (x: number, z: number): [number, number] => [
            cx + (x * Math.cos(yaw) - z * Math.sin(yaw)),
            cy + (x * Math.sin(yaw) + z * Math.cos(yaw)) * 0.45 - y,
          ];
          const p0 = project(-half, -half);
          const p1 = project(half, -half);
          const p2 = project(half, half);
          const p3 = project(-half, half);
          ctx.beginPath();
          ctx.moveTo(p0[0], p0[1]);
          ctx.lineTo(p1[0], p1[1]);
          ctx.lineTo(p2[0], p2[1]);
          ctx.lineTo(p3[0], p3[1]);
          ctx.closePath();
          ctx.fillStyle = `rgba(22, 21, 26, ${(0.76 * stackAlpha).toFixed(3)})`;
          ctx.fill();
          ctx.strokeStyle =
            idx === 0
              ? `rgba(226, 90, 68, ${(0.82 * stackAlpha).toFixed(3)})`
              : `rgba(140, 169, 216, ${(0.5 * stackAlpha).toFixed(3)})`;
          ctx.lineWidth = idx === 0 ? 1.8 : 1.1;
          ctx.stroke();
        }
      }

      // 64-node constellation -> lock-on -> Loyal Loop convergence
      const swarmAlpha = smoothstep(0.24, 0.44, currentP);
      if (swarmAlpha > 0.02) {
        const rotY = currentP * 4.5 + sec * 0.35;
        const rx = Math.min(width * 0.24, 195);
        const ry = rx * 0.48;
        let targetPt: [number, number] = [cx, cy];

        NODES.forEach((n, idx) => {
          const x1 = n.x * Math.cos(rotY) - n.z * Math.sin(rotY);
          const z1 = n.x * Math.sin(rotY) + n.z * Math.cos(rotY);
          const sc = 300 / (300 - z1 * 110);
          const sx = lerp(cx + x1 * rad * sc, cx + Math.sin(n.u + sec * 0.5) * rx, toLoop);
          const sy = lerp(
            cy + n.y * rad * sc,
            cy + Math.sin(n.u + sec * 0.5) * Math.cos(n.u + sec * 0.5) * ry * 1.9,
            toLoop,
          );
          if (n.isTarget) targetPt = [sx, sy];

          const dim = n.isTarget ? 1 : 1 - lockOn * 0.8;
          const a = swarmAlpha * (1 - shield * 0.72) * dim * 0.7;
          ctx.fillStyle =
            n.isTarget || (toLoop > 0.3 && idx % 3 === 0)
              ? `rgba(226, 90, 68, ${Math.min(1, a * 1.5).toFixed(3)})`
              : `rgba(156, 150, 140, ${a.toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(sx, sy, n.isTarget && lockOn > 0.1 ? 5.5 : 2.1 * sc, 0, Math.PI * 2);
          ctx.fill();
        });

        if (lockOn > 0.08) {
          ctx.strokeStyle = `rgba(63, 157, 107, ${lockOn.toFixed(2)})`;
          ctx.lineWidth = 1.8;
          ctx.beginPath();
          ctx.arc(targetPt[0], targetPt[1], 18, 0, Math.PI * 2 * lockOn);
          ctx.stroke();
        }
      }

      // Chapter 4 Leash shield + budget wall
      if (shield > 0.02) {
        const wallX = cx + Math.min(width * 0.14, 130);
        ctx.save();
        ctx.globalAlpha = shield;
        [102, 68].forEach((r, i) => {
          ctx.beginPath();
          ctx.arc(cx, cy, r, sec * (i === 0 ? 0.6 : -0.8), sec * (i === 0 ? 0.6 : -0.8) + 4.4);
          ctx.strokeStyle = i === 0 ? '#E25A44' : 'rgba(140, 169, 216, 0.55)';
          ctx.lineWidth = i === 0 ? 2 : 1.2;
          ctx.stroke();
        });
        ctx.strokeStyle = '#E25A44';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(wallX, cy - 125);
        ctx.lineTo(wallX, cy + 125);
        ctx.stroke();
        ctx.restore();
      }

      // Chapter 5 Loyal Loop ribbon
      if (toLoop > 0.08) {
        const rx = Math.min(width * 0.24, 195);
        const ry = rx * 0.48;
        ctx.save();
        ctx.globalAlpha = toLoop;
        ctx.beginPath();
        for (let i = 0; i <= 120; i++) {
          const u = (i / 120) * Math.PI * 2;
          const x = cx + Math.sin(u) * rx;
          const y = cy + Math.sin(u) * Math.cos(u) * ry * 1.9;
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.strokeStyle = '#E25A44';
        ctx.lineWidth = 3;
        ctx.stroke();
        ctx.restore();
      }

      if (isInView && !isReduced) {
        rafId = window.requestAnimationFrame(draw);
      }
    };

    if (isInView || isReduced) {
      rafId = window.requestAnimationFrame(draw);
    }

    return () => {
      window.cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
    };
  }, [isInView, isReduced]);

  return (
    <section
      ref={runwayRef}
      className={styles.runway}
      aria-label="Scroll-driven Hachi architecture story"
    >
      <div className={styles.sticky}>
        <canvas ref={canvasRef} className={styles.canvas} />
        <div className={styles.scrim} aria-hidden="true" />

        <div className={`container ${styles.overlay}`}>
          {chapter ? (
            <div className={styles.card}>
              <span className={styles.kicker}>{chapter.kicker}</span>
              <h2 className={styles.title}>{chapter.title}</h2>
              <p className={styles.body}>{chapter.body}</p>
              <span className={styles.metric}>{chapter.metric}</span>
            </div>
          ) : null}
        </div>

        <nav className={styles.rail} aria-label="Architecture chapters">
          {CHAPTERS.map((item, idx) => (
            <button
              key={item.id}
              type="button"
              aria-label={item.kicker}
              className={`${styles.dot} ${idx === chapterIdx ? styles.dotActive : ''}`}
              onClick={() => jumpTo(item.stop)}
            />
          ))}
        </nav>

        <div className={styles.hud} aria-hidden="true">
          <span>{chapter?.kicker}</span>
          <div className={styles.barWrap}>
            <div className={styles.barFill} style={{ width: `${progressPct}%` }} />
          </div>
          <span>{progressPct}%</span>
        </div>
      </div>
    </section>
  );
}
