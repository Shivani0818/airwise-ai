/**
 * Utilities for US EPA AQI categorization, health guidance, and formatting.
 */

export const AQI_LEVELS = [
  {
    max: 50,
    label: 'Good',
    shortLabel: 'Good',
    color: '#17663D',
    bg: '#E3F5EA',
    border: '#A9DFBE',
    summary: 'Air quality is satisfactory with minimal risk for most people.',
    isSevereOutdoorRisk: false,
  },
  {
    max: 100,
    label: 'Moderate',
    shortLabel: 'Moderate',
    color: '#7A5600',
    bg: '#FFF6D8',
    border: '#EBD17C',
    summary: 'Acceptable overall; unusually sensitive individuals should monitor symptoms.',
    isSevereOutdoorRisk: false,
  },
  {
    max: 150,
    label: 'Unhealthy for Sensitive Groups',
    shortLabel: 'Sensitive Risk',
    color: '#9C4200',
    bg: '#FFECDD',
    border: '#F2BC94',
    summary: 'Children, older adults, and people with asthma or heart disease should cut prolonged outdoor exertion.',
    isSevereOutdoorRisk: false,
  },
  {
    max: 200,
    label: 'Unhealthy',
    shortLabel: 'Unhealthy',
    color: '#9E1C24',
    bg: '#FDE7E9',
    border: '#EEB2B7',
    summary: 'Everyone may begin to experience health effects; shift workouts indoors and use N95/FFP2 masks outside.',
    isSevereOutdoorRisk: true,
  },
  {
    max: 300,
    label: 'Very Unhealthy',
    shortLabel: 'Very Unhealthy',
    color: '#5E1E73',
    bg: '#F4E8FA',
    border: '#D7B3E6',
    summary: 'Health alert: avoid strenuous outdoor activity, keep windows sealed, and run HEPA filtration indoors.',
    isSevereOutdoorRisk: true,
  },
  {
    max: Infinity,
    label: 'Hazardous',
    shortLabel: 'Hazardous',
    color: '#5C111E',
    bg: '#F8DFE4',
    border: '#DFA3AF',
    summary: 'Emergency smog conditions: remain indoors, avoid outdoor exertion completely, and protect vulnerable members.',
    isSevereOutdoorRisk: true,
  },
];

export function getAqiMeta(aqi) {
  if (typeof aqi !== 'number' || Number.isNaN(aqi)) {
    return {
      max: null,
      label: 'Unavailable',
      shortLabel: 'Unavailable',
      color: '#43574C',
      bg: '#EDF2ED',
      border: '#C8D6C8',
      summary: 'Modeled AQI reading is currently unavailable for this location.',
      isSevereOutdoorRisk: false,
    };
  }
  return AQI_LEVELS.find((tier) => aqi <= tier.max) || AQI_LEVELS[AQI_LEVELS.length - 1];
}

export function getContextualPrecautions(aqi) {
  if (typeof aqi !== 'number' || Number.isNaN(aqi)) {
    return [
      {
        title: 'Check modeled data availability',
        detail: 'Retry loading Open-Meteo modeled air quality estimates before planning outdoor exercise.',
      },
      {
        title: 'Maintain baseline indoor ventilation hygiene',
        detail: 'Use exhaust fans during cooking and avoid indoor incense or tobacco smoke.',
      },
    ];
  }

  if (aqi <= 50) {
    return [
      {
        title: 'Ideal window for natural cross-ventilation',
        detail: 'Open opposite windows for 20–30 minutes to flush indoor CO2 and cooking moisture.',
      },
      {
        title: 'Great conditions for active travel',
        detail: 'Walking or cycling short errands lowers tailpipe emissions with low ambient particulate risk.',
      },
      {
        title: 'Keep indoor sources low',
        detail: 'Run kitchen exhaust while frying or roasting to keep indoor PM2.5 low.',
      },
    ];
  }

  if (aqi <= 100) {
    return [
      {
        title: 'Time outdoor chores for midday dispersion',
        detail: 'Winter morning temperature inversions often trap higher smog; mid-afternoon usually disperses better.',
      },
      {
        title: 'Monitor sensitive household members',
        detail: 'Keep rescue inhalers accessible for asthmatic family members during high-traffic commutes.',
      },
      {
        title: 'Prefer filtered transit on busy corridors',
        detail: 'Avoid walking directly alongside congested arterial roads during peak rush hour.',
      },
    ];
  }

  if (aqi <= 150) {
    return [
      {
        title: 'Limit prolonged outdoor exertion for kids and elders',
        detail: 'Shorten outdoor play or brisk walks and shift vigorous sports indoors.',
      },
      {
        title: 'Close road-facing windows during rush hour',
        detail: 'Seal obvious door gaps and ventilate briefly only during cleaner midday hours.',
      },
      {
        title: 'Use a well-fitted N95/FFP2 mask near heavy traffic',
        detail: 'Cloth or loose surgical masks do not reliably filter fine PM2.5 particles.',
      },
    ];
  }

  if (aqi <= 200) {
    return [
      {
        title: 'Avoid strenuous outdoor exercise',
        detail: 'Elevated breathing rates during running or cycling multiply inhaled PM2.5 dose.',
      },
      {
        title: 'Keep windows closed and filter indoor air',
        detail: 'Run HEPA purifiers in bedrooms and living areas, and wet-mop floors instead of dry sweeping.',
      },
      {
        title: 'Wear a certified N95/KN95/FFP2 mask for essential travel',
        detail: 'Choose enclosed metro or carpool transit over open-air two-wheelers or roadside walking.',
      },
    ];
  }

  return [
    {
      title: 'Stay indoors and eliminate indoor combustion',
      detail: 'Do not burn candles, incense, mosquito coils, or biomass; keep exhaust hoods running while cooking.',
    },
    {
      title: 'Create a dedicated clean-air room',
      detail: 'Keep one bedroom sealed with a HEPA purifier (or DIY box-fan MERV-13 filter) for children and elderly.',
    },
    {
      title: 'Cancel outdoor sports and non-essential errands',
      detail: 'Switch to remote work/study where possible and require tight-sealing N95/FFP2 masks for any essential trip.',
    },
  ];
}

export function formatHourLabel(isoString) {
  if (!isoString) return '—';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

export function formatTimestamp(isoString) {
  if (!isoString) return 'Not available';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return isoString;
  return date.toLocaleString([], {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}
