import { type ChangeEvent, type PointerEvent, useEffect, useRef, useState } from 'react';
import { useInViewport } from '../../../lib/hooks/useInViewport';
import { useReducedMotion } from '../../../lib/hooks/useReducedMotion';
import { usePerformanceBudget } from '../../../lib/perf/usePerformanceBudget';
import styles from './ScrollRevealStage.module.css';
import { SemanticSwarmEngine, chapterIndexFromProgress, clamp01 } from './semanticSwarmEngine';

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
    id: 'prompt-cloud',
    kicker: '01 · 16k prompt cloud',
    title: 'Starts on your own machine in under a minute.',
    body: 'Hachi binds its gateway to localhost with bearer-token auth and resolves API keys from your OS keyring only when a call needs them.',
    metric: '127.0.0.1:8787 · OS keyring',
    stop: 0.06,
  },
  {
    id: 'layers',
    kicker: '02 · Exploded 4-layer architecture',
    title: 'Four isolated layers, verified in CI.',
    body: 'Edges call the Gateway and Orchestrator, which run a synchronous ExecutionLoop while Security Guards stay permanently in the call path.',
    metric: 'Edges -> Gateway -> ExecutionLoop -> Security Guards',
    stop: 0.31,
  },
  {
    id: 'index-tree',
    kicker: '03 · .og index tree',
    title: 'Reads a 30-token index and loads one node.',
    body: 'Instead of stuffing every skill into the prompt, Hachi routes through ::index, checks ::assertion, and locks one 248 tk node.',
    metric: '16,000 tk -> 248 tk routed',
    stop: 0.53,
  },
  {
    id: 'leash-shield',
    kicker: '04 · Concentric leash shield',
    title: 'Over-cap calls stop before the model runs.',
    body: 'PermissionGate checks every tool and estimates worst-case spend, stopping any call before it crosses your $1.00 budget wall.',
    metric: 'PermissionGate · $1.00 budget wall',
    stop: 0.74,
  },
  {
    id: 'loyal-loop',
    kicker: '05 · Loyal Loop (∞)',
    title: 'Always on watch. You hold the leash.',
    body: 'Plain-text .og skills, append-only memory gardening, and versioned changelogs you can review at any time.',
    metric: 'Apache-2.0 · Hachi by Open Gigantic',
    stop: 0.94,
  },
];

