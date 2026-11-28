/**
 * Open-Meteo Air Quality & Geocoding API client.
 * NOTE: Open-Meteo provides atmospheric model estimates (CAMS / regional models),
 * NOT direct ground-based monitoring station sensor readings.
 */

const GEOCODING_ENDPOINT = 'https://geocoding-api.open-meteo.com/v1/search';
const AIR_QUALITY_ENDPOINT = 'https://air-quality-api.open-meteo.com/v1/air-quality';

export const DEFAULT_CITY = {
  id: 'default-delhi',
  name: 'Delhi',
  admin1: 'Delhi',
  country: 'India',
  latitude: 28.6139,
  longitude: 77.209,
  timezone: 'Asia/Kolkata',
};

export const QUICK_CITIES = [
  DEFAULT_CITY,
  {
    id: 'quick-gurugram',
    name: 'Gurugram',
    admin1: 'Haryana',
    country: 'India',
    latitude: 28.4595,
    longitude: 77.0266,
    timezone: 'Asia/Kolkata',
  },
  {
    id: 'quick-mumbai',
    name: 'Mumbai',
    admin1: 'Maharashtra',
    country: 'India',
    latitude: 19.076,
    longitude: 72.8777,
    timezone: 'Asia/Kolkata',
  },
  {
    id: 'quick-bengaluru',
    name: 'Bengaluru',
    admin1: 'Karnataka',
    country: 'India',
    latitude: 12.9716,
    longitude: 77.5946,
    timezone: 'Asia/Kolkata',
  },
  {
    id: 'quick-lahore',
    name: 'Lahore',
    admin1: 'Punjab',
    country: 'Pakistan',
    latitude: 31.5204,
    longitude: 74.3587,
    timezone: 'Asia/Karachi',
  },
  {
    id: 'quick-london',
    name: 'London',
    admin1: 'England',
    country: 'United Kingdom',
    latitude: 51.5072,
    longitude: -0.1276,
    timezone: 'Europe/London',
  },
];

export async function searchCities(query, signal) {
  const trimmed = query.trim();
  if (trimmed.length < 2) return [];

  const params = new URLSearchParams({
    name: trimmed,
    count: '6',
    language: 'en',
    format: 'json',
  });

  const response = await fetch(`${GEOCODING_ENDPOINT}?${params.toString()}`, { signal });
  if (!response.ok) {
    throw new Error(`Geocoding service returned HTTP ${response.status}`);
  }

  const data = await response.json();
  if (!Array.isArray(data.results)) {
    return [];
  }

  return data.results.map((item) => ({
    id: item.id ?? `${item.latitude}-${item.longitude}`,
    name: item.name,
    admin1: item.admin1 || '',
    country: item.country || '',
    latitude: item.latitude,
    longitude: item.longitude,
    timezone: item.timezone || 'auto',
  }));
}

function toNumberOrNull(val) {
  return typeof val === 'number' && Number.isFinite(val) ? val : null;
}

export async function fetchAirQuality(latitude, longitude, signal) {
  const params = new URLSearchParams({
    latitude: String(latitude),
    longitude: String(longitude),
    current: 'us_aqi,pm2_5,pm10',
    hourly: 'us_aqi,pm2_5,pm10',
    forecast_hours: '24',
    timezone: 'auto',
  });

  const response = await fetch(`${AIR_QUALITY_ENDPOINT}?${params.toString()}`, { signal });
  if (!response.ok) {
    throw new Error(`Air Quality API returned HTTP ${response.status}`);
  }

  const data = await response.json();
  if (!data || (!data.current && !data.hourly)) {
    throw new Error('Open-Meteo returned an incomplete air quality payload.');
  }

  const currentObj = data.current || {};
  const hourlyObj = data.hourly || {};
  const times = Array.isArray(hourlyObj.time) ? hourlyObj.time : [];
  const aqiSeries = Array.isArray(hourlyObj.us_aqi) ? hourlyObj.us_aqi : [];
  const pm25Series = Array.isArray(hourlyObj.pm2_5) ? hourlyObj.pm2_5 : [];
  const pm10Series = Array.isArray(hourlyObj.pm10) ? hourlyObj.pm10 : [];

  const hourly = times.slice(0, 24).map((time, idx) => ({
    time,
    usAqi: toNumberOrNull(aqiSeries[idx]),
    pm25: toNumberOrNull(pm25Series[idx]),
    pm10: toNumberOrNull(pm10Series[idx]),
  }));

  return {
    sourceName: 'Open-Meteo Air Quality API (Modeled Estimate)',
    isModeledEstimate: true,
    timezone: data.timezone || 'Local time',
    fetchedAt: new Date().toISOString(),
    modelTime: currentObj.time || times[0] || null,
    current: {
      usAqi: toNumberOrNull(currentObj.us_aqi),
      pm25: toNumberOrNull(currentObj.pm2_5),
      pm10: toNumberOrNull(currentObj.pm10),
    },
    units: {
      usAqi: data.current_units?.us_aqi || 'US AQI',
      pm25: data.current_units?.pm2_5 || 'µg/m³',
      pm10: data.current_units?.pm10 || 'µg/m³',
    },
    hourly,
  };
}
