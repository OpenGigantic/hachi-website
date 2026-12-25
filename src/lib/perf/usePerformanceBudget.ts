import { useCallback, useEffect, useRef, useState } from 'react';
import {
  type PerformanceBudget,
  type PerformanceTier,
  classifyDeviceTier,
  getBudgetForTier,
  readBrowserDeviceSignals,
  stepDownTier,
} from './performanceTier';

const SLOW_FRAME_MS = 28;
const SLOW_FRAME_STREAK_LIMIT = 24;

let sharedTier: PerformanceTier | null = null;
const listeners = new Set<(tier: PerformanceTier) => void>();

function getInitialSharedTier(): PerformanceTier {
  if (sharedTier === null) {
    sharedTier = classifyDeviceTier(readBrowserDeviceSignals());
    if (typeof document !== 'undefined') {
      document.documentElement.dataset.perf = sharedTier;
    }
  }
  return sharedTier;
}

export function setGlobalPerformanceTier(next: PerformanceTier): void {
  if (sharedTier === next) {
    return;
  }
  sharedTier = next;
  if (typeof document !== 'undefined') {
    document.documentElement.dataset.perf = next;
  }
  for (const listener of listeners) {
    listener(next);
  }
}

export interface PerformanceBudgetHandle {
  readonly budget: PerformanceBudget;
  readonly reportFrameMs: (frameMs: number) => void;
  readonly setTier: (next: PerformanceTier) => void;
}

export function usePerformanceBudget(): PerformanceBudgetHandle {
  const [tier, setTierState] = useState<PerformanceTier>(getInitialSharedTier);
  const slowStreakRef = useRef<number>(0);

  useEffect(() => {
    const sync = (next: PerformanceTier): void => setTierState(next);
    listeners.add(sync);
    return () => {
      listeners.delete(sync);
    };
  }, []);

  const reportFrameMs = useCallback((frameMs: number): void => {
    if (frameMs > SLOW_FRAME_MS && frameMs < 250) {
      slowStreakRef.current += 1;
      if (slowStreakRef.current >= SLOW_FRAME_STREAK_LIMIT) {
        slowStreakRef.current = 0;
        const current = getInitialSharedTier();
        const lower = stepDownTier(current);
        if (lower !== current) {
          setGlobalPerformanceTier(lower);
        }
      }
    } else if (frameMs <= SLOW_FRAME_MS) {
      slowStreakRef.current = Math.max(0, slowStreakRef.current - 1);
    }
  }, []);

  return {
    budget: getBudgetForTier(tier),
    reportFrameMs,
    setTier: setGlobalPerformanceTier,
  };
}