export function ScrollRevealStage() {
  const runwayRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const engineRef = useRef<SemanticSwarmEngine | null>(null);
  const turbulenceRef = useRef<number>(0.45);
  const isInView = useInViewport(runwayRef);
  const isReduced = useReducedMotion();
  const { budget, reportFrameMs } = usePerformanceBudget();
  const [chapterIdx, setChapterIdx] = useState<number>(0);
  const [progressPct, setProgressPct] = useState<number>(0);
  const [turbulence, setTurbulence] = useState<number>(0.45);

  const chapter = CHAPTERS[chapterIdx] ?? CHAPTERS[0];
  const staticChapter = isReduced ? chapterIdx : -1;

  const jumpTo = (stop: number, idx: number): void => {
    if (isReduced) {
      setChapterIdx(idx);
      setProgressPct(Math.round(stop * 100));
      return;
    }
    const runway = runwayRef.current;
    if (!runway) return;
    const travel = Math.max(1, runway.offsetHeight - window.innerHeight);
    window.scrollTo({ top: runway.offsetTop + stop * travel, behavior: 'smooth' });
  };

  const handlePointerMove = (event: PointerEvent<HTMLDivElement>): void => {
    if (isReduced) return;
    const rect = event.currentTarget.getBoundingClientRect();
    engineRef.current?.setPointer(event.clientX - rect.left, event.clientY - rect.top, true);
  };

  const handlePointerLeave = (): void => {
    engineRef.current?.setPointer(0, 0, false);
  };

  const handleTurbulence = (event: ChangeEvent<HTMLInputElement>): void => {
    const next = Number.parseFloat(event.target.value);
    if (Number.isFinite(next)) {
      turbulenceRef.current = next;
      setTurbulence(next);
    }
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    const runway = runwayRef.current;
    if (!canvas || !runway) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    if (!engineRef.current) engineRef.current = new SemanticSwarmEngine();
    const engine = engineRef.current;

    let width = 1;
    let height = 1;
    const resize = (): void => {
      const parent = canvas.parentElement;
      if (!parent) return;
      const dpr = Math.min(window.devicePixelRatio || 1, budget.canvasMaxDpr);
      width = parent.clientWidth;
      height = parent.clientHeight;
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const resizeObserver = new ResizeObserver(resize);
    if (canvas.parentElement) resizeObserver.observe(canvas.parentElement);

    const readProgress = (): number => {
      const travel = Math.max(1, runway.offsetHeight - window.innerHeight);
      return clamp01((window.scrollY - runway.offsetTop) / travel);
    };

    const staticStop = CHAPTERS[staticChapter]?.stop ?? 0.53;
    const minFrameMs = 1000 / Math.max(1, budget.targetFps);
    let currentP = isReduced ? staticStop : readProgress();
    let lastDrawTs = 0;
    let lastIdx = -1;
    let lastPct = -1;
    let rafId = 0;

    const draw = (now: number): void => {
      if (isInView && !isReduced) rafId = window.requestAnimationFrame(draw);
      if (!isReduced && lastDrawTs > 0 && now - lastDrawTs < minFrameMs - 1.5) return;
      const dt =
        lastDrawTs > 0 ? Math.min(0.05, Math.max(0.001, (now - lastDrawTs) / 1000)) : 0.016;
      lastDrawTs = now;
      const workStart = performance.now();
      if (!isReduced) {
        currentP += (readProgress() - currentP) * (1 - Math.exp(-dt * 9));
        const nextIdx = chapterIndexFromProgress(currentP);
        const nextPct = Math.round(currentP * 100);
        if (nextIdx !== lastIdx) {
          lastIdx = nextIdx;
          setChapterIdx(nextIdx);
        }
        if (Math.abs(nextPct - lastPct) >= 1) {
          lastPct = nextPct;
          setProgressPct(nextPct);
        }
      }
      engine.render({
        ctx,
        width,
        height,
        progress: currentP,
        chapterIndex: chapterIndexFromProgress(currentP),
        sec: isReduced ? 1.2 : now * 0.001,
        dt,
        turbulence: turbulenceRef.current,
        staticSnap: isReduced,
        activeCount: budget.particleCount,
      });
      if (!isReduced) reportFrameMs(performance.now() - workStart);
    };

    if (isInView || isReduced) rafId = window.requestAnimationFrame(draw);
    return () => {
      window.cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
    };
  }, [isInView, isReduced, staticChapter, budget, reportFrameMs]);

  return (
    <section
      ref={runwayRef}
      className={styles.runway}
      aria-label="Scroll-driven Hachi architecture story"
    >
      <div
        className={styles.sticky}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
      >
        <canvas ref={canvasRef} className={styles.canvas} />
        <div className={styles.scrim} aria-hidden="true" />
        <div className={`container ${styles.overlay}`}>
          {chapter ? (
            <div className={styles.card}>
              <span className={styles.kicker}>{chapter.kicker}</span>
              <h2 className={styles.title}>{chapter.title}</h2>
              <p className={styles.body}>{chapter.body}</p>
              <span className={styles.metric}>{chapter.metric}</span>
              <label className={styles.control}>
                <span className={styles.controlLabel}>Turbulence</span>
                <input
                  type="range"
                  min={0.1}
                  max={1.1}
                  step={0.05}
                  value={turbulence}
                  onChange={handleTurbulence}
                  className={styles.slider}
                  aria-label="Swarm curl-noise turbulence"
                />
                <span className={styles.controlValue}>{turbulence.toFixed(2)}</span>
              </label>
            </div>
          ) : null}
        </div>
        <nav className={styles.rail} aria-label="Architecture chapters">
          {CHAPTERS.map((item, idx) => (
            <button
              key={item.id}
              type="button"
              aria-label={item.kicker}
              aria-current={idx === chapterIdx ? 'step' : undefined}
              className={`${styles.dot} ${idx === chapterIdx ? styles.dotActive : ''}`}
              onClick={() => jumpTo(item.stop, idx)}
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
