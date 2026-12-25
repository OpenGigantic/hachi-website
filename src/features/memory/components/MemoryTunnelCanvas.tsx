import { useEffect, useId, useRef, useState } from 'react';
import { Button } from '../../../components/ui/Button';
import { StatusPill } from '../../../components/ui/StatusPill';
import { useInViewport } from '../../../lib/hooks/useInViewport';
import { useReducedMotion } from '../../../lib/hooks/useReducedMotion';
import styles from './MemoryTunnelCanvas.module.css';
import { INITIAL_NODES, type MemoryNode, TUNNEL_SPAN } from './memoryTunnelNodes';
import { renderMemoryTunnel } from './memoryTunnelRenderer';

export function MemoryTunnelCanvas() {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const depthRef = useRef<number>(0);
  const waveRef = useRef<number>(-1);
  const appendCounterRef = useRef<number>(1);

  const inViewport = useInViewport(containerRef);
  const reducedMotion = useReducedMotion();
  const [autoCruise, setAutoCruise] = useState<boolean>(true);
  const [manualDepth, setManualDepth] = useState<number>(22);
  const [nodes, setNodes] = useState<readonly MemoryNode[]>(INITIAL_NODES);
  const [lastAction, setLastAction] = useState<string>(
    'Cruising verified .og crystals and quarantined proposals.',
  );
  const depthSliderId = useId();

  useEffect(() => {
    if (!autoCruise) {
      depthRef.current = (manualDepth / 100) * TUNNEL_SPAN;
    }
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
    let lastTime = performance.now();
    const startTime = lastTime;

    const drawFrame = (now: number): void => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      if (autoCruise && !reducedMotion) {
        depthRef.current = (depthRef.current + dt * 2.1) % TUNNEL_SPAN;
      }

      if (waveRef.current >= 0) {
        waveRef.current = reducedMotion ? -1 : waveRef.current + dt * 0.72;
        if (waveRef.current > 1.05) {
          waveRef.current = -1;
        }
      }

      renderMemoryTunnel(ctx, {
        width,
        height,
        depth: depthRef.current,
        time: (now - startTime) / 1000,
        waveProgress: waveRef.current,
        nodes,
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
  }, [autoCruise, inViewport, manualDepth, nodes, reducedMotion]);

  const handleRunGardener = (): void => {
    const seq = appendCounterRef.current;
    appendCounterRef.current += 1;
    waveRef.current = reducedMotion ? -1 : 0;
    const newNode: MemoryNode = {
      id: `gardener-${seq}`,
      label: `digest-${String(seq).padStart(2, '0')}.og`,
      angle: (seq * 1.65) % (Math.PI * 2),
      radius: 1.12,
      z: (depthRef.current + 5.5) % TUNNEL_SPAN,
      kind: 'verified',
      fresh: true,
    };
    setNodes((prev) => [...prev, newNode]);
    setLastAction(`Appended ${newNode.label} without modifying existing .og memory files.`);
  };

  const handleApprovePod = (): void => {
    const target = nodes.find((node) => node.kind === 'quarantine');
    if (!target) {
      return;
    }
    const promotedLabel = target.label.replace('quarantine-', 'verified-');
    setNodes((prev) =>
      prev.map((node) =>
        node.id === target.id
          ? { ...node, kind: 'verified', fresh: true, label: promotedLabel }
          : node,
      ),
    );
    setLastAction(`Approved ${target.label} and promoted it to ${promotedLabel}.`);
  };

  const verifiedCount = nodes.filter((node) => node.kind === 'verified').length;
  const quarantineCount = nodes.filter((node) => node.kind === 'quarantine').length;

  return (
    <section className={styles.panel} aria-label="Interactive memory canyon visualization">
      <div className={styles.toolbar}>
        <div className={styles.actionGroup}>
          <Button size="sm" variant="primary" onClick={handleRunGardener}>
            Run nightly gardener
          </Button>
          <Button
            size="sm"
            variant="secondary"
            onClick={handleApprovePod}
            disabled={quarantineCount === 0}
          >
            Approve quarantine pod ({quarantineCount})
          </Button>
        </div>

        <div className={styles.depthControls}>
          <Button
            size="sm"
            variant={autoCruise ? 'outlineBrand' : 'ghost'}
            aria-pressed={autoCruise}
            onClick={() => setAutoCruise((prev) => !prev)}
          >
            {autoCruise ? 'Auto-cruise: on' : 'Manual depth'}
          </Button>

          <div className={styles.sliderWrap}>
            <label htmlFor={depthSliderId} className={styles.sliderLabel}>
              Depth
              <span className={styles.sliderValue}>{manualDepth}%</span>
            </label>
            <input
              id={depthSliderId}
              type="range"
              min={0}
              max={100}
              value={manualDepth}
              onChange={(event) => {
                setAutoCruise(false);
                setManualDepth(Number(event.target.value));
              }}
              className={styles.slider}
            />
          </div>
        </div>
      </div>

      <div ref={containerRef} className={styles.viewport}>
        <canvas
          ref={canvasRef}
          className={styles.canvas}
          role="img"
          aria-label="Three-dimensional wireframe canyon of verified .og crystals and quarantined memory pods"
        />
      </div>

      <div className={styles.footer}>
        <div className={styles.metrics}>
          <StatusPill status={quarantineCount > 0 ? 'on watch' : 'done'} />
          <span className={styles.metricItem}>{verifiedCount} verified .og crystals</span>
          <span className={styles.metricItem}>{quarantineCount} in quarantine</span>
        </div>
        <p className={styles.statusText}>{lastAction}</p>
      </div>
    </section>
  );
}
