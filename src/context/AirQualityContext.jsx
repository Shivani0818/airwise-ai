import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { DEFAULT_CITY, fetchAirQuality } from '../services/airQualityService';

const AirQualityContext = createContext(null);

export function AirQualityProvider({ children }) {
  const [selectedCity, setSelectedCity] = useState(DEFAULT_CITY);
  const [airQuality, setAirQuality] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadForCity = useCallback(async (city, signal) => {
    setLoading(true);
    setError(null);
    setAirQuality(null);
    try {
      const data = await fetchAirQuality(city.latitude, city.longitude, signal);
      setAirQuality(data);
    } catch (err) {
      if (err.name === 'AbortError') return;
      setAirQuality(null);
      setError(err.message || 'Unable to load modeled air quality estimates from Open-Meteo.');
    } finally {
      if (!signal?.aborted) {
        setLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    loadForCity(selectedCity, controller.signal);
    return () => controller.abort();
  }, [selectedCity, loadForCity]);

  const selectCity = useCallback((city) => {
    setSelectedCity(city);
  }, []);

  const refresh = useCallback(() => {
    loadForCity(selectedCity);
  }, [selectedCity, loadForCity]);

  return (
    <AirQualityContext.Provider
      value={{
        selectedCity,
        airQuality,
        loading,
        error,
        selectCity,
        refresh,
      }}
    >
      {children}
    </AirQualityContext.Provider>
  );
}

export function useAirQuality() {
  const ctx = useContext(AirQualityContext);
  if (!ctx) {
    throw new Error('useAirQuality must be used inside AirQualityProvider');
  }
  return ctx;
}
