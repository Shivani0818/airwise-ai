
import {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from 'react';
import {
  DEFAULT_CITY,
  fetchAirQuality,
} from '../services/airQualityService';
import { AirQualityContext } from './useAirQuality';

const INITIAL_REQUEST = {
  airQuality: null,
  loading: true,
  error: null,
};

export function AirQualityProvider({ children }) {
  const [selectedCity, setSelectedCity] = useState(DEFAULT_CITY);
  const [request, setRequest] = useState(INITIAL_REQUEST);
  const [refreshVersion, setRefreshVersion] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    fetchAirQuality(
      selectedCity.latitude,
      selectedCity.longitude,
      controller.signal
    )
      .then((data) => {
        if (!controller.signal.aborted) {
          setRequest({
            airQuality: data,
            loading: false,
            error: null,
          });
        }
      })
      .catch((error) => {
        if (!controller.signal.aborted) {
          setRequest({
            airQuality: null,
            loading: false,
            error:
              error.message ||
              'Unable to load modeled air quality estimates from Open-Meteo.',
          });
        }
      });

    return () => controller.abort();
  }, [selectedCity, refreshVersion]);

  const selectCity = useCallback((city) => {
    setRequest(INITIAL_REQUEST);
    setSelectedCity(city);
    setRefreshVersion((version) => version + 1);
  }, []);

  const refresh = useCallback(() => {
    setRequest(INITIAL_REQUEST);
    setRefreshVersion((version) => version + 1);
  }, []);

  const value = useMemo(
    () => ({
      selectedCity,
      ...request,
      selectCity,
      refresh,
    }),
    [selectedCity, request, selectCity, refresh]
  );

  return (
    <AirQualityContext.Provider value={value}>
      {children}
    </AirQualityContext.Provider>
  );
}
