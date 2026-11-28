import { Info } from 'lucide-react';

export function ModelNoticeBanner({ compact = false }) {
  return (
    <div className="notice-banner info" role="note">
      <Info size={18} aria-hidden="true" style={{ flexShrink: 0, marginTop: 2 }} />
      <div>
        <strong>Modeled Air Quality Estimates:</strong>{' '}
        {compact
          ? 'Open-Meteo data reflects atmospheric forecast models, not direct physical ground sensors.'
          : 'Live figures from Open-Meteo are atmospheric model estimates (CAMS / regional dispersion models), not direct ground-level monitoring station sensor measurements.'}
      </div>
    </div>
  );
}
