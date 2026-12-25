export type PerformanceTier = 'high' | 'medium' | 'low';

export interface PerformanceBudget {
  readonly tier: PerformanceTier;
  readonly particleCount: number;
  readonly canvasMaxDpr: number;
  readonly shaderScale: number;
  readonly causticScale: number;
  readonly targetFps: number;
  readonly sdfSteps: number;
  readonly enableAmbientDrift: boolean;
}

export interface DeviceSignals {
  readonly hardwareConcurrency: number;
  readonly deviceMemoryGb: number | null;
  readonly saveData: boolean;
  readonly isSmallViewport: boolean;
  readonly isReducedMotion: boolean;
}

const BUDGETS: Record<PerformanceTier, PerformanceBudget> = {
  high: {
    tier: 'high',
    particleCount: 1600,
    canvasMaxDpr: 1.75,
    shaderScale: 1.25,
    causticScale: 0.75,
    targetFps: 60,
    sdfSteps: 56,
    enableAmbientDrift: true,
  },
  medium: {
    tier: 'medium',
    particleCount: 850,
    canvasMaxDpr: 1.25,
    shaderScale: 0.9,
    causticScale: 0.55,
    targetFps: 45,
    sdfSteps: 38,
    enableAmbientDrift: true,
  },
  low: {
    tier: 'low',
    particleCount: 420,
    canvasMaxDpr: 1.0,
    shaderScale: 0.65,
    causticScale: 0.4,
    targetFps: 30,
    sdfSteps: 26,
    enableAmbientDrift: false,
  },
};

export function getBudgetForTier(tier: PerformanceTier): PerformanceBudget {
  return BUDGETS[tier];
}

export function stepDownTier(tier: PerformanceTier): PerformanceTier {
  if (tier === 'high') return 'medium';
  if (tier === 'medium') return 'low';
  return 'low';
}

export function classifyDeviceTier(signals: DeviceSignals): PerformanceTier {
  if (signals.isReducedMotion || signals.saveData) {
    return 'low';
  }
  const lowCores = signals.hardwareConcurrency > 0 && signals.hardwareConcurrency <= 4;
  const lowRam = signals.deviceMemoryGb !== null && signals.deviceMemoryGb <= 4;
  if (lowCores && (lowRam || signals.isSmallViewport)) {
    return 'low';
  }
  if (lowCores || lowRam || signals.isSmallViewport) {
    return 'medium';
  }
  if (
    signals.hardwareConcurrency >= 8 &&
    (signals.deviceMemoryGb === null || signals.deviceMemoryGb >= 8)
  ) {
    return 'high';
  }
  return 'medium';
}

export function readBrowserDeviceSignals(): DeviceSignals {
  if (typeof window === 'undefined' || typeof navigator === 'undefined') {
    return {
      hardwareConcurrency: 8,
      deviceMemoryGb: 8,
      saveData: false,
      isSmallViewport: false,
      isReducedMotion: false,
    };
  }

  const rawMemory: unknown =
    'deviceMemory' in navigator ? Reflect.get(navigator, 'deviceMemory') : null;
  const deviceMemoryGb = typeof rawMemory === 'number' ? rawMemory : null;

  const rawConnection: unknown =
    'connection' in navigator ? Reflect.get(navigator, 'connection') : null;
  const saveData =
    typeof rawConnection === 'object' &&
    rawConnection !== null &&
    'saveData' in rawConnection &&
    Boolean(Reflect.get(rawConnection, 'saveData'));

  return {
    hardwareConcurrency: navigator.hardwareConcurrency || 4,
    deviceMemoryGb,
    saveData,
    isSmallViewport: window.innerWidth < 820,
    isReducedMotion: Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches),
  };
}
