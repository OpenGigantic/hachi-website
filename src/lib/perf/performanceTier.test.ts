import { describe, expect, it } from 'vitest';
import { classifyDeviceTier, getBudgetForTier, stepDownTier } from './performanceTier';

describe('performanceTier', () => {
  it('classifies low-end, mid-range, and high-end devices accurately', () => {
    expect(
      classifyDeviceTier({
        hardwareConcurrency: 2,
        deviceMemoryGb: 4,
        saveData: false,
        isSmallViewport: true,
        isReducedMotion: false,
      }),
    ).toBe('low');

    expect(
      classifyDeviceTier({
        hardwareConcurrency: 4,
        deviceMemoryGb: 8,
        saveData: false,
        isSmallViewport: false,
        isReducedMotion: false,
      }),
    ).toBe('medium');

    expect(
      classifyDeviceTier({
        hardwareConcurrency: 10,
        deviceMemoryGb: 16,
        saveData: false,
        isSmallViewport: false,
        isReducedMotion: false,
      }),
    ).toBe('high');
  });

  it('drops to low tier when saveData or reduced motion is enabled', () => {
    expect(
      classifyDeviceTier({
        hardwareConcurrency: 12,
        deviceMemoryGb: 32,
        saveData: true,
        isSmallViewport: false,
        isReducedMotion: false,
      }),
    ).toBe('low');
  });

  it('steps down quality tiers monotonically with lower particle and shader budgets', () => {
    expect(stepDownTier('high')).toBe('medium');
    expect(stepDownTier('medium')).toBe('low');
    expect(stepDownTier('low')).toBe('low');

    const high = getBudgetForTier('high');
    const low = getBudgetForTier('low');
    expect(low.particleCount).toBeLessThan(high.particleCount);
    expect(low.sdfSteps).toBeLessThan(high.sdfSteps);
    expect(low.shaderScale).toBeLessThan(high.shaderScale);
  });
});
