
import { describe, it, expect } from 'vitest';
import {
  getAqiMeta,
  getContextualPrecautions,
  formatHourLabel,
  formatTimestamp
} from '../src/utils/aqiUtils.js';

describe('AQI classification', () => {
  it.each([
    [0, 'Good'],
    [50, 'Good'],
    [51, 'Moderate'],
    [100, 'Moderate'],
    [101, 'Unhealthy for Sensitive Groups'],
    [150, 'Unhealthy for Sensitive Groups'],
    [151, 'Unhealthy'],
    [200, 'Unhealthy'],
    [201, 'Very Unhealthy'],
    [300, 'Very Unhealthy'],
    [301, 'Hazardous'],
    [500, 'Hazardous']
  ])('classifies AQI %s as %s', (aqi, label) => {
    expect(getAqiMeta(aqi).label).toBe(label);
  });

  it.each([null, undefined, NaN, '150'])(
    'handles unavailable AQI: %s', (value) => {
      expect(getAqiMeta(value).label).toBe('Unavailable');
    }
  );

  it('flags severe outdoor risk', () => {
    expect(getAqiMeta(151).isSevereOutdoorRisk).toBe(true);
    expect(getAqiMeta(150).isSevereOutdoorRisk).toBe(false);
  });
});

describe('Contextual precautions', () => {
  it.each([25, 75, 125, 175, 250, 400, null])(
    'provides actionable guidance for AQI %s', (aqi) => {
      const guidance = getContextualPrecautions(aqi);
      expect(guidance.length).toBeGreaterThan(0);
      guidance.forEach(item => {
        expect(item.title).toBeTruthy();
        expect(item.detail).toBeTruthy();
      });
    }
  );

  it('recommends staying indoors during severe pollution', () => {
    expect(getContextualPrecautions(350)[0].title)
      .toMatch(/stay indoors/i);
  });
});

describe('Date formatting', () => {
  it('handles missing hour', () => {
    expect(formatHourLabel(null)).toBe('—');
  });

  it('handles invalid hour', () => {
    expect(formatHourLabel('invalid')).toBe('—');
  });

  it('formats valid hour', () => {
    expect(formatHourLabel('2026-11-29T12:00:00'))
      .toMatch(/\d/);
  });

  it('handles missing timestamp', () => {
    expect(formatTimestamp(null)).toBe('Not available');
  });

  it('preserves invalid timestamp', () => {
    expect(formatTimestamp('invalid')).toBe('invalid');
  });

  it('formats valid timestamp', () => {
    expect(formatTimestamp('2026-11-29T12:00:00'))
      .not.toBe('Not available');
  });
});
