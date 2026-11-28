import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Clock,
  CloudFog,
  Database,
  RefreshCw,
  ShieldAlert,
  TrendingUp,
  Wind,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useAirQuality } from '../context/AirQualityContext';
import { AqiBadge } from '../components/common/AqiBadge';
import { CitySearchBar } from '../components/common/CitySearchBar';
import { ModelNoticeBanner } from '../components/common/ModelNoticeBanner';
import {
  formatHourLabel,
  formatTimestamp,
  getAqiMeta,
  getContextualPrecautions,
} from '../utils/aqiUtils';

export function DashboardPage() {
  const { selectedCity, airQuality, loading, error, selectCity, refresh } = useAirQuality();
  const [chartMode, setChartMode] = useState('aqi');

  const currentAqi = airQuality?.current?.usAqi ?? null;
  const currentPm25 = airQuality?.current?.pm25 ?? null;
  const currentPm10 = airQuality?.current?.pm10 ?? null;
  const aqiMeta = getAqiMeta(currentAqi);

  const chartData = useMemo(() => {
    if (!airQuality?.hourly) return [];
    return airQuality.hourly.map((point) => ({
      hour: formatHourLabel(point.time),
      usAqi: point.usAqi,
      pm25: point.pm25,
      pm10: point.pm10,
    }));
  }, [airQuality]);

  const forecastSummary = useMemo(() => {
    const valid = (airQuality?.hourly || []).filter((h) => typeof h.usAqi === 'number');
    if (valid.length === 0) return null;
    const peak = valid.reduce((a, b) => (b.usAqi > a.usAqi ? b : a), valid[0]);
    const cleanest = valid.reduce((a, b) => (b.usAqi < a.usAqi ? b : a), valid[0]);
    return { peak, cleanest };
  }, [airQuality]);

  const precautions = useMemo(() => getContextualPrecautions(currentAqi), [currentAqi]);

  return (
    <div className="stack-lg">
      <div className="page-header">
        <div>
          <div className="page-eyebrow">
            <Wind size={14} aria-hidden="true" />
            Module 01 · Live Atmospheric Context
          </div>
          <h1 className="page-title">Air Quality Dashboard</h1>
          <p className="page-subtitle">
            Monitor modeled US AQI, PM2.5, PM10, and 24-hour pollution trends for your city to time
            commutes, ventilation, and family protection.
          </p>
        </div>

        <button
          type="button"
          className="btn btn-outline"
          onClick={refresh}
          disabled={loading}
        >
          <RefreshCw size={16} aria-hidden="true" />
          <span>{loading ? 'Refreshing...' : 'Refresh Estimates'}</span>
        </button>
      </div>

      <ModelNoticeBanner />

      <div className="card">
        <CitySearchBar selectedCity={selectedCity} onSelectCity={selectCity} />
      </div>

      {error && (
        <div className="notice-banner danger" role="alert">
          <AlertTriangle size={18} aria-hidden="true" style={{ flexShrink: 0, marginTop: 2 }} />
          <div style={{ flex: 1 }}>
            <strong>Unable to fetch modeled air quality estimates:</strong> {error}. No live
            values are fabricated when the API is unreachable.
          </div>
          <button type="button" className="btn btn-outline" onClick={refresh}>
            Retry
          </button>
        </div>
      )}

      {loading ? (
        <div className="grid-3">
          <div className="card skeleton-block" style={{ height: 170 }} />
          <div className="card skeleton-block" style={{ height: 170 }} />
          <div className="card skeleton-block" style={{ height: 170 }} />
        </div>
      ) : (
        <div className="grid-3">
          <div className="card card-forest" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
              <span style={{ fontSize: '0.82rem', color: 'var(--sage)', fontWeight: 600 }}>
                Modeled US AQI · {selectedCity.name}
              </span>
              <AqiBadge aqi={currentAqi} compact />
            </div>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: 10 }}>
              <span className="metric-value" style={{ fontSize: '2.75rem', lineHeight: 1 }}>
                {typeof currentAqi === 'number' ? Math.round(currentAqi) : '—'}
              </span>
              <span style={{ fontSize: '0.88rem', color: 'var(--sage)' }}>US AQI</span>
            </div>
            <p style={{ fontSize: '0.85rem', color: 'rgba(247,248,243,0.9)' }}>{aqiMeta.summary}</p>
          </div>

          <div className="card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: 10 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: '0.84rem', fontWeight: 600, color: 'var(--ink-secondary)' }}>
                Fine Particulate Matter (PM2.5)
              </span>
              <CloudFog size={18} color="var(--forest)" aria-hidden="true" />
            </div>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: 8 }}>
              <span className="metric-value" style={{ fontSize: '2.2rem', color: 'var(--ink)' }}>
                {typeof currentPm25 === 'number' ? currentPm25.toFixed(1) : '—'}
              </span>
              <span style={{ fontSize: '0.86rem', color: 'var(--ink-muted)' }}>
                {airQuality?.units?.pm25 || 'µg/m³'}
              </span>
            </div>
            <p style={{ fontSize: '0.82rem', color: 'var(--ink-secondary)' }}>
              WHO 24-hour guideline is 15 µg/m³. Fine particles penetrate deep into lungs and bloodstream.
            </p>
          </div>

          <div className="card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: 10 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: '0.84rem', fontWeight: 600, color: 'var(--ink-secondary)' }}>
                Coarse Particulate Matter (PM10)
              </span>
              <Database size={18} color="var(--forest)" aria-hidden="true" />
            </div>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: 8 }}>
              <span className="metric-value" style={{ fontSize: '2.2rem', color: 'var(--ink)' }}>
                {typeof currentPm10 === 'number' ? currentPm10.toFixed(1) : '—'}
              </span>
              <span style={{ fontSize: '0.86rem', color: 'var(--ink-muted)' }}>
                {airQuality?.units?.pm10 || 'µg/m³'}
              </span>
            </div>
            <p style={{ fontSize: '0.82rem', color: 'var(--ink-secondary)' }}>
              Includes road dust, construction grit, and winter haze particles; WHO 24-hour guideline is 45 µg/m³.
            </p>
          </div>
        </div>
      )}

      {/* Source & Timestamp Metadata */}
      <div className="card card-sage" style={{ padding: '14px 18px' }}>
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 12,
            fontSize: '0.84rem',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Database size={16} color="var(--forest)" aria-hidden="true" />
            <span>
              <strong>Data Source:</strong>{' '}
              {airQuality?.sourceName || 'Open-Meteo Air Quality API (Modeled Estimate)'}
            </span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: 'var(--ink-secondary)' }}>
            <Clock size={15} aria-hidden="true" />
            <span>
              <strong>Last Updated:</strong>{' '}
              {airQuality?.fetchedAt ? formatTimestamp(airQuality.fetchedAt) : 'Unavailable'}
              {airQuality?.modelTime ? ` (Model hour: ${formatHourLabel(airQuality.modelTime)})` : ''}
            </span>
          </div>
        </div>
      </div>

      {/* 24-hour Trend Visualization */}
      <div className="card">
        <div className="card-header" style={{ flexWrap: 'wrap' }}>
          <div>
            <h2 className="card-title" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <TrendingUp size={18} color="var(--forest)" aria-hidden="true" />
              24-Hour Modeled Air Quality Forecast &amp; Trend
            </h2>
            <p className="card-description">
              Hourly modeled trajectory for {selectedCity.name}. Use cleaner windows for brief room
              ventilation and avoid peak inversion hours.
            </p>
          </div>
          <div className="chip-row">
            <button
              type="button"
              className={`chip-btn ${chartMode === 'aqi' ? 'active' : ''}`}
              onClick={() => setChartMode('aqi')}
            >
              US AQI Trend
            </button>
            <button
              type="button"
              className={`chip-btn ${chartMode === 'pm' ? 'active' : ''}`}
              onClick={() => setChartMode('pm')}
            >
              PM2.5 &amp; PM10 (µg/m³)
            </button>
          </div>
        </div>

        {chartData.length === 0 ? (
          <div style={{ padding: '32px 16px', textAlign: 'center', color: 'var(--ink-muted)' }}>
            {loading
              ? 'Loading 24-hour modeled forecast...'
              : '24-hour modeled forecast data is currently unavailable.'}
          </div>
        ) : (
          <>
            <div style={{ width: '100%', height: 300 }}>
              <ResponsiveContainer width="100%" height="100%">
                {chartMode === 'aqi' ? (
                  <AreaChart data={chartData} margin={{ top: 10, right: 16, left: 4, bottom: 0 }}>
                    <defs>
                      <linearGradient id="aqiGradient" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#174D38" stopOpacity={0.35} />
                        <stop offset="95%" stopColor="#174D38" stopOpacity={0.04} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E0E8E0" />
                    <XAxis dataKey="hour" tick={{ fontSize: 11, fill: '#43574C' }} interval="preserveStartEnd" minTickGap={25} tickMargin={8} />
                    <YAxis width={44} tick={{ fontSize: 12, fill: '#43574C' }} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#FFFFFF',
                        borderColor: '#BFD0C0',
                        borderRadius: 10,
                        fontSize: 13,
                      }}
                    />
                    <Area
                      type="monotone"
                      dataKey="usAqi"
                      name="Modeled US AQI"
                      stroke="#174D38"
                      strokeWidth={2.5}
                      fill="url(#aqiGradient)"
                      connectNulls
                    />
                  </AreaChart>
                ) : (
                  <AreaChart data={chartData} margin={{ top: 10, right: 16, left: 4, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E0E8E0" />
                    <XAxis dataKey="hour" tick={{ fontSize: 11, fill: '#43574C' }} interval="preserveStartEnd" minTickGap={25} tickMargin={8} />
                    <YAxis width={44} tick={{ fontSize: 12, fill: '#43574C' }} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#FFFFFF',
                        borderColor: '#BFD0C0',
                        borderRadius: 10,
                        fontSize: 13,
                      }}
                    />
                    <Legend />
                    <Area
                      type="monotone"
                      dataKey="pm25"
                      name="PM2.5 (µg/m³)"
                      stroke="#174D38"
                      fill="#DDEBDD"
                      strokeWidth={2.2}
                      connectNulls
                    />
                    <Area
                      type="monotone"
                      dataKey="pm10"
                      name="PM10 (µg/m³)"
                      stroke="#9C4200"
                      fill="#FFECDD"
                      fillOpacity={0.45}
                      strokeWidth={2}
                      connectNulls
                    />
                  </AreaChart>
                )}
              </ResponsiveContainer>
            </div>

            {forecastSummary && (
              <div className="grid-2" style={{ marginTop: 16 }}>
                <div className="notice-banner warning">
                  <div>
                    <strong>Forecast Peak Window:</strong>{' '}
                    <span className="metric-value">
                      {formatHourLabel(forecastSummary.peak.time)} (US AQI{' '}
                      {Math.round(forecastSummary.peak.usAqi)})
                    </span>{' '}
                    — keep windows sealed and avoid outdoor exertion.
                  </div>
                </div>
                <div className="notice-banner info">
                  <div>
                    <strong>Forecast Lowest Window:</strong>{' '}
                    <span className="metric-value">
                      {formatHourLabel(forecastSummary.cleanest.time)} (US AQI{' '}
                      {Math.round(forecastSummary.cleanest.usAqi)})
                    </span>{' '}
                    — best candidate window for essential errands or brief ventilation if AQI permits.
                  </div>
                </div>
              </div>
            )}

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(112px, 1fr))',
                gap: 10,
                marginTop: 16,
              }}
              aria-label="24-hour forecast intervals"
            >
              {chartData
                .filter((_, idx) => idx % 3 === 0)
                .map((slot) => {
                  const slotMeta = getAqiMeta(slot.usAqi);
                  return (
                    <div
                      key={slot.hour}
                      style={{
                        padding: '10px 12px',
                        borderRadius: 12,
                        border: '1px solid var(--border)',
                        background: 'var(--surface-alt)',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: 4,
                      }}
                    >
                      <span style={{ fontSize: '0.76rem', color: 'var(--ink-muted)', fontWeight: 600 }}>
                        {slot.hour}
                      </span>
                      <span className="metric-value" style={{ fontSize: '1.05rem', color: slotMeta.color }}>
                        {typeof slot.usAqi === 'number' ? `AQI ${Math.round(slot.usAqi)}` : '—'}
                      </span>
                      <span style={{ fontSize: '0.74rem', color: 'var(--ink-secondary)' }}>
                        PM2.5: {typeof slot.pm25 === 'number' ? slot.pm25.toFixed(0) : '—'}
                      </span>
                    </div>
                  );
                })}
            </div>
          </>
        )}
      </div>

      {/* Contextual Precautions */}
      <div className="card">
        <div className="card-header">
          <div>
            <h2 className="card-title" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <ShieldAlert size={18} color="var(--forest)" aria-hidden="true" />
              Contextual Pollution Precautions
            </h2>
            <p className="card-description">
              Actionable guidance tailored to {selectedCity.name}&apos;s current modeled category (
              {aqiMeta.label}).
            </p>
          </div>
          <AqiBadge aqi={currentAqi} compact />
        </div>

        <div className="grid-3">
          {precautions.map((item) => (
            <div
              key={item.title}
              style={{
                background: 'var(--surface-alt)',
                border: '1px solid var(--border)',
                borderRadius: 12,
                padding: 15,
              }}
            >
              <h3 style={{ fontSize: '0.95rem', fontWeight: 700, marginBottom: 6 }}>{item.title}</h3>
              <p style={{ fontSize: '0.85rem', color: 'var(--ink-secondary)' }}>{item.detail}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
