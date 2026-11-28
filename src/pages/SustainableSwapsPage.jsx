import { useMemo, useState } from 'react';
import { AlertOctagon, Bike, Bus, Car, Footprints, Repeat, TrainFront } from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useAirQuality } from '../context/AirQualityContext';
import { AqiBadge } from '../components/common/AqiBadge';
import { getAqiMeta } from '../utils/aqiUtils';
import { TRANSPORT_MODES } from '../utils/calculations';

const MODE_ICONS = {
  car: Car,
  bus: Bus,
  metro: TrainFront,
  cycling: Bike,
  walking: Footprints,
};

export function SustainableSwapsPage() {
  const { selectedCity, airQuality } = useAirQuality();
  const [tripKm, setTripKm] = useState(10);

  const modeledAqi = airQuality?.current?.usAqi ?? null;
  const aqiMeta = getAqiMeta(modeledAqi);
  const avoidOutdoorExertion = aqiMeta.isSevereOutdoorRisk;

  const chartData = useMemo(() => {
    return TRANSPORT_MODES.map((mode) => ({
      name: mode.name.split(' (')[0],
      co2Kg: Number(((tripKm * mode.co2GramsPerKm) / 1000).toFixed(2)),
      exertionFactor: mode.exertionMultiplier,
    }));
  }, [tripKm]);

  return (
    <div className="stack-lg">
      <div className="page-header">
        <div>
          <div className="page-eyebrow">
            <Repeat size={14} aria-hidden="true" />
            Module 04 · Clean Mobility &amp; Exposure
          </div>
          <h1 className="page-title">Sustainable Swaps</h1>
          <p className="page-subtitle">
            Compare transport emissions alongside real-world smog exposure tradeoffs for a{' '}
            <span className="metric-value">{tripKm} km</span> trip in {selectedCity.name}.
          </p>
        </div>
        <AqiBadge aqi={modeledAqi} />
      </div>

      {avoidOutdoorExertion && (
        <div className="notice-banner danger" role="alert">
          <AlertOctagon size={20} aria-hidden="true" style={{ flexShrink: 0, marginTop: 2 }} />
          <div>
            <strong>High-Smog Outdoor Safety Guardrail Active ({aqiMeta.label}):</strong> Modeled US
            AQI in {selectedCity.name} is {Math.round(modeledAqi)}. AirWise AI{' '}
            <strong>does not recommend strenuous outdoor cycling or brisk walking</strong> right now
            because deeper breathing multiplies inhaled PM2.5. Prefer enclosed <strong>Metro / Rail</strong>{' '}
            or shared transit with an N95 mask.
          </div>
        </div>
      )}

      <div className="card">
        <div className="field-group" style={{ maxWidth: 420 }}>
          <label htmlFor="swap-distance" className="field-label">
            <span>Compare Trip Distance</span>
            <span className="metric-value">{tripKm} km</span>
          </label>
          <input
            id="swap-distance"
            type="range"
            min={2}
            max={40}
            className="range-input"
            value={tripKm}
            onChange={(e) => setTripKm(Number(e.target.value))}
          />
        </div>

        <div style={{ width: '100%', height: 270, marginTop: 18 }}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} margin={{ top: 10, right: 20, left: 6, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E0E8E0" />
              <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#43574C' }} />
              <YAxis width={54} tick={{ fontSize: 12, fill: '#43574C' }} unit=" kg" />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#FFFFFF',
                  borderColor: '#BFD0C0',
                  borderRadius: 10,
                  fontSize: 13,
                }}
              />
              <Bar dataKey="co2Kg" name="Estimated CO2 (kg/trip)" fill="#174D38" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="grid-3">
        {TRANSPORT_MODES.map((mode) => {
          const Icon = MODE_ICONS[mode.id] || Repeat;
          const tripCo2 = ((tripKm * mode.co2GramsPerKm) / 1000).toFixed(2);
          const isRestrictedNow = avoidOutdoorExertion && mode.isActiveOutdoor;
          const isRecommendedNow =
            (avoidOutdoorExertion && mode.id === 'metro') ||
            (!avoidOutdoorExertion && (mode.id === 'metro' || mode.id === 'cycling'));

          return (
            <div
              key={mode.id}
              className="card stack-md"
              style={{
                borderColor: isRestrictedNow
                  ? '#EEB2B7'
                  : isRecommendedNow
                    ? 'var(--forest)'
                    : 'var(--border)',
                background: isRestrictedNow ? '#FFF8F8' : 'var(--surface)',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <div
                    style={{
                      width: 38,
                      height: 38,
                      borderRadius: 10,
                      background: 'var(--sage)',
                      color: 'var(--forest)',
                      display: 'grid',
                      placeItems: 'center',
                    }}
                  >
                    <Icon size={19} aria-hidden="true" />
                  </div>
                  <div>
                    <h2 style={{ fontSize: '0.98rem', fontWeight: 700 }}>{mode.name}</h2>
                    <span className="metric-value" style={{ fontSize: '0.8rem', color: 'var(--ink-muted)' }}>
                      {mode.co2GramsPerKm} g CO2/km · {tripCo2} kg/trip
                    </span>
                  </div>
                </div>
              </div>

              <div className="chip-row">
                {isRestrictedNow && (
                  <span
                    className="badge"
                    style={{ background: '#FDE7E9', color: '#9E1C24', border: '1px solid #EEB2B7' }}
                  >
                    Hold During High Smog
                  </span>
                )}
                {isRecommendedNow && (
                  <span className="badge badge-sage">Recommended Today</span>
                )}
              </div>

              <p style={{ fontSize: '0.85rem', color: 'var(--ink-secondary)' }}>
                <strong>Exposure Tradeoff:</strong> {mode.exposureNote}
              </p>
            </div>
          );
        })}
      </div>
    </div>
  );
}
