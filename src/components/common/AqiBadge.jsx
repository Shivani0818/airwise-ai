import { getAqiMeta } from '../../utils/aqiUtils';

export function AqiBadge({ aqi, compact = false }) {
  const meta = getAqiMeta(aqi);
  const displayValue = typeof aqi === 'number' && !Number.isNaN(aqi) ? Math.round(aqi) : '—';

  return (
    <span
      className="badge"
      style={{
        backgroundColor: meta.bg,
        color: meta.color,
        border: `1px solid ${meta.border}`,
      }}
    >
      <span
        aria-hidden="true"
        style={{
          width: 8,
          height: 8,
          borderRadius: '50%',
          backgroundColor: meta.color,
          display: 'inline-block',
        }}
      />
      <span>
        {compact ? `${displayValue} · ${meta.shortLabel}` : `US AQI ${displayValue} · ${meta.label}`}
      </span>
    </span>
  );
}
