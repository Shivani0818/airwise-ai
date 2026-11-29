
import { describe, it, expect } from 'vitest';
import {
  getModeById,
  calculateCommuteImpact
} from '../src/utils/calculations.js';

const defaults = {
  dailyDistanceKm: 10,
  fromModeId: 'car',
  toModeId: 'metro',
  travelDaysPerWeek: 5,
  ambientAqi: 200
};

const calculate = (overrides = {}) =>
  calculateCommuteImpact({ ...defaults, ...overrides });

describe('Transport modes', () => {
  it('finds a valid transport mode', () => {
    expect(getModeById('metro').co2GramsPerKm).toBe(28);
  });

  it('falls back to car for unknown modes', () => {
    expect(getModeById('unknown').id).toBe('car');
  });
});

describe('Environmental impact calculations', () => {
  it('calculates daily CO2 savings accurately', () => {
    const result = calculate();
    expect(result.baselineDailyKg).toBeCloseTo(1.71);
    expect(result.swappedDailyKg).toBeCloseTo(0.28);
    expect(result.dailySavedKg).toBeCloseTo(1.43);
  });

  it('calculates monthly and annual savings', () => {
    const result = calculate();
    expect(result.monthlySavedKg).toBeCloseTo(30.9595);
    expect(result.annualSavedKg).toBeCloseTo(371.8);
  });

  it('calculates tree equivalent consistently', () => {
    expect(calculate().treesEquivalent)
      .toBeCloseTo(371.8 / 21.77);
  });

  it('scales savings with distance', () => {
    expect(calculate({ dailyDistanceKm: 20 }).dailySavedKg)
      .toBeCloseTo(calculate().dailySavedKg * 2);
  });

  it.each([0, -10, 'invalid'])(
    'handles invalid or zero distance: %s', (distance) => {
      expect(calculate({ dailyDistanceKm: distance }).dailySavedKg)
        .toBe(0);
    }
  );

  it('clamps travel days to seven', () => {
    expect(calculate({ travelDaysPerWeek: 10 }).annualSavedKg)
      .toBeCloseTo(calculate({ travelDaysPerWeek: 7 }).annualSavedKg);
  });

  it('clamps travel days to at least one', () => {
    expect(calculate({ travelDaysPerWeek: -2 }).annualSavedKg)
      .toBeCloseTo(calculate({ travelDaysPerWeek: 1 }).annualSavedKg);
  });

  it('returns zero savings for identical modes', () => {
    expect(calculate({ toModeId: 'car' }).dailySavedKg).toBe(0);
  });

  it('reports increased emissions when switching to a car', () => {
    expect(calculate({
      fromModeId: 'metro',
      toModeId: 'car'
    }).dailySavedKg).toBeLessThan(0);
  });

  it('flags cycling during severe pollution', () => {
    expect(calculate({ toModeId: 'cycling' })
      .isHighPollutionCaution).toBe(true);
  });

  it('does not flag cycling at low AQI', () => {
    expect(calculate({
      toModeId: 'cycling',
      ambientAqi: 50
    }).isHighPollutionCaution).toBe(false);
  });

  it('distinguishes emissions from exposure risk', () => {
    const result = calculate({ toModeId: 'cycling' });
    expect(result.dailySavedKg).toBeGreaterThan(0);
    expect(result.exposureChangePct).toBeGreaterThan(0);
  });

  it('handles unavailable AQI', () => {
    expect(Number.isFinite(
      calculate({ ambientAqi: null }).exposureChangePct
    )).toBe(true);
  });

  it('handles zero ambient AQI', () => {
    expect(calculate({ ambientAqi: 0 }).exposureChangePct).toBe(0);
  });
});
