
import { createContext, useContext } from 'react';

export const AirQualityContext = createContext(null);

export function useAirQuality() {
  const context = useContext(AirQualityContext);

  if (!context) {
    throw new Error(
      'useAirQuality must be used inside AirQualityProvider'
    );
  }

  return context;
}
