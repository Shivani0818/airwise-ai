/**
 * Transparent transport emissions and exposure calculations.
 * Sources / Assumptions are exposed directly in the Impact Simulator UI.
 */

export const TRANSPORT_MODES = [
  {
    id: 'car',
    name: 'Private Car (Petrol/Diesel)',
    co2GramsPerKm: 171,
    exposureNote:
      'Cabin air shields briefly with recirculation on, but idling in traffic jams traps ultrafine exhaust inside.',
    exertionMultiplier: 1.0,
    isActiveOutdoor: false,
  },
  {
    id: 'bus',
    name: 'Public Bus',
    co2GramsPerKm: 68,
    exposureNote:
      'Moderate exposure at open stops and doors; significantly lower per-person emissions than solo driving.',
    exertionMultiplier: 1.05,
    isActiveOutdoor: false,
  },
  {
    id: 'metro',
    name: 'Metro / Urban Rail',
    co2GramsPerKm: 28,
    exposureNote:
      'Lowest severe-smog commute exposure when stations are enclosed and air-conditioned, with ultra-low CO2.',
    exertionMultiplier: 1.05,
    isActiveOutdoor: false,
  },
  {
    id: 'cycling',
    name: 'Cycling',
    co2GramsPerKm: 0,
    exposureNote:
      'Zero tailpipe CO2, but elevated breathing rate (2.2x–3x rest) increases inhaled PM2.5 when AQI > 150.',
    exertionMultiplier: 2.5,
    isActiveOutdoor: true,
  },
  {
    id: 'walking',
    name: 'Walking',
    co2GramsPerKm: 0,
    exposureNote:
      'Zero tailpipe CO2 and healthy for short trips when AQI <= 100; avoid roadside routes during winter smog spikes.',
    exertionMultiplier: 1.8,
    isActiveOutdoor: true,
  },
];

export const EMISSION_ASSUMPTIONS = [
  'Private car baseline: 171 g CO2 per passenger-km (typical mid-size urban petrol/diesel vehicle, single occupancy).',
  'Public bus average: 68 g CO2 per passenger-km (shared urban occupancy factor).',
  'Metro / urban rail: 28 g CO2 per passenger-km (grid-weighted electric traction).',
  'Cycling & walking: 0 g direct tailpipe CO2 per km.',
  'Monthly savings scale by (travel days/week × 4.33 weeks); Annual savings scale by (travel days/week × 52 weeks).',
  'Exposure reduction is modeled separately from CO2 savings because zero-emission outdoor exertion increases inhalation rate during high PM2.5 events.',
];

export function getModeById(modeId) {
  return TRANSPORT_MODES.find((m) => m.id === modeId) || TRANSPORT_MODES[0];
}

/**
 * Calculates daily, monthly, and annual CO2 savings (in kg) and relative exposure shift.
 */
export function calculateCommuteImpact({
  dailyDistanceKm,
  fromModeId,
  toModeId,
  travelDaysPerWeek,
  ambientAqi,
}) {
  const safeDistance = Math.max(0, Number(dailyDistanceKm) || 0);
  const safeDays = Math.min(7, Math.max(1, Number(travelDaysPerWeek) || 1));

  const fromMode = getModeById(fromModeId);
  const toMode = getModeById(toModeId);

  const baselineDailyKg = (safeDistance * fromMode.co2GramsPerKm) / 1000;
  const swappedDailyKg = (safeDistance * toMode.co2GramsPerKm) / 1000;
  const dailySavedKg = baselineDailyKg - swappedDailyKg;

  const monthlySavedKg = dailySavedKg * safeDays * 4.33;
  const annualSavedKg = dailySavedKg * safeDays * 52;

  // Separate exposure estimation: compares relative inhaled dose index
  // (ambient AQI proxy * breathing-rate exertion multiplier * cabin shielding factor).
  const cabinShield = {
    car: 0.78,
    metro: 0.55,
    bus: 0.85,
    cycling: 1.0,
    walking: 1.0,
  };

  const effectiveAqi = typeof ambientAqi === 'number' && !Number.isNaN(ambientAqi) ? ambientAqi : 150;
  const fromExposureScore = effectiveAqi * fromMode.exertionMultiplier * (cabinShield[fromMode.id] ?? 1);
  const toExposureScore = effectiveAqi * toMode.exertionMultiplier * (cabinShield[toMode.id] ?? 1);
  const exposureChangePct =
    fromExposureScore > 0 ? ((toExposureScore - fromExposureScore) / fromExposureScore) * 100 : 0;

  return {
    fromMode,
    toMode,
    baselineDailyKg,
    swappedDailyKg,
    dailySavedKg,
    monthlySavedKg,
    annualSavedKg,
    treesEquivalent: annualSavedKg / 21.77, // ~21.77 kg CO2 absorbed per mature tree/year
    exposureChangePct,
    isHighPollutionCaution:
      typeof ambientAqi === 'number' && ambientAqi >= 151 && toMode.isActiveOutdoor,
  };
}
