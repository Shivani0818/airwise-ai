
import {
  describe, it, expect, vi, beforeEach, afterEach
} from 'vitest';

import {
  searchCities,
  fetchAirQuality
} from '../src/services/airQualityService.js';

const mockFetch = vi.fn();

beforeEach(() => {
  mockFetch.mockReset();
  vi.stubGlobal('fetch', mockFetch);
});

afterEach(() => {
  vi.unstubAllGlobals();
});

function respond(data, status = 200) {
  mockFetch.mockResolvedValue({
    ok: status >= 200 && status < 300,
    status,
    json: async () => data
  });
}

describe('City search API', () => {
  it.each(['', ' ', 'a'])(
    'avoids unnecessary requests for short input: %s', async query => {
      expect(await searchCities(query)).toEqual([]);
      expect(mockFetch).not.toHaveBeenCalled();
    }
  );

  it('maps a successful city search', async () => {
    respond({
      results: [{
        id: 1,
        name: 'Noida',
        country: 'India',
        latitude: 28.57,
        longitude: 77.32
      }]
    });

    const cities = await searchCities(' Noida ');
    expect(cities[0]).toMatchObject({
      name: 'Noida',
      country: 'India',
      timezone: 'auto'
    });

    const url = new URL(mockFetch.mock.calls[0][0]);
    expect(url.searchParams.get('name')).toBe('Noida');
  });

  it('handles unknown locations', async () => {
    respond({});
    expect(await searchCities('xyz123abc')).toEqual([]);
  });

  it('handles HTTP errors', async () => {
    respond({}, 503);
    await expect(searchCities('Delhi')).rejects.toThrow('503');
  });

  it('handles network failure', async () => {
    mockFetch.mockRejectedValue(new Error('Network error'));
    await expect(searchCities('Delhi')).rejects.toThrow('Network error');
  });

  it('passes cancellation signal to fetch', async () => {
    respond({ results: [] });
    const controller = new AbortController();
    await searchCities('Delhi', controller.signal);
    expect(mockFetch.mock.calls[0][1].signal)
      .toBe(controller.signal);
  });
});

describe('Air quality API', () => {
  it('normalizes successful modeled data', async () => {
    respond({
      timezone: 'Asia/Kolkata',
      current: {
        us_aqi: 250,
        pm2_5: 120,
        pm10: 180,
        time: '2026-11-29T12:00'
      },
      hourly: {
        time: ['2026-11-29T12:00'],
        us_aqi: [250],
        pm2_5: [120],
        pm10: [180]
      }
    });

    const result = await fetchAirQuality(28.61, 77.20);
    expect(result.isModeledEstimate).toBe(true);
    expect(result.current.usAqi).toBe(250);
    expect(result.current.pm25).toBe(120);
    expect(result.hourly).toHaveLength(1);
  });

  it('handles missing pollutant measurements', async () => {
    respond({
      current: { us_aqi: null, pm2_5: 'invalid' }
    });

    const result = await fetchAirQuality(28.61, 77.20);
    expect(result.current.usAqi).toBeNull();
    expect(result.current.pm25).toBeNull();
    expect(result.current.pm10).toBeNull();
  });

  it('rejects incomplete payloads', async () => {
    respond({});
    await expect(fetchAirQuality(28.61, 77.20))
      .rejects.toThrow(/incomplete/i);
  });

  it('handles upstream API errors', async () => {
    respond({}, 500);
    await expect(fetchAirQuality(28.61, 77.20))
      .rejects.toThrow('500');
  });

  it('limits forecast to 24 hours', async () => {
    respond({
      hourly: {
        time: Array.from({ length: 30 }, (_, i) => String(i)),
        us_aqi: Array(30).fill(150)
      }
    });

    const result = await fetchAirQuality(28.61, 77.20);
    expect(result.hourly).toHaveLength(24);
  });
});
